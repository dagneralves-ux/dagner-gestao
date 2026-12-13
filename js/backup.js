/* ── BACKUP / RESTORE ── */
const BACKUP_TS_KEY='ds_last_backup_at_v1';

function backupRelativeLabel(date){
  const diff=Math.max(0,Date.now()-date.getTime());
  const mins=Math.floor(diff/60000);
  if(mins<1) return 'agora';
  if(mins<60) return `há ${mins} min`;
  const hrs=Math.floor(diff/3600000);
  if(hrs<24) return `há ${hrs}h`;
  const days=Math.floor(diff/86400000);
  if(days===1) return 'ontem';
  return `há ${days} dias`;
}

function updateBackupStatus(){
  const el=document.getElementById('backup-status');
  if(!el) return;
  const txt=el.querySelector('.backup-status-text');
  const raw=local140.getItem(BACKUP_TS_KEY);
  el.classList.remove('backup-never','backup-fresh','backup-warn','backup-stale');
  if(!raw){
    el.classList.add('backup-never');
    if(txt) txt.textContent='Exportação: nunca';
    el.setAttribute('data-tip','Nenhuma exportação registrada neste navegador');
    return;
  }
  const d=new Date(raw);
  if(Number.isNaN(d.getTime())){
    local140.removeItem(BACKUP_TS_KEY);
    updateBackupStatus();
    return;
  }
  const ageDays=(Date.now()-d.getTime())/86400000;
  el.classList.add(ageDays<3?'backup-fresh':ageDays<7?'backup-warn':'backup-stale');
  if(txt) txt.textContent=`Exportação: ${backupRelativeLabel(d)}`;
  const exact=`${d.toLocaleDateString('pt-BR')} às ${d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`;
  el.setAttribute('data-tip',`Último backup: ${exact}`);
}

function markBackupDone(){
  local140.setItem(BACKUP_TS_KEY,new Date().toISOString());
  updateBackupStatus();
}

