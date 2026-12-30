import './catalog-previews.js';

// Real application shell: move mounted nodes, never clone their controllers.
const get=id=>document.getElementById(id),side=document.querySelector('.sidebar'),top=document.querySelector('.topbar'),nav=get('studyNavigation'),menu=get('mobileMenuToggle');
const brand=side.querySelector('.brand'),breadcrumb=top.querySelector('.breadcrumb');
document.body.prepend(top);if(brand)top.prepend(brand);if(menu&&brand)brand.after(menu);side.prepend(nav);
for(const child of side.children)if(child!==nav)child.hidden=true;

const groups=[
 {id:'home',label:'Inicio',href:'#home',pages:['home']},
 {id:'widgets',label:'Widgets',href:'#widgets',pages:['widgets','studio','alerts','notifications']},
 {id:'community',label:'Comunidad',href:'#community',pages:['community']},
 {id:'automation',label:'Automatización',href:'#commands',pages:['commands','actions','rules','reader']},
 {id:'connections',label:'Conexiones',href:'#connection',pages:['connection','spotify']}
];
const primary=document.createElement('nav');primary.id='deskPrimaryNavigation';primary.className='desk-primary-nav';primary.setAttribute('aria-label','Secciones principales');
for(const group of groups){const link=document.createElement('a');link.href=group.href;link.dataset.primaryGroup=group.id;link.textContent=group.label;primary.append(link);}
if(brand)brand.after(primary);else top.prepend(primary);
const context=document.createElement('div');context.className='desk-context';if(breadcrumb)context.append(breadcrumb);context.append(side);top.after(context);
const skip=document.querySelector('.skip-navigation');if(skip)document.body.prepend(skip);
if(menu)menu.setAttribute('aria-controls','deskPrimaryNavigation studyNavigation');
function closeDeskMenu(){side.dataset.menuOpen='false';if(menu){menu.setAttribute('aria-expanded','false');menu.textContent='Menú';}}
function syncNavigation(){
 const route=document.body.dataset.page||'home',group=groups.find(item=>item.pages.includes(route))||groups[0];
 for(const link of primary.querySelectorAll('a')){const current=link.dataset.primaryGroup===group.id;link.classList.toggle('active',current);if(current)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
 for(const page of group.pages){const link=nav.querySelector('a[data-page="'+page+'"]');if(link)nav.append(link);}
 let visible=0;for(const link of nav.querySelectorAll('a[data-page]')){link.hidden=!group.pages.includes(link.dataset.page);if(!link.hidden)visible++;}
 side.dataset.group=group.id;side.dataset.single=String(visible<2);document.body.dataset.deskGroup=group.id;
}
primary.addEventListener('click',event=>{if(event.target.closest('a'))closeDeskMenu();});
// The legacy outside-click guard only knows .sidebar; keep primary links usable.
primary.addEventListener('pointerdown',event=>event.stopPropagation());
// Routes share ids with panels. Restore the application viewport after native anchor scrolling.
history.scrollRestoration='manual';
const routeTop=()=>requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:'instant'}));
addEventListener('load',routeTop,{once:true});
addEventListener('hashchange',()=>{syncNavigation();closeDeskMenu();routeTop();});
new MutationObserver(()=>{document.body.dataset.deskMenuOpen=String(side.dataset.menuOpen==='true');}).observe(side,{attributes:true,attributeFilter:['data-menu-open']});
document.body.dataset.deskMenuOpen=String(side.dataset.menuOpen==='true');syncNavigation();

