{
/* =====================================================================
   À MODIFIER : la carte, les extras, les ingrédients et les horaires.
   Les dessins se mettent à jour tout seuls à partir de "tops".
   ===================================================================== */
const MENU = [
  { id: 'reine', name: 'La Reine', price: 11.5, base: 'tomate', tops: ['jambon', 'champignon', 'olive'], desc: 'Tomate, mozza, jambon, champignons, olives' },
  { id: 'marguerite', name: 'La Marguerite', price: 9.5, base: 'tomate', vege: 1, tops: ['basilic'], n: { basilic: 9 }, desc: 'Tomate, mozza, basilic. Rien à cacher' },
  { id: 'chaude', name: 'La Chaude', price: 12, base: 'tomate', tops: ['chorizo', 'poivron', 'oignon'], desc: 'Tomate, mozza, chorizo, poivrons, oignons' },
  { id: 'chouchoute', name: 'La Chouchoute', price: 12.5, base: 'creme', vege: 1, miel: 1, tops: ['chevre', 'noix'], desc: 'Crème, mozza, chèvre, miel, noix' },
  { id: 'jardin', name: 'Le Jardin', price: 11.5, base: 'tomate', vege: 1, tops: ['tomate', 'poivron', 'champignon', 'olive', 'basilic'], desc: 'Tomate, mozza, tomates cerises, poivrons, champignons, olives, basilic' },
  { id: 'dimanche', name: 'La Dimanche soir', price: 12.5, base: 'tomate', tops: ['boeuf', 'oignon', 'oeuf'], desc: 'Tomate, mozza, bœuf haché, oignons, un œuf au milieu' },
  { id: 'montagne', name: 'La Montagnarde', price: 13, base: 'creme', tops: ['patate', 'lardon', 'oignon'], desc: 'Crème, raclette, pommes de terre, lardons, oignons' },
  { id: 'interdite', name: 'L’Interdite', price: 12, base: 'tomate', tops: ['jambon', 'ananas'], desc: 'Tomate, mozza, jambon, ananas. On ne pose pas de questions' },
  { id: 'fromages', name: 'La Quatre fromages', price: 12.5, base: 'creme', vege: 1, tops: ['bleu', 'chevre', 'parmesan'], desc: 'Crème, mozza, gorgonzola, chèvre, parmesan' },
  { id: 'port', name: 'Le Vieux Port', price: 11, base: 'tomate', tops: ['anchois', 'olive', 'capre'], desc: 'Tomate, mozza, anchois, olives, câpres' },
  { id: 'roquette', name: 'La Bien Habillée', price: 13.5, base: 'tomate', tops: ['cru', 'roquette', 'parmesan'], desc: 'Tomate, mozza, jambon cru, roquette, parmesan' },
  { id: 'marinara', name: 'La Toute Simple', price: 8, base: 'tomate', vege: 1, cheese: false, tops: ['ail', 'origan', 'basilic'], desc: 'Tomate, ail, origan, basilic, huile d’olive. Sans fromage' }
];
const EXTRAS = [
  ['tiramisu', 'Tiramisu maison', 5], ['mousse', 'Mousse au chocolat', 4.5],
  ['panna', 'Panna cotta, fruits rouges', 4.5], ['salade', 'Petite salade du jour', 4],
  ['citron', 'Citronnade maison', 3.5], ['eau', 'Eau pétillante, 1 litre', 3]
];
const START = 8; // prix de la pizza nue
const ING = [
  // clé, nom affiché, prix, début de nom, fin de nom
  ['chorizo', 'Chorizo', 1.5, 'Chori', 'choriette'], ['jambon', 'Jambon', 1.5, 'Jambo', 'jambonette'],
  ['champignon', 'Champignons', 1, 'Champi', 'champinelle'], ['tomate', 'Tomates cerises', 1, 'Toma', 'tomatine'],
  ['olive', 'Olives', .5, 'Oli', 'olivette'], ['poivron', 'Poivrons', 1, 'Poivro', 'poivronnade'],
  ['oignon', 'Oignons', .5, 'Oigno', 'oignonnette'], ['chevre', 'Chèvre', 1.5, 'Chèvro', 'chevrotte'],
  ['oeuf', 'Œuf', 1, 'Coco', 'cocotte'], ['lardon', 'Lardons', 1.5, 'Lardo', 'lardonnette'],
  ['roquette', 'Roquette', 1, 'Roque', 'roquettine'], ['basilic', 'Basilic', .5, 'Basi', 'basilette'],
  ['anchois', 'Anchois', 1.5, 'Ancho', 'anchoyade'], ['ananas', 'Ananas', 1, 'Nana', 'nanette']
];
// 0 = dimanche. Heures décimales : 18.5 = 18 h 30
const HOURS = { 0: [[18.5, 22]], 1: [], 2: [[18.5, 22]], 3: [[18.5, 22]], 4: [[18.5, 22]], 5: [[11.75, 14], [18.5, 23]], 6: [[11.75, 14], [18.5, 23]] };
const PHONE = '04 65 71 23 45';

/* ---------- outils ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const eur = n => n.toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + '\u00A0€';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const PLUS = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v16M2 10h16"/></svg>';
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
const byId = Object.fromEntries(MENU.map((p, i) => [p.id, Object.assign(p, { seed: i * 3 })]));

/* ---------- coulures de sauce et de fromage ---------- */
document.querySelectorAll('.drip').forEach(svg => {
  const r = Pizza.rng(+svg.dataset.seed), W = 3000;
  let x = -20, d = 'M-20 -120V22';
  while (x < W) {
    const w = 34 + r() * 46, len = 38 + r() ** 2 * 84, g = 26 + r() * 40;
    d += `V${len}a${w / 2} ${w / 2} 0 0 0 ${w} 0V${14 + g / 2}a${g / 2} ${g / 2} 0 0 1 ${g} 0`;
    x += w + g;
  }
  svg.firstElementChild.setAttribute('d', d + 'V-120Z');
});

/* ---------- titre en pâte à pizza ---------- */
{
  const h = $('h1'), t = h.textContent; let i = 0;
  h.setAttribute('aria-label', t);
  h.innerHTML = t.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(l => `<span class="l" style="--i:${i++}">${l}</span>`).join('')}</span>`).join(' ');
}

/* ---------- la commande ---------- */
let cart = store('basile-cart') || {};
const count = () => Object.values(cart).reduce((s, l) => s + l.q, 0);
const sumUp = () => Object.values(cart).reduce((s, l) => s + l.q * l.price, 0);

function renderCart() {
  store('basile-cart', cart);
  const n = count();
  $('cartN').textContent = n;
  $('cartBtn').setAttribute('aria-label', `Ma commande, ${n} article${n > 1 ? 's' : ''}`);
  $('empty').hidden = n > 0; $('pay').hidden = !n;
  $('total').textContent = eur(sumUp());
  $('lines').innerHTML = Object.entries(cart).map(([id, l]) => `<li>
    <h3>${esc(l.name)}</h3><b>${eur(l.price * l.q)}</b>${l.desc ? `<p>${esc(l.desc)}</p>` : ''}
    <div class="qty"><button type="button" data-q="-1" data-id="${esc(id)}" aria-label="Enlever ${esc(l.name)}">−</button><span>${+l.q}</span><button type="button" data-q="1" data-id="${esc(id)}" aria-label="Ajouter ${esc(l.name)}">+</button></div></li>`).join('');
}
function add(id, name, price, desc, from) {
  (cart[id] ??= { name, price, desc, q: 0 }).q++;
  renderCart(); fly(from);
}
/* la pizza vole jusqu'au panier : deux axes, deux courbes, donc un arc */
function fly(src) {
  const btn = $('cartBtn'), bump = () => btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12) rotate(-3deg)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' });
  if (!src || calm.matches) return bump();
  const a = src.getBoundingClientRect(), b = btn.getBoundingClientRect(), S = 130;
  const c = Pizza.make(S * 2); c.getContext('2d').drawImage(src, 0, 0, S * 2, S * 2); c.style.width = c.style.height = S + 'px';
  const w = document.createElement('div'); w.className = 'fly'; w.append(c); document.body.append(w);
  const x0 = a.x + a.width / 2 - S / 2, y0 = a.y + a.height / 2 - S / 2, x1 = b.right - 24 - S / 2, y1 = b.y + b.height / 2 - S / 2;
  w.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], { duration: 680, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' });
  c.animate([{ transform: `translateY(${y0}px) scale(1.2)` }, { transform: `translateY(${y1}px) scale(.16) rotate(400deg)` }], { duration: 680, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'both' })
    .finished.then(() => { w.remove(); bump(); });
}

const dlg = $('ticket');
$('cartBtn').onclick = () => { fillSlots(); dlg.showModal(); };
$('tkX').onclick = $('toMenu').onclick = () => dlg.close();
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
$('lines').onclick = e => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const { id, q } = b.dataset, l = cart[id];
  l.q += +q; if (l.q < 1) delete cart[id];
  renderCart();
  ([...$('lines').querySelectorAll('[data-q]')].find(x => x.dataset.id === id && x.dataset.q === q) || $('tkX')).focus();
};
$('copy').onclick = async () => {
  const txt = [...Object.values(cart).map(l => `${l.q} × ${l.name}${l.desc ? ` (${l.desc})` : ''}`), `Total : ${eur(sumUp())}`, `Retrait : ${$('slot').selectedOptions[0]?.text || ''}`].join('\n');
  let ok = true;
  try { await navigator.clipboard.writeText(txt); } catch { ok = false; }
  $('copy').textContent = ok ? 'C’est copié' : 'Copie bloquée par le navigateur';
  setTimeout(() => $('copy').textContent = 'Copier la commande', 2200);
};

/* ---------- horaires ---------- */
const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const hh = h => { const m = Math.round(h % 1 * 60); return Math.floor(h) + ' h' + (m ? ' ' + String(m).padStart(2, '0') : ''); };
function clock() {
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60, day = d.getDay();
  const cur = HOURS[day].find(([a, b]) => h >= a && h < b), el = $('now');
  let msg;
  if (cur) msg = `C’est ouvert, jusqu’à ${hh(cur[1])}`;
  else for (let i = 0; i < 8 && !msg; i++) {
    const n = HOURS[(day + i) % 7].find(([a]) => i || a > h);
    if (n) msg = `C’est fermé, on rouvre ${i === 0 ? 'aujourd’hui' : i === 1 ? 'demain' : JOURS[(day + i) % 7].toLowerCase()} à ${hh(n[0])}`;
  }
  el.textContent = msg; el.classList.toggle('on', !!cur);
  $('plaque').textContent = cur ? 'Ouvert' : 'Fermé';
  $('hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<div${i === day ? ' class="today"' : ''}><dt>${JOURS[i]}</dt><dd>${HOURS[i].map(([a, b]) => `${hh(a)} à ${hh(b)}`).join(', ') || 'On dort'}</dd></div>`).join('');
}
function fillSlots() {
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60, sel = $('slot'), was = sel.value;
  let out = [];
  for (let i = 0; i < 8 && !out.length; i++) {
    const day = (d.getDay() + i) % 7, lab = i === 0 ? 'Aujourd’hui' : i === 1 ? 'Demain' : JOURS[day];
    for (const [a, b] of HOURS[day]) for (let t = a + .25; t <= b - .25; t += .25) if (i || t > h + .33) out.push(`${lab}, ${hh(t)}`);
  }
  sel.innerHTML = out.map(o => `<option>${o}</option>`).join('');
  if (out.includes(was)) sel.value = was;
}
clock(); setInterval(clock, 30000);

