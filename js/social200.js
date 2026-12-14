window.Social200=(()=>{
let active;
function reset(){active?.dispose();active=null}
window.addEventListener('ds-session-end',reset);
window.addEventListener('ds-session122',reset);
window.addEventListener('ds-refreshed',()=>active?.refresh());
function mount(){
 const owner=_appUserId||'demo',backend=sb,session=session122,email='';
 if(active?.owner===owner)return active;
 reset();
 const host=window.document.getElementById('social200');
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 const controller=new AbortController(),signal=controller.signal;
 const alive=()=>!signal.aborted&&session===session122&&owner===(_appUserId||'demo');
 let poll,RPSync,repairing=false;
const failedUploads=new Set(),pendingImages=new Set(), unloaded=new Set();
function findPost(id){for(const c of state.clients){const post=c.posts.find(x=>x.id===id);if(post)return post}}
async function validImage(url){
 if(!url||!/^data:image\/(jpeg|png|webp);base64,/i.test(url))return false;
 const image=new Image();image.src=url;try{await image.decode();return image.naturalWidth>0}catch{return false}
}
async function fetchPhoto(path){
 const cancel=new AbortController(),timer=setTimeout(()=>cancel.abort(),22000);
 try{
  const {data,error}=await backend.storage.from('relatpost').download(path,{signal:cancel.signal});
  if(error||!data?.size)throw Error('Arquivo indisponível');
  const url=await bytesToDataURL(new Uint8Array(await data.arrayBuffer()));
  if(!await validImage(url))throw Error('Imagem inválida');
  return url;
 }finally{clearTimeout(timer)}
}

 root.innerHTML='<link rel="stylesheet" href="libs/tabler/tabler-icons.min.css"><link rel="stylesheet" href="css/social200.css?v=210"><link rel="stylesheet" href="css/v210.css?v=210">'+"<div class=\"social-body\"><div class=\"s-top\"><div class=\"s-title\"><i class=\"ti ti-brand-instagram\"></i><h2>Social media</h2></div>\n<nav class=\"s-nav\"><button type=\"button\" data-page-link=\"painel\"><i class=\"ti ti-layout-dashboard\"></i>Resumo</button><button type=\"button\" data-page-link=\"clientes\"><i class=\"ti ti-photo\"></i>Publicações</button><button type=\"button\" data-page-link=\"calendario\"><i class=\"ti ti-calendar-month\"></i>Calendário</button><button type=\"button\" data-page-link=\"lembretes\"><i class=\"ti ti-bell\"></i>Lembretes</button></nav></div><div class=\"hact\" id=\"globalActions\">\n      <button class=\"pill\" id=\"syncBtn\" data-s=\"login\" onclick=\"const {RPSync}=this.getRootNode().host.actions;RPSync.open()\">Sincronizar</button>\n      <button type=\"button\" id=\"headerNewClient\" onclick=\"const {openNewClient}=this.getRootNode().host.actions;openNewClient()\"><i class=\"ti ti-user-plus du-icon\" aria-hidden=\"true\"></i><span>Novo cliente</span></button>\n      <div class=\"dwrap\" id=\"dadosWrap\">\n        <button class=\"sec icon\" id=\"dadosBtn\" onclick=\"const {toggleMenu}=this.getRootNode().host.actions;toggleMenu()\" aria-haspopup=\"true\" aria-expanded=\"false\" aria-label=\"Dados e backup\" title=\"Dados e backup\"><i class=\"ti ti-dots du-icon\" aria-hidden=\"true\"></i></button>\n        <div class=\"menu hidden\" id=\"dadosMenu\" role=\"menu\">\n          <div class=\"mhead\" id=\"bkInfo\"></div><button class=\"mi\" onclick=\"const a=this.getRootNode().host.actions;a.toggleMenu(false);a.createSocialOnly()\">Cliente exclusivo de Social</button>\n          <button class=\"mi\" role=\"menuitem\" onclick=\"const {exportBackup,toggleMenu}=this.getRootNode().host.actions;toggleMenu(false);exportBackup()\">Exportar backup</button>\n          <button class=\"mi\" role=\"menuitem\" onclick=\"const {$,toggleMenu}=this.getRootNode().host.actions;toggleMenu(false);$('importFile').click()\">Importar backup</button>\n          <button class=\"mi\" role=\"menuitem\" onclick=\"const {dsPull,toggleMenu}=this.getRootNode().host.actions;toggleMenu(false);dsPull(true)\">Atualizar clientes do Gestão</button>\n\n\n          <button class=\"mi\" role=\"menuitem\" onclick=\"const {$,toggleMenu}=this.getRootNode().host.actions;toggleMenu(false);$('dsFile').click()\">Importar de clientes (JSON)</button>\n          <button class=\"mi\" role=\"menuitem\" id=\"autoBtn\" onclick=\"const {autoBtnClick,toggleMenu}=this.getRootNode().host.actions;toggleMenu(false);autoBtnClick()\">Pasta de backup automático</button>\n          <button class=\"mi hidden\" role=\"menuitem\" id=\"restoreBtn\" onclick=\"const {restoreFromFolder,toggleMenu}=this.getRootNode().host.actions;toggleMenu(false);restoreFromFolder()\">Restaurar da pasta</button>\n        </div>\n      </div>\n      <input type=\"file\" id=\"importFile\" accept=\".zip,.json,application/zip,application/json\" class=\"hidden\" onchange=\"const {importBackupFile}=this.getRootNode().host.actions;importBackupFile(event)\">\n      <input type=\"file\" id=\"dsFile\" accept=\".json,application/json\" class=\"hidden\" onchange=\"const {importDS}=this.getRootNode().host.actions;importDS(event)\">\n    </div>\n  <div class=\"rp-pages\">\n    <section class=\"rp-page active\" id=\"page-painel\" data-page=\"painel\" aria-label=\"Painel\">\n      <div class=\"page-head\"><div><h2>Visão geral</h2><span>Acompanhe as publicações e os próximos compromissos.</span></div><div class=\"page-head-tools\"><button onclick=\"const {openAdd}=this.getRootNode().host.actions;openAdd()\"><i class=\"ti ti-plus\"></i> Nova publicação</button></div></div>\n      <div class=\"rp-dashboard-stats\" id=\"dashboardStats\"></div>\n      <section class=\"panel dash-next\"><div class=\"sec-h\"><h3>Próximas publicações</h3><button type=\"button\" class=\"text-action\" onclick=\"const {setPage}=this.getRootNode().host.actions;setPage('calendario')\">Ver calendário <i class=\"ti ti-arrow-right du-icon\" aria-hidden=\"true\"></i></button></div><div id=\"dashboardUpcoming\"></div></section>\n      <div class=\"dash-lower\"><section class=\"panel\"><div class=\"sec-h\"><h3>Resumo do mês</h3><button type=\"button\" class=\"text-action\" onclick=\"const {setPage}=this.getRootNode().host.actions;setPage('calendario')\">Abrir calendário</button></div><div id=\"dashboardMonth\"></div></section><section class=\"panel\"><div class=\"sec-h\"><h3>Lembretes</h3><button type=\"button\" class=\"text-action\" onclick=\"const {setPage}=this.getRootNode().host.actions;setPage('lembretes')\">Ver todos</button></div><div id=\"dashboardReminders\"></div></section></div>\n    </section>\n    <section class=\"rp-page\" id=\"page-clientes\" data-page=\"clientes\" aria-label=\"Clientes\">\n      <div class=\"page-head\"><div><p>CLIENTES E CONTEÚDO</p><h2>Publicações por cliente</h2><span>Abra um cliente para ver, organizar e editar as artes.</span></div><div class=\"page-head-tools\"></div></div>\n      <section class=\"panel client-browser\"><div class=\"client-browser-head\"><label class=\"client-search\"><i class=\"ti ti-search du-icon\" aria-hidden=\"true\"></i><input id=\"clientSearch\" type=\"search\" placeholder=\"Buscar cliente por nome ou telefone\" autocomplete=\"off\" oninput=\"const {renderClients}=this.getRootNode().host.actions;renderClients()\" aria-label=\"Buscar cliente por nome ou telefone\"></label><span id=\"clientCount\" class=\"client-count\"></span></div><div id=\"clientList\" class=\"client-grid\"></div></section>\n      <section class=\"panel\" id=\"detail\"></section>\n    </section>\n    <section class=\"rp-page\" id=\"page-lembretes\" data-page=\"lembretes\" aria-label=\"Lembretes\">\n      <div class=\"page-head\"><div><p>ORGANIZAÇÃO</p><h2>Lembretes</h2><span>Guarde prazos de aprovação, retorno e entrega.</span></div><div class=\"page-head-tools\"><button type=\"button\" onclick=\"const {openReminder}=this.getRootNode().host.actions;openReminder()\"><i class=\"ti ti-plus du-icon\" aria-hidden=\"true\"></i><span>Novo lembrete</span></button></div></div>\n      <div class=\"reminder-stats\" id=\"reminderStats\"></div><section class=\"panel reminder-panel\"><div id=\"reminderList\"></div></section>\n    </section>\n    <section class=\"rp-page\" id=\"page-calendario\" data-page=\"calendario\" aria-label=\"Calendário de publicações\">\n      <div class=\"page-head\"><div><p>PROGRAMAÇÃO</p><h2>Calendário</h2><span>Veja as publicações de todos os clientes e reorganize as datas.</span></div><div class=\"page-head-tools\"><button type=\"button\" onclick=\"const {openAdd}=this.getRootNode().host.actions;openAdd()\"><i class=\"ti ti-plus du-icon\" aria-hidden=\"true\"></i><span>Nova publicação</span></button></div></div>\n      <section class=\"panel global-calendar-panel\"><div class=\"global-calendar-tools\"><div class=\"calendar-nav\"><button type=\"button\" class=\"sec icon\" onclick=\"const {shiftGlobalMonth}=this.getRootNode().host.actions;shiftGlobalMonth(-1)\" aria-label=\"Mês anterior\"><i class=\"ti ti-chevron-left du-icon\"></i></button><h3 id=\"globalMonthLabel\"></h3><button type=\"button\" class=\"sec icon\" onclick=\"const {shiftGlobalMonth}=this.getRootNode().host.actions;shiftGlobalMonth(1)\" aria-label=\"Próximo mês\"><i class=\"ti ti-chevron-right du-icon\"></i></button><button type=\"button\" class=\"sec small\" onclick=\"const {goGlobalToday}=this.getRootNode().host.actions;goGlobalToday()\">Hoje</button></div><div class=\"calendar-filters\"><select id=\"globalClientFilter\" aria-label=\"Filtrar cliente\" onchange=\"const {renderGlobalCalendar}=this.getRootNode().host.actions;renderGlobalCalendar()\"><option value=\"todos\">Todos os clientes</option></select><select id=\"globalStatusFilter\" aria-label=\"Filtrar status\" onchange=\"const {renderGlobalCalendar}=this.getRootNode().host.actions;renderGlobalCalendar()\"><option value=\"todos\">Todos os status</option><option value=\"agendada\">Agendadas</option><option value=\"postada\">Publicadas</option></select></div></div><div class=\"calendar-legend\"><span><i class=\"legend-scheduled\"></i>Agendada</span><span><i class=\"legend-published\"></i>Publicada</span><span class=\"calendar-hint\">Arraste uma publicação para outro dia para reagendar.</span></div><div id=\"globalCalendar\" class=\"global-calendar\"></div></section>\n    </section>\n  </div>\n\n\n<!-- Lembrete -->\n<dialog id=\"reminderDlg\"><form onsubmit=\"const {saveReminder}=this.getRootNode().host.actions;saveReminder(event)\">\n  <div class=\"dh\"><h2 id=\"reminderTitleText\">Novo lembrete</h2><button type=\"button\" class=\"icon ghost\" onclick=\"const {closeDlg}=this.getRootNode().host.actions;closeDlg('reminderDlg')\" aria-label=\"Fechar\">×</button></div>\n  <label for=\"rTitle\">O que precisa lembrar?</label><input id=\"rTitle\" maxlength=\"120\" required placeholder=\"Ex.: Cobrar aprovação da arte\">\n  <div class=\"row\"><div class=\"grow\"><label for=\"rDate\">Data</label><input id=\"rDate\" type=\"date\" required></div><div class=\"grow\"><label for=\"rClient\">Cliente (opcional)</label><select id=\"rClient\"></select></div></div>\n  <label for=\"rNote\">Observação (opcional)</label><textarea id=\"rNote\" maxlength=\"400\" rows=\"3\" placeholder=\"Detalhes para lembrar depois…\"></textarea>\n  <div class=\"row end\"><button type=\"button\" class=\"sec\" onclick=\"const {closeDlg}=this.getRootNode().host.actions;closeDlg('reminderDlg')\">Cancelar</button><button type=\"submit\">Salvar lembrete</button></div>\n</form></dialog>\n\n<!-- Publicações excedentes do dia no calendário -->\n<dialog id=\"calendarMoreDlg\" class=\"calendar-more-dialog\" aria-labelledby=\"calendarMoreTitle\">\n  <div class=\"calendar-more-head\"><div><p id=\"calendarMoreDate\"></p><h2 id=\"calendarMoreTitle\">Publicações do dia</h2></div><button type=\"button\" class=\"sec icon\" onclick=\"const {closeDlg}=this.getRootNode().host.actions;closeDlg('calendarMoreDlg')\" aria-label=\"Fechar\"><i class=\"ti ti-x du-icon\" aria-hidden=\"true\"></i></button></div>\n  <div id=\"calendarMoreList\" class=\"calendar-more-list\"></div>\n  <div class=\"calendar-more-actions\"><button type=\"button\" id=\"calendarDayAdd\" class=\"act primary\">Nova publicação</button></div>\n</dialog>\n\n<!-- Nova arte -->\n<dialog id=\"addDlg\">\n  <form onsubmit=\"const {addPost}=this.getRootNode().host.actions;event.preventDefault();addPost()\">\n    <div class=\"dh\"><h2>Nova arte</h2><button type=\"button\" class=\"icon ghost\" onclick=\"const {closeDlg}=this.getRootNode().host.actions;closeDlg('addDlg')\" aria-label=\"Fechar\"><i class=\"ti ti-x du-icon\" aria-hidden=\"true\"></i></button></div>\n    <label for=\"pClient\">Cliente</label><select id=\"pClient\" required></select>\n    <label class=\"drop\" id=\"drop\" for=\"pFile\">\n      <span id=\"dropIdle\" style=\"display:grid;gap:6px;place-items:center\"><i class=\"ti ti-photo du-icon\" aria-hidden=\"true\"></i><strong>Escolher imagem</strong><span>ou solte aqui. Com várias imagens, todas entram de uma vez.</span></span>\n      <img id=\"dropPrev\" alt=\"\" hidden>\n      <span class=\"small\" id=\"dropName\"></span>\n    </label>\n    <input type=\"file\" id=\"pFile\" accept=\"image/*\" multiple class=\"sr\">\n    <div class=\"row\">\n      <div class=\"grow\"><label for=\"pDate\">Data da postagem</label><input type=\"date\" id=\"pDate\"></div>\n      <div class=\"grow\"><label for=\"pStatus\">Status</label>\n        <select id=\"pStatus\"><option value=\"postada\">Postada</option><option value=\"agendada\">Agendada</option></select>\n      </div>\n    </div>\n    <div class=\"row end\">\n      <button type=\"button\" class=\"sec\" onclick=\"const {closeDlg}=this.getRootNode().host.actions;closeDlg('addDlg')\">Cancelar</button>\n      <button type=\"submit\" id=\"addBtn\">Adicionar arte</button>\n    </div>\n  </form>\n</dialog>\n\n<!-- Cliente -->\n<dialog id=\"clientDlg\" onclose=\"const {clearClientForm}=this.getRootNode().host.actions;clearClientForm()\">\n  <form onsubmit=\"const {saveClient}=this.getRootNode().host.actions;saveClient(event)\">\n    <input type=\"hidden\" id=\"cId\">\n    <h2 id=\"formTitle\">Novo cliente</h2>\n    <div class=\"logo-pick\"><div id=\"cLogoPrev\"></div><div class=\"row\"><button type=\"button\" class=\"sec small\" onclick=\"const {$}=this.getRootNode().host.actions;$('cLogoFile').click()\">Escolher logo ou foto</button><button type=\"button\" class=\"ghost small hidden\" id=\"cLogoDel\" onclick=\"const {cLogoClear}=this.getRootNode().host.actions;cLogoClear()\">Remover</button></div></div>\n    <input type=\"file\" id=\"cLogoFile\" accept=\"image/*\" class=\"sr\">\n    <label for=\"cName\">Nome do cliente</label>\n    <input id=\"cName\" required maxlength=\"120\" autocomplete=\"off\" style=\"text-transform:uppercase\">\n    <label for=\"cPhone\">WhatsApp (com DDD)</label>\n    <input id=\"cPhone\" type=\"tel\" inputmode=\"tel\" placeholder=\"(43) 99999-9999\" required maxlength=\"40\" autocomplete=\"off\">\n    <div class=\"dsline\" id=\"dsLine\"><span class=\"small\">Tem clientes no Gestão?</span><button type=\"button\" class=\"sec small\" onclick=\"const {$,closeDlg}=this.getRootNode().host.actions;closeDlg('clientDlg');$('dsFile').click()\">Importar nome, WhatsApp e logo</button></div>\n    <div class=\"row spread\">\n      <button type=\"button\" class=\"danger small hidden\" id=\"cDel\" onclick=\"const {delFromDlg}=this.getRootNode().host.actions;delFromDlg()\">Retirar de Social</button>\n      <span class=\"sp\"></span>\n      <button type=\"button\" class=\"sec\" onclick=\"const {closeDlg}=this.getRootNode().host.actions;closeDlg('clientDlg')\">Cancelar</button>\n      <button type=\"submit\">Salvar cliente</button>\n    </div>\n  </form>\n</dialog>\n\n<!-- Uma arte -->\n<dialog id=\"postDlg\" class=\"sheet\" aria-label=\"Arte\"><div id=\"postBody\"></div></dialog>\n\n<!-- Prévia do PDF -->\n<dialog id=\"pvDlg\" class=\"pvd\" onclose=\"const {closePreview}=this.getRootNode().host.actions;closePreview()\">\n  <div class=\"dh\"><h2>Prévia do relatório</h2>\n    <div class=\"row\"><a id=\"pvOpen\" class=\"linkbtn\" target=\"_blank\" rel=\"noopener\">Abrir em outra aba</a><button type=\"button\" class=\"icon ghost\" onclick=\"const {closeDlg}=this.getRootNode().host.actions;closeDlg('pvDlg')\" aria-label=\"Fechar\"><i class=\"ti ti-x du-icon\" aria-hidden=\"true\"></i></button></div>\n  </div>\n  <div id=\"pvBody\"></div>\n</dialog>\n\n\n<!-- Sincronização entre aparelhos -->\n<dialog id=\"syncDlg\">\n  <h2 style=\"margin-bottom:4px\">Sincronização</h2>\n  <div class=\"small\" style=\"margin-bottom:6px\">Publicações e lembretes usam a conta do Gestão.</div>\n  <div class=\"small\" id=\"syncInfo\" style=\"margin-bottom:10px\"></div>\n  <button type=\"button\" onclick=\"const {RPSync}=this.getRootNode().host.actions;RPSync.now()\">Sincronizar agora</button><div class=\"small\" id=\"syncMsg\" style=\"margin-top:10px\"></div>\n  <div class=\"row\" style=\"justify-content:flex-end;margin-top:14px\"><button type=\"button\" class=\"sec\" onclick=\"const {closeDlg}=this.getRootNode().host.actions;closeDlg('syncDlg')\">Fechar</button></div>\n</dialog>\n\n<!-- Editar uma arte -->\n<dialog id=\"editDlg\">\n  <form onsubmit=\"const {saveEdit}=this.getRootNode().host.actions;saveEdit(event)\">\n    <h2>Editar publicação</h2>\n    <label for=\"eClient\">Cliente responsável</label><select id=\"eClient\" required></select>\n    <div class=\"row\">\n      <div class=\"grow\"><label>Data da postagem</label><input type=\"date\" id=\"eDate\" required></div>\n      <div class=\"grow\"><label>Status</label>\n        <select id=\"eStatus\"><option value=\"postada\">Postada</option><option value=\"agendada\">Agendada</option></select>\n      </div>\n    </div>\n    <label>Observação (texto que aparece no relatório)</label>\n    <textarea id=\"eObs\" maxlength=\"400\"></textarea>\n    <div class=\"row\" style=\"margin-top:8px\">\n      <button type=\"button\" class=\"sec small\" onclick=\"const {eSortear}=this.getRootNode().host.actions;eSortear()\">Sortear outra frase</button>\n    </div>\n    <label>Trocar a imagem (opcional)</label>\n    <input type=\"file\" id=\"eFile\" accept=\"image/*\">\n    <div class=\"small\" id=\"eInfo\" style=\"margin-top:6px\"></div>\n    <div class=\"row\" style=\"justify-content:flex-end;margin-top:18px\">\n      <button type=\"button\" class=\"sec\" onclick=\"const {closeDlg}=this.getRootNode().host.actions;closeDlg('editDlg')\">Cancelar</button>\n      <button type=\"submit\">Salvar alterações</button>\n    </div>\n  </form>\n</dialog>\n\n<!-- Adicionar várias artes de uma vez -->\n<dialog id=\"bulkDlg\">\n  <h2 style=\"margin-bottom:4px\">Adicionar várias artes</h2>\n  <div class=\"small\" style=\"margin-bottom:10px\">Defina a data de cada arte. As imagens entram do jeito que estão, sem corte.</div>\n  <div id=\"bulkList\"></div>\n  <div class=\"row\" style=\"justify-content:flex-end;margin-top:16px\">\n    <button type=\"button\" class=\"sec\" onclick=\"const {cancelBulk}=this.getRootNode().host.actions;cancelBulk()\">Cancelar</button>\n    <button type=\"button\" onclick=\"const {saveBulk}=this.getRootNode().host.actions;saveBulk()\">Salvar todas</button>\n  </div>\n</dialog>\n\n<div id=\"toast\"></div>\n\n</div>";
 const document={body:root.querySelector('.social-body'),getElementById:id=>root.getElementById(id),createElement:t=>window.document.createElement(t),querySelector:s=>root.querySelector(s),querySelectorAll:s=>root.querySelectorAll(s),get hidden(){return window.document.hidden},get visibilityState(){return window.document.visibilityState},addEventListener:(type,fn)=>(type==='visibilitychange'?window.document:root).addEventListener(type,fn,{signal})};
 const localStorage={getItem:k=>window.localStorage.getItem('rp200_'+owner+'_'+k),setItem:(k,v)=>window.localStorage.setItem('rp200_'+owner+'_'+k,v)};
 root.addEventListener('keydown',e=>e.stopPropagation(),{signal});
 root.addEventListener('pointermove',e=>{
 const x=e.target.closest('.dash-stat,.calendar-day,.client-card,.upcoming-row,.reminder-row,.thumb,.citem');if(!x)return;
 const b=x.getBoundingClientRect();x.style.setProperty('--px',(e.clientX-b.left)+'px');x.style.setProperty('--py',(e.clientY-b.top)+'px');
 },{signal});

/* RPSync — sincronização opcional via Supabase (um registro por usuário + imagens comprimidas no Storage) */
(function(){
  'use strict';
  var BUCKET='relatpost', TABLE='relatpost_dados', CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  let remote210=null;var sb=null, user=null, meta=null, tmr=null, busy=false, again=false, ver=0, lastOk=0, status='login', lastErr='', lastRun=0;
  function $$(id){ return document.getElementById(id); }
  function LS(k,v){ try{ if(v===undefined) return localStorage.getItem(k)||''; localStorage.setItem(k,v); }catch(e){} return ''; }
  var byId=function(a,b){ return a.id<b.id?-1:a.id>b.id?1:0; };

  /* ---------- metadados locais (ficam no IndexedDB, junto dos dados) ---------- */
  async function loadMeta(){
    if(meta) return;
    var m=null; try{ m=await idbGet('sync_meta'); }catch(e){}
    meta=Object.assign({rev:0,snap:{},tomb:{},img:{},dirty:{},pending:false,first:true,account:''},m||{});
  }
  function saveMeta(){ try{ return idbSet('sync_meta',meta); }catch(e){ return null; } }

  /* ---------- o que mudou desde a última vez ---------- */
  function hC(c){ return (c.name||'')+'|'+(c.phone||'')+'|'+(c.ds||'')+'|'+(c.logo?c.logo.length+c.logo.slice(-24):''); }
  function hP(p){ return [p.date,p.status,p.w,p.h,p.obs||'',p.custom?1:0,p.hasImage?1:0].join('|')+extraHash210(p); }
  function hR(r){ return [r.title,r.date,r.note||'',r.clientId||'',r.done?1:0].join('|'); }
  function pkey(p){ return [p.date,p.status,p.w,p.h,p.obs||''].join('|'); }
  function track(){
    if(!meta) return;
    var t=Date.now(), cur={}, changed=false;
    state.clients.forEach(function(c){
      var h=hC(c); cur[c.id]=h; if(meta.snap[c.id]!==h){ c.u=t; changed=true; }
      c.posts.forEach(function(p){ var hp=hP(p); cur[p.id]=hp; if(meta.snap[p.id]!==hp){ p.u=t; changed=true; } });
    });
    (state.reminders||[]).forEach(function(r){ var hr=hR(r); cur[r.id]=hr; if(meta.snap[r.id]!==hr){ r.u=t; changed=true; } });
    Object.keys(meta.snap).forEach(function(id){ if(!(id in cur)){ meta.tomb[id]=t; changed=true; } });
    meta.snap=cur; if(changed) meta.pending=true;
  }
  function resnap(){
    var s={}; state.clients.forEach(function(c){ s[c.id]=hC(c); c.posts.forEach(function(p){ s[p.id]=hP(p); }); }); (state.reminders||[]).forEach(function(r){s[r.id]=hR(r);}); meta.snap=s;
  }
  function localDoc(){
    return {clients:state.clients.map(function(c){ return {id:c.id,name:c.name,phone:c.phone||'',ds:c.ds||'',logo:c.logo||'',u:c.u||0,posts:c.posts.map(function(p){
      return {...extra210(p),id:p.id,date:p.date,status:p.status,hasImage:!!p.hasImage,w:p.w,h:p.h,obs:p.obs||'',custom:!!p.custom,u:p.u||0}; })}; }),reminders:(state.reminders||[]).map(function(r){return {id:r.id,title:r.title,date:r.date,note:r.note||'',clientId:r.clientId||'',done:!!r.done,u:r.u||0};}),tomb:meta.tomb};
  }
  function stable(d){
    var cs=(d.clients||[]).slice().sort(byId).map(function(c){ return {id:c.id,name:c.name,phone:c.phone||'',ds:c.ds||'',logo:c.logo||'',u:c.u||0,posts:(c.posts||[]).slice().sort(byId).map(function(p){
      return {...extra210(p),id:p.id,date:p.date,status:p.status,hasImage:!!p.hasImage,w:p.w,h:p.h,obs:p.obs||'',custom:!!p.custom,u:p.u||0}; })}; });
    var rs=(d.reminders||[]).slice().sort(byId).map(function(r){return {id:r.id,title:r.title,date:r.date,note:r.note||'',clientId:r.clientId||'',done:!!r.done,u:r.u||0};});
    var t={}; Object.keys(d.tomb||{}).sort().forEach(function(k){ t[k]=d.tomb[k]; });
    var im={}; Object.keys(d.imgs||{}).sort().forEach(function(k){ im[k]=d.imgs[k]; });
    return JSON.stringify({clients:cs,reminders:rs,tomb:t,imgs:im});
  }

  /* ---------- junção item a item (vale o mais recente; exclusões não ressuscitam) ---------- */
  function merge(L,R,first){
    var tomb=Object.assign({},R.tomb||{});
    Object.keys(L.tomb||{}).forEach(function(k){ tomb[k]=Math.max(tomb[k]||0,L.tomb[k]); });
    var res=new Map(), names=new Map();
    function put(c){
      var nk=(c.name||'').trim().toLowerCase(), t=res.get(c.id);
      
      if(!t){ t={id:c.id,name:c.name,phone:c.phone||'',ds:c.ds||'',logo:c.logo||'',u:c.u||0,posts:new Map()}; res.set(c.id,t); names.set(nk,t); }
      else if((c.u||0)>t.u){ t.name=c.name; t.phone=c.phone||''; t.ds=c.ds||''; t.logo=c.logo||''; t.u=c.u||0; }
      else if(first && !t.logo && c.logo){ t.logo=c.logo; }
      if(first && !t.ds && c.ds) t.ds=c.ds;
      (c.posts||[]).forEach(function(p){
        var ex=t.posts.get(p.id);
        if(!ex || (p.u||0)>(ex.u||0)) t.posts.set(p.id,Object.assign({},p));
      });
    }
    (R.clients||[]).forEach(put); (L.clients||[]).forEach(put);
    var reminderMap=new Map();
    (R.reminders||[]).concat(L.reminders||[]).forEach(function(r){var ex=reminderMap.get(r.id);if(!ex||(r.u||0)>(ex.u||0))reminderMap.set(r.id,Object.assign({},r));});
    var reminders=Array.from(reminderMap.values()).filter(function(r){return !(tomb[r.id]&&tomb[r.id]>=(r.u||0));});
    var out=[];
    res.forEach(function(c){
      if(tomb[c.id] && tomb[c.id]>=c.u) return;
      var ps=[]; c.posts.forEach(function(p){ if(!(tomb[p.id] && tomb[p.id]>=(p.u||0))) ps.push(p); });
      out.push({id:c.id,name:c.name,phone:c.phone,ds:c.ds||'',logo:c.logo||'',u:c.u,posts:ps});
    });
    /* Uma arte movida de cliente permanece com a cópia de alteração mais recente. */
    var owners=new Map(); out.forEach(function(c){c.posts.forEach(function(p){var ex=owners.get(p.id);if(!ex||(p.u||0)>(ex.post.u||0))owners.set(p.id,{client:c,post:p});});});
    out.forEach(function(c){c.posts=[];}); owners.forEach(function(v){v.client.posts.push(v.post);});
    out.sort(function(a,b){ return a.name.localeCompare(b.name,'pt-BR'); });
    var cut=Date.now()-120*864e5; Object.keys(tomb).forEach(function(k){ if(tomb[k]<cut) delete tomb[k]; });
    return {clients:out,reminders:reminders,tomb:tomb};
  }
  async function applyMerged(m){
    var raw={clients:m.clients.map(function(c){ return {id:c.id,name:c.name,phone:c.phone,ds:c.ds||'',logo:c.logo||'',u:c.u,posts:c.posts.map(function(p){ return Object.assign({},p); })}; }),reminders:m.reminders||[]};
    const safe=sanitizeState(raw,{});if(safe.skipped)throw Error('Há registros incompatíveis no servidor. Revise a sincronização.');state=safe.state;
    if(selId && !state.clients.some(function(c){ return c.id===selId; })) selId=null;
    assignFiles(); await idbSet('data',state); resnap();
  }

  /* ---------- imagens: sobe só o que é novo, baixa só o que falta, apaga o que saiu ---------- */
  function path(id,v){ return user.id+'/'+id+'_'+v+'.jpg'; }
  async function syncImages(m,remoteImgs){
    failedUploads.clear();var surv={}, imgs={}, del=[];
    for(const p of assets210(m))surv[p.id]=1;
    Object.keys(remoteImgs).forEach(function(id){ if(surv[id]) imgs[id]=remoteImgs[id]; else del.push(path(id,remoteImgs[id])); });
    Object.keys(meta.dirty).forEach(function(id){ if(!surv[id]) delete meta.dirty[id]; });
    var ids=Object.keys(surv);
    for(var i=0;i<ids.length;i++){
      var id=ids[i], rv=imgs[id]||0, have=imgCache[id];
      if(have && (meta.dirty[id] || !rv)){
        try{var nv=Date.now()+i, blob=new Blob([dataURLToBytes(have)],{type:'image/jpeg'});
        var up=await sb.storage.from(BUCKET).upload(path(id,nv),blob,{contentType:'image/jpeg',upsert:true});
        if(up.error) throw up.error;
        if(rv) del.push(path(id,rv));
        imgs[id]=nv;}catch{failedUploads.add(id);meta.dirty[id]=true}
      }
    }
    // Arquivos antigos são mantidos para as cópias históricas.
    return imgs;
  }
  async function pullImages(imgs){
    let changed=false,i=0,loaded=0;
    const ids=Object.keys(imgs).filter(safeId);
    pendingImages.clear();
    for(const p of assets210(state))if(!imgCache[p.id])pendingImages.add(p.id);
    async function worker(){
      while(i<ids.length&&alive()){
        const id=ids[i++],rv=imgs[id],lv=meta.img[id],before=imgCache[id];
        if(meta.dirty[id]&&before)continue;
        if(lv===rv&&before)continue;
        try{
          const url=await fetchPhoto(path(id,rv));
          if(!alive()||!hasAsset210(id)||imgCache[id]!==before||unloaded.has(id))continue;
          if(meta.dirty[id]&&imgCache[id])continue;
          imgCache[id]=url;changed=true;
          await idbSet('img_'+id,url);
          meta.img[id]=rv;delete meta.dirty[id];pendingImages.delete(id);
          if(++loaded%8===0&&alive())renderAll();
        }catch(e){pendingImages.add(id)}
      }
    }
    await Promise.all(Array.from({length:Math.min(4,ids.length)},worker));
    return changed;
  }
  /* ---------- ciclo de sincronização ---------- */
  async function run(){
    if(!alive()||!sb||!user) return;if(repairing){schedule(1500);return}
    if(busy){ again=true; return; }
    busy=true; lastRun=Date.now(); setStatus('sync');
    try{
      await loadMeta();
      if(meta.account && meta.account!==user.id){ meta.first=true; meta.rev=0; meta.img={}; }
      for(var attempt=0;attempt<4;attempt++){
        track();
        var startVer=ver;
        var r=await sb.from(TABLE).select('rev,dados').eq('user_id',user.id).maybeSingle();
        if(!alive())return;if(r.error) throw r.error;
        var rem=r.data?(r.data.dados||{}):null, remRev=r.data?r.data.rev:0;
        if(rem&&(!Array.isArray(rem.clients||[])||(rem.clients||[]).some(c=>!safeId(c.id)||(c.posts||[]).some(p=>!safeId(p.id)))||(rem.reminders||[]).some(r=>!safeId(r.id))))throw Error('Identificador antigo incompatível. Confira o backup do RelatPost.');
        var L=localDoc();
        if(rem&&meta.pending&&remRev!==meta.rev&&meta.rev)log210('Divergência de revisão. Confira as últimas edições nos dois aparelhos.');
        var m=merge(L,rem||{},!!(rem&&meta.first));
        var changedLocal=stable({clients:m.clients,reminders:m.reminders,tomb:m.tomb})!==stable({clients:L.clients,reminders:L.reminders,tomb:L.tomb});
        if(ver!==startVer){again=true;return;}
        for(const c of m.clients)for(const p of c.posts){
          if(rem?.imgs?.[p.id]&&!p.hasImage&&!unloaded.has(p.id)&&!meta.dirty[p.id]){p.hasImage=true;changedLocal=true}
        }
        if(changedLocal){await applyMerged(m);if(!alive())return;renderAll()}
        const dirtyBefore={...meta.dirty};
        var imgs=await syncImages(m,(rem&&rem.imgs)||{});
        if(!alive())return;
        if(ver!==startVer){Object.assign(meta.dirty,dirtyBefore);again=true;return;}
        meta.tomb=m.tomb;
        var doc={v:3,clients:m.clients,reminders:m.reminders||[],tomb:m.tomb,imgs:imgs};
        var same=!!rem && stable(doc)===stable(rem), ok=true;
        if(!same){
          if(!rem){
            var ins=await sb.from(TABLE).insert({user_id:user.id,dados:doc,rev:1});
            if(ins.error){ if(ins.error.code==='23505') ok=false; else throw ins.error; } else remRev=0;
          } else {
            var up=await sb.from(TABLE).update({dados:doc,rev:remRev+1,atualizado_em:new Date().toISOString()}).eq('user_id',user.id).eq('rev',remRev).select('rev');
            if(up.error) throw up.error;
            ok=!!(up.data&&up.data.length);
          }
          if(ok) meta.rev=remRev+1;
        } else meta.rev=remRev;
        if(!ok){Object.assign(meta.dirty,dirtyBefore);if(attempt===3)throw Error('Tente sincronizar novamente');continue;}
        if(startVer===ver)for(const k of Object.keys(imgs))if(!failedUploads.has(k)&&imgCache[k]&&(!rem?.imgs?.[k]||dirtyBefore[k])){meta.img[k]=imgs[k];delete meta.dirty[k]}
        meta.first=false; meta.account=user.id;
        if(startVer===ver) meta.pending=false;
        await saveMeta();
        var got=await pullImages(imgs);
        if(got||changedLocal){ await saveMeta(); renderAll(); scheduleAutoBackup() }
        if(!alive())return;
        lastOk=Date.now();remote210={clients:m.clients.length,posts:m.clients.reduce((n,c)=>n+c.posts.length,0)};
        if(failedUploads.size){lastErr=failedUploads.size+' foto(s) com envio pendente. Preserve os dados deste aparelho e tente sincronizar novamente.';setStatus('photos')}else if(pendingImages.size){lastErr=pendingImages.size+' imagem(ns) pendente(s). Tente sincronizar de novo ou recupere pelo ZIP original.';setStatus('photos')}
        else setStatus(startVer===ver?'ok':'sync');
        await dsPull(false);
        break;
      }
    }catch(e){
      lastErr=['PGRST205','42P01'].includes(e?.code)?'Execute o SQL V200 no projeto do Gestão.':(e&&e.message)||String(e); setStatus(navigator.onLine?'err':'off');
    }finally{
      busy=false; if(again){ again=false; schedule(800); }
    }
  }
  function schedule(ms){ clearTimeout(tmr); tmr=setTimeout(run,ms); }

  /* ---------- ganchos chamados pelo app ---------- */
  function touch(){ setStatus(navigator.onLine?'sync':'off');ver++; if(!meta) return; saveMeta(); if(sb&&user) schedule(2500); }
  function imgDirty(id){unloaded.delete(id);pendingImages.delete(id); if(meta){ meta.dirty[id]=true; } }

  /* ---------- conexão e login ---------- */
  async function connect(){sb=backend;user={id:owner,email:email};await run()}
  var LABEL={photos:'Revisar fotos',login:'Sincronizar',sync:'Sincronizando…',ok:'Sincronizado',off:'Sem conexão',err:'Erro ao sincronizar'};
  function setStatus(s){
    status=s; var b=$$('syncBtn'); if(b){ b.textContent=LABEL[s]||'Sincronizar'; b.dataset.s=s; b.title=s==='ok'&&lastOk?('Última sincronização: '+new Date(lastOk).toLocaleTimeString('pt-BR')):(['photos','err'].includes(s)?lastErr:''); }
    paintDlg();
  }
  function msg(t,bad){ var m=$$('syncMsg'); if(!m) return; m.textContent=t||''; m.style.color=bad?'#ff6b6b':''; }
  function paintDlg(){
    $$('syncInfo').textContent=['photos','err'].includes(status)?lastErr:LABEL[status]+(lastOk?' · '+new Date(lastOk).toLocaleString('pt-BR'):'');
  }
  function open(){ paintDlg(); msg(''); var d=$$('syncDlg'); if(d&&!d.open) d.showModal(); }
  async function now(){ msg(''); schedule(0); }

  async function start(){
    await loadMeta(); track(); await saveMeta();
    setStatus('login');
    await connect();
    document.addEventListener('visibilitychange',function(){ if(!document.hidden&&Date.now()-lastRun>15000) schedule(300); });
    window.addEventListener('online',function(){ schedule(500); },{signal});
    poll=setInterval(function(){ if(!document.hidden&&sb&&user) schedule(0); },60000);
  }
  RPSync={stats:()=>({remote210,pending:meta?.pending,dirty:Object.keys(meta?.dirty||{}).length,status,lastErr,lastOk,rev:meta?.rev}),sync210:run,busy:()=>busy,start:start,track:track,touch:touch,imgDirty:imgDirty,open:open,now:now,client:function(){ return sb&&user?{sb:sb,user:user}:null; },_merge:merge};
})();

/* ============ base ============ */
const DB_NAME = 'social200-'+owner, STORE = 'kv';
const IMG_MAX = 720;            // lado maior da imagem guardada (basta para o PDF)
let state = { clients: [], reminders: [] };
let pageView = 'painel';
let globalMonth = '';
let editingReminder = null;
let bulkClientId = null;
let imgCache = {};              // id da arte -> imagem (dataURL), carregada da memória do navegador
let selId = null;
const pad = n => String(n).padStart(2, '0');
const isoLocal = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let hoje = isoLocal(new Date());
globalMonth = hoje.slice(0, 7);
const monthEnd = ym => { const [y, m] = ym.split('-').map(Number); return `${ym}-${pad(new Date(y, m, 0).getDate())}`; };
let range = { start: hoje.slice(0, 7) + '-01', end: monthEnd(hoje.slice(0, 7)) };
let calView = hoje.slice(0, 7);
let calOpen = false, calPending = null;
let autoDir = null, autoTimer = null, previewURL = null;
let bulkItems = [];
let editId = null, editObsInitial = '';

const $ = id => document.getElementById(id);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const isISO = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const fmtDate = iso => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
const normPhone = p => { let d = (p || '').replace(/\D/g, ''); if (d.length === 10 || d.length === 11) d = '55' + d; return d; };
const initials = n => n.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const current = () => state.clients.find(c => c.id === selId);
const getPosts = c => c.posts.filter(p => p.date >= range.start && p.date <= range.end).sort((a, b) => a.date.localeCompare(b.date));
const periodoLabel = () => `${fmtDate(range.start)} a ${fmtDate(range.end)}`;
const statusLabel=s=>statuses210[s]||'Rascunho';
const pw = p => Number(p.w) > 0 ? Number(p.w) : 1080;
const ph = p => Number(p.h) > 0 ? Number(p.h) : 1440;
const imgOf = p => imgCache[p.id] || null;
function closeDlg(id) { $(id).close(); }

function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.style.display = 'block';
  if(/^(Arte adicionada|Arte atualizada|Cliente salvo|PDF salvo|Backup salvo|[1-9]\d* arte\(s\) adicionada)/.test(msg)&&!/erro/.test(msg))window.DS202?.badge(t,/PDF|Backup/.test(msg)?'file':'ok');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.style.display = 'none', 2800);
}

/* ============ validação dos dados ============ */
// imgs: mapa id -> imagem. Imagens antigas (dentro do JSON) são recolhidas aqui.
function safeId(x){return typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x)}
function sanitizePost(p, imgs) {
  if (!p || typeof p !== 'object' || !isISO(p.date)) return null;
  const id = safeId(p.id) ? p.id : uid();
  const legacy = typeof p.image === 'string' && p.image.startsWith('data:image/') ? p.image : null;
  if (legacy) imgs[id] = legacy;
  return {
    id,
    date: p.date,
    ...extra210(p),status: normalize210(p.status,p.date),
    hasImage: !!legacy || p.hasImage === true,
    w: Number(p.w) > 0 ? Number(p.w) : 1080,
    h: Number(p.h) > 0 ? Number(p.h) : 1440,
    obs: typeof p.obs === 'string' ? p.obs.slice(0, 2200) : '',
    custom: p.custom === true,
    file: typeof p.file === 'string' ? p.file : undefined,
    u: Number(p.u) > 0 ? Number(p.u) : undefined
  };
}
const UP = t => String(t || '').toLocaleUpperCase('pt-BR');
function sanitizeState(raw, imgs) {
  let skipped = 0;
  const clients = [];
  if (!raw || !Array.isArray(raw.clients)) return { state: { clients: [], reminders: [] }, skipped: 0 };
  for (const c of raw.clients) {
    const name = typeof c?.name === 'string' ? UP(c.name.trim().slice(0, 120)) : '';
    if (!name) { skipped++; continue; }
    const posts = (Array.isArray(c.posts) ? c.posts : []).map(p => sanitizePost(p, imgs));
    skipped += posts.filter(p => !p).length;
    clients.push({
      id: safeId(c.id) ? c.id : uid(),
      name,
      phone: typeof c.phone === 'string' ? c.phone.trim().slice(0, 40) : '',
      u: Number(c.u) > 0 ? Number(c.u) : undefined,
      ds: typeof c.ds === 'string' ? c.ds.slice(0, 64) : '',
      logo: typeof c.logo === 'string' && c.logo.startsWith('data:image/') && c.logo.length < 60000 ? c.logo : '',
      posts: posts.filter(Boolean)
    });
  }
  const reminders=(Array.isArray(raw.reminders)?raw.reminders:[]).filter(r=>r&&typeof r.title==='string'&&r.title.trim()&&isISO(r.date)).map(r=>({id:safeId(r.id)?r.id:uid(),title:r.title.trim().slice(0,120),date:r.date,note:typeof r.note==='string'?r.note.slice(0,400):'',clientId:typeof r.clientId==='string'&&clients.some(c=>c.id===r.clientId)?r.clientId:'',done:!!r.done,u:Number(r.u)||0}));
  return { state: { clients, reminders }, skipped };
}

