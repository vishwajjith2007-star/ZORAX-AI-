/* A single clock for visible animations. No timers run in a hidden tab. */
(() => {
  const tasks=new Set(),states=new WeakMap();
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let timer=null;
  const allowed=()=>!document.hidden&&!media.matches&&document.documentElement.dataset.motion!=='paused'&&!document.querySelector('dialog[open]');
  const visible=element=>states.get(element)&&!element.closest('[inert]');
  function refresh(){
    document.documentElement.dataset.modalOpen=String(!!document.querySelector('dialog[open]'));
    const active=allowed()&&[...tasks].some(t=>visible(t.element));
    if(active&&timer===null)timer=setInterval(()=>{
      const now=performance.now();
      for(const t of tasks){if(visible(t.element)&&now-t.last>=t.ms){t.last=now;t.callback();}}
    },100);
    if(!active&&timer!==null){clearInterval(timer);timer=null;}
  }
  const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{
    for(const entry of entries){states.set(entry.target,entry.isIntersecting);entry.target.classList.toggle('motion-offscreen',!entry.isIntersecting);}
    refresh();
  },{threshold:0}):null;
  function watch(element){
    if(!element||states.has(element))return;
    states.set(element,!observer);if(observer)observer.observe(element);
  }
  window.ZoraxMotion={watch,every(element,callback,ms){watch(element);tasks.add({element,callback,ms,last:performance.now()});refresh();}};
  document.addEventListener('visibilitychange',refresh);media.addEventListener('change',refresh);
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  document.querySelectorAll('dialog,.hero-hold').forEach(element=>new MutationObserver(refresh).observe(element,{attributes:true,attributeFilter:['open','inert']}));
  document.querySelectorAll('.hero-hold,.flow-ribbon,.integrations-surface,.service-art,.system-cinema').forEach(watch);
})();
