import {duplicateLayer,alignLayer} from './composition-layout.js';
const copy=value=>JSON.parse(JSON.stringify(value)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const clamp=(value,min,max)=>Math.max(min,Math.min(max,Math.round(value)));
export function mountCompositionEditor({container,preview,onChange}){
 container.id='customLayers';container.tabIndex=-1;container.classList.add('composition-editor');
 container.innerHTML=`<h3>Capas de tu composición</h3><p class="composition-help">Selecciona una capa aquí o en el lienzo. Arrástrala para moverla y usa su esquina para cambiar el tamaño.</p><div class="composition-tools"><button type="button" class="secondary" data-layer-add-text>Añadir texto</button><button type="button" class="secondary" data-layer-add-image>Añadir imagen PNG</button></div><div class="composition-images" hidden><label>Imágenes de tu biblioteca<select data-layer-image-choice><option value="">Cargando imágenes…</option></select></label><div class="composition-tools"><button type="button" class="secondary" data-layer-use-image>Añadir imagen elegida</button><button type="button" class="secondary" data-layer-upload>Subir PNG</button></div><input type="file" accept="image/png,.png" data-layer-file hidden><p class="composition-help">PNG de hasta 2 MB. La imagen queda en tu biblioteca local.</p></div><div class="composition-history"><button type="button" class="secondary" data-layer-undo>Deshacer</button><button type="button" class="secondary" data-layer-redo>Rehacer</button><span data-layer-count></span></div><div data-layer-list class="composition-layer-list" role="group" aria-label="Capas de la composición"></div><p data-layer-empty class="composition-help">Añade una capa para empezar.</p><div data-layer-properties></div><p data-layer-status role="status" aria-live="polite" class="composition-help"></p>`;
 const get=selector=>container.querySelector(selector),list=get('[data-layer-list]'),properties=get('[data-layer-properties]');
 let layers=[],initialized=false,active=false,selected=null,undo=[],redo=[],gesture=null,uploading=false,generation=0,images=[],moveFrame=0;
 function status(text,error=false){get('[data-layer-status]').textContent=text;get('[data-layer-status]').classList.toggle('composition-error',error);}
 function stopMotion(){if(moveFrame){cancelAnimationFrame(moveFrame);moveFrame=0;}if(gesture){try{preview.releasePointerCapture(gesture.pointer);}catch{}gesture=null;}}
 function current(){return layers.find(layer=>layer.id===selected);}
 function controls(){const duplicate=get('[data-layer-duplicate]');if(duplicate)duplicate.disabled=layers.length>=20||uploading;get('[data-layer-undo]').disabled=!undo.length||uploading;get('[data-layer-redo]').disabled=!redo.length||uploading;get('[data-layer-add-text]').disabled=layers.length>=20||uploading;get('[data-layer-add-image]').disabled=layers.length>=20||uploading;get('[data-layer-use-image]').disabled=!get('[data-layer-image-choice]').value||layers.length>=20||uploading;get('[data-layer-upload]').disabled=uploading||layers.length>=20;get('[data-layer-count]').textContent=layers.length+' / 20 capas';get('[data-layer-empty]').hidden=layers.length>0;}
 function remember(before){if(same(before,layers))return;undo.push(before);if(undo.length>20)undo.shift();redo=[];controls();}
 function emit(){onChange();refresh();controls();}
 function mutate(change){const before=copy(layers);change();remember(before);renderPanel();emit();}
 function addLayer(layer){if(layers.length>=20)return;initialized=true;mutate(()=>{layers.push(layer);selected=layer.id;});status('Capa añadida. Guarda el widget para aplicarla a tu fuente.');}
 function common(type,name){return {id:'layer-'+crypto.randomUUID(),type,name,x:40,y:40,width:type==='text'?400:200,height:type==='text'?100:200,rotation:0,opacity:100,hidden:false};}
 function textLayer(){return {...common('text','Texto '+(layers.length+1)),binding:'text',text:'Tu texto aquí',color:'#cbd0f5',fontSize:40,fontWeight:600,align:'left',fontFamily:'inter'};}
 function renderList(){list.replaceChildren(...[...layers].reverse().map(layer=>{const button=document.createElement('button');button.type='button';button.className='composition-layer';button.textContent=layer.name+(layer.hidden?' · Oculta':'');button.setAttribute('aria-pressed',String(layer.id===selected));button.onclick=()=>{selected=layer.id;renderPanel();refresh();};return button;}));}
 function label(text,input){const holder=document.createElement('label'),name=document.createElement('span');name.textContent=text;holder.append(name,input);return holder;}
 function field(title,key,type='text',options={}){
  const layer=current(),input=document.createElement(type==='textarea'?'textarea':type==='select'?'select':'input');if(input.tagName==='INPUT')input.type=type;
  if(type==='select')for(const [value,name]of options.choices){const option=document.createElement('option');option.value=value;option.textContent=name;input.append(option);}
  for(const [key,value]of Object.entries(options))if(key!=='choices')input.setAttribute(key,String(value));
  if(type==='checkbox')input.checked=!layer.hidden;else input.value=String(layer[key]??(key==='binding'?'text':''));
  let before=null;input.onfocus=()=>{before=copy(layers);};
  input.oninput=()=>{const target=current();if(!target)return;target[key]=type==='number'?(input.value===''?null:Number(input.value)):type==='checkbox'?!input.checked:type==='select'&&key==='fontWeight'?Number(input.value):input.value;emit();if(key==='name')renderList();};
  input.onchange=()=>{if(before){remember(before);before=copy(layers);}controls();};input.onblur=()=>{if(before)remember(before);before=null;};
  return label(title,input);
 }
 function action(text,fn){const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent=text;button.onclick=fn;return button;}
 function renderPanel(){
  const alignmentOpen=get('.composition-alignment')?.open??false;renderList();properties.replaceChildren();const layer=current();if(!layer){controls();return;}
  const heading=document.createElement('h4');heading.textContent='Editar capa';properties.append(heading,field('Nombre de la capa','name','text',{maxlength:80}));
  if(layer.type==='text'){
   properties.append(field('Contenido de la capa','binding','select',{choices:[['text','Texto fijo'],['comment','Último comentario'],['likes','Likes y meta de la sesión'],['ranking','Ranking de puntos']]}),field('Texto, título o mensaje de espera','text','textarea',{maxlength:500,rows:3}),field('Fuente','fontFamily','select',{choices:[['inter','Inter'],['rajdhani','Rajdhani'],['system','Sistema']]}));
   const appearance=document.createElement('div');appearance.className='composition-fields';appearance.append(field('Tamaño del texto','fontSize','number',{min:12,max:200,step:1}),field('Color del texto','color','color'));
   properties.append(appearance,field('Grosor','fontWeight','select',{choices:[[400,'Regular'],[600,'Seminegrita'],[700,'Negrita']]}),field('Alineación','align','select',{choices:[['left','Izquierda'],['center','Centro'],['right','Derecha']]}));
  }
  const geometry=document.createElement('div');geometry.className='composition-fields';
  for(const [title,key,min,max]of [['Posición horizontal','x',-1920,1920],['Posición vertical','y',-1080,1080],['Ancho','width',20,1920],['Alto','height',20,1080],['Giro · grados','rotation',-180,180],['Opacidad · %','opacity',0,100]])geometry.append(field(title,key,'number',{min,max,step:1}));
  properties.append(geometry,field('Capa visible','hidden','checkbox'));
  const duplicate=action('Duplicar capa',()=>{try{const result=duplicateLayer(layers,layer.id,'layer-'+crypto.randomUUID());mutate(()=>{layers=result.layers;selected=result.selected;});get('[data-layer-duplicate]')?.focus({preventScroll:true});status('Capa duplicada. Puedes moverla o editarla sin cambiar la original.'+(layer.hidden?' La copia también está oculta.':''));}catch(error){status(error.message,true);}});duplicate.dataset.layerDuplicate='';properties.append(duplicate);
  const alignment=document.createElement('details'),summary=document.createElement('summary'),help=document.createElement('p'),buttons=document.createElement('div');alignment.className='composition-alignment';summary.textContent='Alinear en el lienzo';help.className='composition-help';help.textContent='Coloca la caja de la capa respecto al lienzo, teniendo en cuenta su giro. No cambia el tamaño ni la alineación del texto.';buttons.className='composition-align-grid';
  alignment.open=alignmentOpen;
  for(const [value,title]of [['left','Borde izquierdo'],['center-x','Centro horizontal'],['right','Borde derecho'],['top','Borde superior'],['center-y','Centro vertical'],['bottom','Borde inferior']]){const button=action(title,()=>{try{const next=alignLayer(layer,{width:preview.offsetWidth,height:preview.offsetHeight},value);mutate(()=>Object.assign(layer,next));get('[data-layer-align="'+value+'"]')?.focus({preventScroll:true});status('Capa alineada: '+title.toLowerCase()+'. Guarda para actualizar la fuente.');}catch(error){status(error.message,true);}});button.dataset.layerAlign=value;buttons.append(button);}
  alignment.append(summary,help,buttons);properties.append(alignment);
  const order=document.createElement('div');order.className='composition-tools';order.append(action('Traer al frente',()=>mutate(()=>{layers=layers.filter(item=>item.id!==layer.id);layers.push(layer);})),action('Enviar al fondo',()=>mutate(()=>{layers=layers.filter(item=>item.id!==layer.id);layers.unshift(layer);})),action('Eliminar capa',()=>mutate(()=>{layers=layers.filter(item=>item.id!==layer.id);selected=layers.at(-1)?.id??null;})));properties.append(order);controls();
 }
 function refresh(){
  preview.querySelector('[data-composition-selection]')?.remove();if(!active)return;const layer=current();if(!layer||layer.hidden||![layer.x,layer.y,layer.width,layer.height,layer.rotation].every(Number.isFinite))return;
  const box=document.createElement('div');box.dataset.compositionSelection='';box.className='composition-selection';Object.assign(box.style,{left:layer.x+'px',top:layer.y+'px',width:layer.width+'px',height:layer.height+'px',transform:'rotate('+layer.rotation+'deg)'});
  box.tabIndex=0;box.setAttribute('role','group');box.setAttribute('aria-label','Mover '+layer.name+' con las teclas de dirección');
  box.onkeydown=event=>{if(event.target!==box||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();const step=event.shiftKey?10:1;mutate(()=>{layer.x=clamp(layer.x+(event.key==='ArrowRight'?step:event.key==='ArrowLeft'?-step:0),-1920,1920);layer.y=clamp(layer.y+(event.key==='ArrowDown'?step:event.key==='ArrowUp'?-step:0),-1080,1080);});preview.querySelector('[data-composition-selection]')?.focus({preventScroll:true});};
  const handle=document.createElement('button');handle.type='button';handle.dataset.compositionResize='';handle.setAttribute('aria-label','Cambiar tamaño de '+layer.name);handle.title='Arrastra para cambiar el tamaño; también puedes usar los campos Ancho y Alto';
  handle.onkeydown=event=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();const step=event.shiftKey?10:1;mutate(()=>{layer.width=clamp(layer.width+(event.key==='ArrowRight'?step:event.key==='ArrowLeft'?-step:0),20,1920);layer.height=clamp(layer.height+(event.key==='ArrowDown'?step:event.key==='ArrowUp'?-step:0),20,1080);});preview.querySelector('[data-composition-resize]')?.focus({preventScroll:true});};
  box.append(handle);preview.append(box);
 }
 preview.addEventListener('pointerdown',event=>{
  if(!active||uploading||event.button!==0)return;const resizing=event.target.closest('[data-composition-resize]'),hit=event.target.closest('[data-layer-id]');if(!resizing&&!hit)return;
  if(hit)selected=hit.dataset.layerId;const layer=current();if(!layer||layer.hidden)return;event.preventDefault();event.stopPropagation();renderPanel();refresh();
  const bounds=preview.getBoundingClientRect(),scaleX=bounds.width/preview.offsetWidth,scaleY=bounds.height/preview.offsetHeight;if(!scaleX||!scaleY)return;
  gesture={id:layer.id,pointer:event.pointerId,resize:Boolean(resizing),startX:event.clientX,startY:event.clientY,scaleX,scaleY,layer:copy(layer),before:copy(layers)};preview.setPointerCapture(event.pointerId);
 });
 preview.addEventListener('pointermove',event=>{
  if(!gesture||gesture.pointer!==event.pointerId)return;const layer=layers.find(item=>item.id===gesture.id);if(!layer)return;
  const original=gesture.layer,dx=(event.clientX-gesture.startX)/gesture.scaleX,dy=(event.clientY-gesture.startY)/gesture.scaleY;
  if(gesture.resize){const rad=original.rotation*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad),width=clamp(original.width+c*dx+s*dy,20,1920),height=clamp(original.height-s*dx+c*dy,20,1080),dw=width-original.width,dh=height-original.height;Object.assign(layer,{width,height,x:clamp(original.x+(c*dw-s*dh-dw)/2,-1920,1920),y:clamp(original.y+(s*dw+c*dh-dh)/2,-1080,1080)});}else Object.assign(layer,{x:clamp(original.x+dx,-1920,1920),y:clamp(original.y+dy,-1080,1080)});
  if(!moveFrame)moveFrame=requestAnimationFrame(()=>{moveFrame=0;emit();});
 });
 function finish(event,cancel=false){if(!gesture||gesture.pointer!==event.pointerId)return;const finished=gesture;gesture=null;if(moveFrame){cancelAnimationFrame(moveFrame);moveFrame=0;}if(cancel)layers=finished.before;else remember(finished.before);try{preview.releasePointerCapture(event.pointerId);}catch{}renderPanel();emit();}
 preview.addEventListener('pointerup',event=>finish(event));preview.addEventListener('pointercancel',event=>finish(event,true));
 get('[data-layer-add-text]').onclick=()=>addLayer(textLayer());
 async function loadImages(){try{const response=await fetch('/api/alerts/assets');if(!response.ok)throw Error('No se pudo cargar la biblioteca.');images=(await response.json()).filter(item=>item.kind==='image');const select=get('[data-layer-image-choice]');select.replaceChildren();if(!images.length){const option=document.createElement('option');option.value='';option.textContent='Todavía no hay imágenes PNG';select.append(option);}else for(const image of images){const option=document.createElement('option');option.value=image.id;option.textContent=image.name;select.append(option);}controls();}catch(error){status(error.message,true);}}
 get('[data-layer-add-image]').onclick=()=>{get('.composition-images').hidden=false;void loadImages();};get('[data-layer-image-choice]').onchange=controls;
 get('[data-layer-use-image]').onclick=()=>{const image=images.find(item=>item.id===get('[data-layer-image-choice]').value);if(image)addLayer({...common('image',image.name),imageId:image.id});};
 get('[data-layer-upload]').onclick=()=>get('[data-layer-file]').click();
 get('[data-layer-file]').onchange=async event=>{
  const file=event.target.files?.[0];if(!file||uploading)return;if(file.size>2*1024*1024||!file.size){status('Elige un PNG de hasta 2 MB.',true);event.target.value='';return;}if(!file.name.trim()||file.name.length>80){status('El nombre del archivo debe tener de 1 a 80 caracteres. Cámbialo antes de subirlo; no lo recortamos automáticamente.',true);event.target.value='';return;}
  const owner=generation;uploading=true;controls();status('Guardando imagen en tu biblioteca local…');
  try{const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let start=0;start<bytes.length;start+=8192)binary+=String.fromCharCode(...bytes.subarray(start,start+8192));const image=await post('alerts/assets/upload',{kind:'image',name:file.name,data:btoa(binary)});if(generation===owner&&active)addLayer({...common('image',image.name),imageId:image.id});else status('Imagen guardada en la biblioteca. Puedes elegirla en la composición actual.');await loadImages();}catch(error){status('No se añadió la imagen. '+error.message,true);}finally{uploading=false;event.target.value='';controls();}
 };
 get('[data-layer-undo]').onclick=()=>{if(!undo.length)return;redo.push(copy(layers));layers=undo.pop();if(!layers.some(layer=>layer.id===selected))selected=layers.at(-1)?.id??null;renderPanel();emit();};
 get('[data-layer-redo]').onclick=()=>{if(!redo.length)return;undo.push(copy(layers));layers=redo.pop();if(!layers.some(layer=>layer.id===selected))selected=layers.at(-1)?.id??null;renderPanel();emit();};
 return {read:()=>copy(layers),hasLayers:()=>initialized,get busy(){return uploading;},write(value){stopMotion();generation++;layers=Array.isArray(value)?copy(value):[];initialized=Array.isArray(value);selected=layers.at(-1)?.id??null;undo=[];redo=[];renderPanel();refresh();},activate(enabled){if(!enabled)stopMotion();active=enabled;container.hidden=!enabled;preview.classList.toggle('composition-editable',enabled);if(enabled&&!initialized){initialized=true;layers=[textLayer()];selected=layers[0].id;renderPanel();}refresh();controls();},refresh};
}
