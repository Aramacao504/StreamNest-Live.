import {openCustom,currentCustomWidgetId} from './widget-editor.js';
import {INCLUDED_WIDGETS,customWidgetOptions} from './navigation-model.js';
const studio=el('studio'),switcher=document.createElement('div');switcher.className='widget-switcher';switcher.innerHTML='<label for="widgetSwitcher">Widget que estás editando<select id="widgetSwitcher"></select></label>';
const back=document.createElement('a');back.className='editor-back';back.href='#widgets';back.textContent='Volver a Widgets';switcher.prepend(back);
studio.prepend(switcher);const create=document.querySelector('.document-bar [data-create-widget]');if(create)switcher.append(create);
let signature='';
function syncWidgetSwitcher(){
 const current=currentCustomWidgetId(),selected=current?'custom:'+current:el('overlayChoice').value,custom=customWidgetOptions(lastState?.customWidgets||[]),next=JSON.stringify([custom,current]);
 const select=el('widgetSwitcher');
 if(signature!==next){signature=next;select.replaceChildren();const included=document.createElement('optgroup');included.label='Widgets incluidos';for(const [value,label] of INCLUDED_WIDGETS){const option=document.createElement('option');option.value=value;option.textContent=label;included.append(option);}select.append(included);
  if(custom.length){const group=document.createElement('optgroup');group.label='Creados por ti';for(const item of custom){const option=document.createElement('option');option.value=item.value;option.textContent=item.label;group.append(option);}select.append(group);}
  if(current&&!custom.some(item=>item.value===selected)){const option=document.createElement('option');option.value=selected;option.textContent='Widget actual · borrador o archivado';select.append(option);}
 }
 select.value=selected;
}
el('widgetSwitcher').onchange=()=>{const value=el('widgetSwitcher').value;if(value.startsWith('custom:')){const widget=lastState?.customWidgets?.find(item=>'custom:'+item.id===value&&!item.archived);if(widget){openCustom(widget);el('overlayChoice').dispatchEvent(new Event('change',{bubbles:true}));}}else{el('overlayChoice').value=value;el('overlayChoice').dispatchEvent(new Event('change',{bubbles:true}));location.hash=value==='alerts'?'alerts':'studio';}syncWidgetSwitcher();};
const previousChoice=el('overlayChoice').onchange;el('overlayChoice').onchange=()=>{previousChoice();syncWidgetSwitcher();};
const previousRender=renderCommands;renderCommands=function(state){previousRender(state);queueMicrotask(syncWidgetSwitcher);};
const selectedObserver=new MutationObserver(syncWidgetSwitcher);selectedObserver.observe(el('propertyTitle'),{childList:true,subtree:true,characterData:true});syncWidgetSwitcher();
// A disclosure menu on phones keeps the same navigation and labels as desktop.
const sidebar=document.querySelector('.sidebar'),nav=sidebar.querySelector('nav');nav.id='studyNavigation';
// Compact reference navigation keeps native hover labels and accessible names.
const navTip=document.createElement('div');navTip.className='nav-tooltip';navTip.hidden=true;navTip.setAttribute('aria-hidden','true');document.body.append(navTip);
for(const link of nav.querySelectorAll('a')){
 const label=link.querySelector('.nav-label')?.textContent.trim()||link.getAttribute('aria-label');
 if(label){link.title=label;link.setAttribute('aria-label',label);const show=()=>{if(matchMedia('(max-width:720px)').matches)return;const rect=link.getBoundingClientRect();navTip.textContent=label;navTip.style.left=(sidebar.getBoundingClientRect().right+10)+'px';navTip.style.top=(rect.top+rect.height/2)+'px';navTip.hidden=false;};for(const event of ['pointerenter','focus'])link.addEventListener(event,show);for(const event of ['pointerleave','blur','click'])link.addEventListener(event,()=>{navTip.hidden=true;});}
}
addEventListener('keydown',event=>{if(event.key==='Escape')navTip.hidden=true;});
// A single library sheet replaces the previous stack of detached command cards.
for(const id of ['commandList','actionList']){
 const list=el(id),heading=list?.previousElementSibling;
 if(!list||!heading)continue;
 const sheet=document.createElement('section');sheet.className='library-sheet';
 const title=heading.querySelector('h2');if(title){if(!title.id)title.id=id+'Heading';sheet.setAttribute('aria-labelledby',title.id);}
 heading.before(sheet);sheet.append(heading,list);
}
const menu=document.createElement('button');menu.type='button';menu.id='mobileMenuToggle';menu.className='mobile-menu-toggle';menu.textContent='Menú';menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-controls','studyNavigation');sidebar.querySelector('.brand').after(menu);
const mobile=matchMedia('(max-width:720px)');
function closeMenu(focus=false){sidebar.dataset.menuOpen='false';menu.setAttribute('aria-expanded','false');menu.textContent='Menú';if(focus)menu.focus();}
menu.onclick=()=>{const open=sidebar.dataset.menuOpen!=='true';sidebar.dataset.menuOpen=String(open);menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Cerrar menú':'Menú';};
nav.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
addEventListener('keydown',event=>{if(mobile.matches&&sidebar.dataset.menuOpen==='true'&&event.key==='Escape'){event.preventDefault();closeMenu(true);}});
addEventListener('pointerdown',event=>{if(mobile.matches&&sidebar.dataset.menuOpen==='true'&&!sidebar.contains(event.target)&&!menu.contains(event.target))closeMenu();});
mobile.addEventListener('change',()=>closeMenu());closeMenu();

// Keep canvas controls in normal flow: their height grows with wrapping.
const previewPanel=document.querySelector('.preview-panel'),toolbar=document.querySelector('.canvas-toolbar');
el('previewStage').after(toolbar);
toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','Herramientas de la vista previa');
const actualSize=document.createElement('button');actualSize.type='button';actualSize.id='zoomActual';actualSize.className='fit-button';actualSize.textContent='Tamaño real';actualSize.title='Tamaño real (100 %). Desplázate por el lienzo para revisar los detalles';
actualSize.onclick=()=>{canvasZoom=1;resizePreview();};el('zoomFit').after(actualSize);
const editTools=document.createElement('div');editTools.className='canvas-edit-tools';editTools.setAttribute('role','group');editTools.setAttribute('aria-label','Editar la barra de likes');for(const id of ['undoBar','redoBar','editorGuides','arrangeAdornments'])editTools.append(el(id));toolbar.append(editTools);
const expand=document.createElement('button');expand.type='button';expand.id='expandCanvas';expand.className='secondary';expand.textContent='Ampliar vista';expand.setAttribute('aria-pressed','false');expand.setAttribute('aria-controls','previewStage');
// Preserve background state while the expanded canvas owns keyboard focus.
let backgroundState=[];
function canvasExpanded(){return document.body.classList.contains('canvas-expanded');}
expand.onclick=()=>{
 const active=!canvasExpanded();document.body.classList.toggle('canvas-expanded',active);
 if(active){for(let node=studio;node&&node!==document.body;node=node.parentElement){for(const sibling of node.parentElement.children){if(sibling!==node){backgroundState.push([sibling,sibling.inert]);sibling.inert=true;}}}}
 else{for(const [node,inert]of backgroundState)node.inert=inert;backgroundState=[];}
 expand.setAttribute('aria-pressed',String(active));expand.textContent=active?'Volver a editar':'Ampliar vista';resizePreview();expand.focus({preventScroll:true});
};switcher.append(expand);
function canvasKey(event){
 if(!canvasExpanded()||event.defaultPrevented)return;
 if(event.key==='Escape'){event.preventDefault();expand.click();return;}
 if(event.key!=='Tab')return;
 const controls=[...studio.querySelectorAll('a[href],button,input,select,textarea,iframe,[tabindex]')].filter(node=>node.tabIndex>=0&&!node.disabled&&!node.closest('[inert],[hidden]')&&node.getClientRects().length&&getComputedStyle(node).visibility!=='hidden');
 const first=controls[0],last=controls.at(-1);
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
}
addEventListener('keydown',canvasKey);
// Same-origin previews also offer Escape while editing an adornment.
el('overlayPreview').addEventListener('load',()=>{try{el('overlayPreview').contentDocument?.addEventListener('keydown',event=>{if(event.key==='Escape')canvasKey(event);});}catch{}});
mobile.addEventListener('change',()=>{if(canvasExpanded())expand.click();});
const skip=document.querySelector('.skip-navigation');skip.addEventListener('click',event=>{event.preventDefault();el('mainContent').focus({preventScroll:true});});
addEventListener('hashchange',()=>{if(document.body.dataset.page!=='studio'&&document.body.classList.contains('canvas-expanded'))expand.click();});

// Native disclosures preserve the real inputs, drafts and save handlers.
for(const container of [el('chatFields'),el('rankingFields'),el('alertForm'),el('customWidgetForm')]){
 if(!container)continue;
 const sections=[...container.querySelectorAll(':scope > .widget-menu-section')].filter(node=>node.tagName==='FIELDSET');
 sections.forEach((section,index)=>{
  const legend=section.querySelector('legend');if(!legend)return;
  const label=legend.textContent.replace(/^\d+\s*\/\s*/,'').trim().toLocaleLowerCase('es'),title=label.charAt(0).toLocaleUpperCase('es')+label.slice(1);
  const details=document.createElement('details'),summary=document.createElement('summary');details.className='widget-category';details.open=index===0;summary.textContent=title;
  section.setAttribute('aria-label',title);legend.remove();section.before(details);details.append(summary,section);
 });
}
