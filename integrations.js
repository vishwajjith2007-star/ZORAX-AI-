(() => {
  const section = document.querySelector('.integrations-surface');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.getElementById('integration-motion');
  const choices = [...section.querySelectorAll('[data-workflow]')];
  const examples = [
    {category:'Speed 2 Lead',goal:0,apps:[['typeform','Typeform'],['hubspot','HubSpot'],['gmail','Gmail']],copy:'Capture a Typeform enquiry, add the contact to HubSpot, and start a Gmail follow-up.'},
    {category:'Lead Reactivation',goal:1,apps:[['salesforce','Salesforce'],['whatsapp','WhatsApp'],['slack','Slack']],copy:'Revisit quiet Salesforce leads, reconnect on WhatsApp, and notify your team in Slack when someone replies.'},
    {category:'AEO',goal:2,apps:[['notion','Notion'],['openai','OpenAI'],['clickup','ClickUp']],copy:'Use Notion content to draft clearer answers with OpenAI, then queue the edits for review in ClickUp.'}
  ];
  let selected=0,paused=false,visible=true,elapsed=0;
  const canAnimate=()=>!paused&&!media.matches&&document.documentElement.dataset.motion!=='paused'&&!document.hidden&&visible;
  function select(index){
    selected=index;elapsed=0;
    const example=examples[index];
    document.getElementById('integration-workflow-category').textContent=example.category;
    document.getElementById('integration-workflow-copy').textContent=example.copy;
    const chain=document.getElementById('integration-chain');chain.replaceChildren();
    example.apps.forEach(([slug,name],i)=>{
      if(i){const arrow=document.createElement('span');arrow.textContent='→';chain.append(arrow);}
      const img=document.createElement('img');img.src=`assets/apps/${slug}.webp`;img.alt=name;img.width=33;img.height=33;chain.append(img);
    });
    choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
  }
  function updateMotion(){
    section.dataset.paused=String(!canAnimate());
    motion.disabled=media.matches||document.documentElement.dataset.motion==='paused';
    motion.setAttribute('aria-pressed',String(paused||media.matches||document.documentElement.dataset.motion==='paused'));
    motion.setAttribute('aria-label',media.matches?'Integrations motion off: reduced motion preference':paused?'Play integrations animation':'Pause integrations animation');
    motion.textContent=paused||media.matches?'▷':'Ⅱ';
  }
  choices.forEach(button=>button.addEventListener('click',()=>select(Number(button.dataset.workflow))));
  motion.addEventListener('click',()=>{paused=!paused;updateMotion();});
  const browse=document.getElementById('integration-browse');
  browse.addEventListener('click',()=>{
    const expanded=browse.getAttribute('aria-expanded')==='true';
    browse.setAttribute('aria-expanded',String(!expanded));
    document.getElementById('integration-directory').hidden=expanded;
    browse.firstChild.textContent=expanded?'Browse apps ':'Hide apps ';
    browse.querySelector('span').textContent='';
  });
  // Existing onboarding opens first; this handler pre-fills the matching project brief.
  document.getElementById('integration-plan').addEventListener('click',()=>{
    const example=examples[selected];
    document.querySelector('#brief-form [name=goal]').selectedIndex=example.goal;
    document.querySelector('#brief-form [name=context]').value=example.copy;
  });
  media.addEventListener('change',updateMotion);
  document.addEventListener('visibilitychange',updateMotion);
  new MutationObserver(updateMotion).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;section.dataset.offscreen=String(!visible);updateMotion();
  },{threshold:.1}).observe(section);
  ZoraxMotion.every(section,()=>{
    if(!canAnimate())return;
    elapsed+=1000;if(elapsed>=7000)select((selected+1)%examples.length);
  },1000);
  select(0);updateMotion();
})();
