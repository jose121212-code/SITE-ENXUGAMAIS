// Catálogo interativo: revista que se folheia. No computador a folha vira; no celular desliza com o dedo.
// O PDF (ferramentas/catalogo_pdf.py) é a impressão desta mesma página, aberta com ?pdf
{
  const PDF = new URLSearchParams(location.search).has('pdf');
  const SITE = 'https://enxugamais.com';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const wa = msg => `https://wa.me/${CONTATOS[0].numero}?text=${encodeURIComponent(msg)}`;
  const CAPITULOS = {
    mantas: { foto: 'fotos/mantas-oslo.webp', texto: 'Lisas, xadrez e com trama em relevo, para sofá e cama.' },
    redes: { foto: 'fotos/hero-3-1600.webp', texto: 'Lisas, xadrez, estampadas e com varanda de crochê.' },
    panos: { foto: 'fotos/panos-prato.webp', texto: 'Lisos, estampados, coloridos e xadrez, em três tamanhos.' },
    toalhas: { foto: 'fotos/toalhas.webp', texto: 'Felpudas, macias e em muitas cores.' },
  };
  const doCap = c => MODELOS.filter(m => m.cat === c);
  const mini = (m, j) => `background-size:${m.fotos.length * 100}% 100%;background-position:${m.fotos.length > 1 ? j / (m.fotos.length - 1) * 100 : 0}% 0`;
  const conta = m => m.n < 2 ? '' : `${m.n} ${m.cat === 'panos' ? 'opções' : 'cores'}`;

  // ---- páginas ----
  const foto = (src, alt = '', extra = '') => `<div class="meia foto"${extra}><img data-src="${src}" alt="${esc(alt)}">`;
  const paginas = [
    { id: 'capa', nome: 'Capa', html: `${foto('fotos/hero-1600.webp', 'Pilha de mantas Enxuga+ em várias cores')}</div>
<div class="meia cor capa"><img class="logo" src="assets/logo.webp" alt="Enxuga+ Ezequiel Dantas"><h2>Aconchego que vende na sua loja</h2><p>Catálogo de atacado: mantas, redes, panos de prato e toalhas, direto da tecelagem.</p><button type="button" class="btn btn-solid tela" data-ir="indice-geral">Folhear o catálogo</button><p class="so-pdf"><a href="${SITE}/catalogo">Versão interativa: enxugamais.com/catalogo</a></p></div>` },
    { id: 'indice-geral', nome: 'Índice', html: `<div class="meia mosaico">${Object.keys(CAPITULOS).map(c => `<a href="#${c}" class="c-${c}"><img data-src="${CAPITULOS[c].foto}" alt=""><b>${CATEGORIAS[c][0]}</b></a>`).join('')}</div>
<div class="meia sumario"><h2>O que você vai ver</h2><div>${Object.keys(CAPITULOS).map(c => `<section class="c-${c}"><h3><a href="#${c}">${CATEGORIAS[c][0]}</a></h3><ul>${doCap(c).map(m => `<li><a href="#${m.slug}">${esc(m.nome.replace(/^(Manta|Rede|Toalha) (?!de Rosto)/, '').replace('Pano de prato ', ''))}</a></li>`).join('')}</ul></section>`).join('')}</div></div>` },
  ];
  for (const [c, cap] of Object.entries(CAPITULOS)) {
    paginas.push({ id: c, cat: c, nome: CATEGORIAS[c][0], html: `${foto(cap.foto, CATEGORIAS[c][0] + ' Enxuga+')}</div>
<div class="meia cor abre"><h2>${CATEGORIAS[c][0]}</h2><p>${cap.texto}</p><ul>${doCap(c).map(m => `<li><a href="#${m.slug}">${esc(m.nome)}<span>${conta(m)}</span></a></li>`).join('')}</ul></div>` });
    for (const m of doCap(c)) {
      const temCor = m.fotos.some(f => f.cor) && m.cores.length > 1;
      paginas.push({ id: m.slug, cat: c, nome: m.nome, m, html: `${foto(m.fotos[0].foto, m.nome, ' data-zoom')}<span class="etiqueta">${esc(temCor ? m.fotos[0].cor : m.nome)}</span></div>
<div class="meia ficha-m"><header><h2>${esc(m.nome)}</h2><p>${[conta(m), m.fardo ? 'fardo sortido' : ''].filter(Boolean).join(' · ') || (c === 'toalhas' ? 'Veja as cores nas fotos' : 'Fotos do modelo')}</p></header>
<div class="cores" style="--n:${m.fotos.length}" role="group" aria-label="${temCor ? (m.cat === 'panos' ? 'Opções' : 'Cores') : 'Fotos'}">${m.fotos.map((f, j) => `<button type="button" data-j="${j}" aria-pressed="${!j}"${temCor ? ` title="${esc(f.cor)}"` : ` aria-label="Foto ${j + 1} de ${esc(m.nome)}"`}>${PDF ? `<img data-src="${f.foto}" alt="">` : `<i data-bg="fotos/catalogo/${m.slug}.webp" style="${mini(m, j)}"></i>`}${temCor ? `<span>${esc(f.n ? f.cor + ', detalhe' : f.cor)}</span>` : ''}</button>`).join('')}</div>
<div class="tela pedir-aqui"></div><a class="tela mais" href="index.html#${m.slug}">Ver todas as fotos deste modelo</a>
<p class="so-pdf acoes"><a class="btn btn-solid" href="${wa(`Olá! Vi ${m.nome} no catálogo e quero o preço de atacado.`)}">Pedir no WhatsApp</a><a href="${SITE}/catalogo#${m.slug}">Ver no catálogo interativo</a></p></div>` });
    }
  }
  paginas.push({ id: 'comprar', nome: 'Como comprar', html: `${foto('fotos/hero-4-1600.webp', 'Manta clara sobre sofá vermelho')}</div>
<div class="meia cor fim"><h2>Gostou? Monte seu pedido</h2><ol><li><b>Escolha</b> os modelos, as cores e a quantidade.</li><li><b>Envie a lista</b> pelo WhatsApp, com a sua cidade.</li><li><b>Combine</b> preço, pagamento e frete direto com a fábrica.</li></ol><button type="button" class="btn btn-solid tela" id="verPedido">Ver meu pedido</button><p class="zap"><a href="${wa('Olá! Vi o catálogo da Enxuga+ e quero fazer um pedido.')}" target="_blank" rel="noopener">WhatsApp ${CONTATOS[0].tel}</a></p><p>Pix, boleto, transferência ou link de pagamento. Segunda a sábado, 7h às 12h e 13h às 18h.</p><p class="miudo">Enxuga+ · Tecelagem Ezequiel Dantas · CNPJ 28.314.570/0001-75</p></div>` });

  const livro = $('livro');
  livro.innerHTML = paginas.map(p => `<article class="aberta${p.cat ? ' c-' + p.cat : ''}" id="${p.id}" aria-label="${esc(p.nome)}">${p.html}</article>`).join('');
  const abertas = [...livro.children], ultima = paginas.length - 1;
  $('pagina').max = ultima;
  $('caps').innerHTML = Object.keys(CAPITULOS).map(c => `<a href="#${c}" class="c-${c}">${CATEGORIAS[c][0]}</a>`).join('');

  // cada modelo: tocar na cor troca a foto grande e a cor do pedido
  const trocar = (a, f, nome) => { a.querySelector('.foto img').src = f.foto; a.querySelector('.etiqueta').textContent = nome; };
  if (!PDF) paginas.forEach((p, i) => {
    if (!p.m) return;
    const a = abertas[i], form = Pedido.formulario(p.m), sel = form.querySelector('select'), bs = [...a.querySelectorAll('.cores button')];
    a.querySelector('.pedir-aqui').append(form);
    const marcar = j => {
      const f = p.m.fotos[j];
      bs.forEach((b, k) => b.setAttribute('aria-pressed', k === j));
      trocar(a, f, sel ? f.cor : p.m.nome);
    };
    bs.forEach((b, j) => b.addEventListener('click', () => { marcar(j); if (sel) form.escolher(p.m.fotos[j].cor); }));
    sel?.addEventListener('change', () => { const j = p.m.fotos.findIndex(f => f.cor === sel.value); marcar(Math.max(0, j)); });
  });

  // fotos só baixam quando a página está perto
  const carregar = i => abertas.slice(Math.max(0, i - 1), i + 3).forEach(a => {
    a.querySelectorAll('[data-src]').forEach(x => { x.src = x.dataset.src; x.removeAttribute('data-src'); });
    a.querySelectorAll('[data-bg]').forEach(x => { x.style.backgroundImage = `url(${x.dataset.bg})`; x.removeAttribute('data-bg'); });
  });

  // ---- virar páginas ----
  const largo = matchMedia('(min-width: 900px)'), parado = matchMedia('(prefers-reduced-motion: reduce)');
  let atual = 0, virando = null;
  function marcarPagina(i) {
    atual = i; const p = paginas[i];
    carregar(i);
    abertas.forEach((a, k) => { a.classList.toggle('vista', k === i); a.inert = k !== i; });
    $('pagina').value = i; $('pagina').setAttribute('aria-valuetext', p.nome);
    $('onde').textContent = `${p.nome} · ${i + 1} de ${paginas.length}`;
    $('antes').disabled = !i; $('depois').disabled = i === ultima;
    $('caps').querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + p.cat));
    document.body.dataset.cap = p.cat || '';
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
    // a folha leva a metade que sai na frente e a metade que chega no verso
    const folha = document.createElement('div'); folha.className = `folha ${frente ? 'vai' : 'volta'}`; folha.setAttribute('aria-hidden', 'true'); folha.inert = true;
    const lado = (a, k) => { const f = document.createElement('div'); f.className = 'lado ' + a.className.replace('aberta', '').replace('vista', ''); f.append(a.children[k].cloneNode(true)); f.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); return f; };
    folha.append(lado(de, frente ? 1 : 0), lado(para, frente ? 0 : 1));
    de.classList.add('saindo', frente ? 'esq' : 'dir');
    livro.append(folha);
    virando = folha.animate([{ transform: 'rotateY(0)' }, { transform: `rotateY(${frente ? -180 : 180}deg)` }], { duration: 850, easing: 'cubic-bezier(.45,.05,.3,1)' });
    virando.onfinish = () => { folha.remove(); de.classList.remove('saindo', 'esq', 'dir'); virando = null; };
  }
  const irId = id => { const i = paginas.findIndex(p => p.id === id); if (i >= 0) ir(i); return i >= 0; };

  if (PDF) {
    document.documentElement.classList.add('pdf');
    abertas.forEach((_, i) => carregar(i));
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
  addEventListener('beforeprint', () => abertas.forEach((_, i) => carregar(i)));

  // computador: clicar na foto aproxima, e o mouse passeia pelo tecido
  livro.addEventListener('click', e => { const f = e.target.closest('[data-zoom]'); if (f && largo.matches) { f.classList.toggle('perto'); mirar(f, e); } });
  livro.addEventListener('pointermove', e => { const f = e.target.closest('.perto'); if (f) mirar(f, e); });
  livro.addEventListener('pointerout', e => { const f = e.target.closest('.perto'); if (f && !f.contains(e.relatedTarget)) f.classList.remove('perto'); });
  function mirar(f, e) { const r = f.getBoundingClientRect(); f.firstElementChild.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; }

  // ---- índice com busca ----
  const lista = $('lista');
  lista.innerHTML = MODELOS.map(m => `<a href="#${m.slug}" class="c-${m.cat}"><i data-bg="fotos/catalogo/${m.slug}.webp" style="${mini(m, 0)}"></i><b>${esc(m.nome)}</b><span>${conta(m) || CATEGORIAS[m.cat][0]}</span></a>`).join('');
  $('abreIndice').addEventListener('click', () => {
    lista.querySelectorAll('[data-bg]').forEach(x => { x.style.backgroundImage = `url(${x.dataset.bg})`; x.removeAttribute('data-bg'); });
    $('indice').showModal();
  });
  $('fechaIndice').addEventListener('click', () => $('indice').close());
  $('indice').addEventListener('click', e => { if (e.target === $('indice')) $('indice').close(); });
  $('busca').addEventListener('input', e => {
    const q = semAcento(e.target.value); let n = 0;
    [...lista.children].forEach((a, i) => {
      const m = MODELOS[i], j = m.fotos.findIndex(f => q && semAcento(f.cor).includes(q)), ok = !q || j >= 0 || semAcento(m.nome + ' ' + CATEGORIAS[m.cat][0]).includes(q);
      a.hidden = !ok; n += ok; a.firstChild.style.cssText = `background-image:url(fotos/catalogo/${m.slug}.webp);${mini(m, Math.max(0, j))}`;
    });
    $('nada').hidden = n > 0;
  });

  // ---- barra ----
  $('verPedido').addEventListener('click', () => Pedido.abrir());
  $('enviar').addEventListener('click', async () => {
    const url = location.href, titulo = `${paginas[atual].nome} | Catálogo Enxuga+`;
    try {
      if (navigator.share) return await navigator.share({ title: titulo, url });
      await navigator.clipboard.writeText(url); $('onde').textContent = 'Link desta página copiado';
    } catch (e) { if (e.name !== 'AbortError') $('onde').textContent = 'Copie o link na barra de endereço'; }
  });
  if (!document.documentElement.requestFullscreen) $('cheia').hidden = true;
  $('cheia').addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}));
}
