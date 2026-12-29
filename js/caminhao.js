// Caminhão 3D da página Transportadoras, desenhado em SVG (sem biblioteca).
// caminhao3d(direção na tela em radianos, giro das rodas, balanço) devolve os polígonos do quadro.
// Medidas do caminhão: x para a frente, y para a direita, z para cima. A câmera olha de cima, inclinada.
const caminhao3d = (() => {
  const S = .77, C = .64, LUZ = [-.35, .4, .85]; // seno e cosseno da inclinação da câmera
  const tinta = (cor, n) => { const l = .72 + .3 * Math.max(0, n[0] * LUZ[0] + n[1] * LUZ[1] + n[2] * LUZ[2]); return `rgb(${cor.map(v => Math.min(255, Math.round(v * l)))})`; };
  const AZUL = [40, 56, 150], BRANCO = [255, 255, 255], ROSA = [255, 20, 160], VIDRO = [150, 200, 235], PRETO = [44, 46, 66], FAROL = [255, 236, 150];
  // peça = perfil visto de lado [x, z] esticado na largura; lado = desenhos na lateral; aresta = desenhos na face de cada aresta (u de -1 a 1, t de 0 a 1)
  const BAU = { meio: -11, larg: 11, cor: BRANCO, perfil: [[-31, 6], [9, 6], [9, 31], [-31, 31]], texto: true,
    lado: [[ROSA, [[-31, 9], [9, 9], [9, 12], [-31, 12]]]],
    aresta: { 3: [[[190, 194, 210], [[-.04, .05], [.04, .05], [.04, .95], [-.04, .95]]], [ROSA, [[-1, .76], [1, .76], [1, .88], [-1, .88]]]] } };
  const CABINE = { meio: 20, larg: 10, cor: AZUL, perfil: [[11, 5], [29, 5], [29, 14], [25, 25], [11, 25]],
    lado: [[VIDRO, [[16, 15], [26.500, 15], [24, 23], [16, 23]]]],
    aresta: { 1: [[FAROL, [[-.92, .25], [-.55, .25], [-.55, .6], [-.92, .6]]], [FAROL, [[.55, .25], [.92, .25], [.92, .6], [.55, .6]]], [PRETO, [[-.42, .2], [.42, .2], [.42, .7], [-.42, .7]]]], 2: [[VIDRO, [[-.86, .1], [.86, .1], [.8, .88], [-.8, .88]]]] } };
  const CHASSI = { larg: 8, cor: PRETO, perfil: [[-30, 4], [28, 4], [28, 7], [-30, 7]], lado: [], aresta: {} };
  return (dir, giro = 0, pulo = 0) => {
    const yaw = Math.atan2(Math.sin(dir) / S, Math.cos(dir)), co = Math.cos(yaw), se = Math.sin(yaw); // compensa a inclinação: a frente segue a estrada desenhada
    const gira = ([x, y, z]) => [x * co - y * se, x * se + y * co, z];
    const tela = (p, sobe = pulo) => { const [X, Y, Z] = gira(p); return [X, Y * S - (Z + sobe) * C]; };
    const pol = (pts, cor, borda) => `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join()).join(' ')}" fill="${cor}" stroke="${borda || cor}" stroke-width="${borda ? .7 : .3}" stroke-linejoin="round"/>`;
    const vejo = n => n[1] * C + n[2] * S > .001;
    const peca = k => {
      let o = '';
      k.perfil.forEach((a, i) => {
        const b = k.perfil[(i + 1) % k.perfil.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = gira([(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l]); if (!vejo(n)) return;
        const pt = (u, t) => tela([a[0] + (b[0] - a[0]) * t, u * k.larg, a[1] + (b[1] - a[1]) * t]);
        o += pol([pt(-1, 0), pt(1, 0), pt(1, 1), pt(-1, 1)], tinta(k.cor, n), '#121b59') + (k.aresta[i] || []).map(([c, q]) => pol(q.map(p => pt(...p)), tinta(c, n))).join('');
      });
      [1, -1].forEach(y => {
        const n = gira([0, y, 0]); if (!vejo(n)) return; const pt = ([x, z]) => tela([x, y * k.larg, z]);
        o += pol(k.perfil.map(pt), tinta(k.cor, n), '#121b59') + k.lado.map(([c, q]) => pol(q.map(pt), tinta(c, n))).join('');
        if (k.texto && n[1] > .2) { const [ox, oy] = pt([-11, 19.5]); o += `<text transform="matrix(${(y * co).toFixed(3)} ${(y * se * S).toFixed(3)} 0 ${C} ${ox.toFixed(1)} ${oy.toFixed(1)})" style="font:600 9.5px var(--font);text-anchor:middle;dominant-baseline:auto;fill:#121b59;stroke:none">enxuga<tspan style="fill:#e9018b">+</tspan></text>`; }
      });
      return o;
    };
    const rodas = y => [-22, -13, 20].map(x => {
      const disco = (r, yy, n, a = 0) => Array.from({ length: n }, (_, i) => { const g = a + i * 2 * Math.PI / n; return tela([x + r * Math.cos(g), yy, 5.500 + r * Math.sin(g)], 0); });
      return pol(disco(5.500, y * 7, 14), '#1c1e2e') + pol(disco(5.500, y * 11.500, 14), '#2c2e42') + pol(disco(3, y * 11.600, 10), '#e4e6ef') + pol(disco(2.600, y * 11.700, 3, giro), '#8b90a8');
    }).join('');
    const perto = [1, -1].filter(y => vejo(gira([0, y, 0]))), longe = [1, -1].filter(y => !perto.includes(y));
    const sombra = pol([[-31, -12], [31, -12], [31, 12], [-31, 12]].map(([x, y]) => { const p = tela([x, y, 0], 0); return [p[0] + 3, p[1] + 3]; }), 'rgba(18,27,89,.28)');
    const corpo = [BAU, CABINE].sort((a, b) => (a.meio - b.meio) * se); // a mais longe da câmera primeiro
    return sombra + longe.map(rodas).join('') + peca(CHASSI) + corpo.map(peca).join('') + perto.map(rodas).join('');
  };
})();