/* ---------- la roue : une pizza, huit parts, une décision ---------- */
{
  const wheel = $('wheel'), turn = $('turn'), strings = $('strings'), RR = innerWidth < 700 ? 480 : 760;
  const parts = MENU.slice(0, 8), els = [];
  parts.forEach((p, k) => {
    const c = Pizza.slice(RR, k, p);
    c.style.width = 51 + '%'; c.style.height = 'auto';
    turn.append(c); els.push(c);
  });
  const seat = (c, k, pop) => c.style.transform = `translateY(-50%) rotate(${k * 45}deg) translateX(${pop}%)`;
  els.forEach((c, k) => {
    seat(c, k, 0);
    if (!calm.matches) c.animate([
      { transform: `translateY(-50%) rotate(${k * 45 + 70}deg) translateX(${130}%)`, opacity: 0 },
      { transform: `translateY(-50%) rotate(${k * 45}deg) translateX(0%)`, opacity: 1 }
    ], { duration: 900, delay: 350 + k * 70, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
  });

  let ang = 12, vel = calm.matches ? 0 : 7, mode = 'idle', goal = 0, sel = -1, pop = 0, popV = 0, popTo = 0, last = 0, on = true, raf = 0;
  const where = () => matchMedia('(max-width:900px)').matches ? 270 : 180;

  /* les fils de fromage entre la part tirée et ses voisines */
  function cheese() {
    if (pop < .4) { strings.innerHTML = ''; return; }
    /* repère d'un bord : u le long du bord, v en travers. Voisine en v = 0, part tirée en v = -gap */
    const d = pop * 1.02, h = Math.PI / 8, gap = d * Math.sin(h), out = [];
    const n = x => x.toFixed(2);
    for (const s of [-1, 1]) {
      const Q = (u, v) => `${n(u * Math.cos(h) - v * Math.sin(h))} ${n(s * (u * Math.sin(h) + v * Math.cos(h)))}`;
      for (const [r, w, lean] of [[30, 1.3, 3], [43, 2, 5], [50, 1, 2], [64, 1.7, 5], [77, 1.4, 3]]) {
        const thin = Math.max(.4, w * .7 * (1 - pop / 21)), a = r, b = r + lean, m = (a + b) / 2;
        out.push(`M${Q(a - w, 1)}C${Q(a - w * .3, -gap * .3)} ${Q(m - thin, -gap * .35)} ${Q(m - thin, -gap * .5)}S${Q(b - w * .4, -gap * .8)} ${Q(b - w, -gap - 1)}L${Q(b + w, -gap - 1)}C${Q(b + w * .4, -gap * .8)} ${Q(m + thin, -gap * .65)} ${Q(m + thin, -gap * .5)}S${Q(a + w * .3, -gap * .3)} ${Q(a + w, 1)}Z`);
      }
    }
    strings.innerHTML = `<path transform="rotate(${sel * 45})" fill="#FFDF95" d="${out.join('')}"/>`;
  }
  function step(dt) {
    if (mode === 'free') {
      vel *= Math.exp(-dt * .95); ang += vel * dt;
      if (Math.abs(vel) < 55) {
        const w = where(), ahead = ang + vel * .45;
        const k = Math.round((w - ahead) / 45); goal = w - k * 45; sel = ((k % 8) + 8) % 8; mode = 'snap';
      }
    } else if (mode === 'snap') {
      vel += ((goal - ang) * 38 - vel * 11) * dt; ang += vel * dt;
      if (Math.abs(goal - ang) < .15 && Math.abs(vel) < 1.5) { ang = goal; vel = 0; mode = 'rest'; popTo = 19; tell(); }
    } else if (mode === 'idle') ang += vel * dt;
    popV += ((popTo - pop) * 210 - popV * 17) * dt; pop += popV * dt;
    if (popTo === 0 && pop < .2) pop = popV = 0;
  }
  function frame(t) {
    raf = 0;
    let dt = clamp((t - last) / 1000, 0, 1); last = t;
    for (; dt > 0; dt -= .008) step(Math.min(dt, .008)); // petits pas fixes : même vitesse sur tous les écrans
    turn.style.transform = `rotate(${ang}deg)`;
    if (sel >= 0) seat(els[sel], sel, pop);
    cheese();
    const still = mode === 'rest' && Math.abs(popV) < .05 && Math.abs(popTo - pop) < .05 || mode === 'idle' && !vel;
    if ((on || mode !== 'idle') && !still) go();
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function let0() { if (sel >= 0 && pop) { seat(els[sel], sel, 0); } pop = popV = popTo = 0; strings.innerHTML = ''; }
  function spin(v) {
    let0();
    if (calm.matches) { sel = Math.floor(Math.random() * 8); ang = where() - sel * 45; vel = 0; mode = 'rest'; pop = popTo = 19; tell(); go(); return; }
    vel = v; mode = 'free'; last = performance.now(); go();
    $('pick').innerHTML = '<strong>Suspense…</strong><span>Personne ne triche, je surveille.</span>';
  }
  function tell() {
    const p = parts[sel], b = $('pick');
    b.innerHTML = `<strong>Ce sera ${esc(p.name.replace(/^L/, 'l'))}</strong><span>${esc(p.desc)}</span><button class="btn red" type="button">Ajouter, ${eur(p.price)}</button>`;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    b.querySelector('button').onclick = () => add(p.id, p.name, p.price, '', flySrc(b, p));
  }
  /* la part choisie s'envole depuis la bulle */
  function flySrc(b, p) { const c = Pizza.full(260, p); c.getBoundingClientRect = () => b.getBoundingClientRect(); return c; }

  $('spin').onclick = () => {
    /* sur petit écran la pizza est sous le bouton : on descend la montrer */
    if (where() === 270) $('pick').parentElement.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    spin(760 + Math.random() * 620);
  };

  /* on peut aussi l'attraper et la lancer */
  let grab = null;
  const angle = e => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.y - r.height / 2, e.clientX - r.x - r.width / 2) * 180 / Math.PI; };
  wheel.onpointerdown = e => { if (e.button) return; wheel.setPointerCapture(e.pointerId); let0(); mode = 'drag'; grab = { a: angle(e), t: e.timeStamp, v: 0, moved: 0 }; go(); };
  wheel.onpointermove = e => {
    if (!grab) return;
    const a = angle(e); let d = a - grab.a; d = ((d + 540) % 360) - 180;
    const dt = Math.max(1, e.timeStamp - grab.t) / 1000;
    ang += d; grab.v = grab.v * .7 + d / dt * .3; grab.moved += Math.abs(d); grab.a = a; grab.t = e.timeStamp;
  };
  const drop = e => {
    if (!grab) return;
    const g = grab; grab = null;
    if (e.type === 'pointercancel') { mode = 'free'; vel = 60; return go(); }
    const v = e.timeStamp - g.t > 90 ? 0 : g.v;
    spin(clamp(Math.abs(v) < 60 ? (v < 0 ? -60 : 60) : v, -1700, 1700));
  };
  wheel.onpointerup = wheel.onpointercancel = drop;

  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { last = performance.now(); go(); } }).observe(wheel);
  go();

  /* miettes, feuilles et olives perdues sur la nappe ; elles suivent un peu la souris */
  const junk = [['basilic', 52, 4, 86, 20], ['olive', 24, 41, 13, 4], ['tomate', 34, 45, 90, 2], ['basilic', 44, 57, 92, 5], ['olive', 22, 55, 7, 1], ['champignon', 38, 97, 8, 2]];
  junk.forEach(([k, s, x, y, rot], i) => {
    const im = Pizza.sprite(k, i % 4, s), c = Pizza.make(im.width);
    c.getContext('2d').drawImage(im, 0, 0);
    Object.assign(c.style, { left: x + '%', top: y + '%', width: im.width / 1.5 + 'px', transform: `translate(-50%,-50%) rotate(${rot * 20}deg)` });
    $('cloth').append(c);
  });
  const bits = [...$('cloth').children];
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calm.matches) $('accueil').addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    bits.forEach((c, i) => c.style.translate = `${x * (14 + i * 9)}px ${y * (14 + i * 9)}px`);
  });
}

