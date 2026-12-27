const $ = id => document.getElementById(id);
const hang = $('hang'), card = $('card'), shade = $('shade'), chains = $('chains'), front = $('front'), back = $('back');
const still = matchMedia('(prefers-reduced-motion: reduce)');

$('scores').innerHTML = [['ADS', 0], ['TRACKERS', 0], ['ACCOUNTS', 0], ['COST', 0], ['BEER', 10]].map(([name, n]) =>
  `<div><b>${name}</b>${Array.from({ length: 10 }, (_, i) => `<img src="assets/img/${i < n ? 'mug' : 'mug0'}.webp" alt="">`).join('')}<span>${n}/10</span></div>`).join('');

// The app's chain: 24 pictures of two links, each seen from another side.
const VIEWS = 24, REPEATS = 4;
const links = [-1, 1].flatMap(side => Array.from({ length: REPEATS }, (_, i) => {
  const el = document.createElement('i');
  chains.append(el);
  return { el, side, i };
}));

let turn = 0, swing = 0, speed = 0, held = null, flipping = null, last = 0, raf = 0;

function draw() {
  const w = hang.offsetWidth, drop = card.parentNode.offsetTop, h = hang.offsetHeight - drop;
  const th = turn * Math.PI, sin = Math.sin(th), cos = Math.cos(th), P = w / .504, d = 9 * w / 420;
  hang.style.transform = `rotate(${swing}rad)`;
  card.style.setProperty('--turn', th + 'rad');
  shade.style.transform = `scaleX(${Math.max(.06, Math.abs(cos))})`;
  const cx = w * .455, cy = -h / 2 + h * .018;
  for (const { el, side, i } of links) {
    const x = side * cx, k = P / (P + d + x * sin);
    const ex = x * cos * k, ey = drop + h / 2 + cy * k, len = Math.hypot(ex, ey);
    const rest = Math.hypot(cx, drop + h * .018), depth = 1 / k;
    const at = t => (t / depth) / ((1 - t) + t / depth);
    const a = at(i / REPEATS), b = at((i + 1) / REPEATS), m = (a + b) / 2;
    const lw = rest / REPEATS * 104 / 133 / (1 + (depth - 1) * (i + .5) / REPEATS), lh = len * (b - a) + .6;
    const view = Math.atan2((drop + h * .018) / rest * sin, cos) / Math.PI;
    const f = ((Math.round(view * VIEWS) % VIEWS) + VIEWS) % VIEWS;
    el.style.cssText = `width:${lw}px;height:${lh}px;background-position-x:${f / (VIEWS - 1) * 100}%;transform:translate(${w / 2 + ex * m - lw / 2}px,${ey * m - lh / 2}px) rotate(${-Math.atan2(ex, ey)}rad)`;
  }
}

function tick(now) {
  const dt = Math.min(.032, (now - last) / 1000 || .016);
  last = now;
  if (flipping) {
    const t = Math.min(1, (now - flipping.start) / 640), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
    turn = flipping.from + (flipping.to - flipping.from) * e;
    if (t === 1) { turn = flipping.to % 2; flipping = null; }
  }
  if (held?.moved) speed = 0;
  else { speed += (-26 * swing - 1.5 * speed) * dt; swing += speed * dt; }
  const busy = flipping || held || Math.abs(swing) > .0004 || Math.abs(speed) > .002;
  if (!busy) swing = speed = 0;
  draw();
  raf = busy ? requestAnimationFrame(tick) : 0;
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

let side = 0;
function flip(fromKey) {
  if (flipping) return;
  side = 1 - side;
  window.plausible?.('Flip card demo');
  front.inert = side === 1;
  back.inert = side === 0;
  if (fromKey) (side ? back : front).querySelector('[data-flip]').focus({ preventScroll: true });
  if (still.matches) { turn = side; draw(); return; }
  flipping = { from: turn, to: turn + 1, start: performance.now() };
  speed += .12;
  wake();
}

hang.addEventListener('click', e => {
  if (hang.dragged) { e.preventDefault(); hang.dragged = false; return; }
  if (e.target.closest('a')) return;
  flip(e.detail === 0);
});
hang.addEventListener('dragstart', e => e.preventDefault());
hang.addEventListener('pointerdown', e => {
  hang.dragged = false;
  if (!still.matches && e.button === 0) held = { x: e.clientX, from: swing, moved: false };
});
addEventListener('pointermove', e => {
  if (!held) return;
  const dx = e.clientX - held.x;
  if (!held.moved && Math.abs(dx) < 7) return;
  held.moved = hang.dragged = true;
  hang.classList.add('held');
  swing = Math.max(-.22, Math.min(.22, held.from - dx / hang.offsetHeight));
  wake();
});
const drop = () => { held = null; hang.classList.remove('held'); setTimeout(() => { hang.dragged = false; }); wake(); };
addEventListener('pointerup', drop);
addEventListener('pointercancel', drop);
addEventListener('resize', draw);

draw();
if (!still.matches) { swing = .035; wake(); }
