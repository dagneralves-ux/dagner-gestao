/* ── LEMBRETES (anotações por dia) ──
   Adicionados pelo Calendário (clicando num dia) e exibidos também
   na aba Hoje (somente leitura, lembrete do dia atual).
   Tenta usar a tabela 'lembretes' do Supabase; se ela ainda não tiver
   sido criada (SQL no chat), cai automaticamente para localStorage,
   sem quebrar o app. */






function todayDs(){ const t=now(); return dateStr(t.getFullYear(),t.getMonth()+1,t.getDate()); }

/* — Hoje: somente leitura (lembretes do calendário) — */



/* ════════════════════════════════════
   TAREFAS DO DIA
════════════════════════════════════ */
const TAREFAS_LOCAL_KEY='ds_tarefas_local_v1';
function tarefasLocalGetAll(){ try{ return JSON.parse(local140.getItem(TAREFAS_LOCAL_KEY)||'{}'); }catch{ return {}; } }
function tarefasLocalSetAll(obj){ local140.setItem(TAREFAS_LOCAL_KEY,JSON.stringify(obj)); }

/* Agendamento único: tarefas criadas em Hoje e em Tarefas usam o mesmo banco. */
function prepararDatasTarefas(){
  const hoje=todayDs();
  ['tarefa-date-input','tp-new-date'].forEach(id=>{
    const inp=document.getElementById(id);
    if(inp&&!inp.value) inp.value=hoje;
  });
}
function popularClientesTarefas(){
  const select=document.getElementById('tp-new-client');
  if(!select) return;
  const prev=select.value;
  select.innerHTML='<option value="">Sem cliente</option>';
  clientes.filter(c=>c.status==='ativo').forEach(c=>{
    const opt=document.createElement('option');
    opt.value=c.id; opt.textContent=c.empresa; select.appendChild(opt);
  });
  select.value=prev;
}
function tarefaDataValida(ds){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(ds||'')) return false;
  const [y,m,d]=ds.split('-').map(Number);
  const dt=new Date(y,m-1,d);
  return dt.getFullYear()===y && dt.getMonth()===m-1 && dt.getDate()===d;
}
async function sincronizarCalendarioTarefa(ds){
  const [y,m]=ds.split('-').map(Number);
  if(calYear===y&&calMonth===m-1){
    await loadTarefasMes(y,m-1);
  }
  const modal=document.getElementById('daymod-bg');
  if(dayModalDate===ds && modal?.classList.contains('open')){
    await loadTarefasDia(ds);
  }
}
async function criarTarefaAgendada(texto,ds,clienteId){
  texto=(texto||'').trim();
  if(!texto){toast('Informe a descrição da tarefa.','err');return null;}
  if(!tarefaDataValida(ds)){toast('Escolha uma data válida para a tarefa.','err');return null;}
  const generation=session122,syncId=crypto.randomUUID();const nova={texto,clienteId:clienteId||null,concluida:false,dataTarefa:ds};
  let savedInDb=false;
  if(tarefasUseDb&&sb&&navigator.onLine){
    try{
      const {data:{user}}=await authUser();
      if(!user?.id) throw new Error('Sessão não encontrada');
      if(generation!==session122)return;const payload={id:syncId,user_id:user.id,data_tarefa:ds,texto,concluida:false};
      if(clienteId) payload.cliente_id=clienteId;
      const {data,error}=await sb.from('tarefas').insert(payload).select().single();
      if(error) throw error;
      if(generation!==session122)return; nova.id=data.id;
      savedInDb=true;
    }catch(err){
      if(generation!==session122)return; if(missingTasks122(err))tarefasUseDb=false;
      console.warn('Tarefa salva localmente (Supabase indisponível):',err.message);
      toast('Sem sincronização: tarefa salva neste dispositivo.','inf');
    }
  }
  if(!savedInDb){
    nova.id='loc_'+Date.now()+'_'+Math.random().toString(36).slice(2,8);
    const all=tarefasLocalGetAll();
    all[ds]=[...(all[ds]||[]),{id:nova.id,texto,clienteId:nova.clienteId,concluida:false,syncId}];
    tarefasLocalSetAll(all);
  }
  if(ds===todayDs()){
    tarefasHoje.push({...nova});
    renderTarefasHoje();
  }
  if(!tarefasPendAll.some(t=>t.id===nova.id)){
    tarefasPendAll.push({...nova});
    tarefasPendAll.sort((a,b)=>a.dataTarefa.localeCompare(b.dataTarefa));
  }
  _updateTpBadge();
  if(document.getElementById('sec-tarefas')?.classList.contains('active')) renderTarefasPendentes();
  try{await sincronizarCalendarioTarefa(ds);}catch(err){console.warn('Atualização do calendário:',err);}
  return nova;
}
async function addTarefaNova(){
  const inp=document.getElementById('tp-new-text');
  const date=document.getElementById('tp-new-date');
  const cliente=document.getElementById('tp-new-client');
  const btn=document.getElementById('tp-new-save');
  const texto=inp?.value.trim()||'';
  if(!texto){inp?.focus();toast('Descreva a tarefa antes de adicionar.','err');return;}
  if(!tarefaDataValida(date?.value)){date?.focus();toast('Selecione uma data válida.','err');return;}
  if(btn) btn.disabled=true;
  try{
    const nova=await criarTarefaAgendada(texto,date.value,cliente?.value||null);
    if(nova){
      inp.value='';
      toast('Tarefa cadastrada para '+new Date(date.value+'T12:00:00').toLocaleDateString('pt-BR')+'.','ok');
      inp.focus();
    }
  }finally{if(btn) btn.disabled=false;}
}

