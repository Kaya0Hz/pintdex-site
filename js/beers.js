{
// Same colors per beer type as the app (beer_card_colors.dart).
const TYPES = {
  IPA: ['#5F9A2C', '#B08AE0'], Lager: ['#42617F', '#93A9BB'], Stout: ['#3D2616', '#C08D52', '#9A6530'], Sour: null,
  Pilsner: ['#D6B52C', '#8FB552'], Ale: ['#B03A28', '#D9A441'], Porter: ['#6A2230', '#D29A72', '#8E2F42'], Wheat: ['#D8BF8C', '#D8A94A'], Amber: ['#D8841F', '#DD6A30'],
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const cols = (a, b) => [0, 1, 2].map(i => [a[i], b[i], 1]);
const invert = m => {
  const c = (r, k) => { const [a, b] = [0, 1, 2].filter(i => i !== r), [d, e] = [0, 1, 2].filter(i => i !== k); return ((r + k) % 2 ? -1 : 1) * (m[a][d] * m[b][e] - m[a][e] * m[b][d]); };
  const det = [0, 1, 2].reduce((s, k) => s + m[0][k] * c(0, k), 0);
  return [0, 1, 2].map(r => [0, 1, 2].map(k => c(k, r) / det));
};
const base = purple => invert(cols(rgb(purple), rgb('#8C9E2E')));
const matrix = (a, b, purple = '#8033A8') => { const from = base(purple), to = cols(rgb(a), rgb(b)); return [0, 1, 2].map(r => [0, 1, 2].map(k => to[r].reduce((s, v, i) => s + v * from[i][k], 0).toFixed(4)).join(' ') + ' 0 0').join(' ') + ' 0 0 0 1 0'; };
const vivid = h => { const c = rgb(h), m = Math.max(...c); return m < .72 ? dim(h, .72 / m) : h; };
const dim = (h, f) => '#' + rgb(h).map(v => Math.round(v * f * 255).toString(16).padStart(2, '0')).join('');

document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" aria-hidden="true" style="position:absolute">' + Object.entries(TYPES).filter(([, c]) => c).map(([n, [a, b, p]]) =>
  `<filter id="b-${n}" color-interpolation-filters="sRGB"><feColorMatrix values="${matrix(a, b)}"/></filter><filter id="p-${n}" color-interpolation-filters="sRGB"><feColorMatrix values="${matrix(p || a, b)}"/></filter><filter id="w-${n}" color-interpolation-filters="sRGB"><feColorMatrix values="${matrix(a, b, '#5C2478')}"/></filter><filter id="m-${n}" color-interpolation-filters="sRGB"><feColorMatrix values="${matrix(vivid(p || a), b, '#6600F0')}"/></filter>`).join('') + '</svg>');

const day = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const money = n => '$' + n.toFixed(2);
const SCORES = ['sweet', 'bitter', 'body', 'acidity', 'overall'];
const label = f => (f[0].toUpperCase() + f.slice(1)).replace('_', ' ');
const today = day(new Date());
const SPOTS = [[34, 446, -.05], [158, 456, .035], [274, 436, -.03]];

