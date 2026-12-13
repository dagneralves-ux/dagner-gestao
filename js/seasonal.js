/* ═══════════════════════════════════════════
   CALENDÁRIO DE DATAS SAZONAIS
═══════════════════════════════════════════ */

/* ── BANCO DE DATAS FIXAS (dia/mês) ── */
const SZ_DATES_DEFAULT = [
  {"m":1,"d":1,"name":"Ano Novo","emoji":"🎉","cat":"nacional"},
  {"m":1,"d":6,"name":"Dia de Reis","emoji":"🎉","cat":"internacional"},
  {"m":1,"d":25,"name":"Aniversário de São Paulo","emoji":"🎉","cat":"nacional"},
  {"m":1,"d":30,"name":"Dia da Saudade","emoji":"🎉","cat":"comercial"},
  {"m":2,"d":2,"name":"Dia de Iemanjá","emoji":"📅","cat":"nacional"},
  {"m":2,"d":13,"name":"Dia Mundial do Rádio","emoji":"📅","cat":"internacional"},
  {"m":2,"d":14,"name":"Dia dos Namorados (internacional)","emoji":"📅","cat":"internacional"},
  {"m":2,"d":21,"name":"Dia Internacional da Língua Materna","emoji":"📅","cat":"internacional"},
  {"m":3,"d":8,"name":"Dia Internacional da Mulher","emoji":"🌿","cat":"internacional"},
  {"m":3,"d":15,"name":"Dia do Consumidor","emoji":"🌿","cat":"comercial"},
  {"m":3,"d":20,"name":"Dia Mundial da Felicidade","emoji":"🌿","cat":"internacional"},
  {"m":3,"d":21,"name":"Dia Internacional pela Eliminação da Discriminação Racial","emoji":"🌿","cat":"internacional"},
  {"m":3,"d":21,"name":"Dia Mundial da Poesia","emoji":"🌿","cat":"internacional"},
  {"m":3,"d":22,"name":"Dia Mundial da Água","emoji":"🌿","cat":"internacional"},
  {"m":3,"d":27,"name":"Dia Mundial do Teatro","emoji":"🌿","cat":"internacional"},
  {"m":4,"d":7,"name":"Dia Mundial da Saúde","emoji":"📚","cat":"internacional"},
  {"m":4,"d":18,"name":"Dia Nacional do Livro Infantil","emoji":"📚","cat":"nacional"},
  {"m":4,"d":19,"name":"Dia dos Povos Indígenas (Brasil)","emoji":"📚","cat":"nacional"},
  {"m":4,"d":21,"name":"Tiradentes","emoji":"📚","cat":"nacional"},
  {"m":4,"d":22,"name":"Descobrimento do Brasil","emoji":"📚","cat":"nacional"},
  {"m":4,"d":23,"name":"Dia Mundial do Livro","emoji":"📚","cat":"internacional"},
  {"m":4,"d":29,"name":"Dia Internacional da Dança","emoji":"📚","cat":"internacional"},
  {"m":5,"d":1,"name":"Dia do Trabalho","emoji":"🌷","cat":"nacional"},
  {"m":5,"d":3,"name":"Dia Mundial da Liberdade de Imprensa","emoji":"🌷","cat":"internacional"},
  {"m":5,"d":12,"name":"Dia do Enfermeiro","emoji":"🌷","cat":"comercial"},
  {"m":5,"d":13,"name":"Dia da Abolição da Escravidão","emoji":"🌷","cat":"nacional"},
  {"m":5,"d":15,"name":"Dia Internacional das Famílias","emoji":"🌷","cat":"internacional"},
  {"m":5,"d":18,"name":"Dia Nacional de Combate ao Abuso e Exploração de Crianças e Adolescentes","emoji":"🌷","cat":"nacional"},
  {"m":5,"d":25,"name":"Dia do Orgulho Nerd","emoji":"🌷","cat":"comercial"},
  {"m":5,"d":31,"name":"Dia Mundial Sem Tabaco","emoji":"🌷","cat":"internacional"},
  {"m":6,"d":5,"name":"Dia Mundial do Meio Ambiente","emoji":"🌎","cat":"internacional"},
  {"m":6,"d":8,"name":"Dia Mundial dos Oceanos","emoji":"🌎","cat":"internacional"},
  {"m":6,"d":12,"name":"Dia dos Namorados","emoji":"🌎","cat":"comercial"},
  {"m":6,"d":13,"name":"Dia de Santo Antônio","emoji":"🌎","cat":"nacional"},
  {"m":6,"d":19,"name":"Dia do Cinema Brasileiro","emoji":"🌎","cat":"nacional"},
  {"m":6,"d":21,"name":"Dia Mundial da Música","emoji":"🌎","cat":"internacional"},
  {"m":6,"d":24,"name":"São João (Festas Juninas)","emoji":"🌎","cat":"nacional"},
  {"m":7,"d":4,"name":"Independência dos Estados Unidos","emoji":"🎉","cat":"internacional"},
  {"m":7,"d":11,"name":"Dia Mundial da População","emoji":"🎉","cat":"internacional"},
  {"m":7,"d":13,"name":"Dia do Rock","emoji":"🎉","cat":"comercial"},
  {"m":7,"d":20,"name":"Dia do Amigo","emoji":"🎉","cat":"comercial"},
  {"m":7,"d":26,"name":"Dia dos Avós","emoji":"🎉","cat":"comercial"},
  {"m":7,"d":30,"name":"Dia Internacional da Amizade (ONU)","emoji":"🎉","cat":"internacional"},
  {"m":8,"d":9,"name":"Dia Internacional dos Povos Indígenas (ONU)","emoji":"📅","cat":"internacional"},
  {"m":8,"d":12,"name":"Dia Internacional da Juventude","emoji":"📅","cat":"internacional"},
  {"m":8,"d":19,"name":"Dia Mundial da Fotografia","emoji":"📅","cat":"internacional"},
  {"m":8,"d":25,"name":"Dia do Soldado","emoji":"📅","cat":"nacional"},
  {"m":9,"d":5,"name":"Dia da Amazônia","emoji":"🌎","cat":"nacional"},
  {"m":9,"d":7,"name":"Independência do Brasil","emoji":"🌎","cat":"nacional"},
  {"m":9,"d":8,"name":"Dia Internacional da Alfabetização","emoji":"🌎","cat":"internacional"},
  {"m":9,"d":15,"name":"Dia do Cliente","emoji":"🌎","cat":"comercial"},
  {"m":9,"d":21,"name":"Dia da Árvore / Início da Primavera","emoji":"🌎","cat":"nacional"},
  {"m":9,"d":22,"name":"Dia Mundial sem Carro","emoji":"🌎","cat":"internacional"},
  {"m":9,"d":27,"name":"Dia Mundial do Turismo","emoji":"🌎","cat":"internacional"},
  {"m":10,"d":1,"name":"Outubro Rosa (mês de conscientização)","emoji":"🎃","cat":"nacional"},
  {"m":10,"d":4,"name":"Dia Mundial dos Animais","emoji":"🎃","cat":"internacional"},
  {"m":10,"d":10,"name":"Dia Mundial da Saúde Mental","emoji":"🎃","cat":"internacional"},
  {"m":10,"d":12,"name":"Nossa Sra. Aparecida / Dia das Crianças","emoji":"🎃","cat":"nacional"},
  {"m":10,"d":15,"name":"Dia do Professor","emoji":"🎃","cat":"comercial"},
  {"m":10,"d":16,"name":"Dia Mundial da Alimentação","emoji":"🎃","cat":"internacional"},
  {"m":10,"d":24,"name":"Dia das Nações Unidas","emoji":"🎃","cat":"internacional"},
  {"m":10,"d":31,"name":"Halloween","emoji":"🎃","cat":"internacional"},
  {"m":11,"d":1,"name":"Novembro Azul (mês de conscientização)","emoji":"📅","cat":"nacional"},
  {"m":11,"d":2,"name":"Dia de Finados","emoji":"📅","cat":"nacional"},
  {"m":11,"d":11,"name":"Dia dos Solteiros (Singles Day)","emoji":"📅","cat":"comercial"},
  {"m":11,"d":15,"name":"Proclamação da República","emoji":"📅","cat":"nacional"},
  {"m":11,"d":19,"name":"Dia da Bandeira","emoji":"📅","cat":"nacional"},
  {"m":11,"d":20,"name":"Dia da Consciência Negra","emoji":"📅","cat":"nacional"},
  {"m":11,"d":25,"name":"Dia Internacional pela Eliminação da Violência contra a Mulher","emoji":"📅","cat":"internacional"},
  {"m":12,"d":1,"name":"Dia Mundial de Luta contra a Aids","emoji":"🎄","cat":"internacional"},
  {"m":12,"d":3,"name":"Dia Internacional da Pessoa com Deficiência","emoji":"🎄","cat":"internacional"},
  {"m":12,"d":10,"name":"Dia Internacional dos Direitos Humanos","emoji":"🎄","cat":"internacional"},
  {"m":12,"d":24,"name":"Véspera de Natal","emoji":"🎄","cat":"comercial"},
  {"m":12,"d":25,"name":"Natal","emoji":"🎄","cat":"nacional"},
  {"m":12,"d":31,"name":"Véspera de Ano Novo (Réveillon)","emoji":"🎄","cat":"comercial"},
];

