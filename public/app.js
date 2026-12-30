const el=id=>document.getElementById(id),fmt=n=>Number(n).toLocaleString('es-HN');
let transportConnected=false;
let token='',configLoaded=false,busy=false,currentMode='simulator';
let lastState=null,spinBusy=false,pendingSpin=null,nextSpinAt=0,spinCooldownTimer=null,commandTestBusy=false;
try{pendingSpin=JSON.parse(sessionStorage.getItem('streamnest-spin-pending')||'null');}catch{}
const notice=text=>{el('notice').textContent=text;el('notice').classList.remove('error');el('notice').classList.toggle('context-notice',text.startsWith('Modo simulador:')||text.startsWith('Modo TikTok:'));};
function fail(e){el('notice').textContent=e.message;el('notice').classList.add('error');}
async function post(path,body){
  if(!token)token=(await(await fetch('/api/session')).json()).token;
  const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-StreamNest-Token':token},body:JSON.stringify(body)});
  const data=await r.json();if(!r.ok){const error=new Error(data.error);error.status=r.status;error.code=data.code;throw error;}return data;
}
function render(s){
  lastState=s;dispatchEvent(new CustomEvent('streamnest-rules-state',{detail:s}));dispatchEvent(new CustomEvent('streamnest-reader-state',{detail:s}));renderSpin(s);renderCommands(s);for(const id of ['homeLikes','editorLikes'])el(id).textContent=fmt(s.likes.total);for(const id of ['homeGoal','editorGoal'])el(id).textContent=fmt(s.likes.meta);el('homePeople').textContent=fmt(s.gamePlayers.length)+(s.gamePlayers.length===100?'+':'');el('homeSource').textContent=s.mode==='simulator'?'Simulador local':'TikTok · Experimental';
  currentMode=s.mode;el('likesCount').textContent=fmt(s.likes.total);el('goalInfo').textContent='Siguiente meta: '+fmt(s.likes.meta);
  el('sourceBadge').textContent=s.mode==='simulator'?'SIMULADOR':'TIKTOK LIVE';
  el('goalFill').style.width=Math.min(100,Math.max(0,(s.likes.total-s.likes.base)/s.likes.paso*100))+'%';
  const latest=s.recent[0];el('lastActivity').textContent=latest?latest.name+' · '+(activityDescription(latest)):'Tu comunidad empieza aquí.';
  el('people').textContent=s.ranking.length+(s.ranking.length===10?'+':'')+(s.ranking.length===1?' participante mostrado':' participantes mostrados');
  if(!configLoaded){el('goal').value=s.config.goal;el('scale').value=s.config.scale;el('accent').value=s.config.accent;el('motion').checked=s.config.motion;el('chatLimit').value=s.widgets.chat.maxMessages;el('hideCommands').checked=s.widgets.chat.hideCommands;el('rotateSeconds').value=s.widgets.ranking.rotateSeconds;configLoaded=true;notice(s.mode==='simulator'?'Modo simulador: los eventos y puntos de prueba están separados de TikTok.':'Modo TikTok: esperando eventos reales de la conexión experimental.');}
  el('mode').value=s.mode;connectionControls(s);el('tiktokStatus').textContent=s.mode==='simulator'?'Simulador listo. Puedes enviar eventos de prueba sin transmitir.':s.connection.status;el('dropped').textContent='Eventos descartados por datos incompletos: '+s.connection.dropped+(s.resources.alertsDropped?' · Alertas visuales omitidas por ráfaga: '+s.resources.alertsDropped:'');
  el('ranking').replaceChildren(...(s.ranking.length?s.ranking:[{name:'Todavía sin participantes',points:0}]).map((u,i)=>{const li=document.createElement('li'),name=document.createElement('span'),points=document.createElement('b');name.textContent=`${i+1}. ${u.name}`;points.textContent=fmt(u.points)+' pts';li.append(name,points);return li;}));
  el('events').replaceChildren(...s.recent.slice(0,8).map(e=>{const li=document.createElement('li');li.textContent=`${e.name} · ${activityDescription(e)}`;return li;}));
  for(const b of el('simulate').querySelectorAll('button'))b.disabled=s.mode!=='simulator'||busy;
}
window.streamnestSubscribe(render,connected=>{transportConnected=connected;dispatchEvent(new CustomEvent('streamnest-reader-transport',{detail:connected}));el('transport').textContent=connected?'● Aplicación local disponible':'○ Recuperando conexión con la aplicación';},event=>dispatchEvent(new CustomEvent('streamnest-reader-event',{detail:event})));
el('overlayUrl').value=location.origin+'/overlay/likes';
const overlayCatalog={countdown:{title:'Tu temporizador',source:'Vista previa · Temporizador',size:'720 × 280',width:720,height:280},likes:{title:'Tu barra de likes',source:'Vista previa · Meta de likes',size:'800 × 200',width:800,height:200},chat:{title:'Tu chat de la comunidad',source:'Vista previa · Chat en vivo',size:'450 × 650',width:450,height:650},ranking:{title:'Tu ranking en vivo',source:'Vista previa · Ranking',size:'200 × 480',width:200,height:480},alerts:{title:'Un regalo. Un gran momento.',source:'Vista previa · Alertas de regalos',size:'600 × 220',width:600,height:220},spin:{title:'Tu ruleta Spin',source:'Vista previa · Spin',size:'500 × 500',width:500,height:500},slots777:{title:'Tu 777',source:'Vista previa · 777',size:'370 × 330',width:370,height:330},plinko:{title:'Tu Plinko',source:'Vista previa · Plinko',size:'400 × 600',width:400,height:600}};
let canvasZoom=null;
function resizePreview(){const item=overlayCatalog[el('overlayChoice').value],viewport=document.querySelector('.preview-viewport');if(!item||!viewport.clientWidth||!viewport.clientHeight)return;const fit=Math.min(1,(viewport.clientWidth-24)/item.width,(viewport.clientHeight-24)/item.height),scale=canvasZoom??Math.max(.1,fit);el('previewStage').style.setProperty('--preview-scale',String(scale));el('previewStage').style.setProperty('--widget-width',item.width+'px');el('previewStage').style.setProperty('--widget-height',item.height+'px');el('zoomValue').textContent=Math.round(scale*100)+'%';el('zoomOut').disabled=scale<=.1;el('zoomIn').disabled=scale>=2;}
function changeZoom(delta){const current=Number(el('previewStage').style.getPropertyValue('--preview-scale'))||1;canvasZoom=Math.max(.1,Math.min(2,Math.round((current+delta)*100)/100));resizePreview();}
el('zoomOut').onclick=()=>changeZoom(-.1);el('zoomIn').onclick=()=>changeZoom(.1);el('zoomFit').onclick=()=>{canvasZoom=null;resizePreview();};
el('canvasBackground').onchange=()=>{el('previewStage').dataset.background=el('canvasBackground').value;};
new ResizeObserver(resizePreview).observe(document.querySelector('.preview-viewport'));
el('overlayChoice').onchange=()=>{
  const kind=el('overlayChoice').value,item=overlayCatalog[kind];if(!item)return;
  document.querySelector('.inspector').scrollTop=0;el('configurePanel').scrollTop=0;el('simulatePanel').scrollTop=0;document.querySelector('.preview-viewport').scrollTo(0,0);
  const path='/overlay/'+kind;
  canvasZoom=null;el('propertyTitle').textContent=el('overlayChoice').selectedOptions[0].textContent;el('propertySize').textContent=item.size+' px · Fondo transparente';el('overlayTitle').textContent=item.title;el('overlaySource').textContent=item.source;
  el('overlayPreview').src=path+(['likes','chat','ranking','alerts','spin','plinko','slots777'].includes(kind)?'?preview=1':'');el('overlayPreview').title='Vista previa: '+item.title;
  el('previewStage').classList.toggle('widget-stage',kind!=='likes');el('previewStage').dataset.overlay=kind;
  el('overlayUrl').value=location.origin+path;el('overlayOpen').href=path;
  el('overlayHint').textContent='OBS / LIVE Studio → Fuente de navegador · '+item.size+' · pega esta URL.';
  el('canvasSize').textContent=item.size;
  el('config').hidden=kind==='countdown';el('countdownFields').hidden=kind!=='countdown';el('likesFields').hidden=kind!=='likes';el('editorMetrics').hidden=kind!=='likes';el('widgetConfig').hidden=!['chat','ranking'].includes(kind);el('alertsConfig').hidden=kind!=='alerts';
  el('spinConfig').hidden=!['spin','plinko','slots777'].includes(kind);const gameSettings=el('gameSettingsFields');if(gameSettings)gameSettings.hidden=!['spin','plinko','slots777'].includes(kind);if(lastState)renderSpin(lastState);
  el('chatFields').hidden=kind!=='chat';el('rankingFields').hidden=kind!=='ranking';
  resizePreview();
};
function openIncludedWidget(kind){
  if(!overlayCatalog[kind])return;
  el('overlayChoice').value=kind;
  el('overlayChoice').dispatchEvent(new Event('change',{bubbles:true}));
  location.hash=kind==='alerts'?'alerts':'studio';
}
function inspector(tab){const configure=tab==='configure';el('configurePanel').hidden=!configure;el('simulatePanel').hidden=configure;for(const [id,selected] of [['configureTab',configure],['simulateTab',!configure]]){el(id).classList.toggle('selected',selected);el(id).setAttribute('aria-selected',String(selected));el(id).tabIndex=selected?0:-1;}}
el('configureTab').onclick=()=>inspector('configure');el('simulateTab').onclick=()=>inspector('simulate');
document.querySelector('.inspector-tabs').onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const configure=e.key==='Home'||(e.key!=='End'&&e.target.closest('button')?.id==='simulateTab');inspector(configure?'configure':'simulate');el(configure?'configureTab':'simulateTab').focus();};
inspector('configure');
function showPage(){
 const previousPage=document.body.dataset.page;
 const requested=location.hash.slice(1),requestedPage=requested==='alerts'?'studio':requested,page=['home','widgets','studio','community','connection','commands','actions','notifications','reader','rules','spotify'].includes(requestedPage)?requestedPage:requested==='economy'?'community':'home';document.body.dataset.page=page;
 for(const panel of document.querySelectorAll('[data-page-panel]'))panel.hidden=panel.dataset.pagePanel!==page;
 for(const link of document.querySelectorAll('a[data-page]')){const selected=requested==='alerts'?link.dataset.page==='alerts':(link.dataset.page===page||(page==='studio'&&link.dataset.page==='widgets')); link.classList.toggle('active',selected);link.setAttribute('aria-label',link.textContent.replace(/\d/g,'').trim());if(selected)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
 el('pageCrumb').textContent={home:'Inicio',widgets:'Widgets',studio:'Editor',community:'Comunidad',connection:'Conexión',commands:'Comandos',actions:'Acciones',notifications:'Notificaciones',reader:'Lector de chat',rules:'Reglas',spotify:'Spotify'}[page];if(requested==='alerts')el('pageCrumb').textContent='Alertas';
 const path=el('overlayChoice').value==='custom'?'about:blank':'/overlay/'+el('overlayChoice').value+(['likes','chat','ranking','alerts','spin','plinko','slots777'].includes(el('overlayChoice').value)?'?preview=1':'');if(page!=='studio')el('overlayPreview').src='about:blank';else if(el('overlayPreview').getAttribute('src')!==path)el('overlayPreview').src=path;
 if(requested==='alerts'&&el('overlayChoice').value!=='alerts'){el('overlayChoice').value='alerts';el('overlayChoice').onchange();}if(previousPage!==page){document.querySelector('main').scrollTo({top:0,left:0,behavior:'instant'});window.scrollTo({top:0,left:0,behavior:'instant'});}resizePreview();
}
addEventListener('hashchange',showPage);showPage();
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('overlayUrl').value);notice('URL copiada. Añádela como fuente de navegador.');}catch{el('overlayUrl').select();notice('Selecciona y copia la URL del overlay.');}};
el('config').onsubmit=async e=>{e.preventDefault();try{await post('config',{goal:Number(el('goal').value),scale:Number(el('scale').value),accent:el('accent').value,motion:el('motion').checked});notice('Configuración guardada en tu PC.');}catch(e){fail(e);}};
el('widgetConfig').onsubmit=async e=>{e.preventDefault();try{await post('widgets',{chat:{maxMessages:Number(el('chatLimit').value),hideCommands:el('hideCommands').checked},ranking:{rotateSeconds:Number(el('rotateSeconds').value)}});notice('Overlay guardado en tu PC.');}catch(e){fail(e);}};
async function simulate(kind,amount){try{await post('simulate',{kind,amount,name:el('fan').value,userId:el('fan').value,text:el('comment').value});}catch(e){fail(e);}}
el('simulate').onsubmit=e=>{e.preventDefault();void simulate('comment',1);};
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>simulate(b.dataset.kind,Number(b.dataset.amount)));
el('mode').onchange=async()=>{try{const s=await post('mode',{mode:el('mode').value});render(s);notice(s.mode==='simulator'?'Simulador activo. Sus datos están separados de TikTok.':'Modo TikTok activo. La barra muestra solo datos recibidos de TikTok.');}catch(e){el('mode').value=currentMode;fail(e);}};
function connectionControls(s){
 signKeyView(s);
 const user=el('username');if(!user.value&&s.connection.username&&document.activeElement!==user)user.value='@'+s.connection.username;
 const tiktok=s.mode==='tiktok',status=s.connection.status;
 el('tiktokControls').hidden=!tiktok;
 el('mode').disabled=busy;el('username').disabled=busy;
 el('connect').disabled=busy||!tiktok||/^(Conectando|Conectado a TikTok)/.test(status);
 el('disconnect').disabled=busy||!tiktok||/^(Desconectado|No se pudo conectar)/.test(status);
}
async function connection(action){if(busy)return;busy=true;el('connect').disabled=el('disconnect').disabled=el('mode').disabled=true;try{notice(action==='connect'?'Intentando la conexión gratuita; no cierres el panel…':'Desconectando…');const s=await post('tiktok/'+action,{username:el('username').value.trim()});render(s);notice(s.connection.status);}catch(e){fail(e);}finally{busy=false;if(lastState)connectionControls(lastState);}}
el('connect').onclick=()=>connection('connect');el('disconnect').onclick=()=>connection('disconnect');
function signKeyView(s){el('signKeyState').textContent=s.connection.signKey?'Clave guardada en esta PC. No se muestra por seguridad.':'Sin clave: se usa el acceso gratuito sin cuenta.';el('signKeyClear').disabled=busy||!s.connection.signKey;const d=s.connection.detail||'';el('tiktokDetail').hidden=!d||s.mode!=='tiktok';el('tiktokDetail').textContent=d?'Detalle técnico (útil para revisar el problema): '+d:'';}
async function signKey(key){if(busy)return;busy=true;el('signKeySave').disabled=el('signKeyClear').disabled=true;try{const s=await post('tiktok/key',{key});el('signKey').value='';render(s);notice(key?'Clave guardada. Se usará en la próxima conexión.':'Clave quitada. Se usará el acceso sin cuenta.');}catch(e){fail(e);}finally{busy=false;el('signKeySave').disabled=false;if(lastState)connectionControls(lastState);}}
el('signKeySave').onclick=()=>{const v=el('signKey').value.trim();if(!v){fail(new Error('Pega tu clave antes de guardar.'));return;}signKey(v);};el('signKeyClear').onclick=()=>signKey('');