/* Basile suit la souris du regard */
addEventListener('pointermove', e => {
  for (const m of document.querySelectorAll('.masc,.big')) {
    const r = m.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
    const a = Math.atan2(e.clientY - r.y - r.height / 2, e.clientX - r.x - r.width / 2);
    m.style.setProperty('--px', Math.cos(a) * 5 + 'px'); m.style.setProperty('--py', Math.sin(a) * 5 + 'px');
  }
}, { passive: true });

/* ---------- la carte ---------- */
$('grid').innerHTML = MENU.map(p => `<article class="pz" id="pz-${p.id}"><div class="im"><canvas width="560" height="560" aria-hidden="true"></canvas></div>
  <h3>${p.name}</h3><p>${p.desc}</p><div class="buy"><b>${eur(p.price)}</b><button class="plus" type="button" data-id="${p.id}" aria-label="Ajouter ${p.name}">${PLUS}</button></div></article>`).join('');
{
  const todo = [...MENU];
  const paint = () => {
    const p = todo.shift(); if (!p) return;
    document.querySelector(`#pz-${p.id} canvas`).getContext('2d').drawImage(Pizza.full(560, p), 0, 0);
    setTimeout(paint, 12);
  };
  paint();
}
$('grid').onclick = e => {
  const b = e.target.closest('.plus'); if (!b) return;
  const p = byId[b.dataset.id]; add(p.id, p.name, p.price, '', b.closest('.pz').querySelector('canvas'));
};
$('tabs').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  for (const x of $('tabs').children) x.setAttribute('aria-pressed', x === b);
  const f = b.dataset.f;
  MENU.forEach(p => $('pz-' + p.id).hidden = !(f === 'all' || f === p.base || f === 'vege' && p.vege));
};
$('extras').innerHTML = EXTRAS.map(([id, n, p]) => `<li><span>${n}</span><b>${eur(p)}</b><button class="plus" type="button" data-id="${id}" aria-label="Ajouter ${n}">${PLUS}</button></li>`).join('');
$('extras').onclick = e => {
  const b = e.target.closest('.plus'); if (!b) return;
  const [id, n, p] = EXTRAS.find(x => x[0] === b.dataset.id); add(id, n, p, '');
};

