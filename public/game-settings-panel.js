const mounted=new WeakSet(),games=['spin','plinko','slots777'];
const gameNames={spin:'Spin',plinko:'Plinko',slots777:'777'},symbols=['Siete','Diamante','Campana','Estrella','Cerezas','Limón'];
const storageKey='streamnest-game-policy-drafts-v1',format=n=>Number(n).toLocaleString('es-HN',{maximumFractionDigits:2});
let savedDrafts={};try{const value=JSON.parse(sessionStorage.getItem(storageKey)||'{}');if(value&&typeof value==='object'&&!Array.isArray(value))savedDrafts=value;}catch{}
function clone(value){return JSON.parse(JSON.stringify(value));}
function persist(){try{sessionStorage.setItem(storageKey,JSON.stringify(savedDrafts));return true;}catch{return false;}}
function formValue(policy,game){return {revision:policy.revision,game,stake:policy[game].stake,weights:[...policy[game].weights],...(game==='slots777'?{triples:[...policy[game].triples],pair:policy[game].pair}:{prizes:[...policy[game].prizes]})};}
export function mountGameSettings(container){
 if(!container||mounted.has(container))return;mounted.add(container);container.classList.add('game-settings-panel');
 container.innerHTML=`<details class="game-settings-disclosure"><summary>Configurar costo y premios</summary><div class="game-settings-body"><p class="game-settings-scope">Puntos virtuales de la fuente activa: simulador o TikTok. Los cambios se usan en partidas nuevas; los resultados ya confirmados se conservan.</p><form data-policy-form><label>Costo de cada partida en puntos<input data-policy-stake type="number" min="1" max="1000000" step="1" inputmode="numeric" required></label><p class="game-settings-help">El costo también se actualiza en los comandos de este juego.</p><div data-policy-rows></div><label data-policy-pair-label hidden>Premio por una pareja · veces el costo<input data-policy-pair type="number" min="0" max="100" step="1" inputmode="numeric"></label><p data-policy-weights-help class="game-settings-help"></p><output data-policy-average class="game-policy-average"></output><div class="game-settings-actions"><button class="primary" type="submit" data-policy-save>Guardar configuración</button><button class="secondary" type="button" data-policy-reload>Cargar lo guardado</button></div></form><p data-policy-status role="status" aria-live="polite"></p></div></details>`;
 const get=selector=>container.querySelector(selector),form=get('[data-policy-form]'),rows=get('[data-policy-rows]'),stake=get('[data-policy-stake]'),pair=get('[data-policy-pair]'),note=get('[data-policy-status]');
 let state=lastState,currentGame=null,draft=null,baseline=null,busy=false;
 function message(text,error=false){note.textContent=text;note.classList.toggle('game-policy-error',error);}
 function dirty(){return Boolean(draft&&baseline&&JSON.stringify(draft)!==JSON.stringify(baseline));}
 function conflict(){return Boolean(draft&&state?.gamePolicy&&draft.revision!==state.gamePolicy.revision);}
 function controls(){
  for(const input of form.querySelectorAll('input'))input.disabled=busy||!draft;
  get('[data-policy-save]').disabled=busy||!draft||!dirty()||conflict();get('[data-policy-reload]').disabled=busy||!state?.gamePolicy;
 }
 function remember(){if(!currentGame||!draft)return;if(dirty())savedDrafts[currentGame]={value:clone(draft),baseline:clone(baseline)};else delete savedDrafts[currentGame];return persist();}
 function numericInput(label,value,min,max,onInput){
  const field=document.createElement('label'),text=document.createElement('span'),input=document.createElement('input');text.textContent=label;input.type='number';input.min=String(min);input.max=String(max);input.step='1';input.inputMode='numeric';input.required=true;input.value=String(value);field.append(text,input);input.oninput=()=>onInput(input.value===''?null:Number(input.value));return field;
 }
 function changed(){const stored=remember();summary();message(stored?'Cambios sin guardar. El juego conserva la configuración guardada.':'Cambios sin guardar. Mantén esta pestaña abierta para conservar este borrador.');controls();}
 function probabilities(){const values=draft?.weights||[],total=values.reduce((sum,n)=>sum+(Number.isSafeInteger(n)&&n>=0?n:0),0);return values.map(n=>total>0&&Number.isSafeInteger(n)&&n>=0?n/total:0);}
 function summary(){
  if(!draft)return;const chance=probabilities(),valid=validate(false),outputs=[...rows.querySelectorAll('[data-policy-chance]')];outputs.forEach((output,index)=>output.textContent=format(chance[index]*100)+' %');
  if(valid){get('[data-policy-average]').textContent='Completa los valores para ver el premio promedio teórico.';return;}
  let average=0;
  if(currentGame==='slots777'){
   for(let a=0;a<6;a++)for(let b=0;b<6;b++)for(let c=0;c<6;c++){const multiplier=a===b&&b===c?draft.triples[a]:a===b||a===c||b===c?draft.pair:0;average+=chance[a]*chance[b]*chance[c]*draft.stake*multiplier;}
  }else average=draft.prizes.reduce((sum,prize,index)=>sum+prize*chance[index],0);
  get('[data-policy-average]').textContent='Premio promedio teórico: '+format(average)+' puntos por partida de '+format(draft.stake)+'. Es el premio total; cada partida puede dar un resultado distinto.';
 }
 function validate(show=true){
  let error='';if(!draft||!Number.isSafeInteger(draft.stake)||draft.stake<1||draft.stake>1000000)error='Usa un costo entero entre 1 y 1,000,000 puntos.';
  else if(draft.weights.some(n=>!Number.isSafeInteger(n)||n<0||n>10000)||draft.weights.reduce((a,b)=>a+b,0)<=0)error='Usa pesos enteros entre 0 y 10,000 y deja al menos uno mayor que cero.';
  else if(currentGame==='slots777'&&(draft.triples.some(n=>!Number.isSafeInteger(n)||n<0||n>1000)||!Number.isSafeInteger(draft.pair)||draft.pair<0||draft.pair>100))error='Usa premios triples de 0 a 1,000 veces el costo y pareja de 0 a 100 veces.';
  else if(currentGame!=='slots777'&&draft.prizes.some(n=>!Number.isSafeInteger(n)||n<0||n>1000000000))error='Usa premios totales enteros entre 0 y 1,000,000,000 puntos.';
  if(show&&error)message(error,true);return error;
 }
 function showDraft(){
  if(!draft)return;stake.value=String(draft.stake);pair.value=String(draft.pair??0);get('[data-policy-pair-label]').hidden=currentGame!=='slots777';
  get('[data-policy-weights-help]').textContent=currentGame==='slots777'?'Los pesos se aplican a cada rodillo por separado. Un peso 2 tiene el doble de posibilidad que 1; 0 hace que ese símbolo no salga. Tres símbolos distintos no dan premio.':'Un peso 2 tiene el doble de posibilidad que 1; 0 hace que esa casilla no salga. Los porcentajes se calculan con el total de pesos. El tamaño o la posición de las casillas no representa sus posibilidades.';
  rows.replaceChildren(...draft.weights.map((weight,index)=>{
   const row=document.createElement('fieldset'),legend=document.createElement('legend'),chance=document.createElement('output');row.className='game-policy-row';legend.textContent=currentGame==='slots777'?symbols[index]:'Casilla '+(index+1);chance.dataset.policyChance='';chance.setAttribute('aria-label','Probabilidad de '+legend.textContent);row.append(legend);
   const prizes=currentGame==='slots777'?draft.triples:draft.prizes;
   row.append(numericInput(currentGame==='slots777'?'Triple · veces el costo':'Premio total en puntos',prizes[index],0,currentGame==='slots777'?1000:1000000000,value=>{prizes[index]=value;changed();}),numericInput('Peso',weight,0,10000,value=>{draft.weights[index]=value;changed();}),chance);return row;
  }));summary();controls();
 }
 function loadPolicy(){if(!currentGame||!state?.gamePolicy?.[currentGame])return;draft=formValue(state.gamePolicy,currentGame);baseline=clone(draft);delete savedDrafts[currentGame];persist();showDraft();message('Configuración de '+gameNames[currentGame]+' guardada en tu PC.');}
 function selectGame(){
  const next=el('overlayChoice')?.value;if(!games.includes(next)){container.hidden=true;return;}
  container.hidden=false;if(next===currentGame&&draft){if(conflict())message('La configuración cambió en otra vista. Tu borrador se conserva; carga lo guardado antes de seguir.',true);controls();return;}
  remember();currentGame=next;if(!state?.gamePolicy?.[currentGame]){draft=null;baseline=null;message('Esperando la configuración de este juego…');controls();return;}
  const saved=savedDrafts[currentGame],expectedLength=currentGame==='spin'?12:currentGame==='plinko'?5:6;const recoverable=saved?.value?.game===currentGame&&saved.baseline&&Array.isArray(saved.value.weights)&&saved.value.weights.length===expectedLength&&Array.isArray(saved.baseline.weights)&&saved.baseline.weights.length===expectedLength&&(currentGame==='slots777'?Array.isArray(saved.value.triples)&&saved.value.triples.length===6:Array.isArray(saved.value.prizes)&&saved.value.prizes.length===expectedLength);if(recoverable){draft=clone(saved.value);baseline=clone(saved.baseline);showDraft();message(conflict()?'La configuración cambió. Tu borrador sigue aquí; carga lo guardado para continuar.':'Borrador recuperado. Revisa y guarda cuando esté listo.',conflict());}else loadPolicy();
 }
 stake.oninput=()=>{if(draft){draft.stake=stake.value===''?null:Number(stake.value);changed();}};pair.oninput=()=>{if(draft){draft.pair=pair.value===''?null:Number(pair.value);changed();}};
 form.onsubmit=async event=>{
  event.preventDefault();if(busy||!draft||!dirty()||conflict()||validate())return;const body=clone(draft),game=currentGame;busy=true;controls();message('Guardando configuración de '+gameNames[game]+'…');
  try{const next=await post('games/policy/save',body);state=next;delete savedDrafts[game];persist();if(currentGame===game){draft=formValue(next.gamePolicy,game);baseline=clone(draft);}render(next);if(currentGame===game){showDraft();message('Configuración guardada. Se usará en partidas nuevas; las anteriores conservan su resultado.');}}
  catch(error){message(error.message+' Tu borrador se conserva. Carga lo guardado para comprobar el estado actual.',true);}
  finally{busy=false;controls();}
 };
 get('[data-policy-reload]').onclick=async()=>{if(busy)return;busy=true;controls();try{const response=await fetch('/api/state');if(!response.ok)throw Error('No se pudo cargar la configuración guardada.');const next=await response.json();state=next;render(next);loadPolicy();}catch(error){message(error.message+' Tu borrador se conserva.',true);}finally{busy=false;controls();}};
 el('overlayChoice').addEventListener('change',()=>{state=lastState||state;selectGame();});addEventListener('hashchange',selectGame);
 addEventListener('streamnest-rules-state',event=>{state=event.detail;if(!currentGame||!draft){selectGame();return;}if(!dirty()&&!busy&&draft.revision!==state.gamePolicy?.revision)loadPolicy();else if(dirty()&&conflict())message('La configuración cambió en otra vista. Tu borrador sigue aquí; carga lo guardado antes de guardar.',true);controls();});
 selectGame();controls();
}
const container=document.getElementById('gameSettingsFields');if(container)mountGameSettings(container);