const SZ_DATES_BASE = SZ_DATES_DEFAULT.filter(d => d.name && d.m && d.d);

/* ════════════════════════════════════════
   DATAS MÓVEIS — comerciais calculadas por ano
   (feriados móveis removidos)
════════════════════════════════════════ */
/* Retorna o N-ésimo weekday (0=Dom…6=Sáb) de um mês/ano */
function nthWeekdayOfMonth(year, month, weekday, n){
  const d=new Date(year, month-1, 1);
  let count=0;
  while(d.getMonth()===month-1){
    if(d.getDay()===weekday){ count++; if(count===n) return new Date(d); }
    d.setDate(d.getDate()+1);
  }
  return null;
}
/* Calcula as datas móveis comerciais para um determinado ano */
function szGetMobileDates(year){
  // Algoritmo gregoriano de computus para o domingo de Páscoa.
  function easterSunday(y){
    const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4;
    const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3);
    const h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4;
    const l=(32+2*e+2*i-h-k+7)%7,m=Math.floor((a+11*h+22*l)/451);
    const month=Math.floor((h+l-7*m+114)/31);
    const day=((h+l-7*m+114)%31)+1;
    return new Date(y,month-1,day,12);
  }
  const plus=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
  const asDate=(d,name,cat,emoji)=>({m:d.getMonth()+1,d:d.getDate(),name,cat,emoji,_mobile:true});
  const easter=easterSunday(year);
  const carnaval=plus(easter,-47);
  const sextaSanta=plus(easter,-2);
  const corpus=plus(easter,60);
  const mothers=nthWeekdayOfMonth(year,5,0,2);
  const fathers=nthWeekdayOfMonth(year,8,0,2);
  const thanks=nthWeekdayOfMonth(year,11,4,4);
  const black=plus(thanks,1);
  const cyber=plus(black,3);
  return [
    asDate(carnaval,'Carnaval','nacional','🎭'),
    asDate(sextaSanta,'Sexta-feira Santa','nacional','✝️'),
    asDate(easter,'Páscoa','internacional','🐰'),
    asDate(mothers,'Dia das Mães','nacional','🌷'),
    asDate(corpus,'Corpus Christi','nacional','📅'),
    asDate(fathers,'Dia dos Pais','nacional','👨‍👧'),
    asDate(thanks,'Ação de Graças (EUA)','internacional','🦃'),
    asDate(black,'Black Friday','comercial','🛍️'),
    asDate(cyber,'Cyber Monday','comercial','💻')
  ];
}