async function collectBackup130(){
    const uid=_appUserId, generation=session122,issues=[];
    if(!uid||!sb)throw Error('Entre na conta para criar uma cópia.');
    const clientRows=await readClientes();
    async function readBackupTable(name){
      try{return {data:await fetchAllSupabase(()=>sb.from(name).select('*').eq('user_id',uid).order('id',{ascending:true}))};}
      catch(error){issues.push(name);return {error};}
    }
    // ── 1. Entregas completas (paginado sem corte de 1.000 linhas) ──
    let entregasBackup=[];
    try{
      const rows=await fetchAllSupabase(()=>sb.from('entregas').select('*').order('data_entrega',{ascending:true}).order('id',{ascending:true}));
      entregasBackup=(rows||[]).map(r=>({id:r.id,clienteId:r.cliente_id,dataEntrega:r.data_entrega}));
    }catch(e){ issues.push('entregas'); console.warn('Backup entregas warning:',e.message); entregasBackup=entregas.map(x=>({...x})); }

    // ── 2. Pagamentos completos (paginado) ──
    let pagamentosBackup=pagamentos.map(p=>({...p}));
    try{
      const rows=await fetchAllSupabase(()=>sb.from('pagamentos').select('*').order('data_pagamento',{ascending:false}).order('id',{ascending:false}));
      if(rows) pagamentosBackup=rows.map(r=>({
        id:r.id,clienteId:r.cliente_id,mesReferencia:r.mes_referencia,
        valorPago:r.valor_pago||0,dataPagamento:r.data_pagamento,
        formaPagamento:r.forma_pagamento||'pix',observacao:r.observacao||''
      }));
    }catch(e){issues.push('pagamentos');}

    // ── 3. Tarefas (banco + fallback local) ──
    let tarefasBackup=[];
    try{
      if(tarefasUseDb&&sb&&uid){
        const rows=await fetchAllSupabase(()=>sb.from('tarefas').select('*').eq('user_id',uid).order('data_tarefa',{ascending:true}).order('id',{ascending:true}));
        for(const [date,items] of Object.entries(tarefasLocalGetAll()))for(const t of items)if(!rows.some(r=>r.id===t.syncId))tarefasBackup.push({...t,dataTarefa:date});
        tarefasBackup=tarefasBackup.concat((rows||[]).map(r=>({id:r.id,dataTarefa:r.data_tarefa,texto:r.texto,clienteId:r.cliente_id||null,concluida:!!r.concluida})));
      } else {
        for(const [ds,arr] of Object.entries(tarefasLocalGetAll()||{})){
          for(const t of (arr||[])) tarefasBackup.push({id:t.id,dataTarefa:ds,texto:t.texto,clienteId:t.clienteId||null,concluida:!!t.concluida});
        }
      }
    }catch(e){ issues.push('tarefas'); console.warn('Backup tarefas warning:',e.message); }

    // ── 4. Demandas e Briefings (v61) ──
    let demandasBackup=[], briefingsBackup={};
    try{
      if(sb&&uid){
        const rd=await readBackupTable('demandas');
        if(!rd.error&&rd.data) demandasBackup=rd.data.map(r=>({id:r.id,titulo:r.titulo||'',clienteId:r.cliente_id||'',status:r.status||'briefing',entrega:r.data_entrega||'',formato:r.formato||'',legenda:r.legenda||''}));
        else demandasBackup=JSON.parse(local140.getItem('ds_demandas_v61')||'[]')||[];
        const rb=await readBackupTable('briefings');
        if(!rb.error&&rb.data) rb.data.forEach(x=>{ briefingsBackup[String(x.cliente_id)]=x.dados||{}; });
        else briefingsBackup=JSON.parse(local140.getItem('ds_briefings_v61')||'{}')||{};
      }
    }catch(e){issues.push('demandas e briefings');}

    // ── 5. Despesas (v62 + fim de recorrência V110) ──
    let despesasBackup=[];
    const despEndsMap=(typeof window.dsDespEndsAll==='function')?window.dsDespEndsAll():(JSON.parse(local140.getItem('ds_desp_end_v110_'+(uid||'local'))||'{}')||{});
    try{
      if(sb&&uid){
        const rx=await readBackupTable('despesas');
        if(!rx.error&&rx.data) despesasBackup=rx.data.map(r=>({id:r.id,descricao:r.descricao||'',valor:Number(r.valor)||0,data:String(r.data||'').slice(0,10),categoria:r.categoria||'Outros',recorrente:!!r.recorrente,fimRecorrencia:String(despEndsMap[String(r.id)]||'')}));
        else despesasBackup=(JSON.parse(local140.getItem('ds_despesas_v62')||'[]')||[]).map(r=>({...r,fimRecorrencia:String(despEndsMap[String(r.id)]||r.fimRecorrencia||'')}));
      }
    }catch(e){issues.push('despesas');}

    // ── 6. Datas sazonais personalizadas e preferências ──
    let datasSazonais=[], preferencias={};
    try{ datasSazonais=JSON.parse(local140.getItem('sz_custom_dates_v80')||'[]')||[]; }catch(e){issues.push('datas sazonais');}
    try{
      const pKey='ds_v100_priorities_'+(uid||'local');
      const exKey='ds_extras_fin_v109_'+(uid||'local');
      const tmKey='ds_time_logs_v109_'+(uid||'local');
      preferencias={
        ui160:{prefs:DS130.get('prefs',{}),read:DS130.get('read',[]),log:DS130.get('log',[])},schedule150:S150.data(),pro140:DS130.get("pro",{}),
        priorities:JSON.parse(local140.getItem(pKey)||'{}')||{},
        modelosLegenda:JSON.parse(local140.getItem('ds_modelos_leg')||'[]')||[],
        meuWhats:local140.getItem('ds_meu_whats')||'',
        relatUrl:local140.getItem('ds_relat_url')||'',
        pixConfig:JSON.parse(local140.getItem('ds_pix_cfg_v109')||'{}')||{},
        extrasFinanceiro:JSON.parse(local140.getItem(exKey)||'{}')||{},
        tempoClientes:JSON.parse(local140.getItem(tmKey)||'{}')||{},
        relatorios:JSON.parse(local140.getItem('ds_finance_v120_'+(uid||'local'))||'{}'),
        despesasFimRecorrencia:despEndsMap
      };
    }catch(e){issues.push('preferências');}

    const approvals=await readBackupTable('aprovacoes');
    const payload={
      aprovacoes:(approvals.data||[]).map(({token,user_id,...rest})=>rest),
      versao:'10.0',
      pendencias:issues,
      app:'DAGNER DESIGN',
      exportadoEm:new Date().toISOString(),
      clientes:clientRows,
      done:entregasBackup.map(e=>taskKey(e.dataEntrega,e.clienteId)),
      entregas:entregasBackup,
      pagamentos:pagamentosBackup,
      tarefas:tarefasBackup,
      demandas:demandasBackup,
      briefings:briefingsBackup,
      despesas:despesasBackup,
      datasSazonais,
      preferencias
    };

    if(generation!==session122||uid!==_appUserId)throw Error('A sessão mudou durante a cópia.');
    return payload;
}
async function backupData(){
  const btn=document.querySelector('.btn-bkp');
  if(btn)btn.disabled=true;
  try{
    const payload=await collectBackup130();
    const hoje=todayDs();
    const jsonBlob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
    const jsonUrl=URL.createObjectURL(jsonBlob);
    const jsonLink=document.createElement('a');
    jsonLink.href=jsonUrl;
    jsonLink.download=`ds-backup-dados-${hoje}.json`;
    document.body.appendChild(jsonLink); jsonLink.click();
    document.body.removeChild(jsonLink); URL.revokeObjectURL(jsonUrl);

    if(payload.pendencias.length){toast('Arquivo parcial. Confira '+payload.pendencias.join(', ')+'.','err');return;}
    const {entregas:entregasBackup,pagamentos:pagamentosBackup,tarefas:tarefasBackup}=payload;
    markBackupDone();
    toast(`Backup concluído! (${clientes.length} clientes · ${entregasBackup.length} entregas · ${pagamentosBackup.length} pagamentos · ${tarefasBackup.length} tarefas)`,'ok');
  }catch(e){toast('Erro no backup: '+e.message,'err');}
  finally{if(btn){btn.disabled=false;}}
}