// 0.64: visual options per game (title, color tone and, for Spin, sound). Saved apart from costs and odds.
const lookMounted=new WeakSet();
export function mountGameAppearance(anchor){
 if(!anchor||lookMounted.has(anchor))return;lookMounted.add(anchor);
 const box=document.createElement('div');box.className='game-settings-panel game-appearance-panel';box.hidden=true;anchor.after(box);
 box.innerHTML=`<details class="game-settings-disclosure"><summary>Apariencia del juego</summary><div class="game-settings-body"><form data-look-form>
 <div data-look-title-fields><label>Título que se ve en el juego<input data-look-title type="text" maxlength="30" autocomplete="off" spellcheck="false"></label><p class="game-settings-help">Hasta 30 caracteres. Se ajusta solo para caber en una línea. Déjalo vacío para no mostrar título.</p></div>
 <label>Tono de color · <output data-look-hue-value>0°</output><input data-look-hue type="range" min="0" max="359" step="1"></label><p class="game-settings-help">0° = colores originales. Mueve la barra para cambiar todos los colores del juego a la vez.</p>
 <div data-look-sound-fields><label class="game-look-check"><input data-look-sound type="checkbox">Sonido del giro y del resultado</label><label>Volumen · <output data-look-volume-value>60 %</output><input data-look-volume type="range" min="0" max="100" step="5"></label><p class="game-settings-help">Para escucharlo en tu transmisión, activa “Controlar audio mediante OBS” en la fuente de navegador.</p></div>
 <div class="game-settings-actions"><button class="primary" type="submit" data-look-save>Guardar apariencia</button><button class="secondary" type="button" data-look-reset>Volver a lo original</button></div></form><p data-look-status role="status" aria-live="polite"></p></div></details>`;
 const get=s=>box.querySelector(s),form=get('[data-look-form]'),title=get('[data-look-title]'),hue=get('[data-look-hue]'),sound=get('[data-look-sound]'),volume=get('[data-look-volume]'),note=get('[data-look-status]');
 const originals={spin:{title:'★ RULETA ★',hue:0,sound:false,volume:60},plinko:{title:'PLINKO DROP',hue:0},slots777:{hue:0}};
 let game=null,busy=false,dirty=false;
 const look=()=>lastState?.gameAppearance;
 function outputs(){get('[data-look-hue-value]').textContent=hue.value+'°';get('[data-look-volume-value]').textContent=volume.value+' %';volume.disabled=busy||!sound.checked;}
 function fill(values){title.value=values.title??'';hue.value=String(values.hue);if(game==='spin'){sound.checked=values.sound;volume.value=String(values.volume);}outputs();}
 function load(){const saved=look();if(!game||!saved?.[game])return;fill(saved[game]);dirty=false;note.textContent='Apariencia de '+gameNames[game]+' guardada en tu PC.';}
 function controls(){for(const input of form.querySelectorAll('input'))input.disabled=busy;get('[data-look-save]').disabled=busy||!dirty;get('[data-look-reset]').disabled=busy;outputs();}
 function select(){const next=el('overlayChoice')?.value;if(!games.includes(next)){box.hidden=true;game=null;return;}box.hidden=false;get('[data-look-sound-fields]').hidden=next!=='spin';get('[data-look-title-fields]').hidden=next==='slots777';if(next!==game||!dirty){game=next;load();}controls();}
 form.addEventListener('input',()=>{dirty=true;note.textContent='Cambios sin guardar.';controls();});
 get('[data-look-reset]').onclick=()=>{if(!game)return;fill(originals[game]);dirty=true;note.textContent='Valores originales listos. Pulsa Guardar apariencia para aplicarlos.';controls();};
 form.onsubmit=async event=>{
  event.preventDefault();const saved=look();if(busy||!game||!saved||!dirty)return;
  const body={revision:saved.revision,spin:{...saved.spin},plinko:{...saved.plinko},slots777:{...saved.slots777}};
  body[game]=game==='slots777'?{hue:Number(hue.value)}:{...body[game],title:title.value,hue:Number(hue.value)};if(game==='spin')body.spin={...body.spin,sound:sound.checked,volume:Number(volume.value)};
  busy=true;controls();note.textContent='Guardando apariencia…';
  try{const next=await post('games/appearance/save',body);dirty=false;render(next);load();note.textContent='Apariencia guardada. Las fuentes abiertas en OBS se actualizan solas.';}
  catch(error){note.textContent=error.message;}finally{busy=false;controls();}
 };
 el('overlayChoice')?.addEventListener('change',select);addEventListener('hashchange',select);
 addEventListener('streamnest-rules-state',()=>{if(!game){select();return;}if(!dirty&&!busy)load();});
 select();controls();
}
if(container)mountGameAppearance(container);