function missingTasks122(e){return ['42P01','PGRST205'].includes(e?.code);}
async function readToday122(){
  const ds=todayDs(),generation=session122;
  if(!tarefasUseDb||!sb)return tarefasLocalGetAll()[ds]||[];
  const {data:{user}}=await authUser();
  const {data,error}=await sb.from('tarefas').select('*').eq('user_id',user.id).eq('data_tarefa',ds).order('criado_em',{ascending:true});
  if(error){
    if(!missingTasks122(error))throw error;
    if(user.id===_appUserId&&session122===generation)tarefasUseDb=false;
    return tarefasLocalGetAll()[ds]||[];
  }
  return data.map(r=>({id:r.id,texto:r.texto,clienteId:r.cliente_id||null,concluida:r.concluida||false})).concat(tarefasLocalGetAll()[ds]||[]);
}
async function loadTarefasHoje(){
  const generation=session122;
  try{const rows=await readToday122();if(generation!==session122)return;tarefasHoje=rows;}
  catch{toast('Não foi possível atualizar as tarefas.','err');return;}
  popularSelectClientes();
  prepararDatasTarefas();
  renderTarefasHoje();
}

function popularSelectClientes(){
  const sel=document.getElementById('tarefa-cliente-select'); if(!sel) return;
  const val=sel.value;
  sel.innerHTML='<option value="">Sem cliente</option>';
  clientes.filter(c=>c.status==='ativo').forEach(c=>{
    const opt=document.createElement('option');
    opt.value=c.id; opt.textContent=c.empresa;
    sel.appendChild(opt);
  });
  sel.value=val;
  popularClientesTarefas();
}

function renderTarefasHoje(){
  window.S150?.dashboard();
  const list=document.getElementById('tarefas-list'); if(!list) return;
  if(!tarefasHoje.length){ list.innerHTML=esHtml('checkbox','Nenhuma tarefa para hoje','Você pode agendar para outra data acima e acompanhar na aba Tarefas.','','','sm'); return; }
  list.innerHTML=tarefasHoje.map(t=>{
    const cli=t.clienteId?clientes.find(c=>c.id===t.clienteId):null;
    const chipHtml=cli?`<div class="tarefa-cli-chip"><i class="ti ti-building"></i>${esc(cli.empresa)}</div>`:'';
    return `<div class="tarefa-row${t.concluida?' done':''}">
      <button class="tarefa-check-btn${t.concluida?' done-btn':''}" onclick="toggleTarefaHoje('${t.id}')" title="${t.concluida?'Reabrir':'Marcar como feita'}">
        ${t.concluida?'<i class="ti ti-check"></i>':''}
      </button>
      <div class="tarefa-body">
        <div class="tarefa-texto">${esc(t.texto)}</div>
        ${chipHtml}
      </div>
      <button class="tarefa-del-btn" onclick="delTarefaHoje('${t.id}')" title="Remover"><i class="ti ti-x"></i></button>
    </div>`;
  }).join('');
}

