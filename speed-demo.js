(() => {
  const demo=document.getElementById('speed-lead-demo');
  if(!demo)return;
  const pause=document.getElementById('speed-demo-pause');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const context='Inbound enquiries to answer.';
  const reply='Hi Morgan, thanks for the brief. I can help with new enquiries. Where do most of your leads come from?';
  let elapsed=0,paused=false,visible=true,last=performance.now();
  const staticView=()=>media.matches||document.documentElement.dataset.motion==='paused';
  let previousRender='';
  function render(){
    const settled=staticView();
    const signature=JSON.stringify([elapsed<1400?'ready':elapsed<2300?'click':elapsed<2850?'sent':'reply',Math.min(context.length,Math.max(0,Math.floor((elapsed-100)/37))),paused,settled,visible,document.hidden]);
    if(signature===previousRender)return;
    previousRender=signature;
    demo.dataset.speedPhase=settled?'reply':elapsed<1400?'ready':elapsed<2300?'click':elapsed<2850?'sent':'reply';
    document.getElementById('speed-context-text').textContent=settled?context:context.slice(0,Math.max(0,Math.floor((elapsed-100)/37)));
    document.getElementById('speed-reply-text').textContent=reply;
    demo.dataset.paused=String(paused||settled||!visible||document.hidden);
    pause.disabled=settled;
    pause.setAttribute('aria-pressed',String(paused||settled));
    pause.setAttribute('aria-label',settled?'Speed 2 Lead demo motion off':paused?'Play Speed 2 Lead demo':'Pause Speed 2 Lead demo');
    pause.textContent=paused||settled?'▷':'Ⅱ';
  }
  pause.addEventListener('click',()=>{paused=!paused;last=performance.now();render();});
  document.getElementById('speed-demo-replay').addEventListener('click',()=>{elapsed=0;last=performance.now();render();});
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
