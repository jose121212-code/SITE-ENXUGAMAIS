{
  const WHATSAPP = CONTATOS[0].numero, MSG = 'Olá! Vi o site da Enxuga+ e quero receber o catálogo de atacado.';
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = zap(WHATSAPP, a.dataset.msg || MSG); a.target = '_blank'; a.rel = 'noopener'; });
  document.getElementById('ano').textContent = new Date().getFullYear();
}
// Página Transportadoras: a rota de cada uma pelas BRs (js/rotas.js), com o caminhão andando.
{
  const $ = id => document.getElementById(id), svg = $('svg'), sel = $('tr'), det = $('det'), agora = $('agora'), pausa = $('pausa');
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BRASIL = [0, 0, 840, 790], cor = u => regiao(u);
  let vb = [...BRASIL], casa = BRASIL, atual = null, anda = !parado, quadro = 0, zoomId = 0;
  let segue = false, vista = 0, pronto = false; // o mapa acompanha o caminhão; vista = ms parado mostrando a rota toda
  let trechos = [], marcas = [], feitos = null, caminhao = null;

  svg.innerHTML = Object.entries(MAPA).map(([u, d]) => `<path data-u="${u}" d="${d}" fill="${cor(u).c}"><title>${esc(UFS[u])}</title></path>`).join('')
    + Object.keys(MAPA).map(u => { const [x, y] = CENTROS[u], f = FORA[u];
      return (f ? `<line x1="${x}" y1="${y}" x2="${f[0] - 14}" y2="${f[1]}" stroke="#121b59"/>` : '') + `<text class="uf${f ? ' fora' : ''}" data-s="${u}" x="${f ? f[0] : x}" y="${f ? f[1] : y}" fill="${cor(u).k}">${u}</text>`; }).join('')
    + '<g id="rota"></g>';
  const camada = $('rota');
  sel.append(...TRANSPORTADORAS.map(t => new Option(t.nome, apelido(t))));

  // ---- lado: lista ou detalhes ----
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const estados = t => Object.keys(ROTAS[t.nome].c);
  const lista = () => `<div class="tr-lista">${TRANSPORTADORAS.map(t => `<div class="car"><button type="button" data-t="${apelido(t)}"><span>${esc(t.nome)}<small>${plural(estados(t).length, 'estado', 'estados')}: ${estados(t).join(', ')}</small></span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button></div>`).join('')}</div>`;
  function detalhes(t, lugar) {
    const r = ROTAS[t.nome], conf = (t.confirmar || '').split(' ').filter(Boolean);
    return `<h2>${esc(t.nome)}</h2>${contatoDe(t, lugar || 'minha cidade')}
<h3>BRs da rota</h3><div class="tr-brs">${r.br.map(b => `<button type="button" data-br="${b}" aria-pressed="false">BR-${b}</button>`).join('')}</div>
<h3>Onde entrega</h3><p class="reg">Toque em um estado e o caminhão vai até lá.</p><div class="tr-ufs">${estados(t).map(u => `<button type="button" data-uf="${u}" aria-pressed="false">${esc(UFS[u])}<span>${estadoTodo(t, u) ? 'Estado inteiro' : plural(r.c[u].length, 'cidade', 'cidades')}</span></button>`).join('')}</div>
<p class="nota">${conf.length ? `Confirme antes para: ${conf.map(u => esc(UFS[u])).join(', ')}. ` : ''}Trajeto aproximado, saindo de São Bento (PB) pelas principais rodovias. A transportadora pode mudar o caminho.</p>`;
  }

  // ---- mapa ----
  const escala = () => { const b = svg.getBoundingClientRect(); return Math.max(vb[2] / b.width, vb[3] / b.height); }; // unidades do mapa por pixel
  function pintarZoom() {
    svg.setAttribute('viewBox', vb.map(v => v.toFixed(2)).join(' '));
    const k = escala(); svg.style.setProperty('--k', k);
    marcas.forEach(m => m.el.setAttribute('transform', `translate(${m.x} ${m.y}) scale(${k})`));
    svg.querySelectorAll('text.uf').forEach(t => { t.style.fontSize = `${Math.min(14, 13 * k)}px`; });
  }
  // cabe a caixa no desenho, com folga
  function caixa(pts, folga = 1.18, minimo = 60) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys);
    const w = Math.max(minimo, (Math.max(...xs) - x) * folga), h = Math.max(minimo, (Math.max(...ys) - y) * folga);
    return [(x + Math.max(...xs)) / 2 - w / 2, (y + Math.max(...ys)) / 2 - h / 2, w, h];
  }
  function irPara(alvo, solto = false, mantem = false) {
    if (!mantem) seguir(false);
    cancelAnimationFrame(zoomId); svg.classList.toggle('solto', solto);
    const de = [...vb], t0 = performance.now(), dura = parado ? 0 : 650;
    const passo = t => {
      const p = dura ? Math.min(1, (t - t0) / dura) : 1, e = 1 - (1 - p) ** 3;
      vb = de.map((v, i) => v + (alvo[i] - v) * e); pintarZoom();
      if (p < 1) zoomId = requestAnimationFrame(passo); else rotular();
    };
    zoomId = requestAnimationFrame(passo);
  }
  // nomes de cidades e placas das BRs: só os que cabem sem encostar em outro
  function rotular() {
    const k = escala(), b = svg.getBoundingClientRect(), ox = vb[0] + vb[2] / 2, oy = vb[1] + vb[3] / 2, usados = [];
    const tela = m => [(m.x - ox) / k + b.width / 2, (m.y - oy) / k + b.height / 2];
    const livre = c => (segue && vista <= 0 || c[0] > 4 && c[1] > 4 && c[2] < b.width - 4 && c[3] < b.height - 4) && !usados.some(u => c[0] < u[2] && c[2] > u[0] && c[1] < u[3] && c[3] > u[1]);
    marcas.forEach(m => { if (m.tipo === 'cid') { const [x, y] = m.p = tela(m); usados.push([x - 5, y - 5, x + 5, y + 5]); } });
    const br = marcas.filter(m => m.tipo === 'br');
    const cids = marcas.filter(m => m.tipo === 'cid').sort((a, z) => (z.el.classList.contains('on') - a.el.classList.contains('on')) || z.peso - a.peso);
    const nome = m => {
      const [x, y] = m.p, t = m.el.querySelector('text'); t.style.display = ''; const w = m.larg ||= t.getComputedTextLength(); let ok = false;
      for (const [dx, dy, c] of [[9, 0, [x + 7, y - 9, x + 12 + w, y + 9]], [-9 - w, 0, [x - 12 - w, y - 9, x - 7, y + 9]], [-w / 2, -16, [x - w / 2 - 2, y - 25, x + w / 2 + 2, y - 7]], [-w / 2, 16, [x - w / 2 - 2, y + 7, x + w / 2 + 2, y + 25]]])
        if (livre(c)) { t.setAttribute('x', dx); t.setAttribute('y', dy); usados.push(c); ok = true; break; }
      t.style.display = ok ? '' : 'none';
    };
    cids.slice(0, 5).forEach(nome);
    br.forEach(m => { // a placa procura um ponto livre ao longo da própria BR
      const achou = m.pontos.find(p => { const [x, y] = tela({ x: p[0], y: p[1] }), c = [x - 28, y - 11, x + 28, y + 11]; if (!livre(c)) return false; usados.push(c); return true; });
      m.el.style.display = achou ? '' : 'none';
      if (achou) { [m.x, m.y] = achou; m.el.setAttribute('transform', `translate(${m.x} ${m.y}) scale(${k})`); }
    });
    cids.slice(5).forEach(nome);
    svg.querySelectorAll('text.uf').forEach(t => { const [x, y] = tela({ x: +t.getAttribute('x'), y: +t.getAttribute('y') }); t.style.display = !atual || livre([x - 10, y - 7, x + 10, y + 7]) ? '' : 'none'; });
  }
  const pontos = s => s.split(' ').map(p => p.split(',').map(Number));
  const el = (html) => { camada.insertAdjacentHTML('beforeend', html); return camada.lastElementChild; };
  function desenhar(t) {
    camada.innerHTML = ''; marcas = []; trechos = []; cancelAnimationFrame(quadro); quadro = 0;
    svg.classList.toggle('rota', !!t);
    const r = t && ROTAS[t.nome], vai = t ? estados(t) : [];
    svg.querySelectorAll('[data-u]').forEach(p => p.classList.toggle('vai', vai.includes(p.dataset.u)));
    svg.querySelectorAll('[data-s]').forEach(p => p.classList.toggle('vai', vai.includes(p.dataset.s)));
    svg.querySelectorAll('.foco').forEach(p => p.classList.remove('foco'));
    pausa.hidden = !t;
    if (!t) { agora.textContent = 'Escolha uma transportadora para ver a rota'; return; }
    const d = s => 'M' + s.replaceAll(' ', 'L');
    // o fundo branco de todos os trechos vem antes das linhas, para um não cortar o outro
    r.r.forEach(tr => tr.forEach(([b, s]) => { if (b[0] !== 'rio') el(`<path class="capa" d="${d(s)}"/>`); }));
    r.r.forEach(tr => tr.forEach(([b, s]) => el(`<path class="via${b[0] === 'rio' ? ' rio' : ''}" d="${d(s)}"/>`)));
    feitos = el('<g></g>');
    // placas: pontos de cada BR, do meio para as pontas
    r.br.forEach(b => {
      const q = r.r.flatMap(tr => tr.filter(x => x[0].includes(b)).flatMap(x => pontos(x[1]))), meio = q.length / 2;
      const m = { tipo: 'br', pontos: q.map((p, i) => [p, Math.abs(i - meio)]).sort((a, z) => a[1] - z[1]).map(x => x[0]), x: q[0][0], y: q[0][1] };
      m.el = el(`<g class="placa"><rect x="-26" y="-9.500" width="52" height="19" rx="3"/><text>BR-${b}</text></g>`); marcas.push(m);
    });
    const poe = (nome, uf, x, y, peso, cls = '') => { const m = { tipo: 'cid', uf, x, y, peso }; m.el = el(`<g class="cid ${cls}" data-c="${esc(nome)}"><circle class="alvo" r="11"/><circle class="brilho" r="4"/><circle r="4"/><text x="9">${esc(nome)}</text></g>`); marcas.push(m); };
    poe('São Bento', 'PB', 732.7, 237.8, 9, 'sai');
    Object.entries(r.c).forEach(([u, l]) => l.forEach(([c, x, y], i) => { if (c !== 'São Bento') poe(c, u, x, y, estadoTodo(t, u) ? 5 : i === l.length - 1 ? 6 : i ? 2 : 4); }));
    const cam = { x: 732.7, y: 237.8, tipo: 'cam' }; cam.el = el('<g class="cam"><ellipse class="onda" rx="46" ry="34"/><g transform="scale(1.45)"><g class="corpo"></g></g><g class="cam-br"><rect x="-34" y="-88" width="68" height="23" rx="3"/><path d="M-5-66h10l-5 6z"/><text y="-76.500"></text></g></g>'); marcas.push(cam);
    casa = caixa(r.r.flatMap(tr => tr.flatMap(x => pontos(x[1]))).concat(Object.values(r.c).flat().map(c => [c[1], c[2]])));
    caminhao = cam; andar(r.r);
  }
  // ponto da estrada mais perto de (x, y): distância e quanto já se andou até ali
  function perto(tr, x, y) {
    const q = tr.flatMap(t => pontos(t[1])); let ac = 0, r = { d: 1e9, em: 0 };
    for (let i = 1; i < q.length; i++) {
      const [ax, ay] = q[i - 1], dx = q[i][0] - ax, dy = q[i][1] - ay, l = Math.hypot(dx, dy); if (!l) continue;
      const f = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l / l)), d = Math.hypot(ax + dx * f - x, ay + dy * f - y);
      if (d < r.d) r = { d, em: ac + l * f }; ac += l;
    }
    return r;
  }
  const paradas = tr => marcas.filter(m => m.tipo === 'cid').map(m => ({ m, ...perto(tr, m.x, m.y) })).filter(c => c.d < 5).sort((a, z) => a.em - z.em);
  // só o começo do trecho, até a distância pedida
  function corta(tr, ate) {
    const o = [];
    for (const [b, s] of tr) {
      const q = pontos(s), n = [q[0]];
      for (let i = 1; i < q.length && ate > 0; i++) { const l = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]), f = l ? Math.min(1, ate / l) : 1; n.push([q[i - 1][0] + (q[i][0] - q[i - 1][0]) * f, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * f]); ate -= l; }
      if (n.length > 1) o.push([b, n.map(p => p.map(v => v.toFixed(2)).join()).join(' ')]);
      if (ate <= 0) break;
    }
    return o;
  }
  // caminho de São Bento até a última cidade do estado (ou até a cidade pedida)
  function viagem(u, cidade) {
    const legs = ROTAS[atual.nome].r, casaMs = marcas.filter(m => m.tipo === 'cid' && m.uf === u), so = casaMs.filter(m => m.el.dataset.c === cidade), alvos = so.length ? so : casaMs;
    const ate = k => { const [x, y] = pontos(legs[k][0][1])[0]; if (Math.hypot(x - 732.7, y - 237.8) < 3) return [];
      const [j, r] = legs.slice(0, k).map((tr, j) => [j, perto(tr, x, y)]).sort((a, z) => a[1].d - z[1].d)[0]; return [...ate(j), ...corta(legs[j], r.em)]; };
    const op = legs.map((tr, k) => { const c = alvos.map(m => ({ m, ...perto(tr, m.x, m.y) })), ok = c.filter(x => x.d < 5); return { k, n: ok.length, d: Math.min(...c.map(x => x.d)), fim: (ok.length ? ok : c.sort((a, z) => a.d - z.d).slice(0, 1)).sort((a, z) => z.em - a.em)[0] }; }).sort((a, z) => z.n - a.n || a.d - z.d)[0];
    const tr = [...ate(op.k), ...corta(legs[op.k], Math.max(.6, op.fim.em))]; // .6: quando o destino é São Bento, o caminhão só dá a partida
    return { tr, uf: u, cidade: op.fim.m.el.dataset.c };
  }
  // a travessia de rio vira um trecho à parte, porque a linha é tracejada
  const separa = tr => tr.reduce((o, x, i) => { if (!i || (x[0][0] === 'rio') !== (tr[i - 1][0][0] === 'rio')) o.push([]); o.at(-1).push(x); return o; }, []);
  function preparar(legs) {
    feitos.innerHTML = ''; camada.querySelectorAll('.passou').forEach(x => x.classList.remove('passou'));
    trechos = legs.flatMap(separa).map(tr => {
      const rio = tr[0][0][0] === 'rio'; feitos.insertAdjacentHTML('beforeend', `<path class="feito${rio ? ' rio' : ''}" d="M${tr.map(x => x[1]).join(' ').replaceAll(' ', 'L')}"/>`);
      const p = feitos.lastElementChild, total = p.getTotalLength(); let ac = 0;
      const partes = tr.map(([b, s]) => { const q = pontos(s); for (let i = 1; i < q.length; i++) ac += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); return [ac, b]; });
      if (!rio) { p.style.strokeDasharray = `${total} ${total}`; p.style.strokeDashoffset = parado ? 0 : total; }
      return { p, total, partes, cids: paradas(tr) };
    });
  }
  // O caminhão percorre um trecho de cada vez, pinta a estrada e acende as cidades. O mapa vai junto com ele.
  // Com destino, vai só até lá e para; sem destino, faz a rota toda e recomeça.
  function andar(legs, destino) {
    cancelAnimationFrame(quadro); preparar(legs);
    const cam = caminhao, meus = trechos, minimo = destino ? trechos.reduce((a, x) => a + x.total, 0) / 15000 : 0; // destino longe: chega em até 15 s
    let i = 0, feito = 0, antes = 0, dir = null, giro = 0, para = 0, fim = false; vista = destino ? 1300 : 1800;
    const corpo = cam.el.querySelector('.corpo'), placa = cam.el.querySelector('.cam-br'), txtPlaca = placa.querySelector('text');
    const mostra = (dt = 0) => {
      const { p, total, partes, cids } = trechos[i], q = p.getPointAtLength(feito), t = p.getPointAtLength(Math.max(0, feito - 1.5)), w = p.getPointAtLength(Math.min(total, feito + 2.5));
      if (Math.hypot(w.x - t.x, w.y - t.y) > .1) { const alvo = Math.atan2(w.y - t.y, w.x - t.x); dir = dir === null || !feito ? alvo : dir + Math.atan2(Math.sin(alvo - dir), Math.cos(alvo - dir)) * (1 - Math.exp(-dt / 170)); }
      giro -= dt * .012; corpo.innerHTML = caminhao3d(dir || 0, giro, dt ? Math.abs(Math.sin(giro * .9)) * .9 : 0);
      cam.x = q.x; cam.y = q.y; cam.el.setAttribute('transform', `translate(${q.x} ${q.y}) scale(${escala()})`);
      if (!parado && p.style.strokeDasharray) p.style.strokeDashoffset = total - feito;
      cids.forEach(c => { if (feito >= c.em && feito > 0) c.m.el.classList.add('passou'); });
      const b = (partes.find(x => feito <= x[0] + .01) || partes.at(-1))[1][0], prox = cids.find(c => c.em > feito + .5);
      const nome = b === 'rio' ? 'Travessia de rio' : b ? `BR-${b}` : 'Rodovia estadual', txt = `<b>${nome}</b><small>${destino ? `Indo para ${esc(UFS[destino.uf])}` : prox ? `Próxima: ${esc(prox.m.el.dataset.c)}` : 'Chegando ao destino'}</small>`;
      if (cam.txt !== txt) { cam.txt = agora.innerHTML = txt; placa.style.display = b && b !== 'rio' ? '' : 'none'; txtPlaca.textContent = nome; }
    };
    const passo = t => {
      quadro = requestAnimationFrame(passo);
      const dt = Math.min(60, t - (antes || t)); antes = t;
      if (document.hidden) return;
      if (vista > 0) vista -= dt; else if (segue) camera(cam, dt);
      if (!anda || fim || vista > 0) return;
      if (para > 0) { para -= dt; return; }
      feito += dt * Math.max(minimo, vb[2] / 11000); // atravessa a parte visível do mapa em 11 s, de perto ou de longe
      if (feito < trechos[i].total) return mostra(dt);
      feito = trechos[i].total; mostra(); para = destino ? 250 : 900; i++;
      if (destino && i === trechos.length) { i--; fim = true; cam.txt = ''; agora.innerHTML = `<b>Chegou: ${esc(destino.cidade)}</b><small>${esc(UFS[destino.uf])}</small>`; return; }
      feito = 0; if (i < trechos.length) return;
      i = 0; if (segue) { irPara(casa, false, true); vista = 3500; } // terminou: mostra a rota toda e recomeça
      setTimeout(() => { if (trechos !== meus || !cam.el.isConnected || !anda) return; trechos.forEach(x => { if (x.p.style.strokeDasharray) x.p.style.strokeDashoffset = x.total; }); camada.querySelectorAll('.passou').forEach(x => x.classList.remove('passou')); }, 3000);
    };
    cam.txt = ''; mostra(); quadro = requestAnimationFrame(passo); botaoPausa(); seguir(!parado);
  }
  function camera(cam, dt) {
    const b = svg.getBoundingClientRect(), w = Math.max(90, Math.min(190, casa[2] * .42)) * Math.min(1, b.width / 560 + .25), h = w * b.height / b.width, f = 1 - Math.exp(-dt / 420);
    const nw = vb[2] + (w - vb[2]) * f, nh = vb[3] + (h - vb[3]) * f, cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2;
    const muda = Math.abs(nw - w) > w * .004;
    vb = [cx + (cam.x - cx) * f - nw / 2, cy + (cam.y - cy) * f - nh / 2, nw, nh];
    if (muda) { pintarZoom(); pronto = false; } else { svg.setAttribute('viewBox', vb.map(v => v.toFixed(2)).join(' ')); if (!pronto) { pintarZoom(); rotular(); pronto = true; } }
  }
  function seguir(v) { segue = v; pronto = false; marcas.forEach(m => { m.larg = 0; }); svg.classList.toggle('segue', v); $('seguir').hidden = v || !atual; if (v) svg.classList.remove('solto'); }
  $('seguir').onclick = () => { vista = 0; cancelAnimationFrame(zoomId); if (!anda) { anda = true; botaoPausa(); } seguir(true); };
  const botaoPausa = () => { pausa.setAttribute('aria-label', anda ? 'Parar o caminhão' : 'Andar com o caminhão'); pausa.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${anda ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'}"/></svg>`; };
  pausa.onclick = () => { anda = !anda; botaoPausa(); };

  // ---- escolhas ----
  const marca = (attr, v) => det.querySelectorAll(`[${attr}]`).forEach(b => b.setAttribute('aria-pressed', b.getAttribute(attr) === v));
  function verBR(b) {
    camada.querySelectorAll('.br-on').forEach(x => x.remove()); marca('data-br', b); if (!b) return irPara(casa);
    marca('data-uf', ''); svg.querySelectorAll('.foco').forEach(p => p.classList.remove('foco'));
    const partes = ROTAS[atual.nome].r.flatMap(tr => tr.filter(x => x[0].includes(b)).map(x => x[1]));
    partes.forEach(s => trechos[0].p.insertAdjacentHTML('beforebegin', `<path class="br-on" d="M${s.replaceAll(' ', 'L')}"/>`));
    irPara(caixa(partes.flatMap(pontos), 1.35));
  }
  const verMapa = () => { const m = svg.parentNode.getBoundingClientRect(); if (m.top < 0 || m.top > innerHeight * .5) svg.parentNode.scrollIntoView({ behavior: parado ? 'auto' : 'smooth' }); };
  // o caminhão vai até o estado escolhido; tocar de novo volta para a rota toda
  function verUF(u, cidade) {
    camada.querySelectorAll('.br-on').forEach(x => x.remove()); marca('data-br', ''); marca('data-uf', u || '');
    svg.querySelectorAll('.foco').forEach(p => p.classList.remove('foco')); camada.querySelectorAll('.cid.on').forEach(p => p.classList.remove('on'));
    const v = u && !parado && viagem(u, cidade);
    if (!u) { if (!parado) andar(ROTAS[atual.nome].r); return irPara(casa, false, !parado); }
    const p = svg.querySelector(`[data-u="${u}"]`), b = p.getBBox(), l = ROTAS[atual.nome].c[u] || [];
    p.classList.add('foco'); if (cidade) [...camada.querySelectorAll('.cid')].find(c => c.dataset.c === cidade)?.classList.add('on');
    if (v) { anda = true; andar([v.tr], v); return irPara(caixa(v.tr.flatMap(x => pontos(x[1])).concat([[b.x, b.y], [b.x + b.width, b.y + b.height]])), false, true); }
    irPara(estadoTodo(atual, u) || l.length < 3 ? caixa([[b.x, b.y], [b.x + b.width, b.y + b.height]], 1.08) : caixa(l.map(c => [c[1], c[2]]), 1.4));
  }
  function abrir(id, uf, cidade) {
    atual = TRANSPORTADORAS.find(t => apelido(t) === id) || null; sel.value = atual ? id : '';
    const lugar = cidade && uf ? `${cidade} (${uf})` : UFS[uf] || '';
    det.innerHTML = atual ? detalhes(atual, lugar) : lista(); casa = BRASIL; desenhar(atual);
    document.title = `${atual ? `${atual.nome}: rota pelas BRs` : 'Transportadoras e rotas pelas BRs'} | Enxuga+`;
    if (atual && uf && ROTAS[atual.nome].c[uf]) verUF(uf, cidade); else irPara(casa, false, !!atual && !parado);
  }
  const escolher = id => {
    history.pushState(null, '', id ? `?t=${id}` : location.pathname); abrir(id); if (id) verMapa();
  };
  const doEndereco = () => { const q = new URLSearchParams(location.search); abrir(q.get('t'), UFS[q.get('uf')] ? q.get('uf') : '', q.get('cidade') || ''); };
  sel.addEventListener('change', () => escolher(sel.value));
  addEventListener('popstate', doEndereco);
  det.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const on = b.getAttribute('aria-pressed') === 'true';
    if (b.dataset.t) escolher(b.dataset.t); else if (b.dataset.br) verBR(on ? '' : b.dataset.br); else if (b.dataset.uf) { verUF(on ? '' : b.dataset.uf); verMapa(); }
  });
  // botões e arrastar; tocar em um estado aproxima e mostra as cidades dele
  const zoom = z => { const w = Math.min(840, Math.max(40, vb[2] / z)), h = w * vb[3] / vb[2]; irPara([vb[0] + (vb[2] - w) / 2, vb[1] + (vb[3] - h) / 2, w, h], z > 1 || w < casa[2]); };
  document.querySelectorAll('[data-z]').forEach(b => { b.onclick = () => zoom(+b.dataset.z); });
  $('tudo').onclick = () => irPara(casa);
  let pega = null, moveu = false;
  svg.addEventListener('pointerdown', e => { moveu = false; if (e.pointerType === 'mouse' || svg.classList.contains('solto')) pega = [e.clientX, e.clientY, ...vb]; });
  addEventListener('pointermove', e => {
    if (!pega) return; const dx = e.clientX - pega[0], dy = e.clientY - pega[1]; if (!moveu && Math.hypot(dx, dy) < 5) return;
    moveu = true; cancelAnimationFrame(zoomId); if (segue) seguir(false); svg.classList.add('arrasta'); const k = escala(); vb[0] = pega[2] - dx * k; vb[1] = pega[3] - dy * k; pintarZoom();
  });
  const solta = () => { if (pega && moveu) rotular(); pega = null; svg.classList.remove('arrasta'); };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  svg.addEventListener('click', e => {
    if (moveu || !atual) return; const c = e.target.closest('.cid'), u = e.target.dataset.u;
    if (c) { const era = c.classList.contains('on'); camada.querySelectorAll('.cid.on').forEach(x => x.classList.remove('on')); if (!era) { c.classList.add('on'); camada.append(c); } rotular(); }
    else if (u && ROTAS[atual.nome].c[u]) verUF(e.target.classList.contains('foco') ? '' : u);
  });
  new ResizeObserver(() => { pintarZoom(); rotular(); }).observe(svg);
  document.fonts?.ready.then(() => { marcas.forEach(m => { m.larg = 0; }); rotular(); });
  console.assert(TRANSPORTADORAS.every(t => ROTAS[t.nome]), 'transportadora sem rota: rodar ferramentas/rotas.py');
  // conferência no console: todo estado de toda transportadora tem de ter caminho
  window.testarViagens = () => TRANSPORTADORAS.flatMap(t => { atual = t; desenhar(t); return estados(t).map(u => { const v = viagem(u), a = v.tr.at(-1)[1].split(' ').at(-1).split(',').map(Number), m = marcas.find(m => m.uf === u && m.el.dataset.c === v.cidade); return [t.nome, u, `${v.cidade} ${Math.hypot(m.x - a[0], m.y - a[1]).toFixed(1)}`, v.tr.length]; }); });
  doEndereco();
  if (atual) svg.parentNode.scrollIntoView(); // quem vem da setinha das Entregas já cai no mapa
}
