(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scaleCanvas = () => {
    // At desktop zoom-out, scale UI groups without scaling the sticky scene.
    const scale = Math.max(1, root.clientWidth / 1680);
    root.style.setProperty('--canvas-scale', scale);
  };
  scaleCanvas();
  window.addEventListener('resize', scaleCanvas);

  const readingLine = document.querySelector('.reading-line');
  if (readingLine) {
    const article = document.querySelector('article');
    function setProgress() {
      const rect = article.getBoundingClientRect();
      const progress = (innerHeight - rect.top) / rect.height;
      readingLine.style.setProperty('--read', Math.max(0, Math.min(1, progress)));
    }
    setProgress();
    window.addEventListener('scroll', setProgress, { passive: true });
    window.addEventListener('resize', setProgress);
  }

  if (!reduced.matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target;
        reveal.unobserve(element);
        if (reduced.matches) continue;
        element.animate([
          { opacity: 0, transform: 'translateY(22px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 650, delay: Number(element.dataset.delay), fill: 'backwards', easing: 'cubic-bezier(.21,.76,.29,1)' });
      }
    });
    document.querySelectorAll('.workflow li,.workflow aside,.faq details,.reach-us .reach a,.stories .story').forEach(element => {
      const position = Array.from(element.parentNode.children).indexOf(element);
      element.dataset.delay = String(Math.min(2, position) * 85);
      reveal.observe(element);
    });
  }

  const player = document.querySelector('.player');
  if (!player) return;

  const screen = player.querySelector('.screen');
  const messages = [...player.querySelectorAll('.messages p')];
  const result = player.querySelector('.result');
  const play = player.querySelector('.play');
  const transcript = player.querySelector('.transcript');
  const chapters = player.querySelector('.chapters');
  const scenes = [];
  for (let i = 0; i < messages.length; i += 2) {
    scenes.push(messages.slice(i, i + 2));
  }
  if (scenes.at(-1).length === 2) scenes.push([]);
  scenes.at(-1).push(result);

  const canvas = player.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  // A bundle of closed curves, with a moving waist and two rotating poles.
  function draw(time) {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(470, 180);
    ctx.rotate(-.52 + Math.sin(time * .58) * .31);
    ctx.globalCompositeOperation = 'lighter';
    for (let line = 0; line < 48; line++) {
      const phase = line / 47 * Math.PI;
      ctx.beginPath();
      for (let i = 0; i <= 108; i++) {
        const a = i * Math.PI / 54;
        const twist = .87 * Math.sin(2 * a + time) + .44 * Math.cos(time + phase);
        const r = 118 + 12 * Math.sin(3 * a - time) + 8 * Math.cos(phase * 2 + time);
        const x = r * Math.cos(a);
        const y = r * Math.sin(a) * Math.cos(phase + twist);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = line < 16 ? '#719bff92' : line < 32 ? '#74fffba0' : '#e3edff89';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 1; i <= 90; i++) {
      const a = i * 2.4 + time * .09;
      const x = 470 + (156 + i * 3) * Math.cos(a);
      const y = 180 + (65 + i) * Math.sin(a);
      ctx.fillStyle = 'rgba(200,239,255,' + (.38 + .3 * Math.sin(i + time * 2)) + ')';
      ctx.beginPath();
      ctx.arc(x, y, i % 9 === 0 ? 3 : 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let index = 0;
  let expanded = false;
  let paused = reduced.matches;
  let finished = false;
  let visible = false;
  let frame;
  let elapsed = 0;
  let lastTick = 0;
  let motionTime = 0;
  let lastDraw = 0;
  const buttons = scenes.map((scene, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', i === scenes.length - 1 ? 'Show outcome' : 'Show exchange ' + (i + 1));
    button.addEventListener('click', () => {
      expanded = false;
      paused = true;
      show(i);
    });
    chapters.append(button);
    return button;
  });

  function tick(now) {
    const delta = Math.max(0, now - lastTick);
    lastTick = now;
    elapsed += delta;
    motionTime += delta;
    if (!reduced.matches && now - lastDraw >= 1000 / 60 - 1) {
      lastDraw = now;
      draw(motionTime / 1450);
    }
    const progress = Math.min(1, elapsed / 5400);
    buttons[index].style.setProperty('--played', progress);
    if (progress === 1) {
      if (index < scenes.length - 1) {
        show(index + 1);
      } else {
        finished = true;
        sync();
      }
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    const action = finished ? 'Replay' : paused || expanded ? 'Play' : 'Pause';
    play.setAttribute('aria-label', action);
    play.title = action;
    player.getAnimations({subtree:true}).forEach(animation => {
      if (animation.playState === 'finished') return;
      if (paused || document.hidden || !visible) animation.pause();
      else animation.play();
    });
    if (visible && !paused && !finished && !expanded && !document.hidden) {
      lastTick = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function show(next) {
    index = next;
    elapsed = 0;
    finished = false;
    screen.scrollTop = 0;
    player.classList.toggle('expanded', expanded);
    transcript.setAttribute('aria-expanded', String(expanded));
    transcript.textContent = expanded ? 'Close' : 'Transcript';
    scenes.forEach((scene, i) => {
      buttons[i].setAttribute('aria-pressed', String(!expanded && i === index));
      buttons[i].style.setProperty('--played', i < index || expanded ? 1 : 0);
      scene.forEach((item, j) => {
        item.getAnimations().forEach(animation => animation.cancel());
        item.hidden = !expanded && i !== index;
        if (item.hidden || paused || reduced.matches || expanded) return;
        item.animate([
          {opacity:0, transform:'translateY(22px) scale(.92)', filter:'blur(5px)'},
          {opacity:1, transform:'translateY(0) scale(1)', filter:'blur(0)'}
        ], {duration:620, delay:j * 1450, fill:'backwards', easing:'cubic-bezier(.18,.91,.23,1.12)'});
      });
    });
    sync();
  }

  play.addEventListener('click', () => {
    if (expanded || finished) {
      expanded = paused = false;
      show(0);
    } else {
      paused = !paused;
      sync();
    }
  });
  transcript.addEventListener('click', () => {
    expanded = !expanded;
    paused = true;
    show(index);
  });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    show(index);
  });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, {threshold:.15}).observe(player);
  player.querySelector('.transport').hidden = false;
  player.classList.add('ready');
  draw(0);
  show(0);
})();