function renderSpin(state){
  const select=el('spinPlayer'),previous=pendingSpin?.userId||select.value,players=state.gamePlayers||[];
  select.replaceChildren(...players.map(player=>{const option=document.createElement('option');option.value=player.userId;option.textContent=player.name+' · '+fmt(player.points)+' pts';return option;}));
  if(players.some(player=>player.userId===previous))select.value=previous;
  if(!players.length){const option=document.createElement('option');option.value='';option.textContent='Primero suma puntos de prueba';select.append(option);}
  el('spinHistory').replaceChildren(...(state.games||[]).map(game=>{const item=document.createElement('li');item.textContent=(game.game==='slots777'?'777':game.game.toUpperCase())+' · '+game.name+' · Premio '+fmt(game.prize)+' · Neto '+(game.net>0?'+':'')+fmt(game.net);return item;}));
  updateSpinButtons();
}
function activeGame(){const selected=el('overlayChoice').value;return ['spin','plinko','slots777'].includes(selected)?selected:'spin';}
function updateSpinButtons(){
  const game=activeGame(),policy=lastState?.gamePolicy?.[game],stake=policy?.stake||(game==='plinko'?15:100);
  el('gameCostInfo').textContent=(game==='plinko'?'Cada lanzamiento usa ':'Cada giro usa ')+fmt(stake)+(lastState?.mode==='tiktok'?' puntos de TikTok.':' puntos de prueba.');
  const arrow=document.createElement('span');arrow.textContent=game==='plinko'?'↓':'↻';el('playSpin').replaceChildren(document.createTextNode((game==='plinko'?'Lanzar':'Girar')+' · '+stake+' puntos'),arrow);
  const gameCommands=(lastState?.commands||[]).filter(c=>c.enabled&&c.action===game).map(c=>c.trigger);
  const liveHint=document.getElementById('liveGameCommandHint');if(liveHint)liveHint.textContent=gameCommands.length?'En el chat: '+gameCommands.join(' o ')+'. Los puntos se descuentan y el premio se entrega automáticamente.':'No hay un comando activo para este juego. Crea uno en Comandos y elige su acción de juego.';
  const player=lastState?.gamePlayers?.find(player=>player.userId===el('spinPlayer').value),simulator=lastState?.mode==='simulator';
  el('spinBalance').textContent=simulator?(player?'Saldo de prueba: '+fmt(player.points)+' puntos':'Agrega puntos desde Comunidad o envía eventos de prueba para empezar.'):'En LIVE, los participantes juegan con los comandos del chat. El botón de giro es solo para pruebas.';
  el('playSpin').disabled=spinBusy||Date.now()<nextSpinAt||!!pendingSpin||!simulator||!player||player.points<stake||!policy;
  el('spinPlayer').disabled=spinBusy||!!pendingSpin;
  el('retrySpin').hidden=!pendingSpin;el('retrySpin').disabled=spinBusy||!simulator||!lastState?.gamePolicy?.[pendingSpin?.game||'spin'];
}
el('spinPlayer').onchange=updateSpinButtons;
function forgetSpin(){pendingSpin=null;try{sessionStorage.removeItem('streamnest-spin-pending');}catch{}}
async function requestSpin(){
  if(spinBusy||!lastState||lastState.mode!=='simulator')return;
  if(!pendingSpin){
    if(Date.now()<nextSpinAt)return;
    const player=lastState.gamePlayers.find(player=>player.userId===el('spinPlayer').value);const game=activeGame(),policy=lastState.gamePolicy?.[game];if(!policy||!player||player.points<policy.stake)return;
    const command={game,id:crypto.randomUUID(),session:lastState.session,userId:player.userId,name:player.name,policyRevision:lastState.gamePolicy.revision??0};
    try{sessionStorage.setItem('streamnest-spin-pending',JSON.stringify(command));pendingSpin=command;}
    catch{el('spinStatus').textContent='El navegador no permite guardar el comprobante. No se realizó el giro.';return;}
  }
  spinBusy=true;updateSpinButtons();el('spinStatus').textContent='Confirmando el giro en tu PC…';
  try{
    const {game='spin',...command}=pendingSpin;const response=await post('simulator/'+game,command),result=response[game];forgetSpin();render(response);
    if(!result.replayed){const wait=game==='plinko'?6000:9200;nextSpinAt=Date.now()+wait;clearTimeout(spinCooldownTimer);spinCooldownTimer=setTimeout(updateSpinButtons,wait);}
    el('spinStatus').textContent=(game==='plinko'?(result.replayed?'Lanzamiento recuperado. ':'Lanzamiento confirmado. '):(result.replayed?'Giro recuperado. ':'Giro confirmado. '))+'Premio: '+fmt(result.prize)+' · Neto: '+(result.net>0?'+':'')+fmt(result.net)+' puntos.';
  }catch(error){
    const rejected=[403,413,415].includes(error.status)||(error.status===409&&typeof error.code==='string');
    if(rejected)forgetSpin();
    if(error.code==='STALE_GAME_POLICY'){try{const fresh=await fetch('/api/state');if(fresh.ok)render(await fresh.json());}catch{}}
    el('spinStatus').textContent=rejected?error.message:'No se pudo confirmar la respuesta. Usa Confirmar juego pendiente para recuperar el mismo juego sin volver a cobrarlo.';
  }finally{spinBusy=false;updateSpinButtons();}
}
el('spinForm').onsubmit=event=>{event.preventDefault();void requestSpin();};el('retrySpin').onclick=()=>requestSpin();