// Home uses the original state-backed controls, preparation, statistics and activity.
const home=get('home'),intro=home.querySelector('.home-heading'),source=home.querySelector('.live-source'),columns=home.querySelector('.live-columns');
const oldControls=columns.querySelector('.live-panel'),rows=[...oldControls.querySelectorAll('.live-control')];
const activity=home.querySelector('[aria-labelledby="homeActivityTitle"]'),preparation=home.querySelector('[aria-labelledby="prepareTitle"]'),metrics=home.querySelector('.home-metrics'),sessionTitle=home.querySelector(':scope > .home-section-title'),shortcuts=home.querySelector('.live-shortcuts'),feedback=get('homeControlFeedback');
const shell=document.createElement('div');shell.className='desk-home';
const heading=document.createElement('header');heading.className='desk-home-heading';heading.innerHTML='<div><h1>Mesa de directo</h1><p>Tu escenario, los controles y la actividad de tu comunidad.</p></div><a class="secondary desk-connection-link" href="#connection">Revisar conexiones<svg aria-hidden="true"><use href="#i-open"/></svg></a>';
const workbench=document.createElement('div');workbench.className='desk-workbench';
const monitor=document.createElement('section');monitor.className='desk-monitor';monitor.setAttribute('aria-labelledby','deskMonitorTitle');
monitor.innerHTML='<header class="desk-monitor-head"><div><h2 id="deskMonitorTitle">Vista de emisión</h2><span id="deskMonitorSource" class="desk-monitor-source">Cargando datos locales…</span></div><button type="button" class="primary" id="live52Edit">Editar widget<svg aria-hidden="true"><use href="#i-open"/></svg></button></header><div class="desk-monitor-stage live52-preview"><iframe id="live52Preview" title="Vista del widget guardado" src="about:blank" tabindex="-1"></iframe><span class="live52-preview-caption">Diseño guardado · vista local</span></div><footer class="desk-widget-tabs live52-widget-tabs" role="group" aria-label="Widget de la vista previa"><button type="button" data-live52-widget="likes" aria-pressed="true"><svg aria-hidden="true"><use href="#i-heart"/></svg>Meta de likes</button><button type="button" data-live52-widget="chat" aria-pressed="false"><svg aria-hidden="true"><use href="#i-chat"/></svg>Chat</button><button type="button" data-live52-widget="ranking" aria-pressed="false"><svg aria-hidden="true"><use href="#i-ranking"/></svg>Ranking</button><a href="#widgets" aria-label="Ver todos los widgets">Ver todos<svg aria-hidden="true"><use href="#i-open"/></svg></a></footer>';
const prep=document.createElement('aside');prep.className='desk-preparation';prep.setAttribute('aria-labelledby','deskPreparationTitle');
const prepHead=document.createElement('div');prepHead.className='desk-preparation-head';prepHead.innerHTML='<h2 id="deskPreparationTitle">Antes de salir en vivo</h2><p>Conexión, fuentes y sonido, en su lugar.</p>';
source.className='desk-source';
const details=document.createElement('details');details.id='homePreparation';details.className='desk-preparation-details';const summary=document.createElement('summary');summary.textContent='Preparar mi directo';details.append(summary);preparation.querySelector('h2')?.remove();preparation.removeAttribute('aria-labelledby');preparation.className='desk-preparation-body';details.append(preparation);
shortcuts.className='desk-shortcuts';prep.append(prepHead,source,details,shortcuts);workbench.append(monitor,prep);

const controls=document.createElement('section');controls.className='desk-controls';controls.setAttribute('aria-labelledby','deskControlsTitle');
const controlsHead=document.createElement('div');controlsHead.className='desk-controls-heading';controlsHead.innerHTML='<h2 id="deskControlsTitle">Controles del directo</h2><span>En esta PC</span>';
const controlsGrid=document.createElement('div');controlsGrid.className='desk-control-grid';const controlIcons=['i-commands','i-reader','i-rules'];
rows.forEach((row,index)=>{row.className='desk-control live52-control';const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('aria-hidden','true');icon.innerHTML='<use href="#'+controlIcons[index]+'"/>';const badge=document.createElement('span');badge.className='desk-control-icon';badge.append(icon);row.prepend(badge);row.querySelector('a')?.classList.add('desk-control-link');controlsGrid.append(row);});
controls.append(controlsHead,controlsGrid,feedback);