async function addTarefaHoje(){
  const input=document.getElementById('tarefa-input');
  const sel=document.getElementById('tarefa-cliente-select');
  const date=document.getElementById('tarefa-date-input');
  const texto=(input?.value||'').trim();
  if(!texto){ input?.focus(); toast('Descreva a tarefa antes de adicionar.','err');return; }
  const ds=date?.value||'';
  if(!tarefaDataValida(ds)){date?.focus();toast('Escolha a data da tarefa.','err');return;}
  const nova=await criarTarefaAgendada(texto,ds,sel?.value||null);
  if(!nova) return;
  input.value='';
  if(sel) sel.value='';
  toast(ds===todayDs()?'Tarefa adicionada para hoje.':'Tarefa agendada para '+new Date(ds+'T12:00:00').toLocaleDateString('pt-BR')+'.','ok');
}

async function toggleTarefaHoje(id){
  const t=tarefasHoje.find(x=>x.id===id); if(!t) return;
  const concluida=!t.concluida;
  if(tarefasUseDb&&sb&&!String(id).startsWith('loc_')){
    try{await Cloud160.task(id,concluida)}
    catch(err){ toast('Erro ao atualizar tarefa: '+err.message,'err'); return; }
  } else {
    const ds=todayDs(); const all=tarefasLocalGetAll();
    const item=(all[ds]||[]).find(x=>x.id===id);
    if(item){ item.concluida=concluida; tarefasLocalSetAll(all); }
  }
  t.concluida=concluida;
  renderTarefasHoje();
  // Sincroniza aba Tarefas
  if(concluida) tarefasPendAll=tarefasPendAll.filter(x=>x.id!==id);
  else { const ds2=todayDs(); if(!tarefasPendAll.some(x=>x.id===id)) tarefasPendAll.push({...t,dataTarefa:ds2}); }
  _updateTpBadge();
}

async function delTarefaHoje(id){
  const g=session122,removed=tarefasHoje.find(x=>x.id===id),date=todayDs();
  if(tarefasUseDb&&sb&&!String(id).startsWith('loc_')){
    try{ const {error}=await sb.from('tarefas').delete().eq('id',id); if(error) throw error; }
    catch(err){ toast('Erro ao remover tarefa: '+err.message,'err'); return; }
  } else {
    const ds=todayDs(); const all=tarefasLocalGetAll();
    all[ds]=(all[ds]||[]).filter(x=>x.id!==id); tarefasLocalSetAll(all);
  }
  if(g!==session122)return;
  if(removed)Pro.log('Tarefa excluída · '+removed.texto,{task:{...removed,dataTarefa:date}});
  tarefasHoje=tarefasHoje.filter(x=>x.id!==id);
  tarefasPendAll=tarefasPendAll.filter(x=>x.id!==id);
  _updateTpBadge();
  renderTarefasHoje();
}

