/* ════════════════════════════════════
   RENDER DASHBOARD
════════════════════════════════════ */


/* ════════════════════════════════════
   POR CLIENTE — Visão semanal e mensal produção
════════════════════════════════════ */
/* ════════════════════════════════════
   DASHBOARD — ocultar valores
════════════════════════════════════ */
let dashValuesHidden = true; // oculto por padrão





let pcWeekOffset = 0;

function getWeekDates(offset=0){
  const today=now(); const jsDay=today.getDay();
  const daysToMon=jsDay===0?-6:1-jsDay;
  const monday=new Date(today); monday.setDate(today.getDate()+daysToMon+offset*7); monday.setHours(0,0,0,0);
  const dates=[]; for(let i=0;i<7;i++){const d=new Date(monday);d.setDate(monday.getDate()+i);dates.push(d);}
  return dates;
}
function getMonthWeeks(year,month){
  const firstDay=new Date(year,month,1); const lastDay=new Date(year,month+1,0);
  const fjs=firstDay.getDay(); const dToMon=fjs===0?-6:1-fjs;
  const firstMon=new Date(firstDay); firstMon.setDate(firstDay.getDate()+dToMon); firstMon.setHours(0,0,0,0);
  const weeks=[]; let cur=new Date(firstMon);
  while(cur<=lastDay){
    const week=[]; for(let i=0;i<7;i++){const d=new Date(cur);d.setDate(cur.getDate()+i);week.push(d);}
    weeks.push(week); cur.setDate(cur.getDate()+7);
  }
  return weeks;
}
function pcNav(dir){ if(pcViewMode==='semana') pcChangeWeek(dir); else pcChangeMonth(dir); }
function pcNavCenter(){ if(pcViewMode==='semana') pcGotoThisWeek(); else pcGotoThisMonth(); }
function pcChangeWeek(dir){ pcWeekOffset+=dir; renderPorCliente(); }
function pcGotoThisWeek(){ pcWeekOffset=0; renderPorCliente(); }
function pcChangeMonth(dir){
  pcMonthMonth+=dir;
  if(pcMonthMonth>11){pcMonthMonth=0;pcMonthYear++;} if(pcMonthMonth<0){pcMonthMonth=11;pcMonthYear--;}
  renderPorCliente();
}
function pcGotoThisMonth(){ const t=now();pcMonthYear=t.getFullYear();pcMonthMonth=t.getMonth();renderPorCliente(); }
function setPcViewMode(mode){
  pcViewMode=mode;
  if(mode==='mes'&&pcMonthYear===undefined){const t=now();pcMonthYear=t.getFullYear();pcMonthMonth=t.getMonth();}
  document.querySelectorAll('.pc-vtog').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));
  renderPorCliente();
}
async function pcToggleDay(cid,ds){
  try{ await toggleTask(ds,cid,true); render();
    if(isDone(ds,cid)&&!document.documentElement.hasAttribute('data-still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const box=document.querySelector('.pc-day-box[data-cid="'+CSS.escape(String(cid))+'"][data-ds="'+ds+'"]');
      box?.animate([{boxShadow:'inset 0 0 0 3px #83f6c4',scale:.95},{boxShadow:'inset 0 0 0 0 transparent',scale:1}],{duration:430,easing:'ease-out'});
    } }catch(e){ toast('Erro: '+e.message,'err'); }
}
async function marcarTodasCliente(cid,dates,periodoLabel){
  const c=clientes.find(x=>x.id===cid); if(!c) return;
  const clientDates=dates.filter(d=>S150.count(c,d));
  const pending=clientDates.filter(d=>!isDone(dateStr(d.getFullYear(),d.getMonth()+1,d.getDate()),cid));
  const allDone=pending.length===0;
  const n=(allDone?clientDates:pending).reduce((a,d)=>a+S150.count(c,d),0);
  const ttl=allDone?'Desmarcar todas as artes?':'Marcar todas as pendentes?';
  const txt=`${n} arte${n!==1?'s':''} de ${c.empresa} ${periodoLabel||'nesta semana'}`;
  openPcConfirm(ttl,txt,()=>_execMarcarTodas(cid,dates,allDone,pending,clientDates));
}
async function _execMarcarTodas(cid,dates,allDone,pending,clientDates){
  const btn=document.querySelector(`.pc-mark-btn[data-pc-btn="${cid}"]`);
  if(btn){btn.disabled=true;btn.innerHTML='<i class="ti ti-loader-2" style="animation:spin .7s linear infinite"></i> Aguarde...';}
  const ds2=d=>dateStr(d.getFullYear(),d.getMonth()+1,d.getDate());
  if(!navigator.onLine&&_appUserId){try{for(const d of allDone?clientDates:pending)Cloud160.delivery(cid,ds2(d))}catch(e){toast(e.message,'err')}render();return}
  try{
    const {data:{user}}=await authUser();
    if(allDone){
      // desmarca tudo em UMA chamada ao banco (incluindo eventuais duplicatas antigas)
      const alvo=clientDates.map(ds2).filter(ds=>isDone(ds,cid));
      if(alvo.length){
        const {error}=await sb.from('entregas').delete()
          .eq('user_id',user.id).eq('cliente_id',cid).in('data_entrega',alvo);
        if(error) throw error;
        const alvoSet=new Set(alvo);
        entregas=entregas.filter(e=>!(String(e.clienteId)===String(cid)&&alvoSet.has(e.dataEntrega)));
      }
      alvo.forEach(ds=>done.delete(taskKey(ds,cid)));
      saveDone();
      toast('Artes desmarcadas!','inf');
    } else {
      // marca tudo em UMA chamada ao banco (evitando duplicar datas já salvas)
      const jaSalvas=new Set(entregas.filter(e=>e.clienteId===cid).map(e=>e.dataEntrega));
      const alvo=Array.from(new Set(pending.map(ds2))).filter(ds=>!isDone(ds,cid)&&!jaSalvas.has(ds));
      if(alvo.length){
        const {data,error}=await sb.from('entregas')
          .insert(alvo.map(ds=>({user_id:user.id,cliente_id:cid,data_entrega:ds}))).select();
        if(error){
          if(String(error.code)==='23505'||/duplicate|unique/i.test(error.message||'')){
            await fetchEntregas();
            const restantes=alvo.filter(ds=>!isDone(ds,cid)).length;
            if(restantes)throw Error('Outra entrega já estava registrada. Confira as '+restantes+' pendências restantes e tente novamente.');
          } else {
            throw error;
          }
        } else {
          (data||[]).forEach(r=>entregas.push({id:r.id,clienteId:r.cliente_id,dataEntrega:r.data_entrega}));
        }
        syncDoneFromEntregas();
        if(alvo.some(ds=>!isDone(ds,cid)))throw Error('O banco não confirmou todas as datas. Confira as pendências.');
      }
      const total150=alvo.reduce((a,s)=>a+S150.actual(s,cid),0);toast(`${total150} arte${total150!==1?'s':''} marcada${alvo.length!==1?'s':''}! `,'ok');
    }
  }catch(e){toast('Erro: '+e.message,'err');}
  render();
}
function renderPorCliente(){
  const isMes=pcViewMode==='mes';
  const t0=now();
  if(isMes&&pcMonthYear===undefined){pcMonthYear=t0.getFullYear();pcMonthMonth=t0.getMonth();}
  const dates=isMes?null:getWeekDates(pcWeekOffset);
  const mWeeks=isMes?getMonthWeeks(pcMonthYear,pcMonthMonth):null;
  const allDatesFlat=isMes?mWeeks.flat().filter(d=>d.getMonth()===pcMonthMonth):dates;
  const todayDs=dateStr(t0.getFullYear(),t0.getMonth()+1,t0.getDate());
  const lblEl=document.getElementById('pc-week-label');
  const rangeEl=document.getElementById('pc-week-range');
  const navCenterEl=document.getElementById('pc-nav-center');
  if(isMes){
    if(lblEl) lblEl.innerHTML=`${MESES[pcMonthMonth]} <span>${pcMonthYear}</span>`;
    if(rangeEl) rangeEl.textContent='Visão mensal · datas em sequência';
    if(navCenterEl) navCenterEl.innerHTML='<i class="ti ti-calendar-event"></i><span>Este mês</span>';
  } else {
    if(lblEl){
      if(pcWeekOffset===0)       lblEl.innerHTML='Semana <span>atual</span>';
      else if(pcWeekOffset===-1) lblEl.innerHTML='Semana <span>passada</span>';
      else if(pcWeekOffset===1)  lblEl.innerHTML='Próxima <span>semana</span>';
      else lblEl.innerHTML=`<span>${pcWeekOffset>0?'+':''}${pcWeekOffset} semanas</span>`;
    }
    const fmtD=d=>`${d.getDate()}/${d.getMonth()+1}`;
    if(rangeEl) rangeEl.textContent=`${fmtD(dates[0])} → ${fmtD(dates[6])} · ${MESES[dates[0].getMonth()]}/${dates[0].getFullYear()}`;
    if(navCenterEl) navCenterEl.innerHTML='<i class="ti ti-calendar-event"></i><span>Esta semana</span>';
  }
  const ativos=clientes.filter(c=>c.status==='ativo'&&(!S150.focus()||String(c.id)===S150.focus()));
  let totalP=0,doneP=0,late124=0;
  ativos.forEach(c=>{
    allDatesFlat.forEach(d=>{
      if(S150.count(c,d)){
        totalP+=S150.count(c,d);
        if(isDone(dateStr(d.getFullYear(),d.getMonth()+1,d.getDate()),c.id)) doneP+=S150.count(c,d);else if(dateStr(d.getFullYear(),d.getMonth()+1,d.getDate())<todayDs)late124+=S150.count(c,d);
      }
    });
  });
  const pctP=totalP>0?Math.round(doneP/totalP*100):0;
  const lblStat=document.getElementById('pc-stat-label');
  if(lblStat) lblStat.textContent=isMes?`artes em ${MESES[pcMonthMonth]}`:'artes nesta semana';
  const el_=id=>document.getElementById(id);
  if(el_('pc-stat-done')) el_('pc-stat-done').textContent=doneP;
  if(el_('pc-stat-total')) el_('pc-stat-total').textContent=totalP;
  if(el_('pc-stat-bar')) el_('pc-stat-bar').style.width=pctP+'%';
  if(el_('pc-stat-pct')) el_('pc-stat-pct').textContent=pctP+'%';
  const pendP=totalP-doneP;
  const badgePC=document.getElementById('badge-pc');
  if(badgePC){badgePC.textContent=pendP;badgePC.style.display=pendP>0?'inline-flex':'none';}
  const cardsEl=document.getElementById('pc-cards'); if(!cardsEl) return;
  cardsEl.dataset.period=isMes?'month':'week';
  window.ds124?.summary('pc',totalP,doneP,late124,isMes?pcMonthYear+'-'+pcMonthMonth:'w'+pcWeekOffset);
  const comDias=ativos.filter(c=>c.dias.length>0||allDatesFlat.some(d=>S150.count(c,d)));
  if(!comDias.length){
    cardsEl.innerHTML=esHtml('users','Nenhum cliente ativo','Cadastre clientes e defina os dias de publicação.','Novo cliente','openModal()');
    return;
  }
  cardsEl.innerHTML='';
  comDias.forEach(c=>{
    const idx=clientes.indexOf(c); const k=cor(idx);
    const clientDatesPeriod=allDatesFlat.filter(d=>S150.count(c,d));
    const doneCount=clientDatesPeriod.filter(d=>isDone(dateStr(d.getFullYear(),d.getMonth()+1,d.getDate()),c.id)).reduce((n,d)=>n+S150.count(c,d),0);
    const totalCount=clientDatesPeriod.reduce((n,d)=>n+S150.count(c,d),0);
    const pendingCount=totalCount-doneCount;
    const allDonePeriod=totalCount>0&&pendingCount===0;
    const pctC=totalCount>0?Math.round(doneCount/totalCount*100):0;
    const logoHtml=c.logoUrl
      ?`<img loading="lazy" decoding="async" src="${esc(c.logoUrl)}" style="width:44px;height:44px;border-radius:10px;object-fit:cover;flex-shrink:0">`
      :`<div style="width:44px;height:44px;border-radius:10px;background:${k.c};display:flex;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif;font-weight:800;font-size:17px;color:#fff;flex-shrink:0">${esc(c.empresa.charAt(0))}</div>`;
    const emDiaBadge=allDonePeriod&&totalCount>0?`<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:20px;background:rgba(16,185,129,.15);border:1px solid rgba(16,185,129,.3);font-size:10px;font-weight:700;color:#34D399"><i class="ti ti-circle-check" style="font-size:11px"></i> EM DIA</span>`:'';
    const makeChip=(d,ds)=>{
      const isDoneDay=isDone(ds,c.id);
      const isToday=ds===todayDs;
      const todayMid=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate());
      const dMid=new Date(d.getFullYear(),d.getMonth(),d.getDate());
      const isLate=!isDoneDay&&dMid<todayMid;
      let bg,bo,clr,ico;
      if(isDoneDay){
        bg='rgba(16,185,129,.14)';bo='rgba(16,185,129,.5)';clr='#34D399';
        ico=`<i class="ti ti-check" style="font-size:13px;color:#34D399"></i>`;
      } else if(isLate){
        bg='rgba(239,68,68,.14)';bo='rgba(239,68,68,.5)';clr='#F87171';
        ico=`<i class="ti ti-alert-triangle" style="font-size:11px;color:#F87171;opacity:.9"></i>`;
      } else {
        bg='rgba(59,130,246,.12)';bo='rgba(59,130,246,.4)';clr='#60A5FA';
        ico=`<i class="ti ti-clock" style="font-size:10px;color:#60A5FA;opacity:.7"></i>`;
      }
      const glowClr=isDoneDay?'rgba(16,185,129,.65)':isLate?'rgba(239,68,68,.65)':'rgba(59,130,246,.65)';
      const glow=isToday?`;box-shadow:0 0 0 2px ${glowClr}`:'';
      const stateClass=isDoneDay?'pc-state-done':isLate?'pc-state-late':'pc-state-pending';
      return `<div class="pc-day"><div class="pc-day-box ${stateClass}${isToday?' pc-is-today':''}" data-ds="${ds}" data-cid="${c.id}" style="background:${bg};border-color:${bo}${glow}">${isToday?`<div class="pc-today-dot" style="background:${clr}"></div>`:''}<div class="pc-day-lbl" style="color:${clr}">${DIAS_A[jsToOurDay(d.getDay())]}</div><div class="pc-day-num" style="color:${clr}">${d.getDate()}</div><div class="pc-day-ico">${S150.count(c,d)>1?"×"+S150.count(c,d):ico}</div></div></div>`;
    };
    let bodyHtml='';
    if(isMes){
      // Datas do mês em sequência cronológica, sem separar por semanas.
      // Faixa com rolagem horizontal preserva o tamanho de cada quadrado.
      bodyHtml='<div class="pc-month-stream" role="group" aria-label="Dias de publicação em '+MESES[pcMonthMonth]+'">'+
        clientDatesPeriod.map(d=>makeChip(d,dateStr(d.getFullYear(),d.getMonth()+1,d.getDate()))).join('')+
        '</div>';
    } else {
      bodyHtml=`<div class="pc-days-row">${dates.map(d=>{
        const ourDay=jsToOurDay(d.getDay());
        if(!S150.count(c,d)) return `<div class="pc-day"><div class="pc-day-box inactive" style="background:rgba(255,255,255,.03);border-color:rgba(255,255,255,.05)"><div class="pc-day-lbl" style="color:var(--t3)">${DIAS_A[ourDay]}</div><div class="pc-day-num" style="color:var(--t3);font-size:12px">${d.getDate()}</div></div></div>`;
        return makeChip(d,dateStr(d.getFullYear(),d.getMonth()+1,d.getDate()));
      }).join('')}</div>`;
    }
    const periodoLabel=isMes?`em ${MESES[pcMonthMonth]}`:'nesta semana';
    let btnLabel,btnBg,btnBo,btnClr,btnDis='';
    if(totalCount===0){btnLabel=`<i class="ti ti-moon"></i> Sem artes`;btnBg='transparent';btnBo='var(--border)';btnClr='var(--t3)';btnDis='disabled';}
    else if(allDonePeriod){btnLabel=`<i class="ti ti-refresh"></i> Desmarcar todas`;btnBg='rgba(251,191,36,.08)';btnBo='rgba(251,191,36,.35)';btnClr='#fbbf24';}
    else{btnLabel=`<i class="ti ti-checks"></i> Marcar ${pendingCount} pendente${pendingCount!==1?'s':''}`;btnBg=k.bg;btnBo=k.bo;btnClr=k.t;}
    let statusTxt;
    if(totalCount===0) statusTxt=`<span style="color:var(--t3)">Sem artes ${periodoLabel}</span>`;
    else if(allDonePeriod) statusTxt=`<span style="color:#34D399"><i class="ti ti-circle-check"></i> Tudo entregue ${periodoLabel}!</span>`;
    else statusTxt=`<strong>${doneCount}</strong> de <strong>${totalCount}</strong> · <span style="color:${k.t}">${pendingCount} pendente${pendingCount!==1?'s':''}</span>`;
    const counterClr=allDonePeriod?'#34D399':totalCount===0?'var(--t3)':k.t;
    const card=document.createElement('div'); card.className='pc-card'; card.style.borderLeftColor='transparent';
    card.dataset.clientKey=String(c.id);
    card.dataset.listIndex=String(cardsEl.childElementCount);
    card.dataset.firstLate=clientDatesPeriod.map(d=>dateStr(d.getFullYear(),d.getMonth()+1,d.getDate())).find(ds=>ds<todayDs&&!isDone(ds,c.id))||'';
    card.dataset.v100Pending=String(pendingCount);
    card.dataset.v100Done=String(allDonePeriod);
    card.dataset.v100Late=String(clientDatesPeriod.filter(d=>{const ds=dateStr(d.getFullYear(),d.getMonth()+1,d.getDate());return ds<todayDs&&!isDone(ds,c.id);}).length);
    card.innerHTML=`
      <div class="pc-card-hdr">
        <div class="brand124" aria-hidden="true">${c.logoUrl?logoHtml:esc(c.empresa.trim().slice(0,1).toUpperCase())}</div>
        <div class="pc-client-meta">
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:2px">
            <div class="pc-card-name">${esc(c.empresa)}</div>${emDiaBadge}
            <button class="open121" type="button" data-client="${esc(String(c.id))}" data-month="${isMes?cbMesStr(pcMonthYear,pcMonthMonth+1):cbMesStr(dates[3].getFullYear(),dates[3].getMonth()+1)}" aria-label="Abrir ficha de ${esc(c.empresa)}">Ficha <i class="ti ti-chevron-right"></i></button>
          </div>
        </div>
        <div class="ds-meter" aria-hidden="true"><span style="width:${pctC}%"></span></div>
        <div class="pc-card-count">
          <div class="pc-count-main">${doneCount}<span>/${totalCount}</span></div>
          <div class="pc-count-sub">${pctC}% feito</div>
        </div>
      </div>
      <div class="pc-layout">
        <div class="pc-body">${bodyHtml}</div>
        <div class="pc-card-footer">
          <span class="state124" data-tone="${card.dataset.firstLate?'late':allDonePeriod?'done':'pending'}">${card.dataset.firstLate?'<i class="ti ti-alert-circle"></i> '+card.dataset.v100Late+' em atraso':allDonePeriod?'<i class="ti ti-circle-check"></i> Tudo entregue':pendingCount?'<i class="ti ti-clock"></i> '+pendingCount+' a entregar':'Sem datas'}</span>
          <button class="pc-mark-btn" data-pc-btn="${c.id}" ${btnDis}>${btnLabel}</button>
        </div>
      </div>`;
    card.querySelectorAll('.pc-day-box[data-ds]').forEach(box=>{
      box.tabIndex=box===card.querySelector('.pc-day-box[data-ds]')?0:-1;
      box.title='Formatos · '+S150.split210(box.dataset.ds,c.id,S150.count(c,box.dataset.ds)).join(', ');
      box.setAttribute('role','button');
      box.setAttribute('aria-pressed',String(box.classList.contains('pc-state-done')));
      box.setAttribute('aria-label',c.empresa+', '+dLabel(box.dataset.ds));
      box.addEventListener('click',async()=>{
        const keyboard=document.activeElement===box;
        await pcToggleDay(box.dataset.cid,box.dataset.ds);
        if(keyboard && document.activeElement===document.body)window.dsFocusProductionDay?.(box.dataset.cid,box.dataset.ds);
      });
    });
    const markBtn=card.querySelector('.pc-mark-btn');
    if(markBtn&&!markBtn.disabled){
      const capDates=[...allDatesFlat];
      markBtn.addEventListener('click',()=>marcarTodasCliente(c.id,capDates,periodoLabel));
    }
    cardsEl.appendChild(card);
  });
}

