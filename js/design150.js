(()=>{
 const paths=[
 'M3 17h18M6 14a6 6 0 0 1 12 0M12 2v3M3.5 6.5l2 2m13 0 2-2M7 21h10',
 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M8 15l2.5 2.5L16 13',
 'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21v-2q0-4 8-4t8 4v2M17 5q5 3 0 6m2 4q3 1 3 5',
 'M20 8H5a2 2 0 0 1 0-4h12v4M3 6v12q0 2 2 2h15V8m1 4h-5a2 2 0 0 0 0 4h5z',
 'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
 'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M8 8v8m4-8v4m4-4v6',
 'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 7h.1',
 'M4 6l2 2 3-4m3 2h8M4 13l2 2 3-4m3 2h8M4 20h4m4 0h8'];
 document.querySelectorAll('.tabs [data-tab]').forEach((t,i)=>{
  for(const el of [t.querySelector('i'),document.querySelector('#sec-'+t.dataset.tab+' .studio-mark')]){
   if(!el)continue;el.classList.add('icon150');el.innerHTML=`<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[i]}"/></svg>`;
  }
 });
 const reduce=()=>document.documentElement.hasAttribute('data-still')||matchMedia('(prefers-reduced-motion:reduce)').matches;
 let origin;
 document.addEventListener('click',e=>{const target=e.target.closest('.client-card,.pc-card,.cal-cell,.kb-card,button,.task-item');if(target)origin={r:target.getBoundingClientRect(),time:Date.now()}},true);
 const anim=new MutationObserver(list=>{
  if(!origin||Date.now()-origin.time>1200||reduce())return;
  for(const {target} of list){
   if(!target.matches('dialog[open],.modal-bg.open,.daymod-bg.open,.pgmto-bg.open,.v61-bg.open'))continue;
   const box=target.tagName==='DIALOG'?target:target.firstElementChild;if(!box)continue;
   const r=box.getBoundingClientRect(),o=origin.r;
   const dx=(o.x+o.width/2-r.x-r.width/2)*.28,dy=(o.y+o.height/2-r.y-r.height/2)*.28;
   if(window.DS203?.expand(box,o)||window.DS202?.enter(box,dx,dy))continue;
   box.animate([{opacity:.18,translate:dx+'px '+dy+'px',scale:.87},{opacity:1,translate:'0 0',scale:1}],{duration:290,easing:'cubic-bezier(.16,.81,.32,1)'});
  }
 });
 document.querySelectorAll('dialog,.modal-bg,.daymod-bg,.pgmto-bg,.v61-bg').forEach(x=>anim.observe(x,{attributes:true,attributeFilter:['open','class']}));
})();
