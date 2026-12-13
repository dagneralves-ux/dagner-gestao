function render(){ if(_appUserId) queueCache122();
  renderHoje();S150.dashboard();
  if(document.getElementById('sec-calendario').classList.contains('active'))renderCalMensal();
  if(document.getElementById('sec-clientes').classList.contains('active'))renderClientes();
  popularSelectClientes(); renderTarefasHoje();
  if(document.getElementById('sec-producao')?.classList.contains('active')) renderPorCliente();
  if(document.getElementById('sec-cobranca')?.classList.contains('active')) renderCobranca();
}

/* ════════════════════════════════════
   TABS / MODAL
════════════════════════════════════ */
function switchTab(tab){
  if(tab==='social') Social200.mount();
  document.querySelectorAll('nav.tabs .tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===tab));
  document.querySelectorAll('.section').forEach(s=>s.classList.toggle('active',s.id===`sec-${tab}`));
  if(tab==='cobranca') renderCobranca();
  if(tab==='producao') renderPorCliente();
  if(tab==='hoje'){popularSelectClientes();S150.dashboard();}
  if(tab==='tarefas'){
    prepararDatasTarefas();
    popularClientesTarefas();
    loadTarefasPendentes();
  }
  if(tab==='demandas') v61RenderDemandas();
  if(tab==='calendario'){renderCalMensal();renderSazonaisNoCalendario();}
  if(tab==='clientes')renderClientes();
}
function openModal(id=null){
  editId=id; pendingLogoFile=null; pendingLogoUrl='';
  apReset(id!==null?(clientes.find(x=>x.id===id)||null):null);
  document.querySelectorAll('.day-tog').forEach(b=>b.classList.remove('on'));
  document.getElementById('logo-preview').innerHTML='<i class="ti ti-photo" style="font-size:20px;color:#3D4F6B"></i>';
  document.getElementById('logo-remove-btn').style.display='none';
  if(id!==null){
    const c=clientes.find(x=>x.id===id); if(!c) return;
    document.getElementById('modal-title').textContent='Editar cliente';
    document.getElementById('f-empresa').value=c.empresa;
    document.getElementById('f-resp').value=c.responsavel;
    document.getElementById('f-tel').value=c.telefone||'';
    document.getElementById('f-mid').value=c.qtdMidias||'';
    document.getElementById('f-obs').value=c.observacoes||'';
    document.getElementById('f-status').value=c.status||'ativo';
    document.getElementById('f-valor').value=c.valorMensal||'';
    document.getElementById('f-cobranca').value=c.diaCobranca||'';
    document.getElementById('f-insta').value=c.instagram||'';
    document.querySelectorAll('.day-tog').forEach(b=>{if(c.dias.includes(parseInt(b.dataset.d))) b.classList.add('on');});
    if(c.logoUrl){
      pendingLogoUrl=c.logoUrl;
      setLogoPreview(c.logoUrl);
    }
  } else {
    document.getElementById('modal-title').textContent='Novo cliente';
    ['f-empresa','f-resp','f-tel','f-mid','f-obs','f-valor','f-insta','f-cobranca'].forEach(i=>document.getElementById(i).value='');
    document.getElementById('f-status').value='ativo';
  }
  document.getElementById('modal-bg').classList.add('open');
  setTimeout(()=>document.getElementById('f-empresa').focus(),80);
}
function closeModal(){ document.getElementById('modal-bg').classList.remove('open'); editId=null; pendingLogoFile=null; pendingCapaFile=null; pendingLogoDarkFile=null; }

let isSavingCliente=false;
async function saveCliente(){
  if(isSavingCliente) return; // evita disparo duplo (Enter + clique, ou duas vezes em sequência)
  const empresa=document.getElementById('f-empresa').value.trim();
  const responsavel=document.getElementById('f-resp').value.trim();
  const telefone=document.getElementById('f-tel').value.trim();
  const qtdMidias=parseInt(document.getElementById('f-mid').value)||0;
  const observacoes=document.getElementById('f-obs').value.trim();
  const status=document.getElementById('f-status').value;
  const valorMensal=parseFloat(document.getElementById('f-valor').value)||0;
  const diaCobranca=parseInt(document.getElementById('f-cobranca').value)||0;
  let instagram=document.getElementById('f-insta').value.trim();
  if(instagram && !/^https?:\/\//i.test(instagram)) instagram='https://instagram.com/'+instagram.replace(/^@/,'');
  const dias=[]; document.querySelectorAll('.day-tog.on').forEach(b=>dias.push(parseInt(b.dataset.d))); dias.sort((a,b)=>a-b);
  if(!empresa){document.getElementById('f-empresa').focus();toast('Informe o nome da empresa.','err');return;}
  if(!responsavel){document.getElementById('f-resp').focus();toast('Informe o responsável.','err');return;}
  isSavingCliente=true; setSyncStatus('saving');
  const btn=document.querySelector('#modal-box .btn-primary');
  if(btn){btn.disabled=true;btn.innerHTML='<i class="ti ti-loader-2"></i> Salvando...';}
  try{
    const p={empresa,responsavel,telefone,qtdMidias,observacoes,status,valorMensal,instagram,diaCobranca,logoUrl:pendingLogoUrl,dias,cor:apCor,icone:apIcone,capaUrl:'',logoDarkUrl:''};
    const xf={};
    if(editId!==null){
      const rateId=editId, previousRate=clientes.find(c=>c.id===rateId)?.valorMensal;
      await dbUpdate(editId,p,pendingLogoFile,xf);
      window.ds120?.rate(rateId,empresa,previousRate,p.valorMensal);
      const i=clientes.findIndex(c=>c.id===editId);
      if(i!==-1) clientes[i]={...clientes[i],...p,logoUrl:pendingLogoFile?clientes[i].logoUrl:pendingLogoUrl};
      // Re-fetch to get updated logoUrl from storage
      await fetchClientes();
      toast('Cliente atualizado!','ok');
    } else {
      const novo=await dbInsert(p,pendingLogoFile,xf);
      clientes.push(novo);
      clientes.sort((a,b)=>a.empresa.localeCompare(b.empresa,'pt-BR'));
      toast('Cliente cadastrado!','ok');
    }
    closeModal(); render(); Social200.refresh(); setSyncStatus('ok');
  }catch(e){setSyncStatus('error');toast('Erro ao salvar: '+e.message,'err');}
  finally{isSavingCliente=false; if(btn){btn.disabled=false;btn.innerHTML='<i class="ti ti-check"></i> Salvar';}}
}

/* ── SYNC STATUS ── */
function setSyncStatus(status){saving122=status;paint122();

}

/* ── DELETE ── */
function confirmDelete(id){
  delId=id; const c=clientes.find(x=>x.id===id);
  if(!c) return;
  const temPagamentos=pagamentos.some(p=>p.clienteId===id);
  document.getElementById('confirm-name').textContent=c.empresa;
  const warn=document.getElementById('confirm-warning');
  const encBtn=document.getElementById('confirm-enc-btn');
  const delBtn=document.getElementById('confirm-del-btn');
  const ttl=document.getElementById('confirm-ttl');
  if(temPagamentos){
    warn.style.display='block';
    encBtn.style.display='inline-flex';
    delBtn.textContent=''; delBtn.innerHTML='<i class="ti ti-trash"></i> Excluir mesmo assim';
    ttl.textContent='Atenção — cliente com histórico';
  } else {
    warn.style.display='none';
    encBtn.style.display='none';
    delBtn.innerHTML='<i class="ti ti-trash"></i> Excluir';
    ttl.textContent='Excluir cliente?';
  }
  document.getElementById('confirm-bg').classList.add('open');
}
function closeConfirm(){ document.getElementById('confirm-bg').classList.remove('open'); delId=null; }
async function doEncerrar(){
  if(!delId) return;
  try{
    setSyncStatus('saving');
    await dbUpdate(delId,{...clientes.find(c=>c.id===delId), status:'encerrado'},null);
    const i=clientes.findIndex(c=>c.id===delId);
    if(i!==-1) clientes[i].status='encerrado';
    closeConfirm(); render(); toast('Cliente encerrado. Histórico preservado.','ok');
    setSyncStatus('ok');
  }catch(e){setSyncStatus('error');toast('Erro: '+e.message,'err');}
}
async function doDelete(){
  if(!delId) return;
  try{
    setSyncStatus('saving');
    const removing=delId;await dbDelete(removing); clientes=clientes.filter(c=>c.id!==removing);
    closeConfirm(); render(); toast('Cliente removido.','ok');
    setSyncStatus('ok');
  }catch(e){setSyncStatus('error');toast('Erro: '+e.message,'err');}
}