/* ════════════════════════════════════
   TAREFAS PENDENTES — ABA GLOBAL
════════════════════════════════════ */
async function loadTarefasPendentes(){
  const listEl=document.getElementById('tp-list');
  const statsEl=document.getElementById('tp-stats-bar');
  if(!listEl) return;
  listEl.innerHTML='<div class="tp-loading"><i class="ti ti-loader-2"></i> Carregando tarefas...</div>';
  if(statsEl) statsEl.style.display='none';

  if(tarefasUseDb&&sb){
    try{
      const {data:{user}}=await authUser();
      const {data,error}=await sb.from('tarefas')
        .select('*').eq('user_id',user.id).eq('concluida',false)
        .order('data_tarefa',{ascending:true}).order('criado_em',{ascending:true});
      if(error) throw error;
      tarefasPendAll=_tpFromLocal().concat((data||[]).map(r=>({
        id:r.id,texto:r.texto,clienteId:r.cliente_id||null,
        concluida:false,dataTarefa:r.data_tarefa
      })));
    }catch(err){
      if(missingTasks122(err)){tarefasUseDb=false;tarefasPendAll=_tpFromLocal();}
    }
  } else {
    tarefasPendAll=_tpFromLocal();
  }
  _updateTpBadge();
  renderTarefasPendentes();
}

function _tpFromLocal(){
  const all=tarefasLocalGetAll();
  const result=[];
  Object.entries(all).forEach(([ds,arr])=>{
    (arr||[]).filter(t=>!t.concluida).forEach(t=>{
      result.push({...t,dataTarefa:ds});
    });
  });
  return result.sort((a,b)=>a.dataTarefa.localeCompare(b.dataTarefa));
}

function _tpDateInfo(ds){
  const today=todayDs();
  const t=now();
  const [y,m,d]=ds.split('-').map(Number);
  const date=new Date(y,m-1,d);
  const dow=DIAS[date.getDay()===0?6:date.getDay()-1];
  const mesNome=MESES[m-1];
  const dateLabel=`${dow}, ${d} de ${mesNome}`;
  if(ds===today) return{label:'Hoje',sub:dateLabel,type:'today',chipText:'HOJE'};
  const ydate=new Date(t); ydate.setDate(t.getDate()-1);
  const yds=dateStr(ydate.getFullYear(),ydate.getMonth()+1,ydate.getDate());
  if(ds===yds) return{label:'Ontem',sub:dateLabel,type:'late',chipText:'ONTEM'};
  const tmdate=new Date(t); tmdate.setDate(t.getDate()+1);
  const tmds=dateStr(tmdate.getFullYear(),tmdate.getMonth()+1,tmdate.getDate());
  if(ds===tmds) return{label:'Amanhã',sub:dateLabel,type:'future',chipText:'AMANHÃ'};
  if(ds<today) return{label:dateLabel,sub:'',type:'late',chipText:'ATRASADO'};
  return{label:dateLabel,sub:'',type:'future',chipText:''};
}

function _updateTpBadge(){
  const badge=document.getElementById('badge-tarefas');
  if(!badge) return;
  const n=tarefasPendAll.length;
  badge.textContent=n;
  badge.style.display=n>0?'inline-flex':'none';
}

