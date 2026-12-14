// V118 — interface. A navegação e os dados continuam nos módulos originais.
(() => {
  const tabs = [...document.querySelectorAll('nav.tabs .tab[data-tab]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const short = {calendario:'Agenda',cobranca:'Caixa',demandas:'Quadro',producao:'Artes'};
  tabs.forEach(tab => {
    const label = tab.querySelector('span:not(.tab-badge)');
    if(!label) return;
    const name = label.textContent.trim();
    tab.setAttribute('aria-label',name);
    if(short[tab.dataset.tab]){
      label.dataset.short = short[tab.dataset.tab];
    }
    const title = document.querySelector('#sec-'+tab.dataset.tab+' .sec-hdr-l h2, #sec-'+tab.dataset.tab+' .cal-nav-month');
    if(title) {
      const icon = tab.querySelector('i').cloneNode(false);
      icon.classList.add('studio-mark');
      icon.setAttribute('aria-hidden','true');
      title.parentElement.insertBefore(icon,title);
      title.parentElement.classList.add('studio-title');
    }
  });
  let active = tabs.findIndex(t=>t.classList.contains('active'));
  const update = () => {
    const next = tabs.findIndex(t=>t.classList.contains('active'));
    if(next < 0) return;
    tabs.forEach((t,i)=> i===next?t.setAttribute('aria-current','page'):t.removeAttribute('aria-current'));
    if(next===active) return;
    const dir = Math.sign(next-active);
    active = next;
    const page = document.getElementById('sec-'+tabs[next].dataset.tab);
    if(!page) return;
    // A V119 restaura a posição de cada seção antes da animação.
    if(document.documentElement.hasAttribute('data-still') || reduced.matches || !page.animate) return;
    if(window.DS203?.navigate(page,tabs[next],dir))return;
    const motion = {duration:340,easing:'cubic-bezier(.2,.78,.24,1)',fill:'backwards'};
    tabs[next].querySelector('i')?.animate([{transform:'scale(.8)'},{transform:'scale(1.13)'},{transform:'scale(1)'}],motion);
    const heading=page.querySelector('.studio-mark,.studio-day i');
    heading?.animate([{rotate:(-dir*15)+'deg',scale:.8},{rotate:'0deg',scale:1}],motion);
    [...page.children].filter(el=>el.offsetHeight).slice(0,9).forEach((el,i)=>{
      if(window.DS202?.enter(el,dir*13,6,Math.min(i,4)*.029))return;
      el.animate([{opacity:0,translate:(dir*16)+'px 5px'},{opacity:1,translate:'0 0'}],{...motion,delay:Math.min(i,4)*25});
    });
  };
  const observer = new MutationObserver(update);
  tabs.forEach(t=>observer.observe(t,{attributes:true,attributeFilter:['class']}));
  update();
  document.querySelectorAll('button[data-tip],button[title]').forEach(el=>{
    if(!el.hasAttribute('aria-label')&&!el.textContent.trim())el.setAttribute('aria-label',el.dataset.tip||el.title);
  });
})();

// V118 • Efeitos isolados da gravação, contagens e sincronização.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover:hover) and (pointer:fine)');
  const byId = id => document.getElementById(id);
  const targets = '#pulse123 article,.pc-day-box:not(.inactive),.client-card,.kb-card,.task-item,.tp-row,.v100-focus-tile,.cb-mini,.cb-card,.kpi,.hoje-next-item,.daymod-task';
  let frame = 0, target, x, y;
  function reset() {
    cancelAnimationFrame(frame);
    frame=0;
    if(target){
      target.classList.remove('ds-lit');
      target.style.removeProperty('--light-x');
      target.style.removeProperty('--light-y');
      target=null;
    }
  }
  function light() {
    frame=0;
    if(!target?.isConnected) return reset();
    const box=target.getBoundingClientRect();
    target.style.setProperty('--light-x',(x-box.left)+'px');
    target.style.setProperty('--light-y',(y-box.top)+'px');
    target.classList.add('ds-lit');
  }
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!mouse.matches||document.documentElement.hasAttribute("data-still")||reduce.matches) return;
    const card=e.target.closest(targets);
    if(card!==target){reset();target=card;}
    if(!card)return;
    x=e.clientX; y=e.clientY;
    if(!frame)frame=requestAnimationFrame(light);
  },{passive:true});
  document.addEventListener('pointerout',e=>{
    if(target && !target.contains(e.relatedTarget)) reset();
  },{passive:true});
  window.addEventListener('blur',reset);
  window.addEventListener('scroll',reset,{capture:true,passive:true});
  reduce.addEventListener('change',reset);

  // O número salvo continua intacto durante a animação.
  const previous=new Map();
  function watch(id,selector,read){
    const host=byId(id)||document.querySelector(id);
    if(!host)return;
    function refresh(){
      host.querySelectorAll(selector).forEach((node,index)=>{
        const [key,value,icon]=read(node,index);
        const k=id+'|'+key;
        const old=previous.get(k);
        previous.set(k,value);
        if(value===old||old===undefined||document.documentElement.hasAttribute("data-still")||reduce.matches||!icon?.animate||!host.closest('.section.active'))return;
        if(id==='tasks-list'||id==='pc-cards'){
          if(!value)return;
          icon.animate([{scale:.64,opacity:.3},{scale:1.17,opacity:1,offset:.56},{scale:1}],{duration:385,easing:'ease-out'});
          node.animate([{boxShadow:'inset 0 0 0 2px #4cc58ab0'},{boxShadow:'inset 0 0 0 1px #4cc58a22'}],{duration:660});
        }else{
          icon.animate([{opacity:.25,translate:'0 6px'},{opacity:1,translate:'0 -1px',offset:.7},{translate:'0 0'}],{duration:320,easing:'ease-out'});
        }
      });
    }
    const observer=new MutationObserver(refresh);
    observer.observe(host,{childList:true,subtree:true,characterData:true});
    refresh();
  }
  const metric=(el,i)=>[el.id||i,el.textContent,el];

  watch('v100-focus-grid','.v100-focus-tile strong',metric);
  watch('hoje-ring-wrap','#hoje-ring-pct',metric);
  watch('cb-summary','.cb-card-val',metric);
  watch('tasks-list','.task-item',(el)=>[el.dataset.clientKey,el.classList.contains('done'),el.querySelector('.task-check')]);
  watch('pc-cards','.pc-day-box[data-ds]',el=>[el.dataset.cid+'|'+el.dataset.ds,el.classList.contains('pc-state-done'),el]);
})();
