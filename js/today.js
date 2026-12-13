/* ════════════════════════════════════
   NOTIFICATIONS
════════════════════════════════════ */
function requestNotifPermission(){
  // Desabilitado — Firefox não salva permissão em arquivo local
}
function showTodayNotif(){
  const today=now();
  const ds=dateStr(today.getFullYear(),today.getMonth()+1,today.getDate());
  const dodia=clientesNoDia(ds);
  const pendentes=dodia.filter(c=>!isDone(ds,c.id));
  const bar=document.getElementById('notif-bar');
  if(!bar) return;
  if(pendentes.length>0){
    document.getElementById('notif-title').textContent=`Você tem ${pendentes.length} arte${pendentes.length>1?'s':''} para entregar hoje`;
    document.getElementById('notif-sub').textContent=pendentes.map(c=>c.empresa).join(' · ');
    bar.style.display='flex';
    // Notificação browser desabilitada — usar banner interno do app
  } else { bar.style.display='none'; }
}

/* ════════════════════════════════════
   HELPERS
════════════════════════════════════ */
function dateStr(y,m,d){ return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`; }
function jsToOurDay(jsDay){ return jsDay===0?6:jsDay-1; }
function clientesNoDia(ds){
  if(isBlockedDs(ds)) return []; // antes do reset (01/07) — não exibe nada
  const d=new Date(ds+'T12:00:00'); const ourDay=jsToOurDay(d.getDay());
  return clientes.filter(c=>c.status==='ativo'&&S150.count(c,ds));
}
/* V107: artes da semana atual (SEG até ontem) que ficaram sem entrega */
function artesAtrasadasSemana(c, hojeDate){
  const out=[];
  const todayOur=jsToOurDay(hojeDate.getDay());
  for(let back=todayOur; back>=1; back--){
    const ourDay=todayOur-back;
    const d=new Date(hojeDate.getFullYear(),hojeDate.getMonth(),hojeDate.getDate()-back,12);
    const ds=dateStr(d.getFullYear(),d.getMonth()+1,d.getDate());
    if(isBlockedDs(ds)) continue;
    if(!S150.count(c,ds)) continue;
    if(isDone(ds,c.id)) continue;
    out.push({label:DIAS_A[ourDay], nome:DIAS[ourDay]});
  }
  return out;
}
function greetingFromHour(){ const h=now().getHours(); return h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'; }
function fmtDateLong(date){
  const dias=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
  return `${dias[date.getDay()]}, ${date.getDate()} de ${MESES[date.getMonth()]} de ${date.getFullYear()}`;
}

function statusBadge(s){
  const map={ativo:'s-ativo',pausado:'s-pausado',encerrado:'s-encerrado'};
  const lbl={ativo:'Ativo',pausado:'Pausado',encerrado:'Encerrado'};
  return `<span class="status-badge ${map[s]||'s-ativo'}">${lbl[s]||s}</span>`;
}

/* ════════════════════════════════════
   RENDER HOJE
════════════════════════════════════ */
function renderHoje(){
  const today=now();
  const ds=dateStr(today.getFullYear(),today.getMonth()+1,today.getDate());
  const dodia=clientesNoDia(ds);
  document.getElementById('hoje-greeting').textContent='Olá, '+(window.dsGreetingName||'Dagner');
  document.getElementById('hoje-date').textContent=today.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
  const planned=S150.sum(dodia,ds),pendentes=S150.sum(dodia.filter(c=>!isDone(ds,c.id)),ds);
  const artsBadge=document.getElementById('ds-arts-count');
  if(artsBadge){
    artsBadge.textContent=!dodia.length?'Nenhuma arte':pendentes===0?'Tudo entregue':`${pendentes} pendente${pendentes===1?'':'s'}`;
    artsBadge.classList.toggle('complete',dodia.length>0&&pendentes===0);
  }
  const badge=document.getElementById('badge-hoje');
  badge.textContent=pendentes; badge.style.display=pendentes>0?'inline-flex':'none';
  const list=document.getElementById('tasks-list');
  const freeEl=document.getElementById('hoje-free');
  const doneAllEl=document.getElementById('hoje-done-all');
  const progRow=document.getElementById('hoje-progress-row');
  if(!dodia.length){
    freeEl.style.display='block'; doneAllEl.style.display='none';
    progRow.style.display='none';
    document.getElementById('hoje-ring-wrap')?.classList.remove('visible');
    list.innerHTML=''; return;
  }
  freeEl.style.display='none'; progRow.style.display='flex';
  const numDone=planned-pendentes;
  const pct=Math.round(numDone/planned*100);
  document.getElementById('hoje-fill').style.width=pct+'%';
  document.getElementById('hoje-num').textContent=numDone;
  document.getElementById('hoje-total').textContent=planned;
  doneAllEl.style.display=(numDone===planned&&dodia.length>0)?'block':'none';
  // ── Progress ring ──
  const ringWrap=document.getElementById('hoje-ring-wrap');
  const ringFill=document.getElementById('hoje-ring-fill');
  const ringPctEl=document.getElementById('hoje-ring-pct');
  if(ringWrap&&ringFill&&ringPctEl){
    ringWrap.classList.add('visible');
    const circ=163.4;
    ringFill.style.strokeDashoffset=String(circ-((pct/100)*circ));
    ringFill.style.stroke=pct===100?'#10B981':pct>=50?'#E8EBF0':'#E8EBF0';
    ringPctEl.innerHTML=`${pct}%<span class="hoje-ring-lbl">feito</span>`;
  }
  list.innerHTML='';
  // ── Alerta de cobrança ──
  const todayDay=today.getDate();
  // (aviso de cobrança removido da tela inicial — v105)
  // ── Confetti quando tudo é concluído ──
  if(numDone===planned&&dodia.length>0&&_lastHojePct<100) launchConfetti();
  _lastHojePct=numDone===planned?100:Math.round(numDone/planned*100);
  const sorted=[...dodia].sort((a,b)=>{const da=isDone(ds,a.id),db=isDone(ds,b.id);return da===db?0:da?1:-1;});
  sorted.forEach(c=>{
    const idx=clientes.indexOf(c); const k=cor(idx); const d=isDone(ds,c.id);
    const el=document.createElement('div');
    el.dataset.clientKey=String(c.id);
    el.className=`task-item${d?' done':''}`;
    el.style.setProperty('--stripe',k.c);
    el.onclick=()=>toggleTask(ds,c.id);
    el.setAttribute('role','button');
    el.tabIndex=0;
    el.setAttribute('aria-label',`${c.empresa}: ${d?'entregue':'pendente'}. Pressione Enter para alterar o status`);
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}};

    const logoHtml=c.logoUrl
      ?`<img loading="lazy" decoding="async" src="${esc(c.logoUrl)}" style="width:28px;height:28px;border-radius:7px;object-fit:cover;flex-shrink:0">`
      :`<div style="width:28px;height:28px;border-radius:7px;background:${k.c};display:flex;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif;font-weight:800;font-size:11px;color:#fff;flex-shrink:0">${esc(c.empresa.charAt(0))}</div>`;
    const todayChip=`<span class="task-day-chip" style="background:${k.bg};border-color:${k.bo};color:${k.t}">${DIAS_A[jsToOurDay(today.getDay())]}</span>`;
    const atrasadas=d?[]:artesAtrasadasSemana(c,today);
    const chipsDia=atrasadas.length
      ?`<span class="task-day-group">${atrasadas.map(x=>`<span class="task-day-chip late-chip" title="Arte atrasada: ${esc(x.nome)}">${x.label}</span>`).join('')}${todayChip}</span>`
      :todayChip;
    el.innerHTML=`
      <div class="task-check"><i class="ti ti-check"></i></div>
      ${logoHtml}
      <div class="task-info">
        <div class="task-empresa">${esc(c.empresa)}${S150.count(c,ds)>1?" × "+S150.count(c,ds):""}</div>
        <div class="task-resp">${esc(c.responsavel)}</div>
      </div>
      ${chipsDia}
      <span class="task-done-label">Concluída</span>`;
    list.appendChild(el);
  });
  szRenderTodayHoje();
}

