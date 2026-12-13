/* — Modal de dia (Calendário — lembretes legado, mantidos para compatibilidade) — */




async function dbInsert(p,logoFile,x){
  x=x||{};
  const {data:{user}}=await authUser();
  let logoUrl=p.logoUrl||'';
  if(logoFile) logoUrl=await uploadLogo(logoFile,user.id);
  let capaUrl=p.capaUrl||'', logoDarkUrl=p.logoDarkUrl||'';
  if(x.capaFile) capaUrl=await uploadLogo(x.capaFile,user.id);
  if(x.logoDarkFile) logoDarkUrl=await uploadLogo(x.logoDarkFile,user.id);
  const base={
    user_id:user.id, empresa:p.empresa, responsavel:p.responsavel,
    telefone:p.telefone, qtd_midias:p.qtdMidias, dias:p.dias,
    observacoes:p.observacoes, logo_url:logoUrl,
    status:p.status, instagram:p.instagram||'',
    valor_mensal:p.valorMensal||0, dia_cobranca:p.diaCobranca||0
  };
  const ext={cor:p.cor||'',icone:p.icone||'',capa_url:capaUrl,logo_escuro_url:logoDarkUrl};
  let res=await sb.from('clientes').insert({...base,...ext}).select().single();
  let local=false;
  if(res.error && v59Missing(res.error)){ res=await sb.from('clientes').insert(base).select().single(); local=true; }
  if(res.error) throw res.error;
  if(local){ v59ExtraSave(res.data.id,{cor:p.cor||'',icone:p.icone||'',capaUrl,logoDarkUrl}); v59Warn(); }
  return rowToClient(res.data);
}
async function dbUpdate(id,p,logoFile,x){
  x=x||{};
  let logoUrl=p.logoUrl||'';
  const {data:{user}}=await authUser();
  if(logoFile) logoUrl=await uploadLogo(logoFile,user.id);
  let capaUrl=p.capaUrl||'', logoDarkUrl=p.logoDarkUrl||'';
  if(x.capaFile) capaUrl=await uploadLogo(x.capaFile,user.id);
  if(x.logoDarkFile) logoDarkUrl=await uploadLogo(x.logoDarkFile,user.id);
  const base={
    empresa:p.empresa, responsavel:p.responsavel, telefone:p.telefone,
    qtd_midias:p.qtdMidias, dias:p.dias, observacoes:p.observacoes,
    logo_url:logoUrl, status:p.status, instagram:p.instagram||'',
    valor_mensal:p.valorMensal||0, dia_cobranca:p.diaCobranca||0
  };
  const ext={cor:p.cor||'',icone:p.icone||'',capa_url:capaUrl,logo_escuro_url:logoDarkUrl};
  let res=await sb.from('clientes').update({...base,...ext}).eq('id',id);
  if(res.error && v59Missing(res.error)){
    res=await sb.from('clientes').update(base).eq('id',id);
    if(!res.error){ v59ExtraSave(id,{cor:p.cor||'',icone:p.icone||'',capaUrl,logoDarkUrl}); v59Warn(); }
  }
  if(res.error) throw res.error;
}
async function dbDelete(id){
  await Cloud160.protectClient();
  const {error}=await sb.from('clientes').delete().eq('id',id);
  if(error) throw error;
}
function rowToClient(r){
  return{id:r.id,empresa:r.empresa,responsavel:r.responsavel,
    telefone:r.telefone||'',qtdMidias:r.qtd_midias||0,dias:r.dias||[],
    observacoes:r.observacoes||'',logoUrl:r.logo_url||'',
    status:r.status||'ativo',instagram:r.instagram||'',
    valorMensal:r.valor_mensal||0,diaCobranca:r.dia_cobranca||0,criadoEm:r.criado_em||'', ...v59X(r)};
}

/* ── LOGO & IMAGE UPLOAD (com compressão WebP inteligente V109) ── */
async function uploadLogo(file,userId,opts){
  if(!file || !/^image\//i.test(file.type||'')) throw new Error('Selecione um arquivo de imagem válido.');
  if(file.size > 15*1024*1024) throw new Error('A imagem original excede 15 MB.');
  const optimized=(typeof window.dsCompressImage==='function')
    ? await window.dsCompressImage(file, opts||{maxDim:512,quality:0.88})
    : file;
  if(optimized.size > 5*1024*1024) throw new Error('A imagem excede o limite de 5 MB após otimização.');
  const rawName=optimized.name||file.name||'imagem.webp';
  const ext=(rawName.split('.').pop()||'webp').toLowerCase().replace(/[^a-z0-9]/g,'')||'webp';
  const rand=Math.random().toString(36).slice(2,8);
  const path=`${userId}/${Date.now()}-${rand}.${ext}`;
  const {error}=await sb.storage.from('logos').upload(path,optimized,{contentType:optimized.type||file.type});
  if(error) throw new Error('Erro ao fazer upload da imagem: '+error.message);
  const {data}=sb.storage.from('logos').getPublicUrl(path);
  return data.publicUrl;
}
function handleLogoUpload(e){
  const file=e.target.files[0]; if(!file) return;
  if(!/^image\//i.test(file.type||'')){ toast('Selecione uma imagem válida.','err'); e.target.value=''; return; }
  if(file.size > 15*1024*1024){ toast('A imagem deve ter no máximo 15 MB.','err'); e.target.value=''; return; }
  pendingLogoFile=file;
  const reader=new FileReader();
  reader.onload=ev=>setLogoPreview(ev.target.result);
  reader.readAsDataURL(file);
  e.target.value='';
}
function setLogoPreview(src){
  const prev=document.getElementById('logo-preview');
  prev.innerHTML=`<img loading="lazy" decoding="async" src="${esc(src)}" style="width:100%;height:100%;object-fit:cover;border-radius:9px">`;
  document.getElementById('logo-remove-btn').style.display='inline-flex';
}
function removeLogo(){
  pendingLogoFile=null; pendingLogoUrl='';
  document.getElementById('logo-preview').innerHTML='<i class="ti ti-photo" style="font-size:20px;color:#3D4F6B"></i>';
  document.getElementById('logo-remove-btn').style.display='none';
}

