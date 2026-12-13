window.Pro=(()=>{
'use strict';
const $=id=>document.getElementById(id),get=()=>DS130.get('pro',{}),put=data=>DS130.save('pro',{...get(),...data}),val=id=>$(id).value.trim(),same=(a,b)=>String(a)===String(b),month=()=>todayDs().slice(0,7),br=s=>s.split('-').reverse().join('/'),money=fmtBRL;
const dlg=document.createElement('dialog');
dlg.id='pro140';dlg.setAttribute('aria-label','Dagner Gestão Pro'); document.body.append(dlg);
let cid='',anchor='',page='',jobs=[],taskId='',moving='',running=false;
const client=()=>clientes.find(c=>same(c.id,cid)),jobList=()=>v61Api.get(),config=()=>get().contracts?.[cid]||{};
function log(text,data){
 const p=get(),item={text,at:Date.now()};
 if(data)item.data=data;
 put({events:[item,...p.events||[]].slice(0,250)});
}
function restore(p,map,tasksMap={},jobsMap={}){
 const old=get();
 const remap=(obj,ids)=>Object.fromEntries(Object.entries(obj||{}).map(([k,v])=>[ids[k]||k,v]));
 const art=(p.art||[]).map(x=>({...x,cid:map[x.cid]||x.cid,job:jobsMap[x.job]||x.job}));
 const versions=(p.versions||[]).map(x=>({...x,cid:map[x.cid]||x.cid,job:jobsMap[x.job]||x.job}));
 const merge=(a,b)=>Array.from(new Map([...(a||[]),...b].map(x=>[JSON.stringify(x),x])).values());
 put({...p,...old,brands150:{...remap(p.brands150,map),...old.brands150},pins150:merge(old.pins150,(p.pins150||[]).map(x=>({...x,cid:map[x.cid]||x.cid}))),art:merge(old.art,art),versions:merge(old.versions,versions),contracts:{...remap(p.contracts,map),...old.contracts},steps:{...remap(p.steps,tasksMap),...old.steps},generated:{...remap(p.generated,map),...old.generated}});
}
function archive(cid,job,a){
 const versions=get().versions||[];
 if(!a||versions.some(x=>x.job===job&&x.at===a.criado_em&&x.reply===a.respondido_em&&x.comment===a.comentario&&x.caption===a.legenda&&JSON.stringify(x.urls)===JSON.stringify(a.imagens)))return;
 put({versions:[{cid,job,name:a.titulo,at:a.criado_em,reply:a.respondido_em,status:a.status,comment:a.comentario,caption:a.legenda,urls:a.imagens||[]},...versions]});
}
const nav={finance:'Rentabilidade',studio:'Estúdio',week:'Semana',tasks:'Tarefas',safety:'Proteção'};
function shell(content){
 const focus=dlg.open;
 dlg.innerHTML=`<div class="ptop"><div><small>DAGNER GESTÃO   /   PRO</small><h2>${nav[page]}</h2></div><button data-a="close" aria-label="Fechar"><i class="ti ti-x"></i></button></div>
 <nav>${Object.entries(nav).map(([k,v])=>`<button data-go="${k}" aria-pressed="${page===k}">${v}</button>`).join('')}</nav>
 <div class="pbody">${content}</div><footer role="status" id="pnote">Confira os envios e as cópias no indicador de sincronização.</footer>`;
 if(!focus)dlg.showModal();
 const body=dlg.querySelector('.pbody');
 if(page==='week'){
  let a;
  body.ontouchstart=e=>{a=e.touches.length===1?e.touches[0]:null};
  body.ontouchend=e=>{if(!a)return;const t=e.changedTouches[0],dx=t.clientX-a.clientX;if(Math.abs(dx)>82&&Math.abs(dx)>2*Math.abs(t.clientY-a.clientY)){anchor=shift(anchor,dx<0?7:-7);week()}};
 }
}
function note(s){$('pnote').textContent=s}
const stat=(k,v)=>`<div><small>${k}</small><strong>${v}</strong></div>`;
const field=(k,id,v='',type='text',extra='')=>`<label>${k}<input type="${type}" id="${id}" value="${esc(String(v))}" ${extra}></label>`;
const button=(label,a,idx='',cls='')=>`<button class="${cls}" data-a="${a}" data-i="${idx}">${label}</button>`;
function finance(){
 const p=get(),k=cbYear&&cbMonth?cbMesStr(cbYear,cbMonth):month();
 shell(`<div class="pfields">${field('Referência','ref140',k,'month')}${field('Custo por hora (R$)','hour140',p.hour||0,'number','min="0" step=".01"')}${field('Simular reajuste (%)','inc140',p.inc??10,'number','min="0"')}${button('Salvar cenário','scenario','','gold')}</div><div id="profit"></div>`);
 $('ref140').oninput=$('hour140').oninput=$('inc140').oninput=profit;
 profit();
}
function profit(){
 const k=val('ref140'),hour=+$('hour140').value,inc=+$('inc140').value;
 if(!k||hour<0||inc<0)return $('profit').textContent='Confira o período e os valores.';
 const rows=clientes.map(c=>{
  const time=dsClientMonthSeconds(c.id,k)/3600,amount=ledger.read(c,k).paid/100;
  return {c,time,amount,net:amount-time*hour,gain:c.status==='ativo'?Number(c.valorMensal||0)*inc/100:0};
 }).filter(x=>x.time||x.amount||x.c.status==='ativo').sort((a,b)=>b.time-a.time||b.amount-a.amount);
 const sum=key=>rows.reduce((s,x)=>s+x[key],0);
 const y=+k.slice(0,4),end=+k.slice(5),series=year=>Array.from({length:end},(_,i)=>{const mk=cbMesStr(year,i+1);return pagamentos.reduce((a,r)=>a+(r.mesReferencia===mk?Number(r.valorPago):0),0)});
 const curr=series(y),prev=series(y-1),total=a=>a.reduce((x,z)=>x+z,0),max=Math.max(1,...curr,...prev),X=i=>12+i*656/Math.max(1,end-1),Y=v=>108-94*v/max;
 const line=(a,col)=>`<polyline fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" points="${a.map((v,i)=>X(i)+','+Y(v)).join(' ')}"/>${a.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${col}"/>`).join('')}`;
 $('profit').innerHTML=`${window.ds120PaymentError?'<p>Pagamentos desatualizados. Sincronize antes de comparar.</p>':''}<section class="pstats">${stat('Recebido no mês',money(sum('amount')))}${stat('Custo do tempo',money(sum('time')*hour))}${stat('Após custo do tempo',money(sum('net')))}${stat('Acréscimo mensal possível',money(sum('gain')))}</section>
 <section><h3>Recebimentos até ${MESES[end-1]} · por competência</h3><p><b>${y}  ${money(total(curr))}</b>　 /　${y-1}  ${money(total(prev))}</p>
 <svg viewBox="0 0 680 117" aria-hidden="true"><path d="M0 14H680 M0 61H680 M0 108H680" stroke="#333"/>${line(prev,'#82858b')}${line(curr,'#eab641')}</svg>
 <div class="pmonths">${curr.map((v,i)=>button(MESES[i].slice(0,3),'point',i)).join('')}</div><p id="point140"></p></section>
 <details><summary>Saldo acumulado e despesas · ${y}</summary><div class="pfields">${field('Saldo no início do ano (R$)','base140',get().bases?.[y]??0,'number','step=".01"')}${button('Salvar saldo','base','','gold')}</div><div id="net140"></div></details>
 <h3>Tempo por cliente · ${br(k)}</h3><p>O resultado desconta as horas registradas pelo custo informado. Custos fixos e impostos ficam fora desta conta. O reajuste usa a mensalidade atual e não altera contratos.</p>
 <section>${rows.map(({c,time,amount,net,gain})=>`<button class="pline" data-a="client" data-i="${clientes.indexOf(c)}"><span>${esc(c.empresa)}<small>${time?time.toFixed(1).replace('.',',')+' h · '+money(amount/time)+'/h':'Sem tempo registrado'}</small></span><span>${money(amount)}<small>Recebido</small></span><span class="${net<0?'loss':''}">${time?money(net):'—'}<small>Após custo</small></span><span>+ ${money(gain)}<small>Simulação</small></span></button>`).join('')||'Sem dados'}</section>`;
 function balances(){
  let sum=Number(val('base140'));
  const costs=curr.map((v,i)=>v62MonthExpense(cbMesStr(y,i+1)));
  const totals=curr.map((v,i)=>sum+=v-costs[i]);
  const hi=Math.max(0,...totals),lo=Math.min(0,...totals),yy=v=>104-(v-lo)*94/Math.max(1,hi-lo);
  $('net140').innerHTML=`<p>Saldo inicial + recebimentos − despesas por competência. Estimativa sem bens, dívidas ou retiradas não registradas.</p><svg viewBox="0 0 680 120"><path d="M0 ${yy(0)}H680" stroke="#555"/><polyline points="${totals.map((v,i)=>X(i)+','+yy(v)).join(' ')}" fill="none" stroke="#f0af32" stroke-width="3"/>${totals.map((v,i)=>`<circle cx="${X(i)}" cy="${yy(v)}" r="5" fill="${v<0?'#f87171':'#f0af32'}"><title>${MESES[i]} · ${money(v)}</title></circle>`).join('')}</svg>${curr.map((v,i)=>`<div class="pline"><b>${MESES[i]}</b><span>${money(v)}<small>Receita</small></span><span>${money(costs[i])}<small>Despesas</small></span><span>${money(totals[i])}<small>Saldo</small></span></div>`).join('')}`;
 }
 $('base140').oninput=balances;balances();
 const show=i=>$('point140').textContent=MESES[i]+'  ·  '+y+' '+money(curr[i])+'   /   '+(y-1)+' '+money(prev[i]);
 dlg.querySelectorAll('[data-a=point]').forEach((b,i)=>b.onpointerenter=b.onfocus=b.onclick=()=>show(i));show(end-1);
}
function safeURL(v){try{const u=new URL(v);return u.protocol==='https:'?esc(u.href):''}catch{return ''}}
function preview(d){
 const a=get().art?.find(x=>same(x.job,d.id)&&same(x.cid,d.clienteId)&&x.image&&safeURL(x.url));
 return a?`<img class="thumb140" src="${safeURL(a.url)}" loading="lazy" referrerpolicy="no-referrer" alt="${esc(a.label)}">`:'';
}
function studio(){
 const c=client(),p=get(),cfg=config(),mk=month();
 if(!c)return shell('<p>Cadastre um cliente para organizar as artes.</p>');
 jobs=jobList().filter(x=>same(x.clienteId,cid));
 const delivered=new Set(entregas.filter(x=>same(x.clienteId,cid)&&x.dataEntrega.startsWith(mk)).map(x=>x.dataEntrega.slice(0,10))).size;
 const art=(p.art||[]).filter(x=>same(x.cid,cid));
 const versions=(p.versions||[]).filter(x=>same(x.cid,cid));
 const changes=ds120.rates().filter(x=>same(x.id,cid));
 shell(`<label>Cliente<select id="cust140">${clientes.map(x=>`<option value="${esc(String(x.id))}" ${same(x.id,cid)?'selected':''}>${esc(x.empresa)}</option>`).join('')}</select></label>
<button class="gold" data-do150="gallery" data-v="${esc(String(c.id))}">Galeria, revisões e identidade</button><section class="pstats">${stat('Mensalidade',money(c.valorMensal||0))}${stat('Dias entregues no mês',delivered)}${stat('Excedentes',cfg.limit?Math.max(0,delivered-cfg.limit):'—')}${stat('Em andamento',jobs.filter(d=>d.status!=='pronto').length)}</section>
 <p>${changes.length?changes.map(x=>br(x.date)+' · '+ledger.money(x.before)+' → '+ledger.money(x.after)).join('　 /　 '):'Sem reajustes registrados.'}</p>
 <p>Artes entregues no mês · ${entregas.filter(e=>same(e.clienteId,cid)&&e.dataEntrega.startsWith(mk)).reduce((a,e)=>a+S150.actual(e.dataEntrega,cid),0)}</p><section><h3>Contrato e rotina mensal</h3><div class="pfields">${field('Dias contratados / mês','limit140',cfg.limit||0,'number','min="0"')}${field('Fim do contrato','end140',cfg.end,'date')}${field('Criar demanda no dia','day140',cfg.day||1,'number','min="1" max="31"')}</div>
 ${field('Título da demanda mensal · deixe vazio para desativar','repeat140',cfg.repeat)}<p>Gera uma demanda em Briefing com entrega no dia indicado ao sincronizar a partir dessa data. Cada data entregue conta uma vez.</p>${button('Salvar rotina','contract','','gold')}</section>
 ${versions.length?'<section><h3>Revisões de aprovações anteriores</h3>'+versions.map(x=>'<p><b>'+esc(x.name)+'</b> · '+esc(x.status)+' · '+esc(String(x.reply||x.at||'').slice(0,10))+'</p><p>'+esc(x.comment||x.caption||'Sem comentário')+'</p>'+x.urls.filter(safeURL).map((u,i)=>'<a target="_blank" rel="noreferrer" href="'+safeURL(u)+'">Arte '+(i+1)+' ↗</a>').join(' · ')).join('')+'</section>':''}
 <section><h3>Referências e versões</h3><div class="pfields"><label>Vincular a<select id="link140"><option value="">Referência do cliente</option>${jobs.map((x,i)=>`<option value="${i}">${esc(x.titulo)}</option>`).join('')}</select></label>${field('Versão ou título','label140')}</div>
 ${field('Link HTTPS da arte','url140','','url')}${field('Comentário ou alteração solicitada','comment140')}
 <label class="pcheck"><input type="checkbox" id="img140">Carregar imagem externa no quadro e no histórico</label>${button('Adicionar ao histórico','art','','gold')}
 ${art.map(x=>`<div class="part">${x.image&&safeURL(x.url)?`<img referrerpolicy="no-referrer" src="${safeURL(x.url)}" loading="lazy" alt="">`:''}<div><small>${esc(x.date)} · ${esc(x.name)}</small><a href="${safeURL(x.url)}" target="_blank" rel="noreferrer">${esc(x.label)} ↗</a><p>${esc(x.comment)}</p></div>${button('Excluir','delart',p.art.indexOf(x))}</div>`).join('')}</section>`);
 $('cust140').onchange=()=>{cid=val('cust140');studio()};
}
function shift(s,n){const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return dateStr(d.getFullYear(),d.getMonth()+1,d.getDate())}
function week(){
 const start=shift(anchor,-((new Date(anchor+'T12:00:00').getDay()+6)%7));
 jobs=jobList().filter(d=>d.entrega&&d.status!=='pronto');
 shell(`<div class="pfields">${button('← Anterior','prev')}${field('Semana de','anchor140',anchor,'date')}${button('Próxima →','next')}</div>
 <p>Arraste uma demanda ou toque nela e escolha outro dia. A grade fixa dos clientes é preservada.</p>
 ${Array.from({length:7},(_,i)=>{
 const day=shift(start,i),list=clientesNoDia(day),done=S150.sum(list.filter(c=>isDone(day,c.id)),day);
 return `<section class="pday ${day===todayDs()?'ptoday':''}" data-day="${day}"><div>${button(['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][i]+' '+br(day).slice(0,5),'detail',day)}<small>${done} de ${S150.sum(list,day)} entregas</small></div><div><p>${list.map(c=>(isDone(day,c.id)?'✓ ':'')+esc(c.empresa)).join(' · ')||'Sem publicação fixa'}</p>${jobs.filter(d=>d.entrega===day).map(d=>`<button draggable="true" data-a="move" data-i="${jobs.indexOf(d)}">${esc(d.titulo)} · ${esc(clientes.find(c=>same(c.id,d.clienteId))?.empresa||'Avulsa')}</button>`).join('')}</div></section>`
 }).join('')}`);
 $('anchor140').onchange=()=>{if(val('anchor140')){anchor=val('anchor140');week()}};
}
async function move(i,day){
 const d=jobs[i];if(!d||d.entrega===day)return;
 const updated={...d,entrega:day},g=session122;
 await v61Api.save(updated);if(g!==session122)return;
 Object.assign(d,updated);log(d.titulo+' → '+br(day));v61Api.render();moving='';week();
}
function tasks(){
 const arr=tarefasPendAll;
 if(!arr.some(x=>same(x.id,taskId)))taskId=arr[0]?.id;
 const p=get(),steps=p.steps?.[taskId]||[];
 shell(`<section><h3>Checklist</h3>${arr.length?`<select id="task140">${arr.map((t,i)=>`<option value="${i}" ${same(t.id,taskId)?'selected':''}>${br(t.dataTarefa)} · ${esc(t.texto)}</option>`).join('')}</select>
 ${steps.map((x,i)=>`<label class="pcheck"><input data-step="${i}" type="checkbox" ${x.done?'checked':''}>${esc(x.title)}</label>`).join('')}
 <div class="pfields">${field('Nova subtarefa','step140')}${button('Adicionar','step','','gold')}</div>`:'Sem tarefas pendentes.'}</section>
 <section><h3>Agendar uma série</h3>${field('Tarefa','series140')}<div class="pfields">${field('Início','first140',todayDs(),'date')}<label>Repetir<select id="period140"><option value="1">Diariamente</option><option value="7">Semanalmente</option><option value="30">Mensalmente</option></select></label>${field('Ocorrências','count140',4,'number','min="1" max="24"')}</div>${button('Criar série','series','','gold')}</section>`);
 if($('task140'))$('task140').onchange=()=>{taskId=arr[val('task140')].id;tasks()};
 dlg.querySelectorAll('[data-step]').forEach(b=>b.onchange=()=>{steps[b.dataset.step].done=b.checked;put({steps:{...get().steps,[taskId]:steps}})});
}
function folder(uid,value){
 return new Promise((resolve,reject)=>{
  const r=indexedDB.open('ds140-external',1);r.onupgradeneeded=()=>r.result.createObjectStore('folders');
  r.onerror=()=>reject(r.error);
  r.onsuccess=()=>{const db=r.result,tx=db.transaction('folders',value===undefined?'readonly':'readwrite'),s=tx.objectStore('folders');
   const req=value===undefined?s.get(uid):value?s.put(value,uid):s.delete(uid);
   tx.oncomplete=()=>{db.close();resolve(req.result)};tx.onabort=()=>reject(tx.error)};
 });
}
async function external(uid,day,payload){
 if(!DS130.get('external',false)||uid!==_appUserId)return;
 const dir=await folder(uid);
 if(!dir||await dir.queryPermission({mode:'readwrite'})!=='granted')throw Error('Reconecte a pasta de backup em Proteção.');
 if(uid!==_appUserId)return;
 const f=await dir.getFileHandle('Dagner-'+uid.slice(0,8)+'-'+day+'.json',{create:true}),out=await f.createWritable();
 await out.write(JSON.stringify(payload));await out.close();
 if(uid===_appUserId)DS130.save('lastExternal',day);
}
function safety(){
 const p=get();
 shell(`<section><h3>Backup em pasta</h3><p>${DS130.get('external',false)?'Ativo · Última gravação '+br(DS130.get('lastExternal','pendente')):'Desativado'} · JSON sem criptografia. Use uma pasta privada. A gravação acompanha a cópia diária com a conta aberta e online.</p>
 ${window.showDirectoryPicker?button('Conectar pasta','folder','','gold'):'Abra no Chrome ou Edge para selecionar uma pasta.'} ${button('Desconectar','disconnect')} ${button('Salvar agora','copy')}</section>
 <section><h3>Conta e recuperação</h3>${button('Encerrar outras sessões','sessions')} ${button('Recuperar dados locais da V130','legacy')} ${button('Reenviar tarefas locais','retry')}<p>${Object.values(tarefasLocalGetAll()).flat().length} tarefa(s) locais. A recuperação da V130 é exclusiva para quem usava este navegador sozinho.</p></section>
 <section><h3>Mensagem de cobrança</h3><p>Use {nome}, {empresa}, {mes}, {saldo} e {pix}. Deixe vazio para usar o texto original.</p><textarea rows="4" id="template140">${esc(p.template||'')}</textarea>${button('Salvar mensagem','template')}</section>
 <section><h3>Fechamentos automáticos · recebimentos por referência</h3>${Object.entries(p.closed||{}).sort().reverse().map(([k,r])=>`<p>${esc(br(k))} · ${money(r.total)} · ${Number(r.count)} clientes</p>`).join('')||'Disponível após sincronizar.'}</section>
 <section><h3>Atividade Pro e lixeira</h3>${(p.events||[]).map((x,i)=>`<p>${esc(new Date(x.at).toLocaleString('pt-BR'))} · ${esc(x.text)} ${x.data?button('Restaurar','restore',i):''}</p>`).join('')||'Sem registros.'}</section>`);
}
async function open(k,id){
 page=k;moving='';
 const g=session122;
 if(k==='finance'&&!$('sec-cobranca').classList.contains('active')&&typeof sb!=='undefined'&&sb){await refreshExpenses130();if(g!==session122||page!==k)return;}
 if(k==='studio'||k==='week'){
  if(k==='studio'&&(!client()||id!=null))cid=String(id??clientes[0]?.id??'');
  anchor=k==='week'&&id?String(id):todayDs();
  if(k==='week'&&!id&&calYear&&cbMesStr(calYear,calMonth+1)!==month()&&$('sec-calendario').classList.contains('active'))anchor=cbMesStr(calYear,calMonth+1)+'-01';
  await v61Api.load();if(g!==session122||page!==k)return;
 }
 if(k==='tasks'){await loadTarefasPendentes();if(g!==session122||page!==k)return}
 ({finance,studio,week,tasks,safety})[k]();
}
function monthDate(start,n){
 const d=new Date(start+'T12:00:00'),last=new Date(d.getFullYear(),d.getMonth()+n+1,0);
 return dateStr(last.getFullYear(),last.getMonth()+1,Math.min(d.getDate(),last.getDate()));
}
async function action(a,i){
 const p=get(),g=session122,uid=_appUserId;
 switch(a){
 case 'close':dlg.close();return;
 case 'base':if(put({bases:{...p.bases,[+val('ref140').slice(0,4)]:+val('base140')}}))note('Saldo inicial salvo.');return;
 case 'scenario':if(!dlg.querySelector('input:invalid')&&put({hour:+val('hour140'),inc:+val('inc140')}))note('Cenário salvo.');else note('Confira os valores.');return;
 case 'client':return open('studio',clientes[i].id);
 case 'contract':{
  const day=+val('day140'),limit=+val('limit140');
  if(!Number.isInteger(day)||day<1||day>31||limit<0||!Number.isInteger(limit))return note('Confira dia e quantidade.');
  put({contracts:{...p.contracts,[cid]:{day,limit,end:val('end140'),repeat:val('repeat140')}}});log('Rotina atualizada · '+client().empresa);studio();note('Rotina salva.');return;
 }
 case 'art':{
  const d=jobs[val('link140')],url=val('url140'),label=val('label140');
  if(!safeURL(url)||!label)return note('Informe título e link HTTPS válido.');
  put({art:[{uid160:crypto.randomUUID(),created160:Date.now(),cid,job:d?.id||'',name:d?.titulo||'Referência',comment:val('comment140'),label,url,image:$('img140').checked,date:br(todayDs())},...p.art||[]]});log('Versão adicionada · '+label);studio();v61Api.render();return;
 }
 case 'delart':{const [x]=p.art.splice(+i,1);put({art:p.art});log('Referência removida · '+x.label,{art:x});studio();v61Api.render();return}
 case 'prev':case 'next':anchor=shift(anchor,a==='prev'?-7:7);week();return;
 case 'detail':if(moving!=='')return move(moving,i);dlg.close();return openDayModal(i);
 case 'move':moving=i;note('Toque no dia de destino para mover '+jobs[i].titulo);return;
 case 'step':if(val('step140')){put({steps:{...p.steps,[taskId]:[...p.steps?.[taskId]||[],{id:crypto.randomUUID(),title:val('step140'),done:false}]}});tasks()}return;
 case 'series':{
  const start=val('first140'),period=+val('period140'),text=val('series140'),n=+val('count140');
  if(!text||!tarefaDataValida(start)||!Number.isInteger(n)||n<1||n>24)return note('Confira título, data e quantidade de 1 a 24.');
  let count=0;
  for(let j=0;j<n&&g===session122;j++){
   const ds=period===30?monthDate(start,j):shift(start,j*period);
   if(!tarefasPendAll.some(t=>t.texto===text&&t.dataTarefa===ds)&&await criarTarefaAgendada(text,ds,null))count++;
  }
  if(g===session122){tasks();note(count+' tarefas criadas.')}return;
 }
 case 'folder':{
  if(!uid)throw Error('Entre na conta para escolher uma pasta.');
  const h=await showDirectoryPicker({mode:'readwrite'});if(g!==session122)return;
  await folder(uid,h);if(g!==session122)return;DS130.save('lastExternal','');DS130.save('external',true);DS130.save('auto',true);
 }
 case 'copy':await DS130.copies.capture(true);if(g===session122){safety();note('Cópia concluída.')}return;
 case 'disconnect':DS130.save('external',false);if(uid)await folder(uid,null);if(g===session122)safety();return;
 case 'sessions':if(confirm('Encerrar a sessão nos outros aparelhos?')){const {error}=await sb.auth.signOut({scope:'others'});if(error)throw error;note('Encerramento solicitado.')}return;
 case 'legacy':{
  if(!uid||!confirm('Confirma que os dados antigos neste navegador pertencem somente à conta atual? Registros locais poderão ser enviados ao Supabase.'))return;
  const claimed=localStorage.getItem('ds140_legacy_owner');
  if(claimed&&claimed!==uid)return note('Dados antigos já vinculados a outra conta.');
  localStorage.setItem('ds140_legacy_owner',uid);
  let n=0;
  for(const key of local140.keys){
   const v=localStorage.getItem(key);
   if(v&&local140.getItem(key)==null&&!DS130.get('legacy_'+key,false)){local140.setItem(key,v);DS130.save('legacy_'+key,true);n++}
  }
  note(n+' grupos recuperados. Reabra o aplicativo.');return;
 }
 case 'template':put({template:val('template140')});note('Mensagem salva.');return;
 case 'retry':await flush();await loadTarefasPendentes();safety();return;
 case 'restore':{
  const x=p.events[i],data=x.data;
  if(data.expense)await restoreExpense140(data.expense);
  if(data.payment){
   const r=data.payment;
   if(!uid||getPagamento(r.clienteId,r.mesReferencia))throw Error('Confira a conta e se já existe um pagamento neste mês.');
   if(!confirm('Restaurar o recebimento de '+money(r.valorPago)+' em '+br(r.mesReferencia)+'?'))return;
   const {error}=await sb.from('pagamentos').insert({user_id:uid,cliente_id:r.clienteId,valor_pago:r.valorPago,mes_referencia:r.mesReferencia,data_pagamento:r.dataPagamento,forma_pagamento:r.formaPagamento,observacao:r.observacao});
   if(error)throw error;
   if(g!==session122)return;await refreshData(true);
  }
  if(data.art)put({art:[data.art,...p.art||[]]});
  if(data.task){
   const t=data.task,created=await criarTarefaAgendada(t.texto,t.dataTarefa,t.clienteId);
   if(!created||g!==session122)return;
   if(p.steps?.[t.id])put({steps:{...p.steps,[created.id]:p.steps[t.id]}});
   if(t.concluida)await toggleTarefaPend(created.id);
  }
  if(data.job){const d={...data.job,id:null};await v61Api.save(d);if(g!==session122)return;v61Api.add(d);v61Api.render();
   put({art:(p.art||[]).map(x=>same(x.job,data.job.id)?{...x,job:d.id}:x)})}
  if(g!==session122)return;
  delete x.data;put({events:p.events});safety();note('Registro restaurado.');return;
 }
 }
}
dlg.onclick=async e=>{
 const b=e.target.closest('button');
 if(!b)return;
 b.disabled=true;
 try{if(b.dataset.go)await open(b.dataset.go);else await action(b.dataset.a,b.dataset.i)}
 catch(err){note(err.message||'Não foi possível concluir.')}finally{b.disabled=false}
};
dlg.addEventListener('keydown',e=>e.stopPropagation());
dlg.ondragstart=e=>{moving=e.target.dataset.i;e.dataTransfer.setData('text/plain',moving)};
dlg.ondragover=e=>{if(moving!==''&&e.target.closest('[data-day]'))e.preventDefault()};
dlg.ondrop=e=>{const day=e.target.closest('[data-day]')?.dataset.day;if(day&&moving!==''){e.preventDefault();move(moving,day).catch(err=>note(err.message))}};
dlg.ondragend=()=>{moving=''};
function alerts(){
 const result=[],today=todayDs(),end=shift(today,30),cfg=get().contracts||{};
 for(const c of clientes.filter(x=>x.status==='ativo')){
  const date=cfg[c.id]?.end;
  if(date&&date<=end)result.push({t:c.empresa+' · contrato',s:'Término em '+br(date),tab:'clientes',ic:'calendar',cls:date<today?'late':''});
  if(!entregas.some(x=>same(x.clienteId,c.id)&&x.dataEntrega>=shift(today,-6)&&x.dataEntrega.slice(0,10)<=today))result.push({t:c.empresa,s:'Sem entrega registrada nos últimos 7 dias',tab:'producao',ic:'calendar'});
 }
 return result;
}
async function flush(){
 const uid=_appUserId,g=session122;
 if(!uid||!sb||!navigator.onLine)throw Error('Conecte-se para sincronizar as tarefas.');
 for(const [ds,list] of Object.entries(tarefasLocalGetAll()))for(const t of list){
  if(g!==session122)return;
  if(!t.syncId){t.syncId=crypto.randomUUID();const q=tarefasLocalGetAll(),found=q[ds]?.find(x=>x.id===t.id);if(!found)continue;found.syncId=t.syncId;tarefasLocalSetAll(q)}
  const row={id:t.syncId,user_id:uid,data_tarefa:ds,cliente_id:t.clienteId||null,texto:t.texto,concluida:!!t.concluida};
  const {error}=await sb.from('tarefas').upsert(row,{onConflict:'id'}).select().single();
  if(error)throw error;if(g!==session122)return;
  const q=tarefasLocalGetAll();q[ds]=(q[ds]||[]).filter(x=>x.id!==t.id||JSON.stringify(x)!==JSON.stringify(t));tarefasLocalSetAll(q);
  const steps=get().steps||{};
  if(steps[t.id]){steps[t.syncId]=steps[t.id];delete steps[t.id];put({steps})}
  tarefasUseDb=true;
 }
}
async function auto(){
 if(running||!_appUserId)return;running=true;
 const g=session122;
 try{
  if(Object.values(tarefasLocalGetAll()).flat().length){
   await flush();if(g!==session122)return;await loadTarefasPendentes();await loadTarefasHoje();
  }
  if(g!==session122||!Cloud160.ready())return;
  const p=get(),today=todayDs(),mk=month(),prev=monthDate(mk+'-01',-1).slice(0,7);
  const paid=pagamentos.filter(r=>r.mesReferencia===prev);
  const summary={total:paid.reduce((s,x)=>s+Number(x.valorPago),0),count:paid.length};
  if(p.closed?.[prev]?.count!==summary.count||p.closed?.[prev]?.total!==summary.total)put({closed:{...p.closed,[prev]:summary}});
  for(const [id,cfg] of Object.entries(p.contracts||{})){
   if(!cfg.repeat||!clientes.some(c=>same(c.id,id)&&c.status==='ativo')||cfg.end&&cfg.end<today)continue;
   const day=mk+'-'+String(Math.min(cfg.day,new Date(+mk.slice(0,4),+mk.slice(5),0).getDate())).padStart(2,'0');
   if(today<day||p.generated?.[id]===mk)continue;
   await v61Api.load();if(g!==session122)return;
   if(!jobList().some(d=>same(d.clienteId,id)&&d.titulo===cfg.repeat&&d.entrega===day)){
    const d={clienteId:id,titulo:cfg.repeat,entrega:day,status:'briefing',formato:'Feed',legenda:''};
    const result=await Cloud160.routine(id,day,cfg.repeat);if(g!==session122)return;await v61Api.load();if(g!==session122)return;v61Api.render();if(result.id)log('Demanda mensal · '+d.titulo);
   }
   put({generated:{...get().generated,[id]:mk}});
  }
 }catch(err){if(g===session122)toast('Automação pendente · '+err.message,'err')}finally{running=false}
}
window.addEventListener('ds-refreshed',auto);window.addEventListener('ds-ready160',()=>{if(last122)auto()});
window.addEventListener('ds-session-end',()=>{dlg.close();dlg.replaceChildren();jobs=[];cid='';taskId='';page=''});
function order(){
 const list=get().order||['work123','cash123','care123'];
 list.forEach((id,i)=>{if(['work123','cash123','care123'].includes(id))$(id).style.order=i+1});
}
let drag='';
for(const el of document.querySelectorAll('#pulse123 article')){
 el.draggable=true;el.ondragstart=e=>{drag=el.id;e.dataTransfer.setData('text/plain',drag)};
 el.ondragover=e=>{if(drag)e.preventDefault()};
 el.ondrop=e=>{if(!drag)return;e.preventDefault();const list=get().order||['work123','cash123','care123'],a=list.indexOf(el.id),b=list.indexOf(drag);[list[a],list[b]]=[list[b],list[a]];put({order:list});order()};
 el.ondragend=()=>drag='';
}
window.addEventListener('ds-session122',order);window.addEventListener('ds-cloud160',order);order();
return {open,log,archive,restore,external,alerts,preview,flush};
})();
(()=>{
 let id;
 document.addEventListener('click',e=>{const b=e.target.closest('[data-studio]');if(b){e.stopPropagation();Pro.open('studio',b.dataset.studio)}},true);
 const list=document.getElementById('tp-list');
 list.ondragstart=e=>{id=e.target.closest('.tp-row')?.id.slice(7);if(id)e.dataTransfer.setData('text/plain',id)};
 list.ondragover=e=>{if(id&&e.target.closest('.tp-group'))e.preventDefault()};
 list.ondrop=e=>{
   const day=e.target.closest('.tp-group')?.dataset.group;if(!day||!id)return;e.preventDefault();
   v100OpenTaskModal(id);document.getElementById('v100-edit-date').value=day;
 };
 list.ondragend=()=>id=null;
 const nav=document.querySelector('.tabs'),marker=document.createElement('span');
 marker.className='trail140';nav.append(marker);
 function update(){const el=nav.querySelector('.tab.active');if(el)marker.style.transform='translateY('+(el.offsetTop+el.offsetHeight/2-11)+'px)'}
 new MutationObserver(update).observe(nav,{attributes:true,attributeFilter:['class'],subtree:true});
 new ResizeObserver(update).observe(nav);update();
})();
