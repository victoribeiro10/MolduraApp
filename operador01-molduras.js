// EntreClicks | Galeria completa de molduras — Operador 01
// Todas as operações são restritas ao EVENTO_B e ao Supabase do Operador 01.
(()=>{
 const $=id=>document.getElementById(id);
 let lista=[],arquivo=null,edit=null,dim={w:0,h:0},drag=null;
 const aviso=(t,tipo='info')=>{const el=$('molduraFeedback');if(el){el.textContent=t;el.className='moldura-feedback '+tipo;el.hidden=false;}if(typeof mensagem==='function')mensagem(t);};
 async function request(fd){
  const {data:{session}}=await sb.auth.getSession();if(!session)throw Error('Sessão expirada. Entre novamente.');
  fd.set('evento_id',EVENTO_B);const c=new AbortController(),tm=setTimeout(()=>c.abort(),45000);
  try{const r=await fetch(frameAPI,{method:'POST',headers:{authorization:'Bearer '+session.access_token},body:fd,signal:c.signal});const d=await r.json().catch(()=>({error:'Resposta inválida do servidor.'}));if(!r.ok||!d.ok)throw Error(d.error||'Falha HTTP '+r.status);return d;}
  catch(e){if(e.name==='AbortError')throw Error('O envio excedeu 45 segundos. Verifique a conexão e tente novamente.');throw e;}finally{clearTimeout(tm);}
 }
 async function carregar(){
  const {data,error}=await sb.from('molduras_evento').select('*').eq('evento_id',EVENTO_B).order('created_at',{ascending:false});
  if(error)throw error;lista=data||[];$('totalMoldurasGaleria').textContent=lista.length;desenhar();
 }
 function desenhar(){
  const root=$('galeriaMolduras');root.replaceChildren();
  if(!lista.length){root.innerHTML='<div class="moldura-empty">Nenhuma moldura cadastrada neste evento.<br>Clique em “Adicionar nova moldura” para começar.</div>';return;}
  lista.forEach(f=>{
   const ativa=f.moldura_url===evento?.moldura_url,card=document.createElement('article');card.className='moldura-card';
   const img=new Image();img.src=f.moldura_url;img.alt=f.nome;img.loading='lazy';img.onerror=()=>{img.classList.add('broken');img.alt='Arquivo não encontrado';};
   const info=document.createElement('div');info.className='moldura-card-info';
   const nome=document.createElement('strong');nome.textContent=f.nome;
   const data=document.createElement('small');data.textContent=f.created_at?new Date(f.created_at).toLocaleDateString('pt-BR'):'';
   const status=document.createElement('span');status.className='moldura-status '+(ativa?'active':'');status.textContent=ativa?'MOLDURA ATIVA':'DISPONÍVEL';info.append(nome,data,status);
   const actions=document.createElement('div');actions.className='moldura-card-actions';
   const use=document.createElement('button');use.className='moldura-btn primary';use.textContent=ativa?'Ativa':'Ativar';use.disabled=ativa;
   use.onclick=async()=>{use.disabled=true;try{const fd=new FormData();fd.set('acao','ativar');fd.set('moldura_id',f.id);await request(fd);await atualizarEventoB();await carregar();aviso('Moldura ativada no Evento B!','success');}catch(e){aviso(e.message,'error');use.disabled=false;}};
   const adj=document.createElement('button');adj.className='moldura-btn';adj.textContent='Ajustar janela';adj.onclick=()=>abrirEditor(f);
   const del=document.createElement('button');del.className='moldura-btn danger';del.textContent='Excluir';del.disabled=ativa;del.onclick=async()=>{if(!confirm('Excluir “'+f.nome+'” somente do Evento B?'))return;del.disabled=true;try{const fd=new FormData();fd.set('acao','excluir');fd.set('moldura_id',f.id);await request(fd);await carregar();aviso('Moldura excluída do Evento B.','success');}catch(e){aviso(e.message,'error');del.disabled=false;}};
   actions.append(use,adj,del);card.append(img,info,actions);root.append(card);
  });
 }
 async function atualizarEventoB(){
  const {data,error}=await sb.from('eventos_operacao').select('*').eq('id',EVENTO_B).single();if(error)throw error;evento=data;
  $('molduraMini').replaceChildren();if(data.moldura_url){const im=new Image();im.src=data.moldura_url;im.alt='Moldura ativa';im.style.cssText='width:100%;height:100%;object-fit:contain';$('molduraMini').append(im);}
  $('molduraNomeAtiva').textContent=lista.find(f=>f.moldura_url===data.moldura_url)?.nome||'—';
  $('molduraInfoTxt').textContent=data.moldura_url?'Janela: '+[data.janela_x,data.janela_y,data.janela_largura,data.janela_altura].join(' · '):'Nenhuma moldura ativa';
 }
 window.abrirModalGaleria=async()=>{ $('modalGaleriaMolduras').classList.add('ativo');document.body.style.overflow='hidden';$('molduraFeedback').hidden=true;$('galeriaMolduras').innerHTML='<div class="moldura-empty">Carregando galeria...</div>';try{await carregar();}catch(e){aviso('Erro ao carregar galeria: '+e.message,'error');}};
 window.fecharModalGaleria=()=>{$('modalGaleriaMolduras').classList.remove('ativo');document.body.style.overflow='';};
 window.abrirModalAdicionarMoldura=()=>{window.fecharModalGaleria();arquivo=null;$('nomeNovaMoldura').value='';$('inputNovaMoldura').value='';$('uploadPreview').textContent='Clique para selecionar um PNG com o centro transparente';$('molduraUploadFeedback').hidden=true;$('btnSalvarNovaMoldura').disabled=true;$('modalAdicionarMoldura').classList.add('ativo');document.body.style.overflow='hidden';};
 window.fecharModalAdicionarMoldura=()=>{$('modalAdicionarMoldura').classList.remove('ativo');document.body.style.overflow='';};
 const migrar=$('btnMigrarMolduras');if(migrar)migrar.onclick=async()=>{migrar.disabled=true;migrar.textContent='Copiando arquivos...';try{const fd=new FormData();fd.set('acao','migrar_legadas');const result=await request(fd);await atualizarEventoB();await carregar();const faltam=(result.indisponiveis||[]);aviso(result.copiadas+' moldura(s) antiga(s) copiada(s) para o armazenamento do Evento B.'+(faltam.length?' Arquivos indisponíveis para '+faltam.join(', ')+'.':' Todas as referências antigas encontradas foram copiadas.'),'success');}catch(e){aviso(e.message,'error');}finally{migrar.disabled=false;migrar.textContent='Copiar molduras antigas disponíveis';}};
 $('inputNovaMoldura').accept='image/png';
 $('inputNovaMoldura').addEventListener('change',()=>{
  const f=$('inputNovaMoldura').files?.[0];arquivo=null;$('molduraUploadFeedback').hidden=true;
  if(!f){$('btnSalvarNovaMoldura').disabled=true;return;}
  if(f.type!=='image/png'||f.size>8*1024*1024){$('molduraUploadFeedback').textContent=f.type!=='image/png'?'A moldura precisa estar em PNG para preservar a transparência.':'O limite de envio é 8 MB.';$('molduraUploadFeedback').hidden=false;$('btnSalvarNovaMoldura').disabled=true;return;}
  arquivo=f;const url=URL.createObjectURL(f);$('uploadPreview').innerHTML='<img src="'+url+'" alt="Prévia"><small>'+f.name+' · '+(f.size/1048576).toFixed(1)+' MB</small>';$('btnSalvarNovaMoldura').disabled=!$('nomeNovaMoldura').value.trim();
 });
 $('nomeNovaMoldura').addEventListener('input',()=>$('btnSalvarNovaMoldura').disabled=!(arquivo&&$('nomeNovaMoldura').value.trim()));
 async function limitesTransparencia(file){
  const b=await createImageBitmap(file);try{const c=document.createElement('canvas');c.width=b.width;c.height=b.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);const p=x.getImageData(0,0,c.width,c.height).data;let a=c.width,d=c.height,r=-1,s=-1;for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++)if(p[(y*c.width+xx)*4+3]<15){a=Math.min(a,xx);d=Math.min(d,y);r=Math.max(r,xx);s=Math.max(s,y);}if(r<0)throw Error('O PNG não possui área transparente. Exporte a moldura com o centro vazado.');if(r-a<19||s-d<19)throw Error('A área transparente encontrada é muito pequena. Confira o arquivo.');return{janela_x:a,janela_y:d,janela_largura:r-a+1,janela_altura:s-d+1};}finally{b.close?.();}
 }
 window.salvarNovaMoldura=async()=>{
  const nome=$('nomeNovaMoldura').value.trim(),btn=$('btnSalvarNovaMoldura');if(!arquivo||!nome)return aviso('Informe o nome e selecione um PNG.','error');
  btn.disabled=true;btn.textContent='Enviando...';$('molduraUploadFeedback').hidden=true;
  try{const box=await limitesTransparencia(arquivo),fd=new FormData();fd.set('acao','adicionar');fd.set('nome',nome);fd.set('arquivo',arquivo);Object.entries(box).forEach(([k,v])=>fd.set(k,String(v)));await request(fd);window.fecharModalAdicionarMoldura();await carregar();aviso('Moldura cadastrada no armazenamento independente do Evento B!','success');}
  catch(e){$('molduraUploadFeedback').textContent=e.message;$('molduraUploadFeedback').hidden=false;aviso(e.message,'error');}
  finally{btn.textContent='Adicionar à galeria';btn.disabled=!(arquivo&&$('nomeNovaMoldura').value.trim());}
 };
 function abrirEditor(f){
  edit=f;$('editorFrameTitle').textContent='Ajustar janela — '+f.nome;const im=$('editorFrameImage');im.onload=()=>{dim={w:im.naturalWidth,h:im.naturalHeight};retangulo(f.janela_x,f.janela_y,f.janela_largura,f.janela_altura);};im.src=f.moldura_url;
  $('editorX').value=f.janela_x;$('editorY').value=f.janela_y;$('editorW').value=f.janela_largura;$('editorH').value=f.janela_altura;$('modalEditorMoldura').classList.add('ativo');document.body.style.overflow='hidden';
 }
 function retangulo(x,y,w,h){
  if(!dim.w)return;const st=$('editorStage'),scale=Math.min((st.clientWidth-24)/dim.w,(st.clientHeight-24)/dim.h),ox=(st.clientWidth-dim.w*scale)/2,oy=(st.clientHeight-dim.h*scale)/2,r=$('editorSelection');
  r.style.left=ox+x*scale+'px';r.style.top=oy+y*scale+'px';r.style.width=w*scale+'px';r.style.height=h*scale+'px';r.dataset.scale=scale;
 }
 function campos(x,y,w,h){$('editorX').value=Math.round(x);$('editorY').value=Math.round(y);$('editorW').value=Math.round(w);$('editorH').value=Math.round(h);retangulo(x,y,w,h);}
 ['editorX','editorY','editorW','editorH'].forEach(id=>$(id).addEventListener('input',()=>{const v=['editorX','editorY','editorW','editorH'].map(k=>Number($(k).value));if(v.every(Number.isFinite)&&v[2]>0&&v[3]>0)retangulo(...v);}));
 $('editorSelection').addEventListener('pointerdown',e=>{if(!edit)return;const h=e.target.closest('[data-handle]');drag={resize:!!h,x:e.clientX,y:e.clientY,fx:+$('editorX').value,fy:+$('editorY').value,fw:+$('editorW').value,fh:+$('editorH').value,scale:+$('editorSelection').dataset.scale};$('editorSelection').setPointerCapture(e.pointerId);e.preventDefault();});
 $('editorSelection').addEventListener('pointermove',e=>{if(!drag)return;const d=drag,dx=(e.clientX-d.x)/d.scale,dy=(e.clientY-d.y)/d.scale;if(d.resize)campos(d.fx,d.fy,Math.max(20,Math.min(dim.w-d.fx,d.fw+dx)),Math.max(20,Math.min(dim.h-d.fy,d.fh+dy)));else campos(Math.max(0,Math.min(dim.w-d.fw,d.fx+dx)),Math.max(0,Math.min(dim.h-d.fh,d.fy+dy)),d.fw,d.fh);});
 $('editorSelection').addEventListener('pointerup',()=>drag=null);$('editorSelection').addEventListener('pointercancel',()=>drag=null);
 function campos(x,y,w,h){$('editorX').value=Math.round(x);$('editorY').value=Math.round(y);$('editorW').value=Math.round(w);$('editorH').value=Math.round(h);retangulo(x,y,w,h);}
 window.fecharEditorMoldura=()=>{$('modalEditorMoldura').classList.remove('ativo');document.body.style.overflow='';edit=null;};
 window.salvarAjusteMoldura=async()=>{if(!edit)return;const v=['editorX','editorY','editorW','editorH'].map(k=>Number($(k).value));if(!v.every(Number.isSafeInteger)||v[0]<0||v[1]<0||v[2]<=0||v[3]<=0||v[0]+v[2]>dim.w||v[1]+v[3]>dim.h)return aviso('A janela precisa ficar dentro dos limites da imagem.','error');const b=$('btnSalvarAjusteMoldura');b.disabled=true;try{const fd=new FormData();fd.set('acao','ajustar');fd.set('moldura_id',edit.id);['janela_x','janela_y','janela_largura','janela_altura'].forEach((k,i)=>fd.set(k,String(v[i])));await request(fd);await atualizarEventoB();await carregar();window.fecharEditorMoldura();aviso('Ajuste salvo no Evento B.','success');}catch(e){aviso(e.message,'error');}finally{b.disabled=false;}};
})();
