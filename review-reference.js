/* CSS drives movement; holding a card pauses the entire row without losing its place. */
(() => {
  const section=document.getElementById('business-examples');
  const cards=[...section.querySelectorAll('.review-prototype-card')];
  const held=new Set();
  let keyboardPaused=false;
  function update(){section.dataset.reviewPaused=String(held.size>0||keyboardPaused);}
  function release(event){
    held.delete(event.pointerId);
    cards.forEach(card=>card.classList.remove('is-grabbed'));
    update();
  }
  cards.forEach((card,i)=>{
    const byline=card.querySelector('.review-byline');
    const avatar=document.createElement('span');avatar.className='review-initial-avatar';avatar.setAttribute('aria-hidden','true');
    avatar.textContent=byline.querySelector('strong').textContent.split(' ').map(s=>s[0]).slice(0,2).join('');
    card.prepend(byline);card.prepend(avatar);card.tabIndex=0;
    card.setAttribute('aria-label','Review by '+byline.querySelector('strong').textContent+'. Hold to pause, release to resume. Press Space to toggle pause.');
    const phase=((.5-i/cards.length)+1)%1;
    card.style.setProperty('--review-delay',`${-(phase*23.4).toFixed(3)}s`);
    card.addEventListener('pointerdown',event=>{
      if(event.pointerType==='mouse'&&event.button!==0)return;
      held.add(event.pointerId);card.classList.add('is-grabbed');update();
      if(card.setPointerCapture)card.setPointerCapture(event.pointerId);
    });
    card.addEventListener('lostpointercapture',release);
    card.addEventListener('keydown',event=>{
      if(event.code==='Space'||event.key===' '){event.preventDefault();keyboardPaused=!keyboardPaused;update();}
      if(event.key==='Escape'){keyboardPaused=false;held.clear();update();}
    });
    card.addEventListener('blur',()=>{keyboardPaused=false;update();});
  });
  addEventListener('pointerup',release);addEventListener('pointercancel',release);
  addEventListener('blur',()=>{held.clear();keyboardPaused=false;cards.forEach(card=>card.classList.remove('is-grabbed'));update();});
  section.classList.add('reviews-reference');update();ZoraxMotion.watch(section);
})();