/* ---------- compose ta pizza ---------- */
{
  const cv = $('mine'), c = cv.getContext('2d'), S = cv.width, R = S / 2 * .97;
  const saved = store('basile-mine') || {};
  const ok = k => ING.some(i => i[0] === k);
  let base = saved.base === 'creme' ? 'creme' : 'tomate', picked = (Array.isArray(saved.picked) ? saved.picked : ['champignon', 'olive', 'basilic']).filter(ok);
  let pieces = [], raf = 0, seed = 1;
  const under = Object.fromEntries(['tomate', 'creme'].map(b => [b, Pizza.layer(S, x => { Pizza.crust(x, R); Pizza.sauce(x, R, b); Pizza.cheese(x, R); })]));

  function drop(k, delay = 0) {
    const live = pieces.filter(p => !p.out), t0 = performance.now() + delay;
    Pizza.place(k, Pizza.TOP[k].n, Pizza.rng(seed++ * 71), live).forEach((p, i) => { p.t = calm.matches ? -9999 : t0 + i * 32; pieces.push(p); });
  }
  function draw(now) {
    raf = 0; let busy = false;
    c.clearRect(0, 0, S, S); c.drawImage(under[base], 0, 0);
    c.save(); c.translate(S / 2, S / 2);
    pieces = pieces.filter(p => !(p.out && now - p.out > 260));
    for (const p of pieces) {
      let k = 1, a = 1;
      if (p.out) { const u = clamp((now - p.out) / 260); k = 1 + u * .7; a = 1 - u; busy = true; }
      else {
        const u = (now - p.t) / 330;
        if (u < 0) { busy = true; continue; }
        if (u < 1) { k = 1 + (1 - u * u) * 1.5; a = clamp(u * 4); busy = true; }           // chute
        else if (u < 2) { const v = u - 1; k = 1 - Math.sin(v * Math.PI * 2) * .13 * (1 - v); busy = true; } // rebond
      }
      c.globalAlpha = a; Pizza.put(c, R, p, k);
    }
    c.restore();
    if (busy) go();
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(draw); };

  const ingr = k => ING.find(i => i[0] === k);
  const price = () => START + picked.reduce((s, k) => s + ingr(k)[2], 0);
  const name = () => {
    const n = picked.length;
    if (!n) return 'La Toute Nue';
    if (n > 6) return 'La Grosse Totale';
    if (n === 1) return 'La ' + ingr(picked[0])[4].replace(/^./, m => m.toUpperCase());
    return 'La ' + ingr(picked[0])[3] + '-' + ingr(picked[n - 1])[4];
  };
  const say = {
    ananas: 'De l’ananas, donc. Je suis une feuille de basilic, je ne juge personne.', basilic: 'Hé, c’est ma cousine.', chorizo: 'Ça va piquer un peu. Juste ce qu’il faut.',
    oeuf: 'Un œuf au milieu, comme à la maison.', anchois: 'Tu fais partie des rares courageux.', chevre: 'Le chèvre fond, moi aussi.', roquette: 'De la verdure. Ta mère sera fière.',
    lardon: 'Personne n’a jamais regretté des lardons.', champignon: 'Coupés ce matin, promis.', olive: 'Attention, les nôtres ont parfois un noyau rebelle.', jambon: 'Un classique. On respecte.',
    poivron: 'Trois couleurs, comme les feux du carrefour.', oignon: 'Prévois un chewing-gum.', tomate: 'De la tomate sur la tomate. Logique.'
  };
  function sync(msg) {
    store('basile-mine', { base, picked });
    $('myName').textContent = name(); $('myPrice').textContent = eur(price());
    for (const b of $('chips').children) b.setAttribute('aria-pressed', picked.includes(b.dataset.k));
    for (const b of $('base').children) b.setAttribute('aria-pressed', b.dataset.b === base);
    const o = $('opinion'); o.textContent = msg;
    o.classList.remove('pop'); void o.offsetWidth; o.classList.add('pop');
  }
  $('chips').innerHTML = ING.map(([k, n, p]) => `<button type="button" data-k="${k}" aria-pressed="false"><canvas width="72" height="72" aria-hidden="true"></canvas>${n}</button>`).join('');
  for (const b of $('chips').children) {
    const im = Pizza.sprite(b.dataset.k, 1, 40);
    b.firstElementChild.getContext('2d').drawImage(im, im.width * .15, im.width * .15, im.width * .7, im.width * .7, 0, 0, 72, 72);
  }
  $('chips').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k;
    if (picked.includes(k)) {
      picked = picked.filter(x => x !== k);
      const t = performance.now(); pieces.forEach(p => { if (p.kind === k && !p.out) p.out = t; });
      sync(picked.length ? 'On l’enlève. Aucun problème, aucune question.' : 'Toute nue. C’est un style.');
    } else {
      picked.push(k); drop(k);
      sync(picked.length === 7 ? 'Il va falloir une plus grande boîte.' : picked.length > 9 ? 'Là, c’est plus une pizza, c’est un frigo.' : say[k]);
    }
    go();
  };
  $('base').onclick = e => { const b = e.target.closest('button'); if (!b) return; base = b.dataset.b; sync(base === 'creme' ? 'Base crème. Tout en douceur.' : 'Base tomate. L’originale.'); go(); };
  $('addMine').onclick = () => {
    const list = [base === 'creme' ? 'Crème' : 'Tomate', 'mozza', ...picked.map(k => ingr(k)[1].toLowerCase())].join(', ');
    add('mine-' + base + '-' + [...picked].sort().join('-'), name(), price(), list, cv);
  };
  sync('Alors, on met quoi dessus ?');
  c.drawImage(under[base], 0, 0);
  /* les ingrédients de départ tombent quand la planche arrive à l'écran */
  if (calm.matches) { picked.forEach(k => drop(k)); go(); }
  else {
    picked.forEach(k => drop(k)); pieces.forEach(p => p.t = -9999); draw(performance.now());
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); const t = performance.now() + 150; pieces.forEach((p, i) => p.t = t + i * 32); go(); } }, { threshold: .45 });
    io.observe(cv);
  }
}

