/* Valores de cada lançamento são inteiros em centavos. */
window.local140=(()=>{
 const keys=['ds119_compact','ds_rail','ds_avisos_vistos','ds_apr_aplicadas','ds_brand_logo_url','ds_cli_extra_v59','ds_last_backup_at_v1','ds_stopwatch_client_v109','ds_tarefas_local_v1','ds_demandas_v61','ds_briefings_v61','ds_despesas_v62','ds_meu_whats','ds_modelos_leg','ds_stopwatch_v99','ds_pix_cfg_v109','sz_custom_dates_v80','ds_relat_url'];
 function name(k){try{return keys.includes(k)&&_appUserId?k+'_'+_appUserId:k}catch{return k}}
 return {keys,getItem:k=>localStorage.getItem(name(k)),setItem:(k,v)=>{const n=name(k);localStorage.setItem(n,v);window.Cloud160?.touch(n)},removeItem:k=>{const n=name(k);localStorage.removeItem(n);window.Cloud160?.touch(n)}};
})();
window.ledger=(()=>{
 const cents=n=>Math.round(Number(n||0)*100),money=n=>fmtBRL(n/100);
 function parse(s){
   s=s.trim();
   if(!/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/.test(s))return NaN;
   const n=cents(s.replaceAll('.','').replace(',','.'));
   return Number.isSafeInteger(n)?n:NaN;
 }
 function entries(p){
   if(!p)return [];
   try{
     const a=JSON.parse(p.observacao);
     if(a.dg===140&&Array.isArray(a.items)&&a.items.every(x=>[x.v,x.d,x.c].every(n=>Number.isSafeInteger(n)&&n>=0))&&a.items.reduce((s,x)=>s+x.v,0)===cents(p.valorPago))return a.items;
   }catch{}
   return [{v:cents(p.valorPago),d:0,c:0,date:String(p.dataPagamento).slice(0,10),obs:p.observacao,forma:p.formaPagamento}];
 }
 function read(client,k,gross,record){
   const c=typeof client==='object'?client:clientes.find(x=>String(x.id)===String(client));
   if(!c)return {left:0};
   const p=record===undefined?getPagamento(c.id,k):record,items=entries(p),paid=cents(p?.valorPago),adj=items.reduce((s,x)=>s+x.c+x.d,0);
   if(gross==null){
     let fee=cents(c.valorMensal);
     if(k<todayDs().slice(0,7))for(const r of ds120.rates())if(String(r.id)===String(c.id)&&r.date?.slice(0,7)>k)fee=r.before;
     gross=fee+cents(window.dsTotalExtrasDoMes?.(c.id,k));
   }
   return {p,items,paid,adj,gross,left:Math.max(0,gross-paid-adj),surplus:Math.max(0,paid+adj-gross)};
 }
 function due(c,k){
   const extra=dsTotalExtrasDoMes(c.id,k),created=String(c.criadoEm||'').slice(0,7);
   if(c.status!=='ativo'||(!extra&&(!+c.diaCobranca||(created>=APP_START_DATE.slice(0,7)&&created>k))))return 0;
   return read(c,k).left;
 }
 function history(b){
   return '<div class="ledger140">Total '+money(b.gross)+' · Recebido '+money(b.paid)+' · Abatido '+money(b.adj)+(b.surplus?' · Excedente '+money(b.surplus):'')+b.items.map(x=>'<div>'+esc(String(x.date).slice(0,10).split('-').reverse().join('/'))+' · '+money(x.v)+' '+esc(x.forma||'')+(x.d?' · Desconto '+money(x.d):'')+(x.c?' · Crédito '+money(x.c):'')+' '+esc(x.obs||'')+'</div>').join('')+'</div>';
 }
 return {read,due,history,parse,money,entries};
})();
