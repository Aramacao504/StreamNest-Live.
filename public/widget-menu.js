import './alert-editor.js';
// Shared inspector structure: one visual language, controls appropriate to each widget.
function menuGroup(title,nodes){const fieldset=document.createElement('fieldset');fieldset.className='widget-menu-section';const legend=document.createElement('legend');legend.textContent=title;fieldset.append(legend,...nodes);return fieldset;}
const config=el('config'),motion=el('motion').closest('label'),save=config.querySelector('[type=submit]');config.insertBefore(menuGroup('MOVIMIENTO GENERAL',[motion]),save);save.before(menuGroup('07 / GUARDAR',[]));save.previousElementSibling.append(save);
if(el('overlayChoice').value==='likes')save.textContent='Guardar barra';
el('likesFields').firstElementChild.insertAdjacentHTML('beforeend','<p class="field-help">Esta vista muestra tu borrador. Guardar barra aplica el diseño a OBS; no cambia los likes acumulados.</p>');
const custom=el('customWidgetForm');const name=el('customName').closest('label'),source=el('customSource').closest('label'),text=el('customText').closest('label'),help=el('customSourceHelp'),contentGroup=menuGroup('01 / CONTENIDO',[]);custom.insertBefore(contentGroup,name);contentGroup.append(name,source,text,help);
const typography=el('customFontSize').closest('.fields'),align=el('customAlign').closest('label'),appearanceGroup=menuGroup('02 / APARIENCIA',[]);custom.insertBefore(appearanceGroup,typography);appearanceGroup.append(typography,align);
custom.querySelector('.widget-advanced').classList.add('widget-menu-section');
const community=el('widgetConfig');for(const [id,title] of []){const box=el(id);box.prepend(Object.assign(document.createElement('h3'),{className:'widget-menu-title',textContent:title}));}
const alerts=el('alertForm');if(alerts){const h=alerts.querySelector('h3');if(h){h.hidden=true;}}


// General preferences belong to the studio, outside the selected widget's save.
const generalPreferences=document.createElement('details');generalPreferences.id='generalMotionPreferences';generalPreferences.className='general-preferences';
const generalSummary=document.createElement('summary');generalSummary.textContent='Animaciones de todos los widgets';
const generalScope=document.createElement('p');generalScope.id='generalMotionScope';generalScope.className='field-help';generalScope.textContent='Preferencia general. Este guardado cambia las animaciones de los widgets; el diseño de la alerta se guarda con Guardar alertas.';
generalPreferences.append(generalSummary,generalScope);config.before(generalPreferences);
const generalHeading=motion.closest('fieldset')?.querySelector('legend'),saveHeading=save.closest('fieldset')?.querySelector('legend');
const originalHeading=generalHeading?.textContent,originalSaveHeading=saveHeading?.textContent,originalMotion=motion.querySelector('span')?.textContent;
function scopeGeneralPreferences(){
 const kind=el('overlayChoice').value,separate=kind!=='likes'&&kind!=='custom';
 generalPreferences.hidden=!separate;
 if(separate){
  if(config.parentElement!==generalPreferences){config.before(generalPreferences);generalPreferences.append(config);}
  if(generalHeading)generalHeading.textContent='Preferencia general';
  if(saveHeading)saveHeading.textContent='Aplicar a todos los widgets';
  if(motion.querySelector('span'))motion.querySelector('span').textContent='Activar animaciones en todos los widgets';
  save.textContent='Guardar animaciones generales';
  generalScope.textContent=kind==='alerts'?'Preferencia general. Este guardado cambia las animaciones de todos los widgets. El diseño, la entrada y el sonido de esta alerta se guardan con Guardar alertas.':'Preferencia general. Este guardado cambia las animaciones de todos los widgets. Guarda el diseño del widget por separado, con su propio botón.';
 }else{
  if(config.parentElement===generalPreferences)generalPreferences.before(config);
  if(generalHeading)generalHeading.textContent=originalHeading;
  if(saveHeading)saveHeading.textContent=originalSaveHeading;
  if(motion.querySelector('span'))motion.querySelector('span').textContent=originalMotion;
 }
}
const previousScopedChoice=el('overlayChoice').onchange;el('overlayChoice').onchange=()=>{previousScopedChoice();scopeGeneralPreferences();};
addEventListener('hashchange',scopeGeneralPreferences);scopeGeneralPreferences();
