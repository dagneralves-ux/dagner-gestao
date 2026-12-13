/* Atualização entre aparelhos. A assinatura só pede novas leituras autenticadas. */
(()=>{
 if(/aprovar=/.test(location.hash))return;
 let channel,client,timer,polling,owner,live=false;
 const pending=new Set();
 const tables=['clientes','entregas','pagamentos','tarefas','despesas','demandas','briefings','aprovacoes'];
 const status=()=>{const el=document.getElementById('live130');if(el)el.textContent=!navigator.onLine?'Sem conexão':live?'Canal conectado · conferência a cada 2 min':'Conferência a cada 60 s com o app aberto';};
 function stop(){
   clearTimeout(timer);clearInterval(polling);
   pending.clear();owner=null;live=false;
   if(channel&&client)client.removeChannel(channel);
   channel=null;client=null;status();
 }
 function request(table){
   if(!owner||owner!==_appUserId)return;
   pending.add(table);clearTimeout(timer);timer=setTimeout(run,650);
 }
 async function run(){
   if(!owner||owner!==_appUserId||!pending.size||document.hidden||!navigator.onLine)return;
   if(active122||saving122==='saving'||document.querySelector('dialog[open],.modal-bg.open,.pc-confirm-bg.open,.daymod-bg.open,.v100-modal:not([hidden]),.kb-card.drag')||document.activeElement?.matches('input,textarea,select,[contenteditable=true]')){
     clearTimeout(timer);timer=setTimeout(run,2500);return;
   }
   const g=session122,work=new Set(pending);pending.clear();
   const has=(...keys)=>work.has('*')||keys.some(k=>work.has(k));
   try{
     if(has('clientes','entregas','pagamentos','tarefas'))await refreshData(true);
     if(g!==session122)return;
     const jobs=[];
     if(has('tarefas'))jobs.push(loadTarefasPendentes(),loadTarefasMes(calYear,calMonth));
     if(has('despesas')&&document.getElementById('sec-cobranca').classList.contains('active'))jobs.push(refreshExpenses130());
     if(has('demandas','aprovacoes','briefings'))jobs.push(window.dsRefreshBoard?.());
     await Promise.allSettled(jobs);
   }catch(e){console.warn('Atualização adiada',e.message);}
 }
 function start(){
   stop();client=sb;owner=_appUserId;const g=session122;
   if(!client||!owner)return;
   const tick=()=>{clearInterval(polling);polling=setInterval(()=>request('*'),live?120000:60000);status();};
   tick();
   if(typeof client.channel!=='function')return;
   try{
     channel=client.channel('gestao-'+owner+'-'+g);
     for(const table of tables)channel.on('postgres_changes',{event:'*',schema:'public',table,filter:'user_id=eq.'+owner},()=>{if(session122===g)request(table);});
     channel.subscribe(s=>{if(g===session122){live=s==='SUBSCRIBED';tick();}});
   }catch{live=false;tick();}
 }
 window.addEventListener('ds-session122',start);
 window.addEventListener('ds-session-end',stop);
 window.addEventListener('offline',status);
 window.addEventListener('online',()=>{status();request('despesas');});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)request('*');});
})();
