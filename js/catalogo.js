// Catálogo interativo: revista que se folheia. No computador a folha vira; no celular desliza com o dedo.
// O PDF (ferramentas/catalogo_pdf.py) é a impressão desta mesma página, aberta com ?pdf (deitado) ou ?pdf=cel (em pé, para celular e WhatsApp)
{
  const modo = new URLSearchParams(location.search).get('pdf'), PDF = modo !== null, CEL = modo === 'cel';
  document.documentElement.classList.toggle('cel', CEL);
  const SITE = 'https://enxugamais.com';
  const V = '?v=6e50178c'; // o montar.py troca pela versão das fotos, para o navegador do cliente não mostrar as antigas
  // no celular entram as cópias leves das fotos (ferramentas/fotos_celular.py)
  const leve = CEL || (!PDF && innerWidth < 900);
  const arq = src => (leve ? src.replace('fotos/catalogo/', 'fotos/catalogo/m/').replace('-1600', '-800') : src) + V;
  const $ = id => document.getElementById(id);
  const largo = matchMedia('(min-width: 900px)'), parado = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const wa = msg => `https://wa.me/${CONTATOS[0].numero}?text=${encodeURIComponent(msg)}`;
  const CAPITULOS = {
    mantas: ['fotos/catalogo/abre-mantas.webp', 'Lisas, xadrez e com trama em relevo, para sofá e cama.'],
    redes: ['fotos/catalogo/abre-redes.webp', 'Lisas, xadrez, estampadas e com varanda de crochê.'],
    panos: ['fotos/catalogo/abre-panos.webp', 'Lisos, estampados, coloridos e xadrez, em três tamanhos.'],
    toalhas: ['fotos/catalogo/abre-toalhas.webp', 'Felpudas, macias e em muitas cores.'],
  };
  if (!PDF) MODELOS.forEach(m => { m.fotos = m.galeria || m.fotos; });
  const doCap = c => MODELOS.filter(m => m.cat === c);
  const lado = (n, j, alto = '100%') => `background-size:${n * 100}% ${alto};background-position:${n > 1 ? j / (n - 1) * 100 : 0}% 50%`; // alto 'auto' corta a foto em vez de achatar
  const fundo = f => `data-bg="${arq(`fotos/catalogo/${f.t[0]}.webp`)}" style="${lado(f.t[1], f.t[2], 'auto')}"`;
  const curto = m => esc(m.nome.replace(/^(Manta|Rede|Toalha|Pano de prato) /, '').replace(/^d/, 'D'));
  const conta = m => m.n < 2 ? '' : `${m.n} ${m.cat === 'panos' ? 'opções' : 'cores'}`;
  // ---- páginas ----
  const img = (src, alt = '') => `<img data-src="${arq(src)}" alt="${esc(alt)}">`;
  const mais = (m, cor) => `<div class="mais" data-m="${m.slug}" data-c="${esc(cor)}"><button type="button" data-d="-1" aria-label="Tirar ${esc(m.nome)} ${esc(cor)}">−</button><output></output><button type="button" data-d="1" aria-label="Adicionar ${esc(m.nome)} ${esc(cor)} ao pedido">+</button></div>`;
  // Todo produto usa a mesma página: foto grande de um lado; do outro, uma linha por cor para escolher e somar.
  function produto(m) {
    const cores = m.cores.length > 1 ? m.fotos.filter(f => f.n === 0 && f.cor !== 'Todas as cores') : [], folha = m.cat !== 'panos' ? '-retalhos' : '';
    const linha = (cor, nome, j, bg, extra = '') => `<li${extra}><button type="button" class="ver" data-foto="${j}"><i ${bg}></i><span>${nome}</span></button>${mais(m, cor)}</li>`;
    const porCor = !PDF && m.galeria; // as fotos da cor tocada aparecem juntas, começando pela rede aberta
    const outras = porCor || m.fotos.filter(f => !cores.includes(f) && f.cor !== 'Todas as cores');
    const capa = m.cat !== 'redes' && cores.length && outras.length ? m.fotos.indexOf(outras[0]) : 0; // com poucas cores, abre na foto do produto inteiro; a rede já começa aberta
    const linhas = [
      ...(m.fardo ? [linha(Pedido.SORTIDO, '<b>Cores sortidas</b><small>Fardo com várias cores</small>', capa, fundo(m.fotos[capa]), ' class="toda"')] : []),
      ...cores.map((f, j) => linha(f.cor, esc(f.cor), m.fotos.indexOf(f), folha ? fundo({ t: [m.slug + folha, cores.length, j] }) : fundo(f))),
      ...(cores.length ? [] : [`<li class="toda sem"><span><b>Quantidade</b></span>${mais(m, m.cores[0].cor)}</li>`]),
    ];
    const fotos = outras.length > 1 ? `<div class="fotos${porCor ? ' cor' : ''}">${outras.map(f => `<button type="button" class="ver" data-foto="${m.fotos.indexOf(f)}" aria-label="${porCor ? `${esc(f.cor)}, foto ${f.n + 1} de ${f.t[1]}` : `Ver foto ${m.fotos.indexOf(f) + 1}`}"${porCor && f.i !== m.fotos[0].i ? ' hidden' : ''}><i ${fundo(f)}></i></button>`).join('')}</div>` : '';
    return `<div class="foto${m.cat === 'redes' ? ' esq' : ''}" data-zoom>${img(m.fotos[capa].foto, m.nome)}</div><div class="ficha"><header><h2>${esc(m.nome)}</h2><p>${[conta(m) || CATEGORIAS[m.cat][0], m.medida].filter(Boolean).join(' · ')}</p></header>
${porCor ? fotos : ''}<ul class="linhas l${cores.length}">${linhas.join('')}</ul>${porCor ? '' : fotos}<p class="so-pdf acoes"><a href="${wa(`Olá! Vi ${m.nome} no catálogo e quero o preço de atacado.`)}">Pedir no WhatsApp</a><a href="${SITE}/catalogo#${m.slug}">Ver no catálogo interativo</a><span data-pag="${m.slug}"></span></p></div>`;
  }

  // PDF: depois da página da rede, todas as fotos de cada cor, uma cor por fileira
  function galeria(m) {
    const grupos = [...new Set(m.galeria.map(f => f.i))].map(i => m.galeria.filter(f => f.i === i)), col = Math.max(...grupos.map(g => g.length));
    const porPag = CEL || col < 5 ? 3 : 4, n = Math.ceil(grupos.length / porPag);
    return Array.from({ length: n }, (_, k) => ({ id: `${m.slug}-fotos-${k + 1}`, cat: m.cat, nome: `${m.nome}, fotos`, tipo: 'gal', html: `<h2>${esc(m.nome)}</h2>${grupos.slice(Math.ceil(k * grupos.length / n), Math.ceil((k + 1) * grupos.length / n))
      .map(g => `<section class="c${col}"><h3>${esc(g[0].cor)}</h3>${g.map(f => `<i data-bg="fotos/catalogo/${f.t[0]}.webp${V}" style="${lado(f.t[1], f.t[2], 'auto')}"></i>`).join('')}</section>`).join('')}` }));
  }

  // capa: as fotos das linhas passam como na tela inicial (.slide e .hero-bars são do styles.css); no PDF fica só a primeira
  const capa1 = img('fotos/catalogo/abre-capa.webp', 'Pilha de mantas Enxuga+ em várias cores');
  const capa = PDF ? capa1 : `<div class="passa">${[capa1, ...['redes', 'panos', 'toalhas'].map(c => img(CAPITULOS[c][0]))].map(f => `<div class="slide">${f}</div>`).join('')}<div class="hero-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>`;
  // todas as cópias da capa no mesmo compasso: a foto não pula quando a folha vira
  const compasso = () => document.getAnimations().forEach(a => { if (a.animationName === 'slide' || a.animationName === 'bar') a.startTime = 0; });
  const paginas = [
    { id: 'capa', nome: 'Capa', tipo: 'capa', html: `${capa}<div class="painel"><img class="logo" src="assets/logo.webp" alt="Enxuga+ Ezequiel Dantas"><h2>Catálogo de atacado</h2><p>Mantas, redes, panos de prato e toalhas, direto da tecelagem para a sua loja.</p><button type="button" class="tela btn btn-solid" data-ir="indice-geral">Ver produtos</button><p class="so-pdf"><a href="${SITE}/catalogo">enxugamais.com/catalogo</a></p></div>` },
    { id: 'indice-geral', nome: 'Índice', tipo: 'ind', html: Object.entries(CAPITULOS).map(([c, [foto]]) => `<section><a href="#${c}">${img(foto)}<h2>${CATEGORIAS[c][0]}</h2></a><ul>${doCap(c).map(m => `<li><a href="#${m.slug}">${curto(m)}<span class="so-pdf" data-pag="${m.slug}"></span></a></li>`).join('')}</ul></section>`).join('') },
  ];
  if (PDF) paginas.splice(1, 0, { id: 'sobre', nome: 'Sobre', tipo: 'sob', html: `${img('fotos/hero-2-1600.webp', 'Mantas Enxuga+ empilhadas')}<div class="painel"><h2>Da nossa tecelagem para a sua prateleira</h2><p>A Enxuga+ é a marca da Tecelagem Ezequiel Dantas. Trabalhamos com mantas, redes, panos de prato e toalhas e atendemos o lojista direto da fábrica, com preço de atacado e sem atravessador.</p></div>` });
  for (const [c, [foto, texto]] of Object.entries(CAPITULOS)) {
    paginas.push({ id: c, cat: c, nome: CATEGORIAS[c][0], tipo: 'cap', html: `${img(foto, CATEGORIAS[c][0] + ' Enxuga+')}<div class="painel"><h2>${CATEGORIAS[c][0]}</h2><p>${texto}</p><ul>${doCap(c).map(m => `<li><a href="#${m.slug}"><span>${esc(m.nome)}</span><small>${conta(m)}</small></a></li>`).join('')}</ul></div>` });
    for (const m of doCap(c)) paginas.push({ id: m.slug, cat: c, nome: m.nome, m, tipo: 'pro', html: produto(m) }, ...(PDF && m.galeria ? galeria(m) : []));
  }
  paginas.push({ id: 'comprar', nome: 'Seu pedido', tipo: 'fim', html: `${img('fotos/hero-4-1600.webp', 'Manta clara sobre sofá vermelho')}<div class="painel"><h2 id="fimT">Seu pedido</h2><ul id="fimL" class="tela"></ul><p>Mande a lista pelo WhatsApp. A fábrica responde com o preço, o pagamento e o frete para a sua cidade.</p><a class="btn btn-solid" id="fimE" href="${wa('Olá! Vi o catálogo da Enxuga+ e quero fazer um pedido.')}" target="_blank" rel="noopener">Falar no WhatsApp</a><p class="zap">${CONTATOS[0].tel}</p><p class="miudo">Pedido mínimo de R$ 1.000. Sai da fábrica em até 5 dias úteis após o pagamento.<br>Pix, boleto, transferência ou link de pagamento. Segunda a sábado, 7h às 12h e 13h às 18h.<br>Tecelagem Ezequiel Dantas, São Bento, Paraíba. CNPJ 28.314.570/0001-75</p></div>` });

  const livro = $('livro');
  livro.innerHTML = paginas.map(p => `<article class="aberta t-${p.tipo}" id="${p.id}" aria-label="${esc(p.nome)}">${p.html}</article>`).join('');
  livro.querySelectorAll('[data-pag]').forEach(e => { e.textContent = paginas.findIndex(p => p.id === e.dataset.pag) + 1; });
  if (PDF && !CEL) livro.querySelectorAll('.t-pro').forEach((a, i) => a.classList.toggle('par', i % 2 === 1)); // a foto alterna de lado
  const abertas = [...livro.children], ultima = paginas.length - 1;
  if (leve) document.querySelector('.rv-pdf[download]').href = 'catalogo-celular.pdf';
  $('pagina').max = ultima;
  $('caps').innerHTML = Object.keys(CAPITULOS).map(c => `<a href="#${c}">${CATEGORIAS[c][0]}</a>`).join('');

  // foto grande: a miniatura aparece na hora e a foto nítida entra por cima quando chega
  function mostrarFoto(a, m, j) {
    const f = a.querySelector('.foto'), nova = document.createElement('div');
    if (f.dataset.j === String(j)) return;
    f.dataset.j = j; nova.className = 'camada';
    const foto = m.fotos[j];
    nova.style.cssText = `background-image:url(${arq(`fotos/catalogo/${foto.t[0]}.webp`)});${lado(foto.t[1], foto.t[2])}`;
    nova.innerHTML = `<img src="${arq(m.fotos[j].foto)}" alt="${esc(`${m.nome}, ${m.fotos[j].cor}`)}">`;
    f.append(nova);
    nova.animate({ clipPath: ['inset(0 0 100% 0)', 'inset(0)'] }, { duration: parado.matches ? 0 : 420, easing: 'cubic-bezier(.3,.8,.3,1)' }).onfinish = () => { while (nova.previousElementSibling) nova.previousElementSibling.remove(); };
    if (m.galeria) a.querySelectorAll('.fotos .ver').forEach(b => { b.hidden = m.fotos[b.dataset.foto].i !== foto.i; });
    pintar(a);
    // na lista fica marcada a cor; nas miniaturas, a foto
    a.querySelectorAll('.ver').forEach(b => b.classList.toggle('sim', b.dataset.foto === String(j) || !!(m.galeria && b.closest('.linhas li:not(.toda)') && m.fotos[b.dataset.foto].i === foto.i)));
  }
  // o que foi tocado voa até o pedido
  function voar(de) {
    if (parado.matches || !de.animate) return;
    const r = de.getBoundingClientRect(), alvo = $('pedido').getBoundingClientRect(), v = de.cloneNode(true);
    v.className = 'voa'; v.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.append(v);
    const x = alvo.left + 30 - r.left - r.width / 2, y = alvo.top + 20 - r.top - r.height / 2;
    v.animate([{ transform: 'none' }, { transform: `translate(${x * .4}px,${y * .4 - 90}px) scale(.9)`, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.2)`, opacity: .6 }], { duration: 650, easing: 'cubic-bezier(.4,.1,.5,1)' }).onfinish = () => {
      v.remove(); $('pedido').animate({ transform: ['scale(1)', 'scale(1.04)', 'scale(1)'] }, 260);
    };
  }
  livro.addEventListener('click', e => {
    const b = e.target.closest('[data-d]'), a = e.target.closest('.aberta'), p = a && paginas[abertas.indexOf(a)];
    if (!p) return;
    if (b) {
      const d = b.parentNode, li = b.closest('li');
      Pedido.somar(p.m, d.dataset.c, +b.dataset.d);
      if (b.dataset.d === '1' && e.isTrusted) voar(li?.querySelector('i') || a.querySelector('.foto img'));
      const pano = li?.querySelector('.ver'); if (pano) mostrarFoto(a, p.m, +pano.dataset.foto);
      return;
    }
    const pano = e.target.closest('.ver'); if (pano) return mostrarFoto(a, p.m, +pano.dataset.foto);
  });
  // a foto em alta começa a baixar quando o mouse chega na cor, antes do clique
  livro.addEventListener('pointerover', e => { const b = e.target.closest('.ver'), p = b && paginas[abertas.indexOf(b.closest('.aberta'))]; if (p) new Image().src = arq(p.m.fotos[b.dataset.foto].foto); });
  function verPedido() {
    const n = Pedido.total();
    livro.querySelectorAll('.mais').forEach(d => {
      const q = Pedido.quantos(MODELOS.find(m => m.slug === d.dataset.m), d.dataset.c);
      d.classList.toggle('tem', q > 0); d.querySelector('output').textContent = q || ''; d.firstElementChild.hidden = false;
    });
    $('pedido').hidden = !n; $('dica').hidden = !!n;
    $('verLista').textContent = `Ver lista (${n})`; $('mandar').href = Pedido.link();
    $('fimL').replaceChildren(...Pedido.itens().map(i => { const li = document.createElement('li'); li.innerHTML = `<b>${i.q}</b> ${esc(i.nome)}${i.cor ? `, ${esc(i.cor.toLowerCase())}` : ''}`; return li; }));
    if (!PDF && n) { $('fimE').href = Pedido.link(); $('fimE').textContent = 'Enviar pedido'; } else $('fimE').textContent = 'Falar no WhatsApp';
    if (!n) $('fimE').href = wa('Olá! Vi o catálogo da Enxuga+ e quero fazer um pedido.');
    $('fimT').textContent = n && !PDF ? 'Seu pedido' : 'Faça seu pedido';
  }
  document.addEventListener('pedido', verPedido);

  // baixa primeiro as fotos da página aberta; as vizinhas só depois, para não disputar a internet do celular
  const pintar = a => a.querySelectorAll(':not([hidden]) > [data-bg]').forEach(x => { x.style.backgroundImage = `url(${x.dataset.bg})`; x.removeAttribute('data-bg'); });
  const baixar = a => { pintar(a); return Promise.all([...[...a.querySelectorAll('[data-src]')].map(x => new Promise(pronto => {
    x.onload = x.onerror = () => { x.classList.add('ok'); pronto(); };
    x.src = x.dataset.src; x.removeAttribute('data-src');
  }))]); };
  const carregar = async i => {
    for (const k of [i, i + 1, i - 1, i + 2]) if (abertas[k]) { await baixar(abertas[k]); if (atual !== i) return; }
  };

  // ---- virar páginas ----
  let atual = 0, virando = null;
  function marcarPagina(i) {
    atual = i; const p = paginas[i];
    carregar(i);
    abertas.forEach((a, k) => { a.classList.toggle('vista', k === i); a.inert = k !== i; });
    $('pagina').value = i; $('pagina').setAttribute('aria-valuetext', p.nome);
    $('onde').innerHTML = `<span>${esc(p.nome)} · </span>${i + 1} de ${paginas.length}`;
    $('antes').disabled = !i; $('depois').disabled = i === ultima;
    $('caps').querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + p.cat));
    if (!PDF) history.replaceState(null, '', i ? '#' + p.id : location.pathname + location.search);
    if ((document.documentElement.dataset.produto || '') !== (p.m?.nome || '')) { // lido pelo medicao.js
      document.documentElement.dataset.produto = p.m?.nome || '';
      if (p.m) document.dispatchEvent(new CustomEvent('produto', { detail: p.m.nome }));
    }
  }
  function ir(i, animar = true) {
    i = Math.max(0, Math.min(ultima, i));
    if (!largo.matches) { livro.scrollTo({ left: i * livro.clientWidth, behavior: animar && !parado.matches && Math.abs(i - atual) < 3 ? 'smooth' : 'instant' }); marcarPagina(i); return; }
    if (i === atual) return;
    virando?.finish();
    const de = abertas[atual], para = abertas[i], frente = i > atual;
    marcarPagina(i);
    if (!animar || parado.matches) return;
    // a folha é feita de tiras presas umas nas outras, para dobrar como papel; cada tira mostra um pedaço das duas páginas
    const W = livro.clientWidth, H = livro.clientHeight, S = 6, L = W / 2 / S, s = frente ? 1 : -1, tempo = { duration: 1050, easing: 'cubic-bezier(.5,.05,.25,1)' };
    const face = (a, x, verso) => {
      const f = document.createElement('div'), c = a.cloneNode(true); f.className = 'face' + (verso ? ' verso' : '');
      c.classList.remove('vista', 'saindo', 'esq', 'dir'); c.style.cssText = `left:${-x}px;width:${W}px;height:${H}px`;
      [c, ...c.querySelectorAll('[id]')].forEach(x => x.removeAttribute('id'));
      const luz = document.createElement('i'); f.append(c, luz);
      luz.animate({ opacity: verso ? [.28, .12, 0] : [0, .12, .28] }, tempo);
      return f;
    };
    const folha = document.createElement('div'); folha.className = 'folha'; folha.setAttribute('aria-hidden', 'true'); folha.inert = true;
    let pai = folha;
    for (let k = 0; k < S; k++) {
      const t = document.createElement('div'); t.className = 'tira'; t.style.cssText = `width:${L + 1.5}px;${frente ? 'left' : 'right'}:${k ? L : W / 2}px;transform-origin:${frente ? 'left' : 'right'}`;
      t.append(face(de, frente ? W / 2 + k * L : W / 2 - (k + 1) * L), face(para, frente ? W / 2 - (k + 1) * L : W / 2 + k * L, true));
      pai.append(t); pai = t;
      const g = k ? 9 : 0;
      t.animate(k ? [{ transform: 'rotateY(0)' }, { transform: `rotateY(${s * g}deg)`, offset: .3 }, { transform: `rotateY(${-s * g}deg)`, offset: .72 }, { transform: 'rotateY(0)' }] : [{ transform: 'rotateY(0)' }, { transform: `rotateY(${-s * 180}deg)` }], { ...tempo, fill: 'forwards' });
    }
    de.classList.add('saindo', frente ? 'esq' : 'dir');
    livro.append(folha); compasso();
    virando = folha.animate({ zIndex: [3, 3] }, tempo.duration); // só marca o tempo: opacidade aqui achataria o 3D
    virando.onfinish = () => { folha.remove(); de.classList.remove('saindo', 'esq', 'dir'); virando = null; };
  }
  const irId = id => { const i = paginas.findIndex(p => p.id === id); if (i >= 0) ir(i); return i >= 0; };

  if (PDF) {
    document.documentElement.classList.add('pdf');
    abertas.forEach(baixar);
    marcarPagina(0); abertas.forEach(a => a.inert = false);
  } else {
    const inicio = paginas.findIndex(p => p.id === location.hash.slice(1));
    marcarPagina(Math.max(0, inicio));
    if (!largo.matches) livro.scrollLeft = atual * livro.clientWidth;
  }
  $('antes').addEventListener('click', () => ir(atual - 1));
  $('depois').addEventListener('click', () => ir(atual + 1));
  $('pagina').addEventListener('input', e => ir(+e.target.value, false));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"], [data-ir]');
    if (a && irId(a.dataset.ir || a.hash.slice(1))) { e.preventDefault(); $('indice').close(); }
  });
  addEventListener('hashchange', () => irId(location.hash.slice(1)));
  addEventListener('keydown', e => {
    if (e.target.closest('input, select, textarea, dialog')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); ir(atual + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); ir(atual - 1); }
    if (e.key === 'Home') ir(0); if (e.key === 'End') ir(ultima);
  });
  // celular: quem manda é a rolagem lateral
  let espera;
  livro.addEventListener('scroll', () => {
    if (largo.matches) return;
    clearTimeout(espera); espera = setTimeout(() => { const i = Math.round(livro.scrollLeft / livro.clientWidth); if (i !== atual) marcarPagina(i); }, 90);
  }, { passive: true });
  const ajustar = () => { if (largo.matches) livro.scrollLeft = 0; else livro.scrollTo({ left: atual * livro.clientWidth, behavior: 'instant' }); };
  largo.addEventListener('change', ajustar); addEventListener('resize', ajustar);
  addEventListener('beforeprint', () => abertas.forEach(baixar));

  // computador: clicar na foto aproxima, e o mouse passeia pelo tecido
  livro.addEventListener('click', e => { const f = e.target.closest('[data-zoom]'); if (f && largo.matches) { f.classList.toggle('perto'); mirar(f, e); } });
  livro.addEventListener('pointermove', e => { const f = e.target.closest('.perto'); if (f) mirar(f, e); });
  livro.addEventListener('pointerout', e => { const f = e.target.closest('.perto'); if (f && !f.contains(e.relatedTarget)) f.classList.remove('perto'); });
  function mirar(f, e) { const r = f.getBoundingClientRect(); f.lastElementChild.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; }

  // ---- índice com busca ----
  const lista = $('lista');
  lista.innerHTML = MODELOS.map(m => `<a href="#${m.slug}"><i ${fundo(m.fotos[0])}></i><b>${esc(m.nome)}</b><span>${conta(m) || CATEGORIAS[m.cat][0]}</span></a>`).join('');
  $('abreIndice').addEventListener('click', () => {
    lista.querySelectorAll('[data-bg]').forEach(x => { x.style.backgroundImage = `url(${x.dataset.bg})`; x.removeAttribute('data-bg'); });
    abrirJanela($('indice'));
  });
  $('fechaIndice').addEventListener('click', () => $('indice').close());
  $('indice').addEventListener('click', e => { if (e.target === $('indice')) $('indice').close(); });
  $('busca').addEventListener('input', e => {
    const q = semAcento(e.target.value); let n = 0;
    [...lista.children].forEach((a, i) => {
      const m = MODELOS[i], j = m.fotos.findIndex(f => q && semAcento(f.cor).includes(q)), ok = !q || j >= 0 || semAcento(m.nome + ' ' + CATEGORIAS[m.cat][0]).includes(q);
      a.hidden = !ok; n += ok; const [t, c, p] = m.fotos[Math.max(0, j)].t; a.firstChild.style.cssText = `background-image:url(${arq(`fotos/catalogo/${t}.webp`)});${lado(c, p)}`;
    });
    $('nada').hidden = n > 0;
  });

  // ---- barra ----
  $('verLista').addEventListener('click', () => Pedido.abrir());
  $('enviar').addEventListener('click', async () => {
    const url = location.href, titulo = `${paginas[atual].nome} | Catálogo Enxuga+`;
    try {
      if (navigator.share) return await navigator.share({ title: titulo, url });
      await navigator.clipboard.writeText(url); $('onde').textContent = 'Link desta página copiado';
    } catch (e) { if (e.name !== 'AbortError') $('onde').textContent = 'Copie o link na barra de endereço'; }
  });
  verPedido(); compasso();
}