/* ============ armazenamento (IndexedDB) ============ */
function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function idbGet(key) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const q = db.transaction(STORE).objectStore(STORE).get(key);
    q.onsuccess = () => res(q.result ?? null);
    q.onerror = () => rej(q.error);
  });
}
async function idbSet(key, val) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, 'readwrite');
    t.objectStore(STORE).put(val, key);
    t.oncomplete = () => res();
    t.onerror = () => rej(t.error);
  });
}
async function idbDel(key) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, 'readwrite');
    t.objectStore(STORE).delete(key);
    t.oncomplete = () => res();
    t.onerror = () => rej(t.error);
  });
}
// os dados (texto, datas, status) ficam pequenos; as imagens ficam em registros separados
async function saveState() {if(!alive())return;
  for(const c of state.clients)for(const p of c.posts)p.status=normalize210(p.status,p.date);
  change210++;
  assignFiles();
  if (RPSync) RPSync.track();
  await idbSet('data', state);
  scheduleAutoBackup();
  if (RPSync) RPSync.touch();
}
// nome da pasta (cliente) e do arquivo (data_status.jpg) de cada imagem, sem repetir
function safeFolder(n) {
  const s = String(n || '').replace(/[\\\/:*?"<>|\x00-\x1F]/g, '-').replace(/\s+/g, ' ').replace(/[. ]+$/g, '').trim().slice(0, 80);
  return s || 'Cliente';
}
function assignFiles() {
  const pastas = new Set();
  const pastaDe = new Map();
  for (const c of state.clients) {
    const base = safeFolder(c.name);
    let f = base, k = 2;
    while (pastas.has(f.toLowerCase())) f = `${base} (${k++})`;
    pastas.add(f.toLowerCase());
    pastaDe.set(c.id, f);
  }
  for (const c of state.clients) {
    const pasta = pastaDe.get(c.id);
    const usados = new Set();
    const ordem = [...c.posts].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
    for (const p of ordem) {
      if (!p.hasImage) { delete p.file; continue; }
      const base = `${p.date}_${p.status}`;
      let nome = base, k = 2;
      while (usados.has(nome)) nome = `${base}_${k++}`;
      usados.add(nome);
      p.file = `${pasta}/${nome}.jpg`;
    }
  }
}
async function setImage(p, dataURL) {
  await idbSet('img_' + p.id, dataURL);
  imgCache[p.id] = dataURL;
  p.hasImage = true;

  if (RPSync) RPSync.imgDirty(p.id);
}
async function dropImage(p) {
  unloaded.add(p.id);
  delete imgCache[p.id];
  p.hasImage = false;
  await idbDel('img_' + p.id);

}

/* ============ conversão de imagens ============ */
// reduz para IMG_MAX no lado maior e mantém a proporção (nada é cortado)
function compressImage(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, IMG_MAX / Math.max(img.width, img.height));
      const W = Math.max(1, Math.round(img.width * s)), H = Math.max(1, Math.round(img.height * s));
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0, W, H);
      URL.revokeObjectURL(url);
      res({ data: c.toDataURL('image/jpeg', 0.85), w: W, h: H });
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('imagem inválida')); };
    img.src = url;
  });
}
function dataURLToBytes(url) {
  const bin = atob(url.split(',')[1]);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}
