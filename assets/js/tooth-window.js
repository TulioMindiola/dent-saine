/* Dent Saine · la ventana con forma de diente
   El diente facetado del logo es una ventana a la recepción. El CSS ya dibuja el diente
   (clip-path generado por tools/build.py), así que sin JavaScript se ve igual en reposo.
   Al bajar, el contorno se abre hasta ocupar toda la pantalla y las facetas se disuelven.
   Datos: window.TOOTH (contorno en 0..1, de tools/tooth-facets.py). */
(() => {
  const T = window.TOOTH;
  const hero = document.querySelector('[data-hero]');
  if (!T || !hero) return;
  const stage = hero.querySelector('.hero__stage');
  const media = hero.querySelector('.hero__media');
  const box = hero.querySelector('.hero__window');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // queda el diente quieto (CSS)

  const O = T.outline;
  const anchors = [0, 5, 8, 12];
  const PER = 28;
  const lerp = (a, b, t) => a + (b - a) * t;
  const resample = (pts, n) => {
    const seg = []; let total = 0;
    for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(d); total += d; }
    const out = []; let k = 0, acc = 0;
    for (let j = 0; j < n; j++) {
      const target = (total * j) / n;
      while (k < seg.length - 1 && acc + seg[k] < target) { acc += seg[k]; k++; }
      const t = seg[k] ? (target - acc) / seg[k] : 0;
      out.push([lerp(pts[k][0], pts[k + 1][0], t), lerp(pts[k][1], pts[k + 1][1], t)]);
    }
    return out;
  };
  const toothPts = [];
  for (let a = 0; a < 4; a++) {
    const from = anchors[a], to = anchors[(a + 1) % 4];
    const run = [];
    for (let i = from; ; i = (i + 1) % O.length) { run.push(O[i]); if (i === to) break; }
    toothPts.push(...resample(run, PER));
  }
  const side = (a, b) => Array.from({ length: PER }, (_, j) => [lerp(a[0], b[0], j / PER), lerp(a[1], b[1], j / PER)]);

  let geo = null;
  const measure = () => {
    const s = stage.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const W = s.width, H = s.height, pad = 2;
    const c = [[-pad, -pad], [W + pad, -pad], [W + pad, H + pad], [-pad, H + pad]];
    const rect = [];
    for (let a = 0; a < 4; a++) rect.push(...side(c[a], c[(a + 1) % 4]));
    geo = { rect, tooth: toothPts.map(([x, y]) => [b.left - s.left + x * b.width, b.top - s.top + y * b.height]) };
  };

  // empieza lento (el texto alcanza a irse antes de que la ventana lo toque) y termina suave
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  let last = -1;
  const draw = (p) => {
    if (!geo || Math.abs(p - last) < 0.0005) return;
    last = p;
    if (p <= 0.0005) media.style.clipPath = '';
    else if (p >= 0.999) media.style.clipPath = 'none';
    else {
      const e = ease(p);
      media.style.clipPath = `polygon(${geo.tooth.map((v, i) => `${lerp(v[0], geo.rect[i][0], e).toFixed(1)}px ${lerp(v[1], geo.rect[i][1], e).toFixed(1)}px`).join(',')})`;
    }
    hero.style.setProperty('--p', p.toFixed(3));
    hero.classList.toggle('is-open', p > 0.2);
    hero.classList.toggle('is-full', p > 0.8);
  };
  const progress = () => {
    const r = hero.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / Math.max(1, stage.offsetHeight * 0.95)));
  };

  const start = () => {
    hero.classList.add('is-live');
    measure();
    let ticking = false;
    addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; draw(progress()); }); }, { passive: true });
    addEventListener('resize', () => { measure(); last = -1; draw(progress()); });
    draw(progress());
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
