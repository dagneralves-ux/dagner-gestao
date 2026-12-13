/* ════════════════════════════════════
   RENDER CALENDÁRIO MENSAL
════════════════════════════════════ */
function dLabel(ds){return new Date(ds+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}
function renderCalMensal(){
  const grid=document.getElementById('cal-days-grid');
  const navTxt=document.getElementById('cal-nav-month');
  const today=now();
  const todayDs=dateStr(today.getFullYear(),today.getMonth()+1,today.getDate());
  navTxt.innerHTML=`${MESES[calMonth].toUpperCase()} <span>${calYear}</span>`;
  const firstJs=new Date(calYear,calMonth,1).getDay(); // 0 = DOM
  const firstDisplay=firstJs;
  const daysInM=new Date(calYear,calMonth+1,0).getDate();
  const daysInPrev=new Date(calYear,calMonth,0).getDate();
  const totalCells=Math.ceil((firstDisplay+daysInM)/7)*7;
  let totalTasks=0,doneTasks=0,late124=0;
  const season124=szAllDates(calYear).filter(e=>e.m===calMonth+1);
  for(let d=1;d<=daysInM;d++){
    const ds=dateStr(calYear,calMonth+1,d); const cl=clientesNoDia(ds);
    totalTasks+=S150.sum(cl,ds); cl.forEach(c=>{if(isDone(ds,c.id)) doneTasks+=S150.count(c,ds);else if(ds<todayDs)late124+=S150.count(c,ds);});
  }
  const mPct=totalTasks>0?Math.round(doneTasks/totalTasks*100):0;
  document.getElementById('cal-done-count').textContent=doneTasks;
  document.getElementById('cal-total-count').textContent=totalTasks;
  document.getElementById('cal-month-fill').style.width=mPct+'%';
  document.getElementById('cal-month-pct').textContent=mPct+'%';
  const mPending=totalTasks-doneTasks;
  const pendStatEl=document.getElementById('cal-pending-stat');
  if(pendStatEl) pendStatEl.innerHTML=mPending>0?`<span style="color:var(--am)"><i class="ti ti-hourglass-high"></i> ${mPending} restante${mPending!==1?'s':''}</span>`:totalTasks>0?`<span style="color:var(--em)"><i class="ti ti-circle-check"></i> Mês concluído!</span>`:`<span style="color:var(--t3)">—</span>`;
  grid.innerHTML='';
  const mesData=(tarefasMesCache.year===calYear&&tarefasMesCache.month===calMonth)?tarefasMesCache.data:{};
  for(let i=0;i<totalCells;i++){
    const cell=document.createElement('div');
    let dayNum,ds,isOther=false,displayDay;
    if(i<firstDisplay){
      dayNum=daysInPrev-firstDisplay+i+1;
      const pm=calMonth===0?12:calMonth; const py=calMonth===0?calYear-1:calYear;
      ds=dateStr(py,pm,dayNum); isOther=true; displayDay=dayNum;
    } else {
      dayNum=i-firstDisplay+1;
      if(dayNum>daysInM){
        const nm=calMonth===11?1:calMonth+2; const ny=calMonth===11?calYear+1:calYear;
        ds=dateStr(ny,nm,dayNum-daysInM); isOther=true; displayDay=dayNum-daysInM;
      } else { ds=dateStr(calYear,calMonth+1,dayNum); displayDay=dayNum; }
    }
    const colIdx=i%7; const isWeekend=(colIdx===0||colIdx===6); const isToday=ds===todayDs;
    cell.className=`cal-cell${isOther?' other-month':''}${isWeekend?' weekend':''}${isToday?' today':''}`;
    if(!isOther){
      const dodia=clientesNoDia(ds);
      const tarefasDoDia=mesData[ds]||[];
      const szDoDia=season124.filter(e=>e.d===displayDay);
      const planned=S150.sum(dodia,ds),dCnt=S150.sum(dodia.filter(c=>isDone(ds,c.id)),ds);cell.classList.toggle("over150",planned>S150.cap());
      const numHtml=isToday?`<span class="cal-num-badge">${displayDay}</span>`:`<span class="cal-num-plain">${displayDay}</span>`;
      let flags='';
      if(tarefasDoDia.length>0) flags+=`<span class="cal-mini-flag is-task" title="${tarefasDoDia.length} tarefa${tarefasDoDia.length>1?'s':''}"><i class="ti ti-${tarefasDoDia.every(t=>t.concluida)?'checks':'checkbox'}"></i></span>`;
      if(szDoDia.length>0) flags+=`<span class="cal-mini-flag is-seasonal" title="${esc(szDoDia.map(e=>e.name).join(', '))}"><i class="ti ti-calendar-heart"></i></span>`;
      let body='';
      if(planned>0){
        body+=`<div class="cal-artes-count">${planned} arte${planned!==1?'s':''}${dCnt>0?` <span class="done">· ${dCnt}✓</span>`:''}</div>`;
        body+='<div class="cal-avatar-stack">';
        dodia.slice(0,4).forEach(c=>{
          const k=cor(clientes.indexOf(c)); const done=isDone(ds,c.id);
          const ini=c.empresa.substring(0,1).toUpperCase();
          const inner=done?'✓':c.logoUrl?`<img loading="lazy" decoding="async" src="${esc(c.logoUrl)}">`:ini;
          body+=`<div class="cal-avatar" ${done?'':'draggable="true" data-pub150="'+esc(String(c.id))+'"'} title="${esc(c.empresa)}" style="background:${done?'rgba(16,185,129,.18)':c.logoUrl?'#0f1012':k.bg};border:1px solid ${done?'rgba(16,185,129,.45)':k.bo};color:${done?'#34D399':k.t}">${inner}</div>`;
        });
        body+='</div>';
        if(dodia.length>4) body+=`<div class="cal-more-line">+${dodia.length-4} agendada${dodia.length-4!==1?'s':''}</div>`;
      }
      if(tarefasDoDia.length>0){
        const concl=tarefasDoDia.filter(t=>t.concluida).length;
        body+=`<div class="cal-chip-line"><span class="cal-mini-chip task"><i class="ti ti-${concl===tarefasDoDia.length?'checks':'checkbox'}"></i>${tarefasDoDia.length} tarefa${tarefasDoDia.length!==1?'s':''}</span></div>`;
      }
      if(szDoDia.length>0){
        const primeiro=szDoDia[0];
        const txt=`${primeiro.emoji} ${esc(primeiro.name)}`;
        body+=`<div class="cal-chip-line"><span class="cal-mini-chip seasonal" title="${esc(szDoDia.map(e=>e.name).join(', '))}">${txt}</span>${szDoDia.length>1?`<span class="cal-mini-chip">+${szDoDia.length-1}</span>`:''}</div>`;
      }
      if(!body) body='<div class="cal-cell-empty"></div>';
      cell.innerHTML=`<div class="cal-cell-head"><div class="cal-cell-num">${numHtml}</div><div class="cal-cell-icons">${flags}</div></div><div class="cal-cell-body">${body}</div>`;
      cell.dataset.date=ds;
      cell.dataset.hasdone=String(dCnt>0);
      cell.dataset.phase=planned===0?'empty':dCnt===planned?'done':ds<todayDs?'late':'pending';
      if(planned){
        const line=document.createElement('div');line.className='day124';
        line.innerHTML='<span>'+dCnt+' / '+planned+'</span><div><i style="width:'+Math.round(100*dCnt/planned)+'%"></i></div>';
        cell.append(line);
      }
      cell.setAttribute('role','button');
      cell.setAttribute('aria-label',dLabel(ds)+', '+planned+' publicações, '+dCnt+' concluídas, '+tarefasDoDia.length+' tarefas, '+szDoDia.length+' datas comemorativas');
      cell.tabIndex=(isToday||(!grid.querySelector('.today')&&displayDay===1))?0:-1;
      if(isToday&&grid.querySelector('[tabindex="0"]'))grid.querySelector('[tabindex="0"]').tabIndex=-1;
      const capDs=ds; cell.addEventListener('click',()=>openDayModal(capDs));
    } else {
      cell.innerHTML=`<div class="cal-cell-head"><div class="cal-cell-num"><span class="cal-num-plain">${displayDay}</span></div></div><div class="cal-cell-body"><div class="cal-cell-empty"></div></div>`;
    }
    grid.appendChild(cell);
  }
  window.ds124?.summary('cal',totalTasks,doneTasks,late124,calYear+'-'+calMonth);
}
function openDayModal(ds){
  dayModalDate=ds; const d=new Date(ds+'T12:00:00'); const dodia=clientesNoDia(ds),planned=S150.sum(dodia,ds);
  const diasPt=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
  document.getElementById('daymod-date').textContent=`${diasPt[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
  document.getElementById('daymod-sub').textContent=`${planned} ${planned===1?'publicação':'publicações'} agendada${planned!==1?'s':''}`;
  renderDayModalTasks(ds,dodia);
  let add=document.getElementById('extra150');
  if(!add){add=document.createElement('button');add.id='extra150';add.className='dayedit150';add.textContent='+ Adicionar publicação';document.getElementById('daymod-tasks').after(add)}
  add.hidden=isBlockedDs(ds);add.onclick=()=>S150.addDay(ds);
  // Datas sazonais do dia
  const szDia=szAllDates(d.getFullYear()).filter(e=>e.m===d.getMonth()+1&&e.d===d.getDate());
  let szSecHtml='';
  if(szDia.length>0){
    szSecHtml=`<div class="daymod-sz-sec">
      <div class="daymod-sz-hdr"><i class="ti ti-sparkles"></i>Datas comemorativas</div>
      ${szDia.map(e=>{const s=szCatStyle(e.cat);return `<div class="daymod-sz-item">
        <div class="daymod-sz-emoji">${e.emoji}</div>
        <div style="flex:1;min-width:0">
          <div class="daymod-sz-name">${esc(e.name)}</div>
          <div class="daymod-sz-cat" style="color:${s.color}">${s.label}</div>
        </div>
        <span class="sz-cat-badge" style="background:${s.bg};color:${s.color};border:1px solid ${s.color}44">${s.label}</span>
      </div>`;}).join('')}
    </div>`;
  }
  // Injeta a seção sazonal no daymod antes das tarefas
  const daymodBox=document.querySelector('.daymod-box');
  const existingSzSec=daymodBox.querySelector('.daymod-sz-sec');
  if(existingSzSec) existingSzSec.remove();
  if(szSecHtml){
    const tarefasSec=daymodBox.querySelector('.daymod-tarefas-sec');
    tarefasSec.insertAdjacentHTML('beforebegin',szSecHtml);
  }
  const tList=document.getElementById('daymod-tarefas-list');
  if(tList) tList.innerHTML='<div class="lembrete-empty">Carregando...</div>';
  loadTarefasDia(ds);
  document.getElementById('daymod-bg').classList.add('open');
}
function renderDayModalTasks(ds,dodia){
  const cont=document.getElementById('daymod-tasks'); cont.innerHTML='';
  if(!dodia.length){
    cont.innerHTML=esHtml('palm-tree','Nenhuma publicação neste dia','','','','sm');
    return;
  }
  dodia.forEach(c=>{
    const k=cor(clientes.indexOf(c)); const d=isDone(ds,c.id);
    const el=document.createElement('div');
    el.className=`daymod-task${d?' done':''}`;
    el.style.borderLeftColor=k.c;
    const logoHtml=c.logoUrl
      ?`<img loading="lazy" decoding="async" src="${esc(c.logoUrl)}" style="width:28px;height:28px;border-radius:7px;object-fit:cover;flex-shrink:0">`
      :`<div style="width:28px;height:28px;border-radius:7px;background:${k.c};display:flex;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif;font-weight:800;font-size:11px;color:#fff;flex-shrink:0">${esc(c.empresa.charAt(0))}</div>`;
    el.innerHTML=`<div class="daymod-chk"><i class="ti ti-check"></i></div>${logoHtml}<div><div class="daymod-task-name">${esc(c.empresa)}</div><div class="daymod-task-resp">${esc(c.responsavel)}</div></div>`;
    el.addEventListener('click',async()=>{
      await toggleTask(ds,c.id,true);
      renderDayModalTasks(ds,clientesNoDia(ds));
      renderCalMensal(); renderHoje();S150.dashboard();
    });
    const edit=document.createElement("button");edit.className="dayedit150";edit.textContent=S150.count(c,ds)+" × · Editar";edit.onclick=e=>{e.stopPropagation();S150.edit(ds,c.id)};el.append(edit);
    cont.appendChild(el);
  });
}
function closeDayModal(){ document.getElementById('daymod-bg').classList.remove('open'); render(); }
function changeMonth(dir){ calMonth+=dir; if(calMonth>11){calMonth=0;calYear++;}if(calMonth<0){calMonth=11;calYear--;} renderCalMensal(); loadTarefasMes(calYear,calMonth); renderSazonaisNoCalendario(); }
function gotoToday(){ const t=now(); calYear=t.getFullYear(); calMonth=t.getMonth(); renderCalMensal(); loadTarefasMes(calYear,calMonth); renderSazonaisNoCalendario(); }

/* Painéis sazonais fundidos no Calendário */
function renderSazonaisNoCalendario(){
  szLoadCustom();
  szYear=calYear; szMonth=calMonth+1;
  const monthDates=szCatalogDates(szYear).filter(d=>d.m===szMonth);
  const countLbl=document.getElementById('sz-cal-count-lbl');
  if(countLbl) countLbl.textContent=`${MESES[szMonth-1]} ${szYear}`;
  const addMonthBtn=document.getElementById('sz-add-month-btn');
  if(addMonthBtn){
    const allAdded=monthDates.length>0&&monthDates.every(szIsInCalendar);
    addMonthBtn.disabled=monthDates.length===0 || allAdded;
    addMonthBtn.style.opacity=addMonthBtn.disabled?'.55':'1';
    addMonthBtn.innerHTML=allAdded?'<i class="ti ti-check"></i><span>Todas adicionadas</span>':'<i class="ti ti-plus"></i><span>Adicionar todas do mês</span>';
  }
  const listEl=document.getElementById('sz-month-events-list');
  if(listEl){
    if(monthDates.length===0){
      listEl.innerHTML='<div class="sz-lib-empty">Nenhuma data comemorativa cadastrada para este mês ainda. Me envie a nova lista e eu adiciono aqui.</div>';
    } else {
      listEl.innerHTML=monthDates.map((e,i)=>{
        const dow=new Date(szYear,szMonth-1,e.d).getDay();
        const dowName=['dom','seg','ter','qua','qui','sex','sáb'][dow];
        const s=szCatStyle(e.cat);
        const added=szIsInCalendar(e);
        return `<div class="sz-lib-row" id="sz-ev-${szMonth}-${e.d}-${i}">
          <div class="sz-lib-date">
            <div class="sz-lib-day">${e.d}</div>
            <div class="sz-lib-dow">${dowName}</div>
          </div>
          <div class="sz-lib-main">
            <div class="sz-lib-name">${esc(e.name)}</div>
            <div class="sz-lib-meta"><span class="sz-lib-dot" style="background:${s.color}"></span><span>${s.label}</span></div>
          </div>
          <button type="button" class="sz-lib-add ${added?'added':''}" onclick="szAddLibraryDateByIndex(${i})" aria-label="${added?'Data já adicionada':'Adicionar '+esc(e.name)+' ao calendário'}">${added?'<i class="ti ti-check"></i>Adicionado':'<i class="ti ti-plus"></i>Adicionar'}</button>
        </div>`;
      }).join('');
    }
  }
}