function beerCard(b, turn = 0) {
  const c = TYPES[b.type], tint = k => c ? `filter:url(#${k}-${b.type})` : '', el = document.createElement('article');
  el.className = 'beer';
  el.b = b;
  el.style.cssText = `--title:${b.type === 'Stout' || b.type === 'Porter' ? '#ebdcbb' : '#1f1410'};--value:${c ? c[1] : '#96c11f'};--label:${dim(c ? c[1] : '#96c11f', .82)}`;
  el.innerHTML = `
  <svg class="string" viewBox="0 0 420 82" aria-hidden="true"><g fill="none"><path stroke="#0a0908" stroke-opacity=".55" stroke-width="7" transform="translate(2 6)"/><path stroke="#8d7650" stroke-width="5.4"/><path stroke="#c9ae7c" stroke-width="2" stroke-dasharray="6 6"/></g></svg>
  <div class="board"><div class="card"><i class="edge l"></i><i class="edge r"></i>
  <div class="face front">
    <img class="a" style="--l:-8;--t:10;--w:435;--h:108;rotate:-.05rad;${tint('b')}" src="assets/img/banner.webp" alt="">
    <div class="a mid name" style="--l:${b.fav ? 80 : 56};--t:44;--w:${b.fav ? 280 : 310};--h:50;rotate:-.05rad"><span></span></div>
    ${b.fav ? '<img class="a fit" style="--l:36;--t:26;--w:38;--h:38" src="assets/img/heart.webp" alt="">' : ''}
    <img class="a" style="--l:36;--t:140;--w:148;--h:272;object-fit:cover" src="assets/img/can.webp" alt=""><img class="a" style="--l:20;--t:124;--w:180;--h:304" src="assets/img/frame.webp" alt="">
    <dl class="a facts" style="--l:208;--t:140;--w:196;--h:270">
      <div><dt>Type:</dt> <dd>${b.type}</dd></div>${b.abv ? `<div><dt>ABV:</dt> <dd>${b.abv}</dd></div><div><dt>IBU:</dt> <dd>${b.ibu}</dd></div>` : ''}
      <img src="assets/img/line.webp" alt="" style="${tint('p')}">
      ${b.brewery ? `<div class="two"><dt>Brewery:</dt> <dd>${b.brewery}</dd></div>` : ''}
      <div class="two"><dt>Last had:</dt> <dd>${b.drinks[0]}</dd></div>
    </dl>
    ${b.flavors.map((f, i) => `<figure class="a flavor" style="--l:${SPOTS[i][0]};--t:${SPOTS[i][1]};--w:${i === 2 ? 112 : 104};--h:100;rotate:${SPOTS[i][2]}rad"><img src="assets/flavors/${f}.webp" alt=""><figcaption>${label(f)}</figcaption></figure>`).join('')}
    <div class="paint" style="${tint('p')}"><img class="a" style="--l:10;--t:555;--w:162;--h:70" src="assets/img/ticket.webp" alt=""><img class="a" style="--l:248;--t:555;--w:162;--h:70;rotate:.15rad" src="assets/img/stub.webp" alt=""><div class="rail"></div></div>
    <div class="a mid stencil count" style="--l:69;--t:562;--w:86;--h:56;rotate:-.1rad;--f:36"></div>
    <div class="a mid stencil" style="--l:262;--t:564;--w:74;--h:54;--f:${b.scores.overall > 9 ? 25 : 28}">${b.scores.overall}/10</div>
    <button type="button" data-drink class="a mid key" style="--l:22;--t:634;--w:130;--h:44">DRINK</button>
    <button type="button" data-flip class="a mid key" style="--l:268;--t:634;--w:130;--h:44">FLIP</button>
  </div>
  <div class="face back">
    <img class="a" style="--l:30;--t:12;--w:360;--h:80;${tint('w')}" src="assets/img/wood.webp" alt="">
    <h4 class="a mid" style="--l:30;--t:14;--w:360;--h:80;--f:23">BEER SCORECARD</h4>
    <div class="a scores" style="--l:30;--t:92;--w:360;--h:146">${SCORES.map(k => `<div><b>${k.toUpperCase()}</b><i style="${tint('m')}">${Array.from({ length: 10 }, (_, i) => `<img data-s="${k}" data-v="${i + 1}" src="assets/img/${i < b.scores[k] ? 'mug' : 'mug0'}.webp" alt="">`).join('')}</i><span>${b.scores[k]}/10</span></div>`).join('')}</div>
    <img class="a" style="--l:20;--t:240;--w:190;--h:192" src="assets/img/paper.webp" alt="">
    <img class="a" style="--l:35;--t:241;--w:160;--h:45" src="assets/img/title-green.webp" alt="">
    <h4 class="a mid" style="--l:35;--t:243;--w:160;--h:45;--f:14">PURCHASE INFO</h4>
    <dl class="a buy" style="--l:34;--t:290;--w:162;--h:132"><div><dt>BOUGHT AT</dt><dd class="shop"></dd></div><div class="pair"><div><dt>SINGLE</dt><dd class="single"></dd></div><div><dt>TOTAL</dt><dd class="total"></dd></div></div></dl>
    <img class="a" style="--l:201;--t:246;--w:206;--h:181" src="assets/img/lined.webp" alt="">
    <img class="a" style="--l:230;--t:242;--w:138;--h:40" src="assets/img/title-green.webp" alt="">
    <h4 class="a mid" style="--l:230;--t:244;--w:138;--h:40;--f:14">NOTES</h4>
    <p class="a note" style="--l:246;--t:287;--w:150;--h:118"></p>
    <img class="a" style="--l:25;--t:435;--w:370;--h:190;${tint('w')}" src="assets/img/history.webp" alt="">
    <h4 class="a mid" style="--l:82;--t:449;--w:258;--h:28;--f:15">DRINK HISTORY (LAST 5)</h4>
    <ul class="a past" style="--l:88;--t:488;--w:240;--h:122"></ul>
    <div class="paint" style="${tint('p')}"><div class="rail"></div></div>
    <button type="button" data-flip class="a mid key" style="--l:22;--t:634;--w:130;--h:44">FRONT</button>
    <button type="button" data-drink class="a mid key" style="--l:268;--t:634;--w:130;--h:44">DRINK</button>
  </div></div></div>
  <img class="nail" src="assets/img/pin.webp" alt="">`;
  setText(el, b);
  pose(el, turn);
  return el;
}

