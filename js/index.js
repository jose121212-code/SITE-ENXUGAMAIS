{

  // Número do WhatsApp: DDI 55 + DDD + número, só dígitos.
  const WHATSAPP = '5583999739293';
  const MSG = 'Olá! Vi o site da Enxuga+ e quero receber o catálogo de atacado.';
  const wa = msg => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = wa(a.dataset.msg || MSG);
    a.target = '_blank'; a.rel = 'noopener';
  });
  // As outras fotos da abertura só baixam depois que a página terminou de carregar
  addEventListener('load', () => document.querySelectorAll('[data-foto]').forEach(d => d.style.setProperty('--img', `url(${new URL(`${d.dataset.foto}-${innerWidth * devicePixelRatio > 900 ? 1600 : 800}.webp`, document.baseURI)})`)));
  const pausa = document.getElementById('heroPausa');
  pausa.addEventListener('click', () => pausa.setAttribute('aria-label', pausa.parentNode.classList.toggle('parado') ? 'Continuar a troca de fotos' : 'Pausar a troca de fotos'));
  document.getElementById('ano').textContent = new Date().getFullYear();
  document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => document.getElementById('menu').checked = false));

  // Anima os blocos quando entram na tela
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.line-photo, .line-text > *, .perks .wrap > div, .about .wrap > *, .steps h2, .steps li, .steps .btn, .cols > div, .featured .wrap > :not(.grid), .revenda .wrap > *, .valores h2, .valores li, .contact-card, .cat-texto, .cat-form, .side, .shop-bar')
    .forEach(el => {
      el.classList.add('reveal');
      const i = [...el.parentNode.children].indexOf(el);
      el.style.setProperty('--d', `${Math.min(i, 5) * 0.12}s`);
      io.observe(el);
    });
  document.documentElement.classList.add('js');

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  // Linha de produtos (como a da D'Caza): categorias e produtos na lateral; caminho, "Mostrar", colunas e ordenação acima da grade.
  // Um card por modelo; as cores ficam dentro do modelo.

  const loja = { cat: '', mostrar: 9, colunas: 3, ordem: '' };
  const $ = id => document.getElementById(id);
  const shopGrid = $('shopGrid'), shopMore = $('shopMore');
  const selo = m => `${m.n} ${m.cat === 'panos' ? (m.n > 1 ? 'opções' : 'opção') : (m.n > 1 ? 'cores' : 'cor')}`;
  const thumb = m => { const img = el('img'); img.src = `fotos/produtos/${m.cores[0].k}.jpg?v=4`; img.alt = ''; img.loading = 'lazy'; return img; };

  // lateral: categorias (com os modelos abrindo pela setinha) e alguns produtos com foto
  const sideCats = $('sideCats');
  for (const [k, [t]] of [...Object.entries(CATEGORIAS), ['produtos', ['Todas as Categorias']]]) {
    const li = el('li'), row = el('div', 'side-row'), a = el('a', '', t);
    a.href = '#' + k; a.dataset.cat = k === 'produtos' ? '' : k; row.append(a); li.append(row);
    const doCat = MODELOS.filter(m => m.cat === k);
    if (doCat.length) {
      const btn = el('button', 'side-toggle'); btn.type = 'button';
      btn.setAttribute('aria-label', `Ver modelos de ${t}`); btn.setAttribute('aria-expanded', 'false');
      const sub = el('ul', 'side-sub'); sub.hidden = true;
      sub.append(...doCat.map(m => { const s = el('li'), b = el('button', '', m.nome); b.type = 'button'; b.addEventListener('click', () => openModel(m)); s.append(b); return s; }));
      btn.addEventListener('click', () => { sub.hidden = !sub.hidden; btn.setAttribute('aria-expanded', !sub.hidden); });
      row.append(btn); li.append(sub);
    }
    sideCats.append(li);
  }
  $('sideProds').append(...['Manta Uga', 'Rede Tijubana', 'Toalha Elegance', 'Pano de prato 45x75'].map(nome => {
    const m = MODELOS.find(x => x.nome === nome), li = el('li'), b = el('button'); b.type = 'button';
    b.append(thumb(m), el('span', '', m.nome)); b.addEventListener('click', () => openModel(m)); li.append(b); return li;
  }));

  // ferramentas: mostrar 9/24/36, 2/3/4 colunas, ordenação
  const icone = c => { let s = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">'; const w = 20 / c;
    for (let x = 0; x < c; x++) for (let y = 0; y < c; y++) s += `<rect x="${x * w + .8}" y="${y * w + .8}" width="${w - 1.6}" height="${w - 1.6}" fill="currentColor"/>`;
    return s + '</svg>'; };
  [2, 3, 4].forEach(c => { const b = el('button'); b.type = 'button'; b.dataset.c = c; b.setAttribute('aria-label', `${c} colunas`); b.innerHTML = icone(c); $('shopCols').append(b); });
  $('show').addEventListener('click', e => { if (e.target.dataset.n) { loja.mostrar = +e.target.dataset.n; renderLoja(); } });
  $('shopCols').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { loja.colunas = +b.dataset.c; renderLoja(); } });
  $('sort').addEventListener('change', e => { loja.ordem = e.target.value; renderLoja(); });
  shopMore.addEventListener('click', () => { loja.mostrar += 9; renderLoja(); });

  // Início: destaques que abrem a galeria do modelo
  $('destaques').append(...['Manta Uga', 'Rede Tijubana', 'Toalha Lírios', 'Pano de prato 45x75'].map((nome, i) => {
    const m = MODELOS.find(x => x.nome === nome), card = el('button', 'card reveal'); card.type = 'button';
    card.style.setProperty('--d', `${i * 0.1}s`);
    const box = el('div', 'card-img'), img = thumb(m); img.alt = m.nome; img.width = 640; img.height = 640;
    box.append(img);
    if (m.n) box.append(el('span', 'card-badge', selo(m)));
    box.append(el('span', 'card-cta', m.n ? (m.cat === 'panos' ? 'Ver opções' : 'Ver cores') : 'Ver fotos'));
    card.append(box, el('span', 'card-name', m.nome));
    card.addEventListener('click', () => openModel(m));
    io.observe(card);
    return card;
  }));

  function renderLoja() {
    let lista = loja.cat ? MODELOS.filter(m => m.cat === loja.cat) : [...MODELOS];
    if (loja.ordem === 'az') lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
    if (loja.ordem === 'za') lista.sort((a, b) => b.nome.localeCompare(a.nome, 'pt'));
    if (loja.ordem === 'cores') lista.sort((a, b) => b.n - a.n);
    const titulo = loja.cat && CATEGORIAS[loja.cat][0];
    $('crumb').replaceChildren('Início / ', ...(titulo ? ['Linha de Produtos / ', el('b', '', titulo)] : [el('b', '', 'Linha de Produtos')]));
    sideCats.querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.dataset.cat === loja.cat));
    $('show').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === loja.mostrar));
    $('shopCols').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.c === loja.colunas));
    shopGrid.style.setProperty('--cols', loja.colunas);
    $('toalhasEmpty').hidden = lista.length > 0;
    shopGrid.replaceChildren(...lista.slice(0, loja.mostrar).map((m, i) => {
      const card = el('button', 'card new'); card.type = 'button'; card.style.setProperty('--i', i);
      const box = el('div', 'card-img'), img = thumb(m); img.alt = m.nome; img.width = 640; img.height = 640;
      box.append(img);
      if (m.n) box.append(el('span', 'card-badge', selo(m)));
      box.append(el('span', 'card-cta', m.n ? (m.cat === 'panos' ? 'Ver opções' : 'Ver cores') : 'Ver fotos'));
      card.append(box, el('span', 'card-name', m.nome));
      card.addEventListener('click', () => openModel(m));
      return card;
    }));
    shopMore.hidden = loja.mostrar >= lista.length;
  }

  // Galeria com todas as fotos do produto (rolagem lateral, setas e teclado)
  const lb = document.getElementById('lb'), track = document.getElementById('lbTrack'), lbCount = document.getElementById('lbCount');
  // As fotos ficam em faixas de 6 quadros (gs/<produto>-<faixa>.jpg) por causa do limite de arquivos da hospedagem
  const POR_FAIXA = 6;
  let total = 0;
  const atual = () => Math.round(track.scrollLeft / track.clientWidth);
  const ir = i => track.scrollTo({ left: Math.max(0, Math.min(total - 1, i)) * track.clientWidth, behavior: 'smooth' });
  // carrega só a foto atual e as vizinhas
  const carregar = i => [...track.children].slice(Math.max(0, i - 1), i + 2).forEach(s => { s.firstChild.style.backgroundImage ||= s.dataset.bg; });
  const lbColors = document.getElementById('lbColors'), lbNote = document.getElementById('lbNote');
  function openModel(m) {
    document.getElementById('lbName').textContent = m.nome;
    lbNote.textContent = m.fardo ? FARDO : '';
    lbNote.hidden = !m.fardo;
    const med = document.getElementById('lbMed'); med.textContent = m.medida; med.hidden = !m.medida;
    lbColors.hidden = m.cores.length < 2;
    lbColors.replaceChildren(...m.cores.map(c => {
      const b = el('button', 'chip'); b.type = 'button';
      const img = el('img'); img.src = `fotos/produtos/${c.k}.jpg?v=4`; img.alt = ''; img.loading = 'lazy';
      b.append(img, el('span', '', c.cor));
      b.addEventListener('click', () => { showColor(m, c); lb.querySelector('.ped-form').escolher(c.cor); });
      return b;
    }));
    $('lbPedido').replaceChildren(Pedido.formulario(m));
    abrirJanela(lb);
    document.documentElement.dataset.produto = m.nome; // lido pelo medicao.js
    document.dispatchEvent(new CustomEvent('produto', { detail: m.nome }));
    showColor(m, m.cores[0]);
  }
  function showColor(m, p) {
    total = p.g;
    const idx = p.i;
    [...lbColors.children].forEach((b, i) => b.setAttribute('aria-pressed', m.cores[i] === p));
    document.getElementById('lbColor').textContent = p.cor;
    const gostei = p.cor && p.cor !== 'Todas as cores' ? ` Gostei ${m.cat === 'panos' ? 'do' : 'da cor:'} ${m.cat === 'panos' ? p.cor.toLowerCase() : p.cor}.` : '';
    document.getElementById('lbWa').href = wa(`Olá! Tenho interesse ${/^(Pano|Kit)/.test(m.nome) ? 'no' : 'na'} ${m.nome}.${gostei}`);
    track.replaceChildren(...Array.from({ length: p.g }, (_, i) => {
      const faixa = Math.floor(i / POR_FAIXA), pos = i % POR_FAIXA;
      const qtd = Math.min(POR_FAIXA, p.g - faixa * POR_FAIXA);
      const s = el('div', 'lb-slide'), img = el('div', 'lb-img');
      s.dataset.bg = `url(g/${idx}-${faixa + 1}.jpg?v=4)`;
      img.setAttribute('role', 'img'); img.setAttribute('aria-label', `${p.n}, foto ${i + 1} de ${p.g}`);
      img.style.backgroundSize = `100% ${qtd * 100}%`;
      img.style.backgroundPosition = `0 ${qtd > 1 ? pos / (qtd - 1) * 100 : 0}%`;
      s.append(img); return s;
    }));
    track.scrollLeft = 0; lbCount.textContent = `1 / ${total}`; carregar(0);
  }
  track.addEventListener('scroll', () => { lbCount.textContent = `${atual() + 1} / ${total}`; carregar(atual()); }, { passive: true });
  document.getElementById('lbPrev').addEventListener('click', () => ir(atual() - 1));
  document.getElementById('lbNext').addEventListener('click', () => ir(atual() + 1));
  document.getElementById('lbClose').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('close', () => { document.documentElement.dataset.produto = ''; });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(atual() - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(atual() + 1); }
  });

  // Catálogo: o site não guarda os dados; eles chegam como mensagem no WhatsApp da fábrica.
  // Fora do claude.ai (Netlify) o PDF baixa direto; no claude.ai sai pelo "downloads", e quem não pode baixar recebe pelo WhatsApp.
  const pdf = innerWidth < 900 ? 'catalogo-celular.pdf' : 'catalogo.pdf';
  const baixador = window.claude?.use ? claude.use('downloads') : Promise.resolve(null);
  $('catForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(e.target), ok = $('catOk');
    open(wa(`Olá! Sou ${f.get('nome')}, de ${f.get('cidade')}. Quero receber o catálogo de atacado da Enxuga+. Meu WhatsApp: ${f.get('tel')}.`), '_blank', 'noopener');
    ok.hidden = false; ok.textContent = 'Preparando o catálogo...';
    if (!window.claude?.use) {
      const a = el('a'); a.href = pdf; a.download = 'Catalogo-Enxuga.pdf'; document.body.append(a); a.click(); a.remove();
      ok.textContent = 'Pronto! O download do catálogo começou.'; return;
    }
    const d = await Promise.race([baixador, new Promise(r => setTimeout(r, 4000, null))]);
    if (!d) { ok.textContent = 'Recebemos seu pedido pelo WhatsApp: enviamos o catálogo em PDF por lá.'; return; }
    try {
      await d.save({ filename: 'Catalogo-Enxuga.pdf', data: await (await fetch(pdf)).blob() });
      ok.textContent = 'Pronto! O catálogo foi baixado.';
    } catch (err) {
      ok.textContent = err?.code === 'declined' ? 'Download cancelado. Se preferir, enviamos o PDF pelo WhatsApp.' : 'Não deu para baixar aqui: enviamos o catálogo pelo WhatsApp.';
    }
  });

  // Páginas: cada .view é uma página; o #hash do endereço diz qual mostrar
  const views = [...document.querySelectorAll('.view')];
  function route() {
    const hash = decodeURIComponent(location.hash.slice(1));
    // #manta-uga (nome do modelo) abre a galeria dele: usado pelas páginas de produtos/
    const modelo = MODELOS.find(m => m.slug === hash);
    if (modelo) { location.replace('#' + modelo.cat); openModel(modelo); return; }
    // #mantas, #redes, #panos e #toalhas abrem a Linha de produtos já filtrada
    if (hash === 'produtos' || CATEGORIAS[hash]) { loja.cat = CATEGORIAS[hash] ? hash : ''; renderLoja(); }
    const target = document.getElementById(CATEGORIAS[hash] ? 'produtos' : hash || 'inicio');
    const view = (target && target.closest('.view')) || views[0];
    views.forEach(v => v.hidden = v !== view);
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + view.id));
    if (target && target !== view) target.scrollIntoView(); else scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  route();
}