function bytesToDataURL(bytes) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(new Blob([bytes], { type: 'image/jpeg' }));
  });
}

/* ============ ZIP simples (sem compactação) para o backup ============ */
const CRC_T = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC_T[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function makeZip(files) {
  const enc = new TextEncoder();
  const d = new Date();
  const dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  const dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | ((d.getSeconds() / 2) | 0);
  const parts = [], central = [];
  let offset = 0, cdSize = 0;
  for (const f of files) {
    const nb = enc.encode(f.name);
    const crc = crc32(f.bytes), sz = f.bytes.length;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
    lh.setUint16(8, 0, true); lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true);
    lh.setUint16(26, nb.length, true); lh.setUint16(28, 0, true);
    parts.push(lh.buffer, nb, f.bytes);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true);
    ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, dosTime, true);
    ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true); ch.setUint32(20, sz, true);
    ch.setUint32(24, sz, true); ch.setUint16(28, nb.length, true);
    ch.setUint32(42, offset, true);
    central.push(ch.buffer, nb);
    cdSize += 46 + nb.length;
    offset += 30 + nb.length + sz;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}
function readZip(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf);
  let e = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 22 - 65557); i--) {
    if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
  }
  if (e < 0) throw new Error('zip inválido');
  const count = v.getUint16(e + 10, true), cdOff = v.getUint32(e + 16, true);
  const dec = new TextDecoder(), out = Object.create(null);
  let p = cdOff;
  for (let k = 0; k < count; k++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error('zip inválido');
    const method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true);
    const nlen = v.getUint16(p + 28, true), xlen = v.getUint16(p + 30, true), clen = v.getUint16(p + 32, true);
    const loc = v.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
    if (method !== 0) throw new Error('compactação não suportada');
    const start = loc + 30 + v.getUint16(loc + 26, true) + v.getUint16(loc + 28, true);
    if(start+csize>cdOff||Object.hasOwn(out,name)||v.getUint32(loc,true)!==0x04034b50)throw Error('Estrutura ZIP inválida');
    const bytes=u8.subarray(start,start+csize);
    if(crc32(bytes)!==v.getUint32(p+16,true))throw Error('CRC inválido');
    out[name]=bytes;
    p += 46 + nlen + xlen + clen;
  }
  return out;
}

/* ============ logo ============ */
let LOGO_PNG=null;let logo210;
function logoToPNG(){return logo210??=fetch("icons/logo.png").then(res=>{if(!res.ok)throw Error();return res.arrayBuffer()}).then(bytes=>LOGO_PNG=new Uint8Array(bytes)).catch(()=>{logo210=null;return null})}
const sortear=status=>({postada:'Publicação registrada.',agendada:'Publicação programada.',confirmar:'Aguardando confirmação da publicação.',cancelada:'Publicação cancelada.',rascunho:'Em preparação.'})[status]||'';
const obsDe=p=>p.custom?p.obs||'':sortear(p.status);
function reroll(pid) {
  const p = current().posts.find(x => x.id === pid);
  if(p.custom&&!confirm('Remover a legenda personalizada?'))return;p.obs = sortear(p.status); p.custom = false;
  saveState().then(renderAll);
}

/* ============ backup automático (pasta escolhida, Chrome/Edge no computador) ============ */
const AUTO_SUPPORTED = typeof window.showDirectoryPicker === 'function';
function backupObj() {
  assignFiles();
  return { formato: 'relatpost', versao: 3, exportadoEm: new Date().toISOString(), clients: state.clients, reminders: state.reminders||[] };
}
function lastBackupAt() {
  return Math.max(+localStorage.getItem('lastBackup') || 0, +localStorage.getItem('autoBackupAt') || 0);
}
function scheduleAutoBackup() {
  if (!autoDir) return;
  clearTimeout(autoTimer);
  autoTimer = setTimeout(writeAutoBackup, 1500);
}
// grava o arquivo de dados e as imagens: pasta por cliente, arquivo por data e status
async function writeAutoBackup(){
 if(!autoDir)return;
 if(await autoDir.queryPermission({mode:'readwrite'})!=='granted'){setupAutoBtn();log210('Pasta sem permissão de gravação.');return}
 return zip210(true);
}
async function getDirFor(path, create) {
  const parts = path.split('/');
  let dir = autoDir;
  for (let i = 0; i < parts.length - 1; i++) dir = await dir.getDirectoryHandle(parts[i], { create });
  return { dir, name: parts[parts.length - 1] };
}
async function getFileByPath(path) {
  try {
    const { dir, name } = await getDirFor(path, false);
    return await (await dir.getFileHandle(name)).getFile();
  } catch (e) { return null; }
}
async function autoBtnClick() {
  if (!AUTO_SUPPORTED) return;
  try {
    if (!autoDir) {
      autoDir = await window.showDirectoryPicker({ mode: 'readwrite' });
      await idbSet('backupDir', autoDir);
    } else {
      if ((await autoDir.requestPermission({ mode: 'readwrite' })) !== 'granted') { toast('Permissão não concedida'); return; }
    }
    if(!await writeAutoBackup())return;
    setupAutoBtn();
    toast('Backup automático ativo nesta pasta');
  } catch (e) {
    toast('Não foi possível usar essa pasta');
  }
}
async function setupAutoBtn() {
  const b = $('autoBtn');
  if (!AUTO_SUPPORTED) { b.style.display = 'none'; $('restoreBtn').classList.add('hidden'); return; }
  if (!autoDir) { b.textContent = 'Pasta de backup automático'; $('restoreBtn').classList.add('hidden'); return; }
  const perm = await autoDir.queryPermission({ mode: 'readwrite' });
  b.textContent = perm === 'granted' ? 'Backup automático ativo' : 'Reativar backup automático';
  $('restoreBtn').classList.remove('hidden');
}
async function restoreFromFolder() {
  if (!autoDir) return;
  try {
    if ((await autoDir.requestPermission({ mode: 'readwrite' })) !== 'granted') { toast('Permissão não concedida'); return; }
    const recent=await latest210();
    if(recent&&confirm('Importar o último ZIP automático? Cancelar abre a cópia antiga da pasta.'))return importBackupFile({target:{files:[recent]}});
    const data = JSON.parse(await (await (await autoDir.getFileHandle('relatpost-backup.json')).getFile()).text());
    const imgs = {};
    for (const c of data.clients || []) for (const p of (c.posts || [])) {
      if (!p || !safeId(p.id)) continue;
      const f = (p.file && await getFileByPath(p.file)) || await getFileByPath('images/' + p.id + '.jpg');
      if (f) imgs[p.id] = await bytesToDataURL(new Uint8Array(await f.arrayBuffer()));
    }
    if(data?.payload?.social200){
      const doc=data.payload.social200;
      data={clients:doc.clients,reminders:doc.reminders};
      for(const c of data.clients||[])for(const p of c.posts||[])if(p.hasImage&&safeId(p.id)&&Number.isSafeInteger(doc.imgs?.[p.id])){
        const file=await backend.storage.from('relatpost').download(owner+'/'+p.id+'_'+doc.imgs[p.id]+'.jpg');
        if(!file.error&&file.data)imgs[p.id]=await bytesToDataURL(new Uint8Array(await file.data.arrayBuffer()));
      }
    }
    if(!alive())return;

    await choose210(data,imgs);
  } catch (e) {
    toast('Não encontrei um backup válido nessa pasta');
  }
}

/* ============ contador de dias sem backup ============ */
function updateBackupInfo() {
  const el = $('bkInfo'); if (!el) return;
  const last = lastBackupAt();
  let warn = false;
  if (!last) { el.textContent = 'Nenhum backup feito ainda'; warn = true; }
  else {
    const dias = Math.floor((Date.now() - last) / 86400000);
    el.textContent = dias === 0 ? 'Backup feito hoje' : `${dias} dia(s) sem backup`;
    warn = dias > 14;
  }
  el.classList.toggle('warn', warn);
  $('dadosBtn').classList.toggle('warn', warn);
}
function checkBackupReminder() {
  const days = (Date.now() - lastBackupAt()) / 86400000;
  if (state.clients.length && days > 14) setTimeout(() => toast('Faça um backup: já faz algum tempo'), 1500);
}

