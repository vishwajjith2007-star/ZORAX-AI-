(() => {
  const demo=document.getElementById('return-customer-demo');
  if(!demo)return;
  const pause=document.getElementById('return-demo-pause');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed=0,paused=false,visible=true,last=performance.now();
  const staticView=()=>media.matches||document.documentElement.dataset.motion==='paused';
  let previousRender='';
  function render(){
    const settled=staticView();
    const signature=JSON.stringify([elapsed<1400?'idle':elapsed<3400?'offer':elapsed<4500?'typing':elapsed<6500?'reply':'handoff',paused,settled,visible,document.hidden]);
    if(signature===previousRender)return;
    previousRender=signature;
    demo.dataset.returnPhase=settled?'handoff':elapsed<1400?'idle':elapsed<3400?'offer':elapsed<4500?'typing':elapsed<6500?'reply':'handoff';
    demo.dataset.paused=String(paused||settled||!visible||document.hidden);
    pause.disabled=settled;
    pause.setAttribute('aria-pressed',String(paused||settled));
    pause.setAttribute('aria-label',settled?'Lead Reactivation demo motion off':paused?'Play Lead Reactivation demo':'Pause Lead Reactivation demo');
    pause.textContent=paused||settled?'▷':'Ⅱ';
  }
  pause.addEventListener('click',()=>{paused=!paused;last=performance.now();render();});
  document.getElementById('return-demo-replay').addEventListener('click',()=>{elapsed=0;last=performance.now();render();});
  media.addEventListener('change',render);
  document.addEventListener('visibilitychange',()=>{last=performance.now();render();});
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=performance.now();render();},{threshold:.2}).observe(demo);
  ZoraxMotion.every(demo,()=>{
    const now=performance.now(),delta=Math.min(250,now-last);last=now;
    if(paused||staticView()||!visible||document.hidden)return;
    elapsed=(elapsed+delta)%12000;render();
  },100);
  render();
})();