/* ── STATE ── */
const SZ_CUSTOM_STORAGE_KEY='sz_custom_dates_v80';
let szYear, szMonth;
let szCustomDates = []; // datas adicionadas ao calendário

function szLoadCustom(){
  try{ szCustomDates = JSON.parse(local140.getItem(SZ_CUSTOM_STORAGE_KEY)||'[]'); }
  catch(e){ szCustomDates=[]; }
}
function szSaveCustom(){ local140.setItem(SZ_CUSTOM_STORAGE_KEY, JSON.stringify(szCustomDates)); }

let _szCache={key:null,val:null};
function szAllDates(year){
  const y = year || szYear || new Date().getFullYear();
  const key = y+'|'+szCustomDates.length+'|'+szCustomDates.map(d=>d._id||d.name||'').join(',');
  if(_szCache.key===key) return _szCache.val;
  const val=[...szCustomDates.filter(e=>!e._calendarYear || e._calendarYear===y)]
    .sort((a,b)=> a.m!==b.m ? a.m-b.m : a.d-b.d);
  _szCache={key,val}; return val;
}
function szCatalogDates(year){
  const y = year || szYear || new Date().getFullYear();
  return [...SZ_DATES_BASE, ...szGetMobileDates(y)]
    .sort((a,b)=> a.m!==b.m ? a.m-b.m : a.d-b.d);
}
function szEventKey(evt){ return `${evt.m}-${evt.d}-${evt.name}`; }
function szIsInCalendar(evt){ return szCustomDates.some(d=>szEventKey(d)===szEventKey(evt) && (!evt._mobile || d._calendarYear===calYear)); }
function szAddLibraryDateByIndex(index){
  const items=szCatalogDates(calYear).filter(e=>e.m===calMonth+1);
  const evt=items[index];
  if(!evt) return;
  szAddLibraryDate(evt.m,evt.d,evt.name);
}
function szAddLibraryDate(m,d,name){
  const yr = calYear || new Date().getFullYear();
  const evt = szCatalogDates(yr).find(e=>e.m===m && e.d===d && e.name===name);
  if(!evt || szIsInCalendar(evt)) return;
  szCustomDates.push({...evt,_calendarYear:evt._mobile?yr:null,_id:'lib_'+Date.now()+'_'+Math.random().toString(36).slice(2,7)});
  szSaveCustom(); _szCache={key:null,val:null};
  renderCalMensal(); renderSazonaisNoCalendario(); if(typeof szRenderTodayHoje==='function') szRenderTodayHoje();
}
function szAddMonthToCalendar(){
  const monthDates = szCatalogDates(calYear).filter(e=>e.m===calMonth+1);
  if(!monthDates.length) return;
  let changed=false;
  monthDates.forEach(evt=>{
    if(!szIsInCalendar(evt)){
      szCustomDates.push({...evt,_calendarYear:evt._mobile?calYear:null,_id:'lib_'+Date.now()+'_'+Math.random().toString(36).slice(2,7)});
      changed=true;
    }
  });
  if(changed){
    szSaveCustom(); _szCache={key:null,val:null};
    renderCalMensal(); if(typeof szRenderTodayHoje==='function') szRenderTodayHoje();
  }
  renderSazonaisNoCalendario();
}
function toggleSzLibrary(force){
  const body=document.getElementById('sz-library-body');
  const toggle=document.getElementById('sz-library-toggle');
  const card=document.getElementById('sz-month-events');
  if(!body||!toggle||!card) return;
  const open = typeof force==='boolean' ? force : !body.classList.contains('open');
  body.classList.toggle('open', open);
  card.classList.toggle('is-collapsed', !open);
  toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
}