/* ============ clientes ============ */
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const hue = n => { let h = 0; for (const ch of String(n)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
const avatarHTML = (c, cls = '') => c.logo
  ? `<span class="avatar has-logo ${cls}"><img src="${c.logo}" alt=""></span>`
  : `<span class="avatar ${cls}" style="--h:${hue(c.name)}">${esc(initials(c.name))}</span>`;
function clientBtn(c) {
  const ag = c.posts.filter(p => p.status === 'agendada').length;
  const n = c.posts.length;
  const next = c.posts.filter(p=>p.status==='agendada'&&p.date>=hoje).sort((a,b)=>a.date.localeCompare(b.date))[0];
  return `<button type="button" class="client-card ${c.id === selId ? 'selected' : ''}" aria-pressed="${c.id === selId}" title="Abrir ${esc(c.name)}" onclick="const {esc,selectClient}=this.getRootNode().host.actions;selectClient('${esc(c.id)}')">
    <span class="client-card-top">${avatarHTML(c,'lg')}<i class="ti ti-arrow-up-right client-card-open" aria-hidden="true"></i></span>
    <span class="client-card-name">${esc(c.name)}</span>
    <span class="client-card-meta">${n} ${n===1?'publicação':'publicações'} <i></i> ${ag} ${ag===1?'agendada':'agendadas'}</span>
    ${next?`<span class="client-card-next"><i class="ti ti-calendar-event" aria-hidden="true"></i> Próxima: ${fmtDate(next.date)}</span>`:`<span class="client-card-next muted">${n?'Sem próximas publicações':'Comece adicionando uma arte'}</span>`}
  </button>`;
}
function renderClients() {
  const q = norm(($('clientSearch') || {}).value).trim();
  const qd = q.replace(/\D/g, '');
  const list = state.clients.filter(c => !q || norm(c.name).includes(q) || (qd && String(c.phone || '').replace(/\D/g, '').includes(qd)));
  const grid=$('clientList');if(!grid)return;
  $('clientCount').textContent=`${list.length} ${list.length===1?'cliente':'clientes'}`;
  grid.innerHTML=list.length?list.map(clientBtn).join(''):`<div class="client-grid-empty"><i class="ti ti-users" aria-hidden="true"></i><strong>${state.clients.length?'Nenhum cliente encontrado':'Sua lista de clientes começa aqui'}</strong><span>${state.clients.length?'Tente buscar por outro nome ou telefone.':'Cadastre os clientes para organizar publicações, lembretes e relatórios.'}</span>${state.clients.length?'':'<button type="button" onclick="const {openNewClient}=this.getRootNode().host.actions;openNewClient()">+ Novo cliente</button>'}</div>`;
  grid.querySelectorAll('.client-card').forEach((card,index)=>{
    card.style.setProperty('--card-delay',`${Math.min(index,8)*38}ms`);
    card.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
      const r=card.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
      card.style.setProperty('--mx',`${x}px`);card.style.setProperty('--my',`${y}px`);
      card.style.setProperty('--rx',`${((y/r.height-.5)*-4).toFixed(2)}deg`);
      card.style.setProperty('--ry',`${((x/r.width-.5)*4).toFixed(2)}deg`);
    });
    card.addEventListener('pointerleave',()=>{card.style.removeProperty('--rx');card.style.removeProperty('--ry');});
  });
}
function selectClient(id) {
  setPage('clientes');
  selId = id;
  try { localStorage.setItem('rp_last', id); } catch (e) {}
  flt = 'todas';
  renderAll();
  const head=$('detail').querySelector('.chead');
  if(head&&origin&&performance.now()-clicked203<700)window.DS203?.expand(head,origin);
  else window.DS202?.enter(head,12,8);
  $('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
}
function backToList() { selId = null; renderAll(); $('clientList').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'}); }
function openClientSearch(){setPage('clientes');requestAnimationFrame(()=>$('clientSearch').focus({preventScroll:true}));}

function saveClient(e) {
  e.preventDefault();
  const id = $('cId').value;
  const name = UP($('cName').value.trim());
  const phone = $('cPhone').value.trim();
  if (!name) { toast('Informe o nome do cliente'); return; }
  if (!$('cId').value && normPhone(phone).length < 12) { toast('Confira o número do WhatsApp (com DDD)'); return; }
  if (id) {
    const c = state.clients.find(x => x.id === id);
    c.name = name; c.phone = phone;
    if (cLogoNew !== undefined) c.logo = cLogoNew;
  } else {
    const c = { id: uid(), name, phone, logo: cLogoNew || '', posts: [] };
    state.clients.push(c);
    selId = c.id;
  }
  state.clients.sort((a, b) => a.name.localeCompare(b.name));
  clearClientForm();
  closeDlg('clientDlg');
  saveState().then(() => { renderAll(); toast('Cliente salvo'); });
}
function editClient(id) {
  $('linkGestao200')?.remove();
  if(clientes.some(x=>x.id===state.clients.find(c=>c.id===id)?.ds)){
   const link=document.createElement('button');link.id='linkGestao200';link.className='sec small';link.type='button';link.textContent='Editar cadastro no Gestão';
   link.onclick=()=>{closeDlg('clientDlg');openDS()};$('formTitle').after(link);
  }
  const c = state.clients.find(x => x.id === id);
  $('cId').value = c.id; $('cName').value = c.name; $('cPhone').value = c.phone;
  $('formTitle').textContent = 'Editar cliente';
  $('cDel').classList.remove('hidden');
  $('dsLine').classList.add('hidden');
  $('cName').readOnly = $('cPhone').readOnly = !!c.ds;
  $('cName').title = $('cPhone').title = c.ds ? 'Vem do DS Gestão — altere lá' : '';
  cLogoNew = undefined; paintLogoPrev();
  $('clientDlg').showModal();
}
function clearClientForm() { $('linkGestao200')?.remove();
  $('cId').value = ''; $('cName').value = ''; $('cPhone').value = '';
  $('formTitle').textContent = 'Novo cliente';
  $('cDel').classList.add('hidden');
  $('dsLine').classList.remove('hidden');
  $('cName').readOnly = $('cPhone').readOnly = false; $('cName').title = $('cPhone').title = '';
  cLogoNew = undefined; paintLogoPrev();
}
async function deleteClient(id) {
  const c = state.clients.find(x => x.id === id);
  if (!confirm(`Excluir o cliente "${c.name}" e todas as artes dele? Isso não pode ser desfeito.`)) return;
  const pasta = ((c.posts.find(p => p.file) || {}).file || '').split('/')[0];
  for (const p of c.posts) if (p.hasImage) await dropImage(p);
  if (pasta && autoDir) { try { await autoDir.removeEntry(pasta, { recursive: true }); } catch (e) {} }
  if (c.ds) { const ig = dsIgn(); ig.push(c.ds); try { localStorage.setItem('rp_ds_ign', JSON.stringify(ig)); } catch (e) {} }
  state.clients = state.clients.filter(x => x.id !== id);
  (state.reminders||[]).forEach(r=>{if(r.clientId===id){r.clientId='';r.u=Date.now();}});
  selId = null;
  await saveState();
  renderAll();
  toast('Cliente excluído');
}

/* ============ artes ============ */
async function addPost() {
  const c = state.clients.find(x => x.id === $('pClient').value) || current(); if (!c || addBusy) return;
  const date = $('pDate').value;
  const status = $('pStatus').value;
  const file = $('pFile').files[0];
  if (!isISO(date)) { toast('Informe a data da postagem'); return; }
  addBusy = true; $('addBtn').disabled = true;
  try {
    let img = null;
    if (file) {
      try { img = await compressImage(file); }
      catch (e) { toast('Não consegui abrir essa imagem'); return; }
    }
    const p = { id: uid(), date, status, hasImage: false, w: img ? img.w : 1080, h: img ? img.h : 1440, obs: sortear(status), custom: false };
    p.format=$('fmt210').value;
    if(img&&!(await duplicate210(c,img.data)))return;
    if(img)await setImage(p,img.data);
    c.posts.push(p);
    range = { start: date.slice(0, 7) + '-01', end: monthEnd(date.slice(0, 7)) };
    await saveState();log210('Nova arte · '+c.name+' · '+fmtDate(date));
    $('addDlg').close(); setDropPrev(null);
    renderAll();
    toast('Arte adicionada');
  } finally { addBusy = false; $('addBtn').disabled = false; }
}
function setStatus(pid, val) {
  const p = current().posts.find(x => x.id === pid);
  if(!p||!Object.hasOwn(statuses210,val))return;
  p.status = val;
  if (!p.custom) p.obs = sortear(val);
  log210('Estado · '+current().name+' · '+fmtDate(p.date)+' · '+statusLabel(val));saveState().then(renderAll);
}
async function deletePost(pid) {
  if (!confirm('Excluir esta arte?')) return;
  const c = current();
  const p = c.posts.find(x => x.id === pid);
  if (p && p.hasImage) await dropImage(p);for(const slide of p?.slides||[])await dropImage(slide);
  c.posts = c.posts.filter(x => x.id !== pid);
  await saveState();
  renderAll();
  toast('Arte excluída');
}

/* editar uma arte */
function openEdit(pid) {
  const owner=state.clients.find(c=>c.posts.some(x=>x.id===pid)); const p=owner&&owner.posts.find(x=>x.id===pid); if (!p) return;
  const clientSelect=$('eClient');clientSelect.innerHTML=state.clients.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');clientSelect.value=owner.id;
  editId = pid;
  $('eDate').value = p.date;
  $('eStatus').value = p.status;$('efmt210').value=p.format||'Feed';
  $('eFile').value = '';
  $('eObs').maxLength=2200;$('eObs').value = obsDe(p);
  editObsInitial = $('eObs').value;
  $('eInfo').textContent = p.hasImage ? 'A imagem atual fica se você não escolher outra.' : 'Esta arte não tem imagem.';
  $('use210')?.remove();
  const notes=DS130.get('pro',{}).legendas210?.['c'+owner.id]||[];
  if(notes.length){const choice=el210('select');choice.id='use210';choice.add(new Option('Usar legenda da biblioteca',''));notes.forEach(t=>choice.add(new Option(t.slice(0,75),t)));choice.onchange=()=>{if(choice.value)$('eObs').value=choice.value};$('eObs').before(choice)}
  $('editDlg').showModal();
}
function eSortear() { $('eObs').value = sortear($('eStatus').value); }
async function saveEdit(e) {
  e.preventDefault();
  const c = state.clients.find(x=>x.posts.some(p=>p.id===editId)); const p = c && c.posts.find(x => x.id === editId); if (!p) return;
  const target=state.clients.find(x=>x.id===$('eClient').value)||c;
  const date = $('eDate').value;
  if (!isISO(date)) { toast('Informe a data'); return; }
  const novoStatus = $('eStatus').value;
  const obs = $('eObs').value.trim();
  const file = $('eFile').files[0];
  if (file) {
    try {
      const img = await compressImage(file);
      if(!await duplicate210(target,img.data,p.id))return;
      p.w = img.w; p.h = img.h;
      await setImage(p, img.data);
    } catch (err) { toast('Não consegui abrir essa imagem'); return; }
  }
  p.date = date;
  if (obs !== editObsInitial) {
    if (obs) { p.obs = obs; p.custom = true; }
    else { p.obs = sortear(novoStatus); p.custom = false; }
  } else if (!p.custom && novoStatus !== p.status) {
    p.obs = sortear(novoStatus);
  }
  p.status = novoStatus;p.format=p.slides?.length?'Carrossel':$('efmt210').value;
  if(target.id!==c.id){c.posts=c.posts.filter(x=>x.id!==p.id);target.posts.push(p);p.u=Date.now();}
  $('editDlg').close();
  await saveState();
  renderAll();
  toast('Arte atualizada');
}

/* adicionar várias artes de uma vez */
function startBulk(files) {
  if (!files.length) return;
  bulkClientId=$('pClient').value||current()?.id||null;
  const base = isISO($('pDate').value) ? $('pDate').value : hoje;
  const status = $('pStatus').value;
  bulkItems.splice(0,bulkItems.length,...[...files].map(f => ({ file: f, url: URL.createObjectURL(f), date: base, status })));
  renderBulk();
  $('carousel210').checked=false;$('bulkDlg').showModal();
}
function renderBulk() {
  $('bulkList').innerHTML = bulkItems.map((it, i) => `
    <div class="bulk-row">
      <img src="${it.url}" alt="">
      <div class="fname">${esc(it.file.name)}</div>
      <input type="date" value="${it.date}" onchange="const {bulkItems}=this.getRootNode().host.actions;bulkItems[${i}].date=this.value">
      <select onchange="const {bulkItems}=this.getRootNode().host.actions;bulkItems[${i}].status=this.value">
        ${options210(it.status)}
      </select>
    </div>`).join('');
}
function clearBulk() {
  bulkItems.forEach(it => URL.revokeObjectURL(it.url));
  bulkItems.length=0;
}
function cancelBulk() { clearBulk(); $('bulkDlg').close(); }
async function saveBulk() {
  const c = state.clients.find(x=>x.id===bulkClientId)||current(); if (!c) return;
  if(lockBulk210)return;
  if($('carousel210').checked)return carousel210(c);
  lockBulk210=true;try{
  const items = bulkItems.slice();
  let ok = 0, falhas = 0, primeira = null;
  for (const it of items) {
    if (!isISO(it.date)) { falhas++; continue; }
    try {
      const img = await compressImage(it.file);
      const p = { id: uid(), date: it.date, status: it.status, hasImage: false, w: img.w, h: img.h, obs: sortear(it.status), custom: false };
      if(!await duplicate210(c,img.data)){falhas++;continue}
      p.format=$('fmt210').value;
      await setImage(p, img.data);
      c.posts.push(p);
      ok++;
      if (!primeira || it.date < primeira) primeira = it.date;
    } catch (e) { falhas++; }
  }
  clearBulk();
  $('bulkDlg').close();
  if (primeira) range = { start: primeira.slice(0, 7) + '-01', end: monthEnd(primeira.slice(0, 7)) };
  await saveState();
  renderAll();
  toast(`${ok} arte(s) adicionada(s)` + (falhas ? `, ${falhas} ignoradas ou com erro` : ''));}finally{lockBulk210=false}
}

/* ============ período (calendário) ============ */
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const monthLabel = ym => { const [y, m] = ym.split('-').map(Number); return cap(new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })); };
const isFullMonth = () => { const ym = range.start.slice(0, 7); return range.start === ym + '-01' && range.end === monthEnd(ym); };
const KD = `onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}"`;
const wkStart = iso => { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(y, m - 1, d); dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7)); return isoLocal(dt); };
const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return isoLocal(new Date(y, m - 1, d + n)); };
const quando = iso => { const n = Math.round((new Date(iso + 'T00:00') - new Date(hoje + 'T00:00')) / 864e5); return n <= 0 ? 'hoje' : n === 1 ? 'amanhã' : `em ${n} dias`; };
const dotHTML = p => `<span class="dot ${p.status}" title="${statusLabel(p.status)}">${p.status === 'postada' ? I.check : I.clock}</span>`;
function shiftMonth(n) {
  const [y, m] = range.start.slice(0, 7).split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  const ym = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  range = { start: ym + '-01', end: monthEnd(ym) };
  calOpen = false; calPending = null;
  renderPeriod();
}
function setView(v) { try { localStorage.setItem('rp_view', v); } catch (e) {} renderPeriod(); }
function setFlt(f) { flt = f; renderPeriod(); }

function thumbHTML(p, i) {
  const im = imgOf(p);
  return `<div class="th${p.status === 'agendada' ? ' ag' : ''}" role="button" tabindex="0" ${KD} onclick="const {openPost}=this.getRootNode().host.actions;openPost('${p.id}')" aria-label="Arte de ${fmtDate(p.date)}, ${statusLabel(p.status)}" style="animation-delay:${Math.min(i, 14) * 28}ms">
    <div class="th-art">${im ? `<img loading="lazy" decoding="async" src="${im}" alt="">` : '<span class="noimg">'+(p.hasImage?'Imagem pendente':'Sem imagem')+'</span>'}</div>
    <div class="th-meta"><span class="dt">${fmtDate(p.date).slice(0,5)}</span><span class="th-status">${dotHTML(p)}<span>${esc(statusLabel(p.status))}</span></span></div></div>`;
}
function feedHTML(posts, enter) {
  const semanas = new Set(posts.map(p => wkStart(p.date)));
  let html = '', atual = null;
  posts.forEach((p, i) => {
    const w = wkStart(p.date);
    if (semanas.size > 1 && w !== atual) {
      atual = w;
      const a = w < range.start ? range.start : w, b = addDays(w, 6) > range.end ? range.end : addDays(w, 6);
      const n = posts.filter(x => wkStart(x.date) === w).length;
      html += `<div class="wk">${fmtDate(a).slice(0, 5)} a ${fmtDate(b).slice(0, 5)} · ${n} ${n === 1 ? 'arte' : 'artes'}</div>`;
    }
    html += thumbHTML(p, i);
  });
  return `<div class="feed${enter ? ' enter' : ''}">${html}</div>`;
}
function monthCalHTML(c) {
  const ym = range.start.slice(0, 7);
  const [y, m] = ym.split('-').map(Number);
  const first = new Date(y, m - 1, 1).getDay();
  const dias = new Date(y, m, 0).getDate();
  const byDay = {};
  c.posts.filter(p => p.date.startsWith(ym) && (flt === 'todas' || p.status === flt))
    .sort((a, b) => a.date.localeCompare(b.date)).forEach(p => (byDay[p.date] = byDay[p.date] || []).push(p));
  let cells = '';
  for (let i = 0; i < first; i++) cells += '<span class="mc-pad"></span>';
  for (let d = 1; d <= dias; d++) {
    const iso = `${ym}-${pad(d)}`;
    const list = byDay[iso] || [];
    const today = iso === hoje ? ' today' : '';
    if (list.length) {
      const p = list[0], im = imgOf(p);
      const out = iso >= range.start && iso <= range.end ? '' : ' out';
      cells += `<div class="mc has${today}${out}" role="button" tabindex="0" ${KD} onclick="const {openPost}=this.getRootNode().host.actions;openPost('${p.id}')" aria-label="Dia ${d}: ${list.length} ${list.length === 1 ? 'arte' : 'artes'}">
        ${im ? `<img src="${im}" alt="">` : ''}<b>${d}</b>${list.length > 1 ? `<em>+${list.length - 1}</em>` : ''}${dotHTML(p)}</div>`;
    } else {
      cells += `<button type="button" class="mc add${today}" onclick="const {openAdd}=this.getRootNode().host.actions;openAdd('${iso}')" aria-label="Adicionar arte no dia ${d}"><b>${d}</b><span>${I.plus}</span></button>`;
    }
  }
  const wk = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(w => `<span>${w}</span>`).join('');
  return `<div class="mcal"><div class="mc-week">${wk}</div><div class="mc-grid">${cells}</div></div>`;
}
function emptyPosts(total, label) {
  return total
    ? `<div class="empty"><strong>Nenhuma arte ${statusLabel(flt).toLowerCase()} neste período</strong><button class="sec small" onclick="const {setFlt}=this.getRootNode().host.actions;setFlt('todas')">Ver todas</button></div>`
    : `<div class="empty"><strong>Nenhuma arte em ${esc(label)}</strong><span>Adicione a primeira ou escolha outro mês.</span><button onclick="const {openAdd}=this.getRootNode().host.actions;openAdd()">${I.plus}Adicionar arte</button></div>`;
}
function renderPeriod() {
  const c = current(); if (!c) return;
  const all = getPosts(c);
  const nP = all.filter(p => p.status === 'postada').length, nA = all.filter(p=>p.status==='agendada').length;
  const prox = c.posts.filter(p => p.status === 'agendada' && p.date >= hoje).sort((a, b) => a.date.localeCompare(b.date))[0];
  const view = localStorage.getItem('rp_view') === 'cal' ? 'cal' : 'grid';
  const label = isFullMonth() ? monthLabel(range.start.slice(0, 7)) : `${fmtDate(range.start).slice(0, 5)} a ${fmtDate(range.end)}`;
  const CHIPI = { todas: ['Total de artes', 'Artes do período', I.grid, 'Ver todas'], postada: ['Publicadas', 'Já publicadas', I.check, 'Ver postadas'], agendada: ['Agendadas', 'Programadas', I.clock, 'Ver agendadas'] };
  const chip = (k, n) => { const [t, sub, ic, ft] = CHIPI[k]; return `<button type="button" class="chip" aria-pressed="${flt === k}" aria-label="${ft}: ${n}" onclick="const {setFlt}=this.getRootNode().host.actions;setFlt('${k}')"><span class="ct"><span class="ci">${ic}</span><span class="cn"><strong>${t}</strong><small>${sub}</small></span></span><b>${n}</b></button>`; };
  const wd = [0, 0, 0, 0, 0, 0, 0];
  all.forEach(p => { const [y, m, d] = p.date.split('-').map(Number); wd[(new Date(y, m - 1, d).getDay() + 6) % 7]++; });
  const wmax = Math.max(...wd, 1), wtop = wd.indexOf(Math.max(...wd));
  const bars = wd.map((n, i) => `<div class="bar${n && i === wtop ? ' top' : ''}" title="${n} ${n === 1 ? 'arte' : 'artes'}"><i style="height:${n / wmax * 100}%">${n ? `<em>${n}</em>` : ''}</i></div>`).join('');
  const blab = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((l, i) => `<span class="${wd[i] && i === wtop ? 'top' : ''}">${l}</span>`).join('');
  const pct = all.length ? Math.round(nP / all.length * 100) : 0;
  $('periodBox').innerHTML = `
    <div class="tbar">
      <div class="mnav">
        <button class="sec icon" onclick="const {shiftMonth}=this.getRootNode().host.actions;shiftMonth(-1)" aria-label="Mês anterior">${I.prev}</button>
        <button class="mlabel" onclick="const {toggleCal}=this.getRootNode().host.actions;toggleCal()" aria-expanded="${calOpen}" title="Escolher outro período">${esc(label)}</button>
        <button class="sec icon" onclick="const {shiftMonth}=this.getRootNode().host.actions;shiftMonth(1)" aria-label="Próximo mês">${I.next}</button>
      </div>
      <div class="seg" role="tablist" aria-label="Modo de exibição">
        <button role="tab" aria-selected="${view === 'grid'}" onclick="const {setView}=this.getRootNode().host.actions;setView('grid')" title="Grade">${I.grid}<span>Grade</span></button>
        <button role="tab" aria-selected="${view === 'cal'}" onclick="const {setView}=this.getRootNode().host.actions;setView('cal')" title="Calendário">${I.cal}<span>Calendário</span></button>
      </div>
    </div>`;
  $('ovBox').innerHTML = `<div class="chips">${chip('todas', all.length)}${chip('postada', nP)}${chip('agendada', nA)}</div>`;
  filters210(all);
  const insightsOpen = !!$('insightsBox').querySelector('details[open]');
  $('insightsBox').innerHTML = all.length ? `<details class="rp-insights"${insightsOpen ? ' open' : ''}><summary><span><i class="ti ti-chart-bar du-icon" aria-hidden="true"></i>Progresso e ritmo</span><i class="ti ti-chevron-down du-icon" aria-hidden="true"></i></summary><div class="ov2">
      <div class="gp">
        <div class="gp-top"><div><h3>Progresso</h3><div class="small">${esc(label)}</div></div></div>
        <div class="rp-progress-summary"><div class="rp-ring" style="--rp-p:${nP / all.length * 100}%" role="img" aria-label="${pct}% publicadas"><span>${pct}%<small>publicadas</small></span></div><div class="bigpct"><small><i class="rp-key published"></i> ${nP} publicadas</small><small><i class="rp-key scheduled"></i> ${nA} agendadas</small><small class="rp-total">${all.length} artes no período</small></div></div>
        <div class="prog" role="img" aria-label="${nP} de ${all.length} postadas"><i class="ok" style="width:${nP / all.length * 100}%"></i><i class="ag" style="width:${nA / all.length * 100}%"></i></div>
        ${prox ? `<button type="button" class="next" onclick="const {openPost}=this.getRootNode().host.actions;openPost('${prox.id}')"><span class="nt">${imgOf(prox) ? `<img src="${imgOf(prox)}" alt="">` : ''}</span><span class="tx"><strong>Próxima postagem</strong><span>${fmtDate(prox.date)}</span></span><span class="when">${quando(prox.date)}</span></button>` : ''}
      </div>
      <div class="gp">
        <div class="gp-top"><div><h3>Ritmo de publicação</h3><div class="small">Artes por dia da semana</div></div></div>
        <div class="rp-chart"><div class="rp-chart-grid" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="bars" role="img" aria-label="Artes por dia da semana: ${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map((d,i)=>d+': '+wd[i]).join(', ')}">${bars}</div></div>
        <div class="bar-l">${blab}</div>
      </div>
    </div></details>` : '';
  $('calBox').innerHTML = calOpen ? calHTML(c) : '';
  const key = c.id + '|' + range.start + '|' + range.end + '|' + view;
  const enter = key !== lastKey; lastKey = key;
  const posts = all.filter(p => flt === 'todas' || p.status === flt);
  $('postsBox').innerHTML = view === 'cal'
    ? monthCalHTML(c)
    : posts.length ? feedHTML(posts, enter) : emptyPosts(all.length, label);
}
function calHTML(c) {
  const [y, m] = calView.split('-').map(Number);
  const primeiro = new Date(y, m - 1, 1).getDay();
  const dias = new Date(y, m, 0).getDate();
  const comArte = new Set(c.posts.map(p => p.date));
  let cells = '';
  for (let i = 0; i < primeiro; i++) cells += '<span></span>';
  for (let d = 1; d <= dias; d++) {
    const iso = `${calView}-${pad(d)}`;
    const cls = ['dia'];
    if (iso === hoje) cls.push('hoje');
    if (iso >= range.start && iso <= range.end) cls.push('faixa');
    if (iso === range.start) cls.push('ini');
    if (iso === range.end) cls.push('fim');
    if (comArte.has(iso)) cls.push('tem');
    cells += `<button type="button" class="${cls.join(' ')}" onclick="const {calPick}=this.getRootNode().host.actions;calPick('${iso}')">${d}</button>`;
  }
  const nomeMes = monthLabel(calView);
  return `<div class="calendar">
    <div class="cal-head">
      <button class="sec small" onclick="const {calNav}=this.getRootNode().host.actions;calNav(-1)" aria-label="Mês anterior">‹</button>
      <strong>${nomeMes}</strong>
      <button class="sec small" onclick="const {calNav}=this.getRootNode().host.actions;calNav(1)" aria-label="Próximo mês">›</button>
    </div>
    <div class="cal-week"><span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span></div>
    <div class="cal-grid">${cells}</div>
    <div class="row" style="margin-top:12px;justify-content:space-between">
      <span class="small">${calPending ? 'Agora toque no dia final' : 'Período personalizado: toque no dia inicial e depois no final'}</span>
      <button class="sec small" onclick="const {calMonthRange}=this.getRootNode().host.actions;calMonthRange()">Mês inteiro</button>
    </div>
  </div>`;
}
function toggleCal() { calOpen = !calOpen; calPending = null; calView = range.start.slice(0, 7); renderPeriod(); }
function calNav(n) {
  const [y, m] = calView.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  calView = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  renderPeriod();
}
function calPick(iso) {
  if (!calPending) { calPending = iso; range = { start: iso, end: iso }; }
  else {
    let a = calPending, b = iso;
    if (a > b) [a, b] = [b, a];
    range = { start: a, end: b };
    calPending = null; calOpen = false;
  }
  renderPeriod();
}
function calMonthRange() {
  range = { start: calView + '-01', end: monthEnd(calView) };
  calPending = null; calOpen = false;
  renderPeriod();
}

