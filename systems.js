/* Small product films built from real DOM elements; no video downloads or libraries. */
(() => {
  const panel = document.getElementById('workflow-panel');
  const scenes = [...panel.querySelectorAll('[data-scene]')];
  const tabs = [...document.querySelectorAll('[data-step]')];
  const motionButton = document.getElementById('motion-toggle');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const systems = [
    {
      label: 'SPEED 2 LEAD', prompt: 'Respond to a new enquiry.',
      description: 'Illustrative Speed 2 Lead workflow: a new enquiry is received, a relevant response starts the conversation, and the lead is qualified for a call.',
      statuses: ['01 / NEW ENQUIRY', '02 / CONVERSATION STARTED', '03 / A CLEAR NEXT STEP', '03 / A CLEAR NEXT STEP']
    },
    {
      label: 'LEAD REACTIVATION', prompt: 'Reconnect with a quiet lead.',
      description: 'Illustrative Lead Reactivation workflow: dormant CRM contacts are reviewed, a relevant follow-up is sent, and a prospect replies to reopen the conversation.',
      statuses: ['01 / QUIET CONTACTS', '02 / RELEVANT FOLLOW-UP', '03 / CONVERSATION REOPENED', '03 / CONVERSATION REOPENED']
    },
    {
      label: 'AEO', prompt: 'Help my expertise get discovered.',
      description: 'Illustrative Answer Engine Optimization workflow: a prospect asks a relevant question, an answer explains the topic, and your business is shown as an example source. This is a concept, not an actual AI engine result or a placement guarantee.',
      statuses: ['01 / A RELEVANT QUESTION', '02 / EXPERTISE, UNDERSTOOD', '03 / YOUR BUSINESS, REFERENCED', '03 / YOUR BUSINESS, REFERENCED']
    }
  ];
  let selected = 0;
  let elapsed = 0;
  let lastTick = performance.now();
  let demoVisible = true;
  let userPaused = false;
  const duration = 12000;
  try { userPaused = localStorage.getItem('zorax-motion') === 'paused'; } catch {}
  const motionActive = () => !media.matches && !userPaused;

  function drawDemo() {
    const system = systems[selected];
    const settled = !motionActive();
    const phase = settled ? 3 : elapsed < 2200 ? 0 : elapsed < 5200 ? 1 : elapsed < 8500 ? 2 : 3;
    if(panel.dataset.phase!==String(phase))panel.dataset.phase=String(phase);
    panel.querySelector('.demo-timeline-fill').style.transform=`scaleX(${settled?1:elapsed/duration})`;
    const status=document.getElementById('demo-status');
    if(status.textContent!==system.statuses[phase])status.textContent=system.statuses[phase];
    const typedLength = settled ? system.prompt.length : Math.max(0, Math.floor((elapsed - 350) / 55));
    const prompt=document.getElementById('demo-prompt-text'),text=system.prompt.slice(0,typedLength);
    if(prompt.textContent!==text)prompt.textContent=text;
  }

  function updateMotion() {
    const paused = !motionActive();
    document.documentElement.dataset.motion = paused ? 'paused' : 'running';
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.setAttribute('aria-label', media.matches ? 'Animations off: reduced motion preference' : paused ? 'Play animations' : 'Pause animations');
    motionButton.title = motionButton.getAttribute('aria-label');
    motionButton.textContent = paused ? '▷' : 'Ⅱ';
    motionButton.disabled = media.matches;
    const indicator = panel.querySelector('.prompt-run');
    indicator.replaceChildren(document.createTextNode(paused ? 'PREVIEW' : 'IN MOTION'), document.createElement('i'));
    if (paused) document.getElementById('telemetry').style.transform = '';
    drawDemo();
  }

  function selectSystem(index, focus = false) {
    if (!Number.isInteger(index) || !systems[index]) return;
    selected = index;
    elapsed = 0;
    lastTick = performance.now();
    tabs.forEach((tab, i) => {
      tab.classList.toggle('selected', i === index);
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      if (focus && i === index) tab.focus();
    });
    scenes.forEach((scene, i) => { scene.hidden = i !== index; });
    panel.dataset.system = String(index);
    panel.setAttribute('aria-labelledby', `tab-${index}`);
    document.getElementById('demo-system-label').textContent = systems[index].label;
    document.getElementById('demo-description').textContent = systems[index].description;
    document.getElementById('demo-position').textContent = `0${index + 1} / 03`;
    const appViews = [
      { name: 'Inbox', count: '1 conversation', mode: 'AI assistant on' },
      { name: 'Contacts', count: '3 contacts', mode: 'Reactivation on' },
      { name: 'AI discovery', count: 'Answer preview', mode: 'Example result' }
    ];
    document.getElementById('app-view-name').textContent = appViews[index].name;
    document.getElementById('app-view-count').textContent = appViews[index].count;
    document.getElementById('app-view-mode').textContent = appViews[index].mode;
    panel.querySelectorAll('[data-app-view]').forEach(button => {
      const active = Number(button.dataset.appView) === index;
      button.classList.toggle('selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    drawDemo();
  }

  tabs.forEach(tab => tab.addEventListener('click', () => selectSystem(Number(tab.dataset.step))));
  panel.querySelectorAll('[data-app-view]').forEach(button => {
    button.addEventListener('click', () => selectSystem(Number(button.dataset.appView)));
  });
  document.querySelector('.workflow-steps').addEventListener('keydown', event => {
    let next;
    if (['ArrowDown', 'ArrowRight'].includes(event.key)) next = (selected + 1) % 3;
    if (['ArrowUp', 'ArrowLeft'].includes(event.key)) next = (selected + 2) % 3;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = 2;
    if (next !== undefined) { event.preventDefault(); selectSystem(next, true); }
  });
  document.querySelectorAll('[data-select-step]').forEach(link => {
    link.addEventListener('click', () => {
      selectSystem(Number(link.dataset.selectStep));
      // Anchor scrolling works as usual; focus follows the chosen system for keyboard visitors.
      if (link.matches(':focus-visible')) tabs[selected].focus({ preventScroll: true });
    });
  });
  document.getElementById('replay').addEventListener('click', () => {
    elapsed = 0;
    lastTick = performance.now();
    drawDemo();
  });
  motionButton.addEventListener('click', () => {
    userPaused = !userPaused;
    try { localStorage.setItem('zorax-motion', userPaused ? 'paused' : 'running'); } catch {}
    lastTick = performance.now();
    updateMotion();
  });
  media.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', () => {
    document.documentElement.dataset.sleep = String(document.hidden);
    lastTick = performance.now();
  });

  if ('IntersectionObserver' in window) {
    // Pause the demonstration clock outside the viewport. No timer jump on return.
    const visibility = new IntersectionObserver(entries => {
      demoVisible = entries[0].isIntersecting;
      lastTick = performance.now();
    }, { threshold: .15 });
    visibility.observe(panel);

    // Progressive enhancement: all content remains readable if JS or observers are unavailable.
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        reveal.unobserve(entry.target);
      });
    }, { threshold: .08 });
    document.querySelectorAll('.section-heading, .service-card, .roi-layout, .closing-card').forEach((element, i) => {
      element.classList.add('will-reveal');
      if (element.matches('.service-card')) element.style.setProperty('--reveal-delay', `${(i % 3) * 85}ms`);
      reveal.observe(element);
    });
  }

  updateMotion();
  selectSystem(0);
  ZoraxMotion.every(panel, () => {
    const now = performance.now();
    const delta = Math.min(now - lastTick, 300);
    lastTick = now;
    if (!motionActive() || document.hidden || !demoVisible) return;
    elapsed = (elapsed + delta) % duration;
    drawDemo();
  }, 100);
})();
