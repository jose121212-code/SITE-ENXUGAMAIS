// Dados comuns do site (index.html) e das páginas das placas e cartões (produto.html, contato.html).
// Para mudar um contato, uma ficha técnica ou o endereço da planilha, é só editar aqui.

// Endereço do "App da Web" do Google Apps Script que grava os cadastros na planilha (veja PLANILHA-GOOGLE.txt).
// Vazio: o cadastro vai como mensagem de WhatsApp para a Enxuga+.
const CADASTRO_URL = '';

// Os 4 contatos (placas de QR code/NFC e cartões de visita). numero: DDI + DDD + número, só dígitos.
const CONTATOS = [
  { empresa: 'Enxuga+', nome: 'Enxuga+ Atendimento 1', numero: '5583999739293', tel: '(83) 99973-9293' },
  { empresa: 'Enxuga+', nome: 'Enxuga+ Atendimento 2', numero: '5583921596378', tel: '(83) 92159-6378' },
  { empresa: 'JGC Têxtil', nome: 'JGC Têxtil Atendimento 1', numero: '558381927138', tel: '(83) 8192-7138' },
  { empresa: 'JGC Têxtil', nome: 'JGC Têxtil Atendimento 2', numero: '558381639213', tel: '(83) 8163-9213' },
];

// Gerado a partir de "Fotos Produtos". n = nome, c = página, s = modelo, k = nome do arquivo, g = nº de fotos na galeria
const PRODUTOS = [
  {"n": "Manta Uga Todas as cores", "c": "mantas", "s": "uga", "k": "manta-uga-todas-as-cores", "g": 1},
  {"n": "Manta Uga Amarelo com marrom", "c": "mantas", "s": "uga", "k": "manta-uga-amarelo-com-marrom", "g": 1},
  {"n": "Manta Uga Azul", "c": "mantas", "s": "uga", "k": "manta-uga-azul", "g": 1},
  {"n": "Manta Uga Bege", "c": "mantas", "s": "uga", "k": "manta-uga-bege", "g": 1},
  {"n": "Manta Uga Bege com linhas", "c": "mantas", "s": "uga", "k": "manta-uga-bege-com-linhas", "g": 1},
  {"n": "Manta Uga Bege escuro", "c": "mantas", "s": "uga", "k": "manta-uga-bege-escuro", "g": 1},
  {"n": "Manta Uga Cinza", "c": "mantas", "s": "uga", "k": "manta-uga-cinza", "g": 1},
  {"n": "Manta Uga Cinza com detalhes", "c": "mantas", "s": "uga", "k": "manta-uga-cinza-com-detalhes", "g": 1},
  {"n": "Manta Uga Marrom", "c": "mantas", "s": "uga", "k": "manta-uga-marrom", "g": 1},
  {"n": "Manta Uga Marrom xadrez", "c": "mantas", "s": "uga", "k": "manta-uga-marrom-xadrez", "g": 1},
  {"n": "Manta Uga Preto", "c": "mantas", "s": "uga", "k": "manta-uga-preto", "g": 1},
  {"n": "Manta Uga Preto com detalhes amarelos", "c": "mantas", "s": "uga", "k": "manta-uga-preto-com-detalhes-amarelos", "g": 1},
  {"n": "Manta Uga Vermelho", "c": "mantas", "s": "uga", "k": "manta-uga-vermelho", "g": 1},
  {"n": "Manta Uga Vermelho com detalhes", "c": "mantas", "s": "uga", "k": "manta-uga-vermelho-com-detalhes", "g": 1},
  {"n": "Manta Oslo Todas as cores", "c": "mantas", "s": "oslo", "k": "manta-oslo-todas-as-cores", "g": 1},
  {"n": "Manta Oslo Azul", "c": "mantas", "s": "oslo", "k": "manta-oslo-azul", "g": 1},
  {"n": "Manta Oslo Bege", "c": "mantas", "s": "oslo", "k": "manta-oslo-bege", "g": 1},
  {"n": "Manta Oslo Bege com preto", "c": "mantas", "s": "oslo", "k": "manta-oslo-bege-com-preto", "g": 1},
  {"n": "Manta Oslo Cinza com preto", "c": "mantas", "s": "oslo", "k": "manta-oslo-cinza-com-preto", "g": 1},
  {"n": "Manta Oslo Preto com amarelo", "c": "mantas", "s": "oslo", "k": "manta-oslo-preto-com-amarelo", "g": 1},
  {"n": "Manta Oslo Preto com branco", "c": "mantas", "s": "oslo", "k": "manta-oslo-preto-com-branco", "g": 1},
  {"n": "Manta Oslo Preto com verde", "c": "mantas", "s": "oslo", "k": "manta-oslo-preto-com-verde", "g": 1},
  {"n": "Manta Tijolinho Todas as cores", "c": "mantas", "s": "tijolinho", "k": "manta-tijolinho-todas-as-cores", "g": 1},
  {"n": "Manta Tijolinho Amarelo com preto", "c": "mantas", "s": "tijolinho", "k": "manta-tijolinho-amarelo-com-preto", "g": 1},
  {"n": "Manta Tijolinho Azul", "c": "mantas", "s": "tijolinho", "k": "manta-tijolinho-azul", "g": 1},
  {"n": "Manta Tijolinho Bege", "c": "mantas", "s": "tijolinho", "k": "manta-tijolinho-bege", "g": 1},
  {"n": "Manta Tijolinho Bege com preto", "c": "mantas", "s": "tijolinho", "k": "manta-tijolinho-bege-com-preto", "g": 1},
  {"n": "Manta Tijolinho Cinza", "c": "mantas", "s": "tijolinho", "k": "manta-tijolinho-cinza", "g": 1},
  {"n": "Manta Tijolinho Preto com azul", "c": "mantas", "s": "tijolinho", "k": "manta-tijolinho-preto-com-azul", "g": 1},
  {"n": "Manta Tijolinho Preto com verde", "c": "mantas", "s": "tijolinho", "k": "manta-tijolinho-preto-com-verde", "g": 1},
  {"n": "Manta Tijolinho Rosa", "c": "mantas", "s": "tijolinho", "k": "manta-tijolinho-rosa", "g": 1},
  {"n": "Manta Crochê Todas as cores", "c": "mantas", "s": "croche", "k": "manta-croche", "g": 3},
  {"n": "Xale King Todas as cores", "c": "mantas", "s": "croche", "k": "xale-king", "g": 1},
  {"n": "Xale Casal Cru", "c": "mantas", "s": "croche", "k": "xale-casal", "g": 2},
  {"n": "Rede Jeans Top Azul", "c": "redes", "s": "jeans-top", "k": "rede-jeans-top-azul", "g": 3},
  {"n": "Rede Jeans Top Marrom", "c": "redes", "s": "jeans-top", "k": "rede-jeans-top-marrom", "g": 3},
  {"n": "Rede Jeans Top Roxo com amarelo", "c": "redes", "s": "jeans-top", "k": "rede-jeans-top-roxo-com-amarelo", "g": 4},
  {"n": "Rede Jeans Top Roxo com branco", "c": "redes", "s": "jeans-top", "k": "rede-jeans-top-roxo-com-branco", "g": 4},
  {"n": "Rede Jeans Top Verde", "c": "redes", "s": "jeans-top", "k": "rede-jeans-top-verde", "g": 3},
  {"n": "Rede Tijubana Azul listrada", "c": "redes", "s": "tijubana", "k": "rede-tijubana-azul-listrada", "g": 6},
  {"n": "Rede Tijubana Branca", "c": "redes", "s": "tijubana", "k": "rede-tijubana-branca", "g": 5},
  {"n": "Rede Tijubana Branco com rosa", "c": "redes", "s": "tijubana", "k": "rede-tijubana-branco-com-rosa", "g": 6},
  {"n": "Rede Tijubana Caramelo", "c": "redes", "s": "tijubana", "k": "rede-tijubana-caramelo", "g": 6},
  {"n": "Rede Tijubana Laranja", "c": "redes", "s": "tijubana", "k": "rede-tijubana-laranja", "g": 5},
  {"n": "Rede Tijubana Marrom com verde", "c": "redes", "s": "tijubana", "k": "rede-tijubana-marrom-com-verde", "g": 6},
  {"n": "Rede Tijubana Vermelha", "c": "redes", "s": "tijubana", "k": "rede-tijubana-vermelha", "g": 5},
  {"n": "Rede Indiana Amarelo", "c": "redes", "s": "indiana", "k": "rede-indiana-amarelo", "g": 3},
  {"n": "Rede Indiana Marrom", "c": "redes", "s": "indiana", "k": "rede-indiana-marrom", "g": 4},
  {"n": "Rede Indiana Rosa", "c": "redes", "s": "indiana", "k": "rede-indiana-rosa", "g": 5},
  {"n": "Rede Bucho de Boi Branca com chocolate", "c": "redes", "s": "bucho", "k": "rede-bucho-de-boi-branca-com-chocolate", "g": 6},
  {"n": "Rede Bucho de Boi Listrada", "c": "redes", "s": "bucho", "k": "rede-bucho-de-boi-listrada", "g": 6},
  {"n": "Rede Bucho de Boi Marrom", "c": "redes", "s": "bucho", "k": "rede-bucho-de-boi-marrom", "g": 6},
  {"n": "Rede Cinzão", "c": "redes", "s": "cinzao", "k": "rede-cinzao", "g": 6},
  {"n": "Pano de prato 45x75 Colorido", "c": "panos", "s": "tamanhos", "k": "pano-de-prato-45x75-colorido", "g": 2},
  {"n": "Pano de prato 45x75 Estampado", "c": "panos", "s": "tamanhos", "k": "pano-de-prato-45x75-estampado", "g": 2},
  {"n": "Pano de prato 45x75 Liso", "c": "panos", "s": "tamanhos", "k": "pano-de-prato-45x75-liso", "g": 2},
  {"n": "Pano de prato 45x75 Xadrez", "c": "panos", "s": "tamanhos", "k": "pano-de-prato-45x75-xadrez", "g": 3},
  {"n": "Pano de prato 45x85 Colorido", "c": "panos", "s": "tamanhos", "k": "pano-de-prato-45x85-colorido", "g": 2},
  {"n": "Pano de prato 45x85 Estampado", "c": "panos", "s": "tamanhos", "k": "pano-de-prato-45x85-estampado", "g": 2},
  {"n": "Pano de prato 45x85 Liso", "c": "panos", "s": "tamanhos", "k": "pano-de-prato-45x85-liso", "g": 2},
  {"n": "Pano de prato 45x85 Xadrez", "c": "panos", "s": "tamanhos", "k": "pano-de-prato-45x85-xadrez", "g": 3},
  {"n": "Pano de prato 70x90", "c": "panos", "s": "tamanhos", "k": "pano-de-prato-70x90", "g": 4},
  {"n": "Toalha Elegance", "c": "toalhas", "s": "elegance", "k": "toalha-elegance", "g": 32},
  {"n": "Toalha Lírios", "c": "toalhas", "s": "lirios", "k": "toalha-lirios", "g": 9},
  {"n": "Toalha Paixão", "c": "toalhas", "s": "paixao", "k": "toalha-paixao", "g": 14},
  {"n": "Toalha Julietti", "c": "toalhas", "s": "julietti", "k": "toalha-julietti", "g": 8},
  {"n": "Toalha Amor", "c": "toalhas", "s": "amor", "k": "toalha-amor", "g": 14},
  {"n": "Toalha Folha", "c": "toalhas", "s": "folha", "k": "toalha-folha", "g": 12},
  {"n": "Toalha Manhattan", "c": "toalhas", "s": "manhattan", "k": "toalha-manhattan", "g": 7},
  {"n": "Toalha de Rosto Amor", "c": "toalhas", "s": "toalha-de-rosto-amor", "k": "toalha-de-rosto-amor", "g": 5},
  {"n": "Kit Semaninha Estampado", "c": "panos", "s": "semaninha", "k": "kit-semaninha-estampado", "g": 2},
  {"n": "Manta Crochê Preto", "c": "mantas", "s": "croche", "k": "manta-croche-preto", "g": 1},
  {"n": "Manta Crochê Cru com vinho", "c": "mantas", "s": "croche", "k": "manta-croche-cru-com-vinho", "g": 1},
  {"n": "Manta Crochê Marrom com cru", "c": "mantas", "s": "croche", "k": "manta-croche-marrom-com-cru", "g": 1},
  {"n": "Manta Crochê Cru", "c": "mantas", "s": "croche", "k": "manta-croche-cru", "g": 1},
  {"n": "Manta Crochê Cinza", "c": "mantas", "s": "croche", "k": "manta-croche-cinza", "g": 1},
  {"n": "Manta Crochê Cru com preto", "c": "mantas", "s": "croche", "k": "manta-croche-cru-com-preto", "g": 1},
  {"n": "Xale King Preto com branco", "c": "mantas", "s": "croche", "k": "xale-king-preto-com-branco", "g": 1},
  {"n": "Xale King Vermelho com branco", "c": "mantas", "s": "croche", "k": "xale-king-vermelho-com-branco", "g": 1},
  {"n": "Xale King Bege xadrez", "c": "mantas", "s": "croche", "k": "xale-king-bege-xadrez", "g": 1},
  {"n": "Xale King Bege com desenhos", "c": "mantas", "s": "croche", "k": "xale-king-bege-com-desenhos", "g": 1},
  {"n": "Xale King Cru", "c": "mantas", "s": "croche", "k": "xale-king-cru", "g": 1},
  {"n": "Xale King Verde xadrez", "c": "mantas", "s": "croche", "k": "xale-king-verde-xadrez", "g": 1},
  {"n": "Xale King Laranja", "c": "mantas", "s": "croche", "k": "xale-king-laranja", "g": 1},
  {"n": "Xale King Marrom mescla", "c": "mantas", "s": "croche", "k": "xale-king-marrom-mescla", "g": 1},
  {"n": "Xale Casal Marrom", "c": "mantas", "s": "croche", "k": "xale-casal-marrom", "g": 1},
  {"n": "Xale Casal Marrom com detalhes", "c": "mantas", "s": "croche", "k": "xale-casal-marrom-com-detalhes", "g": 1},
  {"n": "Xale Casal Caramelo", "c": "mantas", "s": "croche", "k": "xale-casal-caramelo", "g": 1},
  {"n": "Rede Estrela Guia Amarelo", "c": "redes", "s": "estrela-guia", "k": "rede-estrela-guia-amarelo", "g": 6},
  {"n": "Rede Estrela Guia Azul", "c": "redes", "s": "estrela-guia", "k": "rede-estrela-guia-azul", "g": 6},
  {"n": "Rede Estrela Guia Vermelho", "c": "redes", "s": "estrela-guia", "k": "rede-estrela-guia-vermelho", "g": 4},
  {"n": "Rede Jeans Simples Marrom", "c": "redes", "s": "jeans-simples", "k": "rede-jeans-simples-marrom", "g": 5},
  {"n": "Rede Jeans Simples Roxo", "c": "redes", "s": "jeans-simples", "k": "rede-jeans-simples-roxo", "g": 5},
  {"n": "Rede Jeans Simples Verde", "c": "redes", "s": "jeans-simples", "k": "rede-jeans-simples-verde", "g": 6},
  {"n": "Rede Amazonas Azul claro", "c": "redes", "s": "amazonas", "k": "rede-amazonas-azul-claro", "g": 5},
  {"n": "Rede Amazonas Branco com preto", "c": "redes", "s": "amazonas", "k": "rede-amazonas-branco-com-preto", "g": 6},
  {"n": "Rede Amazonas Branco com verde e vermelho", "c": "redes", "s": "amazonas", "k": "rede-amazonas-branco-com-verde-e-vermelho", "g": 6},
  {"n": "Rede Amazonas Caramelo com preto", "c": "redes", "s": "amazonas", "k": "rede-amazonas-caramelo-com-preto", "g": 6},
  {"n": "Rede Amazonas Laranja com preto", "c": "redes", "s": "amazonas", "k": "rede-amazonas-laranja-com-preto", "g": 6},
  {"n": "Rede Amazonas Marrom com preto", "c": "redes", "s": "amazonas", "k": "rede-amazonas-marrom-com-preto", "g": 6},
  {"n": "Rede Amazonas Rosa", "c": "redes", "s": "amazonas", "k": "rede-amazonas-rosa", "g": 5},
  {"n": "Rede Amazonas Rosa com preto", "c": "redes", "s": "amazonas", "k": "rede-amazonas-rosa-com-preto", "g": 5},
  {"n": "Rede Amazonas Roxo com preto", "c": "redes", "s": "amazonas", "k": "rede-amazonas-roxo-com-preto", "g": 6},
  {"n": "Rede Amazonas Verde com preto", "c": "redes", "s": "amazonas", "k": "rede-amazonas-verde-com-preto", "g": 6},
  {"n": "Rede Sola a Sol Bordada Cinza", "c": "redes", "s": "sola-a-sol", "k": "rede-sola-a-sol-bordada-cinza", "g": 6},
  {"n": "Rede Sola a Sol Bordada Laranja", "c": "redes", "s": "sola-a-sol", "k": "rede-sola-a-sol-bordada-laranja", "g": 5},
  {"n": "Rede Sola a Sol Bordada Marrom", "c": "redes", "s": "sola-a-sol", "k": "rede-sola-a-sol-bordada-marrom", "g": 6},
  {"n": "Rede Flor do Caribe Marrom", "c": "redes", "s": "flor-do-caribe", "k": "rede-flor-do-caribe-marrom", "g": 8},
  {"n": "Rede de Caça Rosa", "c": "redes", "s": "caca", "k": "rede-de-caca-rosa", "g": 6},
  {"n": "Rede de Caça Roxo com preto", "c": "redes", "s": "caca", "k": "rede-de-caca-roxo-com-preto", "g": 6},
  {"n": "Rede de Caça Verde claro", "c": "redes", "s": "caca", "k": "rede-de-caca-verde-claro", "g": 6},
  {"n": "Rede de Caça Verde escuro", "c": "redes", "s": "caca", "k": "rede-de-caca-verde-escuro", "g": 6},
  {"n": "Rede Pernambucana Amarelo", "c": "redes", "s": "pernambucana", "k": "rede-pernambucana-amarelo", "g": 5},
  {"n": "Rede Pernambucana Marrom", "c": "redes", "s": "pernambucana", "k": "rede-pernambucana-marrom", "g": 6},
  {"n": "Rede Pernambucana Verde", "c": "redes", "s": "pernambucana", "k": "rede-pernambucana-verde", "g": 6},
  {"n": "Rede Pernambucana Vermelho", "c": "redes", "s": "pernambucana", "k": "rede-pernambucana-vermelho", "g": 6},
  {"n": "Rede Bucho de Boi Bege com caramelo", "c": "redes", "s": "bucho", "k": "rede-bucho-de-boi-bege-com-caramelo", "g": 5},
  {"n": "Rede Bucho de Boi Colorida", "c": "redes", "s": "bucho", "k": "rede-bucho-de-boi-colorida", "g": 6},
  {"n": "Rede Bucho de Boi Laranja", "c": "redes", "s": "bucho", "k": "rede-bucho-de-boi-laranja", "g": 5}
];
const CATEGORIAS = {
  mantas: ['Mantas', ['Manta Uga', 'Manta Oslo', 'Manta Tijolinho', 'Manta Crochê', 'Xale King', 'Xale Casal']],
  redes: ['Redes', ['Rede Tijubana', 'Rede Jeans Top', 'Rede Bucho de Boi', 'Rede Cinzão', 'Rede Amazonas', 'Rede Estrela Guia', 'Rede Jeans Simples', 'Rede Sola a Sol Bordada', 'Rede Flor do Caribe', 'Rede de Caça', 'Rede Pernambucana']],
  panos: ['Panos de prato', ['Pano de prato 45x75', 'Pano de prato 45x85', 'Pano de prato 70x90', 'Kit Semaninha']],
  toalhas: ['Toalhas', ['Toalha Elegance', 'Toalha Lírios', 'Toalha Paixão', 'Toalha Julietti', 'Toalha Amor', 'Toalha Folha', 'Toalha Manhattan', 'Toalha de Rosto Amor']],
};
const FARDO = 'Venda em fardo sortido: cada fardo vem com várias cores deste modelo. Conte no WhatsApp quais cores você mais gostou.';
// em ordem alfabética dentro de cada linha, no site, no catálogo e nos PDFs
const MODELOS = Object.entries(CATEGORIAS).flatMap(([id, [, nomes]]) => [...nomes].sort((a, b) => a.localeCompare(b, 'pt')).map(nome => {
  const cores = PRODUTOS.filter(p => p.c === id && (p.n === nome || p.n.startsWith(nome + ' ')))
    .map(p => ({ ...p, i: PRODUTOS.indexOf(p), cor: p.n.slice(nome.length).trim() }))
    .sort((a, b) => (b.cor === 'Todas as cores') - (a.cor === 'Todas as cores'));
  const n = cores.filter(c => c.cor && c.cor !== 'Todas as cores').length;
  return { nome, cat: id, cores, n, fardo: id !== 'panos' && cores.length > 1 };
}));
console.assert(MODELOS.every(m => m.cores.length), 'modelo sem produto');
// Ficha técnica de cada modelo. Redes: comprimento x largura e peso da peça; as outras linhas usam gramatura. shortcut: o que está com XX/YY não aparece no site; é só trocar pelo dado real da fábrica que passa a aparecer.
const FICHA = {
  'Manta Uga': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Manta Oslo': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Manta Tijolinho': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Manta Crochê': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Xale King': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Xale Casal': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Rede Tijubana': { peso: '1,876 kg', medidas: '2,80 x 1,65 m', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Rede Jeans Top': { peso: '2,122 kg', medidas: '2,55 x 1,68 m', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Rede Bucho de Boi': { peso: '2,990 kg', medidas: '2,75 x 1,70 m', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Rede Cinzão': { peso: '1,500 kg', medidas: '2,44 x 1,60 m', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Rede Amazonas': { peso: '800 g', medidas: '2,50 x 1,70 m', composicao: 'Nylon', fardo: 'XX peças' },
  'Rede Estrela Guia': { peso: '2,128 kg', medidas: '2,75 x 1,75 m', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Rede Jeans Simples': { peso: '1,268 kg', medidas: 'XX x YY m', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Rede Sola a Sol Bordada': { peso: '1,528 kg', medidas: '2,65 x 1,60 m', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Rede Flor do Caribe': { peso: '2,690 kg', medidas: '2,60 x 1,80 m', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Rede de Caça': { peso: '1,100 kg', medidas: '2,30 x 1,80 m', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Rede Pernambucana': { peso: 'XX kg', medidas: 'XX x YY m', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Pano de prato 45x75': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Pano de prato 45x85': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Pano de prato 70x90': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Kit Semaninha': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Toalha Elegance': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Toalha Lírios': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Toalha Paixão': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Toalha Julietti': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Toalha Amor': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Toalha Folha': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Toalha Manhattan': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
  'Toalha de Rosto Amor': { gramatura: 'XX g/m²', medidas: 'XX x YY cm', composicao: 'XX% algodão', fardo: 'XX peças' },
};
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
MODELOS.forEach(m => { m.slug = slug(m.nome); m.ficha = FICHA[m.nome] && Object.fromEntries(Object.entries(FICHA[m.nome]).filter(([, v]) => !v.includes('XX'))); m.medida = m.ficha && [m.ficha.medidas, m.ficha.peso].filter(Boolean).join(' · '); });
console.assert(MODELOS.every(m => m.ficha), 'modelo sem ficha técnica');
// Fotos de cada modelo no catálogo: uma por cor; quem não tem cores mostra até 8 fotos. n = posição na galeria (g/)
// Melhores fotos de cada um, na ordem em que aparecem; a primeira é a grande.
const MELHORES = {
  'Toalha Elegance': [6, 9, 13, 19, 17, 20, 21, 28], 'Toalha Lírios': [3, 0, 1, 2, 4, 5, 6, 7], 'Toalha Paixão': [9, 3, 5, 2, 6, 7, 12, 0], 'Toalha Julietti': [6, 0, 1, 2, 3, 4, 5, 7],
  'Toalha Amor': [10, 0, 1, 2, 4, 6, 7, 9], 'Toalha Folha': [10, 0, 1, 2, 3, 4, 7, 8], 'Toalha Manhattan': [5, 0, 1, 2, 3, 4, 6], 'Pano de prato 70x90': [3, 0, 1, 2],
  'Rede Flor do Caribe': [0, 1, 2, 3, 5, 6],
};
// Redes com cores: a foto grande é a rede aberta; depois meio plano, punho com pano, amarração e tecido, nesta ordem. [produto, foto da galeria]
const DETALHES = {
  'Rede Tijubana': [[39, 1], [39, 2], [39, 3]], 'Rede Jeans Top': [[37, 2], [38, 2], [36, 3]], 'Rede Amazonas': [[94, 1], [94, 2], [94, 3]],
  'Rede de Caça': [[108, 1], [108, 2], [108, 3]], 'Rede Pernambucana': [[113, 1], [113, 2], [113, 3]],
  'Rede Bucho de Boi': [[49, 2], [49, 3], [49, 4]], 'Rede Estrela Guia': [[88, 2], [88, 3], [88, 4]],
  'Rede Jeans Simples': [[91, 2], [91, 3], [91, 4]], 'Rede Sola a Sol Bordada': [[104, 2], [104, 3], [104, 4]],
};
MODELOS.forEach(m => {
  const nomeadas = m.cores.filter(c => c.cor);
  const uma = (c, n) => ({ i: c.i, n, cor: c.cor, foto: `fotos/catalogo/${c.i}-${n}.webp` });
  m.fotos = nomeadas.length > 1 ? nomeadas.map(c => uma(c, 0)) : (MELHORES[m.nome] || Array.from({ length: Math.min(8, m.cores[0].g) }, (_, n) => n)).map(n => uma(m.cores[0], n));
  if (nomeadas.length > 1 && nomeadas.length < 4) m.fotos.push(...nomeadas.filter(c => c.g > 1).map(c => uma(c, 1)));
  m.fotos.push(...(DETALHES[m.nome] || []).map(([i, n]) => uma(nomeadas.find(c => c.i === i), n)));
  // t = tira de miniaturas em que a foto está: [arquivo, quantas fotos, posição]
  m.fotos.forEach((f, j) => { f.t = [m.slug, m.fotos.length, j]; });
  // Redes com cores: no catálogo interativo cada cor mostra todas as fotos dela; o PDF fica com as escolhidas acima
  if (m.cat === 'redes' && nomeadas.length > 1) m.galeria = nomeadas.flatMap(c => Array.from({ length: c.g }, (_, n) => ({ ...uma(c, n), t: [`tira-${c.i}`, c.g, n] })));
});