/* ============ detalhe do cliente ============ */
function renderDetail() {
  const box = $('detail');
  const c = current();
  if (!c) {
    box.hidden=state.clients.length>0;
    box.innerHTML = state.clients.length
      ? ''
      : `<div class="empty big"><strong>Cadastre seu primeiro cliente</strong><span>Depois é só adicionar as artes e gerar o relatório em PDF.</span>
           <div class="row" style="justify-content:center"><button onclick="const {openNewClient}=this.getRootNode().host.actions;openNewClient()">${I.plus}Novo cliente</button><button class="sec" onclick="const {$}=this.getRootNode().host.actions;$('importFile').click()">Importar backup</button></div></div>`;
    return;
  }
  box.hidden=false;
  const capa = c.posts.filter(p => imgOf(p)).sort((a, b) => b.date.localeCompare(a.date))[0];
  box.innerHTML = `
    <div class="chead cover${capa ? '' : ' plain'}">
      <button class="icon ghost back" onclick="const {backToList}=this.getRootNode().host.actions;backToList()" aria-label="Voltar para clientes">${I.back}</button>
      ${avatarHTML(c, 'lg')}
      <div class="ctitle"><h2>${esc(c.name)}</h2><div class="small"><i class="ti ti-brand-whatsapp du-icon" aria-hidden="true"></i>${esc(c.phone)}</div></div>
      <button class="sec small rp-edit-client" onclick="const {editClient}=this.getRootNode().host.actions;editClient('${c.id}')" aria-label="Editar cliente"><i class="ti ti-edit du-icon" aria-hidden="true"></i><span>Editar</span></button>
    </div>
    <div id="periodBox"></div>
    <div id="calBox"></div>
    <div id="ovBox"></div>
    <div class="sec-h"><h3>Artes do período</h3><button type="button" class="sec small" id="feed202">Prévia do feed</button></div>
    <div id="postsBox"></div>
    <div id="insightsBox"></div>
    <div class="actbar" role="group" aria-label="Ações do cliente">
      <button class="act primary" onclick="const {openAdd}=this.getRootNode().host.actions;openAdd()">${I.plus}<span>Nova arte</span></button>
      <span class="sp"></span>
      <button class="act sec" onclick="const {showPreview}=this.getRootNode().host.actions;showPreview()">${I.eye}<span>Prévia</span></button>
      <button class="act sec" onclick="const {downloadPDF}=this.getRootNode().host.actions;downloadPDF()">${I.down}<span>PDF</span></button>
      <button class="act" onclick="const {sendWhats}=this.getRootNode().host.actions;sendWhats()">${I.send}<span class="l-long">Enviar no WhatsApp</span><span class="l-short">WhatsApp</span></button>
    </div>`;
  $('feed202').onclick=()=>profile210(c);tools210(c);
  renderPeriod();
}

/* ============ PDF (mesmo usado na prévia, no download e no WhatsApp) ============ */
function buildPDF(c, posts) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, M = 14, GAP = 6, COLS = 3, CW = (W - 2 * M - (COLS - 1) * GAP) / COLS;
  const IH = 62, ROW = IH + 19 + 4, LIM = 282, TOP2 = 21;
  const INK = [20, 20, 22], MUTED = [110, 110, 118], LINE = [228, 228, 232], MAT = [245, 245, 247];
  const VERDE = [163, 108, 12], AZUL = [96, 96, 106], BAR_AG = [190, 190, 198];
  const postadas = posts.filter(p => p.status === 'postada').length;
  const agendadas = posts.filter(p=>p.status==='agendada').length;
  const periodo = isFullMonth() ? monthLabel(range.start.slice(0, 7)) : periodoLabel();
  const plural = (n, a, b) => `${n === 1 ? a : b}`;

  const faixa = () => {
    [[240, 180, 55], [163, 108, 12], [20, 20, 22], [20, 20, 22]].forEach((cor, i) => { doc.setFillColor(...cor); doc.rect(i * W / 4, 0, W / 4 + 0.2, 3, 'F'); });
  };
  const novaPagina = () => {
    doc.addPage(); faixa();
    doc.setFont(undefined, 'bold'); doc.setFontSize(9); doc.setTextColor(...INK);
    doc.text(c.name, M, 12);
    doc.setFont(undefined, 'normal'); doc.setTextColor(...MUTED);
    doc.text(`${(pdf210[c.id]?.title||'Relatório de postagens').slice(0,34)} · ${periodo}`, W - M, 12, { align: 'right' });
    doc.setDrawColor(...LINE); doc.setLineWidth(0.25); doc.line(M, 15.5, W - M, 15.5);
  };

  /* ---------- capa da primeira página ---------- */
  faixa();
  const temLogo = !!c.logo;
  const nx = temLogo ? M + 21 : M;
  if (temLogo) {
    try { doc.addImage(c.logo, 'JPEG', M, 10, 17, 17); } catch (e) {}
    doc.setDrawColor(...LINE); doc.setLineWidth(0.25); doc.roundedRect(M, 10, 17, 17, 1.5, 1.5, 'S');
  }
  if (LOGO_PNG) { try { doc.addImage(LOGO_PNG, 'PNG', W - M - 15, 10, 15, 15); } catch (e) {} }
  doc.setFont(undefined, 'bold'); doc.setFontSize(19); doc.setTextColor(...INK);
  let nome = doc.splitTextToSize(c.name, W - M - 15 - 6 - nx);
  if (nome.length > 2) { nome = nome.slice(0, 2); nome[1] = nome[1].replace(/\s*\S*$/, '') + '…'; }
  doc.text(nome, nx, 18.5, { lineHeightFactor: 1.15 });
  const yn = 18.5 + (nome.length - 1) * 7.6;
  doc.setFont(undefined, 'normal'); doc.setFontSize(10.5); doc.setTextColor(...MUTED);
  doc.text(`${(pdf210[c.id]?.title||'Relatório de postagens').slice(0,34)} · ${periodo}`, nx, yn + 7);

  // números do período
  const sy = Math.max(yn + 7, 28) + 14;
  const stat = (x, n, rot, cor) => {
    doc.setFont(undefined, 'bold'); doc.setFontSize(22); doc.setTextColor(...cor);
    doc.text(String(n), x, sy);
    doc.setFont(undefined, 'normal'); doc.setFontSize(9.5); doc.setTextColor(...MUTED);
    doc.text(rot, x, sy + 5.5);
  };
  stat(M, posts.length, plural(posts.length, 'arte', 'artes'), INK);
  stat(M + 42, postadas, plural(postadas, 'postada', 'postadas'), VERDE);
  stat(M + 84, agendadas, plural(agendadas, 'agendada', 'agendadas'), AZUL);
  if (posts.length) {
    const bx = M, bw = W - 2 * M, by = sy + 11;
    doc.setFillColor(...MAT); doc.roundedRect(bx, by, bw, 2.4, 1.2, 1.2, 'F');
    const wv = bw * postadas / posts.length;
    if (postadas) { doc.setFillColor(...VERDE); doc.roundedRect(bx, by, Math.max(wv, 2.4), 2.4, 1.2, 1.2, 'F'); }
    if (agendadas) { doc.setFillColor(...BAR_AG); doc.roundedRect(bx + wv, by, bw*agendadas/posts.length, 2.4, 1.2, 1.2, 'F'); if (postadas) { doc.setFillColor(255, 255, 255); doc.rect(bx + wv - 0.4, by, 0.8, 2.4, 'F'); } }
  }

  if (!posts.length) {
    doc.setFont(undefined, 'normal'); doc.setFontSize(12); doc.setTextColor(...MUTED);
    doc.text('Nenhuma arte neste período.', M, sy + 28);
  }

  /* ---------- grade de artes ---------- */
  let y = sy + 22;
  posts.forEach((p, k) => {
    const col = k % COLS;
    if (col === 0 && k > 0) y += ROW;
    if (col === 0 && y + ROW > LIM) { novaPagina(); y = TOP2; }
    const x = M + col * (CW + GAP);
    const cor = p.status === 'postada' ? VERDE : AZUL;

    // imagem inteira (sem cortar) sobre um fundo claro
    doc.setFillColor(...MAT); doc.roundedRect(x, y, CW, IH, 2, 2, 'F');
    const im = imgOf(p);
    if (im) {
      const s = Math.min((CW - 2) / pw(p), (IH - 2) / ph(p));
      const iw = pw(p) * s, ih = ph(p) * s;
      try { doc.addImage(im, 'JPEG', x + (CW - iw) / 2, y + (IH - ih) / 2, iw, ih); } catch (e) {}
    } else {
      doc.setFont(undefined, 'normal'); doc.setFontSize(8.5); doc.setTextColor(...MUTED);
      doc.text('sem imagem', x + CW / 2, y + IH / 2, { align: 'center' });
    }
    // número da arte
    doc.setFillColor(...INK); doc.roundedRect(x + 2, y + 2, 8.5, 4.8, 1.3, 1.3, 'F');
    doc.setFont(undefined, 'bold'); doc.setFontSize(7.5); doc.setTextColor(255);
    doc.text(String(k + 1).padStart(2, '0'), x + 6.25, y + 5.5, { align: 'center' });

    // data e status
    const ty = y + IH + 5.4;
    doc.setFont(undefined, 'bold'); doc.setFontSize(9.5); doc.setTextColor(...INK);
    doc.text(fmtDate(p.date), x, ty);
    doc.setFontSize(8.5); doc.setTextColor(...cor);
    const rot = (p.format||'Feed')+' / '+statusLabel(p.status);doc.setFontSize(7);
    doc.text(rot, x + CW, ty, { align: 'right' });
    doc.setFillColor(...cor); doc.circle(x + CW - doc.getTextWidth(rot) - 2.6, ty - 1.05, 1.05, 'F');

    // observação (até 3 linhas)
    doc.setFont(undefined, 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
    let lines = doc.splitTextToSize(pdf210[c.id]?.hide?'':obsDe(p), CW);
    if (lines.length > 3) { lines = lines.slice(0, 3); lines[2] = lines[2].replace(/\s*\S*$/, '') + '…'; }
    doc.text(lines, x, ty + 4.8, { lineHeightFactor: 1.3 });
  });

  /* ---------- rodapé em todas as páginas ---------- */
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setDrawColor(...LINE); doc.setLineWidth(0.25); doc.line(M, 286, W - M, 286);
    doc.setFont(undefined, 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
    doc.text('Dagner Santos - Design', M, 291.5);
    doc.text(`Página ${i} de ${total}`, W - M, 291.5, { align: 'right' });
  }
  return doc;
}

function fileName(c) {
  return `Relatorio_${c.name.replace(/[^\p{L}\d]+/gu, '_')}_${range.start}_a_${range.end}.pdf`;
}
async function downloadPDF() {
  try{await Promise.all([window.pdf210Ready(),logoToPNG()])}catch(e){toast(e.message);return}
  if(!alive())return;
  if(current()&&report210(current()).some(p=>p.hasImage&&!imgOf(p))&&!confirm('Há fotos ausentes. Continuar com o PDF incompleto?'))return;
  const c = current(); if (!c) return;
  try { buildPDF(c, report210(c)).save(fileName(c)); toast('PDF salvo na pasta de Downloads'); }
  catch (e) { toast('Não consegui gerar o PDF. Verifique a conexão e tente de novo.'); }
}
async function showPreview() {
  try{await Promise.all([window.pdf210Ready(),logoToPNG()])}catch(e){toast(e.message);return}
  if(!alive())return;
  if(current()&&report210(current()).some(p=>p.hasImage&&!imgOf(p))&&!confirm('Há fotos ausentes. Continuar com o PDF incompleto?'))return;
  const c = current(); if (!c) return;
  let doc;
  try { doc = buildPDF(c, report210(c)); }
  catch (e) { toast('Não consegui gerar a prévia. Verifique a conexão.'); return; }
  if (previewURL) URL.revokeObjectURL(previewURL);
  previewURL = URL.createObjectURL(doc.output('blob'));
  $('pvBody').innerHTML = `<iframe class="pv" src="${previewURL}" title="Prévia do PDF"></iframe>`;
  $('pvOpen').href = previewURL;
  if (!$('pvDlg').open) $('pvDlg').showModal();
}
function closePreview() {
  if (previewURL) { URL.revokeObjectURL(previewURL); previewURL = null; }
  $('pvBody').innerHTML = '';
  if ($('pvDlg').open) $('pvDlg').close();
}
async function sendWhats() {
  try{await Promise.all([window.pdf210Ready(),logoToPNG()])}catch(e){toast(e.message);return}
  if(!alive())return;
  if(current()&&report210(current()).some(p=>p.hasImage&&!imgOf(p))&&!confirm('Há fotos ausentes. Continuar com o PDF incompleto?'))return;
  const c = current(); if (!c) return;
  const posts = report210(c);
  try { buildPDF(c, posts).save(fileName(c)); }
  catch (e) { toast('Não consegui gerar o PDF. Verifique a conexão.'); return; }
  const postadas = posts.filter(p => p.status === 'postada').length;
  const msg = `Olá, ${c.name}! Segue o relatório de postagens de ${periodoLabel()}: ` +
    `${posts.length} arte(s), sendo ${postadas} postada(s) e ${posts.filter(p=>p.status==='agendada').length} agendada(s) e ${posts.filter(p=>p.status==='confirmar').length} a confirmar. ` +
    `Em anexo o PDF com as imagens.`;
  window.open(`https://wa.me/${normPhone(c.phone)}?text=${encodeURIComponent(msg)}`, '_blank');
  toast('PDF salvo. Anexe o arquivo na conversa do WhatsApp.');
}

/* ============ importar / exportar ============ */
/* ============ integração com o DS Gestão ============ */
const dsIgn = () => { try { return JSON.parse(localStorage.getItem('rp_ds_ign') || '[]'); } catch (e) { return []; } };
const dsUrl = () => { try { return localStorage.getItem('rp_ds_url') || ''; } catch (e) { return ''; } };
function openDS(){const c=current();switchTab('clientes');if(c?.ds&&clientes.some(x=>x.id===c.ds))openModal(c.ds)}
let dsBusy = false, dsLast = 0;
async function dsPull(force) {
  if (!alive()||dsBusy || !RPSync) return;
  if (!force && Date.now()-dsLast<2000) return;
  const cx = RPSync.client();
  if (!cx) { if (force) toast('Entre na conta em "Sincronizar" para ler os clientes do DS Gestão'); return; }
  dsBusy = true;
  try {
    const r={data:clientes.map(x=>({...x,logo_url:x.logoUrl}))};
    if (r.error) throw r.error;
    dsLast = Date.now();
    const ign = new Set(dsIgn());
    let novos = 0, ligados = 0, atual = 0;
    const logos = [];
    for (const d of (r.data || [])) {
      const name = UP(String(d.empresa || d.responsavel || '').trim().slice(0, 120));
      const phone = String(d.telefone || '').trim().slice(0, 40);
      if (!name) continue;
      let c = state.clients.find(x => x.ds === d.id);
      if (!c) {
        const same=state.clients.filter(x=>!x.ds && x.name.toLowerCase()===name.toLowerCase() && (!x.phone||!phone||normPhone(x.phone)===normPhone(phone)));
        if(same.length===1)c=same[0];
        if (c) { c.ds = d.id; ligados++; }
      }
      if (!c) {
        if (ign.has(d.id) || (d.status && d.status !== 'ativo')) continue;
        c = { id: d.id, name, phone, ds: d.id, logo: '', posts: [] };
        state.clients.push(c); novos++;
      } else if (c.name !== name || (phone && c.phone !== phone)) {
        c.name = name; if (phone) c.phone = phone; atual++;
      }
      if (!c.logo && d.logo_url) logos.push({ c, url: d.logo_url });
    }
    let index200=0;
    await Promise.all(Array.from({length:Math.min(5,logos.length)},async()=>{
      while(alive()&&index200<logos.length){
        const t=logos[index200++];
        try{const resp=await fetch(t.url,{mode:'cors',signal:AbortSignal.timeout(5000)});if(resp.ok)t.c.logo=await logoCompress(await resp.blob(),'#ffffff')}catch{}
      }
    }));
    if(!alive())return;
    if (novos || ligados || atual || logos.some(t => t.c.logo)) {
      state.clients.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      await saveState(); renderAll();
    }
    if (force) toast(novos || ligados || atual ? `DS Gestão: ${novos} novo(s), ${ligados} ligado(s), ${atual} atualizado(s)` : 'Clientes já estão em dia com o DS Gestão');
  } catch (e) { if (force) toast('Não foi possível ler o DS Gestão agora'); }
  finally { dsBusy = false; }
}
async function importDS(e) {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!Array.isArray(data.clientes)) throw new Error('formato');
    let novos = 0, repetidos = 0, semTel = 0, logos = 0, falhas = 0;
    const tarefas = [];
    for (const c of data.clientes) {
      const name = UP(String(c?.empresa || c?.responsavel || '').trim().slice(0, 120));
      const phone = String(c?.telefone || '').trim().slice(0, 40);
      if (!name) continue;
      const lu = String(c?.logoUrl || c?.logo_url || '').trim(), ld = String(c?.logoDarkUrl || '').trim();
      const ex = state.clients.find(x =>
        (phone && normPhone(x.phone) && normPhone(x.phone) === normPhone(phone)) ||
        x.name.toLowerCase() === name.toLowerCase());
      let alvo;
      if (ex) { repetidos++; alvo = ex; if (!ex.phone && phone) ex.phone = phone; }
      else { if (!phone) semTel++; alvo = { id: uid(), name, phone, logo: '', posts: [] }; state.clients.push(alvo); novos++; }
      if (!alvo.logo && (lu || ld)) tarefas.push({ alvo, url: lu || ld, bg: lu ? '#ffffff' : '#17171c' });
    }
    if (tarefas.length) toast(`Baixando ${tarefas.length} logo(s)…`);
    let i = 0;
    const worker = async () => {
      while (i < tarefas.length) {
        const t = tarefas[i++];
        try {
          const r = await fetch(t.url, { mode: 'cors' });
          if (!r.ok) throw new Error('http');
          t.alvo.logo = await logoCompress(await r.blob(), t.bg); logos++;
        } catch (err) { falhas++; }
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    state.clients.sort((a, b) => a.name.localeCompare(b.name));
    await saveState();
    renderAll();
    toast(`${novos} cliente(s) novo(s)` +
      (repetidos ? `, ${repetidos} já existiam` : '') +
      (logos ? `, ${logos} logo(s)` : '') +
      (falhas ? `, ${falhas} logo(s) não baixaram` : '') +
      (semTel ? `, ${semTel} sem WhatsApp` : ''));
  } catch (err) {
    toast('Arquivo do DS Gestão inválido. Use o "Backup completo" do sistema.');
  }
}

