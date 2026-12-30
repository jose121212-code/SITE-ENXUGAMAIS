// Carrinho ("Meu pedido"): o lojista junta produtos e quantidades e manda a lista pronta pelo WhatsApp.
// A lista fica guardada só no aparelho dele (localStorage).
// Janelas: o "voltar" do celular fecha a janela aberta em vez de sair da página.
// Cada janela aberta põe uma entrada no histórico; fechar por outro caminho tira essa entrada.
const abrirJanela = (() => {
  const abertas = [];
  let voltando = 0, porLink = false;
  document.addEventListener('click', e => { porLink = !!e.target.closest?.('dialog a[href]:not([target])'); }, true);
  addEventListener('popstate', e => {
    if (voltando) voltando--;
    else if (abertas.length) abertas.pop().close();
    else if (e.state?.janela) history.back(); // entrada que sobrou de uma janela já fechada
    else return;
    e.stopImmediatePropagation(); // a página não mudou
  }, true);
  return d => {
    if (d.open) return;
    d.showModal(); abertas.push(d);
    history.pushState({ janela: true }, '');
    if (d.dataset.janela) return;
    d.dataset.janela = 1;
    d.addEventListener('close', () => {
      const i = abertas.indexOf(d);
      if (i < 0) return;
      abertas.splice(i, 1);
      if (!porLink && history.state?.janela) { voltando++; history.back(); } // o link já leva para outro lugar
    });
  };
})();

