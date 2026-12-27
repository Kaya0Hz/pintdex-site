// Copy buttons. The fallback is for plain http, where the clipboard API is missing.
for (const b of document.querySelectorAll('.copy')) b.addEventListener('click', async () => {
  const text = [...b.parentElement.querySelectorAll('pre span')].map(s => s.textContent).join('\n');
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {
    const t = document.createElement('textarea');
    t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(t); t.select();
    ok = document.execCommand('copy'); t.remove(); b.focus({ preventScroll: true });
  }
  if (ok) window.plausible?.('Copy Docker command');
  b.textContent = ok ? 'Copied' : 'Select the text to copy it';
  setTimeout(() => { b.textContent = 'Copy'; }, 2000);
});

// Docs: mark the part you are reading.
const links = [...document.querySelectorAll('.toc a')];
if (links.length) {
  const parts = links.map(a => document.querySelector(a.hash));
  const row = document.querySelector('.toc ol');
  let now = -1, waiting = false;
  const mark = () => {
    waiting = false;
    let i = parts.findLastIndex(p => p.getBoundingClientRect().top < innerHeight * .35);
    if (i < 0) i = 0;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) i = parts.length - 1;
    if (i === now) return;
    links[now]?.removeAttribute('aria-current');
    links[now = i].setAttribute('aria-current', 'true');
    row.scrollLeft = links[i].offsetLeft - row.clientWidth / 2 + links[i].offsetWidth / 2;
  };
  addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(mark); } }, { passive: true });
  addEventListener('resize', mark);
  mark();
}