let homeCategory='Todos';
function filterHome(){const query=el('homeSearch').value.trim().toLocaleLowerCase('es');let count=0;for(const card of document.querySelectorAll('[data-home-widget]')){card.hidden=!(homeCategory==='Todos'||card.dataset.category===homeCategory)||!card.dataset.search.includes(query);if(!card.hidden)count++;}el('homeEmpty').hidden=count>0;}
el('homeSearch').oninput=filterHome;
document.querySelectorAll('[data-home-filter]').forEach(button=>button.onclick=()=>{homeCategory=button.dataset.homeFilter;for(const item of document.querySelectorAll('[data-home-filter]')){const selected=item===button;item.classList.toggle('selected',selected);item.setAttribute('aria-pressed',String(selected));}filterHome();});
document.querySelectorAll('[data-open-widget]').forEach(button=>button.onclick=()=>openIncludedWidget(button.dataset.openWidget));
document.querySelectorAll('[data-copy-widget]').forEach(button=>button.onclick=async()=>{const url=location.origin+'/overlay/'+button.dataset.copyWidget;try{await navigator.clipboard.writeText(url);notice('Enlace copiado. Añádelo como fuente de navegador.');}catch{el('overlayChoice').value=button.dataset.copyWidget;el('overlayChoice').onchange();location.hash='studio';el('overlayUrl').focus();el('overlayUrl').select();notice('Selecciona y copia la URL del widget.');}});

