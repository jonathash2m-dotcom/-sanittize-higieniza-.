const $=id=>document.getElementById(id);
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const brl=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const dateBR=s=>s?s.split('-').reverse().join('/'):'—';
const digits=s=>String(s||'').replace(/\D/g,'');
let db, page='new', cart=[], draft=null, publicToken=new URLSearchParams(location.search).get('cliente');
async function api(url,method='GET',data){
  const r=await fetch(url,{method,headers:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});
  const result=await r.json();if(!r.ok)throw Error(result.error||'Falha na operação.');return result;
}
function notice(message){$('notice').textContent=message;$('notice').hidden=!message}
function run(fn){return async e=>{try{notice('');await fn(e)}catch(err){notice(err.message)}}}
function button(text,fn,secondary=true){const b=el('button',text,secondary?'secondary':'');b.type='button';b.onclick=run(fn);return b}
function options(node,values,selected){node.replaceChildren();values.forEach(v=>{const o=el('option',v.label??v);o.value=v.value??v;node.append(o)});if(selected!==undefined&&[...node.options].some(o=>o.value===selected))node.value=selected}
function unique(a){return [...new Set(a)]}
function navigate(p){page=p;document.querySelectorAll('.page').forEach(n=>n.hidden=n.id!==p);document.querySelectorAll('#menu button').forEach(b=>b.classList.toggle('selected',b.dataset.page===p));notice('');
  if(p==='quotes'||p==='orders'||p==='feedback')renderLists();
  if(p==='agenda')renderAgenda();
  if(p==='admin')renderAdmin();
  window.scrollTo(0,0);
}
function catalogCascade(changed){
  const cat=$('category'),model=$('model'),size=$('size'),service=$('service');
  if(changed==='all')options(cat,unique(db.catalog.filter(r=>!['Combos','Pacotes'].includes(r.category)).map(r=>r.category)),cat.value);
  let rows=db.catalog.filter(r=>r.category===cat.value);
  options(model,unique(rows.map(r=>r.model)),changed!=='category'?model.value:undefined);
  rows=rows.filter(r=>r.model===model.value);
  options(size,unique(rows.map(r=>r.size)),changed==='all'||changed==='size'?size.value:undefined);
  rows=rows.filter(r=>r.size===size.value);
  options(service,unique(rows.map(r=>r.service)),changed==='all'||changed==='size'?service.value:undefined);
  showPrice();renderCatalogChoices();
}
function renderCatalogChoices(){
  const box=$('catalogChoices');box.replaceChildren();
  for(const [id,label] of [['category','Categoria'],['model','Modelo'],['size','Tamanho / tipo'],['service','Higienização']]){
    const group=el('fieldset',undefined,'choice-group');group.append(el('legend',label));
    if(id==='category'){
      group.append(MattressReferences.categoryGroup([...$(id).options].map(o=>o.value),$(id).value,v=>{$(id).value=v;$(id).dispatchEvent(new Event('change'))}));
      box.append(group);continue;
    }
    if(id!=='category'){
      group.append(MattressReferences.group(id,[...$(id).options].map(o=>o.value),$(id).value,v=>{$(id).value=v;$(id).dispatchEvent(new Event('change'))},$('category').value));
      box.append(group);continue;
    }
    const chips=el('div',undefined,'choices');
    [...$(id).options].forEach(o=>{const l=el('label',undefined,'choice'),i=el('input');i.type='radio';i.name='pick-'+id;i.value=o.value;i.checked=$(id).value===o.value;
      i.onchange=()=>{$(id).value=o.value;$(id).dispatchEvent(new Event('change'))};l.append(i,document.createTextNode(o.textContent));chips.append(l)});
    group.append(chips);box.append(group);
  }
}
function selectedRow(){return db.catalog.find(r=>r.category===$('category').value&&r.model===$('model').value&&r.size===$('size').value&&r.service===$('service').value)}
function showPrice(){const r=selectedRow();$('seatField').hidden=!(r?.seats||r?.unit==='lugar');$('unitPrice').textContent=r&&r.price!==null?brl(r.price)+' / '+r.unit:'Preço pendente no Admin';$('addItem').disabled=!r||r.price===null}
['category','model','size'].forEach(id=>$(id).onchange=()=>catalogCascade(id));$('service').onchange=()=>{showPrice();renderCatalogChoices()};
function cartRender(){
  const box=$('itemList');box.replaceChildren();
  cart.forEach((i,index)=>{const r=db.catalog.find(r=>r.id===i.id);if(!r)return;
    const row=el('div',undefined,'record'),info=el('div');info.append(el('strong',r.model+' · '+r.size),el('small',r.service+' · '+i.qty+' × '+brl(r.price)+(r.seats?' · '+i.seats+' lugares':'')));
    row.append(info,button('Remover',()=>{cart.splice(index,1);cartRender()}));box.append(row);
  });
  const travel=$('travel').checked?db.settings.travel:0;
  const subtotal=cart.reduce((a,i)=>{const r=db.catalog.find(r=>r.id===i.id);return a+(r?.price||0)*i.qty*(r?.unit==='lugar'?i.seats:1)},0);
  const percent=$('payment').value==='Pix'?(db.settings.pixDiscount||0):$('payment').value==='Dinheiro'?(db.settings.cashDiscount||0):0;
  const discount=Math.round(subtotal*percent)/100;
  $('discountLabel').textContent=percent?'Desconto '+percent+'% · '+brl(discount):'';
  $('total').textContent=brl(subtotal-discount+travel);
}
$('addItem').onclick=run(()=>{const r=selectedRow(),qty=Number($('qty').value),seats=Number($('seats').value);
  if(!r||r.price===null||!Number.isInteger(qty)||qty<1||qty>10000||(r.seats||r.unit==='lugar')&&(!Number.isInteger(seats)||seats<1||seats>1000))throw Error('Informe quantidades válidas.');
  cart.push({id:r.id,qty,seats:r.seats||r.unit==='lugar'?seats:0});cartRender();
});
$('travel').onchange=cartRender;
$('payment').onchange=cartRender;
function condoFields(){const active=['Apartamento','Condomínio'].includes($('place').value);$('condoFields').hidden=!active;['condominium','block','apartment'].forEach(id=>{$(id).required=active})}
$('place').onchange=condoFields;
$('city').onchange=()=>{$('travel').checked=$('city').value.trim().toLocaleLowerCase('pt-BR')!==db.settings.city.trim().toLocaleLowerCase('pt-BR');cartRender()};
$('quoteForm').onsubmit=run(async e=>{e.preventDefault();if(!cart.length)throw Error('Adicione pelo menos um serviço.');
  const client={name:$('clientName').value,phone:$('clientPhone').value,email:$('clientEmail').value,address:$('address').value,district:$('district').value,city:$('city').value,place:$('place').value,condominium:$('condominium').value,block:$('block').value,apartment:$('apartment').value};
  if(![10,11,12,13].includes(digits(client.phone).length))throw Error('Informe o WhatsApp com DDD.');
  const q=await api('/api/quotes','POST',{client,items:cart,travel:$('travel').checked,date:$('date').value,time:$('time').value,duration:$('duration').value,professional:$('professional').value,payment:$('payment').value,notes:$('notes').value});
  await reload();$('quoteForm').reset();condoFields();$('city').value=db.settings.city;cart=[];cartRender();navigate('quotes');notice('Orçamento '+q.reference+' salvo. Abra o WhatsApp para compartilhar.');
});
function proOptions(){options($('professional'),[{value:'',label:'A definir'},...db.professionals.map(p=>({value:p.id,label:p.name}))])}
async function reload(){db=await api('/api/admin');proOptions();catalogCascade('all');$('city').value=db.settings.city;$('travelLabel').textContent='('+brl(db.settings.travel)+')';cartRender()}
function link(q){const base=(db.settings.publicUrl||location.origin).replace(/\/$/,'');return base+'/proposta?cliente='+encodeURIComponent(q.token)}
function summary(q){return q.items.map(i=>i.qty+' × '+i.model+' · '+i.size+' · '+i.service+(i.seats?' ('+i.seats+' lugares)':'')+(i.components?' · Inclui: '+i.components:'')+' — '+brl(i.price*i.qty*(i.unit==='lugar'?i.seats:1))).join('\n')}
function wa(phone,message){let p=digits(phone);if(p.length===10||p.length===11)p='55'+p;if(!p)throw Error('Telefone indisponível.');window.open('https://wa.me/'+p+'?text='+encodeURIComponent(message),'_blank','noopener')}
function share(q,kind){
  const title=q.number?'Pedido #'+String(q.number).padStart(5,'0'):'Orçamento '+q.reference;
  let msg='Olá, '+q.client.name+'! '+db.settings.company+' apresenta seu '+title+'.\n'+summary(q)+'\nTotal: '+brl(q.total)+'\nData: '+dateBR(q.date)+' às '+q.time;
  if(q.discount)msg+='\nDesconto '+q.discountPercent+'%: '+brl(q.discount);
  if(q.professionalName)msg+='\nProfissional: '+q.professionalName;
  if(!db.settings.publicUrl){
    msg+='\nDeslocamento: '+brl(q.travel)+'\nPagamento: '+q.payment+'\n'+db.settings.terms;
    msg+=kind==='feedback'?'\nResponda com notas de 1 a 5 para a empresa e o profissional e seus comentários.':q.number?'\nPedido confirmado.':'\nPara aceitar, responda ACEITO a esta mensagem.';
  }else msg+='\n'+(kind==='feedback'?'Avalie o atendimento: ':q.number?'Consulte seu pedido: ':'Consulte e aceite o orçamento: ')+link(q);
  wa(q.client.phone,msg);
}
function card(q){
  const box=el('article',undefined,'panel'),head=el('div',undefined,'section-head');
  head.append(el('h2',q.number?'Pedido #'+String(q.number).padStart(5,'0'):q.reference),el('span',q.status,'badge'));box.append(head);
  box.append(el('strong',q.client.name),el('p',dateBR(q.date)+' às '+q.time+' · '+q.client.city+' · '+q.client.place));
  if(q.client.condominium)box.append(el('p',q.client.condominium+' · Bloco '+q.client.block+' · Apto '+q.client.apartment));
  box.append(el('p',summary(q),'multiline'));
  if(q.discount)box.append(el('p','Desconto '+q.discountPercent+'% · '+brl(q.discount)));
  box.append(el('strong',brl(q.total)));
  const visual=MattressReferences.summary(q.items);if(visual)box.append(visual);
  if(q.professionalName)box.append(el('p','Profissional · '+q.professionalName));
  const actions=el('div',undefined,'card-actions');actions.append(button('WhatsApp',()=>share(q,q.number?'order':'quote'),false),button('Imprimir',()=>printQuote(q)),button('E-mail',()=>{
    const addr=q.client.email||db.settings.email;location.href='mailto:'+encodeURIComponent(addr)+'?subject='+encodeURIComponent(q.number?'Pedido Sanittize':'Orçamento Sanittize')+'&body='+encodeURIComponent(summary(q)+'\nTotal: '+brl(q.total)+'\n'+(db.settings.publicUrl?link(q):'Responda ACEITO para confirmar.'));
  }));
  if(q.status==='Orçamento')actions.append(button('Registrar aceite recebido',async()=>{
    if(!confirm('O cliente confirmou o aceite pelo WhatsApp?'))return;
    await api('/api/quotes/'+q.token+'/confirm','POST',{confirmed:true});await reload();renderLists();notice('Pedido numerado criado.');
  }));
  if(q.status==='Pedido')actions.append(button('Concluir serviço',async()=>{if(!confirm('Marcar o serviço como concluído?'))return;await api('/api/quotes/'+q.token+'/complete','POST',{});await reload();renderLists();renderAgenda();notice('Serviço concluído. Envie o link de avaliação ao cliente.')}));
  if(q.status==='Concluído'&&!q.feedback)actions.append(button('Solicitar avaliação',()=>share(q,'feedback')),button('Registrar avaliação recebida',()=>feedbackForm(q)));
  if(q.number)actions.append(button('Google Agenda',()=>calendar(q)));
  if(q.client.place==='Condomínio'||q.client.place==='Apartamento'){
    const pro=db.professionals.find(p=>p.id===q.professionalId);
    if(pro)actions.append(button('Identificação do profissional',()=>professionalCard(pro,q)));
  }
  if(q.status!=='Concluído'){
    const select=el('select');options(select,[{value:'',label:'Alterar profissional'},...db.professionals.map(p=>({value:p.id,label:p.name}))],q.professionalId);
    select.onchange=run(async()=>{if(!select.value)return;await api('/api/quotes/'+q.token+'/assign','POST',{professional:select.value});await reload();renderLists();notice('Profissional atualizado.')});actions.append(select);
  }
  box.append(actions);return box;
}
function feedbackForm(q){
  const box=el('div',undefined,'panel overlay-card');box.append(el('h2','Avaliação recebida'));
  const company=el('select'),professional=el('select'),scores=[{value:'',label:'Selecione'},...[1,2,3,4,5].map(n=>({value:String(n),label:n+' / 5'}))];
  options(company,scores);options(professional,scores);
  const comment=el('textarea'),pc=el('textarea');
  box.append(field('Nota da empresa',company),field('Comentário sobre a empresa',comment),field('Nota do profissional',professional),field('Comentário sobre o profissional',pc),
    button('Salvar avaliação',async()=>{await api('/api/public/'+q.token+'/feedback','POST',{company:company.value,professional:professional.value,comment:comment.value,professionalComment:pc.value});box.remove();await reload();renderLists();renderAgenda();notice('Avaliação registrada.')},false),
    button('Fechar',()=>box.remove()));document.body.append(box);
}
function fillList(id,rows,render){const box=$(id);box.replaceChildren();if(!rows.length)box.append(el('p','Nenhum registro disponível.','muted'));rows.forEach(q=>box.append(render(q)))}
function renderLists(){
  fillList('quoteList',db.quotes.filter(q=>q.status==='Orçamento'),card);
  fillList('orderList',db.quotes.filter(q=>q.status!=='Orçamento'),card);
  fillList('feedbackList',db.quotes.filter(q=>q.feedback),q=>{const b=el('article',undefined,'panel');b.append(el('h2',q.client.name),el('p','Pedido #'+q.number+' · Empresa: '+q.feedback.company+'/5 · Profissional: '+q.feedback.professional+'/5'),el('p','Empresa: '+(q.feedback.comment||'Sem comentário')),el('p','Profissional: '+(q.feedback.professionalComment||'Sem comentário')));return b});
}
function renderAgenda(){const date=$('agendaDate').value;fillList('agendaList',db.quotes.filter(q=>q.number&&q.date===date).sort((a,b)=>a.time.localeCompare(b.time)),card)}
function calendar(q){
  const start=new Date(q.date+'T'+q.time);if(!Number.isFinite(start.getTime()))throw Error('Data inválida.');
  const end=new Date(start.getTime()+Number(q.duration)*3600000),stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const u=new URL('https://calendar.google.com/calendar/render');u.search=new URLSearchParams({action:'TEMPLATE',text:'Sanittize · '+q.client.name,dates:stamp(start)+'/'+stamp(end),details:summary(q),location:[q.client.address,q.client.district,q.client.city].join(', ')});
  window.open(u.toString(),'_blank','noopener');
}
function printQuote(q){
  let sheet=$('printSheet');if(sheet)sheet.remove();sheet=el('article');sheet.id='printSheet';
  const img=el('img');img.src='/logo.png';img.width=140;sheet.append(img,el('h1',q.number?'Pedido #'+q.number:q.reference),el('p',q.client.name),el('p',[q.client.address,q.client.condominium,q.client.block&&'Bloco '+q.client.block,q.client.apartment&&'Apto '+q.client.apartment,q.client.district,q.client.city].filter(Boolean).join(', ')),el('p',dateBR(q.date)+' às '+q.time),el('p',summary(q),'multiline'),el('p','Deslocamento: '+brl(q.travel)),el('p','Desconto: '+brl(q.discount)),el('h2','Total: '+brl(q.total)),el('p','Pagamento: '+q.payment),el('p','Profissional: '+(q.professionalName||'A definir')),el('p',db.settings.terms));
  const visual=MattressReferences.summary(q.items);if(visual)sheet.append(visual);
  if(q.signature){const sig=el('img');sig.src=q.signature;sig.width=240;sheet.append(el('p','Assinatura do cliente'),sig)}
  if(q.acceptedVia)sheet.append(el('p','Aceite registrado via '+q.acceptedVia));
  document.body.append(sheet);if(q.signature){const sig=sheet.lastElementChild;if(sig.complete)window.print();else sig.onload=()=>window.print()}else window.print();
}
function professionalCard(pro,q){
  const box=el('div',undefined,'panel overlay-card');box.append(el('h2','Identificação para o condomínio'));
  if(pro.photo){const img=el('img');img.src=pro.photo;img.className='pro-photo';box.append(img)}
  box.append(el('p','Nome: '+pro.name),el('p','CPF: '+(pro.cpf||'Não informado')),el('p','Serviço: '+dateBR(q.date)+' às '+q.time));
  const phone=el('input');phone.type='tel';phone.placeholder='WhatsApp da portaria com DDD';box.append(phone);
  box.append(button('Abrir WhatsApp com dados',()=>wa(phone.value,'Profissional autorizado para atendimento Sanittize\nNome: '+pro.name+'\nCPF: '+pro.cpf+'\nData: '+dateBR(q.date)+' às '+q.time+'\nA foto pode ser anexada à conversa.'),false));
  if(pro.photo)box.append(button('Baixar foto para anexar',()=>{const a=el('a');a.href=pro.photo;a.download='profissional-'+pro.name.replace(/[^a-zA-Z0-9]/g,'-')+(pro.photo.startsWith('data:image/png')?'.png':pro.photo.startsWith('data:image/webp')?'.webp':'.jpg');a.click()}));
  box.append(button('Fechar',()=>box.remove()));document.body.append(box);
}
const settingFields={aCompany:'company',aPhone:'phone',aEmail:'email',aCnpj:'cnpj',aCity:'city',aTravel:'travel',aTerms:'terms',aUrl:'publicUrl',aPixDiscount:'pixDiscount',aCashDiscount:'cashDiscount'};
function renderBundles(){
  const box=$('bundleList');box.replaceChildren();
  db.catalog.filter(r=>['Combos','Pacotes'].includes(r.category)).forEach(r=>{
    const row=el('div',undefined,'panel'),grid=el('div',undefined,'grid');
    grid.append(field('Nome',input(r.model,v=>r.model=v)),field('Preço (R$)',input(r.price,v=>r.price=v===''?null:Number(v),'number')),
      field('Inclui',input(r.components||r.size,v=>{r.components=v;r.size=v||'Preço fechado'})));
    row.append(grid,button('Remover oferta',()=>{if(confirm('Remover esta oferta?')){db.catalog=db.catalog.filter(x=>x.id!==r.id);renderBundles();renderCatalog()}}));box.append(row);
  });
}
$('addBundle').onclick=run(()=>{
  const category=$('bundleType').value,model=$('bundleName').value.trim(),components=$('bundleComponents').value.trim(),raw=$('bundlePrice').value,price=Number(raw);
  if(!model||!components||raw===''||!Number.isFinite(price)||price<0)throw Error('Informe nome, serviços e preço da oferta.');
  if(db.catalog.some(r=>r.category===category&&r.model===model))throw Error('Já existe uma oferta com esse nome.');
  db.catalog.push({id:crypto.randomUUID(),category,model,size:components,components,service:'Oferta completa',price,unit:category==='Combos'?'combo':'pacote',seats:false});
  $('bundleName').value='';$('bundleComponents').value='';$('bundlePrice').value='';renderBundles();renderCatalog();notice('Oferta adicionada. Salve as personalizações.');
});
function renderAdmin(){
  $('adminReferences').replaceChildren(MattressReferences.overview());
  Object.entries(settingFields).forEach(([id,key])=>{$(id).value=db.settings[key]??(key.endsWith('Discount')?0:'');$(id).oninput=()=>{db.settings[key]=['travel','pixDiscount','cashDiscount'].includes(key)?Number($(id).value):$(id).value}});
  options($('adminCategory'),unique(db.catalog.map(r=>r.category)), $('adminCategory').value);
  renderCatalog();renderProfessionals();renderBundles();
}
function input(value,change,type='text'){
  const n=el('input');n.type=type;n.value=value??'';n.oninput=()=>change(n.value);return n;
}
function field(label,node){const l=el('label',label);l.append(node);return l}
function renderCatalog(){
  const box=$('catalogList');box.replaceChildren();
  db.catalog.filter(r=>r.category===$('adminCategory').value).forEach(r=>{
    const row=el('div',undefined,'catalog-row');
    row.append(field('Modelo',input(r.model,v=>r.model=v)),field('Tamanho',input(r.size,v=>r.size=v)),field('Serviço',input(r.service,v=>r.service=v)));
    const p=input(r.price,v=>r.price=v===''?null:Number(v),'number');p.min='0';p.step='.01';
    const unit=el('select');options(unit,['unidade','veículo','lugar','módulo','combo','pacote'],r.unit);unit.onchange=()=>r.unit=unit.value;
    const check=el('input');check.type='checkbox';check.checked=r.seats;check.onchange=()=>r.seats=check.checked;
    row.append(field('Preço (R$)',p),field('Cobrança por',unit),field('Nº de lugares',check),button('Excluir',()=>{if(confirm('Excluir este item do catálogo?')){db.catalog=db.catalog.filter(x=>x.id!==r.id);renderCatalog()}}));box.append(row);
  });
}
$('adminCategory').onchange=renderCatalog;
$('addCatalog').onclick=run(()=>{
  const category=prompt('Categoria do novo item',$('adminCategory').value);if(!category?.trim())return;
  const model=prompt('Modelo');if(!model?.trim())return;
  const size=prompt('Tamanho ou tipo');if(!size?.trim())return;
  const service=prompt('Tipo de higienização','Completa');if(!service?.trim())return;
  db.catalog.push({id:crypto.randomUUID(),category:category.trim(),model:model.trim(),size:size.trim(),service:service.trim(),price:null,unit:'unidade',seats:false});
  options($('adminCategory'),unique(db.catalog.map(r=>r.category)),category.trim());renderCatalog();
});
function renderProfessionals(){
  const box=$('proList');box.replaceChildren();
  db.professionals.forEach(p=>{
    const row=el('div',undefined,'panel'),grid=el('div',undefined,'grid');
    grid.append(field('Nome',input(p.name,v=>p.name=v)),field('CPF',input(p.cpf,v=>p.cpf=v)));
    const file=el('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';
    file.onchange=run(async()=>{const f=file.files[0];if(!f)return;if(f.size>1000000)throw Error('Use uma foto de até 1 MB.');
      p.photo=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(f)});renderProfessionals();
    });
    grid.append(field('Foto do profissional',file));row.append(grid);
    if(p.photo){const img=el('img');img.src=p.photo;img.className='pro-photo';row.append(img)}
    row.append(button('Remover profissional',()=>{if(confirm('Remover este profissional do cadastro?')){db.professionals=db.professionals.filter(x=>x.id!==p.id);row.remove()}}));box.append(row);
  });
  if(!db.professionals.length)box.append(el('p','Nenhum profissional cadastrado.','muted'));
}
$('addPro').onclick=()=>{db.professionals.push({id:crypto.randomUUID(),name:'',cpf:'',photo:''});renderProfessionals()};
$('saveAdmin').onclick=run(async()=>{
  await api('/api/settings','PUT',{settings:db.settings,catalog:db.catalog,professionals:db.professionals});
  await reload();renderAdmin();notice('Personalizações salvas.');
});
function customerSummary(q){
  const box=$('customer');box.replaceChildren();
  box.append(el('div','ÁREA DO CLIENTE','eyebrow'),el('h1',q.number?'Pedido #'+String(q.number).padStart(5,'0'):'Orçamento '+q.reference),
    el('p','Olá, '+q.client+'!'),el('p',dateBR(q.date)+' às '+q.time+' · '+q.duration+' h'),
    el('p',q.items.map(i=>i.qty+' × '+i.model+' · '+i.size+' · '+i.service+(i.seats?' · '+i.seats+' lugares':'')+(i.components?' · '+i.components:'')).join('\n'),'multiline'),
    el('p','Local: '+q.address),el('p','Deslocamento: '+brl(q.travel)),el('p','Desconto: '+brl(q.discount)),el('h2','Total: '+brl(q.total)),el('p','Pagamento: '+q.payment),el('p','Profissional: '+(q.professional||'A definir')),el('p','Observações: '+(q.notes||'—')),el('p',q.terms,'terms'));
  const visual=MattressReferences.summary(q.items);if(visual)box.append(visual);return box;
}
function customerSignature(box){
  const canvas=el('canvas');canvas.width=800;canvas.height=200;canvas.className='sign-canvas';box.append(el('p','Assine abaixo para confirmar o aceite.'),canvas);
  const ctx=canvas.getContext('2d');ctx.strokeStyle='#123957';ctx.lineWidth=3;ctx.lineCap='round';let down=false,marked=false;
  function pos(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]}
  canvas.onpointerdown=e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);down=true;marked=true;ctx.beginPath();ctx.moveTo(...pos(e));ctx.lineTo(pos(e)[0]+.1,pos(e)[1]+.1);ctx.stroke()};
  canvas.onpointermove=e=>{if(!down)return;ctx.lineTo(...pos(e));ctx.stroke()};
  canvas.onpointerup=canvas.onpointercancel=()=>down=false;
  box.append(button('Limpar assinatura',()=>{ctx.clearRect(0,0,800,200);marked=false}));
  return ()=>marked?canvas.toDataURL('image/png'):'';
}
function renderCustomer(q){
  const box=customerSummary(q);
  if(q.status==='Orçamento'){
    const consent=el('input');consent.type='checkbox';const label=el('label',undefined,'check');label.append(consent,document.createTextNode('Li e aceito o orçamento e as condições.'));
    box.append(label);const signature=customerSignature(box);
    box.append(button('Aceitar e gerar pedido',async()=>{
      if(!consent.checked||!signature())throw Error('Confirme o aceite e assine.');
      const result=await api('/api/public/'+publicToken+'/accept','POST',{consent:true,signature:signature()});renderCustomer(result);notice('Pedido confirmado.');
    },false));
  }else if(q.status==='Concluído'&&!q.feedback){
    box.append(el('h2','Avalie o atendimento'));
    const company=el('select'),pro=el('select');const scores=[{value:'',label:'Selecione a nota'},...[1,2,3,4,5].map(n=>({value:String(n),label:n+' / 5'}))];options(company,scores);options(pro,scores);
    const comment=el('textarea'),pc=el('textarea');box.append(field('Nota da empresa',company),field('O que achou da empresa?',comment),field('Nota do profissional',pro),field('O que achou do profissional?',pc));
    box.append(button('Enviar avaliação',async()=>{
      const result=await api('/api/public/'+publicToken+'/feedback','POST',{company:company.value,professional:pro.value,comment:comment.value,professionalComment:pc.value});renderCustomer(result);notice('Avaliação registrada. Obrigado!');
    },false));
  }else box.append(el('p',q.feedback?'Avaliação registrada. Obrigado!':'Pedido confirmado. Serviço agendado.'));
}
async function start(){
  if(publicToken){
    $('menu').hidden=true;document.querySelectorAll('.page').forEach(p=>p.hidden=p.id!=='customer');
    renderCustomer(await api('/api/public/'+encodeURIComponent(publicToken)));return;
  }
  await reload();const today=new Date();$('agendaDate').value=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');navigate('new');
}
document.querySelectorAll('#menu button').forEach(b=>b.onclick=()=>navigate(b.dataset.page));
$('agendaDate').onchange=renderAgenda;
start().catch(e=>notice(e.message));
