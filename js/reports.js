/* Dagner Gestão V120 • Valores internos em centavos, por mês de referência. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const cents=n=>Math.round((Number(n)||0)*100);
const currency=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const money=n=>currency.format(n/100).replace(/\u00a0/g,' ');
const decimal=n=>(n/100).toFixed(2).replace('.',',');
const percent=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
const progress=r=>r.goal?100*r.income/r.goal:0;
const sum=(rows,k)=>rows.reduce((s,r)=>s+r[k],0);
const label=k=>k.slice(5)+'/'+k.slice(0,4);
const key=(year,month)=>cbMesStr(year+Math.floor((month-1)/12),((month-1)%12+12)%12+1);
const configKey=(uid=_appUserId)=>'ds_finance_v120_'+(uid||'local');
const read=uid=>{
  const config=JSON.parse(local140.getItem(configKey(uid))||'{}');
  return config&&typeof config==='object'?config:{};
};
const save=(obj,uid)=>local140.setItem(configKey(uid),JSON.stringify(obj));
let loaded=false,model=null,inputKey='',dirty=false;
function rate(id,name,oldValue,newValue){
  if(oldValue==null||cents(oldValue)===cents(newValue))return;
  try{
    const data=read(),stamp=Date.now();
    data['rate_'+stamp+'_'+id]={id:String(id),name,date:todayDs(),stamp,before:cents(oldValue),after:cents(newValue)};
    save(data);
  }catch{toast('Mensalidade alterada, mas não foi possível guardar o histórico.','err');}
}
function restore(data,map,uid){
  const current=read(uid);
  for(const [k,v] of Object.entries(data)){
    if(/^goal_\d{4}-\d{2}$/.test(k)&&Number.isSafeInteger(v)&&v>=0) current[k]??=v;
    if(k.startsWith('rate_')&&v&&Number.isSafeInteger(v.stamp)&&Number.isSafeInteger(v.before)&&Number.isSafeInteger(v.after)&&/^\d{4}-\d{2}-\d{2}$/.test(v.date)){
      const id=String(map[v.id]||v.id);
      current['rate_'+v.stamp+'_'+id]??={...v,id};
    }
  }
  save(current,uid);
}
function calculate(currentOnly=false){
  const cfg=read(),today=todayDs(),current=today.slice(0,7),selected=key(cbYear,cbMonth);
  const rates=Object.entries(cfg).filter(([k,v])=>k.startsWith('rate_')&&v&&typeof v.date==='string').map(([,v])=>v).sort((a,b)=>b.stamp-a.stamp);
  const extras=dsExtrasAll(),paid=new Map(),incomes=new Map();
  for(const p of pagamentos){
    const k=p.mesReferencia;
    if(!paid.has(k))paid.set(k,new Map());
    paid.get(k).set(String(p.clienteId),p);
    incomes.set(k,(incomes.get(k)||0)+cents(p.valorPago));
  }
  const months=new Map();
  function month(k){
    if(months.has(k))return months.get(k);
    const income=incomes.get(k)||0,cost=cents(v62MonthExpense(k));
    const due=[],open=[];
    const days=new Date(+k.slice(0,4),+k.slice(5),0).getDate();
    for(const c of clientes){
      if(c.status!=='ativo')continue;
      const arr=extras[k+'_'+c.id];
      const extra=Array.isArray(arr)?arr.reduce((s,r)=>s+cents(r.valor),0):0;
      const created=String(c.criadoEm||'').slice(0,7);
      if(!extra&&created>=APP_START_DATE.slice(0,7)&&created>k)continue;
      if(!c.diaCobranca&&!extra)continue;
      let fee=cents(c.valorMensal);
      if(k<current)for(const change of rates)if(change.id===String(c.id)&&change.date.slice(0,7)>k)fee=change.before;
      const value=ledger.read(c,k,fee+extra,paid.get(k)?.get(String(c.id))||null).left;
      if(value<=0)continue;
      const date=c.diaCobranca>0?k+'-'+String(Math.min(days,c.diaCobranca)).padStart(2,'0'):'';
      const row={id:c.id,name:c.empresa,value,date};
      open.push(row);
      if(date&&date<today)due.push(row);
    }
    due.sort((a,b)=>a.date.localeCompare(b.date)||b.value-a.value);
    const entry={k,income,cost,net:income-cost,goal:cfg['goal_'+k]||0,due,late:sum(due,'value'),open:sum(open,'value')};
    months.set(k,entry);return entry;
  }
  if(currentOnly===true)return month(current);
  if(currentOnly==='trend')return Array.from({length:6},(_,i)=>month(key(cbYear,cbMonth-5+i)));
  const rows=Array.from({length:12},(_,i)=>month(key(cbYear,cbMonth-11+i)));
  const year=Array.from({length:12},(_,i)=>month(key(cbYear,i+1)));
  const booked=sum(year,'income'),remaining=sum(year.filter(r=>r.k>=current),'open');
  const forecast=booked+remaining,annualCost=sum(year,'cost');
  return {rows,selected,year:cbYear,closed:cbYear<Number(current.slice(0,4)),booked,remaining,forecast,annualCost,rates,month:rows[11],today};
}
function table(id,heads,rows,empty){
  const host=$(id);host.replaceChildren();
  if(!rows.length){host.textContent=empty;return;}
  const t=document.createElement('table'),head=t.createTHead().insertRow(),body=t.createTBody();
  for(const title of heads){const th=document.createElement('th');th.textContent=title;head.append(th);}
  for(const row of rows){
    const tr=body.insertRow();
    for(const value of row)tr.insertCell().textContent=value;
  }
  host.append(t);
}
const headers=['Mês','Receitas','Despesas','Resultado','Meta'];
const monthRows=m=>m.rows.map(r=>[label(r.k),money(r.income),money(r.cost),money(r.net),r.goal?money(r.goal):'—']);
const debtRows=m=>m.month.due.map(d=>[d.name,d.date.split('-').reverse().join('/'),money(d.value)]);
const rateRows=m=>m.rates.map(r=>[r.name,r.date.split('-').reverse().join('/'),money(r.before),money(r.after)]);
const note='Valores por mês de referência. Atrasos estimados pelo cadastro ativo, extras e reajustes registrados. O saldo desconta pagamentos, créditos e descontos.';
function chart(m){
  const max=Math.max(1,...m.rows.flatMap(r=>[r.income,r.cost]));
  const root=$('r-chart');
  root.innerHTML=m.rows.map((r,i)=>{
    const text=label(r.k)+' • Receitas '+money(r.income)+' • Despesas '+money(r.cost);
    return '<button type="button" aria-label="'+text+'" title="'+text+'" data-month="'+i+'" style="--i:'+i+'"><span><i style="height:'+Math.max(0,r.income/max*100)+'%"></i><i style="height:'+Math.max(0,r.cost/max*100)+'%"></i></span>'+MESES[Number(r.k.slice(5))-1].slice(0,3)+'</button>';
  }).join('');
  function show(i){
    const r=m.rows[i];
    root.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    $('r-detail').innerHTML='<b>'+label(r.k)+'</b><span>Receitas <b>'+money(r.income)+'</b></span><span>Despesas <b>'+money(r.cost)+'</b></span><span>Resultado <b>'+money(r.net)+'</b></span>';
  }
  root.querySelectorAll('button').forEach((b,i)=>{b.onclick=()=>show(i);b.onfocus=()=>show(i);});
  show(11);
}
function refresh(){
  if($('sec-cobranca').dataset.fn!=='reports')return;
  const issue=window.ds120PaymentError||window.ds120ExpenseError;
  $('r-pdf').disabled=$('r-csv').disabled=!loaded||!!issue;
  $('r120').classList.toggle('r-unavailable',!loaded||!!issue);
  if(issue){$('r-period').textContent='Não foi possível confirmar todos os lançamentos. Verifique a conexão e recarregue o sistema.';return;}
  if(!loaded){$('r-period').textContent='Carregando despesas…';return;}
  const m=model=calculate(),r=m.month,prev=m.rows[10];
  $('r-period').textContent=label(m.rows[0].k)+' a '+label(m.selected)+' · por mês de referência';
  const lateRate=r.income+r.open>0?percent(100*r.late/(r.income+r.open)):'—';
  const delta=prev.income?percent(100*(r.income-prev.income)/prev.income)+' vs. mês anterior':'Sem base no mês anterior';
  $('r-kpis').innerHTML=[['Receitas',r.income,delta],['Despesas',r.cost,'Inclui recorrências'],['Resultado',r.net,r.income?'Margem de '+percent(100*r.net/r.income):'Receitas menos despesas'],['Em atraso',r.late,lateRate==='—'?'Sem cobranças':lateRate+' do total do mês']].map(([n,v,s])=>'<article><span>'+n+'</span><strong class="'+(v<0||n==='Em atraso'&&v?'negative':'')+'">'+money(v)+'</strong><small>'+s+'</small></article>').join('');
  chart(m);
  const pct=progress(r);
  $('r-track').innerHTML='<div class="r-ring" style="--pct:'+Math.min(100,pct)+'%"><b>'+(r.goal?percent(pct):'—')+'</b></div><b>'+(r.goal?money(r.goal):'Defina sua meta')+'</b><small>'+(r.goal?(r.income>=r.goal?'Meta alcançada':'Faltam '+money(r.goal-r.income)):'Acompanhe o progresso do mês')+'</small>';
  $('r-label').textContent='Meta de '+label(r.k)+' em reais';
  $('r-clear').hidden=!r.goal;
  const scope=configKey()+r.k;
  if(scope!==inputKey||!dirty){$('r-amount').value=r.goal?decimal(r.goal):'';inputKey=scope;dirty=false;}
  $('r-forecast').innerHTML='<h3>'+(m.closed?'Resumo anual':'Projeção anual')+' · '+m.year+'</h3><div>'+[['Receitas registradas',m.booked],['A receber na projeção',m.remaining],['Receita total',m.forecast],['Resultado após despesas',m.forecast-m.annualCost]].map(([n,v])=>'<p>'+n+'<b>'+money(v)+'</b></p>').join('')+'</div><small>'+(m.closed?'Somente os lançamentos disponíveis. ':'Soma as receitas registradas e as cobranças abertas do mês atual em diante, até dezembro, mantendo os contratos ativos. Exclui atrasos de meses anteriores. ')+'Despesas do ano, incluindo recorrências, somam '+money(m.annualCost)+'. Meses sem lançamentos entram com zero.</small>';
  $('r-debt').innerHTML='<h3>Vencidas em '+label(r.k)+' · '+r.due.length+'</h3><div id="r-overdue"></div><small>'+note+'</small>';
  table('r-overdue',['Cliente','Vencimento','Em atraso'],debtRows(m),'Nenhuma cobrança em atraso neste mês.');
  table('r-table',headers,monthRows(m));
  table('r-history',['Cliente','Alteração','Antes','Depois'],rateRows(m),'Alterações de mensalidade salvas a partir da V120 aparecerão aqui.');
}
$('r-amount').addEventListener('input',()=>dirty=true);
function setGoal(n){
  try{
    const data=read();data['goal_'+model.selected]=n;save(data);dirty=false;refresh();
    toast(n?'Meta salva.':'Meta removida.','ok');
  }catch{toast('Não foi possível salvar a meta neste navegador.','err');}
}
$('r-form').onsubmit=e=>{
  e.preventDefault();
  const raw=$('r-amount').value.trim().replace(/^R\$\s*/,'');
  const value=/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(raw)?raw.replace(/\./g,''):raw;
  const n=cents(value.replace(',','.'));
  if(!/^\d+([,.]\d{1,2})?$/.test(value)||n<=0||!Number.isSafeInteger(n)){toast('Informe uma meta positiva, por exemplo 5.000,00.','err');return;}
  setGoal(n);
};
$('r-clear').onclick=()=>setGoal(0);
window.ds120={rates:()=>Object.entries(read()).filter(([k])=>k.startsWith("rate_")).map(([,v])=>v).sort((a,b)=>b.stamp-a.stamp),trend:()=>calculate('trend'),current:()=>calculate(true),refresh,rate,restore,ready(){loaded=true;}};
window.addEventListener('ds-cfg-pulled',e=>{if(e.detail?.key==='ds_finance_v120')refresh();});
window.addEventListener('storage',e=>{if(e.key===configKey())refresh();});
$('r-csv').onclick=()=>{
  const rows=[headers,...model.rows.map(r=>[label(r.k),decimal(r.income),decimal(r.cost),decimal(r.net),r.goal?decimal(r.goal):''])];
  const blob=new Blob(['\ufeff'+rows.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Dagner-12-meses-'+model.selected+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
$('r-csv').title='Baixar demonstrativo dos 12 meses';
$('r-pdf').onclick=async()=>{
 const m=model;
 try{
  await window.pdf210Ready();const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),logo=await reciboLogoDataUrl();
  const ink=[24,24,24],gold=[240,175,50];
  function text(s,x,y,size=10,bold=false,color=ink,opts={}){
    pdf.setFont('helvetica',bold?'bold':'normal');pdf.setTextColor(...color);pdf.setFontSize(size);pdf.text(String(s),x,y,opts);
  }
  function tablePDF(title,head,body,y){
    text(title,14,y,13,true);
    pdf.autoTable({head:[head],body,startY:y+4,margin:{top:35,bottom:18,left:14,right:14},
      headStyles:{fillColor:ink,textColor:[255,255,255]},alternateRowStyles:{fillColor:[247,247,247]},
      styles:{fontSize:9,cellPadding:2.2,halign:'right'},columnStyles:{0:{halign:'left'}},rowPageBreak:'avoid'});
    return pdf.lastAutoTable.finalY;
  }
  text('Resultado mensal',14,39,15,true);
  const r=m.month;
  for(const [i,[n,v]] of [['Receitas',r.income],['Despesas',r.cost],['Resultado',r.net],['Vencidas',r.late]].entries()){
    const x=14+i*46;
    pdf.setFillColor(246,245,241);pdf.roundedRect(x,44,44,20,2,2,'F');
    text(n,x+3,51,9);text(money(v),x+3,59,10,true,ink,{maxWidth:39});
  }
  text(r.goal?'Meta mensal de '+money(r.goal)+'   /   '+percent(progress(r))+' atingidos':'Sem meta definida neste mês',14,72,10);
  const y=tablePDF('Demonstrativo dos últimos 12 meses',headers,monthRows(m),84);
  text((m.closed?'Resumo anual':'Projeção anual')+' de '+m.year,14,y+14,13,true);
  text('Receitas registradas',14,y+23);text(money(m.booked),96,y+23,10,true,ink,{align:'right'});
  text('A receber na projeção',14,y+30);text(money(m.remaining),96,y+30,10,true,ink,{align:'right'});
  text('Receita total',14,y+37);text(money(m.forecast),96,y+37,10,true,ink,{align:'right'});
  text('Despesas do ano',107,y+23);text(money(m.annualCost),196,y+23,10,true,ink,{align:'right'});
  text('Resultado do ano',107,y+30);text(money(m.forecast-m.annualCost),196,y+30,10,true,ink,{align:'right'});
  text((m.closed?'Somente lançamentos disponíveis. ':'A projeção mantém os contratos ativos e soma cobranças em aberto do mês atual até dezembro. Não inclui atrasos anteriores. ')+'Meses sem lançamentos entram com zero. '+note,14,y+49,9,false,[90,90,90],{maxWidth:181});
  if(m.month.due.length||m.rates.length){
    pdf.addPage();let at=39;
    if(m.month.due.length)at=tablePDF('Vencidas em '+label(m.selected),['Cliente','Vencimento','Valor'],debtRows(m),at)+14;
    if(m.rates.length){
      if(at>250){pdf.addPage();at=39;}
      tablePDF('Reajustes registrados desde a V120',['Cliente','Data','Antes','Depois'],rateRows(m),at);
    }
  }
  const total=pdf.getNumberOfPages();
  for(let i=1;i<=total;i++){
    pdf.setPage(i);pdf.setFillColor(...ink);pdf.rect(0,0,210,26,'F');
    if(logo)pdf.addImage(logo,'PNG',14,5,16,16);
    text('DAGNER GESTÃO',35,12,14,true,[255,255,255]);text('FINANCEIRO   /   '+label(m.selected),35,19,9,true,gold);
    text('Emitido em '+m.today.split('-').reverse().join('/'),196,15,9,false,[255,255,255],{align:'right'});
    pdf.setDrawColor(...gold);pdf.line(14,282,196,282);
    text('Dagner Design   /   Relatório financeiro',14,288,8);
    text(i+' / '+total,196,288,8,false,ink,{align:'right'});
  }
  pdf.save('Dagner-Financeiro-'+m.selected+'.pdf');
 }catch(err){console.error(err);toast('Não foi possível gerar o PDF.','err');}
};
})();