// backup manual: um .zip com backup.json (dados) e a pasta images/ (uma foto por arte)
async function exportBackup(){return zip210(false)}
async function importBackupFile(e,photosOnly=false) {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    let data, imgs = Object.create(null);
    if (/\.zip$/i.test(f.name)) {
      const entries = readZip(await f.arrayBuffer());
      if (!entries['backup.json']) throw new Error('formato');
      data = JSON.parse(new TextDecoder().decode(entries['backup.json']));
      if(data.versao>=4)await check210(data,entries);
      for(const p of assets210(data))if(entries[path210(p)])imgs[p.id]=await bytesToDataURL(entries[path210(p)]);
      for (const c of data.clients || []) for (const p of (c.posts || [])) {
        if (!p || !safeId(p.id)) continue;
        const k1 = p.file ? 'imagens/' + p.file : null;
        const k2 = 'images/' + p.id + '.jpg';
        const key = k1 && entries[k1] ? k1 : (entries[k2] ? k2 : null);
        if (key) imgs[p.id] = await bytesToDataURL(entries[key]);
      }
    } else {
      data = JSON.parse(await f.text());
    }
    if(data?.payload?.social200){
      const doc=data.payload.social200;
      data={clients:doc.clients,reminders:doc.reminders};
      for(const c of data.clients||[])for(const p of c.posts||[])if(p.hasImage&&safeId(p.id)&&Number.isSafeInteger(doc.imgs?.[p.id])){
        const file=await backend.storage.from('relatpost').download(owner+'/'+p.id+'_'+doc.imgs[p.id]+'.jpg');
        if(!file.error&&file.data)imgs[p.id]=await bytesToDataURL(new Uint8Array(await file.data.arrayBuffer()));
      }
    }
    if(!alive())return;
    if(photosOnly)return await repairPhotos(data,imgs);
    await choose210(data,imgs);
  } catch (err) {
    toast('Arquivo de backup inválido');
  }
}
async function applyBackup(data, imgs) {
  if (!data || !Array.isArray(data.clients)) throw new Error('formato');
  const { state: limpo, skipped } = sanitizeState(data, imgs);
  const files210=assets210(limpo);
  if(skipped||data.clients.some(c=>!safeId(c.id)||c.posts?.some(p=>!safeId(p.id)))||new Set(files210.map(p=>p.id)).size!==files210.length)throw Error('Registros inválidos ou IDs de imagem repetidos.');
  for(const p of files210)if(imgs[p.id]&&!await validImage(imgs[p.id]))throw Error('Imagem inválida');
  if(!alive())return;

  if (!limpo.clients.length&&!limpo.reminders.length) { toast('Nenhum cliente válido neste backup'); return; }
  const missing=files210.filter(p=>!imgs[p.id]&&!imgCache[p.id]).length;
  if(missing){toast('Restauração bloqueada. Faltam '+missing+' imagens. Use Recuperar fotos do ZIP para extrair só as disponíveis.');return}
  if (!confirm(`${missing?missing+' imagem(ns) indisponível(is). ':''}Mesclar ${limpo.clients.length} cliente(s) e ${limpo.reminders.length} lembrete(s)? Publicações existentes serão mantidas e fotos ausentes serão preenchidas.`)) return;
  const ids=new Map(), posts=new Set(state.clients.flatMap(c=>c.posts.map(p=>p.id)));
  for(const c of limpo.clients){
    let dest=state.clients.find(x=>x.id===c.id||(c.ds&&x.ds===c.ds));
    if(!dest){
      const matches=state.clients.filter(x=>x.name===c.name&&(!x.ds||!c.ds)&&(!x.phone||!c.phone||normPhone(x.phone)===normPhone(c.phone)));
      if(matches.length===1)dest=matches[0];
    }
    if(!dest){dest={...c,posts:[]};state.clients.push(dest)}
    ids.set(c.id,dest.id);if(!dest.logo)dest.logo=c.logo;
    if(!dest.ds&&c.ds&&clientes.some(x=>x.id===c.ds))dest.ds=c.ds;
    for(const p of c.posts){
      for(const slide of p.slides||[]){
        if(imgs[slide.id]&&!imgCache[slide.id]&&(!posts.has(p.id)||findPost(p.id)?.slides?.some(x=>x.id===slide.id)))await setImage(slide,imgs[slide.id]);
      }
      if(posts.has(p.id)){
        const existing=findPost(p.id);
        if(existing&&!imgCache[p.id]&&imgs[p.id]&&await validImage(imgs[p.id])&&alive()&&!imgCache[p.id])await setImage(existing,imgs[p.id]);
        continue;
      }
      if(p.hasImage&&imgs[p.id]){await idbSet('img_'+p.id,imgs[p.id]);imgCache[p.id]=imgs[p.id];RPSync.imgDirty(p.id)}
      dest.posts.push(p);posts.add(p.id);
    }
  }
  for(const x of limpo.reminders)if(!state.reminders.some(y=>y.id===x.id))state.reminders.push({...x,clientId:ids.get(x.clientId)||x.clientId});
  selId=null;
  await saveState();
  renderAll();
  const stored=await idbGet('data'),seen=new Set(stored.clients.flatMap(c=>c.posts.map(p=>p.id)));
  let bad=limpo.clients.flatMap(c=>c.posts).filter(p=>!seen.has(p.id)).length;
  for(const p of files210)if(!await validImage(await idbGet('img_'+p.id)))bad++;
  result210(bad?'Revisar restauração':'Restauração conferida',bad?bad+' itens exigem conferência. Registros existentes foram preservados.':'IDs e imagens conferidos no aparelho. As publicações existentes foram preservadas. Confira a sincronização.');
}

const I = {"plus": "<i class=\"ti ti-plus du-icon\" aria-hidden=\"true\"></i>", "back": "<i class=\"ti ti-arrow-left du-icon\" aria-hidden=\"true\"></i>", "prev": "<i class=\"ti ti-chevron-left du-icon\" aria-hidden=\"true\"></i>", "next": "<i class=\"ti ti-chevron-right du-icon\" aria-hidden=\"true\"></i>", "grid": "<i class=\"ti ti-layout-grid du-icon\" aria-hidden=\"true\"></i>", "cal": "<i class=\"ti ti-calendar du-icon\" aria-hidden=\"true\"></i>", "eye": "<i class=\"ti ti-eye du-icon\" aria-hidden=\"true\"></i>", "down": "<i class=\"ti ti-download du-icon\" aria-hidden=\"true\"></i>", "send": "<i class=\"ti ti-brand-whatsapp du-icon\" aria-hidden=\"true\"></i>", "check": "<i class=\"ti ti-check du-icon\" aria-hidden=\"true\"></i>", "clock": "<i class=\"ti ti-clock du-icon\" aria-hidden=\"true\"></i>", "sun": "<i class=\"ti ti-sun du-icon\" aria-hidden=\"true\"></i>", "moon": "<i class=\"ti ti-moon du-icon\" aria-hidden=\"true\"></i>", "more": "<i class=\"ti ti-dots du-icon\" aria-hidden=\"true\"></i>", "x": "<i class=\"ti ti-x du-icon\" aria-hidden=\"true\"></i>", "image": "<i class=\"ti ti-photo du-icon\" aria-hidden=\"true\"></i>"};
/* ============ visual novo: estado e janelas ============ */
let flt = 'todas', postId = null, dropURL = null, stTouched = false, lastKey = '', addBusy = false;

function toggleMenu(f) {
  const m = $('dadosMenu'); if (!m) return;
  const open = typeof f === 'boolean' ? f : m.classList.contains('hidden');
  m.classList.toggle('hidden', !open);
  $('dadosBtn').setAttribute('aria-expanded', String(open));
}
document.addEventListener('click', e => { if (!e.target.closest('#dadosWrap')) toggleMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });

/* cliente (janela) */
function openNewClient(){openModal()}
function createSocialOnly() { setPage('clientes'); clearClientForm(); $('clientDlg').showModal(); $('cName').focus(); }
function delFromDlg() { const id = $('cId').value; closeDlg('clientDlg'); if (id) deleteClient(id); }

/* nova arte */
function setDropPrev(f) {
  if (dropURL) { URL.revokeObjectURL(dropURL); dropURL = null; }
  const img = $('dropPrev');
  if (f) { dropURL = URL.createObjectURL(f); img.src = dropURL; img.hidden = false; $('dropIdle').classList.add('hidden'); $('dropName').textContent = f.name + ' · toque para trocar'; }
  else { img.hidden = true; img.removeAttribute('src'); $('dropIdle').classList.remove('hidden'); $('dropName').textContent = ''; }
}
function openAdd(iso, clientId) {
  if (!state.clients.length) { toast('Cadastre um cliente primeiro'); setPage('clientes'); openNewClient(); return; }
  const select=$('pClient'), old=select.value; select.innerHTML=state.clients.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
  const selected=clientId||current()?.id||old||state.clients[0].id; if(state.clients.some(c=>c.id===selected))select.value=selected;
  $('pFile').value = ''; setDropPrev(null);
  const d = isISO(iso) ? iso : (hoje >= range.start && hoje <= range.end ? hoje : range.start);
  $('pDate').value = d;
  $('pStatus').value = d <= hoje ? 'rascunho' : 'agendada';
  stTouched = false;$('fmt210').value='Feed';$('carousel210').checked=false;
  $('addDlg').showModal();
}
$('pFile').addEventListener('change', () => {
  const fs = [...$('pFile').files];
  if (fs.length > 1) { closeDlg('addDlg'); startBulk(fs); $('pFile').value = ''; setDropPrev(null); return; }
  setDropPrev(fs[0] || null);
});
$('pDate').addEventListener('change', () => { if (!stTouched && isISO($('pDate').value)) $('pStatus').value = $('pDate').value <= hoje ? 'rascunho' : 'agendada'; });
$('pStatus').addEventListener('change', () => { stTouched = true; });
(function () {
  const d = $('drop');
  ['dragenter', 'dragover'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.remove('over'); }));
  d.addEventListener('drop', e => {
    const fs = [...(e.dataTransfer ? e.dataTransfer.files : [])].filter(f => /^image\//.test(f.type));
    if (!fs.length) return;
    const dt = new DataTransfer(); fs.forEach(f => dt.items.add(f));
    $('pFile').files = dt.files;
    $('pFile').dispatchEvent(new Event('change'));
  });
})();

/* uma arte (janela) */
function openPost(id) { const owner=state.clients.find(c=>c.posts.some(p=>p.id===id)); if(owner) selId=owner.id; postId = id; renderAll(); renderPostDlg(); if (!$('postDlg').open) $('postDlg').showModal(); }
function refreshPostDlg() { if ($('postDlg').open) renderPostDlg(); }
function renderPostDlg() {
  const c = current();
  const p = c && c.posts.find(x => x.id === postId);
  if (!p) { if ($('postDlg').open) $('postDlg').close(); return; }
  const im = imgOf(p);
  const [y, m, d] = p.date.split('-').map(Number);
  const wd = new Date(y, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'long' });
  const same = c.posts.filter(x => x.date === p.date);
  $('postBody').innerHTML = `
    <div class="pd">
      <div class="pd-img">${im ? `<img src="${im}" alt="Arte de ${fmtDate(p.date)}">` : '<span class="noimg">Sem imagem</span>'}</div>
      <div class="pd-side">
        <div class="pd-top">
          <div><h2>${fmtDate(p.date)}</h2><div class="small" style="text-transform:capitalize">${wd}</div></div>
          <button class="icon ghost" onclick="const {closeDlg}=this.getRootNode().host.actions;closeDlg('postDlg')" aria-label="Fechar">${I.x}</button>
        </div>
        <label>Estado da publicação<select id="status210">${options210(p.status)}</select></label>
        <div id="slides210" class="row"></div>
        <div><p class="pd-cap">Texto que aparece no relatório</p><p class="pd-obs">${esc(obsDe(p))}</p></div>
        <div class="row">
          ${im?'<button class="sec small" id="edit202">Revisar arte</button>':''}
          <button class="sec small" onclick="const {reroll}=this.getRootNode().host.actions;reroll('${p.id}')">Texto padrão</button>
          <button class="sec small" onclick="const {closeDlg,openEdit}=this.getRootNode().host.actions;closeDlg('postDlg');openEdit('${p.id}')">Editar</button>
          <button class="danger small" onclick="const {closeDlg,deletePost}=this.getRootNode().host.actions;closeDlg('postDlg');deletePost('${p.id}')">Excluir</button>
        </div>
        ${same.length > 1 ? `<div class="pd-strip" aria-label="Outras artes do dia">${same.map(x => `<button class="mini ${x.id === p.id ? 'on' : ''}" onclick="const {openPost}=this.getRootNode().host.actions;openPost('${x.id}')" aria-label="Arte ${fmtDate(x.date)}">${imgOf(x) ? `<img src="${imgOf(x)}" alt="">` : ''}</button>`).join('')}</div>` : ''}
      </div>
    </div>`;
  $('status210').onchange=e=>setStatus(p.id,e.target.value);slides210(p);
  if(im&&$('edit202'))$('edit202').onclick=()=>window.DS202.review(im);
}
['postDlg', 'pvDlg'].forEach(id => $(id).addEventListener('click', e => { if (e.target === $(id)) $(id).close(); }));

/* ============ logo do cliente ============ */
let cLogoNew;   // undefined = não mexeu; '' = removeu; texto = nova imagem
async function logoCompress(blob, bg) {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = url; });
    const w = img.naturalWidth || 300, h = img.naturalHeight || 300, S = 96;
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    const ctx = cv.getContext('2d'); ctx.fillStyle = bg || '#fff'; ctx.fillRect(0, 0, S, S);
    const rt = w / h; let dw, dh;
    if (rt > 0.8 && rt < 1.25) { const k = Math.max(S / w, S / h); dw = w * k; dh = h * k; }
    else { const pad = S * 0.1, k = Math.min((S - 2 * pad) / w, (S - 2 * pad) / h); dw = w * k; dh = h * k; }
    ctx.drawImage(img, (S - dw) / 2, (S - dh) / 2, dw, dh);
    return cv.toDataURL('image/jpeg', 0.85);
  } finally { URL.revokeObjectURL(url); }
}
function paintLogoPrev() {
  const id = $('cId').value, base = id ? state.clients.find(x => x.id === id) : null;
  const logo = cLogoNew !== undefined ? cLogoNew : (base ? base.logo : '');
  $('cLogoPrev').innerHTML = avatarHTML({ name: $('cName').value.trim() || 'Cliente', logo: logo || '' }, 'lg');
  $('cLogoDel').classList.toggle('hidden', !logo);
}
function cLogoClear() { cLogoNew = ''; paintLogoPrev(); }
$('cName').addEventListener('input', paintLogoPrev);
$('cLogoFile').addEventListener('change', async () => {
  const f = $('cLogoFile').files[0]; $('cLogoFile').value = '';
  if (!f) return;
  try { cLogoNew = await logoCompress(f, '#fff'); paintLogoPrev(); }
  catch (e) { toast('Não consegui abrir essa imagem'); }
});

async function reconsider210(){
 hoje=isoLocal(new Date());let n=0;
 for(const {post:p} of allPublications())if(p.status==='agendada'&&p.date<hoje){p.status='confirmar';n++}
 if(n){await saveState();renderAll();toast(n+' publicação(ões) aguardando confirmação.')}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)reconsider210()});