// Turn a card. The string runs to the board's corners, so it turns along.
function pose(el, turn) {
  el.turn = turn;
  const th = turn * Math.PI, P = 420 / .504, end = x => { const k = P / (P + 9 + x * Math.sin(th)); return `${210 + x * Math.cos(th) * k} ${428 - 344 * k}`; };
  el.querySelector('.card').style.setProperty('--turn', th + 'rad');
  for (const p of el.querySelectorAll('.string path')) p.setAttribute('d', `M${end(-164)} L210 10 L${end(164)}`);
  el.querySelector('.front').inert = turn > .5;
  el.querySelector('.back').inert = turn <= .5;
}
const phone = matchMedia('(max-width:760px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function flipBeer(el, byKey) {
  if (el.flipping) return;
  const from = el.turn, to = from ? 0 : 1, start = performance.now();
  el.flipping = true;
  const done = () => { el.flipping = false; pose(el, to); if (byKey) el.querySelector(`.face.${to ? 'back' : 'front'} [data-flip]`).focus({ preventScroll: true }); };
  if (calm.matches) return done();
  requestAnimationFrame(function step(now) {
    if (!el.isConnected) return;
    const t = Math.min(1, Math.max(0, (now - start) / 640)), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
    if (t === 1) return done();
    pose(el, from + (to - from) * e);
    requestAnimationFrame(step);
  });
}
function setText(el, b) {
  const put = (q, t) => { el.querySelector(q).textContent = t; }, shop = b.shop.trim() || 'Not set';
  setName(el, b);
  put('.count', b.count + 'X');
  put('.shop', shop);
  el.querySelector('.shop').style.fontSize = Math.min(1, 17 / shop.length) * 16 + 'em';
  put('.single', b.price ? money(b.price) : '-');
  put('.total', b.price ? money(b.price * b.count) : '-');
  put('.note', b.note);
  el.querySelector('.note').classList.toggle('long', b.note.length > 45);
  el.querySelector('.past').replaceChildren(...b.drinks.slice(0, 5).map(d => { const li = document.createElement('li'); li.textContent = d; return li; }));
}
document.addEventListener('click', e => {
  const el = e.target.closest('.beer');
  if (!el || el.flipping) return;
  if (phone.matches && el.closest('#shelf')) return pickUp(el);
  const mine = el.parentNode === by('mine'), mug = e.target.closest('[data-s]');
  if (e.target.closest('[data-drink]')) { el.b.count = Math.min(99, el.b.count + 1); el.b.drinks.unshift(today); setText(el, el.b); }
  else if (mine && mug) { beer.scores[mug.dataset.s] = +mug.dataset.v; sync(); }
  else { flipBeer(el, e.detail === 0); if (mine) side(el.turn > .5 ? 0 : 1); }
});
function setName(el, b) {
  const name = el.querySelector('.name span');
  name.textContent = (b.name.trim() || 'Name your beer').toUpperCase();
  name.style.fontSize = Math.min(1, (b.fav ? 11.5 : 12.5) / name.textContent.length) + 'em';
}
const sway = el => { el.classList.add('sway'); el.addEventListener('animationend', () => el.classList.remove('sway'), { once: true }); };

