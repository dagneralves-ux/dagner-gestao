window.S150=(()=>{
'use strict';
const $=id=>document.getElementById(id),q=s=>document.querySelector(s),iso=d=>dateStr(d.getFullYear(),d.getMonth()+1,d.getDate()),date=s=>new Date(s+'T12:00:00'),shift=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return iso(d)},br=s=>s.slice(8)+'/'+s.slice(5,7),same=(a,b)=>String(a)===String(b),get=()=>DS130.get('pro',{}),save=x=>DS130.save('pro',{...get(),...x}),client=id=>clientes.find(c=>same(c.id,id)),cap=()=>Number(get().capacity)||8;
const key=()=>'ds_schedule150_'+(_appUserId||'local');
let records,owner,drag,focus='',start,plan=[],edate,who,layout;
function data(){
 if(!records||owner!==key()){owner=key();try{records=JSON.parse(localStorage.getItem(owner))||{}}catch{records={}}}
 return records;
}
function set(entries){
 const next={...data(),...entries};
 try{localStorage.setItem(key(),JSON.stringify(next));records=next;window.Cloud160?.touch(key());return true}catch{toast('Falha ao salvar agenda.','err');return false}
}
function count(c,s){
 if(typeof s!=='string')s=iso(s);
 if(isBlockedDs(s))return 0;
 const n=data()[taskKey(s,c.id)];
 return Number.isInteger(n)&&n>=0?n:(c.dias.includes(jsToOurDay(date(s).getDay()))||isDone(s,c.id)?1:0);
}
const sum=(cs,s)=>cs.reduce((a,c)=>a+count(c,s),0),actual=(s,id)=>Math.max(1,data()[taskKey(s,id)]||1);
function refresh(){render();if($('daymod-bg').classList.contains('open'))openDayModal(dayModalDate);dashboard()}
window.addEventListener('ds-cfg-pulled',e=>{if(e.detail?.key==='ds_schedule150'){records=null;refresh()}});
window.addEventListener('storage',e=>{if(e.key===key()){records=null;refresh()}});
const dlg=document.createElement('dialog');dlg.id='lab150';dlg.setAttribute('aria-labelledby','title150');document.body.append(dlg);
dlg.onkeydown=e=>e.stopPropagation();
const btn=(a,t,v='',cl='')=>`<button type="button" data-do150="${a}" data-v="${esc(String(v))}" class="${cl}">${t}</button>`;
function show(title,html){
 dlg.innerHTML=`<div class="top150"><div><small>DAGNER GESTÃO　 /　 V211</small><h2 id="title150">${esc(title)}</h2></div>${btn('close','Fechar ×')}</div><div class="body150">${html}</div><div id="msg150" role="status"></div>`;
 if(!dlg.open)dlg.showModal();
}
const msg=t=>{$('msg150').textContent=t};
function addDay(s){
 edate=s;
 show('Adicionar publicação',`<p>${dLabel(s)}</p><label>Cliente<select id="extraClient150">${clientes.filter(c=>c.status==='ativo'&&!isDone(s,c.id)).map(c=>`<option value="${esc(String(c.id))}">${esc(c.empresa)}</option>`).join('')}</select></label><label>Quantidade adicional<input type="number" id="extraQty150" value="1" min="1" max="999"></label>${btn('extra','Adicionar','','gold150')}`);
}
const types210=['Feed','Story','Reels','Carrossel'];
function split210(s,id,n){const labels=get().deliveryFormats210?.[taskKey(s,id)]||[];return Array.from({length:n},(_,i)=>types210.includes(labels[i])?labels[i]:'Feed')}
function edit(s,id,to){
 edate=s;who=id;const c=client(id),n=count(c,s),done=isDone(s,id);
 show(c.empresa,`<p>${dLabel(s)} · ${done?'Entregue':'Pendente'}</p><section><h3>Artes nesta data</h3>
 <p>A marcação de entrega conclui juntas as artes desse cliente no dia.</p>
 <label>Quantidade<input type="number" min="${done?1:0}" max="999" id="qty150" value="${n}"></label><div id="formats210"></div>${btn('qty','Salvar quantidade e formatos','','gold150')}</section>
 ${done?'':`<section><h3>Reagendar publicação</h3><p>Apenas esta ocorrência muda. Se o destino já tiver artes pendentes, as quantidades serão somadas.</p><div class="row150"><label>Destino<input id="to150" type="date" value="${to||shift(s,1)}"></label><label>Artes a mover<input id="move150" type="number" min="1" max="${n}" value="1"></label></div>${btn('move','Confirmar reagendamento','','gold150')}</section>`}`);
 const draw=()=>{const n=Math.min(999,Math.max(0,+$('qty150').value||0)),old=[...$('formats210').children].map(x=>x.value);$('formats210').innerHTML=split210(s,id,n).map((fmt,i)=>`<select aria-label="Formato da arte ${i+1}">${types210.map(t=>`<option ${(old[i]||fmt)===t?'selected':''}>${t}</option>`).join('')}</select>`).join('')};$('qty150').oninput=draw;draw()
}
function changes(moves){
 const formats={...get().deliveryFormats210};const entries={},read=(s,c)=>entries[taskKey(s,c.id)]??count(c,s);
 for(const {id,from,to,n} of moves){
  const c=client(id);
  if(!c||!to||isBlockedDs(to)||from===to||isDone(from,id)||isDone(to,id)||!Number.isInteger(n)||n<=0||n>read(from,c)||read(to,c)+n>999)return msg('Confira data e quantidade. Escolha um destino sem entrega concluída deste cliente.');
  const a=taskKey(from,id),b=taskKey(to,id),list=formats[a]?.slice()||split210(from,id,read(from,c));
  while(list.length<read(from,c))list.push('Feed');
  const dest=formats[b]?.slice()||split210(to,id,read(to,c));while(dest.length<read(to,c))dest.push('Feed');
  formats[b]=dest.concat(list.splice(-n));formats[a]=list;
  entries[taskKey(from,id)]=read(from,c)-n;entries[taskKey(to,id)]=read(to,c)+n;
 }
 if(set(entries)){save({deliveryFormats210:formats});dlg.close();refresh();toast('Planejamento atualizado.','ok')}
}
const grid=$('cal-days-grid');
grid.addEventListener('dragstart',e=>{
 const el=e.target.closest('[data-pub150]');if(!el)return;
 drag={id:el.dataset.pub150,from:el.closest('[data-date]').dataset.date};e.dataTransfer.setData('text/plain',drag.from);e.dataTransfer.effectAllowed='move';
});
grid.addEventListener('dragover',e=>{const cell=e.target.closest('[data-date]');if(drag&&cell){e.preventDefault();cell.classList.add('drop150')}});
grid.addEventListener('dragleave',e=>e.target.closest('[data-date]')?.classList.remove('drop150'));
grid.addEventListener('dragend',()=>{drag=null;grid.querySelectorAll('.drop150').forEach(x=>x.classList.remove('drop150'))});
grid.addEventListener('drop',e=>{const to=e.target.closest('[data-date]')?.dataset.date;if(!drag||!to)return;e.preventDefault();if(drag.from!==to)edit(drag.from,drag.id,to)});
function day(s){
 const cs=clientesNoDia(s),n=sum(cs,s),done=sum(cs.filter(c=>isDone(s,c.id)),s);
 return {s,cs,n,done};
}
const breaks210=()=>get().breaks210||[];
const away210=s=>breaks210().some(a=>s>=a.from&&s<=a.to);
function forecast210(){
 const today=todayDs(),days=Array.from({length:30},(_,i)=>day(shift(today,i))),max=cap();
 const daysHtml=days.map(d=>`<div class="day210 ${away210(d.s)||d.n>max?'hot210':''}"><b>${br(d.s)}</b><span>${d.n} artes</span><small>${away210(d.s)?'Pausa':d.n>max?'+'+(d.n-max)+' acima':'Livre '+(max-d.n)}</small></div>`).join('');
 const monday=shift(today,-((date(today).getDay()+6)%7)),weekDays=Array.from({length:7},(_,i)=>shift(monday,i));
 const rows=clientes.filter(c=>c.status==='ativo').map(c=>{
 const contract=+c.qtdMidias||0,scheduled=weekDays.reduce((n,s)=>n+count(c,s),0),made=weekDays.reduce((n,s)=>n+(isDone(s,c.id)?actual(s,c.id):0),0);
 return `<tr><td>${esc(c.empresa)}</td><td>${contract||'—'}</td><td>${made}</td><td>${contract?Math.max(0,contract-made):'—'}</td><td>${contract?Math.max(0,scheduled-contract):'—'}</td></tr>`
 }).join('');
 show('Próximos 30 dias',`<p>${days.filter(d=>d.n>max||away210(d.s)&&d.n).length} dias para revisar · Capacidade de ${max} artes por dia. Pausas evitam novos destinos nas sugestões e preservam entregas existentes.</p>
 <div class="grid210">${daysHtml}</div><section><h3>Férias e feriados</h3><div class="row150"><label>De<input type="date" id="pauseFrom210" value="${today}"></label><label>Até<input id="pauseTo210" type="date" value="${today}"></label><label>Motivo<input id="why210" maxlength="60" placeholder="Férias ou feriado"></label>${btn('pause210','Adicionar pausa','','gold150')}</div>
 ${breaks210().map(x=>`<p>${esc(x.title)} · ${esc(x.from)} a ${esc(x.to)} ${btn('unpause210','Remover',x.id)}</p>`).join('')}</section>
 ${btn('week','Distribuir a semana','','gold150')} ${btn('advance210','Sugerir antecipações')}
 <h3>Contrato semanal · ${br(monday)} a ${br(weekDays[6])}</h3><p>Extras comparam a quantidade prevista com as mídias semanais contratadas. Sem meta cadastrada, aparece um traço.</p><div style="overflow:auto"><table class="report210"><thead><tr><th>Cliente</th><th>Contrato</th><th>Feitas</th><th>Faltam</th><th>Extras previstos</th></tr></thead><tbody>${rows}</tbody></table></div>`)
}
function advance210(){
 const days=Array.from({length:30},(_,i)=>day(shift(todayDs(),i))),loads=days.map(d=>d.n),limit=cap();plan=[];
 for(let i=1;i<days.length;i++){
 const from=days[i].s,need=away210(from)?0:limit;
 for(const c of days[i].cs){
 if(isDone(from,c.id))continue;
 let n=count(c,from);
 for(let j=i-1;j>=0&&n&&loads[i]>need;j--){
 const to=days[j].s;if(away210(to)||isDone(to,c.id)||loads[j]>=limit)continue;
 const qty=Math.min(n,loads[i]-need,limit-loads[j]);plan.push({from,to,n:qty,id:c.id});loads[i]-=qty;loads[j]+=qty;n-=qty;
 }
 }
 }
 show('Antecipações sugeridas',`<p>Somente pendências com destino livre antes do prazo, incluindo fins de semana fora das pausas. O contrato não muda.</p>${plan.map(x=>`<p>${esc(client(x.id).empresa)} · ${x.n} × ${br(x.from)} → ${br(x.to)}</p>`).join('')||'<p>Sem antecipações disponíveis.</p>'}${plan.length?btn('apply','Confirmar antecipações','','gold150'):''} ${btn('forecast210','Voltar')}`)
}
let selecting210=false;
const picks210=new Map();
function clearPicks210(){
 picks210.clear();selecting210=false;
 grid.querySelectorAll('.picked210').forEach(x=>x.classList.remove('picked210'));
 $('pick210').textContent='Selecionar em lote';$('send210').hidden=true
}
function send210(to){
 if(!to||!picks210.size||away210(to))return toast('Escolha um destino fora das pausas e uma ou mais entregas.','inf');
 const arr=[...picks210.values()].filter(x=>x.from!==to);
 if(!arr.length)return;
 if(arr.some(x=>!client(x.id)||isDone(x.from,x.id)||isDone(to,x.id)||isBlockedDs(to)))return toast('Confira os dias concluídos e as datas.','err');
 if(!confirm('Mover '+arr.length+' ocorrências para '+br(to)+'? Todas as artes pendentes de cada ocorrência serão movidas.'))return;
 changes(arr.map(x=>({...x,n:count(client(x.id),x.from),to})));clearPicks210()
}
grid.addEventListener('click',e=>{
 if(!selecting210)return;
 const chip=e.target.closest('[data-pub150]'),cell=e.target.closest('[data-date]');if(!cell)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!chip){send210(cell.dataset.date);return}
 const from=cell.dataset.date,id=chip.dataset.pub150,k=taskKey(from,id);
 if(picks210.has(k))picks210.delete(k);else picks210.set(k,{id,from});
 chip.classList.toggle('picked210',picks210.has(k));$('pick210').textContent='Cancelar · '+picks210.size+' selecionadas'
},true);
grid.addEventListener('drop',e=>{if(!selecting210||!drag)return;e.preventDefault();e.stopImmediatePropagation();const to=e.target.closest('[data-date]')?.dataset.date;if(!picks210.has(taskKey(drag.from,drag.id)))picks210.set(taskKey(drag.from,drag.id),drag);send210(to)},true);
window.addEventListener('ds-session-end',clearPicks210);


