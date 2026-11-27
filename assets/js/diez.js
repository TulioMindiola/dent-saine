/* Dent Saine · «¿Cuántas cumple tu odontólogo?»
   Las 10 cosas de su guía de Instagram, como casillas. El marcador cuenta las que cumple
   el odontólogo actual del visitante y el botón lleva el resultado a WhatsApp. */
(() => {
  const root = document.querySelector('[data-diez]');
  if (!root) return;
  const boxes = [...root.querySelectorAll('input[type=checkbox]')];
  const out = root.querySelector('[data-diez-score]');
  const note = root.querySelector('[data-diez-note]');
  const wa = root.querySelector('[data-diez-wa]');
  const meter = root.querySelector('[data-diez-meter]');
  const phone = '573163683791';
  const update = () => {
    const n = boxes.filter((b) => b.checked).length;
    out.textContent = String(n);
    if (meter) meter.style.setProperty('--n', n);
    note.textContent = n === 10
      ? 'Tu odontólogo cumple las 10. Si algún día buscas una segunda opinión, aquí estamos.'
      : n >= 7 ? `Le faltan ${10 - n}. En Dent Saine cumplimos las 10.`
      : n > 0 ? `Le faltan ${10 - n} de 10. En Dent Saine cumplimos las 10: ven a una valoración y compruébalo.`
      : 'Marca las que cumple tu odontólogo de hoy.';
    const msg = n
      ? `Hola Dent Saine, hice su lista de 10 cosas: mi odontólogo actual cumple ${n} de 10. Quiero agendar una valoración.`
      : 'Hola Dent Saine, vi su lista de 10 cosas para escoger clínica dental. Quiero agendar una valoración.';
    wa.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  };
  boxes.forEach((b) => b.addEventListener('change', update));
  update();
})();