const sc = (...n) => Object.fromEntries(SCORES.map((k, i) => [k, n[i]]));
const SAMPLES = [
  { name: 'Midnight Stout', type: 'Stout', abv: '5.4%', ibu: 28, brewery: 'Old Mill Ales', flavors: ['coffee', 'chocolate', 'oak'], count: 5, fav: true, scores: sc(6, 7, 9, 2, 10), shop: 'The Corner Tap', price: 6.5, note: 'Thick and roasty. Get it on draft if they have it.', drinks: ['30 Nov 2026', '21 Nov 2026', '14 Nov 2026', '1 Nov 2026', '18 Oct 2026'] },
  { name: 'Harbor Lager', type: 'Lager', abv: '4.6%', ibu: 18, brewery: 'Hopline Brewing', flavors: ['bready', 'honey'], count: 2, scores: sc(4, 4, 5, 2, 7), shop: 'Supermarket', price: 2.75, note: 'Easy one for after work.', drinks: ['12 Dec 2026', '5 Dec 2026'] },
  { name: 'Forest Sour', type: 'Sour', abv: '4.8%', ibu: 8, brewery: 'Wild Yard', flavors: ['cherry', 'tart', 'fruity'], count: 3, scores: sc(5, 1, 4, 9, 7), shop: 'Wild Yard taproom', price: 5, note: 'Very sour at first, then cherry.', drinks: ['14 Dec 2026', '14 Dec 2026', '28 Nov 2026'] },
  { name: 'Red Fox Ale', type: 'Ale', abv: '5.6%', ibu: 32, brewery: 'Old Mill Ales', flavors: ['caramel', 'biscuit', 'pine'], count: 2, fav: true, scores: sc(6, 5, 6, 3, 8), shop: 'Bottle shop', price: 4.25, note: 'Went well with the burger.', drinks: ['6 Dec 2026', '22 Nov 2026'] },
  { name: 'Summer Wheat', type: 'Wheat', abv: '5.0%', ibu: 12, brewery: 'Wild Yard', flavors: ['banana', 'clove'], count: 4, scores: sc(6, 2, 5, 4, 8), shop: 'Beer garden', price: 5.5, note: 'Smells like banana. Needs sun.', drinks: ['2 Dec 2026', '9 Sep 2026', '30 Aug 2026', '15 Aug 2026'] },
];
const copy = b => ({ ...b, flavors: [...b.flavors], drinks: [...b.drinks], scores: { ...b.scores } });
const by = id => document.getElementById(id);
by('minis').append(beerCard(SAMPLES[0]), beerCard(SAMPLES[1]));
by('shelf').append(...[2, 3, 4, 0, 1].map(i => beerCard(copy(SAMPLES[i]))));

const beer = { name: by('name').value, type: 'IPA', flavors: ['citrus', 'tropical', 'hop'], count: 1, scores: sc(5, 7, 6, 4, 9), shop: by('shop').value, price: +by('price').value, note: by('note').value, drinks: [today] };
const show = () => { const old = by('mine').firstElementChild; by('mine').replaceChildren(beerCard(beer, old ? (old.flipping ? 1 - Math.round(old.turn) : old.turn) : 0)); };
const side = back => { by('side-front').hidden = back; by('side-back').hidden = !back; by('turn').textContent = back ? 'See the front' : 'Fill in the back'; };
const TASTES = ['citrus', 'tropical', 'hop', 'coffee', 'chocolate', 'caramel', 'cherry', 'banana', 'honey', 'bready', 'spicy', 'oak', 'smokey', 'vanilla', 'watermelon', 'pine'];