let editingCommand='',commandSignature='',historySignature='';
const actionNames={response:'Respuesta personalizada',points:'Consultar puntos',help:'Lista de ayuda',spin:'Spin',plinko:'Plinko',slots777:'777',sequence:'Varios mensajes en orden'};
function commandActionChanged(){}
function editCommand(){}
function renderCommands(state){
 const definitions=state.commands||[],signature=JSON.stringify(definitions);
 el('commandCount').textContent=definitions.length;
 if(commandSignature!==signature){commandSignature=signature;const rows=definitions.map(command=>{const row=document.createElement('article');row.className='command-row';const info=document.createElement('div'),trigger=document.createElement('b'),name=document.createElement('span'),detail=document.createElement('small');trigger.textContent=command.trigger;name.textContent=command.name;detail.textContent=actionNames[command.action]+' · '+command.cost+' pts · '+command.cooldown+'s';info.append(trigger,name,detail);const actions=document.createElement('div'),enabled=document.createElement('button'),edit=document.createElement('button');enabled.className='command-state '+(command.enabled?'on':'');enabled.textContent=command.enabled?'Activo':'Inactivo';enabled.setAttribute('aria-label',(command.enabled?'Desactivar ':'Activar ')+command.trigger);enabled.onclick=async()=>{enabled.disabled=true;try{render(await post('commands/save',{...command,enabled:!command.enabled}));notice('Estado del comando guardado.');}catch(e){fail(e);}finally{enabled.disabled=false;}};edit.className='secondary';edit.textContent='Editar';edit.setAttribute('aria-label','Editar '+command.trigger);edit.onclick=()=>editCommand(command);actions.append(enabled,edit);row.append(info,actions);return row;});el('commandList').replaceChildren(...rows);}
 const history=state.commandHistory||[],key=JSON.stringify(history);
 if(historySignature!==key){historySignature=key;el('commandHistory').replaceChildren(...history.map(result=>{const item=document.createElement('li'),title=document.createElement('strong'),message=document.createElement('p'),detail=document.createElement('small');item.className=result.status==='success'?'success':'rejected';title.textContent=result.trigger+' · '+result.userName;message.textContent=result.message;detail.textContent=(result.status==='success'?'Confirmado':'No ejecutado')+' · Costo '+result.cost+' · Saldo '+result.balanceAfter;item.append(title,message,detail);return item;}));el('commandHistoryEmpty').hidden=history.length>0;}
 const blocked=state.mode!=='simulator'||state.bot?.enabled===false;for(const button of el('commandTest').querySelectorAll('button'))button.disabled=blocked||commandTestBusy;el('commandTestHint').textContent=state.bot?.enabled===false?'El bot de comandos está pausado. Reanúdalo para probar.':blocked?'Vuelve al simulador para probar sin tocar puntos TikTok.':'Las pruebas usan eventos y puntos del simulador. Los puntos por participación siguen la configuración de Comunidad.';
}
el('newCommand').onclick=()=>editCommand(null);

