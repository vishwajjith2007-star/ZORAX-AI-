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
  const ink = '#102238';
  const white = '#f6f8ff';
  const mint = '#90f3d7';
  const sky = '#a9d9ff';
  const faint = '#aaceed42';
  const panel = '#10253ef2';
  const clamp = n => Math.min(1, Math.max(0, n));
  const ease = n => 1 - (1 - clamp(n)) ** 3;

  function box(x, y, w, h, radius, fill, outline) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function dot(x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function label(value, x, y, size, color = white, align = 'center') {
    ctx.font = '500 ' + size + 'px "Inter Tight", Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }

  function line(path, color, width = 2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  }

  function check(x, y, color = ink) {
    ctx.save();
    ctx.translate(x, y);
    line('M-6 0l4 4 8-9', color, 2.5);
    ctx.restore();
  }

  function glow(x, y, radius, color) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, 'transparent');
    dot(x, y, radius, light);
  }

  // An inquiry moves from the form to a text thread.
  function speed(step, t) {
    const y = Math.sin(t * 3) * 3;
    const travel = step === 0 ? ease(t / 2.1) : 1;
    const stage = ['Window leak', 'ZIP · 60614', 'Morning call', 'Callback set'][step];
    ctx.save();
    ctx.translate(0, y);
    box(22, 32, 134, 115, 16, white);
    label('Website form', 37, 55, 15, ink, 'left');
    for (let i = 0; i < 2; i++) {
      box(37, 73 + i * 19, 102, 8, 4, '#dae4ef');
      box(37, 73 + i * 19, 77 - i * 22, 8, 4, '#97b2cb');
    }
    box(37, 112, 102, 23, 8, '#2466e9');
    label('Sent', 88, 123, 13);
    ctx.restore();
    for (let i = 0; i < 23; i++) {
      const peak = 5 + 21 * Math.sin(Math.PI * i / 22);
      const h = peak * (.62 + .37 * Math.sin(t * 6 - i * .92));
      box(164 + i * 5, 90 - h, 2.5, h * 2, 2, i / 22 < travel ? sky : faint);
    }
    const x = 166 + travel * 107;
    glow(x, 90, 35, '#7aefff99');
    dot(x, 90, 4, white);
    ctx.save();
    ctx.translate(0, -y);
    box(284, 13, 164, 154, 24, panel, '#d6eaff77');
    box(344, 22, 44, 4, 2, faint);
    label('SMS', 366, 47, 14, sky);
    box(295, 64, 127, 34, [13,13,13,3], white);
    label(['What needs fixing?', 'What ZIP code?', 'Best time?', 'Request routed'][step], 358, 81, 14, ink);
    ctx.globalAlpha = clamp((t - .95) * 3);
    box(310, 108, 127, 35, [13,13,3,13], step === 3 ? mint : '#2466e9');
    label(stage, 373, 126, 15, step === 3 ? ink : white);
    ctx.restore();
  }

  // Reactivate one contact in a stack of dormant records.
  function reconnect(step, t) {
    const lift = ease(t / 1.3);
    const offset = step ? 0 : (1 - lift) * 24;
    for (let i = 2; i > 0; i--) {
      ctx.save();
      ctx.translate(235, 89);
      ctx.rotate((i === 1 ? -.12 : .12) * (1 - offset / 60));
      box(-150, -44 + i * 8, 300, 91, 17, '#223e58', '#adc9e56b');
      ctx.restore();
    }
    const y = 28 + offset + 2 * Math.sin(t * 2.4);
    box(78, y, 314, 95, 18, white);
    dot(121, y + 47, 26, '#1f3956');
    label('M', 121, y + 48, 23);
    dot(139, y + 66, 7, '#fff');
    dot(139, y + 66, 5, '#18b989');
    label('Mia', 164, y + 33, 23, ink, 'left');
    label(['September check-in','Kitchen remodel','Follow-up for Jordan'][step], 164, y + 62, 15, '#46647f', 'left');
    const pulse = (t % 1.8) / 1.8;
    ctx.save();
    ctx.globalAlpha = 1 - pulse;
    dot(352, y + 46, 17 + pulse * 25, '#23b89166');
    ctx.restore();
    dot(352, y + 46, 17, '#057d68');
    if (step === 2) check(352, y + 46, white);
    else {
      ctx.save();
      ctx.translate(352, y + 46);
      ctx.rotate(-Math.PI * 2 * (1 - lift));
      line('M7 0a7 7 0 1 1-2-5M5-10v6H-1', white);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = lift;
    box(145, 124, 180, 35, 18, mint);
    label(['Back in touch', 'Reply received', 'Interest renewed'][step], 235, 142, 16, ink);
    ctx.restore();
  }

  function calendar(step, t) {
    box(31, 12, 408, 156, 22, panel, faint);
    label('20 min', 54, 37, 16, white, 'left');
    label('Mountain time', 417, 37, 14, sky, 'right');
    const move = ease(t / 1.25);
    const highlight = step ? 291 : 50 + 241 * move;
    box(highlight, 56, 66, 38, 11, '#bde1ff');
    ['Mon','Tue','Wed','Thu','Fri'].forEach((day, i) => {
      const x = 83 + 80 * i;
      label(day, x, 75, 17, Math.abs(x - highlight - 33) < 32 ? ink : white);
    });
    if (step === 0) {
      for (let i = 0; i < 12; i++) {
        const active = i / 12 < move;
        box(52 + i * 31, 113, 24, 30, 6, active ? (i % 4 === 1 ? mint : '#415f7c') : faint);
      }
    } else if (step === 1) {
      box(51, 110, 177, 40, 12, '#264262', faint);
      label('1:30 PM', 139, 131, 17);
      const picked = t > 1.45;
      box(241, 110, 177, 40, 12, picked ? mint : '#264262', faint);
      label('3:00 PM', 329, 131, 17, picked ? ink : white);
      if (picked) check(395, 130);
    } else {
      box(51, 110, 367, 40, 12, mint);
      check(94, 130);
      label('Booked  ·  Thursday at 3 PM', 245, 131, 17, ink);
    }
  }

  function qualify(step, t) {
    const destinations = ['Commercial','Residential','Other'];
    const target = [34,90,146];
    const selected = step > 0 || t > 1.4;
    target.forEach((y, i) => {
      const active = selected && i === 0;
      line('M153 90 C224 90 224 ' + y + ' 294 ' + y, active ? mint : faint);
      box(294, y - 21, 161, 42, 13, active ? mint : panel, faint);
      label(step === 2 && !i ? 'Austin sales' : destinations[i], 374, y, 16, active ? ink : white);
    });
    box(15, 59, 138, 62, 18, white);
    label(['Cleaning','Austin office','Twice weekly'][step], 84, 90, 17, ink);
    const u = (t * .58) % 1;
    const x = 153 + 141 * u;
    const y = 90 - (selected ? 56 * u * u * (3 - 2 * u) : 0);
    glow(x, y, 27, '#8affe2ad');
    dot(x, y, 5, mint);
    if (step === 2) check(433, 34);
  }

  function mortgage(step, t) {
    // The highlighted stop follows the borrower from ad to calendar.
    const xs = [52, 173, 295, 417];
    const ys = [96, 59, 96, 59];
    const paths = [
      'M52 96C112 96 113 59 173 59',
      'M173 59C233 59 235 96 295 96',
      'M295 96C355 96 357 59 417 59'
    ];
    paths.forEach((path, i) => {
      line(path, faint, 3);
      if (i < step) {
        ctx.save();
        ctx.setLineDash([145,145]);
        ctx.lineDashOffset = i === step - 1 ? 145 * (1 - ease(t / 1.25)) : 0;
        line(path, mint, 3);
        ctx.restore();
      }
    });
    const icons = [
      'M-8 20V3h-6v-8h6v-5q0-11 12-11h7v8H6q-4 0-4 5v3h9L9 3H2v17Z',
      'M-16 10V-7Q-16-14-9-14H9Q16-14 16-7V4Q16 11 9 11H-6L-15 17Z M-8-5H8M-8 2H3',
      'M-16 0L0-15 16 0M-12-3V14H-3V5H3V14H12V-3',
      'M-15-11H15V15H-15ZM-8-16V-7M8-16V-7M-15-3H15M-6 5L-1 10 7 2'
    ];
    xs.forEach((x, i) => {
      const y = ys[i];
      ctx.save();
      ctx.translate(x,y);
      if (i === step) {
        glow(0,0,55,'#93fcff88');
        const radius = 37 + 4 * Math.sin(t * 3);
        box(-radius,-radius,radius*2,radius*2,24,'transparent','#b7f3ff88');
      }
      const fill = [ '#226af1',white,'#bdd9ff',mint ][i];
      box(-30,-30,60,60,18,i <= step ? fill : panel,faint);
      if (i === 0) {
        ctx.fillStyle = white;
        ctx.fill(new Path2D(icons[i]));
      } else line(icons[i], i <= step ? ink : sky,2.5);
      label(['Ad lead','SMS','Purchase','Booked'][i],0,55,15,i <= step ? white : '#b0c6df');
      ctx.restore();
    });
  }

  const visuals = { speed, reconnect, calendar, qualify, mortgage };
  const renderScene = visuals[canvas.dataset.scene];
  function draw(seconds) {
    if (!ctx) return;
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,470,180);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    renderScene(expanded ? scenes.length - 1 : index, seconds);
  }
  let index = 0;
  let expanded = false;
  let paused = reduced.matches;
  let finished = false;
  let visible = false;
  let frame;
  let elapsed = 0;
  let lastTick = 0;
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
    if (!reduced.matches && now - lastDraw >= 1000 / 60 - 1) {
      lastDraw = now;
      draw(elapsed / 1000);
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
    draw(paused || expanded || reduced.matches ? 5.4 : 0);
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
  show(0);
})();
