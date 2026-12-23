// Quem faz o frete em cada estado e cidade. Usado no mapa de entregas e no pedido (carrinho).

// WhatsApp de cada fretista: DDI + DDD + número, só dígitos. Vazio: o pedido vai só com o nome e pede o contato.
const FRETISTAS = {
  'Michel': '',
  'João Batista': '',
  'Paulo Junqueira': '',
  'Galego Rico': '',
  'Flavim Robson': '',
  'Bianor': '',
  'Excursão Brejo': '',
  'Transportadora Jurandir': '',
  'Transportadora Gordo': '',
  'Transportadora Chico Maroca': '',
  'Transportadora Marcio': '',
};

// Cidades com fretista próprio (vale antes da lista do estado). Exemplo:
// PB: { 'Campina Grande': ['Excursão Brejo'], 'Patos': ['Transportadora Marcio'] },
const FRETE_CIDADES = {
};

const UFS = {AC:'Acre',AL:'Alagoas',AM:'Amazonas',AP:'Amapá',BA:'Bahia',CE:'Ceará',DF:'Distrito Federal',ES:'Espírito Santo',GO:'Goiás',MA:'Maranhão',MG:'Minas Gerais',MS:'Mato Grosso do Sul',MT:'Mato Grosso',PA:'Pará',PB:'Paraíba',PE:'Pernambuco',PI:'Piauí',PR:'Paraná',RJ:'Rio de Janeiro',RN:'Rio Grande do Norte',RO:'Rondônia',RR:'Roraima',RS:'Rio Grande do Sul',SC:'Santa Catarina',SE:'Sergipe',SP:'São Paulo',TO:'Tocantins'};
// n = região, c e k = cores no mapa, s = estados, t = quem entrega
const REGIOES = [
 {n:'Norte',c:'#121b59',k:'#fff',s:['AC','AM','RR','RO','PA','AP','TO'],t:['Michel','João Batista','Paulo Junqueira','Galego Rico','Flavim Robson','Bianor'],obs:'Roraima e Amapá: só Transportadora Jurandir'},
 {n:'Nordeste',c:'#e9018b',k:'#fff',s:['MA','PI','CE','RN','PB','PE','AL','SE','BA'],t:['Excursão Brejo'],obs:'Sergipe e Alagoas: também Transportadora Marcio'},
 {n:'Centro-Oeste',c:'#f49ac8',k:'#121b59',s:['MT','MS','GO','DF'],t:['Transportadora Jurandir']},
 {n:'Sudeste',c:'#5b6bc0',k:'#fff',s:['MG','ES','RJ','SP'],t:['Transportadora Gordo']},
 {n:'Sul',c:'#d8c9b0',k:'#121b59',s:['PR','SC','RS'],t:['Transportadora Chico Maroca']}
];
// Estados que fogem da lista da região
const FRETE_ESTADOS = {AP:['Transportadora Jurandir'],RR:['Transportadora Jurandir'],SE:['Excursão Brejo','Transportadora Marcio'],AL:['Excursão Brejo','Transportadora Marcio']};

const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const regiao = uf => REGIOES.find(r => r.s.includes(uf));
// Nomes de quem entrega: os da cidade, se ela estiver cadastrada; senão, os do estado
function fretistas(uf, cidade = '') {
  if (!UFS[uf]) return [];
  const propria = Object.entries(FRETE_CIDADES[uf] || {}).find(([c]) => semAcento(c) === semAcento(cidade));
  return propria ? propria[1] : FRETE_ESTADOS[uf] || regiao(uf).t;
}
// '5583999739293' vira '(83) 99973-9293'
const telefone = n => n.replace(/^55(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3');
console.assert([...REGIOES.map(r => r.t), ...Object.values(FRETE_ESTADOS), ...Object.values(FRETE_CIDADES).flatMap(c => Object.values(c))].flat().every(n => n in FRETISTAS), 'fretista sem cadastro em FRETISTAS');
console.assert(Object.values(FRETISTAS).every(n => /^(55\d{10,11})?$/.test(n)), 'número de fretista inválido');
