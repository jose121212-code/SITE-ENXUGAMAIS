// Quem faz o frete em cada estado e cidade. Usado no mapa de entregas e no pedido (carrinho).

// tel: WhatsApp com DDI + DDD + número, só dígitos. Vazio: o site oferece pedir o contato à Enxuga+.
// inteiro: estados atendidos por completo.
// cidades: estados em que só atende estas cidades (nomes iguais aos de cidades.json). "Cidade:Local" mostra o povoado ou distrito.
// confirmar: a rota passa pelo estado, mas falta saber em quais cidades.
const TRANSPORTADORAS = [
  { nome: 'Albertinho de Brejo', tel: '557499885590', inteiro: 'CE PE BA DF GO MS' },
  { nome: 'Excursão Brejo', tel: '', inteiro: 'MA PI CE RN PB PE AL SE BA' },
  { nome: 'Prensa do Bé', tel: '558399658750', inteiro: 'BA MG RJ SP CE PI RS PA' },
  { nome: 'João Batista', tel: '558399929930', inteiro: 'MA PA' },
  { nome: 'Transportadora Gordo', tel: '558396692116', inteiro: 'ES', cidades: {
    BA: ['Euclides da Cunha', 'Tucano', 'Araci', 'Serrinha', 'Feira de Santana', 'Cruz das Almas', 'Santo Antônio de Jesus', 'Gandu', 'Ubaitaba', 'Itabuna', 'Eunápolis', 'Itamaraju', 'Santo Estêvão', 'Milagres', 'Ilhéus', 'Vitória da Conquista'],
    MG: ['Divisa Alegre', 'Teófilo Otoni', 'Governador Valadares', 'Caratinga', 'Manhuaçu:Realeza', 'Muriaé', 'Leopoldina', 'Além Paraíba'],
    RJ: ['Rio de Janeiro', 'Campos dos Goytacazes', 'Casimiro de Abreu', 'Rio Bonito', 'Itaboraí', 'Magé', 'Volta Redonda', 'Resende', 'Cabo Frio'],
    SP: ['São Paulo'] } },
  { nome: 'Transportadora Marcio', tel: '557991922045', cidades: {
    RN: ['Caicó', 'Jardim de Piranhas'],
    PB: ['São Bento', 'Patos', 'Teixeira'],
    PE: ['São José do Egito', 'Sertânia', 'Arcoverde', 'Garanhuns', 'Buíque', 'Águas Belas'],
    AL: ['Ouro Branco', 'Santana do Ipanema', "Olho d'Água das Flores", 'Pão de Açúcar'],
    SE: ['Porto da Folha:Niterói', 'Monte Alegre de Sergipe', 'Nossa Senhora da Glória', 'Ribeirópolis', 'Itabaiana', 'Aracaju'] } },
  // Rota São Bento-PB a Belém-PA. De Teresina a Belém: municípios cortados pela estrada. Antes de Teresina há mais de um caminho: a confirmar.
  { nome: 'Paulo Junqueira', tel: '558399651784', confirmar: 'CE', cidades: {
    PB: ['São Bento'],
    PI: ['Teresina'],
    MA: ['Timon', 'Caxias', 'Codó', 'Peritoró', 'Alto Alegre do Maranhão', 'Bacabal', 'Bom Lugar', "Olho d'Água das Cunhãs", 'Pio XII', 'Satubinha', 'Bela Vista do Maranhão', 'Santa Inês', 'Pindaré-Mirim', 'Bom Jardim', 'Governador Newton Bello', 'Zé Doca', 'Araguanã', 'Nova Olinda do Maranhão', 'Santa Luzia do Paruá', 'Presidente Médici', 'Maranhãozinho', 'Governador Nunes Freire', 'Maracaçumé', 'Junco do Maranhão', 'Boa Vista do Gurupi'],
    PA: ['Cachoeira do Piriá', 'Viseu', 'Santa Luzia do Pará', 'Bragança', 'Capanema', 'Peixe-Boi', 'Nova Timboteua', 'Santa Maria do Pará', 'Igarapé-Açu', 'São Francisco do Pará', 'Castanhal', 'Santa Izabel do Pará', 'Benevides', 'Marituba', 'Ananindeua', 'Belém'] } },
  { nome: 'Transportadora Jurandir', tel: '', inteiro: 'RR AP MT MS GO DF' },
  { nome: 'Robson', tel: '559591255588', cidades: { RR: ['Boa Vista'] } },
  { nome: 'Transportadora Chico Maroca', tel: '558396639999', confirmar: 'RS', cidades: {
    BA: ['Feira de Santana', 'Vitória da Conquista'],
    MG: ['Montes Claros', 'Belo Horizonte', 'Contagem', 'Betim', 'Careaçu', 'São Sebastião da Bela Vista', 'Pouso Alegre', 'Estiva', 'Cambuí', 'Camanducaia', 'Itapeva', 'Extrema'],
    PR: ['Curitiba'],
    // municípios da BR-101, de norte a sul
    SC: ['Garuva', 'Joinville', 'Araquari', 'Barra Velha', 'Balneário Piçarras', 'Penha', 'Navegantes', 'Itajaí', 'Balneário Camboriú', 'Camboriú', 'Itapema', 'Porto Belo', 'Tijucas', 'Governador Celso Ramos', 'Biguaçu', 'São José', 'Palhoça', 'Paulo Lopes', 'Garopaba', 'Imbituba', 'Laguna', 'Pescaria Brava', 'Capivari de Baixo', 'Tubarão', 'Jaguaruna', 'Sangão', 'Içara', 'Criciúma', 'Maracajá', 'Araranguá', 'Sombrio', 'Santa Rosa do Sul', 'São João do Sul', 'Passo de Torres'] } },
  { nome: 'Michel', tel: '', inteiro: 'AC AM RO PA TO' },
  { nome: 'Galego Rico', tel: '', inteiro: 'AC AM RO PA TO' },
  { nome: 'Flavim', tel: '558382074777', confirmar: 'AC RO TO', cidades: {
    MA: ['São João dos Patos', 'Pastos Bons', 'São Domingos do Azeitão', 'São Raimundo das Mangabeiras', 'Balsas', 'Riachão', 'Carolina', 'Estreito', 'Porto Franco', 'Imperatriz'],
    PA: ['Marabá', 'Novo Repartimento', 'Novo Repartimento:Maracajá', 'Pacajá', 'Anapu', 'Altamira', 'Brasil Novo', 'Medicilândia', 'Uruará', 'Santarém'],
    AM: ['Manaus'],
    AP: ['Macapá'] } },
  { nome: 'Bianor Transportadora', tel: '558396117777', confirmar: 'AC AM RO TO', cidades: {
    MA: ['Barão de Grajaú', 'São João dos Patos', 'Balsas', 'Carolina', 'Estreito', 'Imperatriz'],
    PA: ['Marabá', 'Novo Repartimento', 'Pacajá', 'Anapu', 'Altamira', 'Uruará', 'Santarém'] } },
];

