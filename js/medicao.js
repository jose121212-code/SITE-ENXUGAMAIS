// Medição de visitas e contatos: Tag do Google (Analytics 4) e Meta (pixel + API de conversões).
// É só preencher os códigos abaixo. Vazio = desligado (e o aviso de cookies nem aparece).
{
  const GOOGLE = ['G-B24H8X0TJJ']; // códigos da Tag do Google, ex.: ['G-XXXXXXXXXX'] ou, com o Google Ads, ['G-XXXXXXXXXX', 'AW-XXXXXXXXX']
  const META_PIXEL = '1039756995220348';  // número do pixel, ex.: '123456789012345'. A API de conversões é ligada no próprio Gerenciador de Eventos (sem token).

  const noAr = location.hostname === 'enxugamais.com';
  const raiz = document.currentScript.getAttribute('src').replace('js/medicao.js', '');
  let ligado = false;

  const guardado = v => { try { if (v === undefined) return localStorage.medicao; localStorage.medicao = v; } catch {} };
  const script = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };

  // Um acontecimento vai para o Google e para a Meta
  function enviar(google, meta, dados = {}) {
    if (!ligado) return;
    if (GOOGLE.length && google) gtag('event', google, dados);
    if (META_PIXEL && meta) fbq('track', meta, dados.item ? { content_name: dados.item } : {});
  }
  const verProduto = nome => enviar('view_item', 'ViewContent', { item: nome });

  function ligar() {
    ligado = true;
    if (GOOGLE.length) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date());
      GOOGLE.forEach(id => gtag('config', id));
      script(`https://www.googletagmanager.com/gtag/js?id=${GOOGLE[0]}`);
    }
    if (META_PIXEL) {
      const f = window.fbq = function () { f.callMethod ? f.callMethod(...arguments) : f.queue.push(arguments); };
      window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
      script('https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', META_PIXEL);
    }
    enviar(null, 'PageView');
    const p = document.documentElement.dataset.produto;
    if (p) verProduto(p);
  }

  document.addEventListener('produto', e => verProduto(e.detail));
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href*="wa.me/"]:not(.frete)');
    if (a) enviar('generate_lead', 'Contact', { method: 'whatsapp', item: document.documentElement.dataset.produto });
  });
  document.addEventListener('submit', e => {
    const f = new FormData(e.target);
    if (e.target.id === 'catForm') enviar('generate_lead', 'Lead', { method: 'catalogo' });
    if (e.target.id === 'cad' && f.getAll('interesse').length) enviar('generate_lead', 'Lead', { method: 'cadastro' });
  });

  function perguntar() {
    const d = document.createElement('section'); d.className = 'ck'; d.setAttribute('aria-label', 'Aviso de cookies');
    d.innerHTML = `<p>Usamos cookies do Google e da Meta para saber como o site é usado e melhorar nossos anúncios. <a href="${raiz}privacidade.html">Saiba mais</a></p><div><button type="button">Recusar</button><button type="button">Aceitar</button></div>`;
    const [nao, sim] = d.querySelectorAll('button');
    nao.onclick = () => { guardado('nao'); d.remove(); if (ligado) location.reload(); };
    sim.onclick = () => { guardado('sim'); d.remove(); if (!ligado) ligar(); };
    document.body.append(d);
  }

  if (noAr && (GOOGLE.length || META_PIXEL)) {
    if (guardado() === 'sim') ligar(); else if (guardado() !== 'nao') perguntar();
    document.querySelectorAll('[data-cookies]').forEach(b => { b.hidden = false; b.onclick = perguntar; });
  }
}
