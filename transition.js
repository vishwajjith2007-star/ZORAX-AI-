/* Native scrolling drives the scene handoff; wheel/touch input is never intercepted. */
(() => {
  const root = document.documentElement;
  const hero = document.querySelector('.hero-hold > .hero');
  const hold = hero?.parentElement;
  const content = document.querySelector('.content-area');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  if (!hero || !content) return;
  let scheduled = false;
  let previousProgress=-1;
  let viewportHeight = innerHeight;
  let cachedHeroHeight = hero.offsetHeight;
  const clamp = value => Math.max(0, Math.min(1, value));

  function update() {
    scheduled = false;
    const enabled = !media.matches && root.dataset.motion !== 'paused';
    if(root.classList.contains('scene-transition')!==enabled)root.classList.toggle('scene-transition', enabled);
    if (!enabled) { hold.inert = false; return; }
    const top = content.getBoundingClientRect().top;
    // Once covered, the old scene must not leave invisible controls in the tab order.
    const covered = top <= 0;
    if (covered && hold.contains(document.activeElement)) {
      const destination = document.getElementById('architecture');
      destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
    }
    if(hold.inert!==covered)hold.inert=covered;
    const progress = clamp((viewportHeight - top) / Math.max(viewportHeight, 1));
    if(progress===previousProgress)return;
    previousProgress=progress;
    const eased = progress * progress * (3 - 2 * progress);
    const mobile = innerWidth <= 760;
    hold.style.setProperty('--hero-pin-top', `${Math.min(0, viewportHeight - cachedHeroHeight)}px`);
    hold.style.setProperty('--hero-scene-scale', String(1 - eased * .045));
    hold.style.setProperty('--hero-retreat', `${-eased * (mobile ? 15 : 30)}px`);
    hold.style.setProperty('--hero-scene-opacity', String(1 - eased * .55));
    hold.style.setProperty('--hero-scene-radius', `${eased * 20}px`);
    content.style.setProperty('--arrival-radius', `${(mobile ? 23 : 38) * (1 - eased)}px`);
    content.style.setProperty('--arrival-edge-opacity', String(1 - eased * .75));
    content.style.setProperty('--arrival-label-shift', `${(1 - eased) * 12}px`);
    content.style.setProperty('--arrival-heading-shift', `${(1 - eased) * 25}px`);
    content.style.setProperty('--arrival-content-shift', `${(1 - eased) * 40}px`);
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }
  function measure() {
    previousProgress=-1;
    viewportHeight = innerHeight;
    cachedHeroHeight = hero.offsetHeight;
    schedule();
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', measure, { passive: true });
  addEventListener('pageshow', measure);
  media.addEventListener('change', schedule);
  new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(hero);
  if (document.fonts?.ready) document.fonts.ready.then(measure);
  measure();
})();
