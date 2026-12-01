// Onde avant / après : même beat, avant et après Final Touch.
// La séparation glisse toute seule jusqu'à ce que l'utilisateur la prenne en main.
(() => {
  const box = document.getElementById('compareWave');
  const svgBefore = document.getElementById('waveBefore');
  const svgAfter = document.getElementById('waveAfter');
  const split = document.getElementById('compareSplit');
  if (!box) return;

  const COLOR_BEFORE = '#6d6b67';
  const COLOR_AFTER = '#ff4a1c';
  const SAMPLES = 420;

  // Générateur pseudo-aléatoire stable : la même onde à chaque chargement
  let seed = 7;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // Enveloppe d'un beat : kick sur chaque temps, snare sur 2 et 4, corps du son
  const raw = [];
  for (let i = 0; i < SAMPLES; i++) {
    const beat = (i % 26) / 26;
    const bar = Math.floor(i / 104);
    const kick = Math.exp(-beat * 6);
    const snare = (i % 52 > 25) ? Math.exp(-beat * 9) * .55 : 0;
    const body = .16 + .1 * Math.sin(i / 9) + .08 * rand();
    const swell = bar === 3 ? 1.15 : 1;
    raw.push(Math.min(1, (kick * .62 + snare + body) * swell * (.75 + .25 * rand())));
  }
  const peak = Math.max(...raw);
  const before = raw.map(v => v / peak * .5);
  const after = raw.map(v => Math.min(.94, Math.pow(v / peak, .45) * .97));

  const toPath = (values, W, H) => {
    const mid = H / 2, step = W / values.length;
    let top = '', bottom = '';
    values.forEach((v, i) => { top += `L${(i * step).toFixed(1)} ${(mid - v * mid).toFixed(1)}`; });
    for (let i = values.length - 1; i >= 0; i--) bottom += `L${(i * step).toFixed(1)} ${(mid + values[i] * mid).toFixed(1)}`;
    return `M0 ${mid}${top}${bottom}Z`;
  };

  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight;
    const viewBox = `0 0 ${W} ${H}`;
    const centre = `<line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" stroke="#2c2c2c"/>`;
    svgBefore.setAttribute('viewBox', viewBox);
    svgAfter.setAttribute('viewBox', viewBox);
    svgBefore.innerHTML = centre + `<path d="${toPath(before, W, H)}" fill="${COLOR_BEFORE}"/>`;
    svgAfter.innerHTML = `<rect width="${W}" height="${H}" fill="#070707"/>` + centre + `<path d="${toPath(after, W, H)}" fill="${COLOR_AFTER}"/>`;
  };
  const resizeObserver = new ResizeObserver(draw);
  resizeObserver.observe(box);

  // Position de la séparation
  const setSplit = () => box.style.setProperty('--x', split.value + '%');

  // Balayage automatique
  let auto = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();
  const sweep = now => {
    if (!auto) return;
    split.value = 50 + 32 * Math.sin((now - start) / 1400);
    setSplit();
    requestAnimationFrame(sweep);
  };
  const stopAuto = () => { auto = false; };
  ['pointerdown', 'keydown', 'focus'].forEach(ev => split.addEventListener(ev, stopAuto));
  split.addEventListener('input', () => { auto = false; setSplit(); });

  setSplit();
  requestAnimationFrame(sweep);
})();