const lower=document.createElement('div');lower.className='desk-lower';activity.className='desk-activity';activity.querySelector('h2').textContent='Actividad de tu comunidad';
const goal=document.createElement('section');goal.className='desk-goal';goal.setAttribute('aria-labelledby','live52GoalTitle');
goal.innerHTML='<header class="desk-goal-head"><h2 id="live52GoalTitle">Meta de likes</h2><button type="button" class="desk-icon-link" id="live52GoalEdit" aria-label="Editar meta de likes"><svg aria-hidden="true"><use href="#i-heart"/></svg></button></header><div class="desk-gauge live52-gauge" role="img" id="live52Gauge" aria-label="Esperando el progreso de likes"><svg viewBox="0 0 180 180" aria-hidden="true"><circle class="live52-gauge-track" cx="90" cy="90" r="72"/><circle class="live52-gauge-fill" cx="90" cy="90" r="72"/></svg><div><strong id="live52Percent">0<span>%</span></strong><span>de esta meta</span></div></div><p id="live52Remaining" class="desk-remaining">Esperando datos de la sesión</p>';
const peopleNote=document.createElement('p');peopleNote.className='desk-people-note';peopleNote.textContent='Participantes según eventos recibidos; no es la audiencia de TikTok.';
sessionTitle.className='desk-session-source';sessionTitle.querySelector('h2')?.remove();metrics.className='desk-stats';goal.append(sessionTitle,metrics,peopleNote);lower.append(activity,goal);
shell.append(heading,workbench,controls,lower);intro.remove();columns.remove();home.replaceChildren(shell);

// Existing home-dashboard controllers keep ownership of real operations.
const controlSources=[['homeBotToggle',()=>lastState?.bot?.enabled!==false,'Comandos'],['homeReaderToggle',()=>!get('readerStop').disabled,'Lector de chat'],['homeRulesToggle',()=>lastState?.eventRules?.enabled!==false,'Reglas del directo']];
function switches(){for(const [id,value,label]of controlSources){const button=get(id);button.classList.add('live52-switch');button.setAttribute('role','switch');button.setAttribute('aria-label',label);button.setAttribute('aria-checked',String(value()));}}
const switchObserver=new MutationObserver(switches);for(const [id]of controlSources)switchObserver.observe(get(id),{childList:true,subtree:true});switches();

let selected='likes';const frame=get('live52Preview'),preview=frame.parentElement;
function fit(){const config=overlayCatalog[selected],scale=Math.min(1,(preview.clientWidth-40)/config.width,(preview.clientHeight-38)/config.height);frame.style.width=config.width+'px';frame.style.height=config.height+'px';frame.style.transform='translate(-50%,-50%) scale('+Math.max(.1,scale)+')';}
function syncPreview(){const path='/overlay/'+selected+'?preview=1';if(home.hidden||document.hidden){if(frame.getAttribute('src')!=='about:blank')frame.src='about:blank';return;}if(frame.getAttribute('src')!==path)frame.src=path;fit();}
for(const button of monitor.querySelectorAll('[data-live52-widget]'))button.onclick=()=>{selected=button.dataset.live52Widget;for(const tab of monitor.querySelectorAll('[data-live52-widget]'))tab.setAttribute('aria-pressed',String(tab===button));frame.title='Vista del widget guardado · '+button.textContent;syncPreview();};
get('live52Edit').onclick=()=>openIncludedWidget(selected);get('live52GoalEdit').onclick=()=>openIncludedWidget('likes');
new ResizeObserver(fit).observe(preview);new MutationObserver(syncPreview).observe(home,{attributes:true,attributeFilter:['hidden']});addEventListener('visibilitychange',syncPreview);syncPreview();

function progress(){if(!lastState)return;const likes=lastState.likes,ratio=Math.min(1,Math.max(0,(likes.total-likes.base)/likes.paso)),percent=Math.round(ratio*100),remaining=Math.max(0,likes.meta-likes.total);get('live52Percent').replaceChildren(document.createTextNode(String(percent)),Object.assign(document.createElement('span'),{textContent:'%'}));goal.querySelector('.live52-gauge-fill').style.strokeDashoffset=String(452.39*(1-ratio));get('live52Gauge').setAttribute('aria-label',percent+' por ciento de la meta actual de likes');get('live52Remaining').textContent=fmt(remaining)+' likes para la siguiente meta';get('deskMonitorSource').textContent=lastState.mode==='simulator'?'Simulador · Vista local':'TikTok experimental · Vista local';}
addEventListener('streamnest-rules-state',()=>queueMicrotask(progress));progress();