const day210=setInterval(()=>{if(hoje!==isoLocal(new Date()))reconsider210()},60000);
signal.addEventListener('abort',()=>clearInterval(day210));
function allPublications(){return state.clients.flatMap(c=>(c.posts||[]).map(p=>({client:c,post:p})));}
function renderDashboard(){
  wait210.textContent='A confirmar · '+allPublications().filter(x=>x.post.status==='confirmar').length;
  const all=allPublications(), queued=all.filter(x=>x.post.status==='agendada'), published=all.filter(x=>x.post.status==='postada');
  const month=hoje.slice(0,7), inMonth=all.filter(x=>x.post.date.startsWith(month));
  $('dashboardStats').innerHTML=`<article class="dash-stat"><span class="stat-icon"><i class="ti ti-users"></i></span><div><b>${state.clients.length}</b><span>Clientes</span></div></article><article class="dash-stat"><span class="stat-icon"><i class="ti ti-photo"></i></span><div><b>${all.length}</b><span>Publicações cadastradas</span></div></article><article class="dash-stat stat-green"><span class="stat-icon"><i class="ti ti-calendar-time"></i></span><div><b>${queued.length}</b><span>Agendadas</span></div></article><article class="dash-stat stat-muted"><span class="stat-icon"><i class="ti ti-circle-check"></i></span><div><b>${published.length}</b><span>Publicadas</span></div></article>`;
  const next=queued.filter(x=>x.post.date>=hoje).sort((a,b)=>a.post.date.localeCompare(b.post.date)).slice(0,5);
  $('dashboardUpcoming').innerHTML=next.length?`<div class="dash-upcoming">${next.map(({client,post})=>`<button type="button" class="upcoming-row" onclick="const {esc,openPost}=this.getRootNode().host.actions;openPost('${esc(post.id)}')"><span class="up-date"><b>${post.date.slice(8,10)}</b><small>${new Date(post.date.slice(0,10)+'T12:00:00').toLocaleDateString('pt-BR',{month:'short'}).replace('.','')}</small></span><span class="up-copy"><strong>${esc(client.name)}</strong><small>${fmtDate(post.date)} · ${esc(statusLabel(post.status))}</small></span>${imgOf(post)?`<img class="up-thumb" src="${imgOf(post)}" alt="">`:`<i class="ti ti-photo up-placeholder"></i>`}</button>`).join('')}</div>`:`<div class="page-empty"><i class="ti ti-calendar-check"></i><strong>Nenhuma publicação agendada</strong><span>As próximas datas aparecem aqui quando você programar uma arte.</span><button type="button" class="text-action" onclick="const {setPage}=this.getRootNode().host.actions;setPage('calendario')">Abrir calendário</button></div>`;
  const mPublished=inMonth.filter(x=>x.post.status==='postada').length,mQueued=inMonth.filter(x=>x.post.status==='agendada').length;
  $('dashboardMonth').innerHTML=`<div class="month-summary"><div class="month-total"><strong>${inMonth.length}</strong><span>${inMonth.length===1?"publicação":"publicações"} neste mês</span></div><div class="month-breakdown"><span><i class="legend-published"></i>${mPublished} publicadas</span><span><i class="legend-scheduled"></i>${mQueued} agendadas</span></div><div class="month-progress"><i style="width:${inMonth.length?mPublished/inMonth.length*100:0}%"></i></div></div>`;
  const pending=(state.reminders||[]).filter(r=>!r.done).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4);
  $('dashboardReminders').innerHTML=pending.length?`<div class="dash-reminders">${pending.map(r=>`<button type="button" class="dash-reminder" onclick="const {setPage}=this.getRootNode().host.actions;setPage('lembretes')"><i class="ti ti-bell-ringing"></i><span><strong>${esc(r.title)}</strong><small>${fmtDate(r.date)}</small></span></button>`).join('')}</div>`:`<div class="page-empty compact"><i class="ti ti-bell"></i><span>Sem lembretes em aberto.</span><button type="button" class="text-action" onclick="const {openReminder}=this.getRootNode().host.actions;openReminder()">Criar lembrete</button></div>`;
}
function renderReminderStats(){
  const open=(state.reminders||[]).filter(r=>!r.done),late=open.filter(r=>r.date<hoje).length,today=open.filter(r=>r.date===hoje).length;
  $('reminderStats').innerHTML=`<article><span>Em aberto</span><b>${open.length}</b></article><article class="today"><span>Para hoje</span><b>${today}</b></article><article class="late"><span>Atrasados</span><b>${late}</b></article>`;
}
function renderReminders(){
  renderReminderStats();const list=[...(state.reminders||[])].sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'pt-BR'));
  if(!list.length){$('reminderList').innerHTML=`<div class="page-empty"><i class="ti ti-bell-ringing"></i><strong>Seus lembretes aparecem aqui</strong><span>Crie lembretes para acompanhar aprovações, retornos e entregas.</span><button type="button" onclick="const {openReminder}=this.getRootNode().host.actions;openReminder()">+ Novo lembrete</button></div>`;return;}
  const groups=[['Atrasados',list.filter(r=>!r.done&&r.date<hoje)],['Hoje',list.filter(r=>!r.done&&r.date===hoje)],['Próximos',list.filter(r=>!r.done&&r.date>hoje)],['Concluídos',list.filter(r=>r.done)]];
  $('reminderList').innerHTML=groups.filter(g=>g[1].length).map(([label,items])=>`<section class="reminder-group"><h3>${label}<span>${items.length}</span></h3>${items.map(r=>{const client=state.clients.find(c=>c.id===r.clientId),due=r.done?'Concluído':r.date<hoje?'Atrasado':r.date===hoje?'Hoje':r.date===isoLocal(new Date(Date.now()+86400000))?'Amanhã':'Próximo';return `<article class="reminder-row ${r.done?'is-done':''} ${!r.done&&r.date<hoje?'is-late':''}"><button type="button" class="rem-check" aria-pressed="${r.done}" aria-label="${r.done?'Reabrir':'Concluir'} lembrete" onclick="const {esc,toggleReminder}=this.getRootNode().host.actions;toggleReminder('${esc(r.id)}')"><i class="ti ${r.done?'ti-check':'ti-circle'}"></i></button><div class="rem-copy"><div><strong>${esc(r.title)}</strong><span>${esc(due)} · ${fmtDate(r.date)}</span></div>${r.note?`<p>${esc(r.note)}</p>`:''}${client?`<small class="rem-client"><i class="ti ti-user"></i>${esc(client.name)}</small>`:''}</div><div class="rem-actions"><button type="button" class="sec icon" aria-label="Editar" onclick="const {esc,openReminder}=this.getRootNode().host.actions;openReminder('${esc(r.id)}')"><i class="ti ti-edit"></i></button><button type="button" class="sec icon" aria-label="Excluir" onclick="const {deleteReminder,esc}=this.getRootNode().host.actions;deleteReminder('${esc(r.id)}')"><i class="ti ti-trash"></i></button></div></article>`}).join('')}</section>`).join('');
}
function fillClientSelect(selectId,includeAll,label){const el=$(selectId),old=el.value;el.innerHTML=(includeAll?`<option value="">${label||'Sem cliente vinculado'}</option>`:'')+state.clients.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');if([...el.options].some(o=>o.value===old))el.value=old;}
function openReminder(id){editingReminder=id||null;const r=(state.reminders||[]).find(x=>x.id===id);$('reminderTitleText').textContent=r?'Editar lembrete':'Novo lembrete';$('rTitle').value=r?.title||'';$('rDate').value=r?.date||hoje;$('rNote').value=r?.note||'';fillClientSelect('rClient',true,'Sem cliente vinculado');$('rClient').value=r?.clientId||'';$('reminderDlg').showModal();setTimeout(()=>$('rTitle').focus(),40);}
async function saveReminder(e){e.preventDefault();const title=$('rTitle').value.trim(),date=$('rDate').value;if(!title||!isISO(date))return;const old=(state.reminders||[]).find(x=>x.id===editingReminder);const r={id:old?.id||uid(),title:title.slice(0,120),date,note:$('rNote').value.trim().slice(0,400),clientId:$('rClient').value||'',done:old?.done||false,u:Date.now()};state.reminders=state.reminders||[];if(old)Object.assign(old,r);else state.reminders.push(r);$('reminderDlg').close();await saveState();renderAll();toast(old?'Lembrete atualizado':'Lembrete criado');}
async function toggleReminder(id){const r=(state.reminders||[]).find(x=>x.id===id);if(!r)return;r.done=!r.done;r.u=Date.now();await saveState();renderAll();}
async function deleteReminder(id){const r=(state.reminders||[]).find(x=>x.id===id);if(!r||!confirm(`Excluir o lembrete “${r.title}”?`))return;state.reminders=state.reminders.filter(x=>x.id!==id);await saveState();renderAll();toast('Lembrete excluído');}
function shiftGlobalMonth(delta){const [y,m]=globalMonth.split('-').map(Number),d=new Date(y,m-1+delta,1);globalMonth=`${d.getFullYear()}-${pad(d.getMonth()+1)}`;renderGlobalCalendar();}
function goGlobalToday(){globalMonth=hoje.slice(0,7);renderGlobalCalendar();}
function openCalendarDay(date){const owner=$('globalClientFilter').value||undefined;openAdd(date,owner);}
function dragCalendarPost(e,id){e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';}
async function dropCalendarPost(e,date){e.preventDefault();const id=e.dataTransfer.getData('text/plain'),owner=state.clients.find(c=>c.posts.some(p=>p.id===id)),p=owner&&owner.posts.find(x=>x.id===id);if(!p||p.date===date)return;if(batch210.has(id))return move210(date);if(!confirm('Alterar a data desta publicação para '+fmtDate(date)+'?'))return;p.date=date;p.u=Date.now();await saveState();renderAll();toast(`Publicação movida para ${fmtDate(date)}`);}
function calendarDayItems(date){const client=$('globalClientFilter').value||'todos',status=$('globalStatusFilter').value||'todos';return allPublications().filter(x=>x.post.date===date&&(client==='todos'||x.client.id===client)&&(status==='todos'||x.post.status===status)).sort((a,b)=>a.client.name.localeCompare(b.client.name,'pt-BR')||a.post.status.localeCompare(b.post.status));}
function showCalendarMore(date){
  const items=calendarDayItems(date);
  $('calendarDayAdd').onclick=()=>{closeDlg('calendarMoreDlg');openCalendarDay(date);};$('calendarMoreDate').textContent=fmtDate(date);$('calendarMoreTitle').textContent=`Publicações · ${items.length}`;$('calendarMoreList').innerHTML=items.map(({client,post})=>`<button type="button" class="calendar-modal-event ${post.status}" onclick="const {esc,openCalendarPublication}=this.getRootNode().host.actions;openCalendarPublication('${esc(post.id)}')">${mini210(post)}<span class="calendar-modal-client">${esc(client.name)}</span><span class="calendar-modal-status">${statusLabel(post.status)}</span><i class="ti ti-chevron-right" aria-hidden="true"></i></button>`).join('') || '<p class="small">Nenhuma publicação neste dia com os filtros atuais.</p>';$('calendarMoreDlg').showModal();}
function openCalendarPublication(id){$('calendarMoreDlg').close();openPost(id);}
function renderGlobalCalendar(){
  if(!$('globalCalendar'))return;
  const clientFilter=$('globalClientFilter').value||'todos',statusFilter=$('globalStatusFilter').value||'todos';
  const opts='<option value="todos">Todos os clientes</option>'+state.clients.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');if($('globalClientFilter').innerHTML!==opts){$('globalClientFilter').innerHTML=opts;if([...$('globalClientFilter').options].some(o=>o.value===clientFilter))$('globalClientFilter').value=clientFilter;}
  const [y,m]=globalMonth.split('-').map(Number),first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),offset=(first.getDay()+6)%7;
  $('globalMonthLabel').textContent=monthLabel(globalMonth);
  const selectedClient=$('globalClientFilter').value||'todos';
  const events=allPublications().filter(x=>(selectedClient==='todos'||x.client.id===selectedClient)&&(statusFilter==='todos'||x.post.status===statusFilter)&&x.post.date.startsWith(globalMonth));
  const byDay=new Map();events.forEach(x=>{const a=byDay.get(x.post.date)||[];a.push(x);byDay.set(x.post.date,a);});byDay.forEach(a=>a.sort((x,y)=>x.client.name.localeCompare(y.client.name,'pt-BR')||x.post.status.localeCompare(y.post.status)));
  let html='';['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].forEach(d=>html+=`<div class="calendar-weekday">${d}</div>`);for(let i=0;i<offset;i++)html+='<div class="calendar-pad"></div>';
  const visibleLimit=3;
  for(let d=1;d<=days;d++){const date=`${globalMonth}-${pad(d)}`,items=byDay.get(date)||[],visible=items.slice(0,visibleLimit),todayClass=date===hoje?' is-today':'';html+=`<div class="calendar-day${todayClass} ${items.every(x=>x.post.status==='postada')?'complete200':items.some(x=>x.post.status==='postada')?'mixed200':''}" ondragover="event.preventDefault();this.classList.add('drop-ready')" ondragleave="this.classList.remove('drop-ready')" ondrop="const {dropCalendarPost}=this.getRootNode().host.actions;this.classList.remove('drop-ready');dropCalendarPost(event,'${date}')"><button type="button" class="calendar-day-touch" onclick="const {showCalendarMore}=this.getRootNode().host.actions;showCalendarMore('${date}')" aria-label="${fmtDate(date)}. ${items.length} publicações"><b>${d}</b>${items.length?'<span>'+items.length+'</span>':''}</button><div class="calendar-day-head"><b>${d}</b>${date===hoje?'<small>Hoje</small>':''}<button type="button" aria-label="Nova publicação em ${fmtDate(date)}" onclick="const {openCalendarDay}=this.getRootNode().host.actions;openCalendarDay('${date}')"><i class="ti ti-plus"></i></button></div><div class="calendar-events">${visible.map(({client,post})=>`<button type="button" draggable="true" ondragstart="const {dragCalendarPost,esc}=this.getRootNode().host.actions;dragCalendarPost(event,'${esc(post.id)}')" class="calendar-event ${post.status} ${batch210.has(post.id)?'chosen210':''}" onclick="const {esc,openPost}=this.getRootNode().host.actions;openPost('${esc(post.id)}')">${mini210(post)}<span class="event-client">${esc(client.name)}</span><span class="event-state">${statusLabel(post.status)}</span></button>`).join('')}${items.length>visibleLimit?`<button type="button" class="calendar-more-link" onclick="const {showCalendarMore}=this.getRootNode().host.actions;showCalendarMore('${date}')">Ver mais · ${items.length-visibleLimit}</button>`:''}</div></div>`;}
  $('globalCalendar').innerHTML=html;sel210.textContent=batch210.size?batch210.size+' selecionadas':'';
}
function applyPageUI(scroll){document.body.dataset.view=pageView;document.querySelectorAll('.rp-page').forEach(p=>p.classList.toggle('active',p.dataset.page===pageView));document.querySelectorAll('[data-page-link]').forEach(a=>{const on=a.dataset.pageLink===pageView;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});const active=document.querySelector('.rp-page.active'),tools=active&&active.querySelector('.page-head-tools'),actions=$('globalActions');if(tools&&actions&&actions.parentElement!==tools)tools.prepend(actions);if(scroll)window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}
function setPage(id,updateHash=true){if(!['painel','clientes','lembretes','calendario'].includes(id))id='painel';pageView=id;applyPageUI(true);if(id==='painel')renderDashboard();if(id==='lembretes')renderReminders();if(id==='calendario')renderGlobalCalendar();
 const next=document.querySelector('.rp-page.active');
 if(next&&updateHash)window.DS202?.enter(next,16,4)
}
document.querySelectorAll('[data-page-link]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();setPage(a.dataset.pageLink);}));/* ============ início ============ */
function renderAll() {
  if (selId && !current()) selId = null;
  document.body.classList.toggle('has-sel', !!selId);
  document.body.classList.toggle('no-clients', !state.clients.length);
  applyPageUI(false);renderClients();renderDetail();renderDashboard();renderReminders();renderGlobalCalendar();updateBackupInfo();refreshPostDlg();
  fillClientSelect('pClient',false);if(current()&&state.clients.some(c=>c.id===current().id))$('pClient').value=current().id;
}


async function init() {

  
  try {
    const legado = {};
    const bruto = await idbGet('data');
    const { state: s, skipped } = sanitizeState(bruto, legado);if(skipped)throw Error('Registros inválidos no aparelho.');
    state = s;
    let migrou = false;
    if (bruto && Array.isArray(bruto.clients) && bruto.clients.some(c => typeof c?.name === 'string' && c.name.trim() !== UP(c.name.trim()))) migrou = true;   // nomes antigos passam a MAIÚSCULAS
    
    for (const c of state.clients) for (const p of c.posts) {
      if (legado[p.id]) {                       // versão antiga: imagem dentro dos dados
        imgCache[p.id] = legado[p.id];
        await idbSet('img_' + p.id, legado[p.id]);
        migrou = true;
      } else if (p.hasImage) {
        const v = await idbGet('img_' + p.id).catch(()=>null);
        if (v) imgCache[p.id] = v; else pendingImages.add(p.id);
      }
    }
    for(const c of state.clients)for(const p of c.posts)for(const slide of p.slides||[]){
     const src=await idbGet('img_'+slide.id);if(src)imgCache[slide.id]=src;else pendingImages.add(slide.id)
    }
    if (migrou) await saveState();
  } catch (e) { log210('Falha ao abrir base local');throw e; }
  if (AUTO_SUPPORTED) {
    try { autoDir = await idbGet('backupDir'); } catch (e) { autoDir = null; }
  }
  renderAll();
  setPage('painel',false);
  setupAutoBtn();
  checkBackupReminder();
  await reconsider210();

  await RPSync.start();
}
host.actions={createSocialOnly,$,RPSync,addPost,autoBtnClick,backToList,cLogoClear,calMonthRange,calNav,calPick,cancelBulk,clearClientForm,closeDlg,closePreview,delFromDlg,deletePost,deleteReminder,downloadPDF,dragCalendarPost,dropCalendarPost,dsPull,eSortear,editClient,esc,exportBackup,goGlobalToday,importBackupFile,importDS,openAdd,openCalendarDay,openCalendarPublication,openEdit,openNewClient,openPost,openReminder,renderClients,renderGlobalCalendar,reroll,restoreFromFolder,saveBulk,saveClient,saveEdit,saveReminder,selectClient,sendWhats,setFlt,setPage,setStatus,setView,shiftGlobalMonth,shiftMonth,showCalendarMore,showPreview,toggleCal,toggleMenu,toggleReminder,get bulkItems(){return bulkItems}};
let ready=false;
let origin,clicked203=0;
root.addEventListener('click',e=>{clicked203=performance.now();origin=e.target.closest('button')?.getBoundingClientRect()},{signal,capture:true});
const effects=new MutationObserver(changes=>{
 if(window.document.documentElement.hasAttribute('data-still')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(const {target:t} of changes)if(t.open&&origin){
  const r=t.getBoundingClientRect(),x=(origin.x+origin.width/2-r.x-r.width/2)*.28,y=(origin.y+origin.height/2-r.y-r.height/2)*.28;
  if(window.DS203?.expand(t,origin)||window.DS202?.enter(t,x,y))continue;
  t.animate([{opacity:.18,translate:x+'px '+y+'px',scale:.87},{opacity:1,translate:'0 0',scale:1}],{duration:290,easing:'cubic-bezier(.16,.81,.32,1)'});
 }
});
root.querySelectorAll('dialog').forEach(d=>effects.observe(d,{attributes:true,attributeFilter:['open']}));
const repairInput=document.createElement('input');
repairInput.type='file';repairInput.accept='.zip,.json';repairInput.hidden=true;repairInput.id='repairFile201';
repairInput.onchange=e=>importBackupFile(e,true);
document.body.append(repairInput);
function repairButton(holder,text,fn,cls){
 const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;
 b.onclick=()=>{toggleMenu(false);if($('syncDlg').open)$('syncDlg').close();fn()};holder.append(b);
}
for(const [holder,cls] of [[$('dadosMenu'),'mi'],[$('syncDlg'),'sec small']]){
 repairButton(holder,'Recuperar fotos do ZIP',()=>repairInput.click(),cls);
 repairButton(holder,'Buscar fotos no Storage',()=>repairPhotos(null,null,true),cls);
}
async function repairPhotos(data,images,scan=false){
 if(!alive()||repairing)return;
 if(!ready||RPSync.busy()){toast('Aguarde a sincronização terminar e tente novamente.');return}
 if(!scan&&!Array.isArray(data?.clients))return toast('Use o ZIP de backup do RelatPost.');
 const ids=new Set(scan?[]:data.clients.flatMap(c=>(c.posts||[]).flatMap(p=>[p,...(p.slides||[])]).map(p=>p.id)));
 const targets=state.clients.flatMap(c=>c.posts.flatMap(p=>[p,...(p.slides||[])])).filter(p=>safeId(p.id)&&!imgCache[p.id]&&(scan||ids.has(p.id)&&images[p.id]));
 if(!targets.length)return toast(scan?'Nenhuma publicação sem foto.':'Nenhuma foto ausente com o mesmo ID neste backup.');
 if(!confirm(scan?'Buscar no Storage da sua conta as fotos de '+targets.length+' publicação(ões) sem imagem? A busca usa o ID exato e pode localizar fotos antigas removidas. Você poderá confirmar antes de recuperar.':'Recuperar até '+targets.length+' foto(s) do backup? Apenas publicações com o mesmo ID e sem imagem serão preenchidas. Datas, status e textos serão preservados.'))return;
 repairing=true;let count=0,fail=0;
 try{
  const files=new Map();
  if(scan){
   toast('Buscando arquivos na conta…');
   const wanted=new Set(targets.map(p=>p.id));
   for(let offset=0;alive();offset+=100){
    const {data:list,error}=await backend.storage.from('relatpost').list(owner,{limit:100,offset,sortBy:{column:'name',order:'asc'}});
    if(error||!list)throw Error('Falha ao listar arquivos');
    for(const f of list){
     const match=/^([\w-]+)_(\d+)\.jpg$/i.exec(f.name);
     if(!match||!wanted.has(match[1]))continue;
     const key=match[1],v=Number(match[2]);
     if(!files.has(key)||v>files.get(key).v)files.set(key,{v,name:f.name});
    }
    if(list.length<100)break;
   }
   if(!alive())return;
   if(!files.size)return toast('Nenhum arquivo pelo ID. Tente o ZIP do RelatPost.');
   if(!confirm('Foram localizadas fotos de '+files.size+' publicação(ões). Recuperar a versão mais recente disponível de cada uma e sincronizar?'))return;
  }
  for(const p of targets){
   if(!alive())return;
   if(scan&&!files.has(p.id))continue;
   try{
    const url=scan?await fetchPhoto(owner+'/'+files.get(p.id).name):images[p.id];
    if(!scan&&!await validImage(url)){fail++;continue}
    if(!alive()||!state.clients.some(c=>c.posts.some(x=>x===p||x.slides?.includes(p)))||imgCache[p.id])continue;
    await setImage(p,url);count++;
   }catch{fail++}
  }
  if(!alive())return;
  if(count){await saveState();renderAll()}
  toast(count+' foto(s) recuperada(s).'+(fail?' Falhas em '+fail+' arquivo(s).':''));
 }catch{if(alive())toast('Falha na recuperação. Confira a conexão e o armazenamento.')}
 finally{repairing=false}
}

/* V210 — os anexos têm IDs próprios e seguem o mesmo mapa de versões do Storage. */
const statuses210={rascunho:'Rascunho',agendada:'Agendada',confirmar:'A confirmar',postada:'Publicada',cancelada:'Cancelada'},formats210=['Feed','Story','Reels','Carrossel'];
const options210=s=>Object.entries(statuses210).map(([k,n])=>`<option value="${k}" ${k===s?'selected':''}>${n}</option>`).join('');
function normalize210(s,d){return s==='agendada'&&d<isoLocal(new Date())?'confirmar':Object.hasOwn(statuses210,s)?s:'rascunho'}
function extra210(p){
 const o={};
 if(formats210.includes(p.format))o.format=p.format;
 if(Number.isFinite(p.rank))o.rank=p.rank;
 if(Array.isArray(p.slides)&&p.slides.length)o.slides=p.slides.filter(x=>safeId(x?.id)).map(x=>({id:x.id,hasImage:true,w:+x.w||1,h:+x.h||1}));
 return o
}
function extraHash210(p){const e=extra210(p);return Object.keys(e).length?JSON.stringify(e):''}
const assets210=d=>d.clients.flatMap(c=>c.posts.flatMap(p=>[p,...(p.slides||[])].filter(a=>a.hasImage)));
function hasAsset210(id){return !!findPost(id)?.hasImage||state.clients.some(c=>c.posts.some(p=>p.slides?.some(a=>a.id===id)))}
const path210=p=>'imagens/'+(p.file||'carrossel/'+p.id+'.jpg');
const read210=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch{return []}};
function log210(text,key='history210'){try{localStorage.setItem(key,JSON.stringify([{at:Date.now(),text},...read210(key)].slice(0,30)))}catch{}}
const pdf210=Object.create(null),batch210=new Set();
let change210=0,writing210=false,lockBulk210=false;
const el210=(tag,text)=>{const el=document.createElement(tag);el.textContent=text||'';return el};
function button210(parent,text,fn,cls='sec small'){
 const b=el210('button',text);b.className=cls;b.type='button';
 b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){result210('Não concluído',e.message)}finally{b.disabled=false}};
 parent.append(b);return b
}
function panel210(title){
 const d=el210('dialog');d.className='panel210';d.innerHTML='<div class="bar210"><h2></h2></div><section></section>';
 d.querySelector('h2').textContent=title;button210(d.firstChild,'Fechar ×',()=>d.close());document.body.append(d);d.onclose=()=>d.remove();d.showModal();return d
}
function result210(title,text){const d=panel210(title);d.lastChild.append(el210('p',text));log210(title+' · '+text)}
async function check210(data,entries){
 const files=assets210(data),names=new Set();
 if(files.length!==data.expected||files.length!==Object.keys(entries).length-1)throw Error('Contagem de imagens incorreta.');
 for(const p of files){
 const key=path210(p),bytes=entries[key];
 if(!safeId(p.id)||names.has(key)||!bytes?.length||crc32(bytes)!==data.sums?.[p.id])throw Error('Imagem ausente ou danificada.');
 names.add(key)
 }
}
async function latest210(){
 const slots=[];
 for(let i=0;i<3;i++)try{slots.push(await (await autoDir.getFileHandle('Gestao-Social-'+owner+'-'+i+'.zip')).getFile())}catch{}
 return slots.sort((a,b)=>b.lastModified-a.lastModified)[0]
}
async function zip210(auto){
 if(!alive())return false;
 if(writing210){if(auto)scheduleAutoBackup();else toast('Verificação em andamento.');return false}
 writing210=true;
 try{
 if(!auto)toast('Conferindo imagens…');
 if(!ready||RPSync.busy()){if(auto&&ready)scheduleAutoBackup();else toast('Aguarde o fim da sincronização e tente novamente.');return false}
 if(assets210(state).some(p=>!imgCache[p.id]||pendingImages.has(p.id))&&backend&&navigator.onLine)await RPSync.sync210();
 if(!alive())return false;
 if(auto&&!state.clients.length&&!state.reminders.length)return false;
 const rev=change210,obj=structuredClone(backupObj()),list=assets210(obj),files=[],missing=[],sums=Object.create(null),seen=new Set();
 if(list.length>65530)throw Error('Muitas imagens para o formato ZIP. Selecione um arquivo menor.');
 for(const p of list){
 if(!safeId(p.id)||seen.has(p.id))throw Error('ID de imagem duplicado ou inválido.');seen.add(p.id);
 let src=imgCache[p.id];
 if(!src)src=await idbGet('img_'+p.id);
 if(!src||pendingImages.has(p.id)||!await validImage(src)){missing.push(p.id);continue}
 const bytes=dataURLToBytes(src);sums[p.id]=crc32(bytes);files.push({name:path210(p),bytes})
 }
 if(missing.length){const who=obj.clients.filter(c=>c.posts.some(p=>[p,...(p.slides||[])].some(a=>missing.includes(a.id)))).map(c=>c.name).join(', ');throw Error(`${files.length} de ${list.length} fotos conferidas. Faltam ${missing.length} em ${who}. Abra Integridade e sincronize. Nenhuma cópia foi substituída.`)}
 if(rev!==change210||JSON.stringify(obj.clients)!==JSON.stringify(state.clients)||!alive())throw Error('Os dados mudaram durante a conferência. Tente novamente.');
 Object.assign(obj,{versao:4,expected:list.length,sums});
 const manifest=JSON.stringify(obj);
 files.unshift({name:'backup.json',bytes:new TextEncoder().encode(manifest)});
 if(files.reduce((n,f)=>n+f.bytes.length,0)>1500000000)throw Error('O ZIP excede o limite desta versão.');
 const blob=makeZip(files);
 async function verify(b){
 const entries=readZip(await b.arrayBuffer()),txt=new TextDecoder().decode(entries['backup.json']);
 if(txt!==manifest)throw Error('O conteúdo do ZIP mudou.');await check210(JSON.parse(txt),entries)
 }
 await verify(blob);if(!alive())return false;
 if(auto){
 const slot=(Number(localStorage.getItem('slot210')||0)+1)%3;
 const fh=await autoDir.getFileHandle('Gestao-Social-'+owner+'-'+slot+'.zip',{create:true});
 const w=await fh.createWritable();await w.write(blob);await w.close();await verify(await fh.getFile());localStorage.setItem('slot210',slot)
 }else{
 const a=el210('a');a.download='backup-relatorios-'+hoje+'.zip';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 const summary=(auto?'Pasta verificada':'ZIP verificado antes do download')+' · '+files.slice(1).length+'/'+list.length+' imagens · '+obj.clients.length+' clientes';
 log210(summary,'valid210');localStorage.setItem(auto?'autoBackupAt':'lastBackup',Date.now());updateBackupInfo();
 if(!auto)toast(summary);return true
 }catch(e){if(alive()){log210('Backup incompleto · '+e.message);if(auto)toast('Backup automático incompleto. Confira Integridade.');else result210('Backup bloqueado',e.message)}return false}
 finally{writing210=false}
}
function choose210(data,imgs){
 if(!Array.isArray(data?.clients))throw Error('Arquivo inválido');
 const d=panel210('Restaurar por cliente ou período'),s=d.lastChild;
 s.innerHTML=`<p>Os dados serão mesclados. A seleção por data limita as publicações e exclui lembretes. As fotos existentes não são substituídas.</p><label>Cliente<select><option value="">Todos</option>${data.clients.map((c,i)=>'<option value="'+i+'">'+esc(c.name)+'</option>').join('')}</select></label><div class="bar210"><label>De<input type="date"></label><label>Até<input type="date"></label></div>`;
 button210(s,'Conferir seleção',async()=>{
 const id=s.querySelector('select').value,[a,b]=[...s.querySelectorAll('input')].map(x=>x.value);
 if(a&&b&&a>b)throw Error('Confira o período.');
 const cs=data.clients.filter((c,i)=>!id||i===+id).map(c=>({...c,posts:(c.posts||[]).filter(p=>(!a||p.date>=a)&&(!b||p.date<=b))})).filter(c=>!a&&!b||c.posts.length);
 if(!cs.length)throw Error('Nenhuma publicação na seleção.');
 d.close();await applyBackup({clients:cs,reminders:a||b?[]:(data.reminders||[]).filter(r=>!id||r.clientId===cs[0].id)},imgs)
 },'primary')
}
function integrity210(){
 const d=panel210('Integridade dos dados'),s=d.lastChild;
 function paint(){
 const list=assets210(state),missing=list.filter(p=>!imgCache[p.id]||pendingImages.has(p.id)),info=RPSync.stats(),cloud=window.Cloud160?.info210?.(),posts=allPublications();
 const bytes=list.reduce((n,p)=>n+(imgCache[p.id]?.length||0)*.75,0);
 const stamp=t=>t?new Date(t).toLocaleString('pt-BR'):'Sem confirmação';
 const rows=[['Clientes · aparelho / servidor',state.clients.length+' / '+(info.remote210?.clients??'—')],['Publicações · aparelho / servidor',posts.length+' / '+(info.remote210?.posts??'—')],['Imagens disponíveis',(list.length-missing.length)+' de '+list.length],['Ausentes ou desatualizadas',missing.length],['Registros sem anexo',posts.filter(x=>!x.post.hasImage).length],['Fotos locais (estimativa)',(bytes/1048576).toFixed(2)+' MB'],['Social',info.status==='ok'?'Sincronizado':info.status==='sync'?'Sincronizando':'Verificar conexão ou fila'],['Última sincronização Social',stamp(info.lastOk)],['Alterações Social',info.pending?'Envio pendente':'Sem envio sinalizado'],['Fotos na fila',info.dirty],['Fila do Gestão',cloud?.queue??'Aguardando'],['Conflitos do Gestão',cloud?.conflicts??'Aguardando'],['Cópia do servidor',stamp(cloud?.backup)],['Último ZIP conferido neste aparelho',stamp(read210('valid210')[0]?.at)]];
 s.innerHTML='<div class="stats210">'+rows.map(([k,v])=>`<div>${esc(k)}<b>${esc(v)}</b></div>`).join('')+'</div><p class="device210"></p><div class="bar210"></div>';
 if(navigator.storage?.estimate)navigator.storage.estimate().then(x=>{if(d.open&&x.quota)s.querySelector('.device210').textContent='Uso deste site no navegador · '+(100*x.usage/x.quota).toFixed(2)+'% da cota local. Não mede o plano Supabase.'}).catch(()=>{});
 if(info.remote210&&(info.remote210.clients!==state.clients.length||info.remote210.posts!==posts.length)||info.lastOk&&Date.now()-info.lastOk>180000)s.append(el210('p','Os dados locais diferem da última sincronização ou ela está desatualizada. Confira antes de trocar de aparelho.'));
 if(info.status!=='ok'&&info.lastErr)s.append(el210('p',info.lastErr));
 if(missing.length)s.append(el210('p','Confira '+posts.filter(({post:p})=>[p,...(p.slides||[])].some(a=>missing.includes(a))).slice(0,25).map(x=>x.client.name+' '+fmtDate(x.post.date)).join(' · ')));
 const bar=s.querySelector('.bar210');
 button210(bar,'Atualizar',paint);button210(bar,'Sincronizar e buscar fotos',async()=>{await RPSync.sync210();paint()});button210(bar,'Gerar ZIP',async()=>{await exportBackup();paint()},'primary');
 button210(bar,'Importar ZIP',()=>{const f=el210('input');f.type='file';f.accept='.zip,.json';f.onchange=e=>{d.close();importBackupFile(e)};f.click()});
 for(const [label,key] of [['Cópias conferidas','valid210'],['Atividades e alertas locais','history210']]){
 s.append(el210('h3',label));for(const x of read210(key).slice(0,10))s.append(el210('p',stamp(x.at)+' · '+x.text))
 }
 }
 paint()
}

function filters210(all){
 const box=el210('div');box.className='bar210';$('ovBox').append(box);
 for(const k of ['rascunho','confirmar','cancelada'])button210(box,statusLabel(k)+' · '+all.filter(p=>p.status===k).length,()=>setFlt(flt===k?'todas':k),flt===k?'primary small':'sec small')
}
function mini210(p){return imgOf(p)?`<img class="mini210" loading="lazy" src="${esc(imgOf(p))}" alt="">`:''}
function slides210(p){
 const box=$('slides210');box.append(el210('span',(p.format||'Feed')+' · '+(p.hasImage?p.w+' × '+p.h+' px':'Sem foto')));
 if(!p.slides?.length)return;
 for(const [i,a] of [p,...p.slides].entries()){
 const b=button210(box,'',()=>{if(!imgOf(a))return;const im=$('postBody').querySelector('.pd-img img');if(im)im.src=imgOf(a);if($('edit202'))$('edit202').onclick=()=>window.DS202.review(imgOf(a))});
 b.innerHTML=mini210(a)||(i+1)+' · pendente';b.title='Página '+(i+1)
 }
}
async function duplicate210(c,src,id){
 if(!assets210({clients:[c]}).some(p=>p.id!==id&&imgCache[p.id]===src))return true;
 return confirm('Esta imagem já está cadastrada para '+c.name+'. Usar mesmo assim?')
}
async function carousel210(c){
 if(bulkItems.length<2||bulkItems.length>10)return result210('Carrossel','Escolha de 2 a 10 imagens.');
 lockBulk210=true;
 try{
 const items=bulkItems.slice(),first=items[0];
 if(!isISO(first.date))throw Error('Confira a primeira data.');
 if(!confirm('Usar a data e o estado da primeira imagem para todo o carrossel?'))return;
 const pics=[];
 for(const it of items){
 const im=await compressImage(it.file);
 if(!await duplicate210(c,im.data)||pics.some(x=>x.data===im.data)&&!confirm('Repetir esta página?'))return;
 pics.push(im)
 }
 const slides=pics.map(x=>({id:uid(),w:x.w,h:x.h,hasImage:true}));
 for(const [i,p] of slides.entries())await setImage(p,pics[i].data);
 if(!alive())return;
 c.posts.push({...slides[0],date:first.date,status:first.status,format:'Carrossel',obs:'',slides:slides.slice(1)});
 await saveState();cancelBulk();range={start:first.date.slice(0,7)+'-01',end:monthEnd(first.date.slice(0,7))};renderAll();toast('Carrossel salvo.')
 }catch(e){result210('Carrossel não concluído',e.message)}finally{lockBulk210=false}
}
function report210(c){
 const cfg=pdf210[c.id]||{};
 return getPosts(c).filter(p=>cfg.only?p.status==='postada':!['rascunho','cancelada'].includes(p.status))
}
function preferences210(c){
 const d=panel210('Relatório do cliente'),s=d.lastChild,o=pdf210[c.id]||{};
 s.innerHTML=`<label>Título<input maxlength="34" value="${esc(o.title||'Relatório de postagens')}"></label><label><input type="checkbox" ${o.only?'checked':''}> Somente publicadas</label><label><input type="checkbox" ${o.hide?'checked':''}> Ocultar legendas</label><p>Preferências desta sessão. Rascunhos e canceladas são omitidos. Carrosséis contam como uma publicação e mostram a capa.</p>`;
 button210(s,'Aplicar e visualizar',()=>{const [t,a,b]=s.querySelectorAll('input');pdf210[c.id]={title:t.value,only:a.checked,hide:b.checked};d.close();showPreview()},'primary')
}
function library210(c){
 const d=panel210('Legendas · '+c.name),s=d.lastChild;
 const key='c'+c.id,values=()=>DS130.get('pro',{}).legendas210?.[key]||[];
 const save=a=>{const p=DS130.get('pro',{});if(DS130.save('pro',{...p,legendas210:{...p.legendas210,[key]:a}}))paint()};
 function paint(){
 s.innerHTML='<textarea maxlength="2200" placeholder="Legenda reutilizável" rows="4"></textarea>';
 button210(s,'Guardar legenda',()=>{const v=s.firstChild.value.trim();if(v)save([...new Set([v,...values()])])},'primary');
 for(const t of values()){
 const box=el210('div');box.append(el210('p',t));box.className='tile210';s.append(box);
 button210(box,'Copiar',async()=>{await navigator.clipboard.writeText(t);toast('Legenda copiada')});
 button210(box,'Remover',()=>{if(confirm('Excluir legenda?'))save(values().filter(x=>x!==t))})
 }
 }paint()
}
function profile210(c){
 const d=panel210('Prévia do perfil'),s=d.lastChild,brand=clientes.find(x=>String(x.id)===c.ds);
 let list=getPosts(c).filter(x=>x.status!=='cancelada'&&x.format!=='Story').reverse().sort((a,b)=>(a.rank??1e9)-(b.rank??1e9));
 const stories=getPosts(c).filter(x=>x.format==='Story'&&x.status!=='cancelada');
 s.innerHTML=`<div class="bar210">${avatarHTML(c,'lg')}<b>${esc(brand?.instagram||c.name)}</b> · ${list.length} posts · ${stories.length} stories</div><p>Simulação do período, sem conexão com o Instagram. Arraste as capas ou toque em duas para trocar. As datas não mudam.</p><div class="bar210"></div><div class="profile210"></div>`;
 const bar=s.querySelectorAll('.bar210')[1],grid=s.lastChild;
 for(const p of stories){let b=button210(bar,'Story',()=>openPostAfter(p));if(imgOf(p))b.innerHTML=mini210(p)}
 function openPostAfter(p){d.close();openPost(p.id)}
 let from=-1;
 function swap(i){if(from<0)return;[list[i],list[from]]=[list[from],list[i]];from=-1;paint()}
 function paint(){
 grid.replaceChildren();
 list.forEach((p,i)=>{
 const b=button210(grid,'',()=>{if(from>=0)swap(i);else{from=i;b.classList.add('chosen210')}});
 b.draggable=true;b.innerHTML=mini210(p)+'<small>'+esc(p.format||'Feed')+' · '+fmtDate(p.date).slice(0,5)+'</small>';b.setAttribute('aria-label','Mover '+fmtDate(p.date));
 b.ondragstart=e=>{from=i;e.dataTransfer.setData('text/plain',String(i))};b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();swap(i)};b.ondragend=()=>{from=-1};
 })
 }
 paint();
 button210(bar,'Abrir selecionada',()=>{if(from>=0)openPostAfter(list[from]);else result210('Escolha uma capa','Toque primeiro na imagem que deseja revisar.')});
 button210(bar,'Salvar ordem',async()=>{
 if(current()!==c)throw Error('Dados atualizados. Reabra o perfil.');
 list.forEach((p,i)=>p.rank=i);await saveState();d.close();toast('Ordem salva na prévia')
 },'primary')
}
async function applyBatch210(date,status,format,caption){
 const list=allPublications().filter(x=>batch210.has(x.post.id)).map(x=>x.post);
 if(!list.length)return result210('Seleção vazia','Escolha publicações.');
 if(!date&&!status&&!format&&!caption)return result210('Sem mudanças','Escolha uma data, estado, formato ou legenda.');
 if(!confirm('Aplicar a alteração em '+list.length+' publicações?'+(date?' Nova data para todas: '+fmtDate(date):'')))return;
 for(const p of list){
 if(date)p.date=date;
 if(status)p.status=status;
 if(format&&!p.slides?.length)p.format=format;
 if(caption){p.obs=caption;p.custom=true}
 }
 await saveState();log210(list.length+' publicações editadas em lote');batch210.clear();renderAll();toast('Lote atualizado');return true
}
function move210(date){return applyBatch210(date)}
function multi210(c){
 const d=panel210('Editar em lote'),s=d.lastChild;
 batch210.clear();
 const list=c?getPosts(c):allPublications().filter(x=>x.post.date.startsWith(globalMonth)&&($('globalClientFilter').value==='todos'||x.client.id===$('globalClientFilter').value)&&($('globalStatusFilter').value==='todos'||x.post.status===$('globalStatusFilter').value)).map(x=>x.post);
 s.innerHTML=`<p>Marque as publicações e ajuste apenas os campos desejados.</p><div class="bar210"><label>Data comum<input type="date"></label><select aria-label="Status"><option value="">Manter estado</option>${options210('')}</select><select aria-label="Formato"><option value="">Manter formato</option>${formats210.slice(0,3).map(x=>'<option>'+x+'</option>').join('')}</select></div><textarea rows="2" maxlength="2200" placeholder="Nova legenda (opcional)"></textarea><div class="bar210"></div><div class="items210"></div>`;
 const bar=s.querySelectorAll('.bar210')[1],box=s.lastChild;
 const picked=el210('b');bar.append(picked);
 function count(){picked.textContent=batch210.size+' selecionadas'}
 for(const p of list){
 const row=el210('label');row.innerHTML=`<input type="checkbox" value="${esc(p.id)}">${mini210(p)}<span>${esc(c?.name||state.clients.find(x=>x.posts.includes(p))?.name)} · ${fmtDate(p.date)} · ${statusLabel(p.status)}<br>${esc(p.format||'Feed')} · ${!imgOf(p)?'Sem imagem local':p.w+' × '+p.h+' px'+(Math.max(p.w,p.h)<600?' · resolução baixa':'')}</span>`;
 row.firstChild.onchange=e=>{if(e.target.checked)batch210.add(p.id);else batch210.delete(p.id);count()};box.append(row)
 }
 count();button210(bar,'Todas',()=>{for(const x of box.querySelectorAll('input')){x.checked=true;batch210.add(x.value)}count()});
 button210(bar,'Aplicar',async()=>{const [a,b]=s.querySelectorAll('select');if(await applyBatch210(s.querySelector('input').value,a.value,b.value,s.querySelector('textarea').value.trim()))d.close()},'primary');
 if(!c)button210(bar,'Arrastar no calendário',()=>{if(!batch210.size)return;d.close();renderGlobalCalendar();toast('Arraste uma das selecionadas para o dia desejado.')})
}
function tools210(c){
 const box=el210('div');box.className='bar210';$('periodBox').after(box);
 button210(box,'Editar em lote',()=>multi210(c));button210(box,'Legendas',()=>library210(c));button210(box,'Personalizar PDF',()=>preferences210(c));
 button210(box,'Importar pasta',()=>{$('pClient').value=c.id;$('pDate').value=hoje;$('pStatus').value='rascunho';$('fmt210').value='Feed';folder210.click()});
}
const folder210=el210('input');folder210.type='file';folder210.multiple=true;folder210.accept='image/*';folder210.setAttribute('webkitdirectory','');
folder210.onchange=()=>{const files=[...folder210.files].filter(x=>/^image\/(png|jpeg|webp)$/.test(x.type)).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR',{numeric:true}));folder210.value='';if(!files.length)return toast('Nenhuma imagem compatível');$('carousel210').checked=false;startBulk(files)};
for(const [key,id] of [['pStatus','fmt210'],['eStatus','efmt210']]){
 const sel=$(key);sel.innerHTML=options210('rascunho');
 const label=el210('label','Formato');label.innerHTML+=' <select id="'+id+'">'+formats210.slice(0,3).map(x=>'<option>'+x+'</option>').join('')+'</select>';sel.parentNode.after(label)
}
$('globalStatusFilter').innerHTML='<option value="todos">Todos os estados</option>'+options210('');
const bulk210=el210('div');bulk210.innerHTML='<label><input type="checkbox" id="carousel210"> Carrossel (2 a 10 imagens na ordem exibida)</label><div class="bar210"><input type="date" aria-label="Data inicial"><select aria-label="Estado do lote">'+options210('agendada')+'</select><select aria-label="Intervalo"><option value="0">Mesmo dia</option><option value="1">Diariamente</option><option value="7">Semanalmente</option></select></div>';
$('bulkList').before(bulk210);
button210(bulk210.lastChild,'Distribuir',()=>{
 const a=bulk210.querySelector('input[type=date]').value,[b,k]=bulk210.querySelectorAll('select');if(!a)return;
 bulkItems.forEach((it,i)=>{const d=new Date(a+'T12:00:00');d.setDate(d.getDate()+i*Number(k.value));it.date=isoLocal(d);it.status=b.value});renderBulk()
});
const top210=el210('div');top210.className='bar210';$('dashboardStats').before(top210);
button210(top210,'Integridade e backups',integrity210,'primary');button210($('dadosMenu'),'Integridade e backups',()=>{toggleMenu(false);integrity210()},'mi');
const wait210=button210(top210,'A confirmar',()=>{setPage('calendario');$('globalStatusFilter').value='confirmar';const p=allPublications().find(x=>x.post.status==='confirmar');if(p)globalMonth=p.post.date.slice(0,7);$('globalClientFilter').value='todos';renderGlobalCalendar()});
const cbar210=el210('div');cbar210.className='bar210';$('globalCalendar').before(cbar210);
button210(cbar210,'Selecionar e reagendar',()=>multi210(null));button210(cbar210,'Limpar seleção',()=>{batch210.clear();renderGlobalCalendar()});
const sel210=el210('b');cbar210.append(sel210);


const started=init().then(()=>{ready=true;if(autoDir)scheduleAutoBackup()}).catch(err=>{console.error(err);toast('Confira a conexão e o armazenamento deste aparelho.')});
active={owner,refresh(force){if(ready&&alive()){if(force)dsLast=0;dsPull(false)}},async show(id){
 await started;if(!alive())return;
 if(!id)return;
 let c=state.clients.find(x=>x.ds===id);
 if(!c){await dsPull(true);c=state.clients.find(x=>x.ds===id)}
 if(c)selectClient(c.id);else{setPage('clientes');toast('Confira o vínculo do cliente e a sincronização de Social.')}
},dispose(){controller.abort();effects.disconnect();clearInterval(poll);clearTimeout(autoTimer);if(previewURL)URL.revokeObjectURL(previewURL);root.replaceChildren();delete host.actions}};
return active;
}
return {mount,refresh:()=>active?.refresh(true),show:id=>mount().show(id)};
})();

