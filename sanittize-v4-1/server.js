const http=require('http'), fs=require('fs'), path=require('path'), crypto=require('crypto');
const {seedCatalog}=require('./catalog');
const root=__dirname, dataDir=path.join(root,'dados'), dbFile=path.join(dataDir,'registros.json');
fs.mkdirSync(dataDir,{recursive:true});
const initial=()=>({settings:{company:'Sanittize',phone:'12991727322',email:'at.sanittize@gmail.com',cnpj:'70.392.606/0001-03',city:'Caraguatatuba',travel:30,terms:'O resultado da remoção de manchas depende da sua origem e do tempo de exposição. A secagem varia conforme o tecido, a temperatura e a ventilação. Aguarde a secagem completa antes de usar o estofado.'},catalog:seedCatalog(),professionals:[],quotes:[],sequence:0});
let db=fs.existsSync(dbFile)?JSON.parse(fs.readFileSync(dbFile,'utf8')):initial();
function persist(){const tmp=dbFile+'.tmp';fs.writeFileSync(tmp,JSON.stringify(db,null,2));fs.renameSync(tmp,dbFile)}
if(!fs.existsSync(dbFile))persist();
const uid=()=>crypto.randomUUID();
const fail=(message,status=400)=>Object.assign(new Error(message),{status});
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
async function body(req){let s='';for await(const c of req){s+=c;if(s.length>8000000)throw fail('Arquivo muito grande.',413)}try{return JSON.parse(s||'{}')}catch{throw fail('Dados inválidos.')}}
function publicQuote(q){return {token:q.token,reference:q.reference,number:q.number,status:q.status,client:q.client.name,address:[q.client.address,q.client.condominium,q.client.block&&'Bloco '+q.client.block,q.client.apartment&&'Apto '+q.client.apartment,q.client.district,q.client.city].filter(Boolean).join(', '),items:q.items,total:q.total,travel:q.travel,discount:q.discount||0,discountPercent:q.discountPercent||0,date:q.date,time:q.time,duration:q.duration,payment:q.payment,notes:q.notes,professional:q.professionalName||'',company:db.settings.company,terms:db.settings.terms,feedback:q.feedback||null}}
function quoteByToken(token){const q=db.quotes.find(x=>x.token===token);if(!q)throw fail('Link não encontrado.',404);return q}
function text(v,max=300){return String(v||'').trim().slice(0,max)}
function price(n){const v=Number(n);if(!Number.isFinite(v)||v<0)throw fail('Valor inválido.');return Math.round(v*100)/100}
function accept(q){
  if(q.status!=='Orçamento')throw fail('Este orçamento já foi aceito.');
  q.number=++db.sequence;q.status='Pedido';q.acceptedAt=new Date().toISOString();
}
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost'), p=url.pathname;
    if(p==='/api/catalogo'&&req.method==='GET')return send(res,200,{catalog:db.catalog,settings:{company:db.settings.company,phone:db.settings.phone,city:db.settings.city,travel:db.settings.travel,pixDiscount:db.settings.pixDiscount||0,cashDiscount:db.settings.cashDiscount||0}});
    if(p==='/api/admin'&&req.method==='GET')return send(res,200,db);
    if(p==='/api/settings'&&req.method==='PUT'){
      const b=await body(req);if(!b.settings||!Array.isArray(b.catalog)||!Array.isArray(b.professionals))throw fail('Dados incompletos.');
      const s=b.settings;
      const percent=v=>{const n=Number(v||0);if(!Number.isFinite(n)||n<0||n>100)throw fail('Desconto deve estar entre 0 e 100%.');return n};
      const settings={company:text(s.company),phone:text(s.phone),email:text(s.email),cnpj:text(s.cnpj),city:text(s.city),travel:price(s.travel),terms:text(s.terms,5000),publicUrl:text(s.publicUrl),pixDiscount:percent(s.pixDiscount),cashDiscount:percent(s.cashDiscount)};
      if(!settings.company)throw fail('Informe a empresa.');
      const catalog=b.catalog.map(r=>({id:text(r.id),category:text(r.category),model:text(r.model),size:text(r.size),service:text(r.service),components:text(r.components,1500),price:r.price===null||r.price===''?null:price(r.price),unit:text(r.unit)||'unidade',seats:!!r.seats}));
      if(catalog.some(r=>!r.id||!r.category||!r.model||!r.size||!r.service)||new Set(catalog.map(r=>r.id)).size!==catalog.length)throw fail('Catálogo inválido.');
      const professionals=b.professionals.map(r=>({id:text(r.id)||uid(),name:text(r.name),cpf:text(r.cpf),photo:typeof r.photo==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(r.photo)?r.photo:''}));
      if(professionals.some(r=>!r.name))throw fail('Informe o nome dos profissionais.');
      db.settings=settings;db.catalog=catalog;db.professionals=professionals;persist();return send(res,200,{ok:true});
    }
    if(p==='/api/quotes'&&req.method==='POST'){
      const b=await body(req), c=b.client||{}, client={name:text(c.name),phone:text(c.phone),email:text(c.email),address:text(c.address),district:text(c.district),city:text(c.city),place:text(c.place),condominium:text(c.condominium),block:text(c.block),apartment:text(c.apartment)};
      if(!client.name||!client.address||!client.city)throw fail('Informe nome, endereço e cidade.');
      if(['Apartamento','Condomínio'].includes(client.place)&&(!client.condominium||!client.block||!client.apartment))throw fail('Informe condomínio, bloco e apartamento.');
      if(!Array.isArray(b.items)||!b.items.length)throw fail('Selecione pelo menos um item.');
      const items=b.items.map(i=>{
        const r=db.catalog.find(x=>x.id===i.id), qty=Number(i.qty), seats=Number(i.seats||0);
        if(!r||r.price===null||!Number.isInteger(qty)||qty<1||qty>10000)throw fail('Item ou quantidade inválida.');
        if((r.seats||r.unit==='lugar')&&(!Number.isInteger(seats)||seats<1||seats>1000))throw fail('Informe o número de lugares.');
        return {...r,qty,seats};
      });
      const travel=b.travel?db.settings.travel:0;
      const subtotal=Math.round(items.reduce((a,i)=>a+i.price*i.qty*(i.unit==='lugar'?i.seats:1),0)*100)/100;
      const payment=text(b.payment), discountPercent=payment==='Pix'?Number(db.settings.pixDiscount||0):payment==='Dinheiro'?Number(db.settings.cashDiscount||0):0;
      const discount=Math.round(subtotal*discountPercent)/100;
      const total=Math.round((subtotal-discount+travel)*100)/100;
      const professional=db.professionals.find(x=>x.id===b.professional);
      const q={token:uid(),reference:'ORC-'+String(db.quotes.length+1).padStart(5,'0'),number:null,status:'Orçamento',client,items,travel,subtotal,discount,discountPercent,total,professionalId:professional?.id||'',professionalName:professional?.name||'',date:text(b.date),time:text(b.time),duration:text(b.duration)||'2',payment,notes:text(b.notes,3000),createdAt:new Date().toISOString()};
      db.quotes.unshift(q);persist();return send(res,201,q);
    }
    const pub=p.match(/^\/api\/public\/([^/]+)(?:\/(accept|feedback))?$/);
    if(pub){
      const q=quoteByToken(pub[1]);
      if(req.method==='GET'&&!pub[2])return send(res,200,publicQuote(q));
      if(req.method==='POST'&&pub[2]==='accept'){
        const b=await body(req);if(b.consent!==true)throw fail('Confirme o aceite.');
        if(typeof b.signature!=='string'||!/^data:image\/png;base64,/.test(b.signature)||b.signature.length>1500000)throw fail('Registre a assinatura.');
        accept(q);q.signature=b.signature;persist();return send(res,200,publicQuote(q));
      }
      if(req.method==='POST'&&pub[2]==='feedback'){
        const b=await body(req);
        if(q.status!=='Concluído'||q.feedback)throw fail('Avaliação indisponível.');
        const company=Number(b.company), professional=Number(b.professional);
        if(![company,professional].every(n=>Number.isInteger(n)&&n>=1&&n<=5))throw fail('Selecione notas de 1 a 5.');
        q.feedback={company,professional,comment:text(b.comment,3000),professionalComment:text(b.professionalComment,3000),at:new Date().toISOString()};
        persist();return send(res,200,publicQuote(q));
      }
    }
    const action=p.match(/^\/api\/quotes\/([^/]+)\/(complete|assign|confirm)$/);
    if(action&&req.method==='POST'){
      const q=quoteByToken(action[1]), b=await body(req);
      if(action[2]==='complete'){if(q.status!=='Pedido')throw fail('Somente pedidos podem ser concluídos.');q.status='Concluído';q.completedAt=new Date().toISOString()}
      else if(action[2]==='confirm'){if(b.confirmed!==true)throw fail('Confirme o aceite recebido.');accept(q);q.acceptedVia='WhatsApp'}
      else{const pro=db.professionals.find(x=>x.id===b.professional);if(!pro)throw fail('Profissional não encontrado.');q.professionalId=pro.id;q.professionalName=pro.name}
      persist();return send(res,200,q);
    }
    const files={'/':'index.html','/index.html':'index.html','/gestao':'gestao.html','/proposta':'gestao.html','/app.js':'app.js','/cliente.js':'cliente.js','/referencias.js':'referencias.js','/style.css':'style.css','/logo.png':'logo.png'};
    for(let i=0;i<12;i++)files['/referencias/ref-'+i+'.png']='referencias/ref-'+i+'.png';
    if(req.method==='GET'&&files[p]){
      const f=files[p], mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png'}[path.extname(f)];
      res.writeHead(200,{'Content-Type':mime});return fs.createReadStream(path.join(root,'public',f)).pipe(res);
    }
    send(res,404,{error:'Página não encontrada.'});
  }catch(e){send(res,e.status||500,{error:e.status?e.message:'Não foi possível concluir a operação.'})}
});
server.listen(Number(process.env.PORT)||3000,'127.0.0.1',()=>console.log('Sanittize disponível em http://127.0.0.1:'+server.address().port));
