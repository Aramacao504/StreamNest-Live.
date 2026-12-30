import {readSequence} from './action-sequence.js';
// Reuse the friendly message composer; serialize only at the storage boundary.
const rawValue=composerValue,rawLoad=loadComposer,rawPreview=previewAction;
let steps=[{kind:'response',message:'Hola {usuario}'}],selected=0,loading=false;
const box=document.createElement('fieldset');box.className='widget-menu-section';box.hidden=true;box.innerHTML=`<legend>PASOS DE LA ACCIÓN</legend><p class="field-help">De 1 a 5 pasos. Se muestran juntos, en este orden, en una sola notificación. El comando cobra una sola vez. No envía mensajes al chat de TikTok.</p><div id="sequenceSteps"></div><label>Qué hace el paso seleccionado<select id="sequenceStepKind"><option value="response">Mostrar un mensaje</option><option value="points">Mostrar sus puntos</option><option value="help">Listar comandos disponibles</option></select></label><button type="button" class="secondary full" id="sequenceAdd">+ Agregar paso</button><p id="sequenceStatus" class="field-help" role="status"></p>`;el('messageFields').before(box);
function active(){return el('actionKind').value==='sequence';}
function commit(){if(active()&&!loading&&steps[selected]&&steps[selected].kind!=='help')steps[selected].message=rawValue();}
function signal(){el('actionForm').dispatchEvent(new Event('input',{bubbles:true}));}
function paint(){
 el('sequenceSteps').replaceChildren(...steps.map((step,index)=>{
  const row=document.createElement('div');row.className='sequence-step';const edit=document.createElement('button');edit.type='button';edit.className='secondary full';edit.textContent=(index+1)+'. '+({response:'Mensaje',points:'Sus puntos',help:'Lista de comandos'}[step.kind]);edit.setAttribute('aria-pressed',String(index===selected));edit.onclick=()=>{commit();selected=index;loadStep();};row.append(edit);
  for(const [label,delta] of [['Subir',-1],['Bajar',1],['Quitar',0]]){const button=document.createElement('button');button.type='button';button.className='text-button';button.textContent=label;button.setAttribute('aria-label',label+' paso '+(index+1));button.disabled=delta===0?steps.length===1:index+delta<0||index+delta>=steps.length;button.onclick=()=>{commit();if(delta){[steps[index],steps[index+delta]]=[steps[index+delta],steps[index]];selected=index+delta;}else{steps.splice(index,1);selected=Math.min(selected,steps.length-1);}loadStep();signal();};row.append(button);}
  return row;
 }));el('sequenceAdd').disabled=steps.length>=5;el('sequenceStepKind').value=steps[selected].kind;
}
function loadStep(){loading=true;rawLoad(steps[selected]?.message||'');loading=false;paint();previewAction();}
composerValue=function(){if(!active())return rawValue();commit();return JSON.stringify({version:1,steps});};
loadComposer=function(text){
 box.hidden=!active();if(!active()){rawLoad(text);return;}
 try{steps=readSequence(text).steps;}catch{steps=[{kind:'response',message:'Hola {usuario}'},{kind:'points',message:'Tienes {puntos} puntos.'}];}selected=0;loadStep();
};
previewAction=function(){
 if(!active()){box.hidden=true;rawPreview();return;}
 box.hidden=false;commit();el('messageFields').hidden=steps[selected].kind==='help';el('actionMessageLabel').textContent='Mensaje del paso '+(selected+1);el('messageLength').textContent=rawValue().length+' / 500 caracteres en este paso';
 el('actionExample').textContent=steps.map((step,index)=>(index+1)+'. '+(step.kind==='help'?'Comandos: !puntos, !spin…':sampleMessage(step.message)||'Escribe el mensaje de este paso.')).join('\n');
 try{readSequence(JSON.stringify({version:1,steps}));el('sequenceStatus').textContent=steps.length+' de 5 pasos · Un solo resultado y costo por comando.';}catch(error){el('sequenceStatus').textContent=error.message;}
};
el('sequenceAdd').onclick=()=>{commit();if(steps.length>=5)return;steps.push({kind:'response',message:'Nuevo mensaje'});selected=steps.length-1;loadStep();signal();};
el('sequenceStepKind').onchange=()=>{commit();const kind=el('sequenceStepKind').value;steps[selected]={kind,message:kind==='help'?'':kind==='points'?'{usuario}, tienes {puntos} puntos.':'Hola {usuario}'};loadStep();signal();};
const previousPreview=previewAction;previewAction=function(){if(!active())el('actionMessageLabel').textContent='Mensaje';previousPreview();};
