/* Histórico diário com uma transação por conta. Nunca apaga a última cópia boa em caso de falha. */
(()=>{
 const store='daily';
 let opening,timer,job=null;
 function db(){
   if(!opening)opening=new Promise((resolve,reject)=>{
     const r=indexedDB.open('dagner-gestao-local',1);
     r.onupgradeneeded=()=>r.result.createObjectStore(store);
     r.onsuccess=()=>resolve(r.result);
     r.onerror=()=>reject(r.error);
   });
   return opening;
 }
 async function transaction(uid,update){
   const base=await db();
   return new Promise((resolve,reject)=>{
     const t=base.transaction(store,update?'readwrite':'readonly'),s=t.objectStore(store),r=s.get(uid);
     let rows;
     r.onsuccess=()=>{rows=r.result||[];if(update){rows=update(rows);s.put(rows,uid);}};
     t.oncomplete=()=>resolve(rows);
     t.onabort=()=>reject(t.error||Error('Cópia indisponível.'));
   });
 }
 async function capture(manual=false){
   const uid=_appUserId,g=session122,day=todayDs();
   if(!uid||!sb||!navigator.onLine)throw Error('Conecte-se à sua conta para criar a cópia.');
   if(job)return job;
   job=(async()=>{
     const copies=await transaction(uid);
     if(g!==session122)return;
     if(!manual&&copies.some(r=>r.day===day)){
       if(DS130.get('external',false)&&DS130.get('lastExternal','')!==day){
         await Pro.external(uid,day,copies.find(r=>r.day===day).payload);
         if(g===session122)DS130.save('backupError','');
       }
       return;
     }
     const payload=await collectBackup130();
     if(payload.pendencias.length)throw Error('Cópia incompleta. Verifique '+payload.pendencias.join(', ')+'.');
     if(g!==session122||(!manual&&!DS130.get('auto',true)))return;
     await transaction(uid,rows=>[{day,payload},...rows.filter(r=>r.day!==day)].slice(0,7));
     if(g===session122)await Pro.external(uid,day,payload);
     DS130.save('backupError','');
     window.dispatchEvent(new Event('ds-copies'));
   })().finally(()=>{job=null;});
   return job;
 }
 function schedule(){
   clearTimeout(timer);
   if(!DS130.get('auto',true)||!_appUserId||!last122||failed122.length)return;
   const g=session122;
   timer=setTimeout(()=>{
     if(document.hidden||g!==session122)return;
     capture().catch(e=>{if(g===session122){DS130.save('backupError',e.message);window.dispatchEvent(new Event('ds-copies'));}});
   },8000);
 }
 window.addEventListener('ds-refreshed',schedule);
 window.addEventListener('ds-session-end',()=>clearTimeout(timer));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
 DS130.copies={capture,schedule,list:()=>_appUserId?transaction(_appUserId):Promise.resolve([])};
})();
