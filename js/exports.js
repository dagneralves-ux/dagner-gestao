/* ── WHATSAPP ── */
/* ── integração com o RelatPost ── */
function relatUrl(){ try{ return local140.getItem('ds_relat_url')||''; }catch(e){ return ''; } }
function setRelatUrl(){
  var v=prompt('Endereço do RelatPost (ex.: https://meu-relatpost.netlify.app):', relatUrl());
  if(v===null) return false;
  var u=v.trim().replace(/\/+$/,'');
  if(u && !/^https?:\/\/.+\..+/i.test(u)){ toast('Endereço inválido','err'); return false; }
  try{ local140.setItem('ds_relat_url',u); }catch(e){}
  try{ if(sb) sb.auth.updateUser({data:{relat_url:u}}); }catch(e){}
  toast(u?'Endereço do RelatPost salvo':'Endereço removido');
  return true;
}
function openRelat(id){
  var u=relatUrl();
  if(!u){ setRelatUrl(); u=relatUrl(); if(!u) return; }
  window.open(u+(id?'#cliente='+encodeURIComponent(id):''),'_blank','noopener');
}
function wppCliente(id){
  const c=clientes.find(x=>x.id===id);if(!c) return;
  let msg=`🎨 *DAGNER DESIGN*\n\n*Empresa:* ${c.empresa}\n*Responsável:* ${c.responsavel}\n`;
  if(c.telefone) msg+=`*Tel:* ${c.telefone}\n`;
  msg+=`*Mídias:* ${c.qtdMidias||0}/semana\n*Dias:* ${c.dias.map(d=>DIAS[d]).join(', ')||'—'}\n`;
  if(c.observacoes) msg+=`\n*Obs:* ${c.observacoes}\n`;
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`,'_blank');
}
function wppSemana(){
  const t=now();
  let msg=`📅 *DAGNER DESIGN — Agenda Semanal*\n_${fmtDateLong(t)}_\n\n`;
  let ok=false;
  DIAS.forEach((dia,i)=>{const d=clientes.filter(c=>c.status==='ativo'&&c.dias.includes(i));if(d.length){ok=true;msg+=`*${dia.toUpperCase()}*\n`;d.forEach(c=>msg+=`• ${c.empresa}\n`);msg+='\n';}});
  if(!ok) msg+='Nenhuma publicação agendada.';
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`,'_blank');
}