/* ---------- en cuisine : la pizza se fait au rythme du défilement ---------- */
{
  const cv = $('cook'), c = cv.getContext('2d'), S = cv.width, R = S / 2 * .8, steps = $('steps'), fl = $('flames');
  fl.innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="transform:rotate(${i * 22.5}deg)"><svg viewBox="0 0 60 90"><path d="M30 90C2 84-2 58 12 40c2 8 6 10 9 10C16 28 26 12 36 0c-2 16 6 22 12 32 12 20 8 52-18 58Z" fill="${i % 2 ? '#FF7A1A' : '#F4511E'}"/><path d="M30 90c-14-4-16-20-7-32 2 6 5 7 7 7-2-10 2-18 6-24 0 9 5 14 7 20 4 13 0 26-13 29Z" fill="#FFC72E"/></svg></i>`).join('');
  const L = fn => Pizza.layer(S, x => fn(x));
  const raw = L(x => Pizza.crust(x, R, 0)), done = L(x => Pizza.crust(x, R, 1)), red = L(x => Pizza.sauce(x, R)), mozR = L(x => Pizza.cheese(x, R, 0)), mozC = L(x => Pizza.cheese(x, R, 1));
  const ball = L(x => {
    const g = x.createRadialGradient(-R * .3, -R * .34, R * .1, 0, 0, R);
    g.addColorStop(0, '#FFF9E8'); g.addColorStop(.65, '#F9E5BD'); g.addColorStop(1, '#D9B477');
    Pizza.blob(x, R * .97, Pizza.rng(4), .03, 20); x.fillStyle = g; x.fill();
  });
  const tops = [], r = Pizza.rng(9);
  for (const [k, n] of [['champignon', 8], ['chorizo', 8], ['olive', 8], ['basilic', 5]]) Pizza.place(k, n, r, tops);
  const tmp = Pizza.make(S), tc = tmp.getContext('2d');
  const ease = x => 1 - (1 - x) ** 3;
  let lastP = -1;

  function paint(p) {
    const a = ease(clamp(p * 1.7 - .1)), b = clamp((p - 1) * 1.8), m = clamp((p - 2) * 1.8), f = clamp((p - 3) * 1.9);
    c.clearRect(0, 0, S, S);
    const layer = (im, al) => { if (al > 0) { c.globalAlpha = al; c.drawImage(im, -S / 2, -S / 2); c.globalAlpha = 1; } };
    c.save(); c.translate(S / 2, S / 2);
    const k = .36 + a * .64; c.scale(k * (1 + (1 - a) * a * .35), k * (1 - (1 - a) * a * .2)); c.rotate(p * .9);
    layer(ball, 1); layer(raw, clamp(a * 1.6 - .4)); layer(done, f);
    if (b > 0) {
      /* la spirale de la louche découvre la sauce */
      tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, S, S);
      tc.beginPath();
      const turns = 4.2, N = 160;
      for (let i = 0; i <= N * b; i++) { const u = i / N, th = u * turns * Math.PI * 2, q = u * R * .86; tc.lineTo(S / 2 + Math.cos(th) * q, S / 2 + Math.sin(th) * q); }
      tc.lineWidth = R * .25; tc.lineCap = tc.lineJoin = 'round'; tc.strokeStyle = '#000'; tc.stroke();
      tc.globalCompositeOperation = 'source-in'; tc.drawImage(red, 0, 0);
      layer(tmp, 1);
    }
    const mz = clamp(m * 2.4);
    if (mz > 0) { c.save(); const z = .82 + .18 * ease(mz); c.scale(z, z); layer(mozR, mz * (1 - f * .999)); layer(mozC, f); c.restore(); }
    tops.forEach((t, i) => {
      const u = clamp((m - .3 - i / tops.length * .5) * 6); if (!u) return;
      c.globalAlpha = clamp(u * 2); Pizza.put(c, R, t, 1 + (1 - u) ** 2 * 1.3); c.globalAlpha = 1;
    });
    c.restore();
    fl.style.setProperty('--f', calm.matches ? (f > .5 ? 1 : 0) : ease(f));
  }
  const scroll = () => {
    const b = steps.getBoundingClientRect(), line = innerWidth <= 760 ? innerHeight * .8 : innerHeight * .62;
    const p = clamp((line - b.top) / (b.height / 4), 0, 4);
    if (Math.abs(p - lastP) > .002) { lastP = p; paint(p); }
  };
  let q = 0;
  addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; scroll(); }); }, { passive: true });
  addEventListener('resize', scroll);
  scroll();
}

renderCart(); fillSlots();
}
