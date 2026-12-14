/* ── BRAND LOGO ── */
const BRAND_LOGO_KEY='ds_brand_logo_url';
function loadBrandLogo(){
  try{
    // V113: aplica a nova marca DAGNER GESTÃO uma única vez nos aparelhos já usados.
    if(!local140.getItem('ds_brand_logo_dagner_v113')){
      local140.removeItem(BRAND_LOGO_KEY);
      local140.setItem('ds_brand_logo_dagner_v113','1');
    }
  }catch(e){}
  let url=null;
  try{ url=local140.getItem(BRAND_LOGO_KEY); }catch(e){}
  applyBrandLogo(url||'icons/logo.png?v=113');
}
function applyBrandLogo(url){
  const img=document.getElementById('brand-logo-img');
  const txt=document.getElementById('logo-mark-text');
  if(!img||!txt) return;
  img.src=url; img.style.display='block'; txt.style.display='none';
}
async function handleBrandLogoUpload(e){
  const file=e.target.files[0]; if(!file) return;
  if(!/^image\//i.test(file.type||'')){ toast('Selecione uma imagem válida.','err'); e.target.value=''; return; }
  if(file.size > 15*1024*1024){ toast('A imagem deve ter no máximo 15 MB.','err'); e.target.value=''; return; }
  if(!sb){ toast('Conecte ao Supabase primeiro.','err'); e.target.value=''; return; }
  toast('Enviando logo...','inf');
  try{
    const optimized=(typeof window.dsCompressImage==='function')
      ? await window.dsCompressImage(file,{maxDim:512,quality:0.90})
      : file;
    const rawName=optimized.name||file.name||'logo.webp';
    const ext=(rawName.split('.').pop()||'webp').toLowerCase().replace(/[^a-z0-9]/g,'')||'webp';
    // Nome sempre único — evita upsert/UPDATE (que pode trombar com RLS em arquivos antigos)
    const path=`studio-logo-${Date.now()}.${ext}`;
    const {error}=await sb.storage.from('brand').upload(path,optimized,{contentType:optimized.type||file.type});
    if(error) throw error;
    const {data}=sb.storage.from('brand').getPublicUrl(path);
    const url=data.publicUrl;
    local140.setItem(BRAND_LOGO_KEY,url);
    applyBrandLogo(url);
    toast('Logo atualizada! ','ok');
  }catch(err){ toast('Erro no upload: '+err.message,'err'); }
  e.target.value='';
}

/* ── FILTRO CLIENTES ── */
function setCF(val,btn){
  clientesFiltro=val;
  document.querySelectorAll('.cfilter-btn').forEach(b=>b.classList.toggle('active',b===btn));
  renderClientes();
}

/* ── PC CONFIRM MODAL ── */
function openPcConfirm(ttl,txt,cb){
  pcConfirmCallback=cb;
  const box=document.getElementById('pc-confirm-bg');
  if(!box) return;
  document.getElementById('pc-confirm-ttl').textContent=ttl;
  document.getElementById('pc-confirm-txt').textContent=txt;
  const ico=document.querySelector('.pc-confirm-ico');
  if(ico) ico.className=`pc-confirm-ico ti ${ttl.includes('Desmarcar')?'ti-refresh':'ti-checks'}`;
  const okBtn=document.getElementById('pc-confirm-ok');
  if(okBtn){ okBtn.onclick=()=>{ closePcConfirm(); if(cb) cb(); }; }
  box.classList.add('open');
}
function closePcConfirm(){
  const box=document.getElementById('pc-confirm-bg');
  if(box) box.classList.remove('open');
  pcConfirmCallback=null;
}

/* ── CONFETTI ── */
function launchConfetti(){
  const colors=['#E8EBF0','#E8EBF0','#10B981','#F59E0B','#E8EBF0','#818CF8','#34D399','#67E8F9'];
  for(let i=0;i<70;i++){
    const el=document.createElement('div');
    el.className='confetti-c';
    const size=5+Math.random()*9;
    el.style.cssText=`left:${Math.random()*100}vw;width:${size}px;height:${size}px;background:${colors[Math.floor(Math.random()*colors.length)]};animation-duration:${1.4+Math.random()*2}s;animation-delay:${Math.random()*.6}s;opacity:${.7+Math.random()*.3};transform:rotate(${Math.random()*360}deg);border-radius:${Math.random()>.5?'50%':'2px'}`;
    document.body.appendChild(el);
    el.addEventListener('animationend',()=>el.remove(),{once:true});
  }
}

/* ── TOAST ── */
function toast(msg,type='inf'){
  const wrap=document.getElementById('toast-wrap');
  const icons={ok:'ti-circle-check',err:'ti-alert-circle',inf:'ti-info-circle'};
  const cls={ok:'tok',err:'terr',inf:'tinf'};
  const div=document.createElement('div'); div.className=`toast ${cls[type]||'tinf'}`;
  div.innerHTML=`<i class="ti ${icons[type]}"></i><span>${esc(msg)}</span>`;
  wrap.appendChild(div);if(type==='ok')window.DS202?.badge(div);
  setTimeout(()=>{div.style.transition='opacity .3s';div.style.opacity='0';setTimeout(()=>div.remove(),320);},3500);
}

/* ── EVENTS ── */
document.getElementById('modal-bg').addEventListener('click',e=>{if(e.target===e.currentTarget)closeModal();});
document.getElementById('confirm-bg').addEventListener('click',e=>{if(e.target===e.currentTarget)closeConfirm();});
document.getElementById('daymod-bg').addEventListener('click',e=>{if(e.target===e.currentTarget)closeDayModal();});
document.getElementById('pc-confirm-bg')?.addEventListener('click',e=>{if(e.target===e.currentTarget)closePcConfirm();});
document.getElementById('modal-box').addEventListener('keydown',e=>{
  if(e.key==='Escape')closeModal();
  if(e.key==='Enter'&&!e.shiftKey&&e.target.tagName!=='TEXTAREA'&&e.target.tagName!=='SELECT'){e.preventDefault();saveCliente();}
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeModal();closeConfirm();closeDayModal();closePcConfirm();}
});
document.getElementById('auth-email').addEventListener('keydown',e=>{if(e.key==='Enter')handleAuth();});
document.getElementById('auth-password').addEventListener('keydown',e=>{if(e.key==='Enter')handleAuth();});

