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
  function chairDrawing(variant='',kind=''){
    const v=norm(variant), stool=v.includes('banqueta'), office=v.includes('escritorio'),
      swivel=v.includes('giratoria'), desk=office||swivel;
    if(kind==='model'&&(v.includes('estofada')||v.includes('almofadas'))){
      const loose=v.includes('almofadas');
      let s=path('M57 60 L63 94 M103 58 L108 94 M72 67 L76 101 M119 63 L124 96','none','stroke-width="3"');
      if(loose){
        s+=path('M56 52 L54 20 110 16 115 51 M61 49 L60 26 105 23 109 48','none','stroke-width="2.5"');
        s+=path('M63 45 Q60 34 64 25 Q83 28 103 22 Q109 33 107 43 Q85 42 63 45Z',mid);
        s+=path('M55 58 Q64 48 71 48 L114 46 Q124 49 126 56 Q117 67 109 69 L58 69 Q53 65 55 58Z',light);
        s+=line('M61 64 Q83 67 108 64 L121 56','stroke-width="1"');
      }else{
        s+=path('M56 52 L54 27 Q53 18 62 17 L103 14 Q112 14 113 23 L117 50Z',mid);
        s+=path('M62 45 L60 26 Q60 22 65 22 L102 19 Q107 19 108 24 L111 44Z',light);
        s+=path('M54 57 L70 47 116 45 126 55 111 68 58 70Z',light);
      }
      s+=path('M58 68 L110 66 126 55 V63 L111 73 58 73Z',mid);
      return s;
    }
    const seatOnly=v.includes('somente assento'), both=v.includes('assento e encosto'),
      full=kind==='service'&&!seatOnly&&!both, service=kind==='service';
    const seatFill=service?mid:light, backFill=service?(seatOnly?white:mid):light;
    let s='';
    if(desk){
      s+=path('M87 66 V83 L62 91 64 95 88 88 113 95 116 91 93 83 V66Z',shade);
      s+=line('M89 85 L88 99 M89 85 L72 79 M89 85 L105 79','stroke-width="3"');
      [[63,96],[114,96],[88,100],[71,80],[106,80]].forEach(([x,y])=>{s+=`<circle cx="${x}" cy="${y}" r="2.8" fill="${ink}"/>`});
    }else{
      s+=path(stool?'M57 60 L62 94 M103 60 L110 94 M70 66 L74 101 M118 62 L124 96':
        'M57 59 L63 94 M102 58 L108 94 M72 67 L76 101 M119 63 L124 96','none','stroke-width="3"');
      if(stool)s+=line('M64 81 L74 88 121 83 M74 88 L110 76','stroke-width="2"');
    }
    if(!stool){
      const top=swivel?10:office?21:22;
      s+=path(`M57 52 L55 ${top+5} Q55 ${top} 61 ${top} L102 ${top-3} Q109 ${top-3} 110 ${top+4} L114 50Z`,backFill);
      s+=line(`M61 ${top+6} L102 ${top+3}`,'stroke-width="1"');
      if(swivel)s+=line(`M64 ${top+12} L104 ${top+9} M65 ${top+18} L105 ${top+15}`,'stroke-width="1"');
      if(full)s+=path(`M102 ${top-3} Q112 ${top-3} 114 ${top+4} L118 48 112 51 110 ${top+4}Z`,shade);
    }
    s+=path('M54 58 L69 48 116 46 126 56 110 68 58 69Z',seatFill);
    s+=path('M58 65 L110 64 126 55 V63 L111 73 58 72Z',service&&full?shade:mid);
    s+=line('M62 59 L108 58 118 51','stroke-width="1"');
    if(swivel){
      s+=path('M53 57 V44 L64 40 M113 61 L115 44 125 41','none','stroke-width="3"');
      s+=line('M52 44 L64 40 M114 44 L126 40','stroke-width="4"');
    }
    if(v.includes('almofada'))s+=line('M63 49 L103 47 M63 55 L108 53','stroke-width="1.3"');
    return s;
  }
  function sofaModel(variant=''){
    const v=norm(variant);
    if(!v||v==='sofas'||v==='fixo')return seat('sofa');
    // Coordinates describe the furniture in plan and project it into the drawing.
    const point=(x,y,z)=>[22+x+.32*y,96-.48*y-z];
    const polygon=(points,fill)=>path('M'+points.map(p=>point(...p).map(n=>n.toFixed(1)).join(' ')).join(' L')+'Z',fill);
    const box=(x,y,w,d,z,h,top=light)=>{
      let a=[x,y,z+h],b=[x+w,y,z+h],c=[x+w,y+d,z+h],e=[x,y+d,z+h];
      return polygon([[x+w,y,z],[x+w,y+d,z],c,b],shade)+
        polygon([[x,y,z],[x+w,y,z],b,a],mid)+polygon([a,b,c,e],top);
    };
    const arrow=(x,y)=>{let [a,b]=point(x,y,1);return line(`M${a} ${b} l-7 7 m0 -5 v5 h5`,'stroke-width="1.5"')};
    let s='';
    if(v.includes('cama')){
      const w=v.includes('solteiro')?66:108, x=(110-w)/2;
      s+=box(x,0,w,90,4,6,mid);
      s+=box(x,82,w,9,10,18,mid);
      s+=box(x+3,3,w-6,77,10,7,light);
      s+=polygon([[x+4,40,17.2],[x+w-4,40,17.2],[x+w-4,41,17.2],[x+4,41,17.2]],mid);
      return s;
    }
    const cornerL=v.includes('canto em l'), cornerU=v.includes('canto em u'),
      chaise=v.includes('chaise'), modular=v.includes('modular'), recline=v.includes('reclinavel'),
      pull=v.includes('retrat');
    if(cornerL||cornerU||chaise){
      s+=box(0,43,110,48,4,9,mid);
      s+=box(0,0,34,43,4,9,mid);
      if(cornerU)s+=box(76,0,34,43,4,9,mid);
      s+=box(0,78,110,13,13,17,mid);
      for(let i=0;i<3;i++)s+=box(3+i*35,46,33,30,13,6);
      s+=box(3,3,28,41,13,6);
      if(cornerL||cornerU)s+=box(0,0,9,77,13,13,mid);
      else s+=box(0,59,9,19,13,13,mid);
      if(cornerU){s+=box(79,3,28,41,13,6);s+=box(101,0,9,77,13,13,mid)}
      else s+=box(101,47,9,31,13,13,mid);
      if(chaise)s+=polygon([[3,42,19.1],[31,42,19.1],[31,43,19.1],[3,43,19.1]],mid);
      return s;
    }
    if(modular){
      for(let i=0;i<3;i++){
        let x=i*37;
        s+=box(x,38,34,49,4,9,mid);
        s+=box(x+1,73,32,13,13,17,mid);
        s+=box(x+2,40,30,31,13,6);
      }
      return s;
    }
    if(recline||pull){
      const front=pull?12:23;
      s+=box(3,front,104,65-front+21,4,9,mid);
      if(recline){
        s+=polygon([[4,69,13],[106,69,13],[106,91,28],[4,91,28]],mid);
        s+=polygon([[4,91,28],[106,91,28],[106,91,23],[4,91,23]],shade);
      }else s+=box(3,73,104,13,13,17,mid);
      for(let i=0;i<3;i++)s+=box(10+i*30,front+3,28,68-front,13,6);
      s+=box(0,front+7,10,72-front,13,12,mid)+box(100,front+7,10,72-front,13,12,mid);
      if(pull)s+=arrow(55,front);
      return s;
    }
    return seat('sofa',variant);
  }
  function vehicle(variant=''){
    const v=norm(variant), hatch=v.includes('hatch'), pickup=v.includes('picape'),
      suv=v.includes('suv'), van=v.includes('van'), micro=v.includes('micro'),
      bus=v.includes('onibus'), double=bus&&(v.includes('dois')||v.includes('2 piso')||v.includes('duplo'));
    let s='', wheels=[47,135], wheelY=74;
    if(double||bus||micro||van){
      const top=double?19:micro?31:van?33:27, left=micro?30:van?34:19, right=micro?150:van?147:161;
      s+=path(`M${left} 73 V${top+6} Q${left} ${top} ${left+7} ${top} H${right-18} Q${right-10} ${top} ${right-6} ${top+10} L${right} 58 V74Z`,mid);
      if(double){
        for(let x=left+6;x<right-22;x+=18)s+=rect(x,top+5,14,13,2,white);
        for(let x=left+6;x<right-22;x+=18)s+=rect(x,top+23,14,13,2,white);
        s+=path(`M${right-18} 25 h7 l6 13 h-13Z`,white);
      }else if(van){
        s+=rect(left+7,top+7,28,18,3,white)+rect(left+40,top+7,25,18,3,white);
        s+=path(`M${right-31} ${top+7} h14 l8 18 h-22Z`,white);
      }else{
        for(let x=left+6;x<right-23;x+=17)s+=rect(x,top+6,13,15,2,white);
      }
      if(!van)s+=path(`M${right-19} ${double?43:top+6} h7 l7 ${double?11:16} h-14Z`,white);
      s+=line(`M${left+2} 63 H${right-2} M${right-24} 57 V72`);
      if(van||micro)s+=line(`M${left+39} ${top+28} V70 h23 V${top+28}`,'stroke-width="1.1"');
      wheels=van?[51,130]:micro?[47,132]:[39,139];
    }else if(pickup){
      s+=path('M19 64 V53 H69 L79 34 Q82 30 90 30 H110 Q118 30 124 40 L132 52 152 56 Q160 59 160 69 L156 75 H23Z',mid);
      s+=path('M77 51 L85 37 Q87 35 92 35 H108 Q112 35 117 42 L123 51Z',white);
      s+=line('M99 36 V51 M70 54 H129 M98 55 V70 M25 57 H63 M108 57 h8');
      wheels=[44,136];
    }else if(suv){
      s+=path('M20 68 L22 43 Q23 36 30 35 L96 32 Q107 32 115 41 L130 52 150 56 Q159 58 160 70 L155 75 H24Z',mid);
      s+=path('M30 51 L32 40 96 37 Q104 37 110 44 L117 51Z',white);
      s+=line('M54 39 V51 M83 38 V51 M28 55 H126 M55 56 V70 M85 56 V70 M35 32 H94 M63 58 h8 M94 58 h8');
      wheels=[45,136];
    }else{
      const rear=hatch?'M20 66 L23 48 39 35 Q44 31 53 31 H99':'M19 66 Q20 58 31 56 L43 53 62 37 Q68 32 78 32 H105';
      const roof=hatch?' Q108 31 116 40 L130 52':' Q112 32 119 39 L134 52';
      const front=hatch?' 151 56 Q159 58 160 69 L156 75 H23Z':' 151 56 Q159 58 160 69 L156 75 H23Z';
      s+=path(rear+roof+front,mid);
      s+=path(hatch?'M33 50 L44 38 Q48 36 55 36 H98 Q104 36 110 42 L119 51Z':'M52 51 L70 39 Q73 37 79 37 H103 Q108 37 113 42 L122 51Z',white);
      s+=line(hatch?'M76 37 V51 M28 55 H128 M76 55 V70 M96 57 h7':'M88 38 V51 M44 55 H128 M86 55 V70 M119 57 h7 M63 57 h7');
      if(!hatch)s+=line('M23 55 L44 53','stroke-width="1.3"');
    }
    wheels.forEach(x=>{s+=`<circle cx="${x}" cy="${wheelY}" r="10" fill="${ink}"/><circle cx="${x}" cy="${wheelY}" r="4" fill="${white}" stroke="${ink}"/>`});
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
    }else if(c==='sofas')content=kind==='model'?sofaModel(value):seat('sofa',value);
    else if(c==='poltronas')content=seat('armchair',value);
    else if(c==='cadeiras')content=chairDrawing(value,kind);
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
