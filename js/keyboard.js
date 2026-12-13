/* Dagner Gestão V119 — navegação e produtividade */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const active=()=>document.querySelector('main .section.active');
  const header=document.querySelector('header');
  const bar=document.querySelector('.v100-production-bar');
  const positions=new Map();
  const scroll=y=>window.scrollTo({top:Math.max(0,y),behavior:'instant'});
  const inset=()=>matchMedia('(max-width:1099px)').matches?header.offsetHeight:0;
  const topOffset=()=>document.documentElement.style.setProperty('--ds-head',inset()+'px');
  topOffset();
  new ResizeObserver(topOffset).observe(header);
  window.addEventListener('resize',topOffset);
  let pending,timeout;
  function stop(){
    pending?.disconnect();pending=null;clearTimeout(timeout);
  }
  for(const event of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(event,stop,{passive:true,capture:true});
  function restore(page,top){
    stop();
    const align=()=>{
      scroll(top);
      if(Math.abs(scrollY-top)<2)stop();
    };
    align();
    if(top>scrollY+2){
      pending=new ResizeObserver(align);
      pending.observe(page);
      timeout=setTimeout(stop,3500);
    }
  }
  const original=window.switchTab;
  let account;
  window.switchTab=function(tab){
    const before=active(),to=$('sec-'+tab);
    const user=typeof _appUserId==='undefined'?null:_appUserId;
    if(account!==user){positions.clear();account=user;}
    else if(before&&before!==to) positions.set(before.id,scrollY);
    const result=original.apply(this,arguments);
    if(to&&to!==before)restore(to,positions.get(to.id)||0);
    return result;
  };
  document.querySelector('nav.tabs').addEventListener('click',e=>{
    if(e.target.closest('.tab.active')){stop();scroll(0);}
  },true);
  window.dsGoToBlock=id=>{
    const page=active();
    stop();
    requestAnimationFrame(()=>{
      if(page!==active())return;
      const block=$(id);
      if(!block?.offsetHeight){scroll(0);return;}
      // offsetTop não inclui a transição de entrada.
      let y=0;
      for(let el=block;el;el=el.offsetParent)y+=el.offsetTop;
      restore(page,y-inset()-18);
    });
  };
  const production=$('sec-producao'), compact=$('pc-compact'),search=$('v100-pc-search');
  function density(value){
    production.classList.toggle('ds-compact',value);
    compact.setAttribute('aria-pressed',String(value));
  }
  window.addEventListener('ds-cloud160',()=>density(local140.getItem('ds119_compact')==='1'));
  try{density(local140.getItem('ds119_compact')==='1');}catch{}
  compact.addEventListener('click',()=>{
    const value=!production.classList.contains('ds-compact');
    const limit=inset()+bar.offsetHeight+8;
    const first=[...$('pc-cards').querySelectorAll('.pc-card:not([hidden])')].find(el=>el.getBoundingClientRect().bottom>limit);
    const prev=first?.getBoundingClientRect().top;
    density(value);
    if(first&&prev<=limit)scroll(scrollY+first.getBoundingClientRect().top-prev);
    try{local140.setItem('ds119_compact',value?'1':'0');}catch{}
  });
  function firstResult(){
    if(bar.getBoundingClientRect().top>inset()+10)return;
    scroll(scrollY+$('pc-cards').getBoundingClientRect().top-inset()-bar.offsetHeight-42);
  }
  bar.addEventListener('click',e=>{if(e.target.closest('[data-pc-filter],#pc-reset'))firstResult();});
  $('pc-order').addEventListener('change',firstResult);
  search.addEventListener('input',firstResult);
  document.addEventListener('keydown',e=>{
    if(e.key!=='/'||e.ctrlKey||e.altKey||e.metaKey||active()!==production||e.target.closest('input,textarea,select,[contenteditable]'))return;
    if(document.querySelector('.modal-bg.open,.v100-modal:not([hidden]),#cmdk-bg[style*="flex"],[role=dialog].open')||!production.offsetHeight)return;
    e.preventDefault();search.focus({preventScroll:true});search.select();
    if(bar.getBoundingClientRect().top>innerHeight-140)window.dsGoToBlock('pc-tools-bar');
  });
  // Apenas um dia entra na sequência Tab por grade ou por cliente.
  const month=$('cal-days-grid'), cards=$('pc-cards');
  function moveFocus(el){
    if(!el)return;
    const group=el.closest('.pc-card')||month;
    group.querySelectorAll('[tabindex="0"][data-date],[tabindex="0"][data-ds]').forEach(node=>node.tabIndex=-1);
    el.tabIndex=0;el.focus({preventScroll:true});
    const r=el.getBoundingClientRect();
    const top=inset()+(group===month?0:bar.offsetHeight)+14;
    const bottom=innerHeight-(inset()?96:18);
    if(r.top<top||r.bottom>bottom)scroll(scrollY+r.top-(top+bottom-r.height)/2);
    const stream=el.closest('.pc-month-stream');
    if(stream){
      const box=stream.getBoundingClientRect();
      if(r.left<box.left||r.right>box.right)stream.scrollLeft+=r.left-box.left-12;
    }
  }
  window.dsFocusProductionDay=(cid,ds)=>{
    const card=cards.querySelector('.pc-card[data-client-key="'+CSS.escape(cid)+'"]:not([hidden])');
    if(card)moveFocus(card.querySelector('[data-ds="'+CSS.escape(ds)+'"]'));
    else search.focus({preventScroll:true});
  };
  let dayReturn;
  month.addEventListener('click',e=>{
    const el=e.target.closest('[data-date]');
    if(el){dayReturn=el.dataset.date;$('daymod-bg').querySelector('.daymod-x').focus({preventScroll:true});}
  });
  new MutationObserver(()=>{
    if(dayReturn&&!$('daymod-bg').classList.contains('open')){
      if(active()===$('sec-calendario'))moveFocus(month.querySelector('[data-date="'+dayReturn+'"]'));
      dayReturn=null;
    }
  }).observe($('daymod-bg'),{attributes:true,attributeFilter:['class']});
  function navigate(e){
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const day=e.target.closest('.cal-cell[data-date],.pc-day-box[data-ds]');
    if(!day)return;
    if(['Enter',' '].includes(e.key)){
      e.preventDefault();if(!e.repeat)day.click();return;
    }
    const group=day.closest('.pc-card')||month;
    const step=group===month?7:1;
    const keys={ArrowLeft:-1,ArrowRight:1,ArrowUp:-step,ArrowDown:step};
    if(!Object.hasOwn(keys,e.key)&&!['Home','End'].includes(e.key))return;
    e.preventDefault();
    const cells=[...group.querySelectorAll('.cal-cell[data-date],.pc-day-box[data-ds]')];
    const index=e.key==='Home'?0:e.key==='End'?cells.length-1:cells.indexOf(day)+keys[e.key];
    moveFocus(cells[index]);
  }
  month.addEventListener('keydown',navigate);
  cards.addEventListener('keydown',navigate);
})();

// Mantém os comandos existentes e acrescenta acesso direto à produção.
(()=>{
  const original=window.v68Extra;
  window.v68Extra=function(q,items){
    original?.apply(this,arguments);
    if(!q||typeof clientes==='undefined')return;
    const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const key=q.replace(/^(producao|artes)\s+/,'');
    const hits=clientes.filter(c=>c.status==='ativo'&&c.dias?.length&&norm(c.empresa).includes(key));
    for(const c of hits.slice(0,8)){
      const option={icon:'ti-user-check',label:'Produção · '+c.empresa,sub:'Abrir agenda de produção',run:()=>{
        switchTab('producao');
        const input=document.getElementById('v100-pc-search');
        input.value=c.empresa;
        v100SetProductionFilter('todos');
        v100ProductionSearch(input.value);
        window.dsGoToBlock('pc-tools-bar');
      }};
      const pos=items.findIndex(i=>i.label===c.empresa&&i.sub==='Cliente');
      if(pos===-1)items.push(option);else items.splice(pos+1,0,option);
    }
  };
})();
