/* Trial skin only: no content/layout changes. Original is one button away. */
(() => {
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const hold = document.querySelector('.hero-hold');
  const buttons = [...document.querySelectorAll('[data-backdrop]')];
  const pause = document.getElementById('backdrop-pause');
  const announcement = document.getElementById('backdrop-announcement');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let mode = 'remastered';
  let paused = false;
  let frame = null;
  let nextX = 0, nextY = 0;
  try {
    const saved = localStorage.getItem('zorax-backdrop');
    if (saved === 'original' || saved === 'remastered') mode = saved;
    paused = localStorage.getItem('zorax-backdrop-paused') === 'true';
  } catch {}
  const canMove = () => mode === 'remastered' && !paused && !media.matches && root.dataset.motion !== 'paused' && !document.hidden && !hold.inert;
  function resetPointer() {
    nextX = nextY = 0;
    hero.style.removeProperty('--living-x');
    hero.style.removeProperty('--living-y');
  }
  function apply() {
    root.dataset.heroBackdrop = mode;
    root.dataset.backdropMotion = canMove() ? 'running' : 'paused';
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.backdrop === mode)));
    if (pause) pause.disabled = mode === 'original' || media.matches || root.dataset.motion === 'paused';
    pause?.setAttribute('aria-pressed', String(!canMove()));
    pause?.setAttribute('aria-label', media.matches ? 'Background motion off: reduced motion preference' : paused ? 'Play background animation' : 'Pause background animation');
    if (pause) pause.title = pause.getAttribute('aria-label');
    if (pause) pause.textContent = paused || media.matches || root.dataset.motion === 'paused' ? '▷' : 'Ⅱ';
    if (!canMove()) resetPointer();
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    mode = button.dataset.backdrop;
    try { localStorage.setItem('zorax-backdrop', mode); } catch {}
    apply();
    announcement.textContent = mode === 'original' ? 'Original background restored.' : 'Remastered background selected.';
  }));
  pause?.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('zorax-backdrop-paused', String(paused)); } catch {}
    apply();
  });
  media.addEventListener('change', apply);
  document.addEventListener('visibilitychange', () => {
    root.dataset.heroSleep = String(document.hidden);
    apply();
  });
  new MutationObserver(apply).observe(root, {attributes:true,attributeFilter:['data-motion']});
  new MutationObserver(apply).observe(hold, {attributes:true,attributeFilter:['inert']});
  apply();
})();
