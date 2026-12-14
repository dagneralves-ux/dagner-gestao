/* ════════════════════════════════════
   EMISSÃO DE RECIBO
════════════════════════════════════ */
let reciboClienteId = null;
let reciboSvcCount  = 0;

function openReciboModal(clienteId, pagamentoId=null) {
  const c = clientes.find(x => String(x.id) === String(clienteId));
  if (!c) return;
  reciboClienteId = clienteId;

  // Preenche dados do cliente
  document.getElementById('rb-cliente').value  = c.empresa;
  document.getElementById('rb-contato').value  = c.telefone || '';

  // Tenta usar dados do pagamento se informado
  const pg = pagamentoId ? pagamentos.find(p=>String(p.id)===String(pagamentoId)) : null;
  const hoje = now();
  const mesRef = pg?.mesReferencia || (typeof cbYear!=='undefined'&&cbYear ? cbMesStr(cbYear,cbMonth) : cbMesStr(hoje.getFullYear(),hoje.getMonth()+1));
  const extrasMes = (typeof window.dsExtrasDoMes==='function') ? window.dsExtrasDoMes(clienteId, mesRef) : [];
  const somaExtras = extrasMes.reduce((s,x)=>s+(Number(x.valor)||0),0);

  // Data
  let dataFmt;
  if(pg && pg.dataPagamento){
    const d=new Date(pg.dataPagamento);
    dataFmt=`${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
  } else {
    dataFmt=`${String(hoje.getDate()).padStart(2,'0')}/${String(hoje.getMonth()+1).padStart(2,'0')}/${hoje.getFullYear()}`;
  }
  document.getElementById('rb-data').value = dataFmt;

  // Limpa linhas
  reciboSvcCount = 0;
  document.getElementById('recibo-svc-list').innerHTML = '';
  document.getElementById('recibo-preview-doc').classList.remove('visible');
  document.getElementById('recibo-preview-doc').innerHTML = '';

  if(pg){
    const mesLabel = cbMesLabel ? cbMesLabel(pg.mesReferencia) : pg.mesReferencia;
    if(ledger.read(c,pg.mesReferencia).left||ledger.read(c,pg.mesReferencia).adj||ledger.read(c,pg.mesReferencia).items.length>1){
      reciboAddSvc('Recebimentos acumulados',mesLabel+' · Saldo '+ledger.money(ledger.read(c,pg.mesReferencia).left),String(Math.round(pg.valorPago*100)));
    } else if(extrasMes.length > 0){
      const basePago = Math.max(0, (Number(pg.valorPago)||0) - somaExtras);
      if(basePago > 0 || (Number(c.valorMensal)||0) > 0){
        reciboAddSvc('Gerenciamento completo do perfil', `Mensalidade — ${mesLabel}`, String(Math.round(basePago * 100)));
      }
      extrasMes.forEach(ex=>{
        reciboAddSvc(ex.servico||'Criação de cards/artes para o perfil', ex.descricao||'Serviço avulso', String(Math.round((Number(ex.valor)||0)*100)));
      });
    } else {
      const valorRaw = pg.valorPago ? String(Math.round(pg.valorPago * 100)) : '';
      reciboAddSvc('Gerenciamento completo do perfil', `Mensalidade — ${mesLabel}`, valorRaw);
    }
    reciboAddSvc();
  } else {
    if(c.valorMensal > 0 || !extrasMes.length){
      const valorRaw = c.valorMensal ? String(Math.round(c.valorMensal * 100)) : '';
      reciboAddSvc(c.valorMensal ? 'Gerenciamento completo do perfil' : '', 'Serviço mensal', valorRaw);
    }
    extrasMes.forEach(ex=>{
      reciboAddSvc(ex.servico||'Criação de cards/artes para o perfil', ex.descricao||'Serviço avulso', String(Math.round((Number(ex.valor)||0)*100)));
    });
    reciboAddSvc();
  }

  reciboCalcTotal();
  document.getElementById('recibo-bg').classList.add('open');
}

function closeReciboModal() {
  document.getElementById('recibo-bg').classList.remove('open');
  reciboClienteId = null;
  // Revoga blob URL do preview para liberar memória
  const iframe = document.querySelector('#recibo-preview-doc iframe');
  if (iframe && iframe.dataset.blobUrl) URL.revokeObjectURL(iframe.dataset.blobUrl);
  const elPrev = document.getElementById('recibo-preview-doc');
  elPrev.classList.remove('visible');
  elPrev.innerHTML = '';
}

function reciboAddSvc(servico='', descricao='', valorRaw='') {
  reciboSvcCount++;
  const id = reciboSvcCount;
  const row = document.createElement('div');
  row.className = 'recibo-svc-row';
  row.id = `rb-svc-${id}`;

  const baseSvcList = [
    '',
    'Organização do perfil',
    'Criação de cards/artes para o perfil',
    'Gestão de tráfego pago e impulsionamento',
    'Gerenciamento completo do perfil',
    'Criação de identidade visual',
  ];
  if (servico && !baseSvcList.includes(servico)) baseSvcList.push(servico);
  const svcOpts = baseSvcList
    .map(o => `<option value="${esc(o)}" ${o===servico?'selected':''}>${esc(o||'— Selecione o serviço —')}</option>`).join('');

  // Formata valor inicial se veio como centavos (string de dígitos)
  let valorFormatado = '';
  if (valorRaw) {
    const digits = valorRaw.replace(/\D/g, '');
    if (digits) {
      valorFormatado = (parseInt(digits, 10) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
  }

  row.innerHTML = `
    <select class="rb-svc-nome">${svcOpts}</select>
    <input type="text" list="rb-desc-opts" placeholder="Serviço mensal / avulso..." value="${esc(descricao)}" class="rb-svc-desc">
    <input type="text" inputmode="numeric" placeholder="0,00" value="${valorFormatado}" class="rb-svc-val" oninput="reciboMascaraValor(this)" onfocus="reciboFocusValor(this)" onblur="reciboBlurValor(this)">
    <button class="recibo-svc-del" onclick="reciboDelSvc(${id})" title="Remover linha"><i class="ti ti-trash"></i></button>
  `;
  document.getElementById('recibo-svc-list').appendChild(row);
}

function reciboDelSvc(id) {
  const el = document.getElementById(`rb-svc-${id}`);
  if (el) el.remove();
  reciboCalcTotal();
}

function reciboGetSvcs() {
  const rows = document.querySelectorAll('#recibo-svc-list .recibo-svc-row');
  return Array.from(rows).map(row => ({
    nome:  row.querySelector('.rb-svc-nome')?.value.trim() || '',
    desc:  row.querySelector('.rb-svc-desc')?.value.trim() || '',
    valor: row.querySelector('.rb-svc-val')?.value.trim() || ''
  }));
}

/* Máscara de valor — digita só números, exibe R$ formatado */
function reciboMascaraValor(input) {
  // Mantém só dígitos
  let raw = input.value.replace(/\D/g, '');
  if (!raw) { input.value = ''; reciboCalcTotal(); return; }
  // Converte para centavos → reais
  const cents = parseInt(raw, 10);
  const reais = cents / 100;
  input.value = reais.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  reciboCalcTotal();
}

function reciboFocusValor(input) {
  // Remove formatação ao focar para facilitar digitação
  const raw = input.value.replace(/\D/g, '');
  input.value = raw || '';
  input.dataset.raw = raw;
}

function reciboBlurValor(input) {
  // Reformata ao sair do campo
  let raw = input.value.replace(/\D/g, '');
  if (!raw) { input.value = ''; reciboCalcTotal(); return; }
  const reais = parseInt(raw, 10) / 100;
  input.value = reais.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  reciboCalcTotal();
}

function reciboParseValor(str) {
  if (!str) return 0;
  // Aceita "1.200,50" (pt-BR) ou dígitos crus
  const clean = str.replace(/\./g, '').replace(',', '.');
  return parseFloat(clean) || 0;
}

function reciboCalcTotal() {
  const svcs = reciboGetSvcs();
  const total = svcs.reduce((s, sv) => s + reciboParseValor(sv.valor), 0);
  document.getElementById('recibo-total-val').textContent =
    total.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
}

/* Converte SVG path para PNG base64 via canvas — garante renderização no PDF */




/* ══════════════════════════════════════════════════════
   buildReciboDoc — monta o jsPDF doc e retorna ele.
   Usado tanto pelo preview (iframe) quanto pelo download,
   garantindo que preview e PDF final sejam idênticos.
══════════════════════════════════════════════════════ */
/* V107: recibo no padrão visual do sistema: fundo branco, cards pretos com detalhes amarelos */
function reciboLogoDataUrl() {
  return new Promise(resolve => {
    let src = 'icons/logo.png?v=113';
    try { src = local140.getItem('ds_brand_logo_url') || src; } catch (e) {}
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 256; c.height = 256;
        c.getContext('2d').drawImage(img, 0, 0, 256, 256);
        resolve(c.toDataURL('image/png'));
      } catch (e) { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function buildReciboDoc() {
    await window.pdf210Ready();
    if (!window.jspdf || !window.jspdf.jsPDF) {
      throw new Error('Biblioteca jsPDF não carregou. Verifique sua conexão com a internet e recarregue a página.');
    }
    const cliente  = document.getElementById('rb-cliente').value || '';
    const contato  = document.getElementById('rb-contato').value || '';
    const data     = document.getElementById('rb-data').value || '';
    const todos    = reciboGetSvcs();
    const svcs     = todos.filter(sv => sv.nome || sv.desc || sv.valor);
    const total    = todos.reduce((s, sv) => s + reciboParseValor(sv.valor), 0);
    const totalFmt = total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const logo     = await reciboLogoDataUrl();

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });

    const W = 210, H = 297, M = 14, CW = W - M * 2;
    const PAGINA = [255, 255, 255];
    const PRETO  = [17, 17, 17];
    const CARD   = [17, 18, 21];
    const BORDA  = [46, 50, 58];
    const LINHA  = [42, 46, 54];
    const BRANCO = [245, 245, 247];
    const CINZA  = [163, 168, 177];
    const CINZA_ROT = [130, 136, 146];
    const AMARELO= [240, 175, 50];
    const AMARELO_BG = [36, 29, 12];
    const fill  = c => doc.setFillColor(c[0], c[1], c[2]);
    const draw  = c => doc.setDrawColor(c[0], c[1], c[2]);
    const ink   = c => doc.setTextColor(c[0], c[1], c[2]);
    const space = v => { if (doc.setCharSpace) doc.setCharSpace(v); };
    const card  = (x, y, w, h, r, cor, borda) => {
      fill(cor); draw(borda); doc.setLineWidth(0.3);
      doc.roundedRect(x, y, w, h, r, r, 'FD');
    };
    const rotulo = (t, x, y, align, cor) => {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7); ink(cor || CINZA_ROT); space(0.8);
      doc.text(t, x, y, align ? { align } : undefined); space(0);
    };

    // ── Fundo branco da página ──
    fill(PAGINA); doc.rect(0, 0, W, H, 'F');

    // ── Cabeçalho preto com logo dentro do quadrado amarelo ──
    card(M, M, CW, 36, 5, CARD, BORDA);
    const LOGO = 24;
    if (logo) {
      doc.addImage(logo, 'PNG', M + 6, M + 6, LOGO, LOGO);
    } else {
      fill(AMARELO); doc.roundedRect(M + 6, M + 6, LOGO, LOGO, 4, 4, 'F');
    }
    const tx = M + 6 + LOGO + 8;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(16); ink(BRANCO);
    doc.text('DAGNER DESIGN', tx, M + 15);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); ink(AMARELO); space(1.6);
    doc.text('SERVIÇOS DE WEB DESIGNER', tx, M + 22); space(0);
    const contatos = ['(83) 9.9961-5408', '@dagner.design', 'dagnerdesign@gmail.com'];
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); ink(CINZA);
    contatos.forEach((t, i) => doc.text(t, W - M - 7, M + 13 + i * 6, { align: 'right' }));

    // ── Título e data em pílula amarela ──
    doc.setFont('helvetica', 'bold'); doc.setFontSize(28); ink(PRETO);
    doc.text('RECIBO', M, 66);
    const dataTxt = String(data || '-').toUpperCase();
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    const dataW = doc.getTextWidth(dataTxt) + 12;
    const dataX = W - M - dataW;
    fill(AMARELO); doc.roundedRect(dataX, 57, dataW, 9, 4.5, 4.5, 'F');
    ink(PRETO); doc.text(dataTxt, dataX + dataW / 2, 63.1, { align: 'center' });

    // ── Cliente e contato ──
    const infoTop = 74;
    card(M, infoTop, CW, 24, 5, CARD, BORDA);
    rotulo('CLIENTE', M + 7, infoTop + 8);
    rotulo('CONTATO', M + CW / 2 + 4, infoTop + 8);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(12); ink(BRANCO);
    doc.text(String(cliente || '-').toUpperCase(), M + 7, infoTop + 16, { maxWidth: CW / 2 - 14 });
    doc.text(String(contato || '-').toUpperCase(), M + CW / 2 + 4, infoTop + 16, { maxWidth: CW / 2 - 14 });

    // ── Serviços em card preto com linhas separadoras ──
    const top = infoTop + 24 + 8;
    const linhas = svcs.length ? svcs : [{ nome: '', desc: '', valor: '' }];
    const rowH = 17;
    const cardH = 11 + linhas.length * rowH + 3;
    card(M, top, CW, cardH, 5, CARD, BORDA);

    const x0 = M + 7, innerW = CW - 14;
    const cX0 = x0, cX1 = x0 + innerW * 0.34, cX2 = x0 + innerW * 0.74, endX = x0 + innerW;
    rotulo('SERVIÇO', cX0, top + 8, null, AMARELO);
    rotulo('DESCRIÇÃO', cX1, top + 8, null, AMARELO);
    rotulo('VALOR', endX, top + 8, 'right', AMARELO);
    draw(LINHA); doc.setLineWidth(0.3);
    doc.line(M + 4, top + 11, W - M - 4, top + 11);

    linhas.forEach((sv, i) => {
      const rowTop = top + 11 + i * rowH;
      if (i > 0) doc.line(M + 4, rowTop, W - M - 4, rowTop);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10); ink(BRANCO);
      doc.text(String(sv.nome || '-').toUpperCase(), cX0, rowTop + 7, { maxWidth: cX1 - cX0 - 4 });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); ink(CINZA);
      const desc = doc.splitTextToSize(String(sv.desc || '-'), cX2 - cX1 - 6);
      doc.text(desc, cX1, rowTop + 7);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10); ink(BRANCO);
      doc.text(sv.valor ? 'R$ ' + sv.valor : '-', endX, rowTop + 7, { align: 'right' });
    });

    // ── Total em card preto com contorno amarelo ──
    const totTop = top + cardH + 8;
    card(M, totTop, CW, 22, 5, AMARELO_BG, AMARELO);
    rotulo('TOTAL', M + 7, totTop + 9, null, AMARELO);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(18); ink(AMARELO);
    doc.text(totalFmt, W - M - 7, totTop + 15, { align: 'right' });

    // ── Observação ──
    const obsY = totTop + 22 + 12;
    rotulo('OBSERVAÇÃO', M, obsY, null, [90, 95, 104]);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); ink(PRETO);
    doc.text(doc.splitTextToSize('Este recibo serve como comprovante de pagamento realizado e recebido.', CW), M, obsY + 6);

    // ── Rodapé ──
    draw(LINHA); doc.setLineWidth(0.3);
    doc.line(M, H - 52, W - M, H - 52);
    doc.setFont('helvetica', 'italic'); doc.setFontSize(10.5); ink([90, 95, 104]);
    doc.text('Seja feita a tua vontade, assim na terra como no céu.', W / 2, H - 42, { align: 'center' });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); ink([130, 136, 146]); space(1);
    doc.text('MATEUS 6:10', W / 2, H - 36, { align: 'center' }); space(0);

    return doc;
}

async function reciboPreview() {
  try {
    toast('Gerando preview...', 'inf');
    const doc  = await buildReciboDoc();
    const blob = doc.output('blob');
    const url  = URL.createObjectURL(blob);

    const el = document.getElementById('recibo-preview-doc');
    // Revoga blob anterior se existir
    const old = el.querySelector('iframe');
    if (old && old.dataset.blobUrl) URL.revokeObjectURL(old.dataset.blobUrl);

    // Reseta estilos do container para o iframe não ter padding branco extra
    el.style.cssText = 'display:block;padding:0;background:transparent;box-shadow:none;border-radius:10px;overflow:hidden;margin:16px auto 0;max-width:100%';
    el.innerHTML = `<iframe src="${url}" data-blob-url="${url}"
      style="width:100%;height:520px;border:none;border-radius:10px;display:block"
      title="Preview do Recibo"></iframe>`;
    el.classList.add('visible');
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    toast('Preview gerado ', 'ok');
  } catch(err) {
    console.error('Erro no preview:', err);
    toast('Erro ao gerar preview: ' + err.message, 'err');
  }
}

async function reciboGerarPDF() {
  toast('Gerando PDF...', 'inf');
  try {
    const doc     = await buildReciboDoc();
    const cliente = document.getElementById('rb-cliente').value;
    const data    = document.getElementById('rb-data').value;
    const nomeArq = `recibo_${cliente.replace(/\s+/g,'_')}_${data.replace(/\//g,'-')}.pdf`;
    doc.save(nomeArq);
    toast('PDF gerado com sucesso! ', 'ok');
  } catch(err) {
    console.error('Erro ao gerar PDF:', err);
    toast('Erro ao gerar PDF: ' + err.message, 'err');
  }
}

document.getElementById('recibo-bg').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeReciboModal();
});
document.getElementById('pgmto-bg')?.addEventListener('click',e=>{
  if(e.target===e.currentTarget) closePgmtoModal();
});

