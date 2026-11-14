(() => {
  const demo=document.getElementById('aeo-search-demo');
  if(!demo)return;
  const query=document.getElementById('aeo-search-query');
  const pause=document.getElementById('aeo-search-pause');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const text='Roofing in nevada';
  let elapsed=0,paused=false,visible=true,last=performance.now();
  const globallyPaused=()=>media.matches||document.documentElement.dataset.motion==='paused';
  let previousRender='';
  function render(){
    const staticView=globallyPaused();
    const signature=JSON.stringify([elapsed<2300?'typing':elapsed<3700?'loading':elapsed<5800?'answer':'business',Math.min(16,Math.max(0,Math.floor((elapsed-400)/90))),paused,staticView,visible,document.hidden]);
    if(signature===previousRender)return;
    previousRender=signature;
    query.textContent=staticView?text:text.slice(0,Math.max(0,Math.floor((elapsed-400)/90)));
    demo.dataset.searchPhase=staticView?'business':elapsed<2300?'typing':elapsed<3700?'loading':elapsed<5800?'answer':'business';
    demo.dataset.paused=String(paused||staticView||!visible||document.hidden);
    pause.disabled=staticView;
    pause.setAttribute('aria-pressed',String(paused||staticView));
    pause.setAttribute('aria-label',staticView?'Search demo motion off':paused?'Play search demo':'Pause search demo');
    pause.textContent=paused||staticView?'▷':'Ⅱ';
  }
  pause.addEventListener('click',()=>{paused=!paused;last=performance.now();render();});
  document.getElementById('aeo-search-replay').addEventListener('click',()=>{elapsed=0;last=performance.now();render();});
  media.addEventListener('change',render);
  document.addEventListener('visibilitychange',()=>{last=performance.now();render();});
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=performance.now();render();},{threshold:.2}).observe(demo);
  ZoraxMotion.every(demo,()=>{
    const now=performance.now(),delta=Math.min(250,now-last);last=now;
    if(paused||globallyPaused()||!visible||document.hidden)return;
    elapsed=(elapsed+delta)%12000;render();
  },100);
  render();
})();
