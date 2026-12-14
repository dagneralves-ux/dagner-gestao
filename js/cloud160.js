/* Dagner V160. Local state is the working copy. A per-account baseline makes offline
   edits durable and permits three-way reconciliation without a last-writer clock. */
window.Cloud160=(()=>{
'use strict';
const $=id=>document.getElementById(id);
const strings=['ds_meu_whats','ds_relat_url','ds_brand_logo_url','ds119_compact','ds_rail'];
const configs=[...strings,'ds_modelos_leg','ds_stopwatch_v99','ds_v100_priorities','ds_pix_cfg_v109','ds_extras_fin_v109','ds_time_logs_v109','ds_desp_end_v110','ds_finance_v120','ds_schedule150','sz_custom_dates_v80','ds_cli_extra_v59','ds_avisos_vistos','ds_apr_aplicadas'];
const groups=['pro','prefs','log','read'];
const labels={pro:'Estúdio e Pro',prefs:'Painel',log:'Avisos',read:'Leituras',cfg:'Preferências',art:'Galeria',versions:'Versões',steps:'Subtarefas',contracts:'Contratos',pins150:'Comentários',brands150:'Identidade',events:'Lixeira e atividade',layout150:'Layout',capacity:'Capacidade',template:'Mensagem',hour:'Custo por hora',inc:'Reajuste',ds_schedule150:'Programação',ds_time_logs_v109:'Tempo',ds_extras_fin_v109:'Extras',ds_finance_v120:'Metas e reajustes',ds_pix_cfg_v109:'PIX',sz_custom_dates_v80:'Datas sazonais',ds_stopwatch_v99:'Cronômetro',ds_rail:'Menu',ds119_compact:'Produção compacta'};
const categories={clientes:'Clientes',tarefas:'Tarefas',demandas:'Demandas',entregas:'Entregas',pagamentos:'Pagamentos',despesas:'Despesas',briefings:'Briefings',lembretes:'Lembretes'};
const stamp=v=>v?new Date(v).toLocaleString('pt-BR'):'Ainda não confirmado';
let state=null;
const current=s=>s&&s===state&&s.uid===_appUserId&&s.g===session122;
const fail=e=>e?.message||String(e);
const json=JSON.stringify;
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
function canon(v){return json(v,(_,x)=>obj(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x)}
const equal=(a,b)=>a===b||canon(a)===canon(b);
const union=(...v)=>[...new Set(v.flatMap(x=>Object.keys(x||{})))].filter(k=>!['__proto__','constructor','prototype'].includes(k));
const name=(s,k)=>groups.includes(k)?'dagner130_'+s.uid+'_'+k:k+'_'+s.uid;
const title=path=>path.map(x=>labels[x]||x).join(' › ');
function decode(k,v){if(v==null)return undefined;return strings.includes(k)?v:JSON.parse(v)}
function local(s){
 const doc={cfg:{}};
 for(const k of [...groups,...configs]){
  const value=decode(k,localStorage.getItem(name(s,k)));
  if(value!==undefined)(groups.includes(k)?doc:doc.cfg)[k]=value;
 }
 return doc;
}
function legacy(rows){
 const cfg={};
 for(const k of configs)if(rows?.[k]!=null)cfg[k]=decode(k,rows[k]);
 return {cfg};
}
function apply(s,doc){
 if(!current(s))return;
 const keys=[],changes=[];
 for(const k of [...groups,...configs]){
  const v=groups.includes(k)?doc[k]:doc.cfg?.[k],n=name(s,k),old=localStorage.getItem(n);
  if(equal(v,decode(k,old)))continue;
  changes.push([n,old]);keys.push(k);
 }
 try{
  for(const k of keys){
   const v=groups.includes(k)?doc[k]:doc.cfg?.[k],n=name(s,k);
   if(v===undefined)localStorage.removeItem(n);else localStorage.setItem(n,strings.includes(k)?v:json(v));
  }
 }catch(err){
  for(const [k,v] of changes.reverse())v===null?localStorage.removeItem(k):localStorage.setItem(k,v);
  throw err;
 }
 if(!keys.length&&!s.first)return;
 s.first=false;
 if(keys.includes('sz_custom_dates_v80')){szLoadCustom();_szCache={key:null,val:null};renderSazonaisNoCalendario()}
 for(const k of keys)window.dispatchEvent(new CustomEvent('ds-cfg-pulled',{detail:{key:k}}));
 window.dispatchEvent(new CustomEvent('ds-cloud160',{detail:keys}));
 if(calYear)render();
}
// Lists with persistent identities keep independent additions and deletions.
function listKey(path,x){
 const leaf=path.at(-1);
 if(leaf==='events')return String(x.at)+'/'+x.text;
 if(leaf==='versions')return canon([x.cid,x.job,x.at,x.reply,x.urls,x.comment]);
 if(leaf==='art')return x.uid160||canon([x.cid,x.job,x.date,x.label,x.url]);
 return x?.id??x?._id??canon(x);
}
function merge(base,mine,theirs,path,conflicts,choices){
 if(equal(mine,theirs))return mine;
 if(equal(base,mine))return theirs;
 if(equal(base,theirs))return mine;
 if(obj(mine)&&obj(theirs)&&(base===undefined||obj(base))){
  const result={};
  for(const k of union(base,mine,theirs)){
   const item=merge(base?.[k],mine[k],theirs[k],[...path,k],conflicts,choices);
   if(item!==undefined)result[k]=item;
  }
  return result;
 }
 if(Array.isArray(mine)&&Array.isArray(theirs)&&!['layout150','order'].includes(path.at(-1))&&(base===undefined||Array.isArray(base))){
  const indexed=a=>{const m=new Map();for(const v of a){let k=String(listKey(path,v));while(m.has(k))k+='+';m.set(k,v)}return m};
  const a=indexed(base||[]),b=indexed(mine),c=indexed(theirs),out=[];
  for(const k of new Set([...c.keys(),...b.keys()])){
   const item=merge(a.get(k),b.get(k),c.get(k),[...path,k],conflicts,choices);
   if(item!==undefined)out.push(item);
  }
  if(['events','log'].includes(path.at(-1)))out.sort((x,y)=>y.at-x.at);
  if(['art','versions'].includes(path.at(-1)))out.sort((x,y)=>(y.created160||Date.parse(y.at)||0)-(x.created160||Date.parse(x.at)||0));
  return out;
 }
 const key=canon([path,mine,theirs]);
 const pick=choices.get(key);
 if(!pick)conflicts.push({path,mine,theirs,key});
 return pick==='cloud'?theirs:mine;
}
async function rpc(s,op,args={}){
 if(!current(s))throw Error('Sessão alterada');
 const {data,error}=await sb.rpc('dagner_sync160',{op,args:{...args,account:s.uid}});
 if(!current(s))throw Error('Sessão alterada');
 if(error)throw Error(/PGRST202|42883/.test(error.code)||/could not find the function/i.test(error.message)?'Execute o SQL da V160 neste projeto.':error.message);
 if(!data)throw Error('Servidor sem confirmação.');
 return data;
}
const pending=s=>s.queue.length+Object.values(tarefasLocalGetAll()).flat().length+s.changes+s.conflicts.length;
function report(s){
 if(!current(s))return;
 const n=pending(s),d=s.remote||{};
 const status=!navigator.onLine?'Sem internet':s.error?'Atenção':s.conflicts.length?'Escolha a versão':s.busy?'Conferindo…':n?'Envio pendente':s.at?'Sincronizado':'Aguardando';
 $('cloud160').innerHTML=`<div><strong>Nuvem Pro</strong><b>${status}</b></div><div>Alterações pendentes <b>${n}</b></div>
 <div>Última sincronização Pro <b>${stamp(s.at)}</b></div><div>Última cópia no servidor <b>${stamp(d.last?.at)}</b></div>
 <div>Agendamento diário <b>${d.scheduled===true?'Ativo':d.scheduled===false?'Pendente':'A verificar'}</b></div>
 <div>Integridade da cópia <b>${s.checked?'Verificada · #'+s.checked:'Verifique ao abrir'}</b></div>
 ${s.error?'<p>'+esc(s.error)+'</p>':''}${s.conflicts.length?'<button data-c160="conflict">Revisar diferenças</button>':''}
 ${s.queue.length?button("queue","Revisar fila"):""}<button data-c160="history">Cópias e versões</button><button data-c160="copy">Salvar na nuvem</button>`;
 const dot=$('sync-dot');
 dot.classList.toggle('warn160',!!(s.error||n||!navigator.onLine));
 if(s.error||n){dot.dataset.tip='Nuvem Pro · '+status;dot.setAttribute('aria-label',dot.dataset.tip);dot.querySelector('.sync-lbl').textContent=status}
}
function schedule(ms=650){
 const s=state;if(!current(s))return;
 clearTimeout(s.timer);s.timer=setTimeout(()=>run(s),ms);
}
function touch(k){
 const s=state;if(!current(s)||!s.keys.includes(k))return;
 s.changes=1;report(s);schedule();
}
async function reconcile(s){
 for(let i=0;i<5;i++){
  const prev=JSON.parse(localStorage.getItem(s.prefix+'base')||'null');
  const remote=await rpc(s,'read',{rev:prev?.rev??-1});s.remote=remote;
  const theirs=remote.rev===0?legacy(remote.legacy):(remote.doc||prev?.doc);
  if(!theirs)throw Error('Revisão não encontrada.');
  const mine=local(s),conflicts=[];
  const doc=merge(prev?.doc||{},mine,theirs,[],conflicts,s.choices);
  s.conflicts=conflicts;s.changes=0;
  if(conflicts.length){report(s);return false}
  let rev=remote.rev;
  if(!equal(doc,theirs)||!rev){
   const updated=await rpc(s,'write',{rev,doc});
   if(updated.retry)continue;
   s.remote=updated;rev=updated.rev;
  }
  if(!current(s))return false;
  if(!equal(mine,local(s)))continue;
  apply(s,doc);
  localStorage.setItem(s.prefix+'base',json({rev,doc}));
  s.choices.clear();s.at=Date.now();s.changes=equal(doc,local(s))?0:1;
  if(s.changes)schedule();
  return true;
 }
 throw Error('A conta mudou durante o envio. Vamos conferir novamente.');
}
async function run(s=state){
 if(!current(s)||!navigator.onLine||!sb?.rpc){if(current(s))report(s);return false}
 if(s.busy){s.again=true;return s.busy}
 s.error='';
 s.busy=(async()=>{
  try{
   if(!await reconcile(s))return false;
   if(s.queue.length)await flush(s);
   if(!current(s))return false;
   if(!s.remote.daily){
    await rpc(s,'copy',{kind:'diaria'});
    s.remote=await rpc(s,'read',{rev:s.remote.rev});
   }
   if(!s.ready){s.ready=true;window.dispatchEvent(new Event('ds-ready160'))}
   return true;
  }catch(e){if(current(s))s.error=fail(e);return false}
 })().finally(()=>{s.busy=null;if(current(s)){paint122();report(s);if(s.again){s.again=false;schedule()}}});
 report(s);return s.busy;
}
function queue(item){
 const s=state;if(!current(s))throw Error('Entre na conta antes de editar.');
 const next=s.queue.filter(x=>x.key!==item.key);
 const first=s.queue.find(x=>x.key===item.key);
 if(first)item.before=first.before;
 item.token=crypto.randomUUID();
 if(!equal(item.before,item.after))next.push(item);
 localStorage.setItem(s.prefix+'queue',json(next));s.queue=next;report(s);schedule();
 toast('Alteração guardada neste aparelho. Envio pendente.','inf');
}
function delivery(id,ds){
 const old=entregas.find(e=>e.dataEntrega===ds&&String(e.clienteId)===String(id));
 const after=old?null:{id:crypto.randomUUID(),cliente_id:id,data_entrega:ds};
 queue({key:'entrega/'+ds+'/'+id,table:'entregas',before:old?{id:old.id,cliente_id:id,data_entrega:ds}:null,after});
 entregas=entregas.filter(e=>e!==old);if(after)entregas.push({id:after.id,dataEntrega:ds,clienteId:id});
 syncDoneFromEntregas();saveCache();
}
async function flush(s){
 let changed=false;
 for(const item of [...s.queue]){
  if(!current(s))return;
  const {table,before,after}=item;
  if(!['entregas','tarefas','demandas','briefings','despesas','clientes'].includes(table))throw Error('Categoria local inválida');
  const row=before||after;
  let query=sb.from(table).select('*').eq('user_id',s.uid);
  if(table==='entregas')query=query.eq('cliente_id',row.cliente_id).eq('data_entrega',row.data_entrega);
  else if(table==='briefings')query=query.eq('cliente_id',row.cliente_id);
  else query=query.eq('id',row.id);
  const {data,error}=await query.maybeSingle();if(error)throw error;
  if(!current(s))return;
  const matches=o=>o?data&&Object.keys(o).every(k=>equal(data[k],o[k])):!data;
  if(!matches(after)){
   if(!matches(before)){
    s.blocked=item;
    throw Error('Registro alterado em outro aparelho. Revise a fila antes de continuar.');
   }
   let write;
   if(!before)write=sb.from(table).insert({...after,user_id:s.uid});
   else{
    write=(after?sb.from(table).update(after):sb.from(table).delete()).eq('user_id',s.uid).eq('id',data.id);
    for(const [k,v] of Object.entries(before))if(k!=='id')write=v==null?write.is(k,null):write.eq(k,obj(v)||Array.isArray(v)?json(v):v);
   }
   const r=await write.select().single();if(r.error)throw r.error;
  }
  if(!current(s))return;
  s.queue=s.queue.filter(x=>x.token!==item.token);
  localStorage.setItem(s.prefix+'queue',json(s.queue));changed=true;s.blocked=null;
 }
 if(changed)await reload(s);
}
async function reload(s){
 if(!current(s))return;
 await refreshData(true);if(!current(s))return;
 await Promise.allSettled([loadTarefasPendentes(),loadTarefasMes(calYear,calMonth),window.dsRefreshBoard?.(),window.refreshExpenses130?.()]);
}

const dlg=document.createElement('dialog');dlg.id='vault160';dlg.setAttribute('aria-label','Cópias e sincronização');document.body.append(dlg);dlg.onkeydown=e=>e.stopPropagation();
const button=(op,label,i='')=>`<button type="button" data-c160="${op}" data-i="${i}">${esc(label)}</button>`;
const snippet=x=>x===undefined?'Removido':typeof x==='string'?x:json(x,null,2);
const preview=x=>'<pre>'+esc(snippet(x))+'</pre>';
function page(title,text){
 dlg.innerHTML=`<div class="vtop"><div><small>DAGNER GESTÃO　 /　 NUVEM</small><h2>${esc(title)}</h2></div>${button('close','Fechar')}</div><div class="vbody">${text}</div>`;
 if(!dlg.open)dlg.showModal();
}
function conflicts(s){
 const diff=s.conflicts.find(x=>!s.choices.has(x.key));
 if(!diff){dlg.close();return run(s)}
 s.pick=diff;
 page('Revisar diferenças',`<p>${esc(title(diff.path))}</p><p>Escolha o conteúdo a manter nos dois aparelhos. As outras alterações serão combinadas.</p>
 <section>${button('mine','Manter deste aparelho')}${preview(diff.mine)}</section>
 <section>${button('cloud','Manter da nuvem')}${preview(diff.theirs)}</section>${button('local','Baixar dados Pro locais')}`);
}
function download(doc,prefix){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([json(doc,null,2)],{type:'application/json'}));
 a.href=url;a.download=prefix+'-'+todayDs()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
const kinds={inicial:'Antes da primeira sincronização',diaria:'Diária',versao:'Versão Pro',manual:'Manual',antes:'Antes de restaurar'};
async function history(s){
 const list=await rpc(s,'list');s.list=list;
 page('Cópias e versões',`<p>As cópias diárias incluem a base da conta. Versões Pro guardam configurações e dados do Estúdio. Imagens são referências externas.</p>
 ${button('copy','Criar cópia agora')} ${button('queue','Fila local · '+s.queue.length)}
 ${list.map((b,i)=>`<section class="vrow"><div><b>${esc(kinds[b.kind]||b.kind)}</b><small>${stamp(b.at)}</small></div>${button('pick','Abrir',i)}</section>`).join('')}`);
}
function selection(s){
 const payload=s.snapshot.payload,doc=payload.pro160||{};
 s.options=[];
 for(const k of Object.keys(categories))if(payload[k]?.length)s.options.push({label:categories[k],k,rows:payload[k]});
 for(const k of ['pro','cfg','prefs','log','read'])if(doc[k]){
  const rows=['log','read'].includes(k)?[{name:k,value:doc[k]}]:Object.entries(doc[k]).map(([name,value])=>({name,value}));
  if(rows.length)s.options.push({label:labels[k],k,rows,part:true});
 }
 page('Cópia verificada',`<p>${stamp(s.snapshot.at)} · O conteúdo confere com a soma de verificação gravada. ${payload.social200?'Social incluído. Para recuperar publicações ausentes, baixe este arquivo e use Importar backup no módulo Social. ':''}Selecione um registro para consultar ou recuperar. Restaure o cliente antes dos seus vínculos.</p>
 ${button('history','Voltar')} ${button('download','Baixar arquivo de consulta')}
 <label>Categoria<select id="group160">${s.options.map((a,i)=>`<option value="${i}">${a.label} · ${a.rows.length}</option>`).join('')}</select></label>
 <label>Buscar<input id="search160" type="search" placeholder="Nome, data ou descrição"></label><div id="rows160"></div>`);
 $('group160').value=String(Math.min(s.group||0,Math.max(0,s.options.length-1)));
 function draw(){
  const box=$('rows160');s.group=+$('group160').value||0;const category=s.options[s.group];
  if(!category){box.textContent='Nenhum registro restaurável nesta cópia.';return}
  const query=DS130.normalize($('search160').value);
  box.innerHTML=category.rows.map((r,i)=>{
   const company=payload.clientes?.find(c=>c.id===r.cliente_id)?.empresa;
   const label=category.part?labels[r.name]||r.name:[r.empresa||company,r.texto||r.titulo||r.descricao,r.data_entrega||r.data_tarefa||r.data||r.mes_referencia].filter(Boolean).join(' · ')||r.id;
   if(query&&!DS130.normalize(label).includes(query))return '';
   return `<section class="vrow"><span>${esc(label)}</span>${button('detail','Conferir',i)}</section>`;
  }).join('')||'<p>Nenhum resultado.</p>';
 }
 $('group160').onchange=$('search160').oninput=draw;draw();
}
function queueView(s){
 page('Registros pendentes',`<p>Confira a alteração local. Se houver conflito, guarde uma cópia antes de descartar o envio. O registro no servidor será mantido.</p>${button('exportQueue','Baixar fila')}
 ${s.queue.map((x,i)=>`<section><b>${esc(categories[x.table])}</b>${preview(x.after||'Desmarcar entrega')}${button('discard','Descartar envio',i)}</section>`).join('')||'<p>Sem envios pendentes.</p>'}`);
}
async function action(op,i,s){
 switch(op){
 case 'close':dlg.close();return;
 case 'queue':return queueView(s);
 case 'exportQueue':return download(s.queue,'fila-local');
 case 'discard':if(confirm('Descartar esta alteração somente neste aparelho?')){
  s.queue.splice(i,1);localStorage.setItem(s.prefix+'queue',json(s.queue));s.blocked=null;
  await reload(s);if(current(s)){queueView(s);schedule()}
 }return;
 case 'local':return download(local(s),'pro-local');
 case 'mine':case 'cloud':s.choices.set(s.pick.key,op);return conflicts(s);
 case 'conflict':return conflicts(s);
 case 'copy':
  if(!await run(s)||pending(s))throw Error(s.error||'Conclua as pendências antes da cópia.');
  await rpc(s,'copy');await run(s);return history(s);
 case 'history':return history(s);
 case 'pick':{
  const id=s.list[i].id;s.snapshot=await rpc(s,'get',{id});s.id=id;s.checked=id;s.group=0;
  selection(s);report(s);return;
 }
 case 'download':return download(s.snapshot,'arquivo-servidor-'+s.id);
 case 'select':return selection(s);
 case 'detail':{
  const group=s.options[s.group],row=group.rows[i];s.row=row;
  page(group.label,button('select','Voltar')+preview(group.part?row.value:row)+button('restore',group.part?'Restaurar esta seção':'Recuperar registro'));
  return;
 }
 case 'restore':{
  const group=s.options[s.group],row=s.row;
  if(!confirm('Restaurar na conta atual? Uma cópia do estado anterior será criada.'))return;
  if(!await run(s)||pending(s))throw Error(s.error||'Conclua as pendências primeiro.');
  if(group.part){
   const doc=local(s),rev=s.remote.rev;
   if(['log','read'].includes(group.k))doc[group.k]=row.value;
   else{doc[group.k]??={};doc[group.k][row.name]=row.value}
   const base=json(local(s));
   await rpc(s,'copy');
   if(base!==json(local(s)))throw Error('Dados locais alterados. Tente novamente.');
   const result=await rpc(s,'write',{doc,rev});
   if(result.retry)throw Error('Esta conta mudou em outro aparelho. Atualize antes de restaurar.');
   await run(s);
  }else{
   const args={id:s.id,section:group.k,row:row.id};
   let result=await rpc(s,'restore',args);
   if(result.confirm){
    if(!confirm('Já existe um registro diferente. Substituir este conteúdo atual pela versão selecionada?\n\n'+json(result.current,null,2)))return;
    result=await rpc(s,'restore',{...args,expected:result.confirm});
    if(result.confirm)throw Error('Registro alterado durante a restauração. Revise novamente.');
   }
   await reload(s);
  }
  if(current(s)){page('Restauração concluída','<p>Confira a versão recuperada no módulo de origem. Algumas telas precisam ser reabertas.</p>'+button('select','Consultar outra versão'));schedule()}
  return;
 }
 }
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-c160]'),s=state;if(!b||!current(s))return;
 b.disabled=true;
 try{await action(b.dataset.c160,+b.dataset.i,s)}
 catch(err){if(current(s))page('Não foi possível concluir','<p>'+esc(fail(err))+'</p>'+button('history','Cópias')+' '+button('queue','Fila local'))}
 finally{b.disabled=false}
});
function start(){
 const uid=_appUserId,prefix='ds160_'+uid+'_';
 const s=state={uid,prefix,g:session122,first:true,queue:[],choices:new Map(),changes:0,conflicts:[],keys:[...groups,...configs].map(k=>name({uid},k))};
 try{s.queue=JSON.parse(localStorage.getItem(prefix+'queue')||'[]');
 const prev=JSON.parse(localStorage.getItem(prefix+'base')||'null');
 s.changes=equal(prev?.doc,local(s))?0:1;
 }catch{ s.error='Dados locais ilegíveis. Exporte uma cópia antes de continuar.';report(s);return}
 schedule(350);
}
window.addEventListener('ds-session122',start);
window.addEventListener('ds-session-end',()=>{if(state)clearTimeout(state.timer);state=null;dlg.close();dlg.replaceChildren();$('cloud160').replaceChildren()});
window.addEventListener('online',()=>schedule(300));
window.addEventListener('offline',()=>report(state));
window.addEventListener('focus',()=>schedule(400));
window.addEventListener('storage',e=>{if(current(state)&&state.keys.includes(e.key))schedule()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(200)});
$('retry122').addEventListener('click',()=>run());
setInterval(()=>{if(!document.hidden&&current(state))run()},25000);
async function task(id,concluida){
 const key='tarefas/'+id;
 if(_appUserId&&(!navigator.onLine||state?.queue.some(x=>x.key===key)))return queue({key,table:'tarefas',before:{id,concluida:!concluida},after:{id,concluida}});
 const {error}=await sb.from('tarefas').update({concluida}).eq('id',id);if(error)throw error;
}
async function protectClient(){
 const s=state;
 if(!current(s)||!await run(s)||pending(s))throw Error(s?.error||'Conclua a sincronização antes da exclusão definitiva.');
 await rpc(s,'copy',{kind:'antes'});schedule();
}
return {info210:()=>current(state)?{queue:pending(state),conflicts:state.conflicts.length,backup:state.remote?.last?.at}:null,protectClient,task,run,queue,delivery,touch,report:()=>report(state),ready:()=>current(state)&&state.ready&&!state.conflicts.length&&!state.error,
 routine:async(client,day,title)=>rpc(state,'routine',{client,day,title}),
 has:k=>current(state)&&state.queue.some(x=>x.key===k)};
})();

