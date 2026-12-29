/* Le peintre de pizzas : tout est dessiné en code, aucune image à charger.
   Pizza.full(taille, recette)      une pizza entière
   Pizza.slice(rayon, k, recette)   une part sur 8, pointe à gauche
   Pizza.base / place / sprite      les couches séparées, pour les animations */
const Pizza = (() => {
  const TAU = Math.PI * 2;

  const rng = seed => () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const make = (w, h = w) => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w); c.height = Math.ceil(h);
    return c;
  };

  /* contour irrégulier et doux, centré sur l'origine */
  function blob(c, r, rand, wob = .1, n = 14, sx = 1, sy = 1) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, q = r * (1 + (rand() - .5) * wob);
      p.push([Math.cos(a) * q * sx, Math.sin(a) * q * sy]);
    }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    c.beginPath();
    c.moveTo(...mid(p[n - 1], p[0]));
    for (let i = 0; i < n; i++) c.quadraticCurveTo(...p[i], ...mid(p[i], p[(i + 1) % n]));
    c.closePath();
  }
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const at = (c, x, y, rot, fn) => { c.save(); c.translate(x, y); c.rotate(rot); fn(); c.restore(); };

  /* ---------- les garnitures (s = demi-taille) ---------- */
  const strip = (c, s, col, light, w = .42) => {
    c.lineCap = 'round';
    c.beginPath(); c.arc(0, s * .7, s, Math.PI * 1.16, Math.PI * 1.84);
    c.strokeStyle = col; c.lineWidth = s * w; c.stroke();
    c.beginPath(); c.arc(0, s * .66, s, Math.PI * 1.2, Math.PI * 1.7);
    c.strokeStyle = light; c.lineWidth = s * w * .28; c.stroke();
  };

  const TOP = {
    chorizo: { s: .108, n: 13, draw(c, s, r) {
      blob(c, s, r, .07, 14);
      const g = c.createRadialGradient(-s * .3, -s * .3, 0, 0, 0, s);
      g.addColorStop(0, '#EC5F36'); g.addColorStop(.75, '#CF3B1D'); g.addColorStop(1, '#A32410');
      c.fillStyle = g; c.fill();
      c.lineWidth = s * .09; c.strokeStyle = '#8B1C0C'; c.stroke();
      c.fillStyle = 'rgba(255,178,138,.85)';
      for (let i = 0; i < 9; i++) {
        const a = r() * TAU, q = Math.sqrt(r()) * s * .72;
        at(c, Math.cos(a) * q, Math.sin(a) * q, r() * 3, () => { blob(c, s * (.06 + r() * .07), r, .5, 7); c.fill(); });
      }
      c.beginPath(); c.arc(0, 0, s * .8, 3.5, 4.7); c.lineWidth = s * .08; c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,220,190,.55)'; c.stroke();
    } },
    jambon: { s: .135, n: 10, draw(c, s, r) {
      blob(c, s, r, .55, 9, 1, .72);
      c.fillStyle = '#F793A0'; c.fill(); c.lineWidth = s * .08; c.strokeStyle = '#DE6C80'; c.stroke();
      c.save(); c.clip(); c.lineCap = 'round';
      for (const y of [-.32, .02, .34]) {
        c.beginPath(); c.moveTo(-s, y * s + s * .1); c.quadraticCurveTo(0, y * s - s * .24, s, y * s + s * .08);
        c.strokeStyle = '#FFC4CB'; c.lineWidth = s * .13; c.stroke();
      }
      c.restore();
    } },
    champignon: { s: .1, n: 11, draw(c, s) {
      c.beginPath();
      c.moveTo(-s, s * .1);
      c.bezierCurveTo(-s * 1.05, -s * .95, s * 1.05, -s * .95, s, s * .1);
      c.quadraticCurveTo(s * .85, s * .34, s * .3, s * .2);
      c.quadraticCurveTo(s * .24, s * .62, s * .36, s * .88);
      c.quadraticCurveTo(0, s * 1.06, -s * .36, s * .88);
      c.quadraticCurveTo(-s * .24, s * .62, -s * .3, s * .2);
      c.quadraticCurveTo(-s * .85, s * .34, -s, s * .1);
      c.fillStyle = '#F8E8CF'; c.fill();
      c.lineWidth = s * .12; c.lineJoin = 'round'; c.strokeStyle = '#A8764A'; c.stroke();
      c.beginPath(); c.moveTo(-s * .68, s * .04); c.quadraticCurveTo(0, -s * .26, s * .68, s * .04);
      c.lineWidth = s * .13; c.lineCap = 'round'; c.strokeStyle = '#B98A5E'; c.stroke();
    } },
    olive: { s: .052, n: 12, draw(c, s) {
      disc(c, 0, 0, s * .7); c.lineWidth = s * .62; c.strokeStyle = '#2B2233'; c.stroke();
      c.beginPath(); c.arc(0, 0, s * .74, 3.5, 4.8); c.lineWidth = s * .16; c.lineCap = 'round';
      c.strokeStyle = '#8D7F9C'; c.stroke();
    } },
    poivron: { s: .115, n: 11, draw(c, s, r) {
      const [a, b] = [['#3C9438', '#9AD67B'], ['#F2A413', '#FFE08A'], ['#D5301B', '#FF9A7E']][Math.floor(r() * 3)];
      strip(c, s, a, b, .36);
    } },
    oignon: { s: .12, n: 9, draw(c, s) {
      strip(c, s, '#A43E83', '#F7D3EA', .17);
      at(c, 0, s * .24, 0, () => strip(c, s * .72, '#B9569A', '#FBE3F3', .19));
    } },
    basilic: { s: .115, n: 6, draw(c, s) {
      const leaf = () => {
        c.beginPath(); c.moveTo(-s, 0);
        c.bezierCurveTo(-s * .45, -s * .8, s * .5, -s * .66, s, 0);
        c.bezierCurveTo(s * .5, s * .66, -s * .45, s * .8, -s, 0);
      };
      leaf(); c.fillStyle = '#3FA146'; c.fill();
      c.save(); leaf(); c.clip(); c.fillStyle = '#2B7F36'; c.fillRect(-s, 0, s * 2, s); c.restore();
      c.strokeStyle = '#A5DB8C'; c.lineCap = 'round'; c.lineWidth = s * .06;
      c.beginPath(); c.moveTo(-s * 1.12, 0); c.lineTo(s * .78, 0);
      for (const x of [-.45, -.05, .35]) {
        c.moveTo(x * s, 0); c.lineTo(x * s + s * .24, -s * .3);
        c.moveTo(x * s, 0); c.lineTo(x * s + s * .24, s * .3);
      }
      c.stroke();
    } },
    tomate: { s: .082, n: 10, draw(c, s) {
      disc(c, 0, 0, s * .95); c.fillStyle = '#D42A17'; c.fill();
      disc(c, 0, 0, s * .78); c.fillStyle = '#F4694A'; c.fill();
      for (let i = 0; i < 3; i++) at(c, 0, 0, i * TAU / 3, () => {
        c.beginPath(); c.ellipse(s * .4, 0, s * .27, s * .2, 0, 0, TAU); c.fillStyle = '#C92B15'; c.fill();
        c.fillStyle = '#FFD98A';
        for (const y of [-.08, .08]) { c.beginPath(); c.ellipse(s * .42, y * s, s * .08, s * .05, 0, 0, TAU); c.fill(); }
      });
      c.beginPath(); c.arc(0, 0, s * .86, 3.6, 4.6); c.lineWidth = s * .09; c.lineCap = 'round';
      c.strokeStyle = '#FFB59E'; c.stroke();
    } },
    chevre: { s: .125, n: 7, draw(c, s, r) {
      blob(c, s, r, .06, 14); c.fillStyle = '#EBDCBD'; c.fill();
      blob(c, s * .86, r, .08, 12); c.fillStyle = '#FFFBEF'; c.fill();
      at(c, s * .12, s * .1, r() * 6, () => { blob(c, s * .46, r, .4, 9); c.fillStyle = 'rgba(243,190,104,.75)'; c.fill(); });
      at(c, s * .2, s * .16, r() * 6, () => { blob(c, s * .17, r, .5, 8); c.fillStyle = 'rgba(176,96,34,.6)'; c.fill(); });
    } },
    bleu: { s: .1, n: 7, draw(c, s, r) {
      blob(c, s, r, .4, 10); c.fillStyle = '#FFF6DD'; c.fill();
      c.lineWidth = s * .08; c.strokeStyle = '#F0D79C'; c.stroke();
      c.fillStyle = '#6A94A0';
      for (let i = 0; i < 6; i++) at(c, (r() - .5) * s * 1.2, (r() - .5) * s * 1.2, r() * 3, () => { blob(c, s * .13, r, .7, 7, 1.4, .8); c.fill(); });
    } },
    patate: { s: .13, n: 9, draw(c, s, r) {
      blob(c, s, r, .06, 14, 1, .82); c.fillStyle = '#FBDD80'; c.fill();
      c.lineWidth = s * .1; c.strokeStyle = '#D39A34'; c.stroke();
      at(c, s * .1, 0, r() * 6, () => { blob(c, s * .42, r, .5, 9); c.fillStyle = 'rgba(219,146,43,.5)'; c.fill(); });
      c.beginPath(); c.ellipse(0, 0, s * .72, s * .56, 0, 3.5, 4.6); c.lineWidth = s * .08; c.lineCap = 'round'; c.strokeStyle = '#FFF3BE'; c.stroke();
    } },
    lardon: { s: .066, n: 16, draw(c, s) {
      c.lineCap = 'round';
      const l = (y, w, col) => { c.beginPath(); c.moveTo(-s * .8, y * s); c.quadraticCurveTo(0, y * s - s * .2, s * .8, y * s); c.lineWidth = s * w; c.strokeStyle = col; c.stroke(); };
      l(0, .82, '#A93422'); l(-.02, .6, '#DB5C46'); l(-.04, .2, '#FFC9AE');
    } },
    anchois: { s: .15, n: 7, draw(c, s) {
      c.lineCap = 'round';
      const l = (w, col) => { c.beginPath(); c.moveTo(-s, s * .12); c.bezierCurveTo(-s * .3, -s * .4, s * .3, s * .4, s, -s * .12); c.lineWidth = s * w; c.strokeStyle = col; c.stroke(); };
      l(.32, '#6E5A55'); l(.2, '#A08D86'); l(.05, '#EFE6DF');
    } },
    capre: { s: .028, n: 14, draw(c, s) {
      disc(c, 0, 0, s); c.fillStyle = '#6E8A34'; c.fill();
      disc(c, -s * .3, -s * .3, s * .35); c.fillStyle = '#B4CB74'; c.fill();
    } },
    oeuf: { s: .25, n: 1, draw(c, s, r) {
      blob(c, s, r, .3, 11); c.fillStyle = '#FFFDF6'; c.fill();
      c.lineWidth = s * .05; c.strokeStyle = '#F2DDB4'; c.stroke();
      disc(c, 0, 0, s * .42); c.fillStyle = '#F29A10'; c.fill();
      disc(c, -s * .02, -s * .03, s * .37); c.fillStyle = '#FFBC26'; c.fill();
      disc(c, -s * .14, -s * .15, s * .09); c.fillStyle = '#FFF3C8'; c.fill();
    } },
    boeuf: { s: .052, n: 24, draw(c, s, r) {
      blob(c, s, r, .6, 9); c.fillStyle = '#7C3D22'; c.fill();
      at(c, -s * .15, -s * .18, 0, () => { blob(c, s * .55, r, .6, 8); c.fillStyle = '#A55B36'; c.fill(); });
    } },
    cru: { s: .16, n: 7, draw(c, s, r) {
      blob(c, s, r, .5, 10, 1, .56); c.fillStyle = '#FFE3DC'; c.fill();
      blob(c, s * .86, r, .4, 10, 1, .5); c.fillStyle = '#CF4358'; c.fill();
      c.save(); c.clip(); c.lineWidth = s * .06; c.strokeStyle = '#F59AA2';
      for (const y of [-.2, 0, .2]) { c.beginPath(); c.moveTo(-s, y * s); c.quadraticCurveTo(0, y * s + s * .16, s, y * s); c.stroke(); }
      c.restore();
    } },
    roquette: { s: .13, n: 13, draw(c, s) {
      c.beginPath(); c.moveTo(-s, 0);
      const up = [[-.5, -.1], [-.42, -.34], [-.2, -.12], [-.08, -.42], [.14, -.14], [.34, -.44], [.7, -.34], [1, 0]];
      for (const [x, y] of up) c.lineTo(x * s, y * s);
      for (const [x, y] of up.slice(0, -1).reverse()) c.lineTo(x * s, -y * s);
      c.closePath(); c.lineJoin = 'round'; c.lineWidth = s * .13; c.strokeStyle = c.fillStyle = '#378C3B'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-s * 1.05, 0); c.lineTo(s * .75, 0); c.lineWidth = s * .07; c.strokeStyle = '#A9DB8B'; c.stroke();
    } },
    parmesan: { s: .075, n: 11, draw(c, s) {
      c.beginPath(); c.moveTo(-s, -s * .2); c.lineTo(-s * .1, -s * .6); c.lineTo(s, -s * .1); c.lineTo(s * .5, s * .5); c.lineTo(-s * .6, s * .42); c.closePath();
      c.lineJoin = 'round'; c.fillStyle = '#FFF2BF'; c.fill(); c.lineWidth = s * .13; c.strokeStyle = '#EBC665'; c.stroke();
    } },
    ananas: { s: .1, n: 10, draw(c, s) {
      const p = () => { c.beginPath(); c.moveTo(-s * .45, -s * .3); c.quadraticCurveTo(0, -s * .55, s * .45, -s * .3); c.lineTo(s * .85, s * .6); c.quadraticCurveTo(0, s * 1.02, -s * .85, s * .6); c.closePath(); };
      p(); c.fillStyle = '#FFD334'; c.lineJoin = 'round'; c.fill(); c.lineWidth = s * .13; c.strokeStyle = '#E09A10'; c.stroke();
      c.lineWidth = s * .08; c.strokeStyle = '#F2B21B'; c.lineCap = 'round';
      for (const x of [-.3, 0, .3]) { c.beginPath(); c.moveTo(x * s * .7, -s * .15); c.lineTo(x * s * 1.5, s * .55); c.stroke(); }
    } },
    noix: { s: .055, n: 11, draw(c, s, r) {
      blob(c, s, r, .4, 9); c.fillStyle = '#9A5B2B'; c.fill();
      c.lineWidth = s * .16; c.strokeStyle = '#D49A5E'; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-s * .5, -s * .2); c.quadraticCurveTo(0, s * .2, s * .5, -s * .1); c.stroke();
    } },
    ail: { s: .045, n: 14, draw(c, s) {
      c.beginPath(); c.ellipse(0, 0, s, s * .62, 0, 0, TAU); c.fillStyle = '#FFF4D6'; c.fill();
      c.lineWidth = s * .16; c.strokeStyle = '#E2B45E'; c.stroke();
    } },
    origan: { s: .016, n: 60, draw(c, s) {
      c.beginPath(); c.ellipse(0, 0, s, s * .55, 0, 0, TAU); c.fillStyle = '#4C7A2C'; c.fill();
    } }
  };

  /* chaque garniture est peinte une fois, avec son ombre, puis réutilisée */
  const cache = new Map();
  function sprite(kind, v, s) {
    s = Math.max(2, Math.round(s));
    const key = kind + v + '/' + s;
    if (cache.has(key)) return cache.get(key);
    const w = s * 3.2, raw = make(w), c = raw.getContext('2d');
    c.translate(w / 2, w / 2);
    TOP[kind].draw(c, s, rng(v * 97 + kind.length * 13 + 5));
    const out = make(w), o = out.getContext('2d');
    o.shadowColor = 'rgba(84,18,4,.5)'; o.shadowBlur = s * .16; o.shadowOffsetY = s * .11;
    o.drawImage(raw, 0, 0);
    cache.set(key, out);
    return out;
  }

  /* pose n morceaux en laissant de la place à chacun ; coordonnées pour un rayon de 1 */
  function place(kind, n, rand, taken = [], wedge = 0) {
    const s = TOP[kind].s, out = [];
    for (let i = 0; i < n; i++) {
      let best = null, bd = -9;
      if (kind === 'oeuf') best = wedge ? { x: .52, y: 0 } : { x: 0, y: 0 };
      else for (let t = 0; t < 46; t++) {
        const max = .8 - s * .75, q = Math.sqrt(rand()) * max;
        const a = wedge ? (rand() * 2 - 1) * wedge : rand() * TAU;
        if (wedge && (q < .2 || q * Math.sin(wedge - Math.abs(a)) < s * .78)) continue;
        const x = Math.cos(a) * q, y = Math.sin(a) * q;
        let d = 1;
        for (const p of taken) d = Math.min(d, (Math.hypot(p.x - x, p.y - y) - (p.s + s) * .5) * (p.kind === kind ? .8 : 1.2));
        if (d > bd) { bd = d; best = { x, y }; }
      }
      if (!best) continue;
      const p = { kind, s, v: Math.floor(rand() * 4), rot: rand() * TAU, ...best };
      taken.push(p); out.push(p);
    }
    return out;
  }
  const put = (c, R, p, k = 1) => {
    const im = sprite(p.kind, p.v, p.s * R), w = im.width * k;
    at(c, p.x * R, p.y * R, p.rot, () => c.drawImage(im, -w / 2, -w / 2, w, w));
  };

  /* ---------- pâte, sauce, fromage ---------- */
  function crust(c, R, cook = 1, seed = 7) {
    const r = rng(seed);
    blob(c, R * .975, r, .03, 24);
    const g = c.createRadialGradient(0, 0, R * .78, 0, 0, R * .99);
    (cook ? ['#D98B3A', '#F6BE6C', '#EDA54E', '#BE6826'] : ['#FCEBC6', '#FFF6E0', '#FBE6BE', '#E3BF85'])
      .forEach((k, i) => g.addColorStop([0, .4, .72, 1][i], k));
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    for (let i = 0; i < 30; i++) {
      const a = r() * TAU, q = R * (.88 + r() * .06), s = R * (.02 + r() * .035);
      at(c, Math.cos(a) * q, Math.sin(a) * q, a, () => {
        blob(c, s, r, .3, 9, .8, 1.5);
        c.fillStyle = cook ? 'rgba(255,222,158,.6)' : 'rgba(255,250,236,.8)'; c.fill();
      });
    }
    if (!cook) for (let i = 0; i < 34; i++) {
      const a = r() * TAU, q = Math.sqrt(r()) * R * .8;
      at(c, Math.cos(a) * q, Math.sin(a) * q, a, () => { blob(c, R * (.015 + r() * .06), r, .5, 9); c.fillStyle = i % 2 ? 'rgba(255,253,245,.55)' : 'rgba(232,201,146,.3)'; c.fill(); });
    }
    if (cook) for (let i = 0; i < 46; i++) {
      const a = r() * TAU, q = R * (.88 + r() * .1), s = R * (.008 + r() * .022);
      at(c, Math.cos(a) * q, Math.sin(a) * q, a, () => {
        blob(c, s, r, .6, 8, .8, 1.5); c.fillStyle = `rgba(104,42,12,${.28 + r() * .42})`; c.fill();
      });
    }
    c.restore();
  }
  function sauce(c, R, kind = 'tomate', seed = 11) {
    const r = rng(seed), red = kind === 'tomate';
    blob(c, R * .845, r, .05, 22);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, R * .86);
    g.addColorStop(0, red ? '#E8442A' : '#FFF6DF'); g.addColorStop(.85, red ? '#D5321A' : '#FBE7BC'); g.addColorStop(1, red ? '#A82310' : '#E3B971');
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    for (let i = 0; i < 50; i++) {
      const a = r() * TAU, q = Math.sqrt(r()) * R * .82;
      at(c, Math.cos(a) * q, Math.sin(a) * q, a, () => {
        blob(c, R * (.008 + r() * .025), r, .6, 8); c.fillStyle = red ? 'rgba(255,128,92,.4)' : 'rgba(255,255,255,.7)'; c.fill();
      });
    }
    c.restore();
  }
  function cheese(c, R, cook = 1, seed = 13) {
    const r = rng(seed);
    for (let i = 0; i < 17; i++) {
      const a = i * 2.39996 + r() * .3, q = Math.sqrt((i + .4) / 17) * R * .66, s = R * (.17 + r() * .07);
      at(c, Math.cos(a) * q, Math.sin(a) * q, a, () => {
        blob(c, s, r, .5, 11);
        const g = c.createRadialGradient(0, 0, s * .1, 0, 0, s * 1.15);
        g.addColorStop(0, cook ? '#FFEDB9' : '#FFFFFA'); g.addColorStop(.7, cook ? '#FFDB82' : '#FFFAEC'); g.addColorStop(1, cook ? '#F6B541' : '#F3E3C2');
        c.fillStyle = g; c.fill();
      });
    }
    if (cook) for (let i = 0; i < 26; i++) {
      const a = r() * TAU, q = Math.sqrt(r()) * R * .72;
      at(c, Math.cos(a) * q, Math.sin(a) * q, a, () => {
        blob(c, R * (.012 + r() * .03), r, .6, 9); c.fillStyle = `rgba(214,118,28,${.2 + r() * .35})`; c.fill();
      });
    }
  }
  function honey(c, R, seed = 3) {
    const r = rng(seed), y0 = -.6;
    const line = (w, col, o) => {
      c.beginPath(); c.moveTo(-R * .5, y0 * R + o);
      for (let i = 0; i < 7; i++) {
        const y = (y0 + i * .18) * R + o, d = i % 2 ? -1 : 1;
        c.bezierCurveTo(d * R * .3, y - R * .05, d * R * .72, y + R * .02, d * R * .46, y + R * .15);
      }
      c.lineCap = c.lineJoin = 'round'; c.lineWidth = R * w; c.strokeStyle = col; c.stroke();
    };
    c.save(); disc(c, 0, 0, R * .8); c.clip(); c.rotate(r() * 3);
    line(.03, 'rgba(226,134,8,.85)', 0); line(.009, 'rgba(255,238,170,.95)', -R * .005);
    c.restore();
  }

  const FLAT = ['jambon', 'cru', 'patate', 'chevre', 'bleu'];
  const sorted = tops => [...tops].sort((a, b) => (FLAT.includes(b) - FLAT.includes(a)) || TOP[b].s - TOP[a].s);

  function under(c, R, rec) {
    crust(c, R); sauce(c, R, rec.base);
    if (rec.cheese !== false) cheese(c, R, 1, 13 + (rec.seed || 0));
  }

  function full(size, rec) {
    const cv = make(size), c = cv.getContext('2d'), R = size / 2, taken = [], rand = rng(40 + (rec.seed || 0));
    c.translate(R, R);
    under(c, R, rec);
    for (const k of sorted(rec.tops)) place(k, rec.n?.[k] || (rec.tops.length > 3 ? Math.ceil(TOP[k].n * .75) : TOP[k].n), rand, taken);
    taken.forEach(p => put(c, R, p));
    if (rec.miel) honey(c, R);
    return cv;
  }

  function slice(R, k, rec) {
    const half = Math.PI / 8, W = R * 1.02, H = 2 * R * Math.sin(half) * 1.03;
    const cv = make(W, H), c = cv.getContext('2d');
    c.translate(0, H / 2);
    const wedge = () => {
      c.beginPath(); c.moveTo(R * .014, 0);
      c.lineTo(R * 1.1 * Math.cos(half), -R * 1.1 * Math.sin(half) + R * .006);
      c.lineTo(R * 1.3, 0);
      c.lineTo(R * 1.1 * Math.cos(half), R * 1.1 * Math.sin(half) - R * .006);
      c.closePath();
    };
    c.save(); wedge(); c.clip();
    c.save(); c.rotate(-k * Math.PI / 4); under(c, R, rec); c.restore();
    const taken = [], rand = rng(90 + k * 17), few = rec.tops.length;
    for (const t of sorted(rec.tops)) place(t, TOP[t].n < 2 ? 1 : Math.max(1, Math.round(TOP[t].n / (few > 3 ? 7 : 4.6))), rand, taken, half);
    taken.forEach(p => put(c, R, p));
    if (rec.miel) { c.save(); c.rotate(-k * Math.PI / 4); honey(c, R); c.restore(); }
    c.restore();
    return cv;
  }

  function layer(size, fn) {
    const cv = make(size), c = cv.getContext('2d');
    c.translate(size / 2, size / 2); fn(c, size / 2);
    return cv;
  }

  return { TOP, rng, make, blob, sprite, place, put, crust, sauce, cheese, honey, full, slice, layer };
})();
