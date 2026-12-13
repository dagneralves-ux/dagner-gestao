/* Utilitários e componentes comuns às telas da Gestão. */
window.DS130=(()=>{
 const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const meter=(n,total,tone='')=>'<span class="meter130 '+tone+'" role="progressbar" aria-label="Progresso" aria-valuenow="'+Math.round(total?n*100/total:0)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+Math.min(100,total?n*100/total:0)+'%"></i></span>';
 const key=name=>'dagner130_'+(_appUserId||'local')+'_'+name;
 function get(name,fallback){try{return JSON.parse(local140.getItem(key(name)))??fallback;}catch{return fallback;}}
 function save(name,value){try{local140.setItem(key(name),JSON.stringify(value));return true;}catch{toast('Sem espaço para salvar a preferência.','err');return false;}}
 function trend(mk){
   const panel=document.getElementById('trend130');
   if(!panel||!window.ds120||!cbYear)return;
   if(window.ds120PaymentError||window.ds120ExpenseError){panel.textContent='Confira a sincronização antes de comparar os valores.';return;}
   const rows=ds120.trend(),max=Math.max(1,...rows.flatMap(r=>[r.income,r.cost]));
   const format=v=>fmtBRL(v/100),label=k=>MESES[+k.slice(5)-1].slice(0,3)+'/'+k.slice(2,4);
   panel.innerHTML='<div class="trend-copy"><span class="eyebrow130">Últimos 6 meses</span><h3>Receitas e despesas</h3><div id="trend-detail" aria-live="polite"></div><button type="button">Abrir relatório <i class="ti ti-arrow-up-right"></i></button></div><div id="trend-bars">'+rows.map((r,i)=>'<button type="button" data-i="'+i+'" aria-label="'+label(r.k)+' · Receitas '+format(r.income)+' · Despesas '+format(r.cost)+'"><span><i style="height:'+Math.max(0,r.income*100/max)+'%"></i><i style="height:'+Math.max(0,r.cost*100/max)+'%"></i></span>'+label(r.k)+'</button>').join('')+'</div>';
   const buttons=panel.querySelectorAll('[data-i]');
   function select(i){
     const r=rows[i];buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
     panel.querySelector('#trend-detail').innerHTML='<span>Receitas <b>'+format(r.income)+'</b></span><span>Despesas <b>'+format(r.cost)+'</b></span>';
     panel.querySelector('.trend-copy button').onclick=()=>{cbYear=+r.k.slice(0,4);cbMonth=+r.k.slice(5);renderCobranca();v62Seg('reports');window.dsGoToBlock?.('r120');};
   }
   buttons.forEach((b,i)=>{b.onfocus=b.onclick=()=>select(i);});select(5);
 }
 return {normalize,meter,get,save,trend};
})();
