const full = ['Higienização completa','Somente assento','Assento e encosto'];
const mattressReferences={
  sizes:['Solteiro 88 × 188 cm','Viúva 96 × 203 cm','Casal 138 × 188 cm','Queen 158 × 198 cm','King 193 × 203 cm'],
  services:['Somente a parte superior do colchão','Parte superior + laterais','Colchão completo','Os dois lados','Colchão + box','Colchão + cabeceira estofada','Cama completa com partes estofadas']
};
const specs = {
  'Colchões': [
    ['Colchão',mattressReferences.sizes,mattressReferences.services]
  ],
  'Sofás': [
    ['Fixo',['2 lugares · 150–180 cm','3 lugares · 190–230 cm','4 lugares · 240–280 cm'],full],
    ['Retrátil',['2 lugares · 160–190 cm','3 lugares · 200–240 cm','4 lugares · 250–290 cm'],full],
    ['Reclinável',['2 lugares · 160–190 cm','3 lugares · 200–240 cm','4 lugares · 250–290 cm'],full],
    ['Sofá-cama de casal',['Casal compacto · 120–150 cm','Casal padrão · 160–190 cm','Casal grande · 200–230 cm'],full],
    ['Sofá-cama de solteiro',['Solteiro compacto','Solteiro padrão'],full],
    ['De canto em L',['4 lugares','5 lugares','6 lugares'],full],
    ['Modular',['2 módulos','3 módulos','4 módulos','5 módulos ou mais'],full],
    ['Chaise',['1 lugar','2 lugares','3 lugares'],full],
    ['Sofá de canto em U',['5 lugares','6 lugares','7 lugares ou mais'],full]
  ],
  'Poltronas': [
    ['Fixa',['1 lugar compacta','1 lugar padrão','1 lugar ampla'],full],
    ['Retrátil',['1 lugar padrão','1 lugar ampla'],full],
    ['Reclinável',['1 lugar padrão','1 lugar ampla'],full],
    ['Poltrona-cama',['Solteiro'],full]
  ],
  'Cadeiras': [
    ['Estofada',['Jantar','Escritório','Giratória','Banqueta'],['Toda estofada','Somente assento','Assento e encosto']],
    ['Com almofadas',['Jantar','Varanda','Área externa'],['Todas as almofadas','Somente assento','Assento e encosto']]
  ],
  'Veículos': [
    ['Hatch',['Compacto','Padrão'],['Somente bancos','Completa']],
    ['Sedã',['Padrão','Grande'],['Somente bancos','Completa']],
    ['SUV',['5 lugares','7 lugares'],['Somente bancos','Completa']],
    ['Picape',['Cabine simples','Cabine dupla'],['Somente bancos','Completa']],
    ['Van',['Passageiros','Executiva'],['Somente bancos','Completa']],
    ['Micro-ônibus',['Urbano','Rodoviário'],['Somente bancos','Completa']],
    ['Ônibus',['Urbano','Rodoviário'],['Somente bancos','Completa']],
    ['Ônibus de dois pisos',['Leito','Semi-leito','Convencional'],['Somente bancos','Completa']]
  ],
  'Empresas e auditórios': [
    ['Auditório',['Cadeira fixa','Cadeira reclinável','Poltrona de auditório'],['Completa','Somente assento','Assento e encosto']],
    ['Corporativo',['Cadeira de reunião','Cadeira de escritório','Poltrona de recepção'],full]
  ]
};
function seedCatalog(){
  const rows=[];
  for(const [category,models] of Object.entries(specs))for(const [model,sizes,services] of models)
    for(const size of sizes)for(const service of services)rows.push({
      id:'item-'+(rows.length+1),category,model,size,service,price:null,
      unit:category==='Veículos'&&/ônibus/i.test(model)?'veículo':'unidade',
      seats:category==='Veículos'&&/ônibus|van/i.test(model)
    });
  return rows;
}
module.exports={seedCatalog};
