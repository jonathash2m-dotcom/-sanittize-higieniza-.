const fs=require('fs'),path=require('path');
const root=__dirname, out=path.join(root,'site');
fs.mkdirSync(out,{recursive:true});
for(const file of ['index.html','cliente.js','referencias.js','style.css','logo.png']){
  let content=fs.readFileSync(path.join(root,file));
  if(file==='cliente.js')content=Buffer.from(content.toString('utf8').replace("fetch('/api/catalogo')","fetch('/catalogo.json')"));
  fs.writeFileSync(path.join(out,file),content);
}
const catalog=require('./catalog.js').seedCatalog();
fs.writeFileSync(path.join(out,'catalogo.json'),JSON.stringify({
  catalog,settings:{company:'Sanittize',phone:'12991727322',city:'Caraguatatuba',travel:30,pixDiscount:0,cashDiscount:0}
}));
console.log('Página pública gerada em site/.');
