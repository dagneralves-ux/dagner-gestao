/* Visual V203. Os estados das telas e dados continuam nos módulos originais. */
(()=>{
'use strict';
if(/aprovar=/.test(location.hash))return;
const $=s=>document.querySelector(s),root=document.documentElement,nav=$('nav.tabs'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const still=()=>reduce.matches||root.hasAttribute('data-still');
const ease='cubic-bezier(.19,.84,.22,1)',players=new Set();
function play(el,frames,duration=460,delay=0){
 if(!el?.animate||still())return;
 const a=el.animate(frames,{duration,delay,easing:ease,fill:'backwards'});
 players.add(a);a.onfinish=a.oncancel=()=>players.delete(a);
}
function stop(){if(still())for(const a of players)a.cancel()}
reduce.addEventListener?.('change',stop);
const quick=$('#quickArt203'),file=$('#image203');
quick.onclick=()=>file.click();
file.onchange=async()=>{
 const f=file.files[0];file.value='';if(!f)return;
 if(!/^image\/(png|jpeg|webp)$/i.test(f.type)||f.size>15*1024*1024)return toast('Escolha JPG, PNG ou WebP até 15 MB.','err');
 const reader=new FileReader(),session=session122;
 reader.onload=()=>{if(session===session122)window.DS202.review(reader.result)};
 reader.onerror=()=>toast('Não foi possível abrir o arquivo.','err');reader.readAsDataURL(f)
};
const banner=$('#hoje-banner'),ring=$('#hoje-ring-wrap');
function spin(){
 if(still()||!banner.offsetWidth)return;
 play($('.waves203'),[{opacity:0,translate:'65px 18px'},{opacity:1,translate:'0 0'}],850);
 play($('.ticks203'),[{rotate:'-90deg',opacity:0},{rotate:'0deg',opacity:1}],950);
 play(ring,[{scale:.7,opacity:0},{scale:1.045,opacity:1,offset:.7},{scale:1,opacity:1}],640);
 const progress=$('#hoje-ring-fill');
 play(progress,[{strokeDashoffset:'163.4'},{strokeDashoffset:progress.style.strokeDashoffset||'163.4'}],940,80);
 banner.querySelectorAll('.quick203 button').forEach((b,i)=>play(b,[{translate:'0 9px',opacity:0},{translate:'0 0',opacity:1}],365,i*60+90));
}
let raf;
function reveal(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
 if(['#loading-overlay','#setup-screen','#auth-screen'].some(s=>$(s).offsetWidth))return;
 spin();play($('#brand-logo-img'),[{scale:.65,rotate:'-15deg'},{scale:1.08,rotate:'3deg',offset:.59},{scale:1,rotate:'0deg'}],700)
})}
const loadingObserver=new MutationObserver(reveal);
for(const id of ['#loading-overlay','#setup-screen','#auth-screen'])loadingObserver.observe($(id),{attributes:true,attributeFilter:['style']});
window.addEventListener('pageshow',reveal);
new MutationObserver(changes=>{if(ring.classList.contains('visible')&&!changes[0].oldValue?.includes("visible"))spin()}).observe(ring,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
function expand(box,o){
 if(still()||!o?.width||!box?.offsetWidth)return false;
 const r=box.getBoundingClientRect(),dx=(o.left+o.width/2-r.left-r.width/2),dy=(o.top+o.height/2-r.top-r.height/2);
 play(box,[{opacity:.14,translate:dx*.62+'px '+dy*.62+'px',scale:Math.max(.34,Math.min(.78,o.width/r.width))},{opacity:1,translate:'0 0',scale:1}],390);
 return true
}
let source;
document.addEventListener('click',e=>{
 const link=e.target.closest('.v100-focus-tile,.quick203 button,[data-act],.hoje-shortcuts button,.client-card,.pc-card,.kb-card,.cal-cell');
 source=link?{rect:link.getBoundingClientRect(),time:performance.now()}:null
},true);
const tabs=Array.from(nav.querySelectorAll('[data-tab]'));
let prev=nav.querySelector('.active');
function navigate(page,tab,dir){
 const before=prev;prev=tab;
 if(still())return true;
 const icon=tab.querySelector('i'),was=before?.getBoundingClientRect(),next=tab.getBoundingClientRect();
 if(was&&next.width){
 const x=was.left-next.left,y=was.top-next.top;
 play(tab,[{boxShadow:'0 0 0 0 #efb33800',opacity:.6},{boxShadow:'0 0 0 5px #efb33830',offset:.55},{boxShadow:'0 0 0 0 #efb33800',opacity:1}],470);
 play(icon,[{translate:(x*.18)+'px '+(y*.18)+'px',scale:.57,opacity:0},{translate:'0 0',scale:1.17,opacity:1,offset:.6},{scale:1,translate:'0 0',opacity:1}],440)
 }
 const recent=source&&performance.now()-source.time<550?source.rect:null;source=null;
 const groups=[...page.children].filter(n=>n.offsetHeight&&n.getBoundingClientRect().top<innerHeight+80&&n.getBoundingClientRect().bottom>=0&&!['fixed','sticky'].includes(getComputedStyle(n).position));
 groups.slice(0,8).forEach((n,i)=>{
 if(i===0&&recent&&n.offsetHeight<innerHeight*1.5)expand(n,recent);
 else window.DS202.enter(n,dir*(innerWidth<740?23:34),8,Math.min(i,5)*.045)
 });
 if(page.id==='sec-hoje')spin();
 const cells=page.querySelectorAll('.client-card,.pc-card,.kb-col,.cb-row,.tp-row,.cal-cell');
 for(let i=0;i<Math.min(cells.length,12);i++){
 const cell=cells[i];if(cell.offsetWidth)play(cell,[{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],400,55+22*i)
 }
 return true
}
const rail=$('#rail-toggle');
function railState(){
 if(!rail)return;
 const open=root.getAttribute('data-rail')==='open';
 rail.setAttribute('aria-expanded',String(open));rail.setAttribute('aria-label',open?'Recolher menu':'Mostrar nomes do menu');
 play(rail.querySelector('i'),[{rotate:'-90deg',opacity:.2},{rotate:'0deg',opacity:1}],370)
}
new MutationObserver(records=>{stop();if(records.some(r=>r.attributeName==='data-rail'))railState()}).observe(root,{attributes:true,attributeFilter:['data-still','data-rail']});
railState();
const actions211=$('.hdr-actions');
for(const group of [nav,actions211])group?.addEventListener('pointerover',e=>{
 if(group!==nav&&!matchMedia('(min-width:1100px)').matches)return;
 const b=e.target.closest('.tab,.hdr-actions>button,#hdr-more>button');if(!b||e.pointerType!=='mouse'||b.contains(e.relatedTarget))return;
 const i=group===nav?tabs.indexOf(b):[...group.querySelectorAll('.hdr-actions>button,#hdr-more>button')].indexOf(b);
 play(b.querySelector('i'),[{scale:1,rotate:'0deg'},{scale:1.2,rotate:(i%2?-10:10)+'deg',offset:.56},{scale:1,rotate:'0deg'}],365)
});
/* Gestos restritos à barra para não capturar arraste de artes e cartões. */
let touch=null,blockUntil=0;
nav.addEventListener('touchstart',e=>{
 const t=e.touches[0];touch=e.touches.length===1&&innerWidth<1100?{x:t.clientX,y:t.clientY,time:performance.now()}:null
},{passive:true});
nav.addEventListener('touchcancel',()=>touch=null);
nav.addEventListener('touchend',e=>{
 const t=e.changedTouches[0],s=touch;touch=null;if(!s||!t||performance.now()-s.time>700)return;
 const dx=t.clientX-s.x,dy=t.clientY-s.y;
 if(Math.abs(dx)<55||Math.abs(dx)<2*Math.abs(dy))return;
 const i=tabs.findIndex(b=>b.classList.contains('active')),target=tabs[i-Math.sign(dx)];
 if(!target||i<0)return;
 if(e.cancelable)e.preventDefault();blockUntil=performance.now()+330;target.click()
},{passive:false});
nav.addEventListener('click',e=>{if(e.isTrusted&&e.detail&&performance.now()<blockUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
window.DS203={navigate,expand}
})();