/* ── HELPERS ── */
const MESES_SZ = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const DIAS_SZ  = ['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
const DIAS_SZ_A= ['SEG','TER','QUA','QUI','SEX','SÁB','DOM'];

function szCatStyle(cat){
  const map = {
    nacional:   {bg:'rgba(52,211,153,.15)', color:'#34D399', label:'Nacional'},
    internacional:{bg:'rgba(96,165,250,.15)', color:'#93C5FD', label:'Internacional'},
    comercial:  {bg:'rgba(249,115,22,.18)',  color:'#FDBA74', label:'Comercial'},
    varejo:     {bg:'rgba(245,158,11,.18)',  color:'#FCD34D', label:'Varejo'},
    saude:      {bg:'rgba(16,185,129,.18)',  color:'#34D399', label:'Saúde'},
    cultural:   {bg:'rgba(232,235,240,0.18)',  color:'#E8EBF0', label:'Cultural'},
    alimentacao:{bg:'rgba(236,72,153,.18)',  color:'#F9A8D4', label:'Alimentação'},
    custom:     {bg:'rgba(96,165,250,.18)',  color:'#93C5FD', label:'Personalizada'},
  };
  return map[cat] || map.custom;
}



function szDaysInMonth(y,m){ return new Date(y,m,0).getDate(); }
function szFirstWeekday(y,m){
  // Returns 0=Mon...6=Sun
  const dow = new Date(y,m-1,1).getDay(); // 0=Sun
  return dow===0 ? 6 : dow-1;
}

/* ── RENDER ── */


function szRenderCalendar(){
  if(!document.getElementById('sz-cal-grid') || !document.getElementById('sz-cal-month-lbl')) return;
  const n=new Date();
  const todayD=n.getDate(), todayM=n.getMonth()+1, todayY=n.getFullYear();

  document.getElementById('sz-cal-month-lbl').innerHTML=`${MESES_SZ[szMonth-1].toUpperCase()} <span>${szYear}</span>`;

  const all=szAllDates(szYear);
  const monthDates=all.filter(d=>d.m===szMonth);
  document.getElementById('sz-cal-count-lbl').textContent=`${monthDates.length} data${monthDates.length!==1?'s':''} neste mês`;

  /* Render grid */
  const daysInM=szDaysInMonth(szYear,szMonth);
  const firstWd=szFirstWeekday(szYear,szMonth);
  const prevDays=szDaysInMonth(szYear,szMonth===1?12:szMonth-1);
  const grid=document.getElementById('sz-cal-grid');
  grid.innerHTML='';

  let cells=[];
  // Prev month cells
  for(let i=firstWd-1;i>=0;i--){
    cells.push({day:prevDays-i, curMonth:false});
  }
  // Current month
  for(let d=1;d<=daysInM;d++){
    cells.push({day:d, curMonth:true});
  }
  // Fill remaining to complete rows
  while(cells.length%7!==0) cells.push({day:cells.length-firstWd-daysInM+1, curMonth:false});

  cells.forEach(({day,curMonth},idx)=>{
    const col=(idx%7)+1; // 1-7
    const isWknd=col>=6;
    const isToday=curMonth&&day===todayD&&szMonth===todayM&&szYear===todayY;
    const evts=curMonth ? all.filter(e=>e.m===szMonth&&e.d===day) : [];

    const cell=document.createElement('div');
    cell.className='sz-cell'+(isWknd?' weekend':'')+(isToday?' today-cell':'')+(curMonth?'':' other-month');
    if(curMonth&&evts.length) cell.style.cursor='pointer';

    let inner=`<div class="sz-cell-num">${day}</div><div class="sz-cell-events">`;
    const maxShow=3;
    evts.slice(0,maxShow).forEach(e=>{
      const s=szCatStyle(e.cat);
      inner+=`<div class="sz-event-chip" style="background:${s.bg};color:${s.color}" title="${esc(e.name)}">${e.emoji} ${esc(e.name)}</div>`;
    });
    if(evts.length>maxShow) inner+=`<div class="sz-cell-more">+${evts.length-maxShow} mais</div>`;
    inner+='</div>';
    cell.innerHTML=inner;

    if(curMonth) cell.addEventListener('click',()=>szScrollToDate(day));
    grid.appendChild(cell);
  });

  /* Render month event list */
  const listEl=document.getElementById('sz-month-events-list');
  if(monthDates.length===0){
    listEl.innerHTML='<div class="sz-month-empty">Nenhuma data comemorativa neste mês</div>';
  } else {
    listEl.innerHTML=monthDates.map((e,i)=>{
      const dow=new Date(szYear,szMonth-1,e.d).getDay();
      const dowName=DIAS_SZ[dow===0?6:dow-1];
      const s=szCatStyle(e.cat);
      return `<div class="sz-month-event-row" id="sz-ev-${szMonth}-${e.d}-${i}">
        <div style="text-align:center;min-width:42px">
          <div class="sz-month-event-date">${e.d}</div>
          <div class="sz-month-event-weekday">${dowName.substring(0,3).toUpperCase()}</div>
        </div>
        <div class="sz-month-event-divider"></div>
        <div class="sz-month-event-emoji">${e.emoji}</div>
        <div class="sz-month-event-info">
          <div class="sz-month-event-name">${esc(e.name)}</div>
          ${e.desc?`<div class="sz-month-event-desc">${esc(e.desc)}</div>`:''}
        </div>
        <span class="sz-cat-badge" style="background:${s.bg};color:${s.color};border:1px solid ${s.color}44">${szCatStyle(e.cat).label}</span>
        ${e._custom?`<button class="btn btn-icon btn-del" onclick="szDeleteCustom('${e._id}')" title="Remover" style="flex-shrink:0"><i class="ti ti-trash"></i></button>`:''}
      </div>`;
    }).join('');
  }
}

function szScrollToDate(day){
  const all=szAllDates(szYear).filter(e=>e.m===szMonth&&e.d===day);
  if(!all.length) return;
  // Find first matching event row
  const idx=szAllDates(szYear).filter(e=>e.m===szMonth).findIndex(e=>e.d===day);
  const el=document.querySelector(`#sz-month-events-list .sz-month-event-row`);
  if(el) {
    // Find right row
    const rows=document.querySelectorAll('#sz-month-events-list .sz-month-event-row');
    const matchRow=[...rows].find(r=>{
      const dateEl=r.querySelector('.sz-month-event-date');
      return dateEl&&parseInt(dateEl.textContent)===day;
    });
    if(matchRow) matchRow.scrollIntoView({behavior:'smooth',block:'center'});
  }
}

function szRenderToday(){
  const dateEl=document.getElementById('sz-today-date-lbl');
  const el=document.getElementById('sz-today-events');
  if(!dateEl || !el) return;
  const n=new Date();
  const d=n.getDate(), m=n.getMonth()+1, y=n.getFullYear();
  const dow=DIAS_SZ[n.getDay()===0?6:n.getDay()-1];
  dateEl.textContent=`${dow}, ${d} de ${MESES_SZ[m-1]} de ${y}`;
  const todayEvts=szAllDates(y).filter(e=>e.m===m&&e.d===d);
  if(todayEvts.length===0){
    el.innerHTML='<div class="sz-today-empty">Nenhuma data comemorativa hoje </div>';
  } else {
    el.innerHTML='<div class="sz-today-list">'+todayEvts.map(e=>{
      const s=szCatStyle(e.cat);
      return `<div class="sz-today-item">
        <div class="sz-today-item-emoji">${e.emoji}</div>
        <div class="sz-today-item-info">
          <div class="sz-today-item-name">${esc(e.name)}</div>
          ${e.desc?`<div class="sz-today-item-cat">${esc(e.desc)}</div>`:''}
        </div>
        <span class="sz-cat-badge" style="background:${s.bg};color:${s.color}">${s.label}</span>
      </div>`;
    }).join('')+'</div>';
  }
}

function szRenderUpcoming(){
  const n=new Date();
  const todayTs=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();
  const y=n.getFullYear();

  // Build date list for current year + next year wrap
  const allCurr=szAllDates(y);
  const allNext=szAllDates(y+1);
  let upcoming=[];
  allCurr.forEach(e=>{
    const ts=new Date(y,e.m-1,e.d).getTime();
    const diff=Math.round((ts-todayTs)/(1000*60*60*24));
    if(diff>0&&diff<=90) upcoming.push({...e,diff,ts});
  });
  // Also add next year's mobile dates if < 30 days (wrap-around)
  allNext.forEach(e=>{
    const ts=new Date(y+1,e.m-1,e.d).getTime();
    const diff=Math.round((ts-todayTs)/(1000*60*60*24));
    if(diff>0&&diff<=30) upcoming.push({...e,diff,ts});
  });

  upcoming.sort((a,b)=>a.ts-b.ts);

  const el=document.getElementById('sz-upcoming-list');
  if(upcoming.length===0){
    el.innerHTML='<div style="text-align:center;padding:30px;color:var(--t3);font-size:13px">Nenhuma data próxima nos próximos 90 dias</div>';
    return;
  }
  el.innerHTML=upcoming.slice(0,15).map(e=>{
    const s=szCatStyle(e.cat);
    const diffTxt=e.diff===1?'amanhã':`em ${e.diff} dias`;
    return `<div class="sz-upcoming-item">
      <div class="sz-upcoming-date-block">
        <div class="sz-upcoming-day">${e.d}</div>
        <span class="sz-upcoming-month-lbl">${MESES_SZ[e.m-1].substring(0,3)}</span>
      </div>
      <div style="flex:1;min-width:0">
        <div class="sz-upcoming-name">${e.emoji} ${esc(e.name)}</div>
        <div class="sz-upcoming-cat" style="color:${s.color}">${s.label}</div>
      </div>
      <div class="sz-upcoming-countdown">${diffTxt}</div>
    </div>`;
  }).join('');
}




/* ── MODAL ADD ── */
let _szSelCat='comercial';
function openSzModal(){
  _szSelCat='comercial';
  document.querySelectorAll('.sz-cat-opt').forEach(b=>b.classList.toggle('sel',b.dataset.cat==='comercial'));
  ['sz-f-day','sz-f-name','sz-f-emoji','sz-f-desc'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('sz-f-month').value=szMonth||new Date().getMonth()+1;
  document.getElementById('sz-modal-bg').classList.add('open');
}
function closeSzModal(){ document.getElementById('sz-modal-bg').classList.remove('open'); }
function szSelCat(btn){
  document.querySelectorAll('.sz-cat-opt').forEach(b=>b.classList.remove('sel'));
  btn.classList.add('sel');
  _szSelCat=btn.dataset.cat;
}
function saveSzDate(){
  const day=parseInt(document.getElementById('sz-f-day').value);
  const month=parseInt(document.getElementById('sz-f-month').value);
  const name=document.getElementById('sz-f-name').value.trim();
  const emoji=document.getElementById('sz-f-emoji').value.trim()||'📅';
  const desc=document.getElementById('sz-f-desc').value.trim();

  if(!day||day<1||day>31){toast('Informe um dia válido.','err');return;}
  if(!name){toast('Informe o nome da data.','err');return;}

  const entry={m:month,d:day,name,emoji,cat:_szSelCat,desc,_custom:true,_id:Date.now().toString()};
  szCustomDates.push(entry);
  szSaveCustom();
  _szCache={key:null,val:null};
  closeSzModal();
  renderCalMensal();
  renderSazonaisNoCalendario();
  szRenderTodayHoje();
  toast(`"${name}" adicionada!`,'ok');
}
function szDeleteCustom(id){
  szCustomDates=szCustomDates.filter(e=>e._id!==id);
  szSaveCustom();
  _szCache={key:null,val:null};
  renderCalMensal();
  renderSazonaisNoCalendario();
  szRenderTodayHoje();
  toast('Data removida.','inf');
}

document.getElementById('sz-modal-bg').addEventListener('click',e=>{
  if(e.target===e.currentTarget) closeSzModal();
});

/* ── Render datas de hoje no painel Hoje ── */
function szRenderTodayHoje(){
  szLoadCustom();
  const n=new Date();
  const d=n.getDate(), m=n.getMonth()+1, y=n.getFullYear();
  const dow=MESES_SZ ? MESES_SZ[m-1] : MESES[m-1];
  const dateLbl=document.getElementById('hoje-sz-date-lbl');
  const evtsEl=document.getElementById('hoje-sz-events');
  if(!dateLbl||!evtsEl) return;

  dateLbl.textContent=`${d} de ${dow} de ${y}`;

  const todayEvts=szAllDates(y).filter(e=>e.m===m&&e.d===d);
  if(todayEvts.length===0){
    evtsEl.innerHTML='<div class="hoje-sz-empty">Nenhuma data comemorativa hoje </div>';
  } else {
    evtsEl.innerHTML='<div class="hoje-sz-list">'+todayEvts.map(e=>{
      const s=szCatStyle(e.cat);
      return `<div class="hoje-sz-item">
        <div class="hoje-sz-emoji">${e.emoji}</div>
        <div class="hoje-sz-info">
          <div class="hoje-sz-name">${esc(e.name)}</div>
          <div class="hoje-sz-cat" style="color:${s.color}">${s.label}</div>
        </div>
      </div>`;
    }).join('')+'</div>';
  }
}



