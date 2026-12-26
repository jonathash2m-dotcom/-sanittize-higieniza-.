(function(root){
  const services=[
    'Somente a parte superior do colchão','Parte superior + laterais','Colchão completo',
    'Os dois lados','Colchão + box','Colchão + cabeceira estofada','Cama completa com partes estofadas'
  ];
  const sizes=['Solteiro 88 × 188 cm','Viúva 96 × 203 cm','Casal 138 × 188 cm','Queen 158 × 198 cm','King 193 × 203 cm'];
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const ns='http://www.w3.org/2000/svg';
  const ink='#176d70', light='#e2f2ef', mid='#a8d5d1', shade='#79b5b2', white='#f8fcfb';
  const path=(d,fill='none',extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
  const rect=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const line=(d,extra='')=>path(d,'none',extra);
  function mattress(width=100,mode=-1){
    const x=27, y=66, dx=24, dy=-34, h=13, r=x+width;
    const top=mode===0||mode===1?'#a8dcd4':light;
    const side=mode===1||mode===2?'#80bdb5':mid;
    let s='';
    if(mode===4||mode===6){
      s+=path(`M${x} 79 H${r} L${r+dx} 45 V58 L${r} 94 H${x}Z`,shade);
      s+=line(`M${x+4} 94 v4 M${r-4} 94 v4 M${r+dx-4} 57 v4`);
    }
    if(mode===5||mode===6){
      s+=path(`M${x+dx} 34 V14 Q${x+dx} 11 ${x+dx+4} 11 H${r+dx-3} Q${r+dx} 11 ${r+dx} 15 V34Z`,mid);
      s+=line(`M${x+dx+5} 17 H${r+dx-5}`);
    }
    s+=path(`M${x} ${y} L${x+dx} ${y+dy} Q${x+dx+2} 29 ${x+dx+5} 29 H${r+dx-3} Q${r+dx+2} 29 ${r+dx} 33 L${r} 66Z`,top);
    s+=path(`M${x} 66 H${r} V${y+h} H${x+3} Q${x} ${y+h} ${x} 76Z`,side);
    s+=path(`M${r} 66 L${r+dx} 33 V45 L${r} 79Z`,shade);
    s+=line(`M${x+2} 70 H${r} L${r+dx-1} 37 M${x+2} 75 H${r} L${r+dx-1} 42`, 'stroke-width="1"');
    for(let row=0;row<3;row++)for(let col=0;col<Math.floor(width/16);col++){
      const xx=x+10+col*15+row*5, yy=59-row*10;
      if(xx+5<r+row*5)s+=line(`M${xx-4} ${yy} l4 -3 4 3 -4 3Z`,'stroke-width=".8" opacity=".75"');
    }
    if(mode===3)s+=line('M80 20 Q100 9 119 20 l-7 -1 M119 20 l-3 -6','stroke-width="2"');
    return s;
  }
  function seat(kind='sofa',variant=''){
    const v=norm(variant), chair=kind!=='sofa', dining=kind==='chair', n=chair?1:(v.includes('2 lugar')?2:3);
    if(dining){
      const full=v.includes('toda')||v.includes('completa');
      return path('M57 65 L63 91 M104 65 L108 91 M72 72 L76 98 M119 69 L123 91','none','stroke-width="3"')+
        path('M59 48 L58 24 Q58 19 64 18 L104 16 Q111 16 113 23 L116 48Z',full?mid:light)+
        path('M56 56 L72 48 119 48 124 58 108 69 59 68Z',light)+
        path('M59 62 L108 63 124 55 V63 L108 73 59 70Z',mid)+line('M66 25 L105 23 M64 58 L107 58');
    }
    const left=chair?49:23, right=chair?115:145, back=v.includes('reclin')?28:24;
    let s=path(`M${left+5} 81 l1 10 h6 l2 -10 M${right-8} 81 l1 10 h6 l2 -10`,shade);
    s+=path(`M${left+8} 53 L${left+5} ${back+6} Q${left+5} ${back} ${left+11} ${back} H${right-7} Q${right} ${back} ${right+1} ${back+7} L${right+4} 54Z`,mid);
    for(let i=1;i<n;i++){let x=left+8+(right-left-10)*i/n;s+=line(`M${x} ${back+3} l1 28`,'stroke-width="1.1"')}
    const ext=v.includes('retratil')||v.includes('cama')||v.includes('reclin')?15:0;
    s+=path(`M${left+3} 58 L${left+15} 48 H${right+3} L${right+10} 65 L${right-1} ${75+ext} H${left-1}Z`,light);
    for(let i=1;i<n;i++){let x=left+(right-left)*i/n;s+=line(`M${x+6} 50 L${x-2} ${73+ext}`,'stroke-width="1.2"')}
    s+=path(`M${left-1} ${73+ext} H${right-1} L${right+10} 65 V${76+ext} L${right-1} ${84+ext} H${left-1}Z`,shade);
    s+=path(`M${left-4} 49 Q${left-4} 45 ${left+1} 44 L${left+12} 42 Q${left+17} 43 ${left+17} 49 L${left+15} 72 H${left-4}Z`,mid);
    s+=path(`M${right-4} 49 Q${right-4} 44 ${right+1} 43 L${right+10} 42 Q${right+15} 43 ${right+15} 49 L${right+11} 71 L${right-4} 76Z`,mid);
    return s;
  }
  function vehicle(variant=''){
    const v=norm(variant), bus=v.includes('onibus')||v.includes('micro'), van=v.includes('van')||v.includes('suv'), double=v.includes('2 piso')||v.includes('dois pisos')||v.includes('duplo');
    let s='';
    if(bus||van){
      s+=path(`M24 72 V${double?23:38} Q24 ${double?18:32} 32 ${double?18:32} H135 Q144 ${double?18:32} 151 43 L160 59 V74Z`,mid);
      const y=double?25:39;
      for(let x=32;x<133;x+=19)s+=rect(x,y,15,13,2,white);
      if(double)for(let x=32;x<133;x+=19)s+=rect(x,45,15,12,2,white);
      s+=path('M139 39 L147 43 154 56 H139Z',white);
      s+=line('M27 63 H156 M122 56 V71');
    }else{
      s+=path('M19 66 Q20 58 31 56 L49 52 64 37 Q69 32 78 32 H105 Q112 32 119 39 L134 52 151 56 Q159 58 160 69 L156 75 H23Z',mid);
      s+=path('M58 51 L70 39 Q73 37 79 37 H103 Q108 37 113 42 L122 51Z',white);
      s+=line('M88 38 V51 M51 55 H128 M86 55 V70 M119 57 h7 M63 57 h7');
    }
    [48,136].forEach(x=>{s+=`<circle cx="${x}" cy="74" r="10" fill="${ink}"/><circle cx="${x}" cy="74" r="4" fill="${white}" stroke="${ink}"/>`});
    return s;
  }
  function auditorium(){
    let s=line('M20 87 H160','stroke-width="1.2"');
    for(let row=0;row<3;row++)for(let col=0;col<3;col++){
      let x=28+col*37+row*10,y=55-row*15;
      s+=rect(x,y,25,15,4,mid)+path(`M${x-2} ${y+13} h28 l4 5 -5 4 h-27Z`,light)+line(`M${x+3} ${y+22} v7 M${x+23} ${y+22} v7`);
    }
    return s;
  }
  function drawing(category,kind,value){
    const v=norm(value), c=kind==='category'?v:norm(category);
    let content;
    if(c==='colchoes'){
      let i=sizes.findIndex(x=>norm(x)===v);
      let m=services.findIndex(x=>norm(x)===v);
      content=mattress(i<0?100:[68,78,98,111,125][i],m);
    }else if(c==='sofas')content=seat('sofa',value);
    else if(c==='poltronas')content=seat('armchair',value);
    else if(c==='cadeiras')content=seat('chair',value);
    else if(c==='veiculos')content=vehicle(value);
    else if(c.includes('empresa')||c.includes('auditor'))content=auditorium();
    else if(c==='combos'||c==='pacotes')content=`<g transform="translate(-4 8) scale(.72)">${seat('sofa')}</g><g transform="translate(89 30) scale(.6)">${seat('chair')}</g>`;
    else content=mattress();
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 180 110');svg.setAttribute('aria-hidden','true');
    svg.style.cssText='display:block;width:100%;max-width:135px;height:76px;overflow:visible';
    svg.innerHTML=`<g stroke="${ink}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${content}</g>`;
    return svg;
  }
  function art(kind,value,active=false,category='Colchões'){
    const card=document.createElement('span');card.className='reference-art'+(active?' active':'');
    const label=document.createElement('span');label.textContent=value;
    card.append(drawing(category,kind,value),label);return card;
  }
  function group(kind,values,selected,onChange,category='Colchões'){
    const holder=document.createElement('div');holder.className='reference-grid';
    values.forEach(value=>{
      const label=document.createElement('label');label.className='reference-choice';
      const radio=document.createElement('input');radio.type='radio';radio.name='reference-'+kind;radio.value=value;radio.checked=value===selected;
      radio.onchange=()=>onChange(value);
      label.append(radio,art(kind,value,radio.checked,category));holder.append(label);
    });return holder;
  }
  function categoryGroup(values,selected,onChange){return group('category',values,selected,onChange,'categoria')}
  function summary(items){
    const rows=items.filter(i=>i.category==='Colchões');if(!rows.length)return null;
    const box=document.createElement('div');box.className='reference-summary';
    const seen=new Set();
    rows.forEach(row=>{const key=row.size+'|'+row.service;if(seen.has(key))return;seen.add(key);
      const line=document.createElement('div');line.className='reference-summary-line';
      line.append(art('size',row.size),art('service',row.service));box.append(line);
    });return box;
  }
  function overview(){
    const box=document.createElement('div');box.className='reference-overview';
    const note=document.createElement('p');note.className='reference-note';note.textContent='Antes de começar, confirme exatamente o que faz parte do serviço.';box.append(note);
    [['Serviços do colchão','service',services],['Tamanhos de referência','size',sizes]].forEach(([title,kind,values])=>{
      const h=document.createElement('h3');h.textContent=title;const grid=document.createElement('div');grid.className='reference-grid';
      values.forEach(v=>grid.append(art(kind,v)));box.append(h,grid);
    });return box;
  }
  const api={services,sizes,group,summary,overview,categoryGroup};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.MattressReferences=api;
})(globalThis);