function renderTarefasPendentes(){
  const listEl=document.getElementById('tp-list');
  const statsEl=document.getElementById('tp-stats-bar');
  if(!listEl) return;

  if(!tarefasPendAll.length){
    if(statsEl) statsEl.style.display='none';
    listEl.innerHTML=`<div class="tp-empty">
      <i class="ti ti-circle-check tp-empty-icon"></i>
      <div class="tp-empty-ttl">Tudo em dia!</div>
      <div class="tp-empty-sub">Nenhuma tarefa pendente por aqui.</div>
    </div>`;
    return;
  }

  // Agrupa por data
  const groups={};
  tarefasPendAll.forEach(t=>{
    if(!groups[t.dataTarefa]) groups[t.dataTarefa]=[];
    groups[t.dataTarefa].push(t);
  });

  // Stats bar
  const today=todayDs();
  const late=tarefasPendAll.filter(t=>t.dataTarefa<today).length;
  const todayCnt=tarefasPendAll.filter(t=>t.dataTarefa===today).length;
  const future=tarefasPendAll.filter(t=>t.dataTarefa>today).length;
  if(statsEl){
    statsEl.style.display='flex';
    statsEl.innerHTML=`
      <div class="tp-stat late"><strong>${late}</strong><span class="tp-stat-lbl">Atrasada${late!==1?'s':''}</span></div>
      <div class="tp-stat today"><strong>${todayCnt}</strong><span class="tp-stat-lbl">Para hoje</span></div>
      <div class="tp-stat future"><strong>${future}</strong><span class="tp-stat-lbl">Próxima${future!==1?'s':''}</span></div>
      <div class="tp-stat" style="margin-left:auto"><strong>${tarefasPendAll.length}</strong><span class="tp-stat-lbl">Total pendente${tarefasPendAll.length!==1?'s':''}</span></div>`;
  }

  // Renderiza grupos
  let html='';
  Object.entries(groups).forEach(([ds,tasks])=>{
    const info=_tpDateInfo(ds);
    const chipHtml=info.chipText?`<span class="tp-date-chip ${info.type}">${info.chipText}</span>`:'';
    const subHtml=info.sub?`<span class="tp-date-sub">${info.sub}</span>`:'';
    html+=`<div class="tp-group" data-group="${ds}">
      <div class="tp-group-hdr">
        <span class="tp-date-label">${esc(info.label)}</span>
        ${subHtml}
        ${chipHtml}
        <span class="tp-count">${tasks.length} tarefa${tasks.length!==1?'s':''}</span>
      </div>`;
    tasks.forEach(t=>{
      const cli=t.clienteId?clientes.find(c=>c.id===t.clienteId):null;
      const chipCli=cli?`<div class="tp-cli-chip"><i class="ti ti-building"></i>${esc(cli.empresa)}</div>`:'';
      html+=`<div draggable="true" class="tp-row tp-${info.type}" id="tp-row-${t.id}">
        <button class="tp-check-btn" onclick="toggleTarefaPend('${t.id}')" title="Marcar como feita">
          <i class="ti ti-check"></i>
        </button>
        <div class="tp-body">
          <div class="tp-texto">${esc(t.texto)}</div>
          ${chipCli}
        </div>
        <button class="tp-del-btn" type="button" onclick="delTarefaPend('${t.id}')" title="Excluir tarefa" aria-label="Excluir tarefa"><i class="ti ti-trash"></i><span>Excluir</span></button>
      </div>`;
    });
    html+='</div>';
  });
  listEl.innerHTML=html;
}

async function toggleTarefaPend(id){
  const t=tarefasPendAll.find(x=>x.id===id); if(!t) return;
  // Atualiza no Supabase
  if(tarefasUseDb&&sb&&!String(id).startsWith('loc_')){
    try{await Cloud160.task(id,true)}
    catch(err){ toast('Erro ao atualizar: '+err.message,'err'); return; }
  } else {
    const all=tarefasLocalGetAll();
    const item=(all[t.dataTarefa]||[]).find(x=>x.id===id);
    if(item){ item.concluida=true; tarefasLocalSetAll(all); }
  }
  // Recarrega os indicadores do calendário na data modificada.
  sincronizarCalendarioTarefa(t.dataTarefa).catch(console.warn);
  // Sincroniza com tarefasHoje se for hoje
  if(t.dataTarefa===todayDs()){
    const th=tarefasHoje.find(x=>x.id===id);
    if(th){ th.concluida=true; renderTarefasHoje(); }
  }
  // Animação de saída
  const row=document.getElementById('tp-row-'+id);
  if(row){
    row.classList.add('vanishing');
    setTimeout(()=>{
      tarefasPendAll=tarefasPendAll.filter(x=>x.id!==id);
      _updateTpBadge();
      // Remove do grupo; se ficou vazio, remove o grupo
      const groupEl=row.closest('.tp-group');
      row.remove();
      if(groupEl&&!groupEl.querySelector('.tp-row')){
        groupEl.remove();
        // Se ficou sem grupos, mostra estado vazio
        const listEl=document.getElementById('tp-list');
        if(listEl&&!listEl.querySelector('.tp-group')) renderTarefasPendentes();
      }
      // Atualiza stats bar
      renderTarefasPendentesStats();
    },360);
  } else {
    tarefasPendAll=tarefasPendAll.filter(x=>x.id!==id);
    _updateTpBadge();
    renderTarefasPendentes();
  }
}

