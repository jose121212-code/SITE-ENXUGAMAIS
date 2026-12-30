{
  const WHATSAPP = '5583999739293';
  const MSG = 'Olá! Vi o site da Enxuga+ e quero receber o catálogo de atacado.';
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.msg || MSG)}`;
    a.target = '_blank'; a.rel = 'noopener';
  });
  document.getElementById('ano').textContent = new Date().getFullYear();
}

{
const P=MAPA;
const N=UFS,R=REGIOES,reg=regiao;
const list=u=>quemEntrega(u).sim.map(o=>o.t.nome+(estadoTodo(o.t,u)?'':' (algumas cidades)'));
const svg=document.getElementById('svg'),tip=document.getElementById('tip'),sel=document.getElementById('uf'),res=document.getElementById('res');
svg.innerHTML=Object.keys(P).map(u=>`<path id="p-${u}" data-u="${u}" d="${P[u]}" fill="${reg(u).c}"><title>${esc(N[u])}</title></path>`).join('');
const C=CENTROS;
const PEQ=['ES','RJ'];
svg.setAttribute('viewBox','0 0 840 790');
svg.insertAdjacentHTML('beforeend',Object.keys(P).map(u=>{const[x,y]=C[u];if(FORA[u]){const[lx,ly]=FORA[u];return `<line x1="${x}" y1="${y}" x2="${lx-14}" y2="${ly}" stroke="#121b59" stroke-width="1"/><circle cx="${x}" cy="${y}" r="2.5" fill="#121b59"/><text class="fora" x="${lx}" y="${ly}">${u}</text>`}return `<text fill="${reg(u).k}" x="${x}" y="${y}"${PEQ.includes(u)?' class="peq"':''}>${u}</text>`}).join(''));
sel.innerHTML+=Object.keys(N).sort((a,b)=>N[a].localeCompare(N[b])).map(u=>`<option value="${u}">${N[u]} (${u})</option>`).join('');
document.getElementById('leg').innerHTML=R.map(r=>`<div><i style="background:${r.c}"></i><span><b>${r.n}</b><small>${esc(TRANSPORTADORAS.filter(t=>r.s.some(u=>estadoTodo(t,u)||locais(t,u).length)).map(t=>t.nome).join(', '))}</small></span></div>`).join('');
// O lugar escolhido entra na mensagem do botão do WhatsApp; sem estado, volta a mensagem comum
const cta=document.querySelector('.ent-cta a'),ctaPadrao=cta.href,cidade=document.getElementById('cid');
// Cada transportadora é uma linha: o nome abre o contato em uma janela e a setinha leva à rota dela no mapa
const rotaDe=t=>`transportadoras.html?${new URLSearchParams({t:apelido(t),uf:sel.value,...(cidade.value&&{cidade:cidade.value})})}`;
const cartao=({t,onde})=>`<div class="car"><button type="button" data-t="${TRANSPORTADORAS.indexOf(t)}" aria-haspopup="dialog">${esc(t.nome)}<small>${esc(onde)}</small></button><a href="${esc(rotaDe(t))}" aria-label="Ver a rota de ${esc(t.nome)} no mapa"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></a></div>`;
const jan=document.createElement('dialog');jan.className='cont';jan.setAttribute('aria-labelledby','contNome');document.body.append(jan);
const abrir=(t,lugar)=>{
 jan.innerHTML=`<button type="button" class="cont-x" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button><p>Entrega para ${esc(lugar)}</p><h2 id="contNome">${esc(t.nome)}</h2>`+contatoDe(t,lugar);
 abrirJanela(jan);
};
res.addEventListener('click',e=>{const b=e.target.closest('.car button');if(b)abrir(TRANSPORTADORAS[b.dataset.t],cidade.value?`${cidade.value} (${sel.value})`:`${N[sel.value]} (${sel.value})`)});
jan.addEventListener('click',e=>{if(e.target===jan||e.target.closest('.cont-x'))jan.close()}); // o fundo também fecha
const mostrar=()=>{
 const u=sel.value,cid=cidade.value,lugar=cid?`${cid} (${u})`:u?`${N[u]} (${u})`:'';
 cta.href=u?zap(CONTATOS[0].numero,`Olá! Minha loja fica em: ${lugar}. Quero combinar a entrega.${cid?'':' Minha cidade: '}`):ctaPadrao;
 if(!u){res.innerHTML='<p class="reg">Nenhum estado escolhido ainda.</p>';return}
 const {sim,talvez}=quemEntrega(u,cid);
 res.innerHTML=`<h2>${esc(cid||N[u])}</h2><p class="reg">${esc(cid?N[u]:reg(u).n)} · ${sim.length?`${sim.length} ${sim.length===1?'opção':'opções'} de entrega. Toque para ver o contato.`:'Nenhuma transportadora confirmada nesta cidade ainda.'}</p>`+sim.map(o=>cartao(o)).join('')
  +(talvez.length?`<h3 class="talvez">${cid?'Passam em outras cidades do estado':'Também passam pelo estado'}</h3><p class="reg">Confirme com elas se atendem a sua cidade.</p>`+talvez.map(o=>cartao(o)).join(''):'');
};
let cidades;
const show=async u=>{
 document.querySelectorAll('path.on').forEach(p=>p.classList.remove('on'));
 cidade.disabled=true;
 cidade.replaceChildren(new Option(u?'Carregando...':'Escolha o estado primeiro',''));
 mostrar();
 if(!u)return;
 document.getElementById('p-'+u).classList.add('on');
 let lista=[];
 try{lista=(await(cidades||=fetch('js/cidades.json',{signal:AbortSignal.timeout(10000)}).then(r=>{if(!r.ok)throw r.status;return r.json()})))[u]}catch{cidades=null}
 if(sel.value!==u)return; // o estado mudou enquanto a lista carregava
 cidade.replaceChildren(new Option(lista.length?'Todas as cidades':'Lista de cidades indisponível agora',''),...lista.map(c=>new Option(c,c)));
 cidade.disabled=!lista.length;
};
cidade.addEventListener('change',mostrar);
const tipAt=(u,x,y)=>{const b=svg.parentNode.getBoundingClientRect();tip.innerHTML=`<b>${esc(N[u])}</b><ul>${list(u).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;tip.style.left=Math.min(Math.max(x-b.left,140),b.width-140)+'px';tip.style.top=(y-b.top)+'px';tip.classList.add('show')};
svg.addEventListener('pointermove',e=>{const u=e.target.dataset?.u;if(u&&e.pointerType==='mouse'){tipAt(u,e.clientX,e.clientY)}else if(!u)tip.classList.remove('show')});
svg.addEventListener('pointerleave',()=>tip.classList.remove('show'));
svg.addEventListener('click',e=>{const u=e.target.dataset?.u;if(!u)return;sel.value=u;show(u);if(e.pointerType!=='mouse')tipAt(u,e.clientX,e.clientY)});
sel.addEventListener('change',()=>{show(sel.value);tip.classList.remove('show')});
}