const UFS = {AC:'Acre',AL:'Alagoas',AM:'Amazonas',AP:'Amapá',BA:'Bahia',CE:'Ceará',DF:'Distrito Federal',ES:'Espírito Santo',GO:'Goiás',MA:'Maranhão',MG:'Minas Gerais',MS:'Mato Grosso do Sul',MT:'Mato Grosso',PA:'Pará',PB:'Paraíba',PE:'Pernambuco',PI:'Piauí',PR:'Paraná',RJ:'Rio de Janeiro',RN:'Rio Grande do Norte',RO:'Rondônia',RR:'Roraima',RS:'Rio Grande do Sul',SC:'Santa Catarina',SE:'Sergipe',SP:'São Paulo',TO:'Tocantins'};
// n = região, c e k = cores no mapa, s = estados
const REGIOES = [
 {n:'Norte',c:'#121b59',k:'#fff',s:['AC','AM','RR','RO','PA','AP','TO']},
 {n:'Nordeste',c:'#e9018b',k:'#fff',s:['MA','PI','CE','RN','PB','PE','AL','SE','BA']},
 {n:'Centro-Oeste',c:'#f49ac8',k:'#121b59',s:['MT','MS','GO','DF']},
 {n:'Sudeste',c:'#5b6bc0',k:'#fff',s:['MG','ES','RJ','SP']},
 {n:'Sul',c:'#d8c9b0',k:'#121b59',s:['PR','SC','RS']}
];

const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const regiao = uf => REGIOES.find(r => r.s.includes(uf));
const estadoTodo = (t, uf) => !!uf && (t.inteiro || '').split(' ').includes(uf);
const locais = (t, uf) => (t.cidades?.[uf] || []).map(c => c.split(':'));
const passa = (t, uf) => locais(t, uf).length > 0 || (t.confirmar || '').split(' ').includes(uf);
// Para a cidade (ou o estado todo, sem cidade): quem atende (sim) e quem só passa em outras cidades do estado (talvez)
function quemEntrega(uf, cidade = '') {
  const sim = [], talvez = [];
  for (const t of TRANSPORTADORAS) {
    if (estadoTodo(t, uf)) { sim.push({ t, onde: 'Entrega no estado inteiro' }); continue; }
    if (!passa(t, uf)) continue;
    const ls = locais(t, uf), n = new Set(ls.map(([c]) => c)).size; // na tela vai só a quantidade; a cidade certa aparece ao ser escolhida
    const achou = cidade && ls.find(([c]) => semAcento(c) === semAcento(cidade));
    if (achou) sim.push({ t, onde: achou[1] ? `Atende ${achou[1]}, em ${achou[0]}` : `Atende ${achou[0]}` });
    else if (!cidade && ls.length) sim.push({ t, onde: n > 1 ? `Entrega em ${n} cidades do estado` : `Entrega em ${ls[0][0]}` });
    else talvez.push({ t, onde: n ? n > 1 ? `Entrega em outras ${n} cidades do estado` : `Entrega em ${ls[0][0]}` : 'A rota passa pelo estado. Confirme se atende a sua cidade' });
  }
  return { sim, talvez };
}
// Para o pedido: nomes de quem atende a cidade; sem cidade escolhida, só quem atende o estado inteiro
const fretistas = (uf, cidade = '') => quemEntrega(uf, cidade).sim.filter(o => cidade || estadoTodo(o.t, uf)).map(o => o.t.nome);
const FRETISTAS = Object.fromEntries(TRANSPORTADORAS.map(t => [t.nome, t.tel]));
// '5583999739293' vira '(83) 99973-9293'; celular cadastrado sem o nono dígito ganha o 9 na tela e na ligação (o WhatsApp usa o número como foi cadastrado)
const comNove = n => n.replace(/^(55\d\d)(?=[6-9]\d{7}$)/, (_, ddd) => ddd + '9');
const telefone = n => comNove(n).replace(/^55(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3');
console.assert(TRANSPORTADORAS.every(t => /^(55\d{10,11})?$/.test(t.tel)), 'número de fretista inválido');
console.assert(Object.keys(UFS).every(u => quemEntrega(u).sim.length), 'estado sem nenhuma transportadora');
