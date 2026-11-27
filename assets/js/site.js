/* Dent Saine · comportamiento general: barra y menú, entradas, cifras, tratamientos, antes/después,
   videos, testimonios, cinta de reseñas, turismo y botón flotante. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  document.documentElement.classList.add('js');

  /* ---------- Barra: transparente sobre la portada, sólida después; menú en pantallas angostas ---------- */
  const bar = document.querySelector('.bar');
  const menuBtn = bar.querySelector('.bar__menu');
  let lastY = scrollY;
  const onBar = () => {
    const y = scrollY;
    bar.classList.toggle('is-solid', y > 40);
    if (!bar.classList.contains('is-menu')) {
      bar.classList.toggle('is-hidden', y > 900 && y > lastY + 4);
      if (y < lastY - 4 || y < 900) bar.classList.remove('is-hidden');
    }
    lastY = y;
  };
  addEventListener('scroll', onBar, { passive: true });
  onBar();
  const closeMenu = () => { bar.classList.remove('is-menu'); menuBtn.setAttribute('aria-expanded', 'false'); };
  menuBtn.addEventListener('click', () => {
    const open = !bar.classList.contains('is-menu');
    bar.classList.toggle('is-menu', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    if (open) bar.querySelector('.bar__nav a')?.focus();
  });
  bar.querySelectorAll('.bar__nav a').forEach((a) => a.addEventListener('click', closeMenu));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('is-menu')) { closeMenu(); menuBtn.focus(); } });

  /* ---------- Entradas: cada parte de la sección sube por separado ---------- */
  const groups = [...document.querySelectorAll('[data-reveal]')];
  groups.forEach((g) => {
    const parts = g.matches('[data-reveal="self"]') ? [g] : [...g.children];
    parts.forEach((p, i) => { p.classList.add('rv'); p.style.setProperty('--i', i); });
  });
  if (!reduce && hasIO) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -12% 0px' });
    groups.forEach((g) => io.observe(g));
  } else groups.forEach((g) => g.classList.add('is-in'));

  /* ---------- Títulos: cada palabra sube desde su propia línea de corte ---------- */
  if (!reduce && hasIO) {
    const heads = [...document.querySelectorAll('h2.head')];
    heads.forEach((h) => {
      let n = 0;
      const wrap = (node) => {
        [...node.childNodes].forEach((c) => {
          if (c.nodeType === 3) {
            const frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.append(part); return; }
              const w = Object.assign(document.createElement('span'), { className: 'w' });
              const i = Object.assign(document.createElement('span'), { className: 'wi', textContent: part });
              i.style.setProperty('--k', n++);
              w.append(i); frag.append(w);
            });
            c.replaceWith(frag);
          } else if (c.nodeType === 1) wrap(c);
        });
      };
      wrap(h);
      h.classList.add('masked');
    });
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-up'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    heads.forEach((h) => io.observe(h));
  }

  /* ---------- Fotos: deriva lenta mientras cruzan la pantalla (solo las visibles; leer y luego escribir) ---------- */
  if (!reduce && hasIO) {
    const visible = new Set();
    const imgs = [...document.querySelectorAll('.photo img:not([data-nodrift]), .testimonio__photo img')];
    const vio = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); }
    }, { rootMargin: '100px 0px' });
    imgs.forEach((i) => vio.observe(i));
    let tick = false;
    const run = () => {
      tick = false;
      const vh = innerHeight;
      const reads = [...visible].map((img) => [img, img.parentElement.getBoundingClientRect()]);
      for (const [img, r] of reads) {
        const k = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        img.style.setProperty('--dy', `${((k - 0.5) * -5).toFixed(2)}%`);
        img.style.setProperty('--ds', (1.05 + k * 0.035).toFixed(3));
      }
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  }

  /* ---------- Cifras que cuentan hasta su valor, una vez ---------- */
  const counts = [...document.querySelectorAll('[data-count]')];
  const countUp = (el) => {
    const to = Number(el.textContent.replace(/\D/g, ''));
    if (reduce || !to) return;
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 4))));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (hasIO) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { countUp(e.target); io.unobserve(e.target); }
    });
    counts.forEach((c) => io.observe(c));
  }

  /* ---------- Tratamientos: escenario fijo; el scroll y el índice cambian la foto ---------- */
  const trat = document.querySelector('[data-trat]');
  if (trat) {
    const items = [...trat.querySelectorAll('.trat__item')];
    const links = [...trat.querySelectorAll('[data-step]')];
    const wide = matchMedia('(min-width: 1000px) and (min-height: 620px)');
    let current = -1;
    const setStep = (i) => {
      if (i === current) return;
      current = i;
      items.forEach((it, k) => it.classList.toggle('is-on', k === i));
      links.forEach((a, k) => { a.classList.toggle('is-on', k === i); a.toggleAttribute('aria-current', k === i); });
    };
    const stepLen = () => (trat.offsetHeight - innerHeight) / items.length;
    const onScroll = () => {
      if (!trat.classList.contains('is-stage')) return;
      const y = -trat.getBoundingClientRect().top;
      setStep(Math.min(items.length - 1, Math.max(0, Math.floor(y / stepLen()))));
    };
    const apply = () => {
      const on = wide.matches && !reduce;
      trat.classList.toggle('is-stage', on);
      if (on) { current = -1; onScroll(); } else { items.forEach((it) => it.classList.remove('is-on')); }
    };
    links.forEach((a, k) => a.addEventListener('click', (e) => {
      if (!trat.classList.contains('is-stage')) return;
      e.preventDefault();
      const top = trat.getBoundingClientRect().top + scrollY + k * stepLen() + 4;
      scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
      setStep(k);
    }));
    if (!wide.matches || reduce) {
      // lista normal: el índice marca la fila que está en pantalla
      if (hasIO) {
        const io = new IntersectionObserver((entries) => {
          for (const e of entries) if (e.isIntersecting) { const k = items.indexOf(e.target); links.forEach((a, j) => a.classList.toggle('is-on', j === k)); }
        }, { rootMargin: '-45% 0px -45% 0px' });
        items.forEach((it) => io.observe(it));
      }
    }
    wide.addEventListener('change', apply);
    addEventListener('scroll', onScroll, { passive: true });
    apply();
  }

  /* ---------- Antes y después ---------- */
  document.querySelectorAll('[data-ba]').forEach((ba) => {
    const range = ba.querySelector('input[type=range]');
    const set = () => {
      ba.style.setProperty('--pos', `${range.value}%`);
      range.setAttribute('aria-valuetext', `${Math.round(range.value)} % antes, ${100 - Math.round(range.value)} % después`);
    };
    const touch = () => { ba.dataset.touched = '1'; };
    range.addEventListener('input', set);
    range.addEventListener('pointerdown', touch);
    range.addEventListener('focus', touch);
    range.addEventListener('keydown', (e) => {
      touch();
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const d = (e.key === 'ArrowRight' || e.key === 'ArrowUp') ? 5 : -5;
        range.value = Math.min(100, Math.max(0, Number(range.value) + d));
        set();
      }
    });
    set();
    if (!reduce && hasIO) {
      const io = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return; io.disconnect();
        let t0 = null;
        const swing = (t) => {
          if (ba.dataset.touched) return;
          if (t0 === null) t0 = t;
          const k = Math.min(1, (t - t0) / 1600);
          range.value = (50 + Math.sin(k * Math.PI * 2) * 18 * (1 - k)).toFixed(1); set();
          if (k < 1) requestAnimationFrame(swing);
        };
        requestAnimationFrame(swing);
      }, { threshold: 0.6 });
      io.observe(ba);
    }
  });
  const tabs = [...document.querySelectorAll('[data-ba-tab]')];
  tabs.forEach((t) => t.addEventListener('click', () => {
    tabs.forEach((o) => o.setAttribute('aria-selected', String(o === t)));
    document.querySelectorAll('[data-ba-pane]').forEach((p) => { p.hidden = p.dataset.baPane !== t.dataset.baTab; });
  }));

  /* ---------- Videos: solo corren mientras se ven, y nunca con movimiento reducido ---------- */
  const vids = [...document.querySelectorAll('video[data-inview]')];
  if (hasIO && !reduce) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { const v = e.target; if (e.isIntersecting) v.play().catch(() => {}); else if (!v.closest('.is-sound')) v.pause(); }
    }, { threshold: 0.2 });
    vids.forEach((v) => io.observe(v));
  }

  /* ---------- Testimonios: el clip corto es mudo; «Oír su historia» carga el video completo con sonido ---------- */
  document.querySelectorAll('[data-voz]').forEach((fig) => {
    const v = fig.querySelector('video');
    const b = fig.querySelector('button');
    const loop = v.getAttribute('src');
    b.addEventListener('click', () => {
      const on = !fig.classList.contains('is-sound');
      document.querySelectorAll('[data-voz].is-sound').forEach((o) => {
        if (o === fig) return;
        const ov = o.querySelector('video');
        o.classList.remove('is-sound'); o.querySelector('button').setAttribute('aria-pressed', 'false'); o.querySelector('button').textContent = 'Oír su historia';
        ov.muted = true; ov.loop = true; ov.src = o.dataset.loop || ov.src; ov.play().catch(() => {});
      });
      fig.dataset.loop = loop;
      if (on) {
        v.src = fig.dataset.full; v.muted = false; v.loop = false; v.currentTime = 0; v.play().catch(() => {});
        b.textContent = 'Pausar';
      } else {
        v.pause(); v.muted = true; v.loop = true; v.src = loop;
        if (!reduce) v.play().catch(() => {});
        b.textContent = 'Oír su historia';
      }
      fig.classList.toggle('is-sound', on);
      b.setAttribute('aria-pressed', String(on));
    });
    v.addEventListener('ended', () => { if (fig.classList.contains('is-sound')) b.click(); });
  });

  /* ---------- Cinta de reseñas: botón para pausarla ---------- */
  const cinta = document.querySelector('.cinta');
  const pause = cinta?.querySelector('.cinta__pause');
  pause?.addEventListener('click', () => {
    const on = !cinta.classList.contains('is-paused');
    cinta.classList.toggle('is-paused', on);
    pause.setAttribute('aria-pressed', String(on));
    pause.textContent = on ? 'Reanudar' : 'Pausar';
  });

  /* ---------- Turismo: fechas de viaje -> mensaje de WhatsApp ---------- */
  const trip = document.querySelector('[data-viaje]');
  if (trip) {
    const a = trip.querySelector('[name=llego]');
    const b = trip.querySelector('[name=salgo]');
    const from = trip.querySelector('[name=desde]');
    const wa = trip.querySelector('[data-viaje-wa]');
    const days = trip.querySelector('[data-viaje-dias]');
    const fmt = (s) => (s ? new Date(`${s}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' }) : '');
    const upd = () => {
      let msg = 'Hola Dent Saine, vivo fuera de Cali y quiero organizar mis citas antes de viajar.';
      let d = 0;
      if (a.value && b.value) d = Math.round((new Date(b.value) - new Date(a.value)) / 864e5);
      if (a.value) msg = `Hola Dent Saine, vivo en ${from.value.trim() || 'el exterior'} y llego a Cali el ${fmt(a.value)}${b.value ? ` y me voy el ${fmt(b.value)}` : ''}. ¿Me ayudan a agrupar mis citas en esos días?`;
      days.textContent = d > 0 ? `${d} ${d === 1 ? 'día' : 'días'} en Cali para agrupar tus citas.` : 'Dinos cuándo llegas y cuándo te vas.';
      wa.href = `https://wa.me/573163683791?text=${encodeURIComponent(msg)}`;
    };
    [a, b, from].forEach((i) => i.addEventListener('input', upd));
    upd();
  }

  /* ---------- Botón flotante: aparece después de la portada; se oculta en la visita y el pie; oscuro sobre lima ---------- */
  const fab = document.querySelector('.fab');
  if (fab && hasIO) {
    const state = { hero: true, end: false, dark: false };
    const paint = () => { fab.classList.toggle('is-on', !state.hero && !state.end); fab.classList.toggle('is-dark', state.dark); };
    const hero = document.querySelector('[data-hero]');
    if (hero) new IntersectionObserver(([e]) => { state.hero = e.isIntersecting; paint(); }, { rootMargin: '-60% 0px 0px 0px' }).observe(hero);
    const ends = [...document.querySelectorAll('.visita, .pie')];
    const seen = new Set();
    const eio = new IntersectionObserver((entries) => { for (const e of entries) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); } state.end = seen.size > 0; paint(); });
    ends.forEach((el) => eio.observe(el));
    const darks = [...document.querySelectorAll('[data-fab-dark]')];
    const dio = new IntersectionObserver((entries) => { for (const e of entries) state.dark = e.isIntersecting; paint(); }, { rootMargin: '-85% 0px 0px 0px' });
    darks.forEach((el) => dio.observe(el));
    paint();
  } else if (fab) fab.classList.add('is-on');
})();
