import {ReaderQueue} from './reader-model.js';
const panel=document.getElementById('reader'),get=id=>document.getElementById(id),speech=window.speechSynthesis,queue=new ReaderQueue();
let voices=[],settings=null,context=null,connected=transportConnected,active=false,testing=false,claiming=false,release=null,current=null,watchdog=null,generation=0,initialized=false,saving=false;
const onlineVoice={voiceURI:'edge:es-HN-CarlosNeural',name:'Carlos · Español de Honduras · Requiere Internet',lang:'es-HN',localService:false};
let audioPlayer=null,audioUrl=null,audioRequest=null;
let blockedDraft=[],participants=new Map(),participantContext='',participantSignature='';
const personKey=user=>JSON.stringify([user.source,user.userId]);
const sourceName=source=>source==='tiktok'?'TikTok':'Simulador';
function readerRules(){const command=get('readerMode').value==='command';get('readerTriggerGroup').hidden=!command;get('readerCommandsLabel').hidden=command;get('readerTrigger').disabled=!command;if(!command&&!/^![a-z][a-z0-9_]{0,23}$/i.test(get('readerTrigger').value))get('readerTrigger').value=settings?.trigger||'!tts';get('readerCommandExample').textContent=(get('readerTrigger').value||'!tts')+' Hola StreamNest → Se leerá: Hola StreamNest';}
function paintParticipants(){
 const selected=get('readerPerson').value,available=[...participants.values()].filter(user=>!blockedDraft.some(item=>personKey(item)===personKey(user))).sort((a,b)=>a.name.localeCompare(b.name,'es'));
 const signature=JSON.stringify(available);if(signature!==participantSignature){participantSignature=signature;const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent=available.length?'Elige una persona':'Todavía no hay participantes disponibles';get('readerPerson').replaceChildren(placeholder,...available.map(user=>{const option=document.createElement('option');option.value=personKey(user);option.textContent=user.name+' · '+sourceName(user.source)+(available.some(other=>other!==user&&other.name===user.name)?' · '+user.userId.slice(-6):'');return option;}));if(available.some(user=>personKey(user)===selected))get('readerPerson').value=selected;}
 get('readerBlock').disabled=!participants.has(get('readerPerson').value)||blockedDraft.length>=100;
}
function paintBlocked(){get('readerBlockedCount').textContent=String(blockedDraft.length);get('readerBlockedEmpty').hidden=blockedDraft.length>0;get('readerBlocked').replaceChildren(...blockedDraft.map(user=>{const li=document.createElement('li'),name=document.createElement('span'),button=document.createElement('button');name.textContent=user.name+' · '+sourceName(user.source);button.type='button';button.className='secondary';button.textContent='Permitir lectura';button.setAttribute('aria-label','Permitir lectura de '+user.name+' en '+sourceName(user.source));button.onclick=()=>{blockedDraft=blockedDraft.filter(item=>personKey(item)!==personKey(user));stop('Participante retirado de la lista. Guarda los ajustes para aplicar el cambio.');paintBlocked();paintParticipants();};li.append(name,button);return li;}));paintParticipants();}
function collectParticipants(state){const next=JSON.stringify([state.mode,state.session]);if(participantContext!==next){participantContext=next;participants.clear();}for(const user of state.gamePlayers||[])participants.set(personKey({...user,source:state.mode}),{source:state.mode,userId:String(user.userId),name:String(user.name)});while(participants.size>100)participants.delete(participants.keys().next().value);paintParticipants();}
get('readerPerson').onchange=paintParticipants;
get('readerBlock').onclick=()=>{const user=participants.get(get('readerPerson').value);if(!user||blockedDraft.length>=100||blockedDraft.some(item=>personKey(item)===personKey(user)))return;blockedDraft.push({...user});stop('Lectura bloqueada en el borrador. Guarda los ajustes para aplicar el cambio.');paintBlocked();};
const say=text=>{get('readerStatus').textContent=text;};
function paint(){get('readerStart').disabled=!connected||!settings||!voices.some(v=>v.voiceURI===settings?.voice)||active||testing||claiming||saving;get('readerTry').disabled=get('readerStart').disabled;get('readerStop').disabled=!active&&!testing&&!claiming;get('readerSkip').disabled=!current;get('readerClear').disabled=!queue.pending.length;get('readerQueue').textContent=queue.pending.length+' de 5 mensajes en espera';get('readerActive').textContent=testing?'Probando voz':active?'Leyendo nuevos comentarios':claiming?'Activando…':'Detenido';}
function cancelCurrent(){generation++;clearTimeout(watchdog);current=null;speech?.cancel();audioRequest?.abort();audioRequest=null;if(audioPlayer){audioPlayer.pause();audioPlayer.removeAttribute('src');audioPlayer.load();audioPlayer=null;}if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null;}}
function stop(message='Lector detenido. Los mensajes pendientes se descartaron.') {active=false;testing=false;claiming=false;queue.clear();cancelCurrent();release?.();release=null;if(message)say(message);paint();}
function loadVoices(){
 const selected=get('readerVoice').value||settings?.voice||'';voices=[onlineVoice,...(speech?speech.getVoices().filter(v=>v.localService===true):[])];
 get('readerVoice').replaceChildren(...voices.map(v=>{const option=document.createElement('option');option.value=v.voiceURI;option.textContent=v.localService?v.name+' · '+v.lang+' · En esta PC':v.name;return option;}));
 const match=voices.find(v=>v.voiceURI===selected)||(!selected&&onlineVoice);
 if(match)get('readerVoice').value=match.voiceURI;else get('readerVoice').selectedIndex=-1;
 get('readerCompatibility').textContent=match?.voiceURI===onlineVoice.voiceURI?'Carlos usa Internet. Al probar o activar, el texto se envía a Microsoft. Acceso gratuito no oficial: puede fallar o cambiar. No se activan cuentas ni pagos.':!speech?'Este navegador no ofrece lectura en voz alta. Abre StreamNest en Edge o Chrome de esta PC.':!voices.length?'No hay voces locales disponibles en este navegador. Abre la página en Edge o Chrome de esta PC y revisa las voces de Windows. No se usarán voces en línea.':!match?'La voz guardada no está disponible. Elige otra voz y guarda.':voices.filter(v=>v.localService).length+' voces locales disponibles. El chat no se envía a un servicio de voz en línea.';
 if((active||testing)&&!voices.some(v=>v.voiceURI===settings?.voice))stop('La voz dejó de estar disponible. Elige otra y guarda.');paint();
}
function fields(){return {voice:get('readerVoice').value,rate:Number(get('readerRate').value),volume:Number(get('readerVolume').value),readName:get('readerName').checked,skipCommands:get('readerCommands').checked,skipLinks:get('readerLinks').checked,readMode:get('readerMode').value,trigger:get('readerTrigger').value.trim().toLowerCase(),blockedUsers:blockedDraft.map(user=>({...user}))};}
function fill(value){get('readerMode').value=value.readMode||'all';get('readerTrigger').value=value.trigger||'!tts';blockedDraft=(value.blockedUsers||[]).map(user=>({...user}));readerRules();paintBlocked();get('readerVoice').value=value.voice;get('readerRate').value=value.rate;get('readerVolume').value=value.volume;get('readerName').checked=value.readName;get('readerCommands').checked=value.skipCommands;get('readerLinks').checked=value.skipLinks;loadVoices();}
function speak(text,onDone,expiresAt=Infinity){
 if(settings.voice===onlineVoice.voiceURI){speakOnline(text,onDone,expiresAt);return;}
 const voice=voices.find(v=>v.voiceURI===settings.voice);if(!voice){stop('Elige una voz disponible y guarda antes de activar el lector.');return;}
 const id=++generation,utterance=new SpeechSynthesisUtterance(text);current=utterance;utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=settings.rate;utterance.volume=settings.volume;
 get('readerCurrent').textContent=text;
 const done=()=>{if(id!==generation)return;clearTimeout(watchdog);current=null;onDone();paint();};
 utterance.onend=done;utterance.onerror=event=>{if(id===generation)stop('No se pudo reproducir la voz ('+event.error+'). Revisa el sonido del navegador y usa Probar voz.');};
 watchdog=setTimeout(()=>{if(id===generation)stop('La voz tardó demasiado en responder. Revisa el audio y vuelve a probar.');},60000);
 try{speech.speak(utterance);}catch{stop('No se pudo iniciar la voz en este navegador. Prueba en Edge o Chrome.');}paint();
}
function pump(){if(!active||current)return;const next=queue.next();if(next)speak(next.text,pump,next.at+15000);paint();}
async function start(test){
 if(!connected||claiming||active||testing||saving)return;
 if(!navigator.locks?.request){say('Este navegador no permite evitar lecturas duplicadas entre pestañas. Usa Edge o Chrome en esta PC.');return;}
 if(JSON.stringify(fields())!==JSON.stringify(settings)){say('Guarda los ajustes antes de probar o activar.');return;}
 if(!settings?.voice||!voices.some(v=>v.voiceURI===settings.voice)){say('Elige una voz disponible y guarda los ajustes.');return;}
 claiming=true;paint();const attempt=++generation;
 try{await navigator.locks.request('streamnest-chat-reader',{ifAvailable:true},async lock=>{
  if(attempt!==generation)return;
  claiming=false;if(!lock){say('El lector está en otra pestaña. Deténlo allí antes de activarlo aquí.');paint();return;}
  await new Promise(resolve=>{release=resolve;active=!test;testing=test;queue.clear();say(test?'Reproduciendo una frase de prueba.':'Activo. Se leerán los nuevos comentarios; mantén esta página abierta.');if(test)speak('Hola, esta es una prueba del lector de chat de StreamNest.',()=>stop('Prueba terminada. Si no oíste nada, revisa el volumen y la salida de audio de esta PC.'));paint();});
 });}catch{stop('No se pudo reservar el lector. Recarga esta página para intentarlo otra vez.');}finally{claiming=false;paint();}
}
get('readerStart').onclick=()=>start(false);get('readerTry').onclick=()=>start(true);get('readerStop').onclick=()=>stop();
get('readerSkip').onclick=()=>{const wasTesting=testing;if(wasTesting)stop('Prueba detenida.');else{cancelCurrent();get('readerCurrent').textContent='Mensaje omitido.';pump();}};
get('readerClear').onclick=()=>{queue.clear();say('Cola vacía. El mensaje actual continúa.');paint();};
async function speakOnline(text,onDone,expiresAt){
 const id=++generation,controller=new AbortController();audioRequest=controller;current={};get('readerCurrent').textContent=text;say('Preparando la voz Carlos…');paint();
 watchdog=setTimeout(()=>{if(id===generation)stop('La lectura tardó demasiado. Revisa Internet y vuelve a probar.');},60000);
 try{
  if(!token)token=(await(await fetch('/api/session',{signal:controller.signal})).json()).token;
  if(id!==generation)return;
  const response=await fetch('/api/reader/speak',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json','X-StreamNest-Token':token},body:JSON.stringify({text,source:context.mode,session:context.session})});
  if(!response.ok){const data=await response.json();throw Error(data.error||'No se pudo preparar la voz.');}
  const blob=await response.blob();if(id!==generation)return;
  if(blob.size<1000||blob.size>524288||!blob.type.startsWith('audio/mpeg'))throw Error('Carlos no devolvió un audio válido.');
  if(Date.now()>expiresAt){cancelCurrent();say('Se omitió un mensaje que ya llevaba demasiado tiempo esperando.');onDone();paint();return;}
  audioUrl=URL.createObjectURL(blob);const player=new Audio(audioUrl);audioPlayer=player;player.volume=settings.volume;
  player.onended=()=>{if(id!==generation)return;cancelCurrent();say(active?'Activo. Esperando nuevos comentarios.':'Prueba terminada.');onDone();paint();};
  player.onerror=()=>{if(id===generation)stop('No se pudo reproducir Carlos. Revisa el audio del navegador y usa Probar voz.');};
  await player.play();if(id===generation)say(testing?'Reproduciendo prueba con Carlos.':'Leyendo con Carlos.');
 }catch(error){if(id===generation)stop('Lector detenido. '+(error.name==='NotAllowedError'?'El navegador bloqueó el sonido. Permite el audio para esta página y usa Probar voz.':error.message));}
}
get('readerForm').onsubmit=async event=>{event.preventDefault();if(saving)return;const value=fields();if(!voices.some(v=>v.voiceURI===value.voice)){say('Elige una voz disponible.');return;}stop('Guardando ajustes…');saving=true;get('readerSave').disabled=true;paint();try{const state=await post('reader/save',value);settings=state.reader;render(state);say('Ajustes guardados en esta PC. Ya puedes probar o activar el lector.');}catch(error){say('No se pudo confirmar el guardado. Recarga para revisar los ajustes antes de activar. '+error.message);settings=null;}finally{saving=false;get('readerSave').disabled=false;paint();}};
panel.querySelectorAll('input,select').forEach(input=>input.addEventListener('input',()=>{if(input.id==='readerPerson')return;stop('Ajustes cambiados. Guarda antes de activar o probar la voz.');if(input.id==='readerVoice')loadVoices();readerRules();}));
addEventListener('streamnest-reader-state',event=>{const state=event.detail,newContext=JSON.stringify([state.mode,state.session]);if(context&&JSON.stringify([context.mode,context.session])!==newContext)stop('Cambió la fuente o la sesión. Activa el lector de nuevo cuando estés listo.');context={mode:state.mode,session:state.session};collectParticipants(state);if(!initialized){settings=state.reader;initialized=true;fill(settings);}else if(settings&&JSON.stringify(state.reader)!==JSON.stringify(settings)){stop('Los ajustes cambiaron desde otra vista. Se cargaron los valores guardados.');settings=state.reader;fill(settings);}paint();});
addEventListener('streamnest-reader-event',event=>{const value=event.detail;if(value?.kind==='comment'&&value.source===context?.mode&&value.session===context?.session){participants.set(personKey(value),{source:value.source,userId:value.userId,name:value.name});while(participants.size>100)participants.delete(participants.keys().next().value);paintParticipants();}if(active&&connected&&settings){queue.push(event.detail,settings,context);pump();}});
addEventListener('streamnest-reader-transport',event=>{connected=event.detail;if(!connected)stop('Se perdió la conexión local. Al reconectar, activa el lector de nuevo.');paint();});
addEventListener('pagehide',()=>stop(null),{once:true});speech?.addEventListener('voiceschanged',loadVoices);
if(lastState){settings=lastState.reader;context={mode:lastState.mode,session:lastState.session};initialized=true;fill(settings);collectParticipants(lastState);}readerRules();paintBlocked();loadVoices();paint();
