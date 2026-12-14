(()=>{
'use strict';
let loading;
const load=src=>new Promise((ok,fail)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>fail(Error('Biblioteca de PDF indisponível. Reconecte e tente novamente.'));document.head.append(s)});
window.pdf210Ready=()=>loading??=(async()=>{if(!window.jspdf?.jsPDF)await load('libs/jspdf.umd.min.js');if(!window.jspdf.jsPDF.API.autoTable)await load('libs/jspdf.plugin.autotable.min.js')})().catch(e=>{loading=null;throw e});
if(location.hash.includes('aprovar='))return;
const key=()=>'diagnostico210_'+(_appUserId||'local');
const logs=()=>{try{return JSON.parse(localStorage.getItem(key())||'[]')}catch{return []}};
function log(name,line){
 try{const module=document.querySelector('.section.active')?.id||'início';localStorage.setItem(key(),JSON.stringify([{at:Date.now(),name:String(name).replace(/[^a-zA-Z0-9._-]/g,'').slice(0,60),module,line},...logs()].slice(0,30)))}catch{}
}
window.addEventListener('error',e=>log(e.filename?.split('?')[0].split('/').pop()||'script',+e.lineno||0));
window.addEventListener('unhandledrejection',e=>log(e.reason?.name||'Falha assíncrona',0));
const target=document.getElementById('sync122'),block=document.createElement('details');
block.innerHTML='<summary>V211 · Diagnóstico e atualização</summary><p></p><button type="button">Verificar atualização</button><div role="status"></div>';
target.append(block);
block.ontoggle=()=>{if(block.open)block.querySelector('p').innerText=logs().map(e=>new Date(e.at).toLocaleString('pt-BR')+' · '+e.module+' · '+e.name+' '+e.line).join('\n')||'Nenhum erro local registrado nesta conta.'};
block.querySelector('button').onclick=async()=>{
 const txt=block.lastChild;txt.textContent='Conferindo…';
 try{const reg=await navigator.serviceWorker.getRegistration();if(reg)await reg.update();
 const r=await fetch('index.html?conferir='+Date.now(),{cache:'no-store'});
 if(!r.ok||!navigator.onLine)throw Error();
 const v=(await r.text()).match(/<title>[^<]*V(\d+)/i)?.[1];if(!v)throw Error();
 txt.textContent=+v>211?'V'+v+' disponível. Salve o trabalho e reabra o sistema.':'Versão encontrada no site · V'+v
 }catch{txt.textContent='Não foi possível verificar. Confira a conexão.'}
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||document.documentElement.hasAttribute('data-still')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const icon=b.querySelector('i.ti');if(!icon)return;
 const frames=icon.matches('.ti-refresh,.ti-reload')?[{rotate:'0deg'},{rotate:'360deg'}]:icon.matches('.ti-download,.ti-arrow-down')?[{translate:'0 0'},{translate:'0 4px'},{translate:'0 0'}]:icon.matches('.ti-plus,.ti-x')?[{rotate:'-70deg'},{rotate:'0deg'}]:[{scale:.74},{scale:1.12},{scale:1}];
 icon.animate(frames,{duration:350,easing:'ease-out'})
},true);
})();