function week(s){
 start=s||iso(getWeekDates(typeof pcWeekOffset==='number'&&$('sec-producao').classList.contains('active')?pcWeekOffset:0)[0]);
 const days=Array.from({length:7},(_,i)=>day(shift(start,i))),loads=days.map(d=>d.n),limit=cap(),today=todayDs();plan=[];
 for(let i=0;i<7;i++){
  const d=days[i],target210=away210(d.s)?0:limit;if(d.s<today||loads[i]<=target210)continue;
  for(const c of d.cs){
   if(isDone(d.s,c.id))continue;
   let remaining=count(c,d.s);
   while(remaining&&loads[i]>target210){
    const j=days.map((x,j)=>j).filter(j=>days[j].s>=today&&!away210(days[j].s)&&j!==i&&loads[j]<limit&&!isDone(days[j].s,c.id)).sort((a,b)=>loads[a]-loads[b]||Math.abs(a-i)-Math.abs(b-i))[0];
    if(j===undefined)break;
    const n=Math.min(remaining,loads[i]-target210,limit-loads[j]);plan.push({id:c.id,from:d.s,to:days[j].s,n});loads[i]-=n;loads[j]+=n;remaining-=n;
   }
  }
 }
 show('Planejar a semana',`<div class="row150">${btn('back','← Anterior')}<b>${br(start)} a ${br(days[6].s)}</b>${btn('next','Próxima →')}</div>
 <section><div class="row150"><label>Capacidade diária em artes<input type="number" min="1" max="999" id="cap150" value="${limit}"></label>${btn('cap','Recalcular')}</div>
 <p>A sugestão distribui o excedente nos dias mais livres, incluindo fins de semana. Entregas concluídas e datas passadas permanecem como estão.</p>
 ${days.map((d,i)=>`<div class="load150"><span>${DIAS_A[i]} ${br(d.s)}</span><meter value="${loads[i]}" max="${Math.max(limit,...loads)}"></meter><b class="${loads[i]>limit?'hot150':''}">${d.n} → ${loads[i]}</b></div>`).join('')}</section>
 <h3>${plan.length?'Reagendamentos sugeridos':'Nenhuma mudança sugerida'}</h3>
 ${plan.map(x=>`<p>${esc(client(x.id).empresa)} · ${x.n} ×　${br(x.from)} → ${br(x.to)}</p>`).join('')}
 ${loads.some((n,i)=>n>limit&&days[i].s>=today)?'<p>Há dias que continuam acima da capacidade.</p>':''}
 ${plan.length?btn('apply','Aplicar plano da semana','','gold150'):''}`);
}
function heat(k){
 const mk=k||($('sec-producao').classList.contains('active')?iso(pcViewMode==='mes'?new Date(pcMonthYear,pcMonthMonth,1):getWeekDates(pcWeekOffset)[3]).slice(0,7):cbMesStr(calYear,calMonth+1)),first=date(mk+'-01'),n=new Date(first.getFullYear(),first.getMonth()+1,0).getDate(),days=Array.from({length:n},(_,i)=>day(shift(mk+'-01',i))),max=Math.max(1,...days.map(d=>d.done));
 show('Mapa de produtividade',`<label>Mês<input type="month" id="heatMonth150" value="${mk}"></label><p>Quanto mais intenso o dourado, mais artes entregues. A borda vermelha indica mais de ${cap()} artes agendadas. Toque no dia para ver a lista.</p>
 <div class="heat150">${DIAS_A.map(d=>'<small>'+d+'</small>').join('')}${'<span></span>'.repeat(jsToOurDay(first.getDay()))}${days.map(d=>`<button data-do150="day" data-v="${d.s}" style="background:rgba(237,177,52,${d.done?.14+.72*d.done/max:.025});color:${d.done/max>.48?'#141414':'white'}" class="${d.n>cap()?'over150':''}">${+d.s.slice(8)}<b>${d.done}/${d.n}</b></button>`).join('')}</div>`);
 $('heatMonth150').onchange=e=>{if(e.target.value)heat(e.target.value)};
}
const sections=[['.studio-summary','Boas-vindas'],['#pulse123','Indicadores'],['#insight150','Ritmo do mês'],['.hoje-grid','Área de trabalho'],['.chart-card','Gráfico']];
const parts=[['#arts150','Artes do dia'],['.hoje-next','Próximas entregas'],['.hoje-sz-card','Datas'],['.hoje-notes-card','Tarefas'],['.hoje-shortcuts','Atalhos'],['#ds-stopwatch','Cronômetro']];
const home=$('sec-hoje'),left=q('.hoje-grid-left'),right=q('.hoje-sidebar'),wrap=document.createElement('div');wrap.id='arts150';
left.prepend(wrap);for(const el of [...left.children])if(el!==wrap&&!el.matches('.hoje-next'))wrap.append(el);
const defaults=()=>[sections.map((_,i)=>i),[0,1],[2,3,4,5]];
function arrange(){
 const a=get().layout150||defaults();
 a.forEach((group,i)=>group.forEach(idx=>{const el=q((i?parts:sections)[idx][0]),host=[home,left,right][i];if(el)host.append(el)}));
}
function settings(){
 layout=structuredClone(layout||get().layout150||defaults());
 show('Organizar o painel',`<p>Use as setas para ordenar. A seta lateral troca a coluna do componente. No celular, a coluna esquerda aparece primeiro.</p>${layout.map((group,i)=>`<section><h3>${['Seções','Coluna esquerda','Coluna direita'][i]}</h3>${group.map((idx,j)=>`<div class="row150"><strong>${(i?parts:sections)[idx][1]}</strong>${btn('up','↑',i+'-'+j)}${btn('down','↓',i+'-'+j)}${i?btn('swap',i===1?'→':'←',i+'-'+j):''}</div>`).join('')}</section>`).join('')}${btn('reset','Restaurar ordem')} ${btn('layout','Salvar painel','','gold150')}`);
}
function dashboard(){
 const today=todayDs(),mk=today.slice(0,7),last=shift(mk+'-01',-1),prev=last.slice(0,7),cut=Math.min(+last.slice(8),+today.slice(8));
 const total=(m,end)=>entregas.reduce((a,x)=>a+(x.dataEntrega.startsWith(m)&&+x.dataEntrega.slice(8,10)<=end?actual(x.dataEntrega,x.clienteId):0),0);
 const cur=total(mk,+today.slice(8)),before=total(prev,cut),delta=cur-before,days=getWeekDates().map(d=>day(iso(d))),over=days.filter(d=>d.n>cap()),late=days.filter(d=>d.s<today).reduce((a,d)=>a+d.n-d.done,0),nowDay=day(today);
 const pending=tarefasHoje.filter(t=>!t.concluida).length;
 $('insight150').innerHTML=`<div><small>PRODUÇÃO NO MÊS</small><strong>${cur} artes <em>${delta>0?'+':''}${delta}</em></strong><p>${before} no mês anterior até o dia ${cut}</p></div>
 <div><small>CARGA DA SEMANA · ${cap()}/DIA</small><div class="mini150">${days.map((d,i)=>`<button data-do150="day" data-v="${d.s}" title="${br(d.s)} · ${d.n} artes" class="${d.n>cap()?'hot150':''}">${DIAS_A[i].slice(0,1)}<b>${d.n}</b></button>`).join('')}</div></div>
 <div><small>ATENÇÃO HOJE</small><p>${late?late+' em atraso na semana · ':''}${nowDay.n-nowDay.done} pendentes hoje · ${pending} tarefas de hoje · ${over.length} dias acima do limite</p>${btn('week','Planejar semana')} ${btn('settings','Organizar')}</div>`;
}
let cid,images=[],A=0,B=1,pin=null;
const url=s=>{try{let u=new URL(s);return u.protocol==='https:'?esc(u.href):''}catch{return ''}};
function gallery(id){
 cid=String(id);const p=get(),c=client(id),brand=p.brands150?.[cid]||{},brief=v61Api.brief(id)||{};
 if(!c)return;
 const approvals=Array.from(new Map([...(p.versions||[]),...(window.apr150?.()||[])].filter(x=>same(x.cid,id)).map(x=>[JSON.stringify([x.name,x.at,x.reply,x.status,x.comment,x.urls]),x])).values()).sort((a,b)=>String(b.reply||b.at).localeCompare(String(a.reply||a.at)));
 images=(p.art||[]).filter(x=>same(x.cid,id)&&x.image&&url(x.url)).map(x=>({...x,title:x.name+' · '+x.label}));
 for(const a of approvals)for(const u of a.urls||[])if(url(u)&&!images.some(x=>x.url===u))images.push({url:u,title:a.name+' · '+a.status});
 const notes=(p.pins150||[]).filter(x=>same(x.cid,id));
 const changes=approvals.filter(x=>x.status==='ajustes').length;
 const input=(label,id,v)=>`<label>${label}<input id="${id}" value="${esc(v)}"></label>`;
 show(c.empresa,`<div class="row150">${btn('add','Adicionar versão','','gold150')}<button id="local202">Abrir arquivo local</button><input type="file" hidden style="display:none" id="file202" accept="image/png,image/jpeg,image/webp">${btn('brief','Briefing')}${images.length>1?btn('compare','Comparar versões'):''}</div>
 <p>${images.length} imagens · ${changes} pedidos de ajustes · ${notes.length} anotações</p>
 <div class="gallery150">${images.map((x,i)=>`<button data-do150="view" data-v="${i}"><img src="${url(x.url)}" alt="${esc(x.title)}" loading="lazy" referrerpolicy="no-referrer"><span>${esc(x.title)}</span></button>`).join('')}</div>
 ${images.length?'':'<p>Adicione uma versão com link direto HTTPS e marque a opção de carregar a imagem no Estúdio.</p>'}
 <section><h3>Identidade visual</h3>
 <div class="row150">${[c.logoUrl,...String(brand.logos||'').split(' ')].filter(url).map(u=>`<a target="_blank" rel="noreferrer" href="${url(u)}"><img width="60" referrerpolicy="no-referrer" src="${url(u)}" alt="Logo"></a>`).join('')}${String(brand.colors||c.cor||'').split(' ').filter(x=>/^#[0-9a-f]{6}$/i.test(x)).map(x=>`<span title="${x}" style="background:${x};width:32px;height:32px;border-radius:50%"></span>`).join('')}</div>
 ${input('Logos · links HTTPS separados por espaço','logos150',brand.logos)}${input('Fontes · nomes e links','fonts150',brand.fonts)}${input('Cores · exemplo #EAB543 #171717','colors150',brand.colors||c.cor)}${btn('brand','Salvar identidade')}</section>
 <section><h3>Briefing permanente</h3>${Object.entries(brief).map(([k,v])=>v?`<p><b>${esc(k)}</b> · ${esc(v)}</p>`:'').join('')||'<p>Preencha o briefing do cliente para consultar aqui.</p>'}</section>
 <section><h3>Histórico de aprovações</h3>${approvals.map(x=>`<p><b>${esc(x.name)}</b> · ${esc(x.status)} · ${esc(String(x.reply||x.at||'').slice(0,10))}<br>${esc(x.comment||x.caption||'')}</p>`).join('')||'<p>Sem aprovações registradas.</p>'}</section>`);
}
dlg.addEventListener('click',e=>{if(e.target.id==='local202')$('file202').click()});
dlg.addEventListener('change',e=>{if(e.target.id!=='file202')return;const file=e.target.files[0];e.target.value='';if(!file)return;if(file.size>15728640)return msg('Use uma imagem de até 15 MB.');const reader=new FileReader();reader.onload=()=>window.DS202.review(reader.result);reader.readAsDataURL(file)});
function view(pair){
 pin=null;
 const notes=(get().pins150||[]).filter(x=>same(x.cid,cid)&&x.url===images[A].url);
 const feedback=[];
 for(const a of [...(get().versions||[]),...(window.apr150?.()||[])].filter(a=>same(a.cid,cid))){
  for(const m of String(a.comment||'').matchAll(/\[Arte (\d+) · (\d{1,3})%, (\d{1,3})%\] ([^\n]+)/g)){
   if(a.urls?.[+m[1]-1]!==images[A].url||+m[2]>100||+m[3]>100||feedback.includes(m[0]))continue;
   feedback.push(m[0]);notes.push({x:+m[2],y:+m[3],text:'Cliente · '+m[4]})
  }
 }
 const panel=(n,key)=>`<div><select id="${key}">${images.map((x,i)=>`<option value="${i}" ${n===i?'selected':''}>${esc(x.title)}</option>`).join('')}</select>
 <div class="canvas150"><img alt="${esc(images[n].title)}" src="${url(images[n].url)}" referrerpolicy="no-referrer">${key==='a150'?notes.map((x,i)=>`<b style="left:${Number(x.x)}%;top:${Number(x.y)}%">${i+1}</b>`).join(''):''}</div></div>`;
 show(pair?'Comparar versões':'Revisar arte',`${btn('gallery','← Galeria',cid)} ${images.length>1?btn('compare','Comparar'):''}
 <button id="review202" class="gold150">Marcar e exportar</button> ${pair?'<button id="split202">Divisor A / B</button>':''}
 <div class="compare150">${panel(A,'a150')}${pair?panel(B,'b150'):''}</div>
 <p>Toque em um ponto da primeira imagem para anotar uma alteração.</p><div class="row150"><input id="pin150" aria-label="Comentário" placeholder="Descreva o ajuste">${btn('pin','Anotar','','gold150')}</div>
 ${notes.map((x,i)=>`<p>${i+1}. ${esc(x.text)} ${x.id?btn('unpin','Remover',x.id):''}</p>`).join('')}`);
 $('a150').onchange=e=>{A=+e.target.value;view(pair)};
 if(pair)$('b150').onchange=e=>{B=+e.target.value;view(true)};
 $('review202').onclick=()=>window.DS202.review(images[A].url,'',null,notes);
 if(pair)$('split202').onclick=()=>window.DS202.review(images[A].url,images[B].url);
 const canvas=q('.canvas150');
 canvas.onclick=e=>{const r=canvas.getBoundingClientRect();pin={x:100*(e.clientX-r.x)/r.width,y:100*(e.clientY-r.y)/r.height};canvas.querySelector('i')?.remove();const el=document.createElement('i');el.style.left=pin.x+'%';el.style.top=pin.y+'%';canvas.append(el);$('pin150').focus()};
}
function action(a,v){
 const p=get(),val=id=>$(id).value.trim();
 switch(a){
 case 'extra':{
  const c=client(val('extraClient150')),n=+val('extraQty150');
  if(!c||isDone(edate,c.id)||!Number.isInteger(n)||n<1||n+count(c,edate)>999)return msg('Confira cliente e quantidade. Escolha um cliente sem entrega concluída nessa data.');
  if(set({[taskKey(edate,c.id)]:n+count(c,edate)})){dlg.close();refresh()}return}
 case 'close':return dlg.close();
 case 'day':dlg.close();return openDayModal(v);
 case 'heat':return heat();
 case 'settings':layout=null;return settings();
 case 'up':case 'down':case 'swap':{
 const [i,j]=v.split('-').map(Number),target=a==='swap'?3-i:i,k=a==='swap'?layout[target].length:j+(a==='up'?-1:1),scroll=q('#lab150 .body150').scrollTop;
 if(k<0||k>layout[target].length)return;
 layout[target].splice(k,0,...layout[i].splice(j,1));settings();q('#lab150 .body150').scrollTop=scroll;return}
 case 'reset':layout=defaults();return settings();
 case 'layout':if(save({layout150:layout})){arrange();dlg.close()}return;
 case 'week':return week();
 case 'back':case 'next':return week(shift(start,a==='back'?-7:7));
 case 'cap':if(!+$('cap150').value||!$('cap150').checkValidity())return msg('Informe uma capacidade de 1 a 999.');save({capacity:+val('cap150')});refresh();return week(start);
 case 'apply':if(confirm('Aplicar as alterações listadas?'))return changes(plan);return;
 case 'pick210':if(selecting210)return clearPicks210();selecting210=true;$('pick210').textContent='Cancelar seleção';$('send210').hidden=false;return toast('Marque os avatares e arraste ou toque no dia de destino.','inf');
 case 'send210':return send210(val('batchDay210'));
 case 'forecast210':return forecast210();
 case 'advance210':return advance210();
 case 'pause210':{
 const from=val('pauseFrom210'),to=val('pauseTo210');if(!from||!to||to<from)return msg('Confira o período.');
 if(save({breaks210:[...breaks210(),{from,to,title:val('why210')||'Pausa',id:crypto.randomUUID()}]}))forecast210();return}
 case 'unpause210':save({breaks210:breaks210().filter(x=>x.id!==v)});return forecast210();
 case 'move':return changes([{id:who,from:edate,to:val('to150'),n:+val('move150')}]);
 case 'qty':if(!val('qty150')||!$('qty150').checkValidity())return msg('Confira a quantidade.');if(!save({deliveryFormats210:{...p.deliveryFormats210,[taskKey(edate,who)]:[...$('formats210').children].map(x=>x.value)}}))return;if(set({[taskKey(edate,who)]:+val('qty150')})){dlg.close();refresh()}return;
 case 'gallery':A=0;B=1;return gallery(v);
 case 'brief':dlg.close();$('pro140').close();return v61OpenBr(cid);
 case 'add':dlg.close();q('#pro140 #label140')?.focus();return;
 case 'brand':if(save({brands150:{...p.brands150,[cid]:{logos:val('logos150'),fonts:val('fonts150'),colors:val('colors150')}}}))gallery(cid);return;
 case 'view':A=+v;B=A===0?1:0;return view(false);
 case 'compare':if(A>=images.length)A=0;if(B===A||B>=images.length)B=A?0:1;return view(true);
 case 'pin':if(!pin||!val('pin150'))return msg('Selecione um ponto e escreva o comentário.');
 if(save({pins150:[...p.pins150||[],{...pin,id:crypto.randomUUID(),cid,url:images[A].url,text:val('pin150')}] }))view(!!$('b150'));return;
 case 'unpin':save({pins150:p.pins150.filter(x=>x.id!==v)});return view(!!$('b150'));
 case 'focus':show('Foco por cliente',`<div class="row150">${btn('choose','Todos os clientes')}</div>${clientes.filter(c=>c.status==='ativo').map(c=>btn('choose',esc(c.empresa),c.id)).join(' ') }`);return;
 case 'choose':if(!$('pc-reset').disabled)$('pc-reset').click();focus=v;dlg.close();renderPorCliente();$('focus150').textContent=focus?'Foco · '+client(focus).empresa:'Modo foco';return;
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do150]');if(b){e.stopPropagation();action(b.dataset.do150,b.dataset.v)}},true);
window.addEventListener('ds-session-end',()=>{dlg.close();drag=null;layout=null;pin=null;dlg.replaceChildren();focus='';$('focus150').textContent='Modo foco';records=null;images=[];plan=[]});
window.addEventListener('ds-session122',arrange);window.addEventListener('ds-cloud160',e=>{if(e.detail.includes('pro'))arrange()});
arrange();
return {split210,addDay,edit,count,sum,actual,cap,dashboard,focus:()=>focus,data,restore:(r,map)=>{const o={};for(const [k,n] of Object.entries(r)){const id=k.slice(11);o[k.slice(0,11)+(map[id]||id)]=n}set({...o,...data()})}};
})();