function renderTarefasPendentesStats(){
  const statsEl=document.getElementById('tp-stats-bar');
  if(!statsEl||!tarefasPendAll.length){ if(statsEl) statsEl.style.display='none'; return; }
  const today=todayDs();
  const late=tarefasPendAll.filter(t=>t.dataTarefa<today).length;
  const todayCnt=tarefasPendAll.filter(t=>t.dataTarefa===today).length;
  const future=tarefasPendAll.filter(t=>t.dataTarefa>today).length;
  statsEl.style.display='flex';
  statsEl.innerHTML=`
    <div class="tp-stat late"><strong>${late}</strong><span class="tp-stat-lbl">Atrasada${late!==1?'s':''}</span></div>
    <div class="tp-stat today"><strong>${todayCnt}</strong><span class="tp-stat-lbl">Para hoje</span></div>
    <div class="tp-stat future"><strong>${future}</strong><span class="tp-stat-lbl">Próxima${future!==1?'s':''}</span></div>
    <div class="tp-stat" style="margin-left:auto"><strong>${tarefasPendAll.length}</strong><span class="tp-stat-lbl">Total pendente${tarefasPendAll.length!==1?'s':''}</span></div>`;
}

async function delTarefaPend(id){
  const generation=session122;
  const t=tarefasPendAll.find(x=>x.id===id); if(!t) return;
  if(tarefasUseDb&&sb&&!String(id).startsWith('loc_')){
    try{ const {error}=await sb.from('tarefas').delete().eq('id',id); if(error) throw error; }
    catch(err){ toast('Erro ao excluir: '+err.message,'err'); return; }
  } else {
    const all=tarefasLocalGetAll();
    all[t.dataTarefa]=(all[t.dataTarefa]||[]).filter(x=>x.id!==id);
    tarefasLocalSetAll(all);
  }
  if(generation!==session122)return;Pro.log('Tarefa excluída · '+t.texto,{task:t});
  sincronizarCalendarioTarefa(t.dataTarefa).catch(console.warn);
  if(t.dataTarefa===todayDs()){
    tarefasHoje=tarefasHoje.filter(x=>x.id!==id);
    renderTarefasHoje();
  }
  const row=document.getElementById('tp-row-'+id);
  if(row){
    row.classList.add('vanishing');
    setTimeout(()=>{
      tarefasPendAll=tarefasPendAll.filter(x=>x.id!==id);
      _updateTpBadge();
      const groupEl=row.closest('.tp-group');
      row.remove();
      if(groupEl&&!groupEl.querySelector('.tp-row')){
        groupEl.remove();
        const listEl=document.getElementById('tp-list');
        if(listEl&&!listEl.querySelector('.tp-group')) renderTarefasPendentes();
      }
      renderTarefasPendentesStats();
    },360);
  } else {
    tarefasPendAll=tarefasPendAll.filter(x=>x.id!==id);
    _updateTpBadge();
    renderTarefasPendentes();
  }
  toast('Tarefa removida.','inf');
}

/* ════════════════════════════════════
   TAREFAS DO DIA — MODAL DO CALENDÁRIO
════════════════════════════════════ */
async function loadTarefasDia(ds){
  if(tarefasUseDb&&sb){
    try{
      const {data:{user}}=await authUser();
      const {data,error}=await sb.from('tarefas').select('*').eq('user_id',user.id).eq('data_tarefa',ds).order('criado_em',{ascending:true});
      if(error) throw error;
      tarefasDia=(data||[]).map(r=>({id:r.id,texto:r.texto,clienteId:r.cliente_id||null,concluida:r.concluida||false}));
    }catch(err){
      if(!missingTasks122(err)){toast("Falha ao consultar o dia.","err");return;}
      tarefasUseDb=false;
      const all=tarefasLocalGetAll(); tarefasDia=(all[ds]||[]);
    }
  } else { const all=tarefasLocalGetAll(); tarefasDia=(all[ds]||[]); }
  popularSelectClientesDia();
  renderTarefasDia();
}