by('types').innerHTML = Object.entries(TYPES).map(([t]) => `<button type="button" data-type="${t}" style="--on:${t === 'Stout' || t === 'Porter' ? '#ebdcbb' : '#17100c'}"><img src="assets/img/banner.webp" alt="" style="${TYPES[t] ? `filter:url(#p-${t})` : ''}">${t}</button>`).join('');
by('tastes').innerHTML = TASTES.map(f => `<button type="button" data-taste="${f}"><img src="assets/flavors/${f}.webp" alt="">${label(f)}</button>`).join('');
const mugs = k => Array.from({ length: 10 }, (_, i) => `<button type="button" data-k="${k}" data-score="${i + 1}" aria-label="${label(k)}: ${i + 1} out of 10"><img alt=""></button>`).join('');
by('mugs').innerHTML = mugs('overall');
by('rows').innerHTML = SCORES.slice(0, 4).map(k => `<div class="row"><span>${label(k)}</span><div class="mugs">${mugs(k)}</div></div>`).join('');

function sync() {
  for (const b of by('types').children) b.setAttribute('aria-pressed', b.dataset.type === beer.type);
  for (const b of by('tastes').children) b.setAttribute('aria-pressed', beer.flavors.includes(b.dataset.taste));
  for (const b of by('fill').querySelectorAll('[data-score]')) { const v = beer.scores[b.dataset.k]; b.setAttribute('aria-pressed', +b.dataset.score === v); b.firstChild.src = `assets/img/${+b.dataset.score <= v ? 'mug' : 'mug0'}.webp`; }
  show();
}
by('fill').addEventListener('click', e => {
  const d = e.target.closest('button')?.dataset;
  if (!d) return;
  if (d.type) beer.type = d.type;
  else if (d.score) beer.scores[d.k] = +d.score;
  else if (d.taste) {
    if (beer.flavors.includes(d.taste)) beer.flavors = beer.flavors.filter(f => f !== d.taste);
    else beer.flavors = [...beer.flavors, d.taste].slice(-3);
  } else return;
  sync();
});
by('name').addEventListener('input', e => { beer.name = e.target.value; setName(by('mine'), beer); });
by('shop').addEventListener('input', e => { beer.shop = e.target.value; setText(by('mine').firstChild, beer); });
by('price').addEventListener('input', e => { beer.price = Math.min(999, Math.max(0, +e.target.value || 0)); setText(by('mine').firstChild, beer); });
by('note').addEventListener('input', e => { beer.note = e.target.value.replace(/\s*\n\s*/g, ' '); setText(by('mine').firstChild, beer); });
by('turn').addEventListener('click', () => { const el = by('mine').firstChild; if (el.flipping) return; side(el.turn > .5 ? 0 : 1); flipBeer(el); });
by('fill').addEventListener('submit', e => {
  e.preventDefault();
  const card = beerCard(copy(beer));
  by('shelf').prepend(card);
  by('shelf').scrollLeft = 0;
  card.scrollIntoView({ block: 'center', inline: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  sway(card);
  beer.count = 1;
  beer.drinks = [today];
  show();
});
sync();

// Phones: a tapped card or screen is picked up over the dimmed page, like in the app.
const lift = by('lift'), held = by('held');
let source = null, drag = null;
function open(node, from) {
  source = from;
  held.replaceChildren(node);
  held.style.transform = '';
  lift.showModal();
  history.pushState({ lift: 1 }, '');
  if (calm.matches) return;
  const a = from.getBoundingClientRect(), b = node.getBoundingClientRect();
  if (!b.width) return;
  held.animate([{ transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px,${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${a.width / b.width})` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
function pickUp(el) { open(beerCard(el.b), el); }
function putBack() {
  if (!lift.open) return;
  if (source?.b) setText(source, source.b);
  lift.close();
  held.replaceChildren();
}
const close = () => { if (!lift.open) return; if (history.state?.lift) history.back(); else putBack(); };
addEventListener('popstate', putBack);
lift.addEventListener('cancel', e => { e.preventDefault(); close(); });
lift.addEventListener('click', e => {
  if (lift.moved) { lift.moved = false; e.stopPropagation(); return; }
  if (!e.target.closest('.beer')) close();
}, true);
lift.addEventListener('pointerdown', e => { drag = { y: e.clientY }; lift.moved = false; });
lift.addEventListener('pointermove', e => {
  if (!drag) return;
  const dy = e.clientY - drag.y;
  if (!lift.moved && Math.abs(dy) < 9) return;
  lift.moved = true;
  held.style.transform = `translateY(${Math.max(0, dy)}px)`;
});
const letGo = e => {
  if (!drag) return;
  const dy = e.clientY - drag.y;
  drag = null;
  if (e.type === 'pointerup' && dy > 90) close(); else held.style.transform = '';
};
lift.addEventListener('pointerup', letGo);
lift.addEventListener('pointercancel', letGo);

const shots = document.querySelectorAll('.shots img');
for (const img of shots) {
  const go = () => {
    if (!phone.matches) return;
    const big = img.cloneNode();
    big.loading = 'eager';
    big.removeAttribute('role');
    big.removeAttribute('tabindex');
    open(big, img);
  };
  img.addEventListener('click', go);
  img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
}
const setup = () => { for (const img of shots) if (phone.matches) { img.tabIndex = 0; img.setAttribute('role', 'button'); } else { img.removeAttribute('tabindex'); img.removeAttribute('role'); } };
phone.addEventListener('change', () => { setup(); close(); });
setup();
by('note').addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
document.querySelector('.words .big').addEventListener('click', e => {
  if (!phone.matches) return;
  e.preventDefault();
  by('get').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
});
}
