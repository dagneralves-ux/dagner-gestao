/* ════════════════════════════════════
   COBRANÇA — controle de mensalidades (Supabase)
════════════════════════════════════ */
let cbYear, cbMonth;
// Helpers de pagamentos
function getPagamento(clienteId, mesKey){
  return pagamentos.find(p=>String(p.clienteId)===String(clienteId)&&p.mesReferencia===mesKey)||null;
}

function cbMesStr(y,m){ return `${y}-${String(m).padStart(2,'0')}`; }
function cbMesLabel(mesKey){
  const [y,m]=mesKey.split('-');
  return `${MESES[parseInt(m)-1]} de ${y}`;
}
function fmtForma(f){
  const map={pix:'PIX',dinheiro:'Dinheiro',debito:'Cartão débito',credito:'Cartão crédito',transferencia:'Transferência',outro:'Outro'};
  return map[f]||f;
}

function cbChangeMonth(dir){
  cbMonth+=dir;
  if(cbMonth>12){cbMonth=1;cbYear++;}
  if(cbMonth<1){cbMonth=12;cbYear--;}
  renderCobranca();
}
function cbGoToday(){
  const t=now(); cbYear=t.getFullYear(); cbMonth=t.getMonth()+1;
  renderCobranca();
}

/* ── Modal de pagamento ── */
let opened140;let _pgmtoClienteId=null, _pgmtoMesKey=null;
function closePgmtoModal(){ document.getElementById('pgmto-bg').classList.remove('open'); }

function openPagoModal(clienteId, mesKey){
  const c=clientes.find(x=>String(x.id)===String(clienteId)); if(!c) return;
  _pgmtoClienteId=clienteId; _pgmtoMesKey=mesKey;
  const hoje=now();
  const dd=String(hoje.getDate()).padStart(2,'0');
  const mm=String(hoje.getMonth()+1).padStart(2,'0');
  const yyyy=hoje.getFullYear();
  const extraVal=(typeof window.dsTotalExtrasDoMes==='function')?window.dsTotalExtrasDoMes(clienteId,mesKey):0;
  const b=ledger.read(c,mesKey);opened140=JSON.stringify(b);
  const totalPrevisto=b.left/100;
  const valorFmt=totalPrevisto?totalPrevisto.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):'';
  const extraNote=extraVal>0?`<div class="pgmto-extra-note">Mensalidade ${fmtBRL(c.valorMensal||0)} + Avulsos ${fmtBRL(extraVal)}</div>`:'';
  document.getElementById('pgmto-content').innerHTML=`
    <div class="pgmto-body">
      <div class="pgmto-info">
        <div>
          <div class="pgmto-empresa">${esc(c.empresa)}</div>
          <div class="pgmto-mes">Referência: ${cbMesLabel(mesKey)}</div>
          ${extraNote}${ledger.history(b)}
        </div>
        <div class="pgmto-valor-badge">${totalPrevisto?fmtBRL(totalPrevisto):'—'}</div>
      </div>
      <div class="pgmto-row">
        <div class="pgmto-fgrp">
          <label>Valor recebido (R$)</label>
          <input type="text" id="pgmto-valor" inputmode="decimal" placeholder="0,00" value="${valorFmt}">
        </div>
        <div class="pgmto-fgrp">
          <label>Data do pagamento</label>
          <input type="date" id="pgmto-data" value="${yyyy}-${mm}-${dd}">
        </div>
      </div>
      <div class="pgmto-fgrp">
        <label>Forma de pagamento</label>
        <select id="pgmto-forma">
          <option value="pix">PIX</option>
          <option value="dinheiro">Dinheiro</option>
          <option value="debito">Cartão débito</option>
          <option value="credito">Cartão crédito</option>
          <option value="transferencia">Transferência</option>
          <option value="outro">Outro</option>
        </select>
      </div>
      <div class="pgmto-fgrp">
        <div class="pgmto-row"><label>Desconto (R$)<input id="discount140" inputmode="decimal" value="0,00"></label><label>Crédito aplicado (R$)<input id="credit140" inputmode="decimal" value="0,00"></label></div>
        <output id="balance140"></output><label>Observação (opcional)</label>
        <textarea id="pgmto-obs" rows="2" placeholder="Ex: Pagou junto com o mês anterior..."></textarea>
      </div>
    </div>
    <div class="pgmto-foot">
      ${b.p?'<button class="btn" onclick="closePgmtoModal();confirmarDesfazer(_pgmtoClienteId,_pgmtoMesKey)">Estornar mês</button>':''}
      <button class="btn" onclick="closePgmtoModal()">Cancelar</button>
      <button class="btn btn-primary" onclick="savePagamento()"><i class="ti ti-check"></i> Confirmar pagamento</button>
    </div>`;
  document.getElementById('pgmto-bg').classList.add('open');
  const root=document.getElementById('pgmto-content');
  root.oninput=()=>{const out=root.querySelector('output');if(!out)return;const remaining=b.left-['pgmto-valor','discount140','credit140'].reduce((s,id)=>s+ledger.parse(document.getElementById(id).value),0);out.textContent=isNaN(remaining)?'Use o formato 100,00':remaining<0?'Confira o valor acima do saldo':'Saldo após lançamento · '+ledger.money(remaining);};
  root.oninput();
  setTimeout(()=>document.getElementById('pgmto-valor')?.focus(),80);
}

