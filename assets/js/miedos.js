/* Dent Saine · «¿Qué es lo que más te asusta?»
   Cada miedo es un botón (aria-pressed). El panel muestra lo que la clínica hace para ese miedo,
   con su foto o video real y una reseña real. Los botones de WhatsApp llevan escritos los miedos elegidos.
   Sin JavaScript, todas las respuestas se ven una debajo de otra. */
(() => {
  const root = document.querySelector('[data-miedos]');
  if (!root) return;
  const chips = [...root.querySelectorAll('[data-miedo]')];
  const answers = [...root.querySelectorAll('[data-respuesta]')];
  const was = [...root.querySelectorAll('[data-miedos-wa]')];
  const count = root.querySelector('[data-miedos-count]');
  const phone = '573163683791';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('is-live');

  const show = (key, play) => {
    answers.forEach((a) => {
      const on = a.dataset.respuesta === key;
      a.hidden = !on;
      a.classList.toggle('is-on', on);
      const v = a.querySelector('video');
      if (!v) return;
      if (on && play && !reduce) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
    });
  };

  const update = () => {
    const names = chips.filter((c) => c.getAttribute('aria-pressed') === 'true').map((c) => c.dataset.frase);
    let msg = 'Hola Dent Saine, quiero agendar una valoración sin dolor.';
    if (names.length) msg = `Hola Dent Saine, lo que más me asusta es: ${names.join('; ')}. Quiero agendar una valoración sin dolor.`;
    was.forEach((a) => { a.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`; });
    if (count) count.textContent = names.length ? `Elegiste ${names.length === 1 ? 'un miedo' : `${names.length} miedos`}. Te respondemos con el plan para cada uno.` : 'Puedes elegir varios.';
  };

  chips.forEach((c) => {
    c.addEventListener('click', () => {
      const on = c.getAttribute('aria-pressed') !== 'true';
      c.setAttribute('aria-pressed', String(on));
      chips.forEach((o) => o.classList.toggle('is-current', o === c));
      if (on) {
        show(c.dataset.miedo, true);
        if (innerWidth < 900) root.querySelector('.respuesta.is-on')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      } else {
        const still = chips.filter((o) => o.getAttribute('aria-pressed') === 'true');
        if (still.length) show(still[still.length - 1].dataset.miedo, true);
      }
      update();
    });
  });

  // estado inicial: se ve la primera respuesta, sin reproducir su video hasta que alguien elija
  show(chips[0].dataset.miedo, false);
  chips[0].classList.add('is-current');
  update();
  // el video de la respuesta visible corre solo mientras está en pantalla
  if ('IntersectionObserver' in window && !reduce) {
    new IntersectionObserver(([e]) => {
      const v = root.querySelector('.respuesta.is-on video');
      if (!v) return;
      if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
    }, { threshold: 0.35 }).observe(root.querySelector('.miedos__answers'));
  }
})();
