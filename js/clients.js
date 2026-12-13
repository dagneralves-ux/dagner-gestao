/* ════════════════════════════════════
   RENDER CLIENTES
════════════════════════════════════ */
function renderClientes(){
  const grid=document.getElementById('clients-grid');
  const count=document.getElementById('clients-count');
  const stats=document.getElementById('stats-bar');
  const ativos=clientes.filter(c=>c.status==='ativo');
  count.textContent=`${clientes.length} cliente${clientes.length!==1?'s':''} (${ativos.length} ativo${ativos.length!==1?'s':''})`;
  const totalMid=ativos.reduce((s,c)=>s+(parseInt(c.qtdMidias)||0),0);
  const diasAtivos=new Set(ativos.flatMap(c=>c.dias)).size;
  stats.innerHTML=clientes.length?`
    <div class="stat-pill"><i class="ti ti-users"></i><span class="stat-val">${clientes.length}</span><span class="stat-lbl">clientes</span></div>
    <div class="stat-pill"><i class="ti ti-photo"></i><span class="stat-val">${totalMid}</span><span class="stat-lbl">mídias/semana</span></div>
    <div class="stat-pill"><i class="ti ti-calendar"></i><span class="stat-val">${diasAtivos}</span><span class="stat-lbl">dias ativos</span></div>`:'';
  let lista=[...clientes];
  if(clientesFiltro!=='todos') lista=lista.filter(c=>c.status===clientesFiltro);
  if(clientesBusca.trim()){
    const q=DS130.normalize(clientesBusca);
    lista=lista.filter(c=>DS130.normalize([c.empresa,c.responsavel,c.telefone,c.instagram].join(' ')).includes(q));
  }
  if(clientesOrdem==='nome') lista.sort((a,b)=>a.empresa.localeCompare(b.empresa,'pt-BR'));
  else if(clientesOrdem==='valor') lista.sort((a,b)=>(b.valorMensal||0)-(a.valorMensal||0));
  else if(clientesOrdem==='midias') lista.sort((a,b)=>(b.qtdMidias||0)-(a.qtdMidias||0));
  else if(clientesOrdem==='tempo'||clientesOrdem==='hora'){
    const mk=todayDs().slice(0,7);
    const seconds=window.dsTimeLogsAll();
    const receipts=new Map();
    for(const p of pagamentos)if(p.mesReferencia===mk)receipts.set(String(p.clienteId),(receipts.get(String(p.clienteId))||0)+Number(p.valorPago));
    const score=c=>{
      const sec=Number(seconds[mk+'_'+c.id]||0);
      return clientesOrdem==='tempo'?sec:(sec?(receipts.get(String(c.id))||0)*3600/sec:-1);
    };
    lista.sort((a,b)=>score(b)-score(a)||a.empresa.localeCompare(b.empresa,'pt-BR'));
  }
  if(!lista.length){
    const hasFilter=clientesBusca.trim()||clientesFiltro!=='todos';
    grid.innerHTML=esHtml(hasFilter?'search':'users',hasFilter?'Nenhum resultado':'Nenhum cliente cadastrado',hasFilter?'Tente outros filtros ou limpe a busca.':'Cadastre o primeiro cliente para organizar entregas e cobranças.',hasFilter?'':'Novo cliente','openModal()');
    return;
  }
  grid.innerHTML='';
  const week=getWeekDates().map(d=>dateStr(d.getFullYear(),d.getMonth()+1,d.getDate()));
  const nowKey=todayDs();
  const fragment=document.createDocumentFragment();
  lista.forEach((c)=>{
    const idx=clientes.indexOf(c);
    const k=cor(idx);
    const diasHtml=DIAS_A.map((d,i)=>{
      const on=c.dias.includes(i);
      return `<span class="chip${on?' ds-client-day-on':''}" style="${on?`background:${k.bg};border-color:${k.bo};color:${k.t}`:'background:rgba(255,255,255,.04);color:#3D4F6B'}">${d}</span>`;
    }).join('');
    const obsHtml=c.observacoes?`<div class="card-obs"><div class="card-obs-hdr"><i class="ti ti-notes" style="font-size:12px"></i>Obs.</div>${esc(c.observacoes)}</div>`:'';
    const telHtml=c.telefone?`<div class="card-meta-row"><i class="ti ti-phone"></i><span>${esc(c.telefone)}</span></div>`:'';
    const valorHtml=c.valorMensal?`<div class="card-meta-row"><i class="ti ti-currency-dollar" style="color:#34D399"></i><span style="color:#34D399;font-weight:600">${fmtBRL(c.valorMensal)}/mês</span></div>`:'';
    const cobrancaHtml=c.diaCobranca?`<div class="card-meta-row"><i class="ti ti-calendar-due"></i><span>Cobrança: dia ${c.diaCobranca} de cada mês</span></div>`:'';
    const instaHtml=c.instagram?`<a href="${esc(c.instagram)}" target="_blank" rel="noopener" class="btn btn-insta" title="Abrir Instagram"><i class="ti ti-brand-instagram"></i> Instagram</a>`:'';
    const ccor=(c.cor&&/^#[0-9a-fA-F]{6}$/.test(c.cor))?c.cor:'#626B7A';
    const cico=esc(c.icone||'building-store');
    let imgsHtml='';
    if(c.logoUrl) imgsHtml=`<img loading="lazy" decoding="async" src="${esc(c.logoUrl)}" alt="">`;
    const avatarHtml=`<div class="cc-avatar${imgsHtml?' has-img':''}" style="--cc:${ccor}">${imgsHtml||`<i class="ti ti-${cico}"></i>`}</div>`;
    const el=document.createElement('div'); el.className='client-card compact-client';
    if(c.status!=='ativo') el.style.opacity='0.6';
    const dates=week.filter(ds=>!isBlockedDs(ds)&&S150.count(c,ds));
    const delivered=dates.filter(ds=>isDone(ds,c.id)).length;
    const overdue=dates.filter(ds=>ds<nowKey&&!isDone(ds,c.id)).length;
    el.style.setProperty('--client-tone',ccor==='#626B7A'?'var(--gold)':ccor);
    el.innerHTML=`
      <div class="card-body">
        <div class="client-actions-row">
          <div class="client-status-slot">${statusBadge(c.status)}</div>
          <div class="card-btns">
            <button class="btn btn-icon btn-recibo" onclick="openReciboModal('${c.id}')" data-tip="Emitir recibo"><i class="ti ti-receipt"></i></button>
            <button class="btn btn-icon btn-wpp-sm" onclick="wppCliente('${c.id}')" data-tip="Abrir WhatsApp"><i class="ti ti-brand-whatsapp"></i></button>
            <button class="btn btn-icon" onclick="openRelat('${c.id}')" data-tip="Relatório de posts"><i class="ti ti-chart-bar"></i></button>
            <button class="btn btn-icon" onclick="v61OpenBr('${c.id}')" data-tip="Briefing do cliente"><i class="ti ti-notes"></i></button>
            <button class="btn btn-icon btn-edit" onclick="openModal('${c.id}')" data-tip="Editar cliente"><i class="ti ti-pencil"></i></button>
            <button class="btn btn-icon btn-del" onclick="confirmDelete('${c.id}')" data-tip="Excluir cliente"><i class="ti ti-trash"></i></button>
          </div>
        </div>
        <div class="card-head">
          <div class="client-head-main">
            ${avatarHtml}
            <div class="client-head-text">
              <div class="card-company">${esc(c.empresa)}</div>
              <div class="card-resp">${esc(c.responsavel)}</div>
            </div>
            <button type="button" class="studio140" data-studio="${esc(String(c.id))}" aria-label="Artes de ${esc(c.empresa)}"><i class="ti ti-palette"></i></button><button type="button" class="open121"  data-client="${esc(String(c.id))}" aria-label="Abrir ficha de ${esc(c.empresa)}">Ficha <i class="ti ti-chevron-right"></i></button>
          </div>
        </div>
        <div class="card-meta">
          ${telHtml}
          <div class="card-meta-row"><i class="ti ti-photo"></i><span>${c.qtdMidias||0} mídia${c.qtdMidias!=1?'s':''}/semana</span></div>
          ${valorHtml}
          ${cobrancaHtml}
        </div>
        ${obsHtml}
        ${c.status==='ativo'&&dates.length?'<div class="client-week"><span>Entregas da semana</span><b>'+delivered+'/'+dates.length+'</b>'+DS130.meter(delivered,dates.length,overdue?'late':'')+'</div>':''}
        <div class="chips-row">${diasHtml}</div>
        ${instaHtml}
      </div>`;
    fragment.appendChild(el);
  });
  grid.appendChild(fragment);
}

