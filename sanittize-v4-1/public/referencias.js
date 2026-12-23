(function(root){
  const services=[
    'Somente a parte superior do colchão','Parte superior + laterais','Colchão completo',
    'Os dois lados','Colchão + box','Colchão + cabeceira estofada','Cama completa com partes estofadas'
  ];
  const sizes=['Solteiro 88 × 188 cm','Viúva 96 × 203 cm','Casal 138 × 188 cm','Queen 158 × 198 cm','King 193 × 203 cm'];
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function indexFor(kind,value){
    const list=kind==='size'?sizes:services, v=norm(value);
    let index=list.findIndex(x=>norm(x)===v);
    if(index>=0)return index;
    if(kind==='size')return list.findIndex(x=>v.startsWith(norm(x).split(' ')[0]+' '));
    const aliases=['parte superior','superior e laterais','colchao completo','dois lados','colchao e box','colchao e cabeceira','cama completa'];
    return aliases.findIndex(x=>v.includes(x));
  }
  function art(kind,value,active=false){
    const i=indexFor(kind,value);if(i<0)return null;
    const card=document.createElement('span');card.className='reference-art'+(active?' active':'');
    const img=document.createElement('img');img.src='/referencias/ref-'+(kind==='size'?i+7:i)+'.png';img.alt='';
    const label=document.createElement('span');label.textContent=value;card.append(img,label);return card;
  }
  function group(kind,values,selected,onChange){
    const holder=document.createElement('div');holder.className='reference-grid';
    values.forEach(value=>{
      const label=document.createElement('label');label.className='reference-choice';
      const radio=document.createElement('input');radio.type='radio';radio.name='reference-'+kind;radio.value=value;radio.checked=value===selected;
      radio.onchange=()=>onChange(value);
      const visual=art(kind,value,radio.checked);if(visual)label.append(radio,visual);
      else label.append(radio,document.createTextNode(value));
      holder.append(label);
    });return holder;
  }
  function summary(items){
    const rows=items.filter(i=>i.category==='Colchões');if(!rows.length)return null;
    const box=document.createElement('div');box.className='reference-summary';
    const seen=new Set();
    rows.forEach(row=>{const key=row.size+'|'+row.service;if(seen.has(key))return;seen.add(key);
      const line=document.createElement('div');line.className='reference-summary-line';
      [art('size',row.size),art('service',row.service)].filter(Boolean).forEach(x=>line.append(x));box.append(line);
    });return box;
  }
  function overview(){
    const box=document.createElement('div');box.className='reference-overview';
    const note=document.createElement('p');note.className='reference-note';note.textContent='Antes de começar, confirme exatamente o que faz parte do serviço.';box.append(note);
    [['Serviços do colchão','service',services],['Tamanhos de referência','size',sizes]].forEach(([title,kind,values])=>{
      const h=document.createElement('h3');h.textContent=title;const grid=document.createElement('div');grid.className='reference-grid';
      values.forEach(v=>{const a=art(kind,v);if(a)grid.append(a)});box.append(h,grid);
    });return box;
  }
  const api={services,sizes,group,summary,overview};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.MattressReferences=api;
})(globalThis);
