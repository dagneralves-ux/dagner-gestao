/* DS Gestão V110 — Core Studio Engine */
/* ════════════════════════════════════════════
   DAGNER DESIGN v11 · Supabase + Auth + Dashboard
   Logo · Status · Contrato · Receita · Histórico
════════════════════════════════════════════ */

const DIAS  = ['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
const DIAS_A= ['SEG','TER','QUA','QUI','SEX','SÁB','DOM'];
const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

/* ── RESET / DATA DE INÍCIO ──
   Tudo que for de entregas/artes/concluídos ANTES desta data fica
   oculto em toda a aplicação (Hoje, Calendário, Dashboard, Produção),
   como se o histórico tivesse começado a partir daqui.
   Os dados antigos continuam guardados no Supabase (nada é apagado),
   só não aparecem mais — para mudar o ponto de corte, troque a data abaixo. */
const APP_START_DATE = '2026-07-01';
function isBlockedDs(ds){ return !!ds && ds < APP_START_DATE; }
function isBlockedDate(d){ return isBlockedDs(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`); }

const CORES=[{c:'#E8EBF0',bg:'rgba(154,160,171,0.14)',bo:'rgba(154,160,171,0.3)',t:'#E8EBF0'}];
const cor = i => {
  const cl=(typeof clientes!=='undefined')?clientes[i]:null;
  if(cl&&cl.cor&&/^#[0-9a-fA-F]{6}$/.test(cl.cor)){
    const h=cl.cor, r=parseInt(h.slice(1,3),16), g=parseInt(h.slice(3,5),16), b=parseInt(h.slice(5,7),16);
    return {c:h,bg:`rgba(${r},${g},${b},0.14)`,bo:`rgba(${r},${g},${b},0.3)`,t:h};
  }
  return CORES[0];
};
/* extras da ficha do cliente (v59): vão para o Supabase quando as colunas existem; senão ficam neste aparelho */
const V59_EXTRA_KEY='ds_cli_extra_v59';
function v59ExtraAll(){ try{return JSON.parse(local140.getItem(V59_EXTRA_KEY)||'{}');}catch(e){return {};} }
function v59ExtraSave(id,x){ try{const all=v59ExtraAll(); all[id]=x; local140.setItem(V59_EXTRA_KEY,JSON.stringify(all));}catch(e){} }
function v59Missing(err){ return !!err && /column|schema cache|PGRST204|42703/i.test(String(err.message||'')+' '+String(err.code||'')); }
let v59Warned=false;
function v59Warn(){ if(v59Warned) return; v59Warned=true; try{toast('Cor e ícone do cliente ficaram salvos só neste aparelho (falta rodar o SQL v59 no Supabase).','err');}catch(e){} }
function v59X(r){
  if(r && ('cor' in r || 'icone' in r || 'capa_url' in r || 'logo_escuro_url' in r))
    return {cor:r.cor||'',icone:r.icone||'',capaUrl:r.capa_url||'',logoDarkUrl:r.logo_escuro_url||''};
  const e=v59ExtraAll()[r.id]||{};
  return {cor:e.cor||'',icone:e.icone||'',capaUrl:e.capaUrl||'',logoDarkUrl:e.logoDarkUrl||''};
}
/* V104: usuário vindo da sessão local (sem ida à rede a cada ação) */
async function authUser(){
  try{ const {data}=await sb.auth.getSession(); if(data&&data.session&&data.session.user) return {data:{user:data.session.user}}; }catch(e){}
  return sb.auth.getUser();
}
const esc = s => String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const fmtBRL = v => 'R$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});

/* ─── STATE ─── */
let sb = null;
let clientes  = [];
let entregas  = []; // {id, cliente_id, data_entrega}
let pagamentos= []; // {id, clienteId, mesReferencia, valorPago, dataPagamento, formaPagamento, observacao}
let done      = new Set();
let tarefasHoje    = []; // tarefas do dia atual
let tarefasUseDb   = true; // fallback localStorage se tabela 'tarefas' não existir
let tarefasDia     = []; // tarefas do dia aberto no modal do calendário
let tarefasMesCache= {}; // {year, month, data:{ds:[...]}} — indicadores no calendário
let tarefasPendAll = []; // todas as tarefas pendentes (aba Tarefas)
let editId    = null;
let delId     = null;
let calYear, calMonth;
let dayModalDate = null;
let pendingLogoFile = null; // file object while editing
let pendingLogoUrl  = '';   // current logo url while editing
const now = () => new Date();
/* ─── UI STATE ─── */
let clientesFiltro = 'ativo';
let clientesOrdem  = 'nome';
let clientesBusca  = '';
let pcViewMode     = 'semana';
let pcMonthYear, pcMonthMonth;
let pcConfirmCallback = null;
let _lastHojePct  = -1;

/* ════════════════════════════════════
   SETUP / LOADING / INIT  (unchanged)
════════════════════════════════════ */
function saveSetup(){
  const url=document.getElementById('setup-url').value.trim();
  const key=document.getElementById('setup-key').value.trim();
  const err=document.getElementById('setup-err');
  err.style.display='none';
  if(!url.startsWith('https://')||!url.includes('.supabase.co')){
    err.textContent='URL inválida. Ex: https://xxxx.supabase.co';err.style.display='block';return;
  }
  if(!(key.startsWith('sb_publishable_')||key.startsWith('eyJ'))){
    err.textContent='Chave inválida. Use a "Publishable key" (sb_publishable_...).';err.style.display='block';return;
  }
  local140.setItem('ds_sb_url',url); local140.setItem('ds_sb_key',key);
  document.getElementById('setup-screen').style.display='none';
  initApp();
}
function showSetupError(msg){
  local140.removeItem('ds_sb_url'); local140.removeItem('ds_sb_key');
  hideLoading();
  document.getElementById('setup-screen').style.display='flex';
  const e=document.getElementById('setup-err'); e.textContent=''+msg; e.style.display='block';
}
function forceSetup(){
  hideLoading(); local140.removeItem('ds_sb_url'); local140.removeItem('ds_sb_key');
  document.getElementById('auth-screen').style.display='none';
  document.getElementById('setup-screen').style.display='flex';
  document.getElementById('setup-err').style.display='none';
}
let _lt=null;
function showLoading(msg='Carregando...'){
  document.getElementById('loading-msg').textContent=msg;
  document.getElementById('loading-cancel').style.display='none';
  document.getElementById('loading-overlay').style.display='flex';
  clearTimeout(_lt);
  _lt=setTimeout(()=>{ document.getElementById('loading-cancel').style.display='inline-block'; document.getElementById('loading-msg').textContent=msg+' — demorando mais que o esperado'; },6000);
}
function hideLoading(){
  clearTimeout(_lt);
  document.getElementById('loading-overlay').style.display='none';
  document.getElementById('loading-cancel').style.display='none';
}
function showOfflineRetry(){
  showLoading('Sem conexão com o servidor — suas chaves foram mantidas. Tentando de novo...');
  setTimeout(()=>{ if(!_appUserId) initApp(); },8000);
}
async function initApp(){
  const url=local140.getItem('ds_sb_url'); const key=local140.getItem('ds_sb_key');
  if(!url||!key){ hideLoading(); document.getElementById('setup-screen').style.display='flex'; return; }
  try{ sb=window.supabase.createClient(url,key); }
  catch(e){ showSetupError('Chaves inválidas: '+e.message); return; }
  showLoading('Verificando sessão...');
  let timedOut=false;
  const timeout=setTimeout(()=>{ timedOut=true; showOfflineRetry(); },9000);
  try{
    const {data,error}=await sb.auth.getSession();
    if(timedOut) return; clearTimeout(timeout);
    if(error) throw error;
    if(data?.session) await enterApp(data.session.user);
    else { hideLoading(); document.getElementById('auth-screen').style.display='flex'; }
  }catch(e){ if(timedOut) return; clearTimeout(timeout); if(/fetch|network|failed|timeout|offline/i.test(String(e&&e.message))){ showOfflineRetry(); return; } showSetupError('Erro: '+(e.message||'verifique suas chaves.')); return; }
  sb.auth.onAuthStateChange(async(event,session)=>{
    if(event==='SIGNED_IN'&&session){ if(_appUserId===session.user.id) return; await enterApp(session.user); }
    else if(event==='SIGNED_OUT'){
      reset122(); _appUserId=null; clientes=[]; done=new Set(); entregas=[]; pagamentos=[];
      document.getElementById('user-pill').style.display='none';
      document.getElementById('auth-screen').style.display='flex';
    }
  });
}
let authMode='login';
function showAuthTab(m){
  authMode=m;
  document.getElementById('tab-login').classList.toggle('active',m==='login');
  document.getElementById('tab-signup').classList.toggle('active',m==='signup');
  document.getElementById('signup-extra').style.display=m==='signup'?'block':'none';
  document.getElementById('auth-btn').textContent=m==='login'?'Entrar':'Criar conta';
  document.getElementById('auth-err').style.display='none';
  document.getElementById('auth-ok').style.display='none';
}
async function handleAuth(){
  const email=document.getElementById('auth-email').value.trim();
  const pass=document.getElementById('auth-password').value;
  const errEl=document.getElementById('auth-err'); const okEl=document.getElementById('auth-ok');
  errEl.style.display='none'; okEl.style.display='none';
  if(!email||!pass){errEl.textContent='Preencha e-mail e senha.';errEl.style.display='block';return;}
  const btn=document.getElementById('auth-btn'); btn.disabled=true; btn.textContent='Aguarde...';
  try{
    if(authMode==='signup'){
      const p2=document.getElementById('auth-pass2').value;
      if(pass!==p2) throw new Error('As senhas não coincidem.');
      if(pass.length<6) throw new Error('Senha deve ter ao menos 6 caracteres.');
      const {error}=await sb.auth.signUp({email,password:pass}); if(error) throw error;
      okEl.textContent='Conta criada! Verifique seu e-mail.'; okEl.style.display='block';
    } else {
      const {error}=await sb.auth.signInWithPassword({email,password:pass}); if(error) throw error;
    }
  }catch(e){
    const msgs={'Invalid login credentials':'E-mail ou senha incorretos.','Email not confirmed':'Confirme seu e-mail.','User already registered':'E-mail já cadastrado.'};
    errEl.textContent=msgs[e.message]||e.message; errEl.style.display='block';
  }finally{ btn.disabled=false; btn.textContent=authMode==='login'?'Entrar':'Criar conta'; }
}
async function handleLogout(){ await sb.auth.signOut(); document.getElementById('user-pill').style.display='none'; toast('Sessão encerrada.','inf'); }
