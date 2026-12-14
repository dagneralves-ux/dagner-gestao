/* Indicadores da aba Hoje. Sem consultas adicionais ao servidor. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),panel=$('pulse123');
const icon=name=>'<i aria-hidden="true" class="ti ti-'+name+'"></i>';
const action=(key,title,glyph)=>'<button type="button" data-act="'+key+'" aria-label="'+title+'" title="'+title+'">'+icon(glyph)+'</button>';
const heading=(name,ico,end)=>'<div class="cap123"><h3>'+icon(ico)+name+'</h3>'+end+'</div>';
const iso=d=>dateStr(d.getFullYear(),d.getMonth()+1,d.getDate());
const fmt=ds=>ds.slice(8)+'/'+ds.slice(5,7);
const safe=v=>esc(String(v));
let month=false,frame=0,hide=false,filter='all',previous={},lastSession;
try{hide=local140.getItem('ds_hide_values123')==='1';}catch{}
function work(today,counts){
 if(failed122.includes(1)){
   $('work123').innerHTML=heading('Entregas','chart-bar','')+'<button class="empty123" data-act="sync">Conferir sincronização das entregas</button>';
   return;
 }
 const d=now();
 const days=month?Array.from({length:new Date(d.getFullYear(),d.getMonth()+1,0).getDate()},(_,i)=>iso(new Date(d.getFullYear(),d.getMonth(),i+1))):getWeekDates().map(iso);
 const groups=[];
 for(const [i,ds] of days.entries()){
   if(!month||i%7===0)groups.push({first:ds,n:0});
   const g=groups.at(-1);g.end=ds;
   if(month||ds<=today)g.n+=counts.get(ds)||0;
 }
 const max=Math.max(1,...groups.map(g=>g.n)),total=groups.reduce((a,g)=>a+g.n,0);
 const seg='<div class="seg123">'+['Semana','Mês'].map((s,i)=>'<button data-act="period'+i+'" aria-pressed="'+(month===!!i)+'">'+s+'</button>').join('')+'</div>';
 $('work123').innerHTML=heading('Entregas','chart-bar',seg)+
 '<div class="total123"><strong>'+total+'</strong><span>'+fmt(days[0])+' a '+fmt(month?days.at(-1):today)+'</span>'+action('production','Abrir produção','arrow-up-right')+'</div>'+
 '<div class="plot123">'+groups.map(({first,end,n},i)=>{
 const label=month?first.slice(8)+'–'+end.slice(8):['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][i];
 const current=first<=today&&today<=end,future=!month&&first>today;
 const tip=(month?fmt(first)+' a ':'')+fmt(end)+(future?' · Próximo dia':' · '+n+' entrega(s)');
 return '<button class="'+(current?'now123':'')+'" data-act="day" data-date="'+first+'" style="--h:'+Math.round(n/max*100)+'%;--i:'+i+'" title="'+tip+'" aria-label="'+tip+'"><b>'+(future?'–':n)+'</b><span><i></i></span><small>'+label+'</small></button>';
 }).join('')+'</div>';
 window.DS202?.chart($('work123'),total);
}
function cash(m,mk){
 const el=$('cash123');
 const head=heading('Recebimentos','wallet',action('hide',hide?'Mostrar valores':'Ocultar valores',hide?'eye-off':'eye')+action('report','Ver relatório do mês','arrow-up-right'));
 if(!m){el.innerHTML=head+'<button class="empty123" data-act="sync">Valores indisponíveis · Ver sincronização</button>';return;}
 const total=m.income+m.open,pct=total?Math.round(m.income*100/total):0;
 const money=n=>hide?'••••••':fmtBRL(n/100);
 const name=new Date(mk+'-01T12:00:00').toLocaleDateString('pt-BR',{month:'long'});
 el.innerHTML=head+'<div class="cashBody123"><div><small>Previsão de '+name+'</small><strong>'+money(total)+'</strong></div>'+
 '<div class="ring123" style="--pct:'+pct+'%" title="Percentual recebido da previsão"><b>'+pct+'%</b></div></div>'+
 ['Recebido','A receber'].map((s,i)=>'<button class="money123" data-act="'+(i?'open':'paid')+'"><span>'+s+'</span><b>'+money(i?m.open:m.income)+'</b></button>').join('');
}
function care(m,today){
 const active=clientes.filter(c=>c.status==='ativo'),due=new Set((m?.due||[]).map(r=>String(r.id)));
 const list=active.map(c=>({c,late:failed122.includes(1)?0:artesAtrasadasSemana(c,now()).length,debt:due.has(String(c.id))}))
 .filter(x=>x.late||x.debt).sort((a,b)=>Number(!!b.late&&b.debt)-Number(!!a.late&&a.debt)||b.late-a.late||a.c.empresa.localeCompare(b.c.empresa));
 const rows=list.filter(r=>filter==='all'||(filter==='art'?r.late:r.debt));
 const filterButtons='<div class="filters123">'+[['all','Todos'],['art','Artes'],['bill','Cobranças']].map(([k,s])=>'<button data-act="f-'+k+'" aria-pressed="'+(filter===k)+'">'+s+'</button>').join('')+'</div>';
 const warning=!m||failed122.includes(1);
 $('tabs123').lastElementChild.textContent='Atenção'+(list.length?' · '+list.length:'');
 $('care123').innerHTML=heading('Atenção · '+list.length,'bell', '<button class="clients123" data-act="clients" title="'+(clientes.length-active.length)+' inativos">'+active.length+' ativos '+icon('arrow-up-right')+'</button>')+
 filterButtons+'<div class="list123">'+(warning?'<button class="empty123" data-act="sync">Dados parciais · Atualizar</button>':'')+
 (rows.map(({c,late,debt})=>'<button data-act="client" data-id="'+safe(c.id)+'" title="Abrir ficha de '+safe(c.empresa)+'"><b>'+safe(c.empresa)+'</b><span>'+(late?late+' '+(late===1?'atraso':'atrasos'):'')+(late&&debt?' + ':'')+(debt?'cobrança':'')+'</span>'+icon('chevron-right')+'</button>').join('')||(!warning?'<div class="empty123">'+icon('circle-check')+' Nenhum atraso neste filtro</div>':''))+'</div>';
}
function draw(){
 if(/aprovar=/.test(location.hash)||document.documentElement.hasAttribute('data-aprovar'))return;
 const today=todayDs(),mk=today.slice(0,7);
 if(lastSession!==_appUserId){lastSession=_appUserId;filter='all';month=false;}
 let m=null;
 if(!window.ds120PaymentError&&!failed122.includes(0))try{m=ds120.current();}catch(e){console.warn('Painel financeiro',e);}
 const counts=new Map(),start=iso(getWeekDates()[0]);
 for(const e of entregas){
   const day=e.dataEntrega;
   if(day.startsWith(mk)||(day>=start&&day<=today))counts.set(day,(counts.get(day)||0)+S150.actual(day,e.clienteId));
 }
 const workKey=JSON.stringify([session122,today,month,[...counts],failed122.includes(1)]);
 const cashKey=JSON.stringify([session122,mk,hide,m?.income,m?.open]);
 const careKey=JSON.stringify([session122,today,filter,failed122,m?.due.map(r=>r.id),clientes.map(c=>[c.id,c.empresa,c.status,c.dias]),entregas.filter(e=>e.dataEntrega>=start&&e.dataEntrega<today).map(e=>[e.clienteId,e.dataEntrega])]);
 if(previous.work===workKey&&previous.cash===cashKey&&previous.care===careKey)return;
 const focus=panel.contains(document.activeElement)?document.activeElement:null;
 const oldScroll=$('care123').querySelector('.list123')?.scrollTop||0;
 if(previous.work!==workKey)work(today,counts);
 if(previous.cash!==cashKey)cash(m,mk);
 if(previous.care!==careKey)care(m,today);
 previous={work:workKey,cash:cashKey,care:careKey};
 $('care123').querySelector('.list123').scrollTop=focus?.dataset.act?.startsWith('f-')?0:oldScroll;
 if(focus)Array.from(panel.querySelectorAll('button')).find(b=>b.dataset.act===focus.dataset.act&&b.dataset.id===focus.dataset.id&&b.dataset.date===focus.dataset.date)?.focus({preventScroll:true});
}
window.dashboard123=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;if($('sec-hoje').classList.contains('active'))draw();});};
panel.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const act=b.dataset.act;
 if(act.startsWith('tab-')){
   panel.dataset.pane=act.slice(4);
   for(const t of $('tabs123').children)t.setAttribute('aria-pressed',String(t===b));
   return;
 }
 if(act==='client'){window.openFicha123(b.dataset.id);return;}
 if(act==='sync'){$('sync-dot').click();return;}
 if(act==='clients'){switchTab('clientes');return;}
 if(act==='production'||(act==='day'&&month)){switchTab('producao');pcViewMode=month?'mes':'semana';pcWeekOffset=0;pcMonthYear=now().getFullYear();pcMonthMonth=now().getMonth();setPcViewMode(pcViewMode);return;}
 if(act==='day'){openDayModal(b.dataset.date);return;}
 if(['report','paid','open'].includes(act)){
   switchTab('cobranca');cbGoToday();v62Seg(act==='report'?'reports':'cob');
   if(act!=='report')v100SetFinanceFilter(act==='paid'?'recebidos':'aberto');
   window.dsGoToBlock?.(act==='report'?'r120':'v100-finance-filter');return;
 }
 if(act==='hide'){hide=!hide;try{local140.setItem('ds_hide_values123',hide?'1':'0');}catch{}}
 if(act.startsWith('period'))month=act==='period1';
 if(act.startsWith('f-'))filter=act.slice(2);
 draw();
});
window.addEventListener('ds-cfg-pulled',window.dashboard123);
window.addEventListener('pageshow',window.dashboard123);
window.dashboard123();
})();
