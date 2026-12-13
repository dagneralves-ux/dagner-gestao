/* Ficha do cliente. Datas e demandas conservam contagens independentes. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),dialog=$('sheet121'),body=$('s-content');
const safe=v=>esc(String(v??'')), same=(a,b)=>String(a)===String(b);
const dateBR=s=>s?String(s).slice(0,10).split('-').reverse().join('/'):'—';
const monthBR=k=>k.slice(5)+'/'+k.slice(0,4);
const client=()=>clientes.find(c=>same(c.id,id));
const empty=text=>'<div class="s-empty">'+text+'</div>';
const tags={briefing:'Briefing',producao:'Em produção',aprovacao:'Em aprovação',pronto:'Pronta'};
const metrics=items=>'<div class="s-metrics">'+items.map(([a,b,c])=>'<div><small>'+a+'</small><strong>'+safe(b)+'</strong><small>'+safe(c)+'</small></div>').join('')+'</div>';
const row=(left,right)=>'<div class="s-row"><span>'+safe(left)+'</span><b>'+safe(right)+'</b></div>';
const ready=d=>d.status==='pronto';
const byDate=(a,b)=>(a.entrega||'9999').localeCompare(b.entrega||'9999')||String(a.titulo).localeCompare(String(b.titulo),'pt-BR');
let id,mk,tab,filter,request=0,loading=false;
function agenda(c){
  const all=v61Api.get().filter(d=>same(d.clienteId,id)).sort(byDate);
  const pieces=all.filter(d=>d.entrega?.slice(0,7)===mk);
  const undated=all.filter(d=>!d.entrega);
  const approved=pieces.filter(ready).length;
  const overdue=pieces.filter(d=>!ready(d)&&d.entrega<todayDs()).length;
  const days=new Set(entregas.filter(e=>same(e.clienteId,id)&&e.dataEntrega?.slice(0,7)===mk).map(e=>e.dataEntrega.slice(0,10)));
  const seconds=dsClientMonthSeconds(id,mk);
  const stats=metrics([['Peças prontas',approved+' / '+pieces.length,overdue?overdue+' em atraso':'Sem peças em atraso'],['Artes entregues',[...days].reduce((n,s)=>n+S150.actual(s,id),0),days.size+' datas registradas'],['Tempo dedicado',dsFormatDuration(seconds),'Cronômetro do mês']]);
  const options=[['all','Do mês',pieces],['open','Pendentes',pieces.filter(d=>!ready(d))],['review','Em aprovação',pieces.filter(d=>d.status==='aprovacao')],['none','Sem data',undated]];
  const list=options.find(x=>x[0]===filter)[2];
  const controls='<div class="s-filters">'+options.map(([k,t,a])=>'<button data-filter="'+k+'" aria-pressed="'+(filter===k)+'">'+t+' <b>'+a.length+'</b></button>').join('')+'</div>';
  const groups=new Map();
  for(const d of list){const key=d.entrega||'';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(d);}
  let cards='';
  for(const [date,items] of groups){
    const group=date?pieces.filter(d=>d.entrega===date):undated;
    const n=group.filter(ready).length;
    cards+='<div class="s-group"><div class="s-group-head"><b>'+(date?dateBR(date):'Sem data')+'</b><span>'+n+'/'+group.length+' prontas</span>'+
      (date?'<button data-add="'+safe(date)+'" aria-label="Adicionar peça em '+dateBR(date)+'"><i class="ti ti-plus"></i> Peça</button>':'')+'</div>';
    if(date&&days.has(date)&&n<group.length)cards+='<p class="s-alert">Dia já marcado como entregue. Ainda há peças pendentes.</p>';
    for(const d of items){
      const late=date&&date<todayDs()&&!ready(d);
      cards+='<button class="s-piece" data-piece="'+safe(d.id)+'"><span><b>'+safe(d.titulo)+'</b><small>'+safe(d.formato||'Sem formato')+(late?' · Atrasada':'')+'</small></span><span class="s-tag '+(ready(d)?'ok':late?'late':'')+'">'+safe(tags[d.status]||d.status)+'</span><i class="ti ti-chevron-right"></i></button>';
    }
    cards+='</div>';
  }
  const history=[...days].sort().reverse();
  return stats+'<div class="s-title"><h3>Demandas</h3><small>Uma demanda por peça</small></div>'+controls+(cards||empty(filter==='all'?'Nenhuma peça neste mês. Use Nova demanda para começar.':'Nenhuma demanda neste filtro.'))+
    '<h3>Histórico de entregas</h3>'+(history.length?'<div class="s-dates">'+history.map(day=>'<span><i class="ti ti-check"></i> '+dateBR(day)+'</span>').join('')+'</div>':empty('Nenhum dia registrado como entregue neste mês.'));
}
function finance(c){
  const history=pagamentos.filter(p=>same(p.clienteId,id)).slice().sort((a,b)=>b.mesReferencia.localeCompare(a.mesReferencia));
  const paid=history.filter(p=>p.mesReferencia===mk);
  const total=paid.reduce((s,p)=>s+Number(p.valorPago||0),0),seconds=dsClientMonthSeconds(id,mk);
  const extras=dsExtrasDoMes(id,mk);
  const stats=metrics([['Recebido',fmtBRL(total),paid.length?'Mês de referência':'Sem pagamento registrado'],['Tempo dedicado',dsFormatDuration(seconds),'Horas registradas'],['Recebido por hora',seconds?fmtBRL(total*3600/seconds):'—',seconds?'Antes das despesas':'Sem tempo registrado']]);
  return stats+'<h3>Contrato atual</h3><div class="s-group">'+row('Em aberto no mês',ledger.money(ledger.due(c,mk)))+row('Mensalidade atual',fmtBRL(c.valorMensal||0))+row('Vencimento',c.diaCobranca?'Dia '+c.diaCobranca:'Não informado')+row('Extras de '+monthBR(mk),fmtBRL(dsTotalExtrasDoMes(id,mk)))+'</div>'+
    (extras.length?'<h3>Serviços extras</h3><div class="s-group">'+extras.map(x=>row(x.descricao||x.nome||'Serviço extra',fmtBRL(x.valor))).join('')+'</div>':'')+
    '<h3>Histórico de pagamentos</h3>'+(history.length?'<div class="s-group">'+history.map(p=>row(monthBR(p.mesReferencia)+' · '+dateBR(p.dataPagamento)+' · '+fmtForma(p.formaPagamento),fmtBRL(p.valorPago))).join('')+'</div>':empty('Sem pagamentos registrados.'))+
    '<p class="s-note">Recebido por hora considera o pagamento da competência dividido pelo tempo registrado nesse mês. Não desconta os custos do estúdio.</p>';
}
function brief(c){
  const b=v61Api.brief(id)||{};
  const fields={objetivo:'Objetivo',publico:'Público',tom:'Tom de voz',referencias:'Referências',evitar:'Evitar',hashtags:'Hashtags',material:'Materiais'};
  const notes=Object.entries(fields).filter(([k])=>b[k]).map(([k,title])=>'<div class="s-noteitem"><small>'+title+'</small><p>'+safe(b[k])+'</p></div>').join('');
  return '<div class="s-title"><h3>Dados do cliente</h3><button data-op="brief"><i class="ti ti-pencil"></i> Editar briefing</button></div><div class="s-group">'+row('Responsável',c.responsavel||'—')+row('Telefone',c.telefone||'—')+row('Instagram',c.instagram||'—')+row('Mídias por semana',c.qtdMidias||0)+row('Dias de publicação',(c.dias||[]).map(i=>DIAS_A[i]).join(' · ')||'—')+'</div>'+
    (c.observacoes?'<div class="s-noteitem"><small>Observações</small><p>'+safe(c.observacoes)+'</p></div>':'')+
    '<h3>Briefing</h3>'+(notes||empty('Nenhum briefing preenchido.'));
}
function draw(){
  const c=client();if(!c){dialog.close();return;}
  $('sheet-name').textContent=c.empresa;
  dialog.style.setProperty('--client-tone',/^#[0-9a-f]{6}$/i.test(c.cor)?c.cor:'var(--gold)');
  $('s-contact').textContent=[c.responsavel,c.status==='ativo'?'Ativo':c.status==='pausado'?'Pausado':'Encerrado'].filter(Boolean).join(' · ');
  $('s-month').hidden=tab==='brief';
  $('s-label').textContent=MESES[Number(mk.slice(5))-1]+' '+mk.slice(0,4);
  dialog.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(tab===b.dataset.view)));
  dialog.querySelector('[data-op=new]').disabled=loading||c.status!=='ativo';
  body.innerHTML=loading&&tab!=='finance'?empty('Carregando ficha…'):tab==='agenda'?agenda(c):tab==='finance'?finance(c):brief(c);
  body.scrollTop=0;
}
async function open(cid,month){
  id=cid;const c=client();if(!c)return;
  mk=month||todayDs().slice(0,7);tab='agenda';filter='all';loading=true;
  const token=++request;
  $('s-logo').textContent=c.empresa.charAt(0).toUpperCase();
  if(c.logoUrl){const img=new Image();img.alt='';img.src=c.logoUrl;img.onerror=()=>{if(token===request)$('s-logo').textContent=c.empresa.charAt(0);};$('s-logo').replaceChildren(img);}
  draw();dialog.showModal();
  try{await v61Api.load();}catch{if(token===request)body.textContent='Não foi possível carregar as demandas.';return;}
  if(token!==request||!dialog.open)return;
  loading=false;draw();
}
function newPiece(date){
  if(!client()||client().status!=='ativo')return;
  dialog.close();v61OpenDem();
  $('dm-c').value=String(id);$('dm-d').value=date||'';
  $('dm-c').dispatchEvent(new Event('change',{bubbles:true}));
}
document.addEventListener('click',e=>{
  const b=e.target.closest('.open121');
  if(b)open(b.dataset.client,b.dataset.month);
});
dialog.addEventListener('keydown',e=>{e.stopPropagation();});
dialog.addEventListener('click',e=>{
  if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();return;}
  const b=e.target.closest('button');if(!b)return;
  const {op,view,piece,add}=b.dataset;
  if(view){tab=view;draw();return;}
  if(b.dataset.filter){filter=b.dataset.filter;draw();body.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});return;}
  if(add){newPiece(add);return;}
  if(piece){dialog.close();v61OpenDem(piece);return;}
  if(op==='close'){dialog.close();return;}
  if(op==='edit'){dialog.close();openModal(client().id);return;}
  if(op==='brief'){dialog.close();v61OpenBr(id);return;}
  if(op==='new'){newPiece(mk===todayDs().slice(0,7)?todayDs():mk+'-01');return;}
  if(op==='today')mk=todayDs().slice(0,7);
  if(op==='next'||op==='prev'){
    const d=new Date(Number(mk.slice(0,4)),Number(mk.slice(5))-1+(op==='next'?1:-1),1);
    mk=cbMesStr(d.getFullYear(),d.getMonth()+1);
  }
  filter='all';draw();
});
window.openFicha123=open;
const extra=window.v68Extra;
window.v68Extra=function(q,items){
  extra?.apply(this,arguments);
  if(!q)return;
  const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const term=q.replace(/^ficha\s+/,'');
  for(const c of clientes.filter(x=>norm(x.empresa).includes(term)).slice(0,8)){
    const index=items.findIndex(x=>x.label===c.empresa);
    const item={icon:'ti-users',label:'Ficha · '+c.empresa,sub:'Cliente',run:()=>open(c.id)};
    if(index>=0)items.splice(index+1,0,item);else items.push(item);
  }
};
})();
