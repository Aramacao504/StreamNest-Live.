const get=id=>document.getElementById(id),number=value=>Number(value).toLocaleString('es-HN');
const sourceLabel=value=>value==='simulator'?'Simulador':'TikTok';
const pendingKey='streamnest-points-adjustment-v1';
let selected=null,listOffset=0,historyOffset=0,listTotal=0,historyTotal=0,listBusy=false,historyBusy=false,adjustBusy=false,listRequest=0,historyRequest=0,searchTimer,policyDirty=false,policyBusy=false,policyRevision=0,policyLoaded=false,state=lastState,pending=null;
try{const saved=JSON.parse(sessionStorage.getItem(pendingKey)||'null');if(saved&&typeof saved.id==='string'&&['simulator','tiktok'].includes(saved.source)&&typeof saved.userId==='string'&&Number.isSafeInteger(saved.delta)&&Number.isSafeInteger(saved.expectedBalance)&&typeof saved.reason==='string'&&typeof saved.name==='string')pending=saved;}catch{}
function status(id,text,error=false){get(id).textContent=text;get(id).classList.toggle('community-error',error);}
function source(){return get('communitySource').value;}
function operationBody(){const amount=Number(get('pointAmount').value);return {id:crypto.randomUUID(),source:source(),userId:selected.userId,delta:get('pointDirection').value==='subtract'?-amount:amount,reason:get('pointReason').value.trim(),expectedBalance:selected.points,name:selected.name};}
function pendingBody(){const {name,...body}=pending;return body;}
function clearPending(){try{sessionStorage.removeItem(pendingKey);}catch{}pending=null;}
function controls(){
 const locked=Boolean(pending)||adjustBusy;
 for(const id of ['communitySource','communitySearch','communityRefresh'])get(id).disabled=locked;
 for(const button of get('communityParticipants').querySelectorAll('button'))button.disabled=locked;
 get('communityPrevious').disabled=locked||listBusy||listOffset===0;get('communityNext').disabled=locked||listBusy||listOffset+25>=listTotal;
 for(const id of ['pointDirection','pointAmount','pointReason'])get(id).disabled=!selected||locked;
 get('pointApply').disabled=!selected||locked;get('pointRetry').hidden=!pending;get('pointRetry').disabled=adjustBusy;
 get('movementPrevious').disabled=historyBusy||historyOffset===0;get('movementNext').disabled=historyBusy||historyOffset+25>=historyTotal;
 get('communitySelected').hidden=!selected;get('communitySelectPrompt').hidden=Boolean(selected);
 get('economySave').disabled=policyBusy||!policyLoaded||!policyDirty||Boolean(state?.economy&&policyRevision!==state.economy.revision);
 get('economyReload').disabled=policyBusy;
}
function showSelected(){
 if(selected){get('communityPersonName').textContent=selected.name;get('communityPersonBalance').textContent=number(selected.points)+' puntos';get('communityPersonSource').textContent=sourceLabel(source())+' · saldo acumulado';}
 controls();
}
async function loadParticipants(offset=listOffset){
 if(pending||adjustBusy)return;
 const request=++listRequest,requestedSource=source(),query=get('communitySearch').value.trim();listBusy=true;controls();status('communityListStatus','Buscando participantes…');
 try{
  const result=await post('community/list',{source:requestedSource,query,offset});if(request!==listRequest||requestedSource!==source())return;
  listOffset=result.offset;listTotal=result.total;get('communityParticipants').replaceChildren(...result.participants.map(person=>{
   const button=document.createElement('button'),name=document.createElement('span'),points=document.createElement('strong');button.type='button';button.className='community-person';name.textContent=person.name;points.textContent=number(person.points)+' pts';button.append(name,points);button.setAttribute('aria-pressed',String(selected?.userId===person.userId));button.setAttribute('aria-label','Ver puntos de '+person.name);button.onclick=()=>{if(pending||adjustBusy)return;selected=person;historyOffset=0;get('pointAmount').value='';get('pointReason').value='';status('pointStatus','');showSelected();for(const item of get('communityParticipants').querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===button));void loadHistory(0);};return button;
  }));
  const fresh=selected&&result.participants.find(person=>person.userId===selected.userId);if(fresh)selected=fresh;
  get('communityListEmpty').hidden=result.participants.length>0;get('communityListEmpty').textContent=query?'No hay participantes que coincidan con esa búsqueda.':'Todavía no hay participantes en '+sourceLabel(requestedSource)+'. Recibe eventos o usa el simulador para crear actividad.';
  get('communityPage').textContent=result.total?`${number(result.offset+1)}–${number(result.offset+result.participants.length)} de ${number(result.total)}`:'0 participantes';
  status('communityListStatus','Saldos de '+sourceLabel(requestedSource)+' actualizados.');showSelected();
 }catch(error){if(request===listRequest)status('communityListStatus','No se pudo cargar la comunidad. '+error.message,true);}finally{if(request===listRequest){listBusy=false;controls();}}
}
async function loadHistory(offset=historyOffset){
 if(!selected)return;const request=++historyRequest,requestedSource=source(),userId=selected.userId;historyBusy=true;controls();status('movementStatus','Cargando movimientos…');
 try{
  const result=await post('community/history',{source:requestedSource,userId,offset});if(request!==historyRequest||requestedSource!==source()||userId!==selected?.userId)return;
  historyOffset=result.offset;historyTotal=result.total;
  get('communityMovements').replaceChildren(...result.movements.map(movement=>{
   const row=document.createElement('li'),copy=document.createElement('div'),reason=document.createElement('strong'),detail=document.createElement('small'),delta=document.createElement('b'),date=new Date(movement.createdAt);reason.textContent=movement.reason;detail.textContent=({event:'Participación',command:'Comando',game:'Juego',adjustment:'Ajuste manual'}[movement.kind]||'Movimiento')+' · '+(Number.isNaN(date.getTime())?'Fecha no disponible':new Intl.DateTimeFormat('es-HN',{dateStyle:'short',timeStyle:'short'}).format(date));if(Number.isSafeInteger(movement.balanceAfter))detail.textContent+=' · Saldo al confirmar: '+number(movement.balanceAfter);copy.append(reason,detail);delta.textContent=(movement.delta>0?'+':'')+number(movement.delta)+' pts';row.append(copy,delta);return row;
  }));
  get('movementEmpty').hidden=result.movements.length>0;get('movementPage').textContent=result.total?`${number(result.offset+1)}–${number(result.offset+result.movements.length)} de ${number(result.total)}`:'0 movimientos';status('movementStatus','Movimientos de '+sourceLabel(requestedSource)+'.');
 }catch(error){if(request===historyRequest)status('movementStatus','No se pudieron cargar los movimientos. '+error.message,true);}finally{if(request===historyRequest){historyBusy=false;controls();}}
}
async function sendAdjustment(){
 if(adjustBusy||!pending)return;adjustBusy=true;controls();status('pointStatus','Confirmando ajuste…');
 try{
  const next=await post('community/adjust',pendingBody()),receipt=next.adjustment;
  clearPending();selected={...selected,points:receipt.balanceAfter};render(next);status('pointStatus',(receipt.replayed?'Ajuste ya confirmado; no se aplicó otra vez. ':'Ajuste guardado. ')+(receipt.delta>0?'Se sumaron ':'Se descontaron ')+number(Math.abs(receipt.delta))+' puntos.');get('pointAmount').value='';get('pointReason').value='';adjustBusy=false;await loadParticipants();await loadHistory(0);
 }catch(error){
  const terminal=[400,403,404,413,415].includes(error.status)||(error.status===409&&['STALE_BALANCE','ADJUSTMENT_CONFLICT','PARTICIPANT_NOT_FOUND','INSUFFICIENT_POINTS'].includes(error.code));
  if(terminal){const stale=error.code==='STALE_BALANCE';clearPending();adjustBusy=false;status('pointStatus',stale?'El saldo cambió mientras preparabas el ajuste. Se actualizará la lista; selecciona de nuevo a la persona y revisa la cantidad antes de aplicarla.':error.message,true);if(stale){selected=null;await loadParticipants();}}
  else status('pointStatus','No se pudo confirmar la respuesta. Conservamos el mismo ajuste: pulsa Reintentar confirmación para comprobarlo sin aplicarlo dos veces. '+error.message,true);
 }finally{adjustBusy=false;showSelected();controls();}
}
get('pointForm').onsubmit=event=>{
 event.preventDefault();if(!selected||pending||adjustBusy)return;const amount=Number(get('pointAmount').value),reason=get('pointReason').value.trim();
 if(!Number.isSafeInteger(amount)||amount<1||amount>1000000000||reason.length<3){status('pointStatus','Escribe una cantidad entera de 1 a 1,000,000,000 y un motivo de al menos 3 caracteres.',true);return;}
 if(get('pointDirection').value==='subtract'&&amount>selected.points){status('pointStatus','No puedes descontar más puntos de los que tiene esta persona.',true);return;}
 try{pending=operationBody();sessionStorage.setItem(pendingKey,JSON.stringify(pending));}catch{pending=null;status('pointStatus','Este navegador no permite conservar el comprobante. No se envió el ajuste; habilita el almacenamiento de esta página para continuar.',true);return;}
 void sendAdjustment();
};
get('pointRetry').onclick=()=>void sendAdjustment();
get('communitySource').onchange=()=>{selected=null;listOffset=0;historyOffset=0;get('communitySearch').value='';showSelected();void loadParticipants(0);};
get('communitySearch').oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>void loadParticipants(0),250);};
get('communityRefresh').onclick=()=>{void loadParticipants();if(selected)void loadHistory(0);};
get('communityPrevious').onclick=()=>void loadParticipants(Math.max(0,listOffset-25));get('communityNext').onclick=()=>void loadParticipants(listOffset+25);
get('movementPrevious').onclick=()=>void loadHistory(Math.max(0,historyOffset-25));get('movementNext').onclick=()=>void loadHistory(historyOffset+25);
function loadPolicy(){const policy=state?.economy;if(!policy)return;for(const key of ['comment','like','diamond'])get('economy'+key).value=String(policy[key]);policyRevision=policy.revision;policyLoaded=true;policyDirty=false;status('economyStatus','Configuración guardada. Los cambios se aplican solo a participaciones nuevas.');controls();}
function paint(next){
 state=next;const policy=next.economy;if(!policy)return;
 get('economySummary').textContent=number(policy.comment)+' por comentario · '+number(policy.like)+' por like · '+number(policy.diamond)+' por diamante. Solo participaciones nuevas; no modifica puntos ya acumulados.';
 if(!policyLoaded||(!policyDirty&&!policyBusy&&policyRevision!==policy.revision))loadPolicy();
 else if(policyDirty&&policyRevision!==policy.revision)status('economyStatus','La configuración cambió en otra vista. Tu borrador sigue aquí; carga lo guardado antes de volver a editar.',true);
 controls();
}
get('economyForm').addEventListener('input',()=>{policyDirty=true;status('economyStatus','Cambios sin guardar. Los saldos anteriores se conservan.');controls();});
get('economyReload').onclick=async()=>{try{const response=await fetch('/api/state');if(!response.ok)throw Error('No se pudo cargar el estado guardado.');const next=await response.json();render(next);state=next;loadPolicy();}catch(error){status('economyStatus',error.message,true);}};
get('economyForm').onsubmit=async event=>{
 event.preventDefault();if(policyBusy||!policyLoaded||!policyDirty||policyRevision!==state.economy.revision)return;
 const body={revision:policyRevision};for(const key of ['comment','like','diamond']){const value=Number(get('economy'+key).value);if(!Number.isSafeInteger(value)||value<0||value>10000){status('economyStatus','Usa números enteros entre 0 y 10,000. El cero desactiva los puntos de ese tipo de participación.',true);return;}body[key]=value;}
 policyBusy=true;controls();status('economyStatus','Guardando configuración…');
 try{const next=await post('economy/save',body);policyDirty=false;render(next);state=next;loadPolicy();status('economyStatus','Puntos por participación guardados. Se usarán en los eventos que lleguen a partir de ahora.');}catch(error){status('economyStatus',error.message+' Tu borrador se conserva. Carga lo guardado para comprobar si el cambio se confirmó.',true);}finally{policyBusy=false;controls();}
};
addEventListener('streamnest-rules-state',event=>paint(event.detail));
addEventListener('hashchange',()=>{if(location.hash==='#community'&&!pending)void loadParticipants(0);});
if(pending){get('communitySource').value=pending.source;selected={userId:pending.userId,name:pending.name,points:pending.expectedBalance};get('pointAmount').value=String(Math.abs(pending.delta));get('pointReason').value=pending.reason;get('pointDirection').value=pending.delta<0?'subtract':'add';status('pointStatus','Hay un ajuste pendiente de confirmar. Pulsa Reintentar confirmación; no prepares otro hasta comprobar el resultado.',true);showSelected();void loadHistory(0);}else if(location.hash==='#community')void loadParticipants(0);
if(state)paint(state);controls();
