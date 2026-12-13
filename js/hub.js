(()=>{
 if(/aprovar=/.test(location.hash))return;
 const $=id=>document.getElementById(id),hub=$('hub130'),root=document.documentElement;
 let view='prefs',history=false,items=[],rows=[],epoch=0;
 const date=t=>new Date(t).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
 function apply(){
   const flags=DS130.get('prefs',{});
   root.toggleAttribute('data-still',!!flags.motion);
   const panel=$('pulse123');
   for(const k of ['work','cash','care']){
     const off=flags[k]===false;
     $(k+'123').hidden=off;
     panel.querySelector('[data-act="tab-'+k+'"]').hidden=off;
   }
   const shown=[...panel.querySelectorAll('article:not([hidden])')];
   panel.dataset.count=shown.length;
   if(shown.length&&$(panel.dataset.pane+'123').hidden)panel.querySelector('#tabs123 button:not([hidden])').click();
   hub.querySelectorAll('[data-pref]').forEach(b=>{
     const k=b.dataset.pref;
     b.checked=k==='auto'?DS130.get('auto',true):k==='compact'?$('pc-compact').getAttribute('aria-pressed')==='true':k==='motion'?!!flags.motion:flags[k]!==false;
   });
 }
 function notices(){
   const all=history?DS130.get('log',[]):items;
   const read=DS130.get('read',[]);
   const count=items.filter(i=>!read.includes(i.id)).length;
   $('bell-btn').classList.toggle('has',!!count);$('bell-btn').querySelector('.bell-n').textContent=count>99?'99+':count;
   if(view!=='inbox'||!hub.open)return count;
   hub.querySelector('[data-do=current]').setAttribute('aria-pressed',String(!history));
   hub.querySelector('[data-do=history]').setAttribute('aria-pressed',String(history));
   $('notice130').innerHTML=all.map((a,i)=>'<button data-notice="'+i+'" class="notice '+(a.cls==='late'?'urgent':'')+'"><i class="ti ti-'+esc(a.ic)+'"></i><span><b>'+esc(a.t)+'</b><small>'+esc(a.s)+'</small><small>'+date(a.at)+'</small></span>'+(!read.includes(a.id)?'<em>Novo</em>':'')+'</button>').join('')||'<p>'+(history?'Nenhum aviso registrado neste navegador.':'Tudo em dia por aqui.')+'</p>';
   return count;
 }
 function record(list){list=[...list,...(window.Pro?.alerts()||[])];
   const log=DS130.get('log',[]),known=new Map(log.map(a=>[a.id,a]));
   items=list.map(a=>{
     const id=JSON.stringify([a.t,a.s,a.dem,a.tab,a.fresh?a.at:todayDs()]);
     const saved=known.get(id);
     return saved||{id,at:a.at?new Date(a.at).getTime():Date.now(),t:a.t,s:a.s,dem:a.dem,tab:a.tab,ic:a.ic,cls:a.cls};
   }).sort((a,b)=>Number(b.cls==='late')-Number(a.cls==='late'));
   const fresh=items.filter(a=>!known.has(a.id));
   if(fresh.length)DS130.save('log',[...fresh,...log].slice(0,100));
   return notices();
 }
 function read(all){
   DS130.save('read',[...new Set([...all.map(a=>a.id),...DS130.get('read',[])])].slice(0,500));
   notices();
 }
 async function copies(){
   if(!hub.open||view!=='copies')return;
   const token=++epoch,box=$('copies130');
   try{
     const result=await DS130.copies.list();if(token!==epoch)return;
     rows=result;
     box.innerHTML=(DS130.get('backupError','')?'<p>'+esc(DS130.get('backupError',''))+'</p>':'')+(rows.map(({payload:p},i)=>'<div class="saved130"><span>'+date(p.exportadoEm)+'<small>'+p.clientes.length+' clientes · '+p.entregas.length+' entregas</small></span><button data-download="'+i+'">Baixar</button><button data-restore="'+i+'">Importar</button></div>').join('')||'<p>Sem cópias locais por enquanto.</p>');
   }catch{box.textContent='Armazenamento local indisponível. Use Exportar JSON.';}
 }
 function openSettings(k='prefs'){
   view=k;
   $('h-title').textContent=({prefs:'Configurações',inbox:'Notificações',copies:'Backups'})[k];
   hub.querySelectorAll('[data-pane]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pane===k)));
   hub.querySelectorAll('[data-view130]').forEach(s=>s.hidden=s.dataset.view130!==k);
   if(!hub.open)hub.showModal();
   hub.querySelector('.h-body').scrollTop=0;history=false;apply();notices();copies();
 }
 hub.onkeydown=e=>e.stopPropagation();
 hub.onchange=e=>{
   const k=e.target.dataset.pref;if(!k)return;
   if(k==='compact')$('pc-compact').click();
   else if(k==='auto'){DS130.save(k,e.target.checked);DS130.copies.schedule();}
   else{DS130.save('prefs',{...DS130.get('prefs',{}),[k]:e.target.checked});}
   apply();
 };
 hub.onclick=async e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset,a=d.do;
   if(d.pane)return openSettings(d.pane);
   if(a==='history'||a==='current'){history=a==='history';notices();return;}
   if(a==='read'){read(history?DS130.get('log',[]):items);return;}
   if(d.notice!=null){
     const entry=(history?DS130.get('log',[]):items)[+d.notice];if(!entry)return;
     read([entry]);hub.close();
     if(entry.tab==='tarefas'){switchTab('tarefas');v100SetTaskFilter('atrasadas');}
     else if(entry.tab==='cobranca'){switchTab('cobranca');cbGoToday();v62Seg('cob');v100SetFinanceFilter('pendentes');}
     else if(entry.dem!=null){switchTab('demandas');await v61Api.load();if(v61Api.get().some(x=>String(x.id)===String(entry.dem)))v61Api.open(entry.dem);else toast('Demanda indisponível.','inf');}
     return;
   }
   if(a==='snapshot'){
     b.disabled=true;b.textContent='Salvando…';
     try{await DS130.copies.capture(true);await copies();}catch(err){$('copies130').textContent=err.message;}
     finally{b.disabled=false;b.textContent='Salvar agora';}return;
   }
   if(d.download!=null||d.restore!=null){
     const r=rows[Number(d.download??d.restore)];if(!r)return;
     const file=new File([JSON.stringify(r.payload,null,2)],'Gestao-'+r.day+'.json',{type:'application/json'});
     if(d.restore!=null){hub.close();handleRestore({target:{files:[file]}});return;}
     const link=document.createElement('a');link.href=URL.createObjectURL(file);link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000);return;
   }
   hub.close();
   const action={alerts:()=>v63Bell(),pix:()=>v109OpenPixModal(),rel:()=>openRelat(),sync:()=>$('sync-dot').click(),export:backupData,import:restoreData};
   action[a]?.();
 };
 Object.assign(DS130,{openSettings,record});
 window.addEventListener('ds-session-end',()=>{epoch++;hub.close();items=[];rows=[];$('copies130').replaceChildren();$('notice130').replaceChildren();$('bell-btn').classList.remove('has');});
 window.addEventListener('ds-session122',apply);window.addEventListener('ds-cloud160',()=>{apply();notices()});
 window.addEventListener('ds-copies',copies);
 apply();
})();
