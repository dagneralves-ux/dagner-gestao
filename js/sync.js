let _appUserId=null;
function _cacheKey(){ return 'ds_cache_v56_'+_appUserId; }
let cacheTimer122, cacheIssue122=false, session122=0, flight122, retry122, attempt122=0;
let last122=0, failed122=[], saving122='', active122=false;
const labels122=['Clientes','Entregas','Pagamentos','Tarefas de hoje'];
function saveCache(){
  clearTimeout(cacheTimer122);cacheTimer122=null;
  if(!_appUserId)return;
  try{
    local140.setItem(_cacheKey(),JSON.stringify({clientes,entregas,pagamentos,t:Date.now(),verified:last122}));
    cacheIssue122=false;
  }catch{cacheIssue122=true;}
  paint122();
}
function queueCache122(){
  clearTimeout(cacheTimer122);
  cacheTimer122=setTimeout(saveCache,220);
}
function loadCache(){
  try{
    const r=JSON.parse(local140.getItem(_cacheKey())||'null');
    if(!Array.isArray(r?.clientes))return false;
    clientes=r.clientes;
    entregas=Array.isArray(r.entregas)?r.entregas:[];
    pagamentos=Array.isArray(r.pagamentos)?r.pagamentos:[];
    last122=Number(r.verified)||0;
    return true;
  }catch{return false;}
}
function reset122(){
  window.dispatchEvent(new Event('ds-session-end'));
  session122++;
  clearTimeout(retry122);clearTimeout(cacheTimer122);
  flight122=null;active122=false;last122=attempt122=0;failed122=[];saving122='';cacheIssue122=false;
  window.ds120PaymentError=false;
  document.getElementById('sync122')?.close();
  document.getElementById('sheet121')?.close();
}
function paint122(){
  const dot=document.getElementById('sync-dot');
  if(!dot)return;
  const offline=!navigator.onLine;
  const warning=offline||saving122==='error'||failed122.length||cacheIssue122;
  const state=offline?'Sem conexão':saving122==='saving'?'Salvando…':active122?'Atualizando…':saving122==='error'?'Falha ao salvar':failed122.length?'Revisar dados':cacheIssue122?'Sem cache':last122?'Atualizado':'Aguardando';
  dot.classList.toggle('error',!!warning);
  dot.classList.toggle('saving',!warning&&(active122||saving122==='saving'));
  dot.querySelector('.sync-lbl').textContent=state;
  dot.setAttribute('aria-label',state+' · Abrir sincronização');
  dot.dataset.tip=state+' · Ver detalhes';
  const box=document.getElementById('sync122');
  if(!box)return;
  box.querySelector('time').textContent=last122?new Date(last122).toLocaleString('pt-BR'):'Ainda sem atualização completa';
  box.querySelector('p').textContent=offline?'Sem internet. Alterações compatíveis ficam na fila. Aguarde a conexão para registrar pagamentos.':saving122==='error'?'Falha ao salvar. Confira a alteração e tente salvá-la novamente.':active122?'Consultando os dados…':failed122.length?'Alguns dados podem estar desatualizados. Mantivemos os registros disponíveis.':last122?'Consultas concluídas.':'Aguardando a primeira consulta.';
  box.querySelector('small').textContent=cacheIssue122?'Sem espaço para atualizar a cópia local.':'';
  box.querySelector('ul').innerHTML=labels122.map((name,i)=>{
    const bad=failed122.includes(i), local=i===3&&!tarefasUseDb;
    const status=local?'Só neste aparelho':active122?'Consultando':bad?'Revisar':offline?'Offline':last122||failed122.length?'Atualizado':'Aguardando';
    return '<li>'+name+'<b class="'+(bad||local?'warn':'')+'">'+status+'</b></li>';
  }).join('');
  window.Cloud160?.report();
  box.querySelector('#retry122').disabled=active122||offline||!_appUserId||saving122==='saving';
}
function refreshData(silent){
  if(!_appUserId)return Promise.resolve(false);
  if(flight122)return flight122;
  clearTimeout(retry122);
  const generation=session122,uid=_appUserId;
  active122=true;paint122();
  flight122=(async()=>{
    const sources=[()=>clientes,()=>entregas,()=>pagamentos,()=>tarefasHoje];
    const before=sources.map(read=>JSON.stringify(read()));
    const jobs=[readClientes,readEntregas,readPagamentos,readToday122];
    const results=await Promise.allSettled(jobs.map(async read=>{
      if(!navigator.onLine)throw Error('Offline');
      let timer;
      try{return await Promise.race([read(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Tempo esgotado')),15000);})]);}
      finally{clearTimeout(timer);}
    }));
    if(session122!==generation||uid!==_appUserId)return false;
    failed122=[];
    const apply=[v=>clientes=v,v=>{entregas=v;syncDoneFromEntregas();},v=>pagamentos=v,v=>tarefasHoje=v];
    results.forEach((r,i)=>{
      if(r.status==='rejected'||before[i]!==JSON.stringify(sources[i]()))failed122.push(i);
      else apply[i](r.value);
    });
    window.ds120PaymentError=failed122.includes(2);
    if(!failed122.length){last122=Date.now();attempt122=0;}
    else{
      if(!silent)toast('Confira os dados em Sincronização.','err');
      if(navigator.onLine&&attempt122<3)retry122=setTimeout(()=>{if(!document.hidden)refreshData(true);},[5000,15000,45000][attempt122++]);
    }
    render();
    window.ds120?.refresh();
    if(!failed122.length)window.dispatchEvent(new Event('ds-refreshed'));
    return !failed122.length;
  })().finally(()=>{if(session122===generation){flight122=null;active122=false;paint122();}});
  return flight122;
}
window.addEventListener('offline',paint122);
window.addEventListener('online',()=>{attempt122=0;paint122();if(_appUserId)refreshData(true);});
window.addEventListener('pagehide',saveCache);
document.getElementById('sync-dot').onclick=()=>{paint122();document.getElementById('sync122').showModal();};
document.getElementById('retry122').onclick=()=>{attempt122=0;refreshData(true);};
document.getElementById('sync122').onkeydown=e=>e.stopPropagation();

async function enterApp(user){
  window.dsGreetingName=String(user?.user_metadata?.first_name||user?.user_metadata?.full_name?.trim().split(/\s+/)[0]||'Dagner').slice(0,32);
  reset122();
  clientes=[];entregas=[];pagamentos=[];tarefasHoje=[];tarefasPendAll=[];tarefasMesCache={year:null,month:null,data:{}};tarefasUseDb=true;
  const generation=session122;
  _appUserId=user.id;_szCache={key:null,val:null};szLoadCustom();
  window.dispatchEvent(new Event('ds-session122'));
  try{ var ru=user.user_metadata&&user.user_metadata.relat_url; if(ru&&!relatUrl()) local140.setItem('ds_relat_url',ru); }catch(e){}
  document.getElementById('auth-screen').style.display='none';
  const pill=document.getElementById('user-pill'); const lbl=document.getElementById('user-email-lbl');
  if(pill) pill.style.display='inline-flex'; if(lbl) lbl.textContent=user.email;
  setDoneUser(user.id); loadDone();
  loadBrandLogo();
  const cached=loadCache();
  if(!cached) showLoading('Carregando...');
  const t=now(); calYear=t.getFullYear(); calMonth=t.getMonth();
  if(cached){ render(); switchTab('hoje'); hideLoading(); }
  await refreshData(cached);
  if(generation!==session122)return;
  if(!cached){ switchTab('hoje'); hideLoading(); }
  loadTarefasPendentes().catch(()=>{});
  renderSazonaisNoCalendario();
  loadTarefasMes(calYear,calMonth);
  requestNotifPermission();
  showTodayNotif();
  
}
let _hiddenAt=0;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){ _hiddenAt=Date.now(); if(_appUserId&&cacheTimer122)saveCache(); return; }
  // ao voltar para a aba: atualiza em segundo plano, sem tela de carregamento
  if(_appUserId && (failed122.length||Date.now()-_hiddenAt>60000)) refreshData(true);
});

/* ════════════════════════════════════
   SUPABASE CRUD (com paginação automática > 1.000 registros)
════════════════════════════════════ */
async function fetchAllSupabase(buildQuery, pageSize=1000){
  const all=[];
  for(let page=0; ; page++){
    if(page>=1000)throw Error('Consulta muito grande. Atualização interrompida para evitar dados incompletos.');
    const from=page*pageSize;
    const {data,error}=await buildQuery().range(from, from+pageSize-1);
    if(error) throw error;
    if(!Array.isArray(data))throw Error('Resposta inválida');
    if(!data.length) break;
    all.push(...data);
    if(data.length<pageSize) break;
  }
  return all;
}
async function fetchClientes(){clientes=await readClientes();}
async function fetchEntregas(){entregas=await readEntregas();syncDoneFromEntregas();}
async function fetchPagamentos(){pagamentos=await readPagamentos();window.ds120PaymentError=false;}
async function readClientes(){
  const data=await fetchAllSupabase(()=>sb.from('clientes').select('*').order('empresa',{ascending:true}).order('id',{ascending:true}));
  return (data||[]).map(r=>({
    id:r.id, empresa:r.empresa, responsavel:r.responsavel,
    telefone:r.telefone||'', qtdMidias:r.qtd_midias||0,
    dias:r.dias||[], observacoes:r.observacoes||'',
    logoUrl:r.logo_url||'', status:r.status||'ativo',
    instagram:r.instagram||'', valorMensal:r.valor_mensal||0,
    diaCobranca:r.dia_cobranca||0, criadoEm:r.criado_em||'', ...v59X(r)
  }));
}
async function readEntregas(){
    const data=await fetchAllSupabase(()=>
      sb.from('entregas').select('*')
        .gte('data_entrega', APP_START_DATE)
        .order('data_entrega',{ascending:false})
        .order('id',{ascending:false})
    );
    const seen=new Set();
    const rows=[];
    for(const r of data){
      if(!r||isBlockedDs(r.data_entrega)) continue;
      const k=`${r.cliente_id}_${r.data_entrega}`;
      if(seen.has(k)) continue;
      seen.add(k);
      rows.push({id:r.id,clienteId:r.cliente_id,dataEntrega:r.data_entrega});
    }
    return rows;
}
async function readPagamentos(){
    const data=await fetchAllSupabase(()=>
      sb.from('pagamentos').select('*')
        .order('data_pagamento',{ascending:false})
        .order('id',{ascending:false})
    );
    return (data||[]).map(r=>({
      id:r.id, clienteId:r.cliente_id, mesReferencia:r.mes_referencia,
      valorPago:r.valor_pago||0, dataPagamento:r.data_pagamento,
      formaPagamento:r.forma_pagamento||'pix', observacao:r.observacao||''
    }));
}