function popularSelectClientesDia(){
  const sel=document.getElementById('daymod-tarefa-select'); if(!sel) return;
  const val=sel.value;
  sel.innerHTML='<option value="">Sem cliente</option>';
  clientes.filter(c=>c.status==='ativo').forEach(c=>{
    const opt=document.createElement('option');
    opt.value=c.id; opt.textContent=c.empresa; sel.appendChild(opt);
  });
  sel.value=val;
}

function renderTarefasDia(){
  const list=document.getElementById('daymod-tarefas-list'); if(!list) return;
  if(!tarefasDia.length){ list.innerHTML=esHtml('checkbox','Nenhuma tarefa para este dia','','','','sm'); return; }
  list.innerHTML=tarefasDia.map(t=>{
    const cli=t.clienteId?clientes.find(c=>c.id===t.clienteId):null;
    const chipHtml=cli?`<div class="tarefa-cli-chip"><i class="ti ti-building"></i>${esc(cli.empresa)}</div>`:'';
    return `<div class="tarefa-row${t.concluida?' done':''}">
      <button class="tarefa-check-btn${t.concluida?' done-btn':''}" onclick="toggleTarefaDia('${t.id}')" title="${t.concluida?'Reabrir':'Marcar como feita'}">
        ${t.concluida?'<i class="ti ti-check"></i>':''}
      </button>
      <div class="tarefa-body">
        <div class="tarefa-texto">${esc(t.texto)}</div>
        ${chipHtml}
      </div>
      <button class="tarefa-del-btn" onclick="delTarefaDia('${t.id}')" title="Remover"><i class="ti ti-x"></i></button>
    </div>`;
  }).join('');
}

async function addTarefaDia(){
  const input=document.getElementById('daymod-tarefa-input');
  const sel=document.getElementById('daymod-tarefa-select');
  const texto=(input?.value||'').trim();
  if(!texto||!dayModalDate) return;
  const ds=dayModalDate;
  const clienteId=sel?.value||null;
  const generation=session122,syncId=crypto.randomUUID();let nova={texto,clienteId,concluida:false,syncId};
  if(tarefasUseDb&&sb){
    try{
      const {data:{user}}=await authUser();
      if(generation!==session122)return;const payload={id:syncId,user_id:user.id,data_tarefa:ds,texto,concluida:false};
      if(clienteId) payload.cliente_id=clienteId;
      const {data,error}=await sb.from('tarefas').insert(payload).select().single();
      if(error) throw error;
      if(generation!==session122)return; nova.id=data.id;
    }catch(err){
      if(generation!==session122)return; if(missingTasks122(err))tarefasUseDb=false;
      nova.id='loc_'+Date.now();
      const all=tarefasLocalGetAll(); all[ds]=[...(all[ds]||[]),nova]; tarefasLocalSetAll(all);
    }
  } else {
    nova.id='loc_'+Date.now();
    const all=tarefasLocalGetAll(); all[ds]=[...(all[ds]||[]),nova]; tarefasLocalSetAll(all);
  }
  tarefasDia.push(nova);
  // Atualizar cache do mês e sincronizar Hoje se for o dia de hoje
  atualizarCacheDia(ds,tarefasDia);
  if(ds===todayDs()){ tarefasHoje=[...tarefasDia]; renderTarefasHoje(); }
  // Sincroniza aba Tarefas (nova tarefa pendente adicionada pelo calendário)
  if(!tarefasPendAll.some(x=>x.id===nova.id))
    tarefasPendAll.push({...nova,dataTarefa:ds});
  tarefasPendAll.sort((a,b)=>a.dataTarefa.localeCompare(b.dataTarefa));
  _updateTpBadge();
  if(input) input.value='';
  if(sel) sel.value='';
  renderTarefasDia();
  renderCalMensal();
}

