const dollar = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const colors = ['#55d8d2', '#92a9ff', '#ffb777', '#f494bd'];

function duration(seconds) {
  const minutes = Math.floor(seconds / 60);
  return minutes ? minutes + ' min ' + seconds % 60 + ' sec' : seconds + ' sec';
}

function response(delays) {
  const total = delays.reduce((sum, seconds) => sum + seconds, 0);
  const stages = ['Form to CRM', 'CRM to assignment', 'Assignment to send', 'Send to delivery'];
  const longest = Math.max(...delays);
  const slow = stages.filter((stage, i) => delays[i] === longest);
  const clock = [Math.floor(total / 60), total % 60].map(n => String(n).padStart(2, '0')).join(':');
  return {
    value: clock,
    label: 'Total wait · min / sec',
    parts: delays,
    detail: total ? 'Longest delay · ' + slow.join(' and ') + ' (' + duration(longest) + ')' :
      'All four stages took zero seconds. Verify the timestamp precision.'
  };
}

function ads([spend, leads, booked, attended]) {
  if (leads < booked || booked < attended) {
    return {error:'Bookings cannot exceed leads. Attendance cannot exceed bookings.'};
  }
  const cost = count => count ? dollar.format(spend / count) : '—';
  return {
    value: cost(attended),
    label: 'Per attended call',
    parts: [attended, booked - attended, leads - booked],
    detail: 'Per lead ' + cost(leads) + ' · Per booking ' + cost(booked),
    legend: ['Attended', 'Didn’t attend', 'Unbooked']
  };
}

function slots([available, length, gap]) {
  const count = Math.floor((available + gap) / (length + gap));
  const buffer = Math.max(count - 1, 0) * gap;
  const left = available - count * length - buffer;
  return {
    value: String(count),
    label: count === 1 ? 'Call fits' : 'Calls fit',
    parts: [count * length, buffer, left],
    detail: count ? 'Last call ends ' + (available - left) + ' min into the window.' : 'The window is shorter than one call.',
    legend: ['Calls', 'Breaks', 'Free']
  };
}

const calculators = { response, ads, slots };
const ranges = {response:[600,120,120,60], ads:[5000,200,100,100], slots:[480,120,60]};
const units = {response:['s','s','s','s'], ads:['USD','','',''], slots:['min','min','min']};

for (const widget of document.querySelectorAll('[data-calc]')) {
  const kind = widget.dataset.calc;
  const form = widget.querySelector('form');
  const inputs = Array.from(form.querySelectorAll('input'));
  const output = form.querySelector('output');
  const reset = form.querySelector('button');
  const controls = document.createElement('div');
  controls.className = 'controls';
  form.prepend(controls);
  const sliders = inputs.map((input, i) => {
    const label = input.parentElement;
    const title = label.textContent;
    label.htmlFor = input.id = kind + '-' + i;
    label.textContent = title.replace(' (minutes)', '').replace(' ($)', '');
    const row = document.createElement('div');
    row.className = 'adjust';
    row.style.setProperty('--accent', kind === 'response' ? colors[i] : colors[0]);
    const field = document.createElement('div');
    field.className = 'numeric';
    field.append(input, units[kind][i]);
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = input.min;
    slider.step = input.step;
    slider.setAttribute('aria-label', title + (kind === 'response' ? ' in seconds' : ''));
    slider.addEventListener('input', () => { input.value = slider.value; });
    row.append(label, field, slider);
    controls.append(row);
    return slider;
  });
  controls.append(reset);

  const count = kind === 'response' ? 4 : 3;
  output.innerHTML = '<span class="dial"><span class="reading"></span><span class="unit"></span></span><span class="legend"></span><span class="summary"></span>';
  const dial = output.querySelector('.dial');
  const reading = output.querySelector('.reading');
  const unit = output.querySelector('.unit');
  const legend = output.querySelector('.legend');
  const detail = output.querySelector('.summary');
  const arcs = [];
  // Stroke lengths are normalized to 100 so every segment represents its actual share.
  const ns = 'http://www.w3.org/2000/svg';
  const ring = document.createElementNS(ns, 'svg');
  ring.setAttribute('viewBox', '0 0 200 200');
  ring.setAttribute('aria-hidden','true');
  dial.prepend(ring);
  for (let i = 0; i < count; i++) {
    const arc = document.createElementNS(ns, 'circle');
    arc.setAttribute('cx', '100');
    arc.setAttribute('cy', '100');
    arc.setAttribute('r', '89');
    arc.setAttribute('pathLength', '100');
    arc.setAttribute('stroke', colors[i]);
    ring.append(arc);
    arcs.push(arc);
  }

  function update() {
    const invalid = inputs.find(input => !input.validity.valid);
    const numbers = inputs.map(input => input.valueAsNumber);
    sliders.forEach((slider, i) => {
      if (!inputs[i].validity.valid) return;
      slider.max = Math.max(ranges[kind][i], Number(slider.max || 0), numbers[i]);
      slider.value = numbers[i];
      const fraction = (numbers[i] - slider.min) / (slider.max - slider.min);
      slider.style.setProperty('--fill', fraction * 100 + '%');
    });
    const data = invalid ? {error:invalid.validationMessage} : calculators[kind](numbers);
    const parts = data.parts || Array(count).fill(0);
    const total = parts.reduce((sum, part) => sum + part, 0);
    let start = 0;
    arcs.forEach((arc, i) => {
      const fraction = total ? 100 * parts[i] / total : 0;
      arc.style.strokeDasharray = fraction + ' 100';
      arc.style.strokeDashoffset = -start;
      start += fraction;
    });
    const next = data.value ?? '—';
    if (next !== reading.textContent) {
      reading.textContent = next;
      reading.style.fontSize = Math.min(29, 123 / next.length) + 'cqi';
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        reading.getAnimations().forEach(animation => animation.cancel());
        reading.animate([{transform:'translateY(4px)'},{transform:'none'}],{duration:180});
      }
    }
    unit.textContent = data.label || 'Check inputs';
    detail.textContent = data.error || data.detail;
    legend.replaceChildren();
    data.legend?.forEach((name, i) => {
      const item = document.createElement('span');
      item.textContent = name + ' ' + parts[i] + (kind === 'slots' ? ' min' : '');
      item.style.setProperty('--accent', colors[i]);
      legend.append(item);
    });
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', () => {
    sliders.forEach(slider => slider.removeAttribute('max'));
    requestAnimationFrame(update);
  });
  update();
  widget.hidden = false;
}
