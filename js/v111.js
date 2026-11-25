/* DS GESTÃO V111 — animações e transições */
(function(){
'use strict';
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var EASE='cubic-bezier(.2,.8,.2,1)';
function anim(el,kf,o){ try{ if(RM||!el||!el.animate) return null; return el.animate(kf,o); }catch(e){ return null; } }
var lastEnter=0;

/* ── 1. MENU EM PÍLULA ── */
var nav=document.querySelector('nav.tabs'), ink=null, inkStyle=null;
function readInk(){
  var a=nav&&nav.querySelector('.tab.active'); if(!a) return;
  nav.classList.remove('v111');
  var cs=getComputedStyle(a);
  inkStyle={bg:cs.backgroundImage!=='none'?cs.backgroundImage:cs.backgroundColor,bc:cs.borderTopColor,br:cs.borderRadius,sh:cs.boxShadow};
  nav.classList.add('v111');
  if(ink){ ink.style.background=inkStyle.bg; ink.style.border='1px solid '+inkStyle.bc; ink.style.borderRadius=inkStyle.br; ink.style.boxShadow=inkStyle.sh; }
}
function moveInk(noAnim){
  if(!nav||!ink) return;
  var a=nav.querySelector('.tab.active');
  if(!a||!a.offsetWidth){ ink.classList.remove('on'); return; }
  if(noAnim||RM) ink.classList.add('nt');
  ink.style.width=a.offsetWidth+'px'; ink.style.height=a.offsetHeight+'px';
  ink.style.transform='translate('+a.offsetLeft+'px,'+a.offsetTop+'px)';
  ink.classList.add('on');
  if(noAnim||RM){ void ink.offsetWidth; ink.classList.remove('nt'); }
}
if(nav){
  ink=document.createElement('span'); ink.id='v111-ink'; nav.insertBefore(ink,nav.firstChild);
  readInk(); moveInk(true);
  window.addEventListener('resize',function(){ moveInk(true); });
  window.addEventListener('load',function(){ readInk(); moveInk(true); });
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ moveInk(true); });
  new MutationObserver(function(){ readInk(); moveInk(true); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  new MutationObserver(function(){ moveInk(true); }).observe(nav,{subtree:true,childList:true,characterData:true});
}

/* ── 2. TROCA DE ABA COM DESLIZE ── */
var tabOrder=[].map.call(document.querySelectorAll('nav.tabs .tab'),function(t){return t.dataset.tab;});
var curTab=(nav&&nav.querySelector('.tab.active')||{dataset:{}}).dataset.tab;
var _switch=window.switchTab;
if(typeof _switch==='function'){
  window.switchTab=function(tab){
    var prev=curTab; _switch.apply(this,arguments);
    if(tab===prev) { moveInk(); return; }
    var dir=tabOrder.indexOf(tab)>=tabOrder.indexOf(prev)?1:-1; curTab=tab; lastEnter=performance.now();
    moveInk();
    var s=document.getElementById('sec-'+tab);
    if(s) anim(s,[{opacity:0,transform:'translateX('+(26*dir)+'px)'},{opacity:1,transform:'none'}],{duration:320,easing:EASE});
  };
}

/* ── 3. MODAIS: ENTRADA, SAÍDA E ARRASTAR PARA FECHAR ── */
var BG='.modal-bg,.daymod-bg,.confirm-bg,.pc-confirm-bg,.pgmto-bg,.recibo-bg,.sz-modal-bg';
function boxOf(bg){ return bg.querySelector('.modal-box,[class*="-box"],[class*="-card"]')||bg.firstElementChild; }
function openAnim(bg){
  anim(bg,[{opacity:0},{opacity:1}],{duration:200,easing:'ease-out'});
  var b=boxOf(bg); if(b) anim(b,[{opacity:0,transform:'translateY(18px) scale(.96)'},{opacity:1,transform:'none'}],{duration:300,easing:EASE});
}
function closeGhost(bg){
  if(RM) return;
  var g=bg.cloneNode(true); g.removeAttribute('id'); g.classList.add('open','v111-ghost');
  [].forEach.call(g.querySelectorAll('[id]'),function(n){n.removeAttribute('id');});
  [].forEach.call(g.querySelectorAll('input,textarea,select,button'),function(n){n.tabIndex=-1;});
  document.body.appendChild(g);
  var b=boxOf(g), done=false;
  function fin(){ if(done) return; done=true; g.remove(); }
  var a1=anim(g,[{opacity:1},{opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'});
  if(b) anim(b,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(14px) scale(.97)'}],{duration:200,easing:'ease-in',fill:'forwards'});
  if(a1) a1.onfinish=fin; setTimeout(fin,320);
}
new MutationObserver(function(list){
  list.forEach(function(m){
    var el=m.target; if(!el.matches||!el.matches(BG)||el.classList.contains('v111-ghost')) return;
    var was=/(^|\s)open(\s|$)/.test(m.oldValue||''), now=el.classList.contains('open');
    if(!was&&now) openAnim(el); else if(was&&!now) closeGhost(el);
  });
}).observe(document.body,{attributes:true,attributeFilter:['class'],attributeOldValue:true,subtree:true});

var CLOSERS={'modal-bg':'closeModal','confirm-bg':'closeConfirm','daymod-bg':'closeDayModal','pc-confirm-bg':'closePcConfirm'};
function closeBg(bg){ var fn=CLOSERS[bg.id]; if(fn&&typeof window[fn]==='function') window[fn](); else bg.classList.remove('open'); }
(function swipe(){
  var bg=null,box=null,y0=0,dy=0,on=false;
  document.addEventListener('touchstart',function(e){
    if(innerWidth>700||e.touches.length!==1) return;
    bg=e.target.closest&&e.target.closest(BG); if(!bg||!bg.classList.contains('open')) { bg=null; return; }
    box=boxOf(bg); if(!box||!box.contains(e.target)){ bg=null; return; }
    var r=box.getBoundingClientRect(), t=e.touches[0];
    on=(t.clientY-r.top<64)&&box.scrollTop<=0; y0=t.clientY; dy=0;
  },{passive:true});
  document.addEventListener('touchmove',function(e){
    if(!bg||!on) return; dy=Math.max(0,e.touches[0].clientY-y0);
    box.style.transition='none'; box.style.transform='translateY('+dy+'px)'; bg.style.opacity=String(1-Math.min(dy/400,.6));
  },{passive:true});
  document.addEventListener('touchend',function(){
    if(!bg||!on){ bg=null; return; }
    var b=bg, x=box, d=dy; bg=null; on=false;
    x.style.transition='transform .25s '+EASE; b.style.opacity='';
    if(d>110){ x.style.transform=''; x.style.transition=''; closeBg(b); }
    else { x.style.transform=''; setTimeout(function(){ x.style.transition=''; },260); }
  },{passive:true});
})();

/* ── 4. CARDS EM CASCATA ── */
var CARD='#clients-grid > *, .kb-card, .cb-card, #cb-list > *, .pc-card, #sec-producao [class*="pc-card"]:not([class*="pc-card-"])';
var batch=[], bt=0;
function flushCards(){
  var items=batch.filter(function(n){return n.isConnected;}); batch=[]; bt=0;
  if(items.length>80) return;
  items.slice(0,14).forEach(function(n,i){
    anim(n,[{opacity:0,transform:'translateY(16px) scale(.98)'},{opacity:1,transform:'none'}],{duration:380,delay:i*45,easing:EASE,fill:'backwards'});
  });
}
/* kanban: o card volta/desliza suave até o lugar novo (FLIP) e assenta ao soltar */
var snap=null, snapT=0;
document.addEventListener('drop',function(e){
  if(!e.target.closest||!e.target.closest('.kb-col')) return;
  snap={}; [].forEach.call(document.querySelectorAll('.kb-card'),function(c){ var r=c.getBoundingClientRect(); snap[c.dataset.id]=r; });
  clearTimeout(snapT); snapT=setTimeout(function(){ snap=null; },1500);
},true);
document.addEventListener('dragend',function(e){
  var c=e.target&&e.target.closest&&e.target.closest('.kb-card'); if(!c) return;
  anim(c,[{transform:'scale(.95)'},{transform:'scale(1)'}],{duration:260,easing:'cubic-bezier(.34,1.56,.64,1)'});
},true);
function flipCard(n){
  var id=n.dataset&&n.dataset.id; if(!snap||!id||!snap[id]) return false;
  var o=snap[id], r=n.getBoundingClientRect(), dx=o.left-r.left, dy=o.top-r.top;
  if(!dx&&!dy){ anim(n,[{transform:'scale(.97)'},{transform:'none'}],{duration:260,easing:EASE}); return true; }
  anim(n,[{transform:'translate('+dx+'px,'+dy+'px)',zIndex:5},{transform:'translate(0,0) scale(1.03)',offset:.7,zIndex:5},{transform:'none',zIndex:1}],{duration:420,easing:EASE});
  return true;
}
function queueCard(n){
  if(performance.now()-lastEnter>1100) return;
  batch.push(n); if(!bt) bt=setTimeout(flushCards,30);
}

/* ── 6. NÚMEROS ROLANDO ── */
var OBS=null, last={}, busy=false, RX=/^(R\$\s?)?(-?[\d.]*\d(?:,\d+)?)(.*)$/;
var NUM='.kpi strong,.cb-card-val';
function keyOf(el){ if(el.id) return el.id; var c=el.closest('.cb-card'); return c?('cb:'+c.className):null; }
function parse(t){ var m=RX.exec((t||'').trim()); if(!m) return null; var raw=m[2]; return {pre:m[1]||'',val:parseFloat(raw.replace(/\./g,'').replace(',','.')),dec:(raw.split(',')[1]||'').length,suf:m[3]}; }
function fmt(p,v){ var s=Math.abs(v).toLocaleString('pt-BR',{minimumFractionDigits:p.dec,maximumFractionDigits:p.dec}); return p.pre+(v<0?'-':'')+s+p.suf; }
function roll(el){
  if(RM||busy) return; var k=keyOf(el); if(!k) return;
  var p=parse(el.textContent); if(!p||isNaN(p.val)) return;
  var from=(k in last)?last[k]:0; last[k]=p.val;
  if(from===p.val) return;
  var t0=performance.now(), D=650, txt=el.textContent;
  setTimeout(function(){ if(el.isConnected&&OBS&&el.textContent!==txt){ el.textContent=txt; OBS.takeRecords(); } },D+120);
  (function step(now){
    var f=Math.min(1,(now-t0)/D), e=1-Math.pow(1-f,3), v=from+(p.val-from)*e;
    el.textContent=f<1?fmt(p,p.dec?v:Math.round(v)):txt; if(OBS) OBS.takeRecords();
    if(f<1&&el.isConnected) requestAnimationFrame(step);
  })(t0);
}

/* ── observador geral ── */
OBS=new MutationObserver(function(list){
  list.forEach(function(m){
    if(m.type==='characterData'){ var pe=m.target.parentElement; if(pe&&pe.matches&&pe.matches(NUM)) roll(pe); return; }
    [].forEach.call(m.addedNodes,function(n){
      if(n.nodeType!==1||n.classList.contains('v111-ghost')||n.id==='v111-ink') return;
      if(n.matches('.kb-card')&&flipCard(n)) return;
      if(n.matches(CARD)) queueCard(n);
      [].forEach.call(n.querySelectorAll?n.querySelectorAll(CARD):[],function(c){ if(c.matches('.kb-card')&&flipCard(c)) return; queueCard(c); });
      if(n.matches(NUM)) roll(n);
      [].forEach.call(n.querySelectorAll?n.querySelectorAll(NUM):[],roll);
    });
    if(m.type==='childList'&&m.addedNodes.length&&m.target.matches&&m.target.matches(NUM)) roll(m.target);
  });
});
OBS.observe(document.body,{childList:true,subtree:true,characterData:true});

/* ── 5. DESFAZER ── */
var pend=[];
window.v111Undo=function(msg,onUndo,onCommit,ms){
  ms=ms||6000; var wrap=document.getElementById('toast-wrap'), over=false;
  var div=document.createElement('div'); div.className='toast tok v111-t';
  div.innerHTML='<i class="ti ti-trash"></i><span></span><button type="button" class="v111-undo">Desfazer</button><i class="v111-bar"></i>';
  div.querySelector('span').textContent=msg; div.querySelector('.v111-bar').style.setProperty('--d',ms+'ms');
  wrap&&wrap.appendChild(div);
  var rec={commit:function(){ if(over) return; over=true; clearTimeout(tm); pend=pend.filter(function(x){return x!==rec;}); gone(); try{ onCommit&&onCommit(); }catch(e){console.warn(e);} }};
  function gone(){ div.style.transition='opacity .25s'; div.style.opacity='0'; setTimeout(function(){div.remove();},280); }
  var tm=setTimeout(rec.commit,ms);
  div.querySelector('.v111-undo').onclick=function(){ if(over) return; over=true; clearTimeout(tm); pend=pend.filter(function(x){return x!==rec;}); gone(); try{ onUndo&&onUndo(); }catch(e){console.warn(e);} };
  pend.push(rec);
};
window.addEventListener('pagehide',function(){ pend.slice().forEach(function(r){r.commit();}); });

/* cliente */
if(typeof window.doDelete==='function'){
  window.doDelete=async function(){
    if(!delId) return; var id=delId, c=clientes.find(function(x){return x.id===id;}); if(!c) return;
    clientes=clientes.filter(function(x){return x.id!==id;});
    closeConfirm(); render();
    v111Undo('Cliente removido.',function(){
      clientes.push(c); clientes.sort(function(a,b){return a.empresa.localeCompare(b.empresa,'pt-BR');}); render();
    },async function(){
      try{ setSyncStatus('saving'); await dbDelete(id); setSyncStatus('ok'); }
      catch(e){ setSyncStatus('error'); toast('Erro ao excluir: '+e.message,'err'); try{ await fetchClientes(); render(); }catch(_){} }
    });
  };
}
/* tarefas */
function wrapTarefa(name,find,hide,show,pre){
  var orig=window[name]; if(typeof orig!=='function') return;
  window[name]=function(id){
    var t=find(id); if(!t) return orig.apply(this,arguments);
    hide(id);
    v111Undo('Tarefa removida.',function(){ show(t); },function(){ if(pre) pre(t); orig.call(window,id); });
  };
}
wrapTarefa('delTarefaHoje',function(id){return tarefasHoje.find(function(x){return x.id===id;});},
  function(id){ tarefasHoje=tarefasHoje.filter(function(x){return x.id!==id;}); tarefasPendAll=tarefasPendAll.filter(function(x){return x.id!==id;}); _updateTpBadge(); renderTarefasHoje(); },
  function(t){ tarefasHoje.push(t); if(!tarefasPendAll.some(function(x){return x.id===t.id;})&&!t.concluida) tarefasPendAll.push(Object.assign({dataTarefa:todayDs()},t)); _updateTpBadge(); renderTarefasHoje(); });
wrapTarefa('delTarefaPend',function(id){return tarefasPendAll.find(function(x){return x.id===id;});},
  function(id){ tarefasPendAll=tarefasPendAll.filter(function(x){return x.id!==id;}); tarefasHoje=tarefasHoje.filter(function(x){return x.id!==id;}); _updateTpBadge(); renderTarefasPendentes(); renderTarefasHoje(); },
  function(t){ tarefasPendAll.push(t); if(t.dataTarefa===todayDs()) tarefasHoje.push(t); _updateTpBadge(); renderTarefasPendentes(); renderTarefasHoje(); },
  function(t){ if(!tarefasPendAll.some(function(x){return x.id===t.id;})) tarefasPendAll.push(t); });
wrapTarefa('delTarefaDia',function(id){return tarefasDia.find(function(x){return x.id===id;});},
  function(id){ tarefasDia=tarefasDia.filter(function(x){return x.id!==id;}); renderTarefasDia(); },
  function(t){ tarefasDia.push(t); renderTarefasDia(); });

/* ── 7. ESQUELETO NA SINCRONIZAÇÃO ── */
var _fc=window.fetchClientes;
if(typeof _fc==='function'){
  window.fetchClientes=async function(){
    var g=document.getElementById('clients-grid'), sk=false, first=!clientes||!clientes.length;
    if(first){
      document.body.classList.add('v111-loading');
      if(g&&!g.children.length){ sk=true; g.innerHTML=new Array(6+1).join('<div class="v111-sk"></div>'); }
    }
    try{ return await _fc.apply(this,arguments); }
    finally{
      document.body.classList.remove('v111-loading');
      if(sk&&g&&g.querySelector('.v111-sk')) g.innerHTML='';
      lastEnter=performance.now();
    }
  };
}
})();
