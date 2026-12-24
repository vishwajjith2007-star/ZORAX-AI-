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
  const messages = player.querySelector('.messages');
  const rows = Array.from(messages.children);
  const result = player.querySelector('.result');
  const play = player.querySelector('.play');
  const replay = player.querySelector('.replay');
  const transcript = player.querySelector('.transcript');
  const progress = player.querySelector('progress');
  const screen = player.querySelector('.screen');
  messages.append(result);
  let expanded = reduced.matches;
  let shown = 0;
  let paused = false;
  let visible = false;
  let timer;
  let complete = false;
  const pending = document.createElement('div');
  pending.className = 'pending';
  pending.setAttribute('aria-hidden', 'true');
  pending.innerHTML = '<i></i><i></i><i></i>';
  messages.after(pending);
  player.querySelector('.transport').hidden = false;
  progress.max = rows.length;

  function schedule() {
    clearTimeout(timer);
    const waiting = !paused && visible && !document.hidden && !complete;
    pending.hidden = !waiting;
    play.textContent = complete ? 'Done' : paused ? 'Play' : 'Pause';
    if (waiting) timer = setTimeout(() => render(shown + 1), 2600);
  }

  function render(count) {
    const advancing = count === shown + 1;
    const previousTop = messages.getBoundingClientRect().top;
    shown = count;
    complete = shown === rows.length;
    rows.forEach((row, i) => row.hidden = i >= shown);
    progress.value = shown;
    player.classList.toggle('running', !expanded);
    result.hidden = !complete;
    play.hidden = false;
    play.disabled = complete;
    transcript.textContent = expanded ? 'Collapse' : 'Show all';
    transcript.setAttribute('aria-expanded', String(expanded));
    schedule();
    if (!reduced.matches && !expanded) {
      const offset = (previousTop - messages.getBoundingClientRect().top) / Number(root.style.getPropertyValue('--canvas-scale'));
      if (offset > 0 && advancing) {
        messages.animate([{transform:'translateY(' + offset + 'px)'},{transform:'translateY(0)'}],
          {duration:440, easing:'cubic-bezier(.18,.78,.2,1)'});
      }
      rows[shown - 1].animate([{opacity:0, transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:460});
      if (complete) result.animate([{opacity:0},{opacity:1}],{duration:500});
    }
  }

  play.addEventListener('click', () => {
    paused = !paused;
    schedule();
  });
  transcript.addEventListener('click', () => {
    expanded = !expanded;
    render(rows.length);
  });
  replay.addEventListener('click', () => {
    paused = false;
    expanded = false;
    render(1);
  });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => {
    expanded = reduced.matches;
    render(rows.length);
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(screen);
  render(expanded ? rows.length : Math.min(3, rows.length));
})();