async function savePagamento(){
  const valorTxt=document.getElementById('pgmto-valor').value.trim();
  const b=ledger.read(_pgmtoClienteId,_pgmtoMesKey),v=ledger.parse(valorTxt),d=ledger.parse(document.getElementById('discount140').value),credit=ledger.parse(document.getElementById('credit140').value);
  if(JSON.stringify(b)!==opened140)return toast('Saldo atualizado. Reabra o pagamento.','err');
  if(!Number.isSafeInteger(v+d+credit)||d+credit>b.left||(!v&&!d&&!credit&&b.p))return toast('Confira os valores e o saldo em aberto.','err');
  if(v+d+credit>b.left&&!confirm('Valor acima do saldo. Registrar excedente de '+ledger.money(v+d+credit-b.left)+' nesta competência, sem transferir para outro mês?'))return;
  const valor=v/100,gen=session122;
  const data=document.getElementById('pgmto-data').value;
  const forma=document.getElementById('pgmto-forma').value;
  const obs=document.getElementById('pgmto-obs').value.trim();
  /* V107: 0,00 é aceito (pagamento sem valor); só bloqueia campo vazio, texto inválido ou negativo */
  if(!valorTxt || isNaN(valor) || valor<0){ toast('Informe o valor recebido (use 0,00 se não houve valor).','err'); return; }
  if(!data){ toast('Informe a data do pagamento.','err'); return; }
  const btn=document.querySelector('#pgmto-content .btn-primary');
  setSyncStatus('saving');
  if(btn){btn.disabled=true;btn.innerHTML='<i class="ti ti-loader-2" style="animation:spin .7s linear infinite"></i> Salvando...';}
  try{
    const {data:{user}}=await authUser();
    if(gen!==session122||(_appUserId&&user.id!==_appUserId))throw Error('Sessão alterada');
    const doc={valor_pago:(b.paid+v)/100,data_pagamento:new Date(data+'T12:00:00').toISOString(),forma_pagamento:forma,
      observacao:JSON.stringify({dg:140,items:[...b.items,{v,d,c:credit,date:data,forma,obs}]})};
    const table=sb.from('pagamentos');
    let q=b.p?table.update(doc).eq('id',b.p.id).eq('user_id',user.id).eq('valor_pago',b.p.valorPago):table.insert({...doc,user_id:user.id,cliente_id:_pgmtoClienteId,mes_referencia:_pgmtoMesKey});
    if(b.p)q=q.eq('data_pagamento',b.p.dataPagamento);
    if(b.p?.observacao&&b.p.observacao.length<800)q=q.eq('observacao',b.p.observacao);
    const {data:row,error}=await q.select().single();
    if(gen!==session122)return;
    if(error||!row)throw Error(error?.message||'Atualize os pagamentos antes de tentar de novo.');
    pagamentos=pagamentos.filter(x=>x.id!==row.id);
    pagamentos.unshift({
      id:row.id, clienteId:row.cliente_id, mesReferencia:row.mes_referencia,
      valorPago:row.valor_pago, dataPagamento:row.data_pagamento,
      formaPagamento:row.forma_pagamento, observacao:row.observacao||''
    });
    // Mostrar estado de sucesso com opção de gerar recibo
    const c=clientes.find(x=>x.id===_pgmtoClienteId);
    Pro.log('Recebimento · '+c.empresa+' · '+fmtBRL(valor)+' · '+_pgmtoMesKey);
    const pgData=new Date(data+'T12:00:00').toLocaleDateString('pt-BR');
    document.getElementById('pgmto-content').innerHTML=`
      <div class="pgmto-success">
        <i class="ti ti-circle-check pgmto-success-icon"></i>
        <div class="pgmto-success-ttl">${b.left>v+d+credit?'Parcial registrado':'Mensalidade quitada'} · Saldo ${ledger.money(Math.max(0,b.left-v-d-credit))}</div>
        <div class="pgmto-success-sub">
          <strong>${esc(c?.empresa||'')}</strong><br>
          ${cbMesLabel(_pgmtoMesKey)} · ${fmtBRL(valor)} · ${fmtForma(forma)}<br>
          ${pgData}
        </div>
        <div class="pgmto-success-btns">
          <button class="btn btn-primary" onclick="closePgmtoModal();openReciboModal('${row.cliente_id}','${row.id}')">
            <i class="ti ti-receipt"></i> Recibo acumulado
          </button>
          <button class="btn" onclick="closePgmtoModal()">Fechar</button>
        </div>
      </div>`;
    renderCobranca();saveCache(); setSyncStatus('ok');
  }catch(e){
    setSyncStatus('error');
    toast('Erro ao salvar: '+e.message,'err');
    if(btn){btn.disabled=false;btn.innerHTML='<i class="ti ti-check"></i> Confirmar pagamento';}
  }
}