async function runCommandTest(fund=false){
 if(commandTestBusy||lastState?.mode!=='simulator'||lastState?.bot?.enabled===false)return;commandTestBusy=true;
 const name=el('commandTestUser').value.trim(),text=el('commandTestText').value,before=lastState.commandHistory||[],session=lastState.session,requestId=crypto.randomUUID();
 const feedback=detail=>dispatchEvent(new CustomEvent('streamnest-command-test-feedback',{detail:{name,text,before,session,fund,requestId,...detail}}));
 for(const b of el('commandTest').querySelectorAll('button'))b.disabled=true;feedback({stage:'start'});
 try{const state=await post('simulate',{kind:fund?'like':'comment',amount:fund?1000:1,name,userId:name,text});render(state);feedback({stage:'complete',state});notice(fund?'Se enviaron 1,000 likes de prueba; los puntos siguen tu configuración.':'Prueba terminada. El resultado está junto al formulario de prueba.');}
 catch(error){feedback({stage:'error',message:error.message});fail(new Error('No se pudo confirmar. Revisa Últimas ejecuciones antes de repetir. '+error.message));}
 finally{commandTestBusy=false;if(lastState)renderCommands(lastState);}
}
el('commandTest').onsubmit=event=>{event.preventDefault();void runCommandTest();};el('fundCommandTest').onclick=()=>runCommandTest(true);

