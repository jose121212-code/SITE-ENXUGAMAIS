{
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const lista = document.getElementById('lista');
  let grupo;
  for (const c of CONTATOS) {
    if (c.empresa !== grupo) { grupo = c.empresa; lista.append(el('p', 'ct-grupo', grupo)); }
    const card = el('div', 'ct'), info = el('div', 'ct-info'), acoes = el('div', 'ct-acoes');
    info.append(el('strong', '', c.nome), el('span', '', c.tel));
    const zap = el('a', 'ct-wa', 'WhatsApp');
    zap.href = `https://wa.me/${c.numero}?text=${encodeURIComponent(`Olá! Vim pela placa da ${c.empresa} e quero atendimento.`)}`;
    zap.target = '_blank'; zap.rel = 'noopener';
    const salvar = el('button', 'ct-salvar', 'Salvar na agenda');
    salvar.type = 'button';
    salvar.addEventListener('click', () => {
      // vCard: o celular abre a tela de "adicionar contato" com nome, empresa e número preenchidos
      const vcf = `BEGIN:VCARD\r\nVERSION:3.0\r\nFN:${c.nome}\r\nORG:${c.empresa}\r\nTEL;TYPE=CELL:+${c.numero}\r\nURL:${location.origin}\r\nEND:VCARD\r\n`;
      const a = el('a');
      a.href = URL.createObjectURL(new Blob([vcf], { type: 'text/vcard' }));
      a.download = `${c.nome}.vcf`;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });
    acoes.append(zap, salvar);
    card.append(info, acoes);
    lista.append(card);
  }
}
