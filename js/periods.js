(()=>{
'use strict';
const $=id=>document.getElementById(id),dialog=$('jump124'),cal=$('sec-calendario');
const periods={},reduce=matchMedia('(prefers-reduced-motion: reduce)');
let year,target;
function summary(scope,total,done,late,period){
 const host=$(scope+'stats124');
 const newPeriod=periods[scope]!==period;
 if(newPeriod&&scope==='cal')delete cal.dataset.highlight;
 const items=[['pending','Em aberto',total-done,'clock'],['late','Em atraso',late,'alert-circle'],['done','Entregues',done,'circle-check']];
 const html=items.map(([type,name,count,icon])=>{
   const tag=scope==='cal'?'button':'div';
   const attr=scope==='cal'?' type="button" title="Destacar dias no calendário" aria-pressed="'+(cal.dataset.highlight===type)+'"':'';
   return '<'+tag+' data-stat="'+type+'"'+attr+'><i class="ti ti-'+icon+'"></i><span>'+name+'</span><strong>'+count+'</strong></'+tag+'>';
 }).join('');
 if(host.dataset.signature!==html){host.innerHTML=html;host.dataset.signature=html;}
 if(newPeriod&&periods[scope]&&!reduce.matches&&!document.documentElement.hasAttribute('data-still')){
   const node=scope==='pc'?$('pc-cards'):($('v100-calendar-grid').hidden?$('v100-calendar-agenda'):$('v100-calendar-grid'));
   node.animate([{opacity:.4,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'});
 }
 periods[scope]=period;
}
$('calstats124').addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(cal.dataset.highlight===b.dataset.stat)delete cal.dataset.highlight;
 else cal.dataset.highlight=b.dataset.stat;
 for(const item of b.parentNode.children)item.setAttribute('aria-pressed',String(item.dataset.stat===cal.dataset.highlight));
 b.parentNode.dataset.signature='';
});
function months(){
 dialog.querySelector('strong').textContent=year;
 const selected=target==='pc'?[pcMonthYear,pcMonthMonth]:[calYear,calMonth];
 dialog.querySelector('.jmonths').innerHTML=MESES.map((m,i)=>'<button data-month="'+i+'" aria-pressed="'+(year===selected[0]&&i===selected[1])+'">'+m.slice(0,3)+'</button>').join('');
}
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
 target=b.dataset.jump;
 year=target==='cal'?calYear:pcViewMode==='mes'?pcMonthYear:now().getFullYear();
 months();dialog.showModal();
});
dialog.onkeydown=e=>e.stopPropagation();
dialog.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const action=b.dataset.j;
 if(action==='close'){dialog.close();return;}
 if(action==='1'||action==='-1'){year=Math.max(1900,Math.min(9999,year+Number(action)));months();return;}
 const m=action==='now'?now().getMonth():Number(b.dataset.month);
 if(action==='now')year=now().getFullYear();
 dialog.close();
 if(target==='cal'){calYear=year;calMonth=m;changeMonth(0);}
 else{pcMonthYear=year;pcMonthMonth=m;setPcViewMode('mes');}
};
window.ds124={summary};
})();
