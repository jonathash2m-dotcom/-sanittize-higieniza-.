const $=id=>document.getElementById(id);
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n};
const brl=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const digits=s=>String(s||'').replace(/\D/g,'');
let data, pick={}, items=[];
const keys=['category','model','size','service'], labels=['Categoria','Modelo','Tamanho / tipo','Higienização'];
function message(s){$('clientNotice').textContent=s;$('clientNotice').hidden=!s}
function choices(){
  const box=$('cChoices');box.replaceChildren();let rows=data.catalog;
  keys.forEach((key,index)=>{
    const values=[...new Set(rows.map(r=>r[key]))];
    if(!values.includes(pick[key]))pick[key]=values[0];
    const group=el('fieldset',undefined,'choice-group'),chips=el('div',undefined,'choices');group.append(el('legend',labels[index]));
    if(key==='category'){
      group.append(MattressReferences.categoryGroup(values,pick[key],v=>{pick[key]=v;keys.slice(index+1).forEach(k=>delete pick[k]);choices()}));
      box.append(group);rows=rows.filter(r=>r[key]===pick[key]);return;
    }
    if(key!=='category'){
      group.append(MattressReferences.group(key,values,pick[key],v=>{pick[key]=v;keys.slice(index+1).forEach(k=>delete pick[k]);choices()},pick.category));
      box.append(group);rows=rows.filter(r=>r[key]===pick[key]);return;
    }
    values.forEach(v=>{const l=el('label',undefined,'choice'),i=el('input');i.type='radio';i.name='c-'+key;i.checked=pick[key]===v;
      i.onchange=()=>{pick[key]=v;keys.slice(index+1).forEach(k=>delete pick[k]);choices()};l.append(i,document.createTextNode(v));chips.append(l)});
    group.append(chips);box.append(group);rows=rows.filter(r=>r[key]===pick[key]);
  });
  const r=rows[0];$('cSeatField').hidden=!(r?.seats||r?.unit==='lugar');
  $('cPrice').textContent=r?(r.price===null?'Sob consulta':brl(r.price)+' / '+r.unit):'Sem opções disponíveis';
  if(r?.components)box.append(el('p','Inclui: '+r.components,'muted'));
  $('cAdd').disabled=!r;
}
function selected(){return data.catalog.find(r=>keys.every(k=>r[k]===pick[k]))}
function totals(){
  const subtotal=items.reduce((a,i)=>a+(i.row.price||0)*i.qty*(i.row.unit==='lugar'?i.seats:1),0);
  const unknown=items.some(i=>i.row.price===null);
  const payment=$('cPayment').value,percent=payment==='Pix'?data.settings.pixDiscount:payment==='Dinheiro'?data.settings.cashDiscount:0;
  const discount=Math.round(subtotal*percent)/100,travel=$('cTravel').checked?data.settings.travel:0;
  $('cDiscount').textContent=percent?'Desconto de '+percent+'% via '+payment+(unknown?'':' · '+brl(discount)):'';
  $('cTotal').textContent=unknown?'Sob consulta':brl(subtotal-discount+travel);
  return {discount,percent,travel,unknown,total:subtotal-discount+travel};
}
function renderItems(){
  const box=$('cItems');box.replaceChildren();
  items.forEach((item,index)=>{
    const row=el('div',undefined,'record'),info=el('div'),r=item.row;
    info.append(el('strong',item.qty+' × '+r.model+' · '+r.size),el('small',r.service+(item.seats?' · '+item.seats+' lugares':'')+(r.components?' · '+r.components:'')));
    const visual=MattressReferences.summary([r]);if(visual)info.append(visual);
    const b=el('button','Remover','secondary');b.type='button';b.onclick=()=>{items.splice(index,1);renderItems()};row.append(info,b);box.append(row);
  });totals();
}
$('cAdd').onclick=()=>{
  const row=selected(),qty=Number($('cQty').value),seats=row&&(row.seats||row.unit==='lugar')?Number($('cSeats').value):0;
  if(!row||!Number.isInteger(qty)||qty<1||qty>10000||((row.seats||row.unit==='lugar')&&(!Number.isInteger(seats)||seats<1||seats>1000))){message('Informe quantidades válidas.');return}
  message('');items.push({row,qty,seats});renderItems();
};
function condo(){
  const active=['Apartamento','Condomínio'].includes($('cPlace').value);$('cCondoFields').hidden=!active;
  ['cCondo','cBlock','cApartment'].forEach(id=>$(id).required=active);
}
$('cPlace').onchange=condo;$('cPayment').onchange=()=>data&&totals();$('cTravel').onchange=()=>data&&totals();
$('cCity').onchange=()=>{if(data){$('cTravel').checked=$('cCity').value.trim().toLocaleLowerCase('pt-BR')!==data.settings.city.trim().toLocaleLowerCase('pt-BR');totals()}};
$('requestForm').onsubmit=e=>{
  e.preventDefault();if(!data||!items.length){message('Adicione pelo menos um serviço.');return}
  if(![10,11,12,13].includes(digits($('cPhone').value).length)){message('Informe seu WhatsApp com DDD.');return}
  const t=totals(),lines=items.map(i=>i.qty+' × '+i.row.model+' · '+i.row.size+' · '+i.row.service+(i.seats?' · '+i.seats+' lugares':'')+(i.row.components?' · Inclui '+i.row.components:''));
  const active=['Apartamento','Condomínio'].includes($('cPlace').value);
  const msg=['Olá! Gostaria de receber uma proposta.','Nome: '+$('cName').value,'WhatsApp: '+$('cPhone').value,'Local: '+$('cPlace').value,'Endereço: '+[$('cAddress').value,$('cDistrict').value,$('cCity').value].filter(Boolean).join(', '),
    ...(active?['Condomínio: '+$('cCondo').value+' · Bloco '+$('cBlock').value+' · Apto '+$('cApartment').value]:[]),...lines,
    'Pagamento: '+$('cPayment').value,'Deslocamento: '+brl(t.travel),...(t.percent?['Desconto: '+t.percent+'%']:[]),'Estimativa: '+(t.unknown?'Sob consulta':brl(t.total)),'Observações: '+$('cNotes').value].join('\n');
  let phone=digits(data.settings.phone);if(phone.length===10||phone.length===11)phone='55'+phone;
  if(!phone){message('O WhatsApp da empresa ainda não foi informado.');return}
  window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(msg),'_blank','noopener');
  message('Confira a mensagem no WhatsApp e envie para solicitar a proposta.');
};
fetch('/api/catalogo').then(r=>r.json()).then(result=>{data=result;data.catalog=data.catalog.filter(r=>!['Combos','Pacotes'].includes(r.category));$('cCity').value=data.settings.city;$('cTravelLabel').textContent='('+brl(data.settings.travel)+')';choices();renderItems()}).catch(()=>message('Não foi possível carregar o catálogo.'));
