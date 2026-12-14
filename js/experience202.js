(()=>{
const still=()=>document.documentElement.hasAttribute('data-still')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const scripts={},runs=new WeakMap();
function load(file){
 return scripts[file]??=new Promise((resolve,reject)=>{
 const el=document.createElement('script');el.src='libs/'+file+'.js';el.onload=resolve;el.onerror=()=>{delete scripts[file];reject(Error('Reabra o Gestão com internet para carregar a ferramenta.'))};document.head.append(el)
 })
}
function enter(el,x=0,y=8,delay=0){
 if(!el||still()||!window.Motion)return false;
 runs.get(el)?.();
 const before=[el.style.translate,el.style.opacity];
 const a=Motion.animate(el,{opacity:[.12,1],translate:[x+'px '+y+'px','0px 0px']},{duration:.32,delay,ease:[.2,.8,.2,1]});
 const clear=()=>{if(runs.get(el)!==clear)return;runs.delete(el);a.cancel();
 if(['0px','0px 0px'].includes(el.style.translate))el.style.translate=before[0];
 if(el.style.opacity==='1')el.style.opacity=before[1]};
 runs.set(el,clear);a.then(clear,clear);return true
}
async function badge(target,mode='ok'){
 if(still()||!target)return;
 const original=target.textContent;
 try{
 await load('lottie_light.min');
 if(!target.isConnected||target.textContent!==original||still())return;
 const shape=(v,start,end,width)=>({ty:'gr',it:[
 {ty:'sh',ks:{a:0,k:{v,c:false,i:v.map(()=>[0,0]),o:v.map(()=>[0,0])}}},
 {ty:'st',c:{a:0,k:[.97,.74,.22,1]},o:{a:0,k:100},w:{a:0,k:width},lc:2,lj:2},
 {ty:'tm',s:{a:0,k:0},e:{a:1,k:[{t:start,s:[0],i:{x:[.2],y:[1]},o:{x:[.4],y:[0]}},{t:end,s:[100]}]},o:{a:0,k:0},m:1},
 {ty:'tr',p:{k:[0,0]},a:{k:[0,0]},s:{k:[100,100]},r:{k:0},o:{k:100}}]});
 const ring=Array.from({length:49},(_,i)=>[32+27*Math.sin(i*Math.PI/24),32-27*Math.cos(i*Math.PI/24)]);
 const shapes=[shape(ring,0,15,4),shape(mode==='file'?[[32,17],[32,42],[22,32],[32,42],[42,32]]:[[18,32],[28,42],[46,22]],8,22,6)];
 const el=document.createElement('span');el.setAttribute('aria-hidden','true');el.style.cssText='display:inline-block;width:25px;height:25px;vertical-align:middle;flex:none;margin-right:6px;line-height:0';
 target.prepend(el);
 const anim=lottie.loadAnimation({container:el,renderer:'svg',loop:false,autoplay:true,animationData:{v:'5.7.0',fr:30,ip:0,op:30,w:64,h:64,assets:[],layers:[{ty:4,ind:1,ip:0,op:30,st:0,sr:1,ks:{o:{k:100},p:{k:[0,0,0]},a:{k:[0,0,0]},r:{k:0},s:{k:[100,100,100]}},shapes}]}});
 const old=target.querySelector('i');if(old)old.hidden=true;
 setTimeout(()=>{anim.destroy();el.remove();if(old)old.hidden=false},3400)
 }catch(e){console.warn(e)}
}
function panel(title){
 const d=document.createElement('dialog');d.className='ds202';d.setAttribute('aria-label',title);
 d.innerHTML='<header><div><small>DAGNER　/　ESTÚDIO</small><h2></h2></div><button type="button" aria-label="Fechar">Fechar ×</button></header><section></section>';
 d.onkeydown=e=>e.stopPropagation();d.querySelector('h2').textContent=title;d.querySelector('button').onclick=()=>d.close();
 document.body.append(d);d.showModal();enter(d);d.onclose=()=>d.remove();return d
}
for(const evt of ['ds-session-end','ds-session122'])window.addEventListener(evt,()=>document.querySelectorAll('dialog.ds202').forEach(d=>d.close()));
function feed(list){
 const d=panel('Prévia do feed'),s=d.querySelector('section');
 s.innerHTML='<p>Simulação em três colunas · Mais recentes primeiro. Toque para abrir.</p><div class="grid202"></div>';
 if(!list.length)s.textContent='Nenhuma publicação neste período.';
 for(const item of list){
 const b=document.createElement('button');b.textContent='Sem imagem';b.title=item.date;
 if(item.src){const im=new Image();im.src=item.src;im.alt=item.date;im.loading='lazy';b.replaceChildren(im);b.onclick=()=>review(item.src)}
 else b.disabled=true;
 s.lastElementChild.append(b)
 }
}
function review(src,other='',save=null,notes=[]){
 const d=panel(other?'Comparar versões':save?'Indicar ajuste':'Revisar arte'),s=d.querySelector('section'),q=id=>s.querySelector('.'+id);
 s.innerHTML='<p role="status">Abrindo imagem…</p>';
 const im=new Image(),second=new Image();im.referrerPolicy=second.referrerPolicy='no-referrer';im.src=src;if(other)second.src=other;
 const session210=session122;
 const digest210=save||other?null:crypto.subtle?.digest('SHA-256',new TextEncoder().encode(src));
 Promise.all([load('konva.min'),im.decode(),other?second.decode():null,digest210]).then(([,a,b,hash])=>{
 const key210=hash?'k'+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join(''):null;
 if(!d.open)return;
 s.innerHTML='<div class="tools202"><select class="tool" aria-label="Ferramenta"><option value="pen">Desenhar</option><option value="circle">Círculo</option><option value="arrow">Seta</option><option value="pin">Ponto</option></select><input class="ink" aria-label="Cor" type="color" value="#ffbf36"><button class="undo">Desfazer</button><label>Zoom <input class="zoom" type="range" min="100" max="300" step="10" value="100"></label><button class="pan" aria-pressed="false">Mover</button></div><div class="viewport"><div class="paper"><div class="draw202"></div></div></div><label class="split">A / B <input aria-label="Divisor entre versões" type="range" value="50"></label><p class="help202" role="status"></p><div class="tools202 bottom202"></div>';
 const paper=q('paper'),view=q('viewport'),draw=q('draw202'),help=q('help202'),bottom=q('bottom202');
 const W=im.naturalWidth,H=im.naturalHeight;paper.prepend(im);
 const K=window.Konva,stage=new K.Stage({container:draw,width:1,height:1}),layer=new K.Layer({listening:false});stage.add(layer);
 let moving=false,active=null,stack=[],ratio=1;
 const resize=()=>{
 const z=+q('zoom').value/100;
 ratio=Math.min((view.clientWidth-3)/W,(view.clientHeight-3)/H)*z;
 if(ratio<=0)return;
 paper.style.width=W*ratio+'px';paper.style.height=H*ratio+'px';stage.size({width:W*ratio,height:H*ratio});stage.scale({x:ratio,y:ratio});layer.batchDraw()
 };
 const ro=new ResizeObserver(resize);ro.observe(view);q('zoom').oninput=resize;resize();
 d.addEventListener('close',()=>{ro.disconnect();stage.destroy()},{once:true});
 if(other){
 paper.insertBefore(second,draw);second.style.clipPath='inset(0 0 0 50%)';const divider=document.createElement('i');paper.append(divider);
 q('split').querySelector('input').oninput=e=>{divider.style.left=e.target.value+'%';second.style.clipPath='inset(0 0 0 '+e.target.value+'%)'};
 help.textContent='A à esquerda, B à direita. Arraste o divisor abaixo. O zoom vale para as duas imagens.';
 }else q('split').remove();
 const size=Math.max(1.5,Math.min(W,H)*.009);
 function mode(on){moving=on;draw.style.pointerEvents=on?'none':'auto';q('pan').setAttribute('aria-pressed',on);view.style.cursor=on?'grab':'crosshair'}
 q('pan').onclick=()=>mode(!moving);q('tool').onchange=()=>mode(false);
 let grab;view.onpointerdown=e=>{if(moving&&e.pointerType==='mouse'){view.setPointerCapture(e.pointerId);grab=[e.clientX+view.scrollLeft,e.clientY+view.scrollTop]}};
 view.onpointermove=e=>{if(grab&&moving){view.scrollLeft=grab[0]-e.clientX;view.scrollTop=grab[1]-e.clientY}};view.onlostpointercapture=()=>grab=null;
 if(other){mode(true);q('pan').disabled=true;for(const k of ['ink','tool','undo'])q(k).remove();return}
 const xy=e=>{const r=paper.getBoundingClientRect();return [Math.max(0,Math.min(W,(e.clientX-r.left)/ratio)),Math.max(0,Math.min(H,(e.clientY-r.top)/ratio))]};
 for(const [idx,p] of notes.entries()){
 const x=W*p.x/100,y=H*p.y/100;
 const sizeHint=String(p.text).match(/círculo (\d{1,3})%/),arrowHint=String(p.text).match(/seta (\d{1,3})%, (\d{1,3})%/);
 if(sizeHint)layer.add(new K.Circle({x,y,radius:W*Number(sizeHint[1])/100,stroke:'#ffbf36',strokeWidth:size}));
 if(arrowHint)layer.add(new K.Arrow({points:[W*Number(arrowHint[1])/100,H*Number(arrowHint[2])/100,x,y],stroke:'#ffbf36',fill:'#ffbf36',strokeWidth:size,pointerWidth:size*3,pointerLength:size*3}));
 layer.add(new K.Circle({x,y,radius:size*3,fill:'#ffbf36',stroke:'#161616',strokeWidth:size*.35}),new K.Text({x:x-size*3,y:y-size*1.55,width:size*6,align:'center',text:String(idx+1),fontSize:size*3.2,fill:'#111'}));
 }
 const stack210=el=>{const a=el.node;return {type:el.type,color:a.stroke(),xy:el.type==='pin'||el.type==='circle'?[a.x(),a.y(),a.radius()]:a.points().map(Math.round)}};
 let persist210=()=>{};
 if(!save&&key210){
 const toolbar=q('tools202'),history=document.createElement('select'),notice=document.createElement('small');
 history.setAttribute('aria-label','Histórico de marcações');toolbar.append(history);s.insertBefore(notice,bottom);
 const read=()=>DS130.get('pro',{}).draw210?.[key210]||[];
 function refreshHistory(){
 history.replaceChildren(new Option('Histórico de desenhos',''));
 read().forEach((v,i)=>history.add(new Option(new Date(v.time).toLocaleString('pt-BR')+' · '+v.lines.length+' marcas',String(i))))
 }
 function restore(v){
 if(!v||v.w!==W||v.h!==H)return;
 for(const a of stack)a.node.destroy();stack=[];
 for(const item of v.lines){
 const {type,color,xy}=item;if(!Array.isArray(xy)||!xy.every(Number.isFinite)||!/^#[a-f0-9]{6}$/i.test(color))continue;
 const base={stroke:color,strokeWidth:size,lineCap:'round',lineJoin:'round',points:xy};
 const node=type==='pin'||type==='circle'?new K.Circle({x:xy[0],y:xy[1],radius:xy[2],stroke:color,strokeWidth:size,fill:type==='pin'?color:undefined}):type==='arrow'?new K.Arrow({...base,fill:color,pointerWidth:size*3,pointerLength:size*3}):new K.Line(base);
 layer.add(node);stack.push({node,type})
 }
 layer.batchDraw()
 }
 refreshHistory();if(read()[0]){restore(read()[0]);notice.textContent='Última edição recuperada.'}
 persist210=()=>{
 if(!d.open||session210!==session122)return;
 const p=DS130.get('pro',{}),v={time:Date.now(),lines:stack.map(stack210),w:W,h:H};
 if(JSON.stringify(v).length>95000){notice.textContent='Desenho grande demais para sincronizar. Baixe o PNG.';return}
 const saved=DS130.save('pro',{...p,draw210:{...p.draw210,[key210]:[v,...read()].slice(0,5)}});
 notice.textContent=saved?'Desenho salvo neste aparelho. Confira Nuvem Pro para o envio.':'Falha ao salvar. Baixe uma cópia em PNG.';refreshHistory()
 };
 history.onchange=()=>{if(history.value==='')return;restore(read()[+history.value]);persist210()};
 }


 draw.onpointerdown=e=>{
 if(active||moving||e.button!==0||!e.isPrimary)return;
 const [x,y]=xy(e),type=q('tool').value,stroke=q('ink').value;
 const base={stroke,strokeWidth:size,lineCap:'round',lineJoin:'round',points:[x,y,x+.1,y+.1]};
 const node=type==='pin'||type==='circle'?new K.Circle({x,y,radius:size*2,stroke,strokeWidth:size,fill:type==='pin'?stroke:undefined}):type==='arrow'?new K.Arrow({...base,fill:stroke,pointerWidth:size*3,pointerLength:size*3}):new K.Line(base);
 layer.add(node);draw.setPointerCapture(e.pointerId);active={node,x,y,type,id:e.pointerId};stack.push(active)
 };
 draw.onpointermove=e=>{
 if(!active||active.id!==e.pointerId)return;
 const {node,x,y,type}=active,[a,b]=xy(e);
 if(type==='circle')node.radius(Math.max(size*2,Math.hypot(a-x,b-y)));
 if(type==='pen')node.points(node.points().concat([a,b]));
 if(type==='arrow'){node.points([x,y,a,b]);active.end=[a,b]}
 };
 draw.onlostpointercapture=draw.onpointerup=draw.onpointercancel=()=>{if(active){active=null;persist210()}};
 q('undo').onclick=()=>{if(stack.length){stack.pop().node.destroy();active=null;persist210()}};
 if(save){
 q('tool').value='pin';q('tool').options[0].remove();help.textContent='Marque o local. O comentário receberá a posição do ponto, centro do círculo ou ponta da seta. Informe seu nome para identificar a solicitação.';
 bottom.innerHTML='<input class="author210" maxlength="50" placeholder="Seu nome" aria-label="Seu nome"><input class="note" maxlength="180" placeholder="Ex. Corrigir o preço" aria-label="Ajuste"><button class="gold">Incluir no comentário</button>';
 bottom.lastChild.onclick=()=>{
 if(!stack.length||!q('note').value.trim()){help.textContent='Marque a imagem e descreva o ajuste.';return}
 const coords=stack.map(p=>{const [x,y]=p.end||[p.x,p.y];return Math.round(x*100/W)+'%, '+Math.round(y*100/H)+'%'});const author=q('author210').value.trim().replace(/[\r\n\[\]]/g,'');
 const details=stack.map(p=>p.type==='circle'?'círculo '+Math.round(100*p.node.radius()/W)+'%':p.type==='arrow'?'seta '+Math.round(p.x*100/W)+'%, '+Math.round(p.y*100/H)+'%':'ponto');
 save(coords,(author||'Não identificado')+' · '+q('note').value.trim(),details);d.close()
 };return
 }
 help.textContent='Até 5 versões do desenho por imagem. Abra a mesma imagem para recuperar. Corte e marca-d’água ficam apenas no PNG.';
 bottom.innerHTML='<select class="crop" aria-label="Corte central"><option value="0">Original</option><option value="1">Quadrado</option><option value="0.8">Feed 4 × 5</option><option value="0.5625">Story 9 × 16</option></select><input class="water" maxlength="50" placeholder="Marca-d’água em texto" aria-label="Marca-d’água"><button class="gold">Baixar PNG</button>';
 const mask=document.createElement('div');mask.className='mask202';paper.append(mask);
 const crop=()=>{const a=+q('crop').value||W/H,w=Math.min(W,H*a),h=w/a;mask.style.inset=((H-h)*50/H)+'% '+((W-w)*50/W)+'%';return [(W-w)/2,(H-h)/2,w,h]};
 q('crop').onchange=crop;q('water').oninput=e=>mask.textContent=e.target.value;
 bottom.lastChild.onclick=async()=>{
 try{
 let source=im;
 if(/^https?:/i.test(src)){source=new Image();source.crossOrigin='anonymous';source.referrerPolicy='no-referrer';source.src=src;await source.decode()}
 const [x,y,w,h]=crop(),out=document.createElement('canvas');out.width=Math.round(w);out.height=Math.round(h);
 const ctx=out.getContext('2d');ctx.drawImage(source,x,y,w,h,0,0,w,h);ctx.drawImage(layer.toCanvas({pixelRatio:1/ratio}),-x,-y,W,H);
 ctx.font='bold '+Math.max(10,w*.04)+'px sans-serif';ctx.textAlign='right';ctx.fillStyle='#fffd';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.fillText(q('water').value,w*.96,h-w*.04,w*.92);
 out.toBlob(b=>{if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='Dagner-revisao.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)},'image/png')
 }catch{help.textContent='Exportação bloqueada ou imagem muito grande. Abra o arquivo local pelo Estúdio.'}
 }
 }).catch(e=>{s.textContent='Não foi possível carregar o editor ou a imagem. Verifique a conexão e o link.';console.warn(e)})
}
function chart(box,total){
 const n=box.querySelector('.total123 strong'),old=+(box.dataset.prev202||0);box.dataset.prev202=total;
 if(!n||still()||!window.Motion||!box.offsetWidth)return;
 if(old!==total)Motion.animate(old,total,{duration:.45,ease:'easeOut',onUpdate:v=>{if(n.isConnected)n.textContent=Math.round(v)}});
 if(!window.DS203)box.querySelectorAll('.plot123 button span i').forEach((b,i)=>enter(b,0,6,i*.032))
}
window.DS202={enter,badge,feed,review,chart};
})();
