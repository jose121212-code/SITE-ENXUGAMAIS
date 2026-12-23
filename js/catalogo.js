// Catálogo interativo: revista que se folheia. No computador a folha vira; no celular desliza com o dedo.
// O PDF (ferramentas/catalogo_pdf.py) é a impressão desta mesma página, aberta com ?pdf
{
  const PDF = new URLSearchParams(location.search).has('pdf');
  const SITE = 'https://enxugamais.com';
  const $ = id => document.getElementById(id);
  const largo = matchMedia('(min-width: 900px)'), parado = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const wa = msg => `https://wa.me/${CONTATOS[0].numero}?text=${encodeURIComponent(msg)}`;
  const CAPITULOS = {
    mantas: 'fotos/mantas-oslo.webp', redes: 'fotos/hero-3-1600.webp', panos: 'fotos/panos-prato.webp', toalhas: 'fotos/toalhas.webp',
  };
  const doCap = c => MODELOS.filter(m => m.cat === c);
  const lado = (n, j) => `background-size:${n * 100}% 100%;background-position:${n > 1 ? j / (n - 1) * 100 : 0}% 0`;
  const curto = m => esc(m.nome.replace(/^(Manta|Rede|Toalha) (?!de Rosto)/, '').replace('Pano de prato ', ''));
  const conta = m => m.n < 2 ? '' : `${m.n} ${m.cat === 'panos' ? 'opções' : 'cores'}`;
  // borda picotada, como retalho cortado com tesoura de picotar
  const pt = (x, y) => `${x.toFixed(2)}% ${y.toFixed(2)}%`;
  const dentes = (n, f) => Array.from({ length: n * 2 }, (_, i) => f(i / (n * 2) * 100, i % 2));
  const N = 13, D = 3.2;
  document.documentElement.style.setProperty('--picote', `polygon(${[...dentes(N, (p, d) => pt(p, d ? 0 : D)), ...dentes(N, (p, d) => pt(d ? 100 : 100 - D, p)), ...dentes(N, (p, d) => pt(100 - p, d ? 100 : 100 - D)), ...dentes(N, (p, d) => pt(d ? 0 : D, 100 - p))]})`);
  const topo = `polygon(${dentes(60, (p, d) => `${p.toFixed(2)}% ${d ? '0' : 'var(--dente)'}`)}, 100% var(--dente), 100% 100%, 0 100%)`;

  // ---- páginas ----
  const img = (src, alt = '') => `<img data-src="${src}" alt="${esc(alt)}">`;
  const mais = (m, cor, texto = '') => `<div class="mais${texto ? ' largo' : ''}" data-m="${m.slug}" data-c="${esc(cor)}">${texto ? `<span>${texto}</span>` : ''}<button type="button" data-d="-1" aria-label="Tirar ${esc(m.nome)} ${esc(cor)}">−</button><output></output><button type="button" data-d="1" aria-label="Adicionar ${esc(m.nome)} ${esc(cor)} ao pedido">+</button></div>`;
  const sortido = m => m.fardo ? mais(m, Pedido.SORTIDO, 'Cores sortidas') : '';
  const noPdf = m => `<p class="so-pdf acoes"><a href="${wa(`Olá! Vi ${m.nome} no catálogo e quero o preço de atacado.`)}">Pedir no WhatsApp</a><a href="${SITE}/catalogo#${m.slug}">Abrir no catálogo interativo</a></p>`;

  // 1) muitas cores: foto de um lado, retalhos do outro
  function retalhos(m) {
    const cores = m.fotos.filter(f => f.n === 0 && f.cor !== 'Todas as cores');
    return `<div class="foto" data-zoom>${img(m.fotos[0].foto, m.nome)}</div><div class="ficha"><header><h2>${esc(m.nome)}</h2>${sortido(m)}</header>
<ul class="retalhos r${cores.length}">${cores.map((f, j) => `<li><button type="button" class="pano" data-foto="${m.fotos.indexOf(f)}" aria-label="Ver ${esc(f.cor)}" data-bg="fotos/catalogo/${m.slug}-retalhos.webp" style="${lado(cores.length, j)}"></button>${mais(m, f.cor)}<span>${esc(f.cor)}</span></li>`).join('')}</ul>${noPdf(m)}</div>`;
  }
  // 2) poucas cores: uma tira por cor, que abre ao passar o mouse ou tocar
  function tiras(m) {
    const cores = m.fotos.filter(f => f.n === 0);
    return `<header class="faixa"><h2>${esc(m.nome)}</h2>${sortido(m)}${noPdf(m)}</header><ul class="tiras">${cores.map(f => {
      const outra = m.fotos.find(o => o.i === f.i && o.n === 1);
      return `<li tabindex="-1">${img((outra || f).foto, `${m.nome}, ${f.cor}`)}${outra ? img(f.foto) : ''}<div><b>${esc(f.cor)}</b>${mais(m, f.cor)}</div></li>`;
    }).join('')}</ul>`;
  }
  // 3) sem lista de cores: mosaico de fotos; tocar numa foto troca com a maior
  const mosaico = m => `<ul class="mosaico m${m.fotos.length}">${m.fotos.map((f, j) => `<li style="--a:${'abcdefgh'[j]}"><button type="button" aria-label="Ampliar foto ${j + 1} de ${esc(m.nome)}">${img(f.foto)}</button></li>`).join('')}<li class="placa"><h2>${esc(m.nome)}</h2>${mais(m, m.cores[0].cor || '', 'Adicionar')}${noPdf(m)}</li></ul>`;
  const montar = m => m.cores.length > 5 ? ['ret', retalhos(m)] : m.cores.length > 1 ? ['tir', tiras(m)] : ['mos', mosaico(m)];

  const paginas = [
    { id: 'capa', nome: 'Capa', tipo: 'capa', html: `${img('fotos/hero-1600.webp', 'Pilha de mantas Enxuga+ em várias cores')}<div class="tarja"><img class="logo" src="assets/logo.webp" alt="Enxuga+ Ezequiel Dantas"><h2>Catálogo</h2><p>Direto da tecelagem para a sua loja</p><button type="button" class="tela" data-ir="indice-geral">Abrir o catálogo</button><p class="so-pdf"><a href="${SITE}/catalogo">enxugamais.com/catalogo</a></p></div>` },
    { id: 'indice-geral', nome: 'Índice', tipo: 'ind', html: Object.keys(CAPITULOS).map(c => `<section class="c-${c}"><a href="#${c}">${img(CAPITULOS[c])}<h2>${CATEGORIAS[c][0]}</h2></a><ul>${doCap(c).map(m => `<li><a href="#${m.slug}">${curto(m)}</a></li>`).join('')}</ul></section>`).join('') },
  ];
  for (const c of Object.keys(CAPITULOS)) {
    paginas.push({ id: c, cat: c, nome: CATEGORIAS[c][0], tipo: 'cap', html: `${img(CAPITULOS[c], CATEGORIAS[c][0] + ' Enxuga+')}<div class="tarja"><h2>${CATEGORIAS[c][0]}</h2><ul>${doCap(c).map(m => `<li><a href="#${m.slug}">${curto(m)}</a></li>`).join('')}</ul></div>` });
    for (const m of doCap(c)) { const [tipo, html] = montar(m); paginas.push({ id: m.slug, cat: c, nome: m.nome, m, tipo, html }); }
  }
  paginas.push({ id: 'comprar', nome: 'Seu pedido', tipo: 'fim', html: `${img('fotos/hero-4-1600.webp', 'Manta clara sobre sofá vermelho')}<div class="ficha"><h2 id="fimT">Seu pedido</h2><ul id="fimL" class="tela"></ul><p id="fimP">Mande a lista pelo WhatsApp. A fábrica responde com o preço, o pagamento e o frete para a sua cidade.</p><a class="btn btn-solid" id="fimE" href="${wa('Olá! Vi o catálogo da Enxuga+ e quero fazer um pedido.')}" target="_blank" rel="noopener">Falar no WhatsApp</a><p class="zap">${CONTATOS[0].tel}</p><p class="miudo">Pix, boleto, transferência ou link de pagamento. Segunda a sábado, 7h às 12h e 13h às 18h.<br>Tecelagem Ezequiel Dantas, CNPJ 28.314.570/0001-75</p></div>` });

  const livro = $('livro');
  livro.innerHTML = paginas.map(p => `<article class="aberta t-${p.tipo}${p.cat ? ' c-' + p.cat : ''}" id="${p.id}" aria-label="${esc(p.nome)}">${p.html}</article>`).join('');
  livro.querySelectorAll('.tarja').forEach(t => { t.style.clipPath = topo; });
  const abertas = [...livro.children], ultima = paginas.length - 1;
  $('pagina').max = ultima;
  $('caps').innerHTML = Object.keys(CAPITULOS).map(c => `<a href="#${c}" class="c-${c}">${CATEGORIAS[c][0]}</a>`).join('');

  // foto grande: a miniatura aparece na hora e a foto nítida entra por cima quando chega
  function mostrarFoto(a, m, j) {
    const f = a.querySelector('.foto'), nova = document.createElement('div');
    if (f.dataset.j === String(j)) return;
    f.dataset.j = j; nova.className = 'camada';
    nova.style.cssText = `background-image:url(fotos/catalogo/${m.slug}.webp);${lado(m.fotos.length, j)}`;
    nova.innerHTML = `<img src="${m.fotos[j].foto}" alt="${esc(`${m.nome}, ${m.fotos[j].cor}`)}">`;
    f.append(nova);
    nova.animate({ clipPath: ['inset(0 0 100% 0)', 'inset(0)'] }, { duration: parado.matches ? 0 : 420, easing: 'cubic-bezier(.3,.8,.3,1)' }).onfinish = () => { while (nova.previousElementSibling) nova.previousElementSibling.remove(); };
    a.querySelectorAll('.pano').forEach(b => b.classList.toggle('sim', b.dataset.foto === String(j)));
  }
  // o que foi tocado voa até o pedido
  function voar(de) {
    if (parado.matches || !de.animate) return;
    const r = de.getBoundingClientRect(), alvo = $('pedido').getBoundingClientRect(), v = de.cloneNode(true);
    v.className = 'voa'; v.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.append(v);
    const x = alvo.left + 30 - r.left - r.width / 2, y = alvo.top + 20 - r.top - r.height / 2;
    v.animate([{ transform: 'none' }, { transform: `translate(${x * .4}px,${y * .4 - 90}px) scale(.8) rotate(-8deg)`, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.12) rotate(14deg)`, opacity: .6 }], { duration: 650, easing: 'cubic-bezier(.4,.1,.5,1)' }).onfinish = () => {
      v.remove(); $('pedido').animate({ transform: ['scale(1)', 'scale(1.07)', 'scale(1)'] }, 260);
    };
  }
  livro.addEventListener('click', e => {
    const b = e.target.closest('[data-d]'), a = e.target.closest('.aberta'), p = a && paginas[abertas.indexOf(a)];
    if (!p) return;
    if (b) {
      const d = b.parentNode, li = b.closest('li');
      Pedido.somar(p.m, d.dataset.c, +b.dataset.d);
      if (b.dataset.d === '1') voar(li?.querySelector('.pano, img') || a.querySelector('img'));
      const pano = li?.querySelector('.pano'); if (pano) mostrarFoto(a, p.m, +pano.dataset.foto);
      return;
    }
    const pano = e.target.closest('.pano'); if (pano) return mostrarFoto(a, p.m, +pano.dataset.foto);
    const tira = e.target.closest('.tiras li'); if (tira) return tira.parentNode.querySelectorAll('li').forEach(l => l.classList.toggle('sim', l === tira && !l.classList.contains('sim')));
    const cel = e.target.closest('.mosaico li:not(.placa)');
    if (cel) {
      const grande = [...cel.parentNode.children].find(l => l.style.getPropertyValue('--a') === 'a'), aqui = cel.style.getPropertyValue('--a');
      if (grande === cel) return;
      const caixas = [grande, cel].map(l => l.getBoundingClientRect());
      grande.style.setProperty('--a', aqui); cel.style.setProperty('--a', 'a');
      [grande, cel].forEach((l, i) => { // sai de onde estava e desliza para o lugar novo
        const n = l.getBoundingClientRect(), v = caixas[i];
        l.animate([{ transformOrigin: '0 0', transform: `translate(${v.left - n.left}px,${v.top - n.top}px) scale(${v.width / n.width},${v.height / n.height})`, zIndex: 2 }, { transformOrigin: '0 0', transform: 'none', zIndex: 2 }], { duration: parado.matches ? 0 : 480, easing: 'cubic-bezier(.3,.8,.2,1)' });
      });
    }
  });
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
    $('fimT').textContent = n && !PDF ? 'Seu pedido' : 'Gostou? Chama no WhatsApp';
  }
  document.addEventListener('pedido', verPedido);

  // fotos só baixam quando a página está perto
  const carregar = i => abertas.slice(Math.max(0, i - 1), i + 3).forEach(a => {
    a.querySelectorAll('[data-src]').forEach(x => { x.src = x.dataset.src; x.removeAttribute('data-src'); });
    a.querySelectorAll('[data-bg]').forEach(x => { x.style.backgroundImage = `url(${x.dataset.bg})`; x.removeAttribute('data-bg'); });
  });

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
    document.body.className = `rv${p.cat ? ' c-' + p.cat : ''}`;
    if (p.tipo === 'ret') setTimeout(() => { if (atual === i) p.m.fotos.forEach(f => { new Image().src = f.foto; }); }, 700); // as outras cores já ficam prontas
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
      luz.animate({ opacity: verso ? [.5, .25, 0] : [0, .25, .5] }, tempo);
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
    livro.append(folha);
    virando = folha.animate({ zIndex: [3, 3] }, tempo.duration); // só marca o tempo: opacidade aqui achataria o 3D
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
  function mirar(f, e) { const r = f.getBoundingClientRect(); f.lastElementChild.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; }

  // ---- índice com busca ----
  const lista = $('lista');
  lista.innerHTML = MODELOS.map(m => `<a href="#${m.slug}" class="c-${m.cat}"><i data-bg="fotos/catalogo/${m.slug}.webp" style="${lado(m.fotos.length, 0)}"></i><b>${esc(m.nome)}</b><span>${conta(m) || CATEGORIAS[m.cat][0]}</span></a>`).join('');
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
      a.hidden = !ok; n += ok; a.firstChild.style.cssText = `background-image:url(fotos/catalogo/${m.slug}.webp);${lado(m.fotos.length, Math.max(0, j))}`;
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
  verPedido();
}