const Pedido = (() => {
  const raiz = document.currentScript.getAttribute('src').replace('js/carrinho.js', '');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const botao = (cls, text, acao) => { const b = el('button', cls, text); b.type = 'button'; if (acao) b.addEventListener('click', acao); return b; };
  const modelo = s => MODELOS.find(m => m.slug === s);
  const SORTIDO = 'Cores sortidas';
  const cores = m => {
    const c = m.cores.map(x => x.cor).filter(x => x && x !== 'Todas as cores');
    return m.fardo ? [SORTIDO, ...c] : c;
  };
  const qtdValida = q => Math.min(9999, Math.max(1, Math.trunc(+q) || 1));

  let pedido = { itens: [], nome: '', loja: '', cep: '', uf: '', cidade: '', frete: '' };
  function ler() {
    try {
      const p = JSON.parse(localStorage.pedido);
      // modelo ou cor que saiu do site some da lista
      const itens = p.itens.filter(i => modelo(i.s) && (!i.c || cores(modelo(i.s)).includes(i.c))).map(i => ({ s: i.s, c: i.c, q: qtdValida(i.q) }));
      pedido = { itens, nome: String(p.nome || ''), loja: String(p.loja || ''), cep: String(p.cep || ''), uf: UFS[p.uf] ? p.uf : '', cidade: String(p.cidade || ''), frete: String(p.frete || '') };
    } catch {}
  }
  const guardar = () => { try { localStorage.pedido = JSON.stringify(pedido); } catch {} };

  function adicionar(m, cor, q) {
    const igual = pedido.itens.find(i => i.s === m.slug && i.c === cor);
    if (igual) igual.q = qtdValida(igual.q + q); else pedido.itens.push({ s: m.slug, c: cor, q });
    mudou();
  }

  // Soma d (+1, -1) na quantidade; usado pelos botões + e − do catálogo
  const quantos = (m, cor) => pedido.itens.find(i => i.s === m.slug && i.c === cor)?.q || 0;
  function somar(m, cor, d) {
    const i = pedido.itens.find(i => i.s === m.slug && i.c === cor);
    if (!i) { if (d > 0) adicionar(m, cor, d); return; }
    if (i.q + d < 1) pedido.itens.splice(pedido.itens.indexOf(i), 1); else i.q = qtdValida(i.q + d);
    mudou();
  }

  // Quem pode levar para a cidade escolhida, e quem vai na mensagem
  const opcoesFrete = () => {
    const o = fretistas(pedido.uf, pedido.cidade), t = !pedido.cidade && TRANSPORTADORAS.find(t => t.nome === pedido.frete);
    return t && !o.includes(t.nome) && (!pedido.uf || passa(t, pedido.uf)) ? [...o, t.nome] : o; // escolhida na página Transportadoras, antes da cidade
  };
  const escolhido = () => { const o = opcoesFrete(); return o.length === 1 ? o[0] : o.includes(pedido.frete) ? pedido.frete : ''; };
  const contato = nome => FRETISTAS[nome] ? `${nome}, WhatsApp ${telefone(FRETISTAS[nome])}` : nome;

  const total = () => pedido.itens.reduce((s, i) => s + i.q, 0);
  function mensagem() {
    const l = ['Olá! Montei este pedido no site da Enxuga+:', ''], nome = pedido.nome.trim(), loja = pedido.loja.trim();
    if (nome) l.push(`Nome: ${nome}`);
    if (loja) l.push(`Loja: ${loja}`);
    if (nome || loja) l.push('');
    pedido.itens.forEach((i, n) => {
      const m = modelo(i.s);
      l.push(`${n + 1}. *${m.nome}*${i.c ? ` (${m.fardo && i.c !== SORTIDO ? 'preferência: ' : ''}${i.c})` : ''} - Quantidade: ${i.q}`);
    });
    l.push('', `Quantidade total: ${total()}`);
    const cidade = pedido.cidade.trim(), quem = escolhido();
    if (pedido.uf || cidade || quem) {
      l.push('');
      if (pedido.uf || cidade) l.push(`Entrega em: ${[cidade, pedido.uf].filter(Boolean).join('/')}${pedido.cep ? `, CEP ${pedido.cep}` : ''}`);
      if (quem) l.push(`Frete com: ${contato(quem)}`, ...(FRETISTAS[quem] ? [] : ['Pode me passar o contato do frete?']));
      else l.push('Pode me indicar quem faz o frete para a minha cidade?');
    }
    l.push('', 'Pode me passar os valores e confirmar o pedido?');
    return l.join('\n');
  }

  // Campo "quantidade + adicionar" que aparece em cada produto
  function formulario(m) {
    const f = el('form', 'ped-form'), lista = cores(m), aviso = el('p', 'ped-aviso');
    let cor;
    if (lista.length) {
      const l = el('label', '', m.cat === 'panos' ? 'Opção' : 'Cor'); cor = el('select');
      lista.forEach(c => cor.append(new Option(c, c)));
      l.append(cor); f.append(l);
    }
    const l = el('label', 'ped-q', 'Quantidade'), q = el('input');
    Object.assign(q, { type: 'number', min: 1, max: 9999, step: 1, value: 1, required: true, inputMode: 'numeric' });
    l.append(q);
    aviso.setAttribute('role', 'status');
    f.append(l, el('button', 'btn btn-solid', 'Adicionar ao pedido'), aviso);
    f.addEventListener('submit', e => {
      e.preventDefault();
      const n = qtdValida(q.value);
      adicionar(m, cor ? cor.value : '', n);
      aviso.replaceChildren(`Adicionado ao pedido (quantidade: ${n}). `, botao('ped-link', 'Ver meu pedido', abrir));
      q.value = 1;
    });
    // a galeria avisa quando o lojista toca numa cor
    f.escolher = c => { if (cor) cor.value = lista.includes(c) ? c : lista[0]; };
    return f;
  }

  // Janela "Meu pedido"
  const dlg = el('dialog', 'ped'); dlg.setAttribute('aria-labelledby', 'pedTitulo');
  dlg.innerHTML = `<div class="ped-topo"><h2 id="pedTitulo">Meu pedido</h2><button type="button" class="lb-close" aria-label="Fechar">×</button></div>
<div class="ped-tirado" role="status"></div>
<div class="ped-corpo">
  <div class="ped-vazio"><p>Seu pedido está vazio. Escolha um produto, informe a quantidade e toque em "Adicionar ao pedido".</p><a class="btn btn-solid" href="${raiz}index.html#produtos">Ver produtos</a></div>
  <div class="ped-cheio">
    <table><thead><tr><th scope="col">Produto</th><th scope="col">Quantidade</th><th scope="col"><span class="ped-oculto">Remover</span></th></tr></thead><tbody></tbody><tfoot><tr><th scope="row">Total</th><td colspan="2"></td></tr></tfoot></table>
    <div class="ped-frete ped-quem">
      <label>Seu nome<input name="nome" autocomplete="name" maxlength="80" required></label>
      <label>Nome da loja (opcional)<input name="loja" autocomplete="organization" maxlength="80"></label>
    </div>
    <fieldset><legend>Frete para a sua cidade <small>(opcional)</small></legend>
      <div class="ped-frete">
        <label class="todo">CEP<input name="cep" inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="00000-000"></label>
        <p class="todo ped-cep" role="status"></p>
        <button type="button" class="todo ped-link ped-semcep">Não sei o CEP</button>
        <label>Estado<select name="uf"><option value="">Escolher depois</option></select></label>
        <label>Cidade<select name="cidade"></select></label>
        <label class="todo" hidden>Quem leva o pedido<select name="frete"></select></label>
      </div>
      <p class="ped-contato" role="status"></p>
    </fieldset>
    <a class="btn btn-solid ped-enviar" target="_blank" rel="noopener">Enviar pedido pelo WhatsApp</a>
    <p class="ped-nota">Pedido mínimo de R$ 1.000. O site não cobra nada: preço, pagamento e frete são combinados com a fábrica no WhatsApp.</p>
    <button type="button" class="ped-link ped-limpar">Esvaziar pedido</button>
  </div>
</div>`;
  const $ = s => dlg.querySelector(s);
  const tirado = $('.ped-tirado'), nome = $('[name=nome]'), loja = $('[name=loja]'), cep = $('[name=cep]'), avisoCep = $('.ped-cep'), uf = $('[name=uf]'), cidade = $('[name=cidade]'), frete = $('[name=frete]');
  Object.keys(UFS).sort((a, b) => UFS[a].localeCompare(UFS[b], 'pt')).forEach(u => uf.append(new Option(UFS[u], u)));

  const abre = botao('ped-abre', '', abrir);
  abre.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.5l2.2 11h10l2-8H6.3"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="16.5" cy="19.5" r="1.4"/></svg><b></b>';

  function linha(i) {
    const m = modelo(i.s), tr = el('tr'), nome = el('td'), img = el('img'), texto = el('div'), qtd = el('td'), fora = el('td'), n = el('input');
    const foto = m.cores.find(c => c.cor === i.c) || m.cores[0];
    img.src = `${raiz}fotos/produtos/${foto.k}.jpg?v=4`; img.alt = ''; img.width = img.height = 56;
    texto.append(el('strong', '', m.nome)); if (i.c) texto.append(el('span', '', i.c));
    const caixa = el('div', 'ped-item'); caixa.append(img, texto); nome.append(caixa);
    const quem = [m.nome, i.c].filter(Boolean).join(' ');
    const muda = q => { i.q = qtdValida(q); n.value = i.q; mudou(false); };
    Object.assign(n, { type: 'number', min: 1, max: 9999, value: i.q, inputMode: 'numeric' }); n.setAttribute('aria-label', `Quantidade de ${quem}`);
    n.addEventListener('change', () => muda(n.value));
    const menos = botao('', '−', () => muda(i.q - 1)), mais = botao('', '+', () => muda(i.q + 1));
    menos.setAttribute('aria-label', `Diminuir ${quem}`); mais.setAttribute('aria-label', `Aumentar ${quem}`);
    const passo = el('div', 'ped-passo'); passo.append(menos, n, mais); qtd.append(passo);
    const x = botao('ped-x', '×', () => {
      const onde = pedido.itens.indexOf(i), volta = botao('ped-link', 'Desfazer', () => { pedido.itens.splice(onde, 0, i); tirado.replaceChildren(); mudou(); $('.lb-close').focus(); });
      pedido.itens.splice(onde, 1); mudou();
      tirado.replaceChildren(el('span', '', `Produto removido: ${quem}.`), volta); volta.focus();
    });
    x.setAttribute('aria-label', `Remover ${quem}`); fora.append(x);
    tr.append(nome, qtd, fora); return tr;
  }
  // Cidades de cada estado (lista do IBGE, guardada no site): começa a baixar logo depois da página, para já estar pronta no pedido
  let cidades;
  const listaCidades = () => cidades ||= fetch(`${raiz}js/cidades.json`, { signal: AbortSignal.timeout(10000) }).then(r => { if (!r.ok) throw r.status; return r.json(); }).catch(() => { cidades = null; return {}; });
  async function mostrarCidades() {
    const u = pedido.uf;
    if (u && cidade.dataset.uf === u && [...cidade.options].some(o => o.value === pedido.cidade)) { cidade.value = pedido.cidade; return; } // já está na tela
    cidade.dataset.uf = '';
    cidade.disabled = !u;
    cidade.replaceChildren(new Option(u ? 'Carregando…' : 'Escolha o estado', ''));
    if (!u) return;
    const lista = [...((await listaCidades())[u] || [])];
    if (u !== pedido.uf) return; // o estado mudou enquanto a lista carregava
    const igual = lista.find(c => semAcento(c) === semAcento(pedido.cidade));
    if (igual) pedido.cidade = igual; else if (pedido.cidade) lista.unshift(pedido.cidade);
    cidade.replaceChildren(new Option(lista.length ? 'Escolher cidade' : 'Sem internet: escreva a cidade no WhatsApp', ''), ...lista.map(c => new Option(c, c)));
    cidade.dataset.uf = igual || lista.length > 1 ? u : '';
    cidade.value = pedido.cidade;
  }
  // ViaCEP: o CEP preenche o estado e a cidade
  async function buscarCep() {
    const n = cep.value.replace(/\D/g, '').slice(0, 8);
    cep.value = n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n;
    pedido.cep = ''; avisoCep.textContent = ''; mudou(false);
    if (n.length < 8) return;
    avisoCep.textContent = 'Buscando o CEP…';
    let d, texto;
    try { d = await (await fetch(`https://viacep.com.br/ws/${n}/json/`, { signal: AbortSignal.timeout(8000) })).json(); }
    catch { texto = 'Não deu para buscar o CEP agora. Escolha o estado e a cidade abaixo.'; }
    if (cep.value.replace('-', '') !== n) return; // digitou outro CEP enquanto buscava
    if (d && (d.erro || !UFS[d.uf])) texto = 'CEP não encontrado. Confira o número ou escolha o estado e a cidade abaixo.';
    avisoCep.textContent = texto || `${d.localidade}/${d.uf}`;
    if (texto) return semCepAberto(true);
    Object.assign(pedido, { cep: cep.value, uf: d.uf, cidade: d.localidade });
    uf.value = d.uf; mostrarCidades(); mostrarFrete(); mudou(false);
  }
  const semCep = () => { pedido.cep = cep.value = avisoCep.textContent = ''; }; // endereço trocado à mão: o CEP não vale mais
  function mostrarFrete() {
    const o = opcoesFrete(), quem = escolhido();
    frete.parentNode.hidden = !o.length;
    frete.replaceChildren(...(o.length > 1 ? [new Option('Quero indicação da fábrica', '')] : []), ...o.map(n => new Option(n, n)));
    frete.value = quem;
    const p = $('.ped-contato'); p.hidden = !quem;
    p.textContent = !quem ? '' : FRETISTAS[quem] ? `O número vai junto na mensagem: ${contato(quem)}.` : `${quem} vai na mensagem, e a fábrica passa o contato no WhatsApp.`;
  }
  const link = () => `https://wa.me/${CONTATOS[0].numero}?text=${encodeURIComponent(mensagem())}`;
  const semCepAberto = v => dlg.classList.toggle('manual', v); // estado e cidade só aparecem para quem não sabe o CEP
  function resumo() {
    abre.lastChild.textContent = pedido.itens.length || '';
    abre.setAttribute('aria-label', `Meu pedido: ${pedido.itens.length ? `quantidade ${total()}` : 'vazio'}`);
    $('.ped-vazio').hidden = pedido.itens.length > 0; $('.ped-cheio').hidden = !pedido.itens.length;
    $('tfoot td').textContent = total();
    $('.ped-enviar').href = link();
    document.dispatchEvent(new Event('pedido')); // o catálogo acompanha
  }
  function desenhar() {
    $('tbody').replaceChildren(...pedido.itens.map(linha));
    nome.value = pedido.nome; loja.value = pedido.loja; cep.value = pedido.cep; avisoCep.textContent = ''; uf.value = pedido.uf;
    mostrarCidades(); mostrarFrete(); resumo();
  }
  function mudou(tudo = true) { guardar(); if (tudo) desenhar(); else resumo(); }
  function abrir() { semCepAberto(!!pedido.uf); tirado.replaceChildren(); desenhar(); abrirJanela(dlg); }

  uf.addEventListener('change', () => { semCep(); pedido.uf = uf.value; pedido.cidade = ''; mostrarCidades(); mostrarFrete(); mudou(false); });
  for (const c of [nome, loja]) c.addEventListener('input', () => { pedido[c.name] = c.value; mudou(false); });
  // o pedido só segue com o nome, também pelos botões do catálogo
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="wa.me/"]');
    if (!a || !pedido.itens.length || pedido.nome.trim() || a.href !== new URL(link()).href) return;
    e.preventDefault(); e.stopPropagation();
    abrir(); nome.value = ''; nome.focus(); nome.reportValidity();
  }, true);
  cep.addEventListener('input', buscarCep);
  cidade.addEventListener('change', () => { semCep(); pedido.cidade = cidade.value; mostrarFrete(); mudou(false); });
  frete.addEventListener('change', () => { pedido.frete = frete.value; mostrarFrete(); mudou(false); });
  $('.lb-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('.ped-vazio a').addEventListener('click', () => { document.getElementById('lb')?.close(); dlg.close(); });
  $('.ped-limpar').addEventListener('click', () => abrirJanela(certeza));
  $('.ped-semcep').addEventListener('click', () => { semCepAberto(true); uf.focus(); });
  // aviso no centro da tela
  const certeza = el('dialog', 'ped-certeza'); certeza.setAttribute('aria-labelledby', 'pedCerteza');
  certeza.innerHTML = '<h2 id="pedCerteza">Tirar todos os produtos do pedido?</h2><p>A lista e as quantidades serão apagadas.</p><form method="dialog"><button class="btn btn-line" autofocus>Manter pedido</button><button type="button" class="btn btn-solid">Esvaziar</button></form>';
  certeza.addEventListener('click', e => { if (e.target === certeza) certeza.close(); });
  certeza.querySelector('.btn-solid').addEventListener('click', () => { pedido.itens = []; tirado.replaceChildren(); mudou(); certeza.close(); });
  // pedido aberto em duas abas: a outra acompanha
  addEventListener('storage', e => { if (e.key === 'pedido') { ler(); tirado.replaceChildren(); desenhar(); } });

  // Segurar o + ou o − (catálogo e pedido): o número corre, cada vez mais rápido. Segurando o −, para em 1.
  let correndo, correu = false;
  const parar = () => { clearTimeout(correndo); setTimeout(() => { correu = false; }, 300); };
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.mais button, .ped-passo button');
    if (!b || e.button) return;
    clearTimeout(correndo); correu = false;
    const n = b.parentNode.querySelector('output, input'), menos = b === b.parentNode.firstElementChild;
    const passo = vez => {
      if (!b.isConnected || (menos ? +n.value <= 1 : +n.value >= 9999)) return;
      b.click(); correndo = setTimeout(passo, Math.max(35, 130 - vez * 6), vez + 1);
    };
    correndo = setTimeout(() => { correu = true; passo(0); }, 400);
  });
  for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, parar);
  addEventListener('blur', parar);
  // o clique de soltar o botão não conta de novo
  document.addEventListener('click', e => { if (correu && e.isTrusted && e.target.closest('.mais, .ped-passo')) { e.stopPropagation(); correu = false; } }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest('.mais button, .ped-passo button')) e.preventDefault(); });

  // teclado: o primeiro Tab da página oferece pular o menu (sem mudar o #, que a página inicial usa para trocar de tela)
  const pular = botao('pular btn btn-solid', 'Pular para o conteúdo', () => { const m = document.querySelector('main'); m.tabIndex = -1; m.focus(); });
  document.body.prepend(pular);
  // menu do celular: a tecla Enter também abre
  document.getElementById('menu')?.addEventListener('keydown', e => { if (e.key === 'Enter') e.target.click(); });

  ler();
  document.body.append(dlg, certeza);
  addEventListener('load', () => setTimeout(listaCidades, 1500));
  document.querySelector('.header .wrap, .pg-top').append(abre);
  document.querySelectorAll('[data-pedido]').forEach(d => d.replaceWith(formulario(modelo(d.dataset.pedido))));
  resumo();
  // a página Transportadoras manda para cá o frete e o lugar escolhidos
  const entrega = (uf, cidade, frete) => { Object.assign(pedido, uf ? { cep: '', uf, cidade, frete } : { frete }); mudou(); };
  return { entrega, formulario, abrir, mensagem, link, somar, quantos, total, SORTIDO, itens: () => pedido.itens.map(i => ({ q: i.q, cor: i.c, nome: modelo(i.s).nome })) };
})();
