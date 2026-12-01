// FAQ façon session audio : chaque question est une région sur une timeline.
// La tête de lecture avance toute seule et affiche la question qu'elle traverse ;
// un clic sur une région y place la tête de lecture et arrête la lecture.
(() => {
  const FAQ = [
    {
      label: 'Trial',
      q: 'How does the trial work?',
      a: 'Download and run the installer for your system. No signup needed.'
    },
    {
      label: 'License',
      q: "What's included with a license?",
      a: 'A one-time purchase with no subscription. Your key never expires and works with future versions of Final Touch.'
    },
    {
      label: 'Activation',
      q: 'How do I activate my license?',
      a: 'You receive your key by email. Paste it into the plugin and it unlocks right away.'
    },
    {
      label: 'Devices',
      q: 'How many devices can I unlock?',
      a: 'Up to 3 at a time. To add another, deactivate one in the customer portal linked in your purchase email.'
    }
  ];

  const LOOP_MS = 22000;          // durée d'un passage complet de la tête de lecture
  const lane = document.getElementById('faqLane');
  const playhead = document.getElementById('faqPlayhead');
  const question = document.getElementById('faqQuestion');
  const text = document.getElementById('faqText');
  if (!lane) return;

  // Petite forme d'onde dans chaque région
  const miniWave = seed => {
    let s = seed, d = 'M0 100';
    for (let x = 0; x <= 100; x += 2) {
      s = s * 16807 % 2147483647;
      const h = 25 + (s % 70);
      d += ` L${x} ${100 - h} L${x + 1} 100`;
    }
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d} Z"/></svg>`;
  };

  // Création des régions
  const regions = FAQ.map((item, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'region';
    btn.setAttribute('role', 'tab');
    btn.innerHTML = miniWave(i * 911 + 5);
    const label = document.createElement('span');
    label.textContent = item.label;
    btn.append(label);
    btn.addEventListener('click', () => { playing = false; select(i, true); });
    btn.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + FAQ.length) % FAQ.length;
      playing = false;
      select(next, true);
      regions[next].focus();
    });
    lane.append(btn);
    return btn;
  });

  let current = -1;
  const select = (i, movePlayhead) => {
    if (movePlayhead) setPlayhead((i + .04) / FAQ.length);
    if (i === current) return;
    current = i;
    regions.forEach((r, j) => {
      r.setAttribute('aria-selected', j === i);
      r.tabIndex = j === i ? 0 : -1;
    });
    question.textContent = FAQ[i].q;
    text.textContent = FAQ[i].a;
  };

  const setPlayhead = t => {
    playhead.style.setProperty('--p', (t * lane.clientWidth) + 'px');
  };

  // Lecture automatique
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();
  const tick = now => {
    if (!playing) return;
    const t = ((now - start) % LOOP_MS) / LOOP_MS;
    setPlayhead(t);
    select(Math.min(FAQ.length - 1, Math.floor(t * FAQ.length)), false);
    requestAnimationFrame(tick);
  };

  // Recalage de la tête de lecture si la fenêtre change de taille
  const resizeObserver = new ResizeObserver(() => { if (!playing) select(current, true); });
  resizeObserver.observe(lane);

  select(0, true);
  requestAnimationFrame(tick);
})();
