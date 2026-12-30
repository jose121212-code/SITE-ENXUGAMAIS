{
  const WHATSAPP = CONTATOS[0].numero;
  const wa = msg => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const main = document.getElementById('main');
  const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  const ICONES = {
    um: '<path d="M4 7l8-4 8 4v10l-8 4-8-4z"/><path d="M4 7l8 4 8-4M12 11v10"/>',
    todos: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    pdf: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  };
  const icone = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[k]}</svg>`;
  // Fotos de ambiente do site: as do próprio modelo quando existem, senão as da linha
  const EM_USO = { 'manta-uga': 'mantas-uga', 'manta-oslo': 'mantas-oslo', 'manta-tijolinho': 'mantas-tijolinho', 'manta-croche': 'mantas-croche', mantas: 'mantas-uga', redes: 'redes', panos: 'panos-prato', toalhas: 'toalhas' };
  const capa = m => `fotos/produtos/${m.cores[0].k}.jpg?v=4`;
  const resumo = m => m.ficha.peso ? `Peso ${m.ficha.peso}` : m.ficha.gramatura ? `Gramatura ${m.ficha.gramatura}` : m.n > 1 ? `${m.n} ${m.cat === 'panos' ? 'opções' : 'cores'}` : 'Atacado para lojistas';
  const artigo = m => /^(Pano|Kit)/.test(m.nome) ? 'o' : 'a';

  // Endereço: produto.html?m=manta-uga (menu da plaquinha), &ver=1 (detalhes), ?todos=1 (todos os produtos)
  const ir = params => { history.pushState(null, '', `?${new URLSearchParams(params)}`); mostrar(); scrollTo(0, 0); };
  addEventListener('popstate', mostrar);

  function mostrar() {
    const q = new URLSearchParams(location.search), m = MODELOS.find(x => x.slug === q.get('m'));
    main.classList.toggle('largo', q.has('todos'));
    if (q.has('todos')) todos();
    else if (m && q.has('ver')) detalhe(m);
    else if (m) menu(m);
    else todos();
    document.documentElement.dataset.produto = m ? m.nome : ''; // lido pelo medicao.js
    if (m) document.dispatchEvent(new CustomEvent('produto', { detail: m.nome }));
  }

  function menu(m) {
    document.title = `${m.nome} | Enxuga+`;
    const img = el('img', 'op-capa'); img.src = capa(m); img.alt = m.nome;
    const h1 = el('h1', '', m.nome), sub = el('p', 'pg-sub', resumo(m));
    const op = (ic, titulo, texto, acao) => {
      const b = el(typeof acao === 'string' ? 'a' : 'button', 'op');
      b.innerHTML = icone(ic);
      const t = el('div'); t.append(el('strong', '', titulo), el('span', '', texto)); b.append(t);
      if (typeof acao === 'string') { b.href = acao; b.download = 'Catalogo-Enxuga.pdf'; } else { b.type = 'button'; b.addEventListener('click', acao); }
      return b;
    };
    main.replaceChildren(img, h1, sub,
      op('um', `Ver características d${artigo(m)} ${m.nome}`, 'Fotos, cores, ficha técnica e avaliações', () => ir({ m: m.slug, ver: 1 })),
      op('todos', 'Ver características de todos os produtos', 'Mantas, redes, panos de prato e toalhas', () => ir({ todos: 1 })),
      op('pdf', 'Baixar catálogo digital', 'PDF com todos os modelos e cores', innerWidth < 900 ? 'catalogo-celular.pdf' : 'catalogo.pdf'));
  }

  function detalhe(m) {
    document.title = `${m.nome} | Enxuga+`;
    const voltar = el('button', 'voltar', '← Voltar'); voltar.type = 'button';
    voltar.addEventListener('click', () => history.length > 1 ? history.back() : ir({ m: m.slug }));
    const fotos = el('div', 'fotos');
    // Redes: todas as fotos, cor por cor; as outras linhas têm uma por cor
    for (const [p, src] of m.cores.flatMap(p => m.cat === 'redes' ? Array.from({ length: p.g }, (_, n) => [p, `fotos/catalogo/${p.i}-${n}.webp`]) : [[p, `fotos/produtos/${p.k}.jpg?v=4`]])) {
      const f = el('figure'), img = el('img');
      img.src = src; img.alt = p.n; img.loading = 'lazy';
      f.append(img); if (p.cor) f.append(el('figcaption', '', p.cor));
      fotos.append(f);
    }
    const uso = el('div', 'fotos'), pre = EM_USO[m.slug] || EM_USO[m.cat];
    for (const s of ['', '-1', '-2']) {
      const f = el('figure'), img = el('img');
      img.src = `fotos/${pre}${s}.webp`; img.alt = `${m.nome} em uso`; img.loading = 'lazy';
      f.append(img); uso.append(f);
    }
    const ficha = el('table', 'ficha');
    for (const [k, v] of [['Peso', m.ficha.peso], ['Gramatura', m.ficha.gramatura], ['Medidas', m.ficha.medidas], ['Composição', m.ficha.composicao], ['Peças por fardo', m.ficha.fardo], [m.cat === 'panos' ? 'Opções' : 'Cores', String(m.n || m.cores.length)]].filter(([, v]) => v)) {
      const tr = el('tr'); tr.append(el('th', '', k), el('td', '', v)); ficha.append(tr);
    }
    const nota = el('p', 'nota', m.fardo ? FARDO : 'Venda no atacado, com pedido mínimo de R$ 1.000.');
    const video = el('div', 'vazio', 'Vídeos deste produto em breve.');
    const aval = el('div', 'vazio');
    aval.innerHTML = 'Ainda não há avaliações publicadas. Já compra da gente? <a target="_blank" rel="noopener">Mande sua avaliação pelo WhatsApp</a>.';
    aval.querySelector('a').href = wa(`Olá! Quero deixar minha avaliação sobre ${artigo(m)} ${m.nome}: `);
    const pedir = el('a', 'btn btn-solid pedir', 'Pedir pelo WhatsApp');
    pedir.href = wa(`Olá! Vi ${artigo(m)} ${m.nome} pela plaquinha e quero fazer um pedido.`); pedir.target = '_blank'; pedir.rel = 'noopener';
    main.replaceChildren(voltar, el('h1', '', m.nome), el('p', 'pg-sub', resumo(m)),
      fotos, Pedido.formulario(m), el('h2', '', 'Características técnicas'), ficha, nota,
      el('h2', '', 'Em uso'), uso,
      cadastro(m),
      el('h2', '', 'Vídeos'), video,
      el('h2', '', 'Avaliações de clientes'), aval, pedir);
  }

  function todos() {
    document.title = 'Todos os produtos | Enxuga+';
    const voltar = el('button', 'voltar', '← Voltar'); voltar.type = 'button';
    voltar.addEventListener('click', () => history.length > 1 ? history.back() : location.assign('index.html'));
    const partes = [voltar, el('h1', '', 'Todos os produtos'), el('p', 'pg-sub', 'Toque em um produto para ver fotos e características.')];
    for (const [id, [rotulo]] of Object.entries(CATEGORIAS)) {
      partes.push(el('p', 'todos-cat', rotulo));
      const grade = el('div', 'todos');
      for (const m of MODELOS.filter(x => x.cat === id)) {
        const a = el('a'), img = el('img');
        a.href = `?m=${m.slug}&ver=1`;
        a.addEventListener('click', e => { e.preventDefault(); ir({ m: m.slug, ver: 1 }); });
        img.src = capa(m); img.alt = ''; img.loading = 'lazy';
        a.append(img, el('strong', '', m.nome), el('span', '', resumo(m)));
        grade.append(a);
      }
      partes.push(grade);
    }
    partes.push(cadastro(null));
    main.replaceChildren(...partes);
  }

  function cadastro(m) {
    const f = document.getElementById('tCadastro').content.firstElementChild.cloneNode(true);
    const ops = m ? [m.nome, `Todas as ${CATEGORIAS[m.cat][0].toLowerCase()}`, 'Todos os produtos'] : [...Object.values(CATEGORIAS).map(c => c[0]), 'Todos os produtos'];
    const chips = f.querySelector('#chips');
    ops.forEach((o, i) => {
      const l = el('label'), inp = el('input'); inp.type = 'checkbox'; inp.name = 'interesse'; inp.value = o; inp.checked = i === 0;
      l.append(inp, el('span', '', o)); chips.append(l);
    });
    const uf = f.querySelector('select');
    for (const u of UFS) uf.append(new Option(u, u));
    const msg = f.querySelector('#cadMsg');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const d = new FormData(f), interesse = d.getAll('interesse');
      if (!interesse.length) { msg.hidden = false; msg.textContent = 'Escolha pelo menos uma opção em "Quero saber de".'; return; }
      const dados = { nome: d.get('nome').trim(), cidade: d.get('cidade').trim(), uf: d.get('uf'), whatsapp: d.get('whatsapp').trim(), interesse: interesse.join(', '), origem: m ? m.slug : 'todos-os-produtos' };
      const botao = f.querySelector('button'); botao.disabled = true;
      msg.hidden = false; msg.textContent = 'Enviando...';
      if (!CADASTRO_URL) {
        // Sem planilha ligada: o cadastro vai como mensagem para o WhatsApp da Enxuga+
        open(wa(`Olá! Quero receber novidades de: ${dados.interesse}. Sou ${dados.nome}, de ${dados.cidade}/${dados.uf}. WhatsApp: ${dados.whatsapp}.`), '_blank', 'noopener');
        msg.textContent = 'Pronto! Termine o envio no WhatsApp que abriu.'; botao.disabled = false; return;
      }
      try {
        // no-cors: o Google Apps Script não devolve cabeçalho CORS; a resposta fica opaca, mas a linha é gravada
        await fetch(CADASTRO_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(dados) });
        f.replaceChildren(el('h2', '', `Obrigado, ${dados.nome.split(' ')[0]}!`), el('p', '', 'Cadastro feito. Você vai receber as novidades no seu WhatsApp.'));
      } catch {
        msg.textContent = 'Não deu para enviar agora. Confira sua internet e tente de novo.'; botao.disabled = false;
      }
    });
    return f;
  }

  mostrar();
}