function restoreData(){ document.getElementById('restore-input').click(); }

async function handleRestore(e){
  const file=e.target.files[0];if(!file) return;
  const reader=new FileReader();
  reader.onload=async(ev)=>{
    try{
      const data=JSON.parse(ev.target.result);
      if(!data.clientes||!Array.isArray(data.clientes)) throw new Error('Formato inválido');
      if(!confirm('Importar os dados de '+data.clientes.length+' clientes para a conta atual? Registros existentes podem ser atualizados.'))return;
      setSyncStatus('saving');
      showLoading('Importando clientes...');
      const {data:{user}}=await authUser();

      let statsClientes=0, statsEntregas=0, statsPagamentos=0, statsTarefas=0, statsDemandas=0, statsDespesas=0, statsDuplicatas=0, statsErros=0;

      // 1. Restaurar clientes (ignora empresas que já existem e preserva cores/ícones)
      const _existentes=new Set(clientes.map(x=>String(x.empresa||'').trim().toLowerCase()));
      for(const c of data.clientes){
        if(_existentes.has(String(c.empresa||'').trim().toLowerCase())){ statsDuplicatas++; continue; }
        try{
          await dbInsert({
            empresa:c.empresa, responsavel:c.responsavel, telefone:c.telefone||'',
            qtdMidias:c.qtdMidias||0, dias:c.dias||[], observacoes:c.observacoes||'',
            status:c.status||'ativo', valorMensal:c.valorMensal||0,
            instagram:c.instagram||'', diaCobranca:c.diaCobranca||0,
            logoUrl:c.logoUrl||'', cor:c.cor||'', icone:c.icone||'',
            capaUrl:c.capaUrl||'', logoDarkUrl:c.logoDarkUrl||''
          }, null);
          statsClientes++;
        }catch(err){
          const msg=err.message?.toLowerCase()||'';
          if(msg.includes('duplicate')||msg.includes('unique')||msg.includes('already')) statsDuplicatas++;
          else statsErros++;
        }
      }

      // Mapa de ID antigo -> ID atual no banco (para relacionar entregas, pagamentos, tarefas, demandas e briefings)
      const todosClientesDb=await fetchAllSupabase(()=>sb.from('clientes').select('id,empresa').eq('user_id',user.id).order('id',{ascending:true}));
      const mapaEmpresa={};
      (todosClientesDb||[]).forEach(nc=>{ mapaEmpresa[String(nc.empresa||'').trim().toLowerCase()]=nc.id; });
      const mapaId={},tMap={},dMap={};
      data.clientes.forEach(c=>{
        const nome=String(c.empresa||'').trim().toLowerCase();
        if(mapaEmpresa[nome]) mapaId[String(c.id)]=mapaEmpresa[nome];
      });

      // 2. Restaurar histórico de entregas (sem duplicar registros existentes)
      if(Array.isArray(data.entregas)&&data.entregas.length>0){
        showLoading(`Importando ${data.entregas.length} entregas...`);
        const entAtuais=await fetchAllSupabase(()=>sb.from('entregas').select('cliente_id,data_entrega').eq('user_id',user.id).order('id',{ascending:true}));
        const entExistentes=new Set((entAtuais||[]).map(x=>`${x.cliente_id}_${x.data_entrega}`));
        const lote=[];
        for(const ent of data.entregas){
          const novoClienteId=mapaId[String(ent.clienteId)];
          if(!novoClienteId||!ent.dataEntrega){ statsErros++; continue; }
          const k=`${novoClienteId}_${ent.dataEntrega}`;
          if(entExistentes.has(k)){ statsDuplicatas++; continue; }
          entExistentes.add(k);
          lote.push({user_id:user.id,cliente_id:novoClienteId,data_entrega:ent.dataEntrega});
        }
        for(let i=0;i<lote.length;i+=250){
          const chunk=lote.slice(i,i+250);
          const {error}=await sb.from('entregas').insert(chunk);
          if(!error){ statsEntregas+=chunk.length; }
          else {
            for(const row of chunk){
              const r=await sb.from('entregas').insert(row);
              if(!r.error) statsEntregas++;
              else if(/duplicate|unique/i.test(r.error.message||'')) statsDuplicatas++;
              else statsErros++;
            }
          }
        }
      }

      // O conjunto de entregas é recomposto após a leitura do banco.

      // 3. Restaurar pagamentos (v7.0+)
      if(Array.isArray(data.pagamentos)&&data.pagamentos.length>0){
        showLoading(`Importando ${data.pagamentos.length} pagamentos...`);
        const pgAtuais=await fetchAllSupabase(()=>sb.from('pagamentos').select('cliente_id,mes_referencia').eq('user_id',user.id).order('id',{ascending:true}));
        const pgExistentes=new Set((pgAtuais||[]).map(x=>`${x.cliente_id}_${x.mes_referencia}`));
        for(const pg of data.pagamentos){
          const novoClienteId=mapaId[String(pg.clienteId)];
          if(!novoClienteId){ statsErros++; continue; }
          const k=`${novoClienteId}_${pg.mesReferencia}`;
          if(pgExistentes.has(k)){ statsDuplicatas++; continue; }
          pgExistentes.add(k);
          try{
            const {error}=await sb.from('pagamentos').insert({
              user_id:user.id, cliente_id:novoClienteId,
              mes_referencia:pg.mesReferencia, valor_pago:pg.valorPago||0,
              data_pagamento:pg.dataPagamento||new Date().toISOString(),
              forma_pagamento:pg.formaPagamento||'pix', observacao:pg.observacao||''
            });
            if(error) throw error;
            statsPagamentos++;
          }catch(err){
            const msg=err.message?.toLowerCase()||'';
            if(msg.includes('duplicate')||msg.includes('unique')) statsDuplicatas++;
            else statsErros++;
          }
        }
      }

      // 4. Restaurar tarefas (v8.0+)
      if(Array.isArray(data.tarefas)&&data.tarefas.length>0){
        showLoading(`Importando ${data.tarefas.length} tarefas...`);
        if(tarefasUseDb&&sb){
          const tarAtuais=await fetchAllSupabase(()=>sb.from('tarefas').select('id,data_tarefa,texto,cliente_id').eq('user_id',user.id).order('id',{ascending:true})).catch(()=>null);
          if(tarAtuais){
            const tarSet=new Set(tarAtuais.map(x=>`${x.data_tarefa}|${x.texto}|${x.cliente_id||''}`));
            for(const t of data.tarefas){
              const cid=t.clienteId?(mapaId[String(t.clienteId)]||null):null;
              const k=`${t.dataTarefa}|${t.texto}|${cid||''}`;
              if(tarSet.has(k)){tMap[t.id]=tarAtuais.find(x=>x.data_tarefa===t.dataTarefa&&x.texto===t.texto&&(x.cliente_id||'')===(cid||''))?.id;statsDuplicatas++; continue; }
              tarSet.add(k);
              const {data:added,error}=await sb.from('tarefas').insert({user_id:user.id,data_tarefa:t.dataTarefa,texto:t.texto,cliente_id:cid,concluida:!!t.concluida}).select('id').single();if(added)tMap[t.id]=added.id;
              if(!error) statsTarefas++; else statsErros++;
            }
          }
        } else {
          const all=tarefasLocalGetAll();
          for(const t of data.tarefas){
            const cid=t.clienteId?(mapaId[String(t.clienteId)]||null):null;
            all[t.dataTarefa]=all[t.dataTarefa]||[];
            if(!all[t.dataTarefa].some(x=>x.texto===t.texto)){
              all[t.dataTarefa].push({id:t.id||('loc_'+Date.now()+Math.random()),texto:t.texto,clienteId:cid,concluida:!!t.concluida});
              statsTarefas++;
            }
          }
          tarefasLocalSetAll(all);
        }
      }

      // 5. Restaurar demandas e briefings (v8.0+)
      if(Array.isArray(data.demandas)&&data.demandas.length>0){
        showLoading(`Importando ${data.demandas.length} demandas...`);
        const rd=await sb.from('demandas').select('id,titulo,cliente_id,data_entrega').eq('user_id',user.id);
        if(!rd.error){
          const demSet=new Set((rd.data||[]).map(x=>`${x.titulo}|${x.cliente_id||''}|${x.data_entrega||''}`));
          for(const d of data.demandas){
            const cid=d.clienteId?(mapaId[String(d.clienteId)]||null):null;
            const k=`${d.titulo}|${cid||''}|${d.entrega||''}`;
            if(demSet.has(k)){dMap[d.id]=rd.data.find(x=>x.titulo===d.titulo&&(x.cliente_id||'')===(cid||'')&&(x.data_entrega||'')===(d.entrega||''))?.id;continue;}
            demSet.add(k);
            const ins=await sb.from('demandas').insert({user_id:user.id,titulo:d.titulo,cliente_id:cid,status:d.status||'briefing',data_entrega:d.entrega||null,formato:d.formato||'',legenda:d.legenda||''}).select('id').single();if(ins.data)dMap[d.id]=ins.data.id;
            if(!ins.error) statsDemandas++;else statsErros++;
          }
        } else {
          local140.setItem('ds_demandas_v61',JSON.stringify(data.demandas.map(d=>({...d,clienteId:d.clienteId?(mapaId[String(d.clienteId)]||d.clienteId):''}))));
          statsDemandas+=data.demandas.length;
        }
      }
      if(data.briefings&&typeof data.briefings==='object'){
        for(const [oldCid,dados] of Object.entries(data.briefings)){
          const cid=mapaId[String(oldCid)];
          if(!cid||!dados) continue;
          const up=await sb.from('briefings').upsert({cliente_id:cid,user_id:user.id,dados},{onConflict:'cliente_id'});
          if(up.error){
            const lb=JSON.parse(local140.getItem('ds_briefings_v61')||'{}')||{};
            lb[cid]=dados; local140.setItem('ds_briefings_v61',JSON.stringify(lb));
          }
        }
      }

      // 6. Restaurar despesas (v8.0+ e fimRecorrencia V110)
      if(Array.isArray(data.despesas)&&data.despesas.length>0){
        const endStorageKey='ds_desp_end_v110_'+user.id;
        const curEnds=JSON.parse(local140.getItem(endStorageKey)||'{}')||{};
        const bkpEnds=(data.preferencias&&data.preferencias.despesasFimRecorrencia)||{};
        const rx=await sb.from('despesas').select('id,descricao,data,valor').eq('user_id',user.id);
        if(!rx.error){
          const despMap={};
          (rx.data||[]).forEach(x=>{ despMap[`${x.descricao}|${String(x.data).slice(0,10)}|${Number(x.valor)}`]=x.id; });
          for(const d of data.despesas){
            const k=`${d.descricao}|${String(d.data).slice(0,10)}|${Number(d.valor)}`;
            const fimVal=d.fimRecorrencia||(bkpEnds&&typeof bkpEnds==='object'?bkpEnds[String(d.id)]:'')||'';
            if(despMap[k]){
              if(fimVal&&!curEnds[String(despMap[k])]) curEnds[String(despMap[k])]=fimVal;
              continue;
            }
            const ins=await sb.from('despesas').insert({user_id:user.id,descricao:d.descricao,valor:Number(d.valor)||0,data:d.data,categoria:d.categoria||'Outros',recorrente:!!d.recorrente}).select('id').single();
            if(!ins.error&&ins.data){
              despMap[k]=ins.data.id;
              if(fimVal) curEnds[String(ins.data.id)]=fimVal;
              statsDespesas++;
            }else statsErros++;
          }
          local140.setItem(endStorageKey,JSON.stringify(curEnds));
        } else {
          local140.setItem('ds_despesas_v62',JSON.stringify(data.despesas));
          data.despesas.forEach(d=>{ if(d.id&&d.fimRecorrencia) curEnds[String(d.id)]=d.fimRecorrencia; });
          local140.setItem(endStorageKey,JSON.stringify(curEnds));
          statsDespesas+=data.despesas.length;
        }
      }

      // 7. Restaurar datas sazonais e preferências
      if(Array.isArray(data.datasSazonais)&&data.datasSazonais.length>0){
        try{
          const curSz=JSON.parse(local140.getItem('sz_custom_dates_v80')||'[]')||[];
          const keys=new Set(curSz.map(x=>`${x.m}-${x.d}-${x.name}`));
          data.datasSazonais.forEach(x=>{ if(!keys.has(`${x.m}-${x.d}-${x.name}`)) curSz.push(x); });
          local140.setItem('sz_custom_dates_v80',JSON.stringify(curSz));
          szLoadCustom(); _szCache={key:null,val:null};
        }catch(e){}
      }
      if(data.preferencias&&typeof data.preferencias==='object'){
        try{
          const p=data.preferencias;
          if(p.ui160)for(const k of ['prefs','read','log'])if(p.ui160[k]&&DS130.get(k,null)==null)DS130.save(k,p.ui160[k]);if(p.schedule150)S150.restore(p.schedule150,mapaId);if(p.pro140)Pro.restore(p.pro140,mapaId,tMap,dMap);
          for(const a of data.aprovacoes||[]){
            const d=data.demandas?.find(x=>String(x.id)===String(a.demanda_id));
            if(d)Pro.archive(mapaId[d.clienteId]||d.clienteId,dMap[d.id]||d.id,a);
          }
          if(p.relatorios)window.ds120?.restore(p.relatorios,mapaId,user.id);
          if(p.meuWhats&&!local140.getItem('ds_meu_whats')) local140.setItem('ds_meu_whats',p.meuWhats);
          if(p.relatUrl&&!local140.getItem('ds_relat_url')) local140.setItem('ds_relat_url',p.relatUrl);
          if(Array.isArray(p.modelosLegenda)&&p.modelosLegenda.length) local140.setItem('ds_modelos_leg',JSON.stringify(p.modelosLegenda));
          if(p.priorities&&typeof p.priorities==='object'){
            const pk='ds_v100_priorities_'+user.id;
            const curP=JSON.parse(local140.getItem(pk)||'{}')||{};
            local140.setItem(pk,JSON.stringify({...p.priorities,...curP}));
          }
          if(p.pixConfig&&typeof p.pixConfig==='object'&&p.pixConfig.chave){
            const curPix=JSON.parse(local140.getItem('ds_pix_cfg_v109')||'{}')||{};
            if(!curPix.chave) local140.setItem('ds_pix_cfg_v109',JSON.stringify(p.pixConfig));
          }
          if(p.extrasFinanceiro&&typeof p.extrasFinanceiro==='object'){
            const ek='ds_extras_fin_v109_'+user.id;
            const curEx=JSON.parse(local140.getItem(ek)||'{}')||{};
            for(const [rawK,arr] of Object.entries(p.extrasFinanceiro)){
              if(!Array.isArray(arr)||!arr.length) continue;
              const idx=rawK.indexOf('_');
              if(idx<0) continue;
              const mkPart=rawK.slice(0,idx), oldCid=rawK.slice(idx+1);
              const newCid=mapaId[String(oldCid)]||oldCid;
              const nk=`${mkPart}_${newCid}`;
              if(!Array.isArray(curEx[nk])||!curEx[nk].length) curEx[nk]=arr;
            }
            local140.setItem(ek,JSON.stringify(curEx));
          }
          if(p.tempoClientes&&typeof p.tempoClientes==='object'){
            const tk='ds_time_logs_v109_'+user.id;
            const curTm=JSON.parse(local140.getItem(tk)||'{}')||{};
            for(const [rawK,sec] of Object.entries(p.tempoClientes)){
              const nSec=Number(sec)||0;
              if(nSec<=0) continue;
              const idx=rawK.indexOf('_');
              if(idx<0) continue;
              const mkPart=rawK.slice(0,idx), oldCid=rawK.slice(idx+1);
              const newCid=mapaId[String(oldCid)]||oldCid;
              const nk=`${mkPart}_${newCid}`;
              if(!(Number(curTm[nk])>0)) curTm[nk]=nSec;
            }
            local140.setItem(tk,JSON.stringify(curTm));
          }
        }catch(e){}
      }

      await Promise.all([fetchClientes(),fetchEntregas(),fetchPagamentos(),loadTarefasHoje(),loadTarefasPendentes()]);
      syncDoneFromEntregas();
      saveCache();
      render(); hideLoading(); setSyncStatus('ok');

      const partes=[`${statsClientes} cliente${statsClientes!==1?'s':''} restaurado${statsClientes!==1?'s':''}`];
      if(statsEntregas>0)   partes.push(`${statsEntregas} entrega${statsEntregas!==1?'s':''}`);
      if(statsPagamentos>0) partes.push(`${statsPagamentos} pagamento${statsPagamentos!==1?'s':''}`);
      if(statsTarefas>0)    partes.push(`${statsTarefas} tarefa${statsTarefas!==1?'s':''}`);
      if(statsDemandas>0)   partes.push(`${statsDemandas} demanda${statsDemandas!==1?'s':''}`);
      if(statsDespesas>0)   partes.push(`${statsDespesas} despesa${statsDespesas!==1?'s':''}`);
      if(statsDuplicatas>0) partes.push(`${statsDuplicatas} duplicata${statsDuplicatas!==1?'s':''} ignorada${statsDuplicatas!==1?'s':''}`);
      if(statsErros>0)      partes.push(`${statsErros} erro${statsErros!==1?'s':''}`);
      toast(partes.join(' · ')+'!', statsErros>0?'err':'ok');
    }catch(err){hideLoading();setSyncStatus('error');toast('Erro: '+err.message,'err');}
  };
  reader.readAsText(file); e.target.value='';
}

