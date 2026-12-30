import {uiMotion,createActivityTracker,activityIdentity} from './studio-motion.js';
const get=id=>document.getElementById(id);
// Use the existing controls: one operation, one validation path, one state.
const pairs=[['homeBotToggle','botToggle','homeBotState','botState'],['homeRulesToggle','rulesPause','homeRulesState','rulesState']];
function mirror(){
 for(const [button,target,status,source]of pairs){get(button).textContent=get(target).textContent;get(button).disabled=get(target).disabled||!transportConnected;get(status).textContent=get(source).textContent;}
 const stopping=!get('readerStop').disabled,source=get(stopping?'readerStop':'readerStart');
 get('homeReaderToggle').textContent=stopping?'Detener lector':'Activar lector';get('homeReaderToggle').disabled=source.disabled||!transportConnected;
 get('homeReaderState').textContent=get('readerActive').textContent+' · Esta pestaña';
}
for(const [button,target]of pairs)get(button).onclick=()=>{if(!get(button).disabled)get(target).click();};
get('homeReaderToggle').onclick=()=>{const button=get(get('readerStop').disabled?'readerStart':'readerStop');if(!button.disabled)button.click();};
// Observe only the actual control states, not the whole dashboard.
const observer=new MutationObserver(records=>{mirror();for(const record of records){for(const id of ['botSaveStatus','rulesStatus'])if(get(id)===record.target||get(id).contains(record.target)){const value=get(id).textContent;if(value&&get('homeControlFeedback').textContent!==value){get('homeControlFeedback').textContent=value;uiMotion?.play(get('homeControlFeedback'),'feedback');}}}});
for(const id of ['botToggle','botState','botSaveStatus','rulesPause','rulesState','rulesStatus','readerStart','readerStop','readerActive','transport'])observer.observe(get(id),{attributes:true,attributeFilter:['disabled'],childList:true,subtree:true,characterData:true});
function openOverlay(value){openIncludedWidget(value);}
document.querySelectorAll('[data-home-open-overlay]').forEach(button=>button.onclick=()=>openOverlay(button.dataset.homeOpenOverlay));
get('homeOpenTest').onclick=()=>{openOverlay('likes');get('simulateTab').click();get('simulateTab').focus();};
let activityKey='';const newActivity=createActivityTracker();
function activity(state){
 const filter=get('homeActivityFilter').value,events=(state.recent||[]).filter(event=>filter==='all'||event.kind===filter).slice(0,6),key=JSON.stringify([state.mode,state.session,filter,events]);if(key===activityKey)return;activityKey=key;
 const fresh=newActivity(events,JSON.stringify([state.mode,state.session,filter]));
 get('homeActivityEmpty').hidden=events.length>0;get('homeActivityEmpty').textContent=filter==='all'?'Todavía no hay actividad. Puedes usar el simulador para probar.':'No hay eventos de este tipo en la actividad reciente.';
 get('homeActivity').replaceChildren(...events.map(event=>{const row=document.createElement('li'),name=document.createElement('strong'),detail=document.createElement('span');name.textContent=event.name;detail.textContent=activityDescription(event);row.append(name,detail);return row;}));
 for(const [index,row]of [...get('homeActivity').children].entries())if(fresh.has(activityIdentity(events[index])))uiMotion?.play(row,'activity');
}
function paint(){if(!lastState)return;const state=lastState,connected=state.connection.status.startsWith('Conectado a TikTok');
 get('homeConnectionState').textContent=!transportConnected?'Recuperando conexión con esta PC…':state.mode==='simulator'?'Simulador listo. Los eventos y puntos de prueba están separados de TikTok.':state.connection.status;
 get('homePrepareSource').textContent=state.mode==='simulator'?'Simulador seleccionado. Puedes preparar y probar sin estar en LIVE.':connected?'El adaptador informa conexión. La recepción real y las fuentes deben comprobarse durante tu LIVE.':'TikTok seleccionado. Conecta cuando estés en LIVE; el conector es experimental.';
 activity(state);mirror();
}
get('homeActivityFilter').onchange=()=>{if(lastState)activity(lastState);};
addEventListener('streamnest-rules-state',()=>queueMicrotask(paint));
addEventListener('streamnest-reader-transport',paint);
mirror();paint();