let editingAction='',actionSignature='';
const friendlyTokens={usuario:'Nombre de la persona',puntos:'Sus puntos',argumentos:'Lo que escribió',comando:'Comando usado',premio:'Premio obtenido'};
const friendlyFunctions={response:'Mostrar un mensaje',points:'Consultar sus puntos',help:'Mostrar los comandos disponibles',spin:'Girar la ruleta Spin',plinko:'Lanzar una ficha de Plinko',slots777:'Jugar al 777',sequence:'Varios mensajes en orden'};
function actionExampleMessage(action){if(action.kind!=='sequence')return sampleMessage(action.response);try{return JSON.parse(action.response).steps.map((step,i)=>(i+1)+'. '+(step.kind==='help'?'Comandos disponibles: !puntos, !spin…':sampleMessage(step.message))).join('\n');}catch{return 'Configura los pasos de esta acción.';}}
function sampleMessage(text){return text.replace(/\{(usuario|puntos|argumentos|comando|premio)\}/g,(_,key)=>({usuario:'StreamNestFan',puntos:'1250',argumentos:'¡Hola!',comando:el('commandTrigger').value||'!hola',premio:'100'}[key]));}
function composerValue(){function read(node){if(node.nodeType===Node.TEXT_NODE)return node.textContent;if(node.dataset?.token)return '{'+node.dataset.token+'}';if(node.tagName==='BR')return '\n';const text=[...node.childNodes].map(read).join('');return node.tagName==='DIV'?text+'\n':text;}return [...el('actionMessage').childNodes].map(read).join('').replace(/\n$/,'');}
function insertMessageToken(key){const chip=document.createElement('span');chip.className='message-token';chip.dataset.token=key;chip.contentEditable='false';chip.textContent=friendlyTokens[key];const selection=getSelection();if(selection?.rangeCount&&el('actionMessage').contains(selection.anchorNode)){const range=selection.getRangeAt(0);range.deleteContents();range.insertNode(chip);range.setStartAfter(chip);range.collapse(true);selection.removeAllRanges();selection.addRange(range);}else el('actionMessage').append(chip);el('actionMessage').focus();previewAction();}
function loadComposer(text){const editor=el('actionMessage');editor.replaceChildren();let offset=0;for(const match of text.matchAll(/\{(usuario|puntos|argumentos|comando|premio)\}/g)){editor.append(document.createTextNode(text.slice(offset,match.index)));const chip=document.createElement('span');chip.className='message-token';chip.dataset.token=match[1];chip.contentEditable='false';chip.textContent=friendlyTokens[match[1]];editor.append(chip);offset=match.index+match[0].length;}editor.append(document.createTextNode(text.slice(offset)));previewAction();}
function previewAction(){const text=composerValue();el('actionExample').textContent=el('actionKind').value==='help'?'Comandos disponibles: !puntos, !spin…':sampleMessage(text)||'Tu mensaje aparecerá aquí.';el('messageLength').textContent=text.length+' / 500';el('saveAction').disabled=text.length>500;el('messageFields').hidden=el('actionKind').value==='help';}
function editAction(action,returnToCommand=false){editingAction=action?.id||'';el('actionFormTitle').textContent=action?'Editar acción':'Nueva acción';el('actionName').value=action?.name||'';el('actionKind').value=action?.kind||'response';el('actionKind').disabled=!!action;el('actionReturn').hidden=!returnToCommand;loadComposer(action?.response||'Hola {usuario}');location.hash='actions';el('actionName').focus();}
const originalRenderCommands=renderCommands;
renderCommands=function(state){
 const actions=state.actions||[],previous=el('commandAction').value,signature=JSON.stringify([actions,(state.commands||[]).map(c=>[c.trigger,c.actionId])]);
 if(signature!==actionSignature){actionSignature=signature;el('commandAction').replaceChildren(Object.assign(document.createElement('option'),{value:'',textContent:'Elige una acción'}),...actions.map(action=>{const option=document.createElement('option');option.value=action.id;option.textContent=action.name;return option;}));if(actions.some(a=>a.id===previous))el('commandAction').value=previous;else el('commandAction').value='';
 el('actionList').replaceChildren(...actions.map(action=>{const row=document.createElement('article');row.className='command-row';const info=document.createElement('div'),name=document.createElement('b'),detail=document.createElement('small'),count=document.createElement('span');name.textContent=action.name;detail.textContent=friendlyFunctions[action.kind];const used=(state.commands||[]).filter(c=>c.actionId===action.id),rules=(state.eventRules?.rules||[]).filter(r=>r.actionId===action.id);count.textContent=[used.length?'Comandos: '+used.map(c=>c.trigger).join(', '):'',rules.length?'Reglas: '+rules.map(r=>r.name).join(', '):''].filter(Boolean).join(' · ')||'Lista para vincular a un comando o regla';info.append(name,detail,count);const edit=document.createElement('button');edit.className='secondary';edit.textContent='Editar';edit.setAttribute('aria-label','Editar acción '+action.name);edit.onclick=()=>editAction(action);row.append(info,edit);return row;}));el('actionCount').textContent=actions.length;}
 originalRenderCommands(state);commandActionChanged();
};
commandActionChanged=function(){const action=lastState?.actions?.find(a=>a.id===el('commandAction').value),kind=action?.kind||'response',fixed=['spin','plinko','slots777'].includes(kind)?(lastState?.gamePolicy?.[kind]?.stake??(kind==='plinko'?15:100)):['points','help'].includes(kind)?0:null;el('commandCost').readOnly=fixed!==null;if(fixed!==null)el('commandCost').value=fixed;el('commandActionHint').textContent=['spin','plinko','slots777'].includes(kind)?'El costo se configura en el editor de este juego y también se aplica a sus comandos. Usa puntos de la fuente activa; TikTok y simulador tienen saldos separados.':'El resultado se muestra aquí en StreamNest. Todavía no se envía al chat de TikTok.';el('commandExample').textContent=kind==='help'?'Comandos disponibles: !puntos, !spin…':action?actionExampleMessage(action):'Elige o crea una acción para ver qué ocurrirá.';el('editLinkedAction').disabled=!action;};
editCommand=function(command){editingCommand=command?.id||'';el('commandFormTitle').textContent=command?'Editar '+command.trigger:'Nuevo comando';el('commandName').value=command?.name||'';el('commandTrigger').value=command?.trigger||'';const linked=lastState?.actions?.find(a=>a.id===command?.actionId)||lastState?.actions?.find(a=>a.kind===command?.action&&a.response===command?.response);el('commandAction').value=linked?.id||'';el('commandCost').value=command?.cost||0;el('commandCooldown').value=command?.cooldown??5;el('commandEnabled').checked=command?.enabled??true;commandActionChanged();el('commandTrigger').focus();};
el('commandAction').onchange=commandActionChanged;el('commandTrigger').addEventListener('input',commandActionChanged);
el('createLinkedAction').onclick=()=>editAction(null,true);el('editLinkedAction').onclick=()=>{const action=lastState?.actions?.find(a=>a.id===el('commandAction').value);if(action)editAction(action,true);};
el('newAction').onclick=()=>editAction(null);el('actionReturn').onclick=()=>{location.hash='commands';};
el('actionKind').onchange=()=>{const kind=el('actionKind').value;loadComposer(kind==='points'?'{usuario}, tienes {puntos} puntos.':['spin','plinko','slots777'].includes(kind)?'{usuario}, ganaste {premio} puntos. Ahora tienes {puntos}.':kind==='help'?'':'Hola {usuario}');};
el('actionMessage').oninput=previewAction;
el('actionMessage').onpaste=event=>{event.preventDefault();const text=event.clipboardData.getData('text/plain');const selection=getSelection();if(selection?.rangeCount&&el('actionMessage').contains(selection.anchorNode)){const range=selection.getRangeAt(0);range.deleteContents();const node=document.createTextNode(text);range.insertNode(node);range.setStartAfter(node);range.collapse(true);selection.removeAllRanges();selection.addRange(range);}else el('actionMessage').append(document.createTextNode(text));previewAction();};
document.querySelectorAll('[data-insert-token]').forEach(button=>{button.onmousedown=event=>event.preventDefault();button.onclick=()=>insertMessageToken(button.dataset.insertToken);});
loadComposer('Hola {usuario}');if(lastState)renderCommands(lastState);

function activityDescription(event){return event.kind==='comment'?event.text:event.kind==='follow'?'Empezó a seguirte':event.kind==='share'?'Compartió el LIVE':fmt(event.amount)+(event.kind==='like'?' likes':' diamantes');}