function confirmarDesfazer(clienteId, mesKey){
  const c=clientes.find(x=>String(x.id)===String(clienteId));
  const pg=getPagamento(clienteId,mesKey);
  if(!pg) return;
  const empresa=c?c.empresa:'cliente';
  openPcConfirm(
    'Remover pagamento?',
    `Deseja remover TODOS os lançamentos de ${cbMesLabel(mesKey)} de ${empresa}?`,
    ()=>desfazerPagamento(pg.id,clienteId,mesKey)
  );
}

async function desfazerPagamento(pgId, clienteId, mesKey){
  try{
    setSyncStatus('saving');
    const current=getPagamento(clienteId,mesKey),g=session122;
    if(!current||current.id!==pgId)throw Error('Atualize os pagamentos.');
    const {error}=await sb.from('pagamentos').delete().eq('id',pgId).eq('valor_pago',current.valorPago).eq('data_pagamento',current.dataPagamento).select().single();
    if(g!==session122)return;
    if(error) throw error;
    Pro.log('Estorno · '+mesKey+' · '+fmtBRL(current.valorPago),{payment:current});
    pagamentos=pagamentos.filter(p=>p.id!==pgId);
    toast('Pagamento removido.','inf');
    renderCobranca();saveCache(); setSyncStatus('ok');
  }catch(e){ setSyncStatus('error'); toast('Erro: '+e.message,'err'); }
}

