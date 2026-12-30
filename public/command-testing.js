import {findTestReceipt} from './command-test-model.js';
export function mountCommandTesting(editor){
 const editPanel=el('commandForm').closest('.command-editor'),testPanel=el('commandTest').closest('.command-test-panel');
 const workspace=document.createElement('div');workspace.className='command-workspace';editPanel.before(workspace);workspace.append(editPanel,testPanel);testPanel.hidden=true;
 const open=document.createElement('button');open.type='button';open.className='secondary full command-test-open';open.textContent='Probar comando guardado';editPanel.querySelector('.inspector-heading').after(open);
 const hint=document.createElement('p');hint.className='field-help';open.after(hint);
 const back=document.createElement('button');back.type='button';back.className='secondary';back.textContent='← Volver a editar';testPanel.prepend(back);
 const title=testPanel.querySelector('h2');const scope=document.createElement('p');scope.className='field-help';scope.textContent='Prueba la versión guardada con puntos del simulador. Los juegos descuentan puntos de prueba. No se envía al chat de TikTok.';title.after(scope);
 const feedback=document.createElement('section');feedback.className='command-test-feedback';feedback.setAttribute('aria-label','Resultado de la prueba');feedback.setAttribute('aria-live','polite');feedback.setAttribute('role','status');el('commandTestHint').after(feedback);
 const resultTitle=document.createElement('strong'),resultText=document.createElement('p'),resultDetail=document.createElement('small');feedback.append(resultTitle,resultText,resultDetail);
 let activeRequest=null;
 function empty(){activeRequest=null;resultTitle.textContent='Resultado de esta prueba';resultText.textContent='Todavía no has probado este comando aquí.';resultDetail.textContent='';feedback.dataset.state='empty';}
 function sync(){const command=lastState?.commands?.find(item=>item.id===editingCommand);const paused=lastState?.bot?.enabled===false;open.disabled=!command||editor.dirty||editor.saving||paused;hint.textContent=paused?'El bot de comandos está pausado. Reanúdalo para probar.':!command?'Elige Editar en un comando guardado para probarlo aquí.':editor.dirty?'Guarda los cambios o descártalos antes de probar.':'Prueba '+command.trigger+' y consulta su resultado en este mismo espacio.';}
 open.onclick=()=>{sync();if(open.disabled)return;const command=lastState.commands.find(item=>item.id===editingCommand);title.textContent='Probar '+command.trigger;el('commandTestText').value=command.trigger;empty();editPanel.hidden=true;testPanel.hidden=false;el('commandTestUser').focus();};
 back.onclick=()=>{testPanel.hidden=true;editPanel.hidden=false;sync();open.focus();};
 const previousEdit=editCommand;editCommand=function(command){previousEdit(command);testPanel.hidden=true;editPanel.hidden=false;empty();sync();el('commandTrigger').focus();};
 const previousBotRender=renderCommands;renderCommands=function(state){previousBotRender(state);sync();};
 const observer=new MutationObserver(sync);observer.observe(editor.status,{childList:true,subtree:true,characterData:true,attributes:true});
 addEventListener('streamnest-command-test-feedback',event=>{const data=event.detail;if(data.stage==='start'){activeRequest=data.requestId;resultTitle.textContent=data.fund?'Sumando puntos de prueba…':'Probando comando…';resultText.textContent='';resultDetail.textContent='';feedback.dataset.state='loading';return;}
  if(data.requestId!==activeRequest)return;
  if(data.stage==='error'){resultTitle.textContent='No se pudo confirmar la prueba';resultText.textContent=data.message;resultDetail.textContent='Revisa el historial antes de repetir: la solicitud puede haberse procesado.';feedback.dataset.state='error';return;}
  if(data.fund){resultTitle.textContent='Likes de prueba enviados';resultText.textContent='Se enviaron 1,000 likes de prueba para '+data.name+'.';resultDetail.textContent='Los puntos otorgados siguen la configuración de Comunidad. No cambia puntos de TikTok.';feedback.dataset.state='success';return;}
  const result=findTestReceipt(data.state.commandHistory||[],data.before,{name:data.name,text:data.text,session:data.session});
  if(!result){resultTitle.textContent='Sin resultado identificado';resultText.textContent='No se pudo identificar un único resultado nuevo para este mensaje. Revisa que el comando exista y consulta Últimas ejecuciones.';resultDetail.textContent='El comentario de prueba puede sumar puntos según tu configuración.';feedback.dataset.state='empty';return;}
  resultTitle.textContent=(result.status==='success'?'Ejecutado':'No ejecutado')+' · '+result.trigger;resultText.textContent=result.message;resultDetail.textContent=result.userName+' · Costo '+result.cost+' · Saldo '+result.balanceAfter+' puntos de prueba';feedback.dataset.state=result.status==='success'?'success':'rejected';
 });empty();sync();
}