/* ── PDF ── */
async function exportPDF(){
  if(!window.jspdf){toast('jsPDF carregando.','err');return;}
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
  const W=210,H=297,M=14;
  const CW=W-M*2; // largura útil = 182mm
  const dbg=[255,255,255],cbg=[255,255,255],acc=[45,45,45],wh=[255,255,255],mu=[110,110,110],lt=[20,20,20];
  const grid=[205,205,205],zebra=[245,245,245],cinzaT=[225,225,225];

  // fundo + cabeçalho página 1
  doc.setFillColor(...dbg);doc.rect(0,0,W,H,'F');
  doc.setFillColor(...acc);doc.rect(0,0,W,22,'F');
  const logo = await reciboLogoDataUrl();
  if (logo) doc.addImage(logo, 'PNG', M, 3, 16, 16);
  const titleX = logo ? M + 20 : M;
  doc.setFont('helvetica','bold');doc.setFontSize(15);doc.setTextColor(...wh);doc.text('DAGNER GESTÃO',titleX,11);
  doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(...cinzaT);doc.text('RELATÓRIO DE CLIENTES',titleX,17);
  doc.setTextColor(...wh);doc.text(`${new Date().toLocaleDateString('pt-BR',{dateStyle:'full'})}`,W-M,13,{align:'right'});

  // ── Bloco de resumo financeiro (considera apenas clientes ativos) ──
  const ativos_=clientes.filter(c=>c.status==='ativo');
  const receitaT=ativos_.reduce((s,c)=>s+(parseFloat(c.valorMensal)||0),0);
  const hj=new Date(); const mesK=`${hj.getFullYear()}-${String(hj.getMonth()+1).padStart(2,'0')}`;
  const entMes=entregas.filter(e=>e.dataEntrega?.startsWith(mesK)).reduce((n,e)=>n+S150.actual(e.dataEntrega,e.clienteId),0);
  const totalMid=ativos_.reduce((s,c)=>s+(parseInt(c.qtdMidias)||0),0);
  const summaryItems=[
    {lbl:'Receita mensal',val:fmtBRL(receitaT)},
    {lbl:'Clientes ativos',val:String(ativos_.length)},
    {lbl:'Artes entregues (mês)',val:String(entMes)},
    {lbl:'Mídias / semana',val:String(totalMid)},
  ];
  const sW=(CW-6)/4; let sx=M;
  summaryItems.forEach(item=>{
    doc.setFillColor(...zebra); doc.rect(sx,26,sW,18,'F');
    doc.setDrawColor(...grid); doc.setLineWidth(.3); doc.rect(sx,26,sW,18,'S');
    doc.setFont('helvetica','bold'); doc.setFontSize(11); doc.setTextColor(...lt);
    doc.text(item.val,sx+sW/2,34,{align:'center'});
    doc.setFont('helvetica','normal'); doc.setFontSize(7); doc.setTextColor(...mu);
    doc.text(item.lbl,sx+sW/2,40,{align:'center'});
    sx+=sW+2;
  });

  doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...acc);doc.text('CLIENTES',M,52);

  // callback reutilizável: desenha fundo escuro ANTES do conteúdo nas páginas novas
  const bgNewPage = data => { if(data.pageNumber>1){ doc.setFillColor(...dbg); doc.rect(0,0,W,H,'F'); } };

  // ── Tabela clientes (colunas somam 182mm) ──
  doc.autoTable({
    startY:56, margin:{left:M,right:M}, tableWidth:CW,
    head:[['#','Empresa','Responsável','Tel','Mídias','Valor/mês','Status','Dias']],
    body:clientes.map((c,i)=>[
      i+1,c.empresa,c.responsavel,c.telefone||'—',
      c.qtdMidias||0,c.valorMensal?fmtBRL(c.valorMensal):'—',
      c.status,c.dias.map(d=>DIAS_A[d]).join(' ')
    ]),
    theme:'grid',
    styles:{fillColor:cbg,textColor:lt,lineColor:grid,lineWidth:.3,fontSize:7,cellPadding:2.2,overflow:'linebreak'},
    headStyles:{fillColor:acc,textColor:wh,fontStyle:'bold',fontSize:7.5},
    alternateRowStyles:{fillColor:zebra},
    columnStyles:{
      0:{cellWidth:6,halign:'center'},1:{cellWidth:34},2:{cellWidth:30},
      3:{cellWidth:23},4:{cellWidth:12,halign:'center'},5:{cellWidth:22},
      6:{cellWidth:17},7:{cellWidth:38}
    },
    willDrawPage: bgNewPage
  });

  let y=(doc.lastAutoTable?.finalY||40)+14;
  if(y>252){doc.addPage();doc.setFillColor(...dbg);doc.rect(0,0,W,H,'F');y=16;}

  doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...acc);doc.text('CALENDÁRIO SEMANAL',M,y);

  // ── Tabela calendário (colunas somam 182mm) ──
  doc.autoTable({
    startY:y+5, margin:{left:M,right:M}, tableWidth:CW,
    head:[['Dia','Clientes Ativos','Total']],
    body:DIAS.map((dia,i)=>{
      const d=clientes.filter(c=>c.status==='ativo'&&c.dias.includes(i));
      return[dia,d.map(c=>c.empresa).join(', ')||'—',d.length||'—'];
    }),
    theme:'grid',
    styles:{fillColor:cbg,textColor:lt,lineColor:grid,lineWidth:.3,fontSize:8,cellPadding:3,overflow:'linebreak'},
    headStyles:{fillColor:acc,textColor:wh,fontStyle:'bold'},
    alternateRowStyles:{fillColor:zebra},
    columnStyles:{0:{cellWidth:26},1:{cellWidth:136},2:{cellWidth:20,halign:'center'}},
    willDrawPage: bgNewPage
  });

  // numeração de páginas (só texto, sem repintar fundo)
  const pages=doc.internal.getNumberOfPages();
  for(let p=1;p<=pages;p++){
    doc.setPage(p);
    doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(...mu);
    doc.text(`DAGNER GESTÃO · Pág. ${p}/${pages}`,W/2,H-6,{align:'center'});
  }
  doc.save(`ds-designer-${new Date().toISOString().slice(0,10)}.pdf`);
  toast('PDF exportado!','ok');
}