window.cbExpandedSections=window.cbExpandedSections||{};
window.cbCompactSearch=window.cbCompactSearch||'';
window.cbCompactSort=window.cbCompactSort||'vencimento';
function setCbCompactSearch(v){
  const cursor=document.activeElement && document.activeElement.selectionStart;
  window.cbCompactSearch=v||'';
  renderCobranca();
  const input=document.querySelector('#sec-cobranca .cb-compact-search input');
  if(input){input.focus(); if(Number.isInteger(cursor)) input.setSelectionRange(cursor,cursor);}
}
function setCbCompactSort(v){ window.cbCompactSort=v||'vencimento'; renderCobranca(); }
function toggleCbSection(key){
  window.cbExpandedSections[key]=!window.cbExpandedSections[key];
  renderCobranca();
}

function renderCobranca(){
  const t=now();
  if(!cbYear){cbYear=t.getFullYear();cbMonth=t.getMonth()+1;}
  const mesKey=cbMesStr(cbYear,cbMonth);
  const isCurrentMonth=cbYear===t.getFullYear()&&cbMonth===t.getMonth()+1;
  const isPastMonth=cbYear<t.getFullYear()||(cbYear===t.getFullYear()&&cbMonth<t.getMonth()+1);
  const todayDay=t.getDate();

  document.getElementById('cb-nav-lbl').innerHTML=`${MESES[cbMonth-1]} <span style="color:var(--vl)">${cbYear}</span>`;

  const extrasFn=(cid)=>(typeof window.dsTotalExtrasDoMes==='function')?window.dsTotalExtrasDoMes(cid,mesKey):0;
  const saldos=new Map();
  const cobrarTotal=c=>{if(!saldos.has(c.id))saldos.set(c.id,ledger.read(c,mesKey).left/100);return saldos.get(c.id)};
  const ativos=clientes.filter(c=>c.status==='ativo'&&(c.diaCobranca>0||extrasFn(c.id)>0));
  const pgsMes=pagamentos.filter(p=>p.mesReferencia===mesKey);

  if(!ativos.length&&!pgsMes.length){
    document.getElementById('cb-summary').innerHTML='';
    document.getElementById('cb-list').innerHTML=esHtml('calendar-off','Nenhuma cobrança por aqui','Preencha o valor mensal e o dia de cobrança nos clientes.','Ver clientes',"switchTab('clientes')");
    document.getElementById('badge-cb').style.display='none';
    return;
  }

  const groups={atrasado:[],hoje:[],avencer:[],pago:[],encerradoPago:[]};
  let totalMes=0;

  ativos.forEach(c=>{
    const pg=getPagamento(c.id,mesKey);
    const hasEx=extrasFn(c.id)>0;
    const criadoMes=(c.criadoEm&&/^\d{4}-\d{2}/.test(c.criadoEm))?c.criadoEm.slice(0,7):'';
    if(!hasEx&&isPastMonth&&criadoMes&&criadoMes>=APP_START_DATE.slice(0,7)&&mesKey<criadoMes) return;
    totalMes+=cobrarTotal(c);
    if(!pg&&!cobrarTotal(c))return;
    if(pg&&!cobrarTotal(c)){
      groups.pago.push({c,pg});
    } else if(c.diaCobranca<=0){
      groups.avencer.push(c);
    } else if(isPastMonth){
      groups.atrasado.push(c);
    } else if(isCurrentMonth){
      if(c.diaCobranca<todayDay) groups.atrasado.push(c);
      else if(c.diaCobranca===todayDay) groups.hoje.push(c);
      else groups.avencer.push(c);
    } else {
      groups.avencer.push(c);
    }
  });

  clientes.filter(c=>c.status!=='ativo'&&(c.diaCobranca>0||extrasFn(c.id)>0)).forEach(c=>{
    const pg=getPagamento(c.id,mesKey);
    if(pg){ groups.pago.push({c,pg}); totalMes+=cobrarTotal(c); }
  });

  const totalRecebido=pgsMes.reduce((s,p)=>s+Number(p.valorPago),0);
  const totalFalta=[...groups.atrasado,...groups.hoje,...groups.avencer].reduce((s,c)=>s+cobrarTotal(c),0);
  const despMes=(window.v62MonthExpense?window.v62MonthExpense(mesKey):0);
  const resultadoMes=totalRecebido-despMes;
  const pendentesAbertos=groups.atrasado.length+groups.hoje.length+groups.avencer.length;
  const pendentesUrgentes=groups.atrasado.length+groups.hoje.length;

  const badge=document.getElementById('badge-cb');
  if(badge){badge.textContent=pendentesUrgentes;badge.style.display=pendentesUrgentes>0?'inline-flex':'none';}

  document.getElementById('cb-summary').innerHTML=`
    <div class="cb-card is-balance">
      <div class="cb-card-icon"><i class="ti ti-hourglass-high"></i></div>
      <div class="cb-card-lbl">Falta receber</div>
      <div class="cb-card-val">${fmtBRL(totalFalta)}</div>
      <div class="cb-card-sub">${pendentesAbertos} cliente${pendentesAbertos!==1?'s':''} pendente${pendentesAbertos!==1?'s':''}</div>
    </div>
    <div class="cb-card is-income">
      <div class="cb-card-icon"><i class="ti ti-trending-up"></i></div>
      <div class="cb-card-lbl">Receitas do mês</div>
      <div class="cb-card-val">${fmtBRL(totalRecebido)}</div>
      <div class="cb-card-sub">${pgsMes.length?pgsMes.reduce((n,p)=>n+ledger.entries(p).length,0)===1?'1 lançamento':pgsMes.reduce((n,p)=>n+ledger.entries(p).length,0)+' lançamentos':'Nenhum pagamento registrado'}</div>
    </div>
    <div class="cb-card is-expense">
      <div class="cb-card-icon"><i class="ti ti-trending-down"></i></div>
      <div class="cb-card-lbl">Despesas do mês</div>
      <div class="cb-card-val">${fmtBRL(despMes)}</div>
      <div class="cb-card-sub">Gastos registrados no período</div>
    </div>
    <div class="cb-card is-result">
      <div class="cb-card-icon"><i class="ti ti-target-arrow"></i></div>
      <div class="cb-card-lbl">Resultado do mês</div>
      <div class="cb-card-val">${fmtBRL(resultadoMes)}</div>
      <div class="cb-card-sub">${resultadoMes===0?'No zero a zero':(resultadoMes>0?'Receitas menos despesas':'Despesas acima das receitas')}</div>
    </div>`;

  const rowMini=(c,status)=>{
    status=(status==='atrasado'||status==='hoje')?status:'avencer';
    const dayTxt=status==='hoje'?'Hoje':(c.diaCobranca>0?'Dia '+c.diaCobranca:'Avulso');
    const dayStyle=status==='atrasado'?' style="color:#F87171 !important"':status==='hoje'?' style="color:#34D399 !important"':'';
    const exVal=extrasFn(c.id);
    const exItems=(typeof window.dsExtrasDoMes==='function')?window.dsExtrasDoMes(c.id,mesKey):[];
    const exTip=exItems.length?`${exItems.length} avulso(s): +${fmtBRL(exVal)}`:'Adicionar serviço avulso / extra';
    const exPill=exItems.length?`<span class="cb-extra-pill" title="${esc(exTip)}">+${exItems.length}</span>`:'';
    return `<div class="cb-mini" title="${esc(c.empresa)}">
      <div class="cb-mini-name" title="${esc(c.empresa)}">${getPagamento(c.id,mesKey)?'<b style="color:#e9b53d">Parcial · </b>':''}${esc(c.empresa)}${exPill}</div>
      <div class="cb-mini-day"${dayStyle}>${dayTxt}</div>
      <div class="cb-mini-actions">
        <button type="button" class="btn btn-icon cb-mini-extra${exItems.length?' has-extras':''}" onclick="v109OpenExtrasModal('${c.id}','${mesKey}')" title="${esc(exTip)}" aria-label="Serviços avulsos de ${esc(c.empresa)}"><i class="ti ti-plus"></i></button>
        <button type="button" class="btn btn-icon cb-mini-whatsapp" onclick="v67Cobrar('${c.id}','${status}')" title="Cobrar no WhatsApp" aria-label="Cobrar ${esc(c.empresa)} no WhatsApp"><i class="ti ti-brand-whatsapp"></i></button>
        <button type="button" class="btn btn-icon cb-mini-recibo" onclick="openReciboModal('${c.id}','${getPagamento(c.id,mesKey)?.id||''}')" title="Emitir recibo" aria-label="Emitir recibo de ${esc(c.empresa)}"><i class="ti ti-receipt"></i></button>
        <button type="button" class="btn btn-pago cb-mini-pago" onclick="openPagoModal('${c.id}','${mesKey}')">Receber <i class="ti ti-check" aria-hidden="true"></i></button>
      </div>
      <span class="cb-mini-val">${fmtBRL(cobrarTotal(c))}</span>
    </div>`;
  };

  const rowPago=({c,pg})=>{
    // A data vem do banco em AAAA-MM-DD; evita trocar o dia por causa do fuso horário.
    const rawDate=String(pg.dataPagamento||'');
    const matchDate=rawDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
    const pgDate=matchDate?`${matchDate[3]}/${matchDate[2]}/${matchDate[1]}`:(rawDate?new Date(rawDate).toLocaleDateString('pt-BR'):'');
    const pgForma=fmtForma(pg.formaPagamento)||'Pagamento';
    const paymentInfo=[ledger.read(c,mesKey).items.length+' lanç.','Ver histórico',pgForma,pgDate?`em ${pgDate}`:''].filter(Boolean).join(' · ');
    const exItems=(typeof window.dsExtrasDoMes==='function')?window.dsExtrasDoMes(c.id,mesKey):[];
    const exVal=extrasFn(c.id);
    const exTip=exItems.length?`${exItems.length} avulso(s): +${fmtBRL(exVal)}`:'Serviços avulsos do mês';
    return `<div class="cb-row pago cb-paid-mini" title="${esc(c.empresa)}">
      <div class="cb-paid-name" title="${esc(c.empresa)}">${esc(c.empresa)}</div>
      <span class="cb-paid-badge"><i class="ti ti-circle-check" aria-hidden="true"></i> Pago</span>
      <span class="cb-paid-details" role="button" tabindex="0" onclick="openPagoModal('${c.id}','${mesKey}')" onkeydown="if(event.key==='Enter')this.click()" title="${esc(paymentInfo)}">${esc(paymentInfo)}</span>
      <div class="cb-paid-actions">
        <button type="button" class="btn btn-icon cb-mini-extra${exItems.length?' has-extras':''}" onclick="v109OpenExtrasModal('${c.id}','${mesKey}')" title="${esc(exTip)}" aria-label="Serviços avulsos de ${esc(c.empresa)}"><i class="ti ti-plus"></i></button>
        <button type="button" class="btn btn-icon btn-recibo" onclick="openReciboModal('${c.id}','${pg.id}')" title="Emitir recibo de ${esc(c.empresa)}" aria-label="Emitir recibo de ${esc(c.empresa)}"><i class="ti ti-receipt"></i></button>
        <button type="button" class="btn btn-icon btn-desfazer" onclick="confirmarDesfazer('${c.id}','${mesKey}')" title="Desfazer pagamento" aria-label="Desfazer pagamento de ${esc(c.empresa)}"><i class="ti ti-refresh"></i></button>
      </div>
      <span class="cb-paid-value">${fmtBRL(pg.valorPago)}</span>
    </div>`;
  };

  function sectionHtml(title, icon, items, renderer, key, limit=6, listCls='cb-section-list'){
    if(!items.length) return '';
    const expanded=!!window.cbExpandedSections[key];
    const visible=expanded?items:items.slice(0,limit);
    const rows=visible.map(renderer).join('');
    const remaining=items.length-limit;
    const btn=(remaining>0)
      ?`<div class="cb-more-wrap"><button type="button" class="btn cb-more-btn" onclick="toggleCbSection('${key}')" aria-expanded="${expanded}">${expanded?'Mostrar menos':`Ver mais (${remaining})`} <i class="ti ti-chevron-${expanded?'up':'down'}"></i></button></div>`
      :'';
    return `<div class="cb-section"><div class="cb-section-title ${key}"><i class="ti ${icon}"></i> ${title} — ${items.length} cliente${items.length!==1?'s':''}</div><div class="${listCls}">${rows}</div>${btn}</div>`;
  }

  function compactAvencerSection(items){
    if(!items.length) return '';
    const q=(window.cbCompactSearch||'').trim().toLowerCase();
    const sort=window.cbCompactSort||'vencimento';
    let list=items.filter(c=>{
      if(!q) return true;
      return (c.empresa||'').toLowerCase().includes(q) || (c.responsavel||'').toLowerCase().includes(q);
    }).slice();
    list.sort((a,b)=>{
      if(sort==='nome') return (a.empresa||'').localeCompare(b.empresa||'','pt-BR');
      if(sort==='valor') return cobrarTotal(b)-cobrarTotal(a);
      return (a.diaCobranca||0)-(b.diaCobranca||0) || (a.empresa||'').localeCompare(b.empresa||'','pt-BR');
    });
    const total=list.reduce((s,c)=>s+cobrarTotal(c),0);
    const expanded=!!window.cbExpandedSections['cb-sec-avencer'];
    const visible=expanded?list:list.slice(0,6);
    const rows=list.length ? visible.map(rowMini).join('') : `<div class="cb-compact-empty">Nenhum cliente encontrado para essa busca.</div>`;
    const remaining=list.length-6;
    const moreButton=remaining>0
      ?`<div class="cb-more-wrap"><button type="button" class="btn cb-more-btn" onclick="toggleCbSection('cb-sec-avencer')" aria-expanded="${expanded}">${expanded?'Mostrar menos':`Ver mais (${remaining})`} <i class="ti ti-chevron-${expanded?'up':'down'}"></i></button></div>`
      :'';
    return `<div class="cb-compact-panel">
      <div class="cb-compact-head">
        <div>
          <div class="cb-compact-title"><i class="ti ti-calendar-time"></i> A vencer este mês</div>
          <div class="cb-compact-sub">${items.length} cliente${items.length!==1?'s':''} · Visão compacta</div>
        </div>
        <div class="cb-compact-chip">${fmtBRL(total)} a receber</div>
      </div>
      <div class="cb-compact-tools">
        <label class="cb-compact-search"><i class="ti ti-search"></i><input type="text" placeholder="Buscar cliente..." value="${esc(window.cbCompactSearch||'')}" oninput="setCbCompactSearch(this.value)"></label>
        <label class="cb-compact-sort"><select onchange="setCbCompactSort(this.value)">
          <option value="vencimento" ${sort==='vencimento'?'selected':''}>Vencimento</option>
          <option value="nome" ${sort==='nome'?'selected':''}>Nome</option>
          <option value="valor" ${sort==='valor'?'selected':''}>Valor</option>
        </select><i class="ti ti-chevron-down"></i></label>
      </div>
      <div class="cb-compact-grid">${rows}</div>
      ${moreButton}
    </div>`;
  }

  let html='';
  html+=sectionHtml('Atrasados','ti-alert-circle',groups.atrasado,c=>rowMini(c,'atrasado'),'cb-sec-atrasado',6,'cb-compact-grid');
  html+=sectionHtml('Vence Hoje','ti-calendar-check',groups.hoje,c=>rowMini(c,'hoje'),'cb-sec-hoje',6,'cb-compact-grid');
  html+=compactAvencerSection(groups.avencer);
  html+=sectionHtml('Recebidos','ti-circle-check',groups.pago,item=>rowPago(item),'cb-sec-pago',6);
  if(!html)
    html=esHtml('receipt-off','Nada para exibir neste mês','Troque o mês para ver outros períodos.','','','sm');

  document.getElementById('cb-list').innerHTML=html;

}
