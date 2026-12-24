const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionAllowed = () => !reducedMotion.matches && document.documentElement.dataset.motion !== 'paused';

// Primary navigation is always visible; no theme or menu switches.
document.documentElement.dataset.theme='navy';
const closeMenus=()=>{};

// Local clock in the growth-system preview.
function updateTime() { $('#system-time').textContent = new Date().toLocaleTimeString('en-GB', { hour12: false }); }
updateTime(); ZoraxMotion.every(document.querySelector('.hero-hold'), updateTime, 1000);
$('#year').textContent = new Date().getFullYear();
const telemetry = $('#telemetry');
// Feature highlight tracks the actual grid or carousel geometry.
let featureIndex = 0;
let featureHover = false;
const features = $$('.feature');
function highlightFeature(index) {
  featureIndex = index;
  const feature = features[index];
  $('.feature-progress').style.width = `${feature.offsetWidth}px`;
  $('.feature-progress').style.transform = `translateX(${feature.offsetLeft}px)`;
  features.forEach((item, i) => item.classList.toggle('active', i === index));
}
features.forEach((feature, index) => {
  feature.addEventListener('mouseenter', () => { featureHover = true; highlightFeature(index); });
  feature.addEventListener('mouseleave', () => { featureHover = false; });
});
ZoraxMotion.every(document.querySelector('.hero-hold'), () => { if (!featureHover && motionAllowed() && innerWidth > 760 && !document.hidden) highlightFeature((featureIndex + 1) % features.length); }, 4000);
window.addEventListener('resize', () => highlightFeature(featureIndex));
highlightFeature(0);

const scenarios = [
  'Speed 2 Lead: reply to new enquiries, ask what they need, and pass interested people to your team.',
  'Lead Reactivation: follow up with people who enquired before and see who is still interested.',
  'AEO: make your website clearer so AI tools can understand what your business offers.',
  'Follow up with people whose calls you missed, find out what they needed, and arrange a callback.',
  'Help people book a time, send reminders, and make it easier to reschedule.',
  'Check in after a quote, collect questions, and let your team know who wants to move ahead.',
  'Answer common questions about your services and pass anything that needs a person to your team.',
  'Follow up with previous customers about renewals, reorders, or another appointment.',
  'Tell us what you want to get done and how you handle it today. We’ll discuss what can be built around your process.'
];
let selectedScenario = 0;
$$('[data-scenario]').forEach(button => button.addEventListener('click', () => {
  $$('[data-scenario]').forEach(item => { item.classList.toggle('selected', item === button); item.setAttribute('aria-pressed', String(item === button)); });
  selectedScenario = Number(button.dataset.scenario);
  $('#scenario-copy').textContent = scenarios[selectedScenario];
}));

const numberFormat = new Intl.NumberFormat('en-US');
const moneyFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
function updateCalculator() {
  const leads = Number($('#lead-volume').value);
  const rate = Math.min(1000, Math.max(1, Number($('#hourly-rate').value) || 30));
  const manual = leads * 12 / 60;
  const saved = Math.round(manual * .8);
  $('#lead-output').textContent = numberFormat.format(leads);
  $('#hours-result').textContent = numberFormat.format(saved);
  $('#savings-result').textContent = moneyFormat.format(saved * rate);
  $('#calls-result').replaceChildren(document.createTextNode(`+${numberFormat.format(Math.round(leads * .02))}`), Object.assign(document.createElement('span'), { textContent: '/mo' }));
  $('#manual-hours').textContent = `${Math.round(manual)}h`;
  $('#auto-hours').textContent = `${Math.round(manual * .2)}h`;
  const progress = (leads - 100) / 4900 * 100;
  $('#lead-volume').style.background = `linear-gradient(to right,var(--text) ${progress}%,var(--line) ${progress}%)`;
}
$('#lead-volume').addEventListener('input', updateCalculator);
$('#hourly-rate').addEventListener('input', updateCalculator);
$('#hourly-rate').addEventListener('change', () => { $('#hourly-rate').value = Math.min(1000, Math.max(1, Number($('#hourly-rate').value) || 30)); updateCalculator(); });
updateCalculator();
$('.assumptions-button').addEventListener('click', () => {
  const expanded = $('.assumptions-button').getAttribute('aria-expanded') === 'true';
  $('.assumptions-button').setAttribute('aria-expanded', String(!expanded));
  $('#assumptions').hidden = expanded; $('.assumptions-button span').textContent = expanded ? '+' : '−';
});

// Onboarding produces a local downloadable brief. No lead capture is implied.
const onboarding = $('#onboarding-dialog');
let briefUrl;
$$('[data-onboard]').forEach(button => button.addEventListener('click', () => {
  closeMenus(); $('#brief-form').hidden = false; $('#brief-success').hidden = true; onboarding.showModal();
}));
$$('.dialog-close').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
$$('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
}));
$('#brief-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const brief = `ZORAX AI — PROJECT BRIEF\n\nName: ${String(data.get('name')).trim()}\nWork email: ${String(data.get('email')).trim()}\nFocus: ${data.get('goal')}\n\nContext\n${String(data.get('context')).trim()}\n\nNext step: Share this brief with Zorax AI by email (elodie@zoraxai.com), WhatsApp (https://wa.me/917904937860) or Instagram (https://www.instagram.com/zorax.ai_/).\nThis brief was created locally. It has not been submitted and no meeting has been booked.\n`;
  if (briefUrl) URL.revokeObjectURL(briefUrl);
  briefUrl = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
  $('#download-brief').href = briefUrl;
  $('#brief-form').hidden = true; $('#brief-success').hidden = false; $('#download-brief').focus();
});
$('#scenario-plan').addEventListener('click', () => {
  const goals = [0, 1, 2, 4, 4, 4, 4, 4, 4];
  $('#brief-form [name=goal]').selectedIndex = goals[selectedScenario];
  $('#brief-form [name=context]').value = selectedScenario === 8 ? '' : scenarios[selectedScenario];
});
$('#privacy-trigger').addEventListener('click', () => $('#privacy-dialog').showModal());
$('#privacy-done').addEventListener('click', () => $('#privacy-dialog').close());
window.addEventListener('beforeunload', () => { if (briefUrl) URL.revokeObjectURL(briefUrl); });

// One ordered source of truth for navigation: no stale observer entry wins.
(() => {
  const links = [...document.querySelectorAll('.nav-pill a, #mobile-menu a')];
  const ids = ['architecture', 'solutions', 'integrations', 'about'];
  let queued = false;
  function updateNavigation() {
    queued = false;
    const line = Math.min(160, innerHeight * .22);
    let active = '';
    for (const id of ids) {
      const section = document.getElementById(id);
      if (section && section.getBoundingClientRect().top <= line) active = id;
    }
    links.forEach(link => {
      const selected = link.hash === `#${active}`;
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleNavigation() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(updateNavigation);
  }
  // Resolve the section's document position explicitly; never scroll to a sticky child.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.hash === '#main') return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    const top = Math.max(0, target.getBoundingClientRect().top + scrollY - (link.hash === '#home' ? 0 : 24));
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    scrollTo({ top, behavior: motionAllowed() ? 'smooth' : 'instant' });
    scheduleNavigation();
  });
  addEventListener('scroll', scheduleNavigation, { passive: true });
  addEventListener('resize', scheduleNavigation, { passive: true });
  addEventListener('pageshow', scheduleNavigation);
  updateNavigation();
})();
