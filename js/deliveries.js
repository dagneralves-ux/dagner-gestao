/* ── ENTREGAS (marcar arte como feita salva no banco sem duplicar) ── */
const _togglingEntregas=new Set();
async function registrarEntrega(clienteId, dataStr){
  const key=taskKey(dataStr,clienteId);
  if(_togglingEntregas.has(key)) return;
  if(_appUserId&&(!navigator.onLine||Cloud160.has('entrega/'+dataStr+'/'+clienteId))){Cloud160.delivery(clienteId,dataStr);return;}
  _togglingEntregas.add(key);
  try{
    const {data:{user}}=await authUser();
    if(done.has(key)){
      // Desmarcar: remove todas as ocorrências daquele cliente+data no banco (elimina eventuais duplicatas antigas)
      const {error:delErr}=await sb.from('entregas').delete()
        .eq('user_id',user.id).eq('cliente_id',clienteId).eq('data_entrega',dataStr);
      if(delErr) throw delErr;
      entregas=entregas.filter(e=>!(String(e.clienteId)===String(clienteId)&&e.dataEntrega===dataStr));
      done.delete(key);
    } else {
      const {data,error}=await sb.from('entregas').insert({
        user_id:user.id, cliente_id:clienteId, data_entrega:dataStr
      }).select().single();
      if(error){
        if(String(error.code)==='23505'||/duplicate|unique/i.test(error.message||'')){
          await fetchEntregas();
        } else {
          throw error;
        }
      } else if(data){
        entregas=entregas.filter(e=>!(String(e.clienteId)===String(clienteId)&&e.dataEntrega===dataStr));
        entregas.push({id:data.id,clienteId:data.cliente_id,dataEntrega:data.data_entrega});
      }
      done.add(key);
    }
    saveDone();
  }finally{
    _togglingEntregas.delete(key);
  }
}

/* ════════════════════════════════════
   DONE / CHECKLIST
════════════════════════════════════ */
let DONE_KEY='ds_done_v5';
function setDoneUser(uid){ DONE_KEY='ds_done_v5_'+uid; }
function loadDone(){
  /* Carrega apenas o cache local (localStorage).
     A sincronização com a tabela entregas do Supabase é feita
     separadamente em syncDoneFromEntregas(), após fetchEntregas()
     concluir — evitando o bug de iterar um array ainda vazio. */
  try{
    const r=JSON.parse(local140.getItem(DONE_KEY)||'{}');
    done=new Set((r.items||[]).filter(k=>!isBlockedDs(k.split('_')[0])));
  }catch{ done=new Set(); }
}
function syncDoneFromEntregas(){
  /* Popula o set done com todas as entregas vindas do Supabase.
     Deve ser chamada APÓS fetchEntregas() ter completado. */
  done=new Set(entregas.map(e=>taskKey(e.dataEntrega,e.clienteId)));
  saveDone();
}
function saveDone(){try{local140.setItem(DONE_KEY,JSON.stringify({items:[...done]}));}catch{cacheIssue122=true;}}
function taskKey(ds,cid){ return `${ds}_${cid}`; }
function isDone(ds,cid){ return done.has(taskKey(ds,cid)); }
async function toggleTask(ds,cid,skipRender){
  try{ await registrarEntrega(cid,ds); }
  catch(e){ toast('Erro ao registrar: '+e.message,'err'); return; }
  if(!skipRender) render();
}