async function toggleTarefaDia(id){
  const t=tarefasDia.find(x=>x.id===id); if(!t) return;
  const concluida=!t.concluida;
  if(tarefasUseDb&&sb&&!String(id).startsWith('loc_')){
    try{await Cloud160.task(id,concluida)}
    catch(err){ toast('Erro ao atualizar tarefa: '+err.message,'err'); return; }
  } else {
    const ds=dayModalDate; const all=tarefasLocalGetAll();
    const item=(all[ds]||[]).find(x=>x.id===id);
    if(item){ item.concluida=concluida; tarefasLocalSetAll(all); }
  }
  t.concluida=concluida;
  atualizarCacheDia(dayModalDate,tarefasDia);
  if(dayModalDate===todayDs()){ const th=tarefasHoje.find(x=>x.id===id); if(th){ th.concluida=concluida; renderTarefasHoje(); } }
  // Sincroniza aba Tarefas
  if(concluida){
    tarefasPendAll=tarefasPendAll.filter(x=>x.id!==id);
  } else {
    if(!tarefasPendAll.some(x=>x.id===id))
      tarefasPendAll.push({...t,dataTarefa:dayModalDate});
    tarefasPendAll.sort((a,b)=>a.dataTarefa.localeCompare(b.dataTarefa));
  }
  _updateTpBadge();
  renderTarefasDia();
  renderCalMensal();
}

async function delTarefaDia(id){
  const g=session122,removed=tarefasDia.find(x=>x.id===id),date=dayModalDate;
  if(tarefasUseDb&&sb&&!String(id).startsWith('loc_')){
    try{ const {error}=await sb.from('tarefas').delete().eq('id',id); if(error) throw error; }
    catch(err){ toast('Erro ao remover tarefa: '+err.message,'err'); return; }
  } else {
    const ds=dayModalDate; const all=tarefasLocalGetAll();
    all[ds]=(all[ds]||[]).filter(x=>x.id!==id); tarefasLocalSetAll(all);
  }
  if(g!==session122)return;
  if(removed)Pro.log('Tarefa excluída · '+removed.texto,{task:{...removed,dataTarefa:date}});
  tarefasDia=tarefasDia.filter(x=>x.id!==id);
  atualizarCacheDia(dayModalDate,tarefasDia);
  if(dayModalDate===todayDs()){ tarefasHoje=tarefasHoje.filter(x=>x.id!==id); renderTarefasHoje(); }
  // Sincroniza aba Tarefas
  tarefasPendAll=tarefasPendAll.filter(x=>x.id!==id);
  _updateTpBadge();
  renderTarefasDia();
  renderCalMensal();
}

/* ════════════════════════════════════
   CACHE DO MÊS — indicadores no calendário
════════════════════════════════════ */
function atualizarCacheDia(ds,arr){
  if(!tarefasMesCache.data) tarefasMesCache={year:-1,month:-1,data:{}};
  tarefasMesCache.data[ds]=[...arr];
}

async function loadTarefasMes(year,month){
  const from=dateStr(year,month+1,1);
  const to=dateStr(year,month+1,new Date(year,month+1,0).getDate());
  const newCache={year,month,data:{}};
  if(tarefasUseDb&&sb){
    try{
      const {data:{user}}=await authUser();
      const {data,error}=await sb.from('tarefas').select('*').eq('user_id',user.id).gte('data_tarefa',from).lte('data_tarefa',to);
      if(error) throw error;
      (data||[]).forEach(r=>{
        if(!newCache.data[r.data_tarefa]) newCache.data[r.data_tarefa]=[];
        newCache.data[r.data_tarefa].push({id:r.id,texto:r.texto,clienteId:r.cliente_id||null,concluida:r.concluida||false});
      });
    }catch(err){
      if(!missingTasks122(err))return;
      tarefasUseDb=false;
    }
  }
  if(!tarefasUseDb){
    const all=tarefasLocalGetAll();
    Object.entries(all).forEach(([ds,items])=>{
      if(ds>=from&&ds<=to){ newCache.data[ds]=(items||[]).map(i=>({...i})); }
    });
  }
  tarefasMesCache=newCache;
  renderCalMensal();
}

