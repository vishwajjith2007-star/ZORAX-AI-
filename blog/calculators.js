const dollar = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function duration(seconds) {
  const minutes = Math.floor(seconds / 60);
  return minutes ? minutes + ' min ' + seconds % 60 + ' sec' : seconds + ' sec';
}

function response(delays) {
  const total = delays.reduce((sum, seconds) => sum + seconds, 0);
  const stages = ['Form to CRM', 'CRM to assignment', 'Assignment to send', 'Send to delivery'];
  const longest = Math.max(...delays);
  const slow = stages.filter((stage, i) => delays[i] === longest);
  if (!total) return 'All four stages took zero seconds. Verify the timestamp precision.';
  return 'Total wait: ' + duration(total) + '. Longest delay: ' + slow.join(' and ') + ' (' + duration(longest) + ').';
}

function ads([spend, leads, booked, attended]) {
  if (leads < booked || booked < attended) {
    return 'Check the counts. Bookings must fit within leads, and attendance within bookings.';
  }
  const cost = count => count ? dollar.format(spend / count) : 'unavailable';
  return 'Per lead: ' + cost(leads) + ' · Per booking: ' + cost(booked) + ' · Per attended call: ' + cost(attended);
}

function slots([available, length, gap]) {
  const count = Math.floor((available + gap) / (length + gap));
  const used = count * length + Math.max(count - 1, 0) * gap;
  return count + (count === 1 ? ' call fits' : ' calls fit') + ' with ' + (available - used) + ' minutes left.';
}

const calculators = { response, ads, slots };
for (const widget of document.querySelectorAll('[data-calc]')) {
  const form = widget.querySelector('form');
  const inputs = Array.from(form.querySelectorAll('input'));
  const output = form.querySelector('output');
  function update() {
    const invalid = inputs.find(input => !input.validity.valid);
    if (invalid) {
      output.textContent = invalid.validationMessage;
      return;
    }
    output.textContent = calculators[widget.dataset.calc](inputs.map(input => input.valueAsNumber));
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', () => requestAnimationFrame(update));
  update();
  widget.hidden = false;
}
