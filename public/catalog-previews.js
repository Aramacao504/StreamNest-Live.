import {rankingSize} from './ranking-frames.js';

const gallery=document.getElementById('widgets'),entries=new Map();let detail=null;let scheduled=false,refreshTimer=null,lastRefresh=0;
const sizes={likes:[800,200],chat:[450,650],ranking:[200,480],alerts:[600,220],spin:[500,500],plinko:[400,600],slots777:[370,330],countdown:[720,280]};
function currentWidget(entry){return lastState?.customWidgets?.find(item=>item.id===entry.id);}
function dimensions(entry){const widget=currentWidget(entry);if(widget)return[widget.width,widget.height];if(entry.id==='ranking'){const size=rankingSize(lastState?.rankingAppearance);return[size.width,size.height];}return sizes[entry.id]||[800,300];}
function fit(entry){const[width,height]=dimensions(entry),bounds=entry.bounds||{left:0,top:0,width,height},scale=Math.max(.01,Math.min((entry.slot.clientWidth-20)/bounds.width,(entry.slot.clientHeight-20)/bounds.height));entry.frame.style.width=width+'px';entry.frame.style.height=height+'px';entry.frame.style.transformOrigin='0 0';entry.frame.style.left=(entry.slot.clientWidth/2-(bounds.left+bounds.width/2)*scale)+'px';entry.frame.style.top=(entry.slot.clientHeight/2-(bounds.top+bounds.height/2)*scale)+'px';entry.frame.style.transform='scale('+scale+')';}
function send(entry){if(!lastState||!entry.loaded)return;
 const state={...lastState,config:{...lastState.config,motion:false}};
 // Games keep their saved design visible even when the selected source is TikTok.
 // No events/results are sent, and this isolated copy never changes the real mode.
 if(['spin','plinko','slots777'].includes(entry.id))state.mode='simulator';
 entry.frame.contentWindow?.postMessage({type:'streamnest-catalog-state',state,connected:transportConnected},location.origin);fit(entry);
 if(entry.id==='alerts')entry.frame.contentWindow?.postMessage({type:'streamnest-alert-example',event:{name:'Vista de ejemplo',amount:10},settings:{...state.alertSettings,soundId:null,volume:0},timed:false},location.origin);
}
function active(entry){return !gallery.hidden&&!document.hidden&&entry.visible&&!entry.card.hidden&&entry.card.isConnected;}
function sync(entry){if(!active(entry)){if(entry.loaded){entry.frame.src='about:blank';entry.loaded=false;entry.slot.dataset.ready='false';}return;}
 const widget=currentWidget(entry);if(widget?.archived){entry.label.textContent='Archivado';return;}
 if(!entry.loaded){entry.loaded=true;const url=new URL(sizes[entry.id]?'/overlay/'+entry.id:'/overlay/custom',location.origin);if(!sizes[entry.id])url.searchParams.set('id',entry.id);url.searchParams.set('preview','1');url.searchParams.set('catalog','1');entry.frame.src=url.pathname+url.search;entry.label.textContent=entry.id==='alerts'?'Ejemplo del diseño guardado':['chat','ranking'].includes(entry.id)?'Detalle del diseño guardado':'Diseño guardado';}
 send(entry);
}
function schedule(){if(gallery.hidden||document.hidden){clearTimeout(refreshTimer);scheduled=false;for(const entry of entries.values())sync(entry);return;}if(scheduled)return;scheduled=true;refreshTimer=setTimeout(()=>requestAnimationFrame(()=>{scheduled=false;lastRefresh=performance.now();scan();for(const entry of entries.values())sync(entry);if(detail)send(detail);}),Math.max(0,300-(performance.now()-lastRefresh)));}
const intersection=new IntersectionObserver(records=>{for(const record of records){const entry=entries.get(record.target);if(entry){entry.visible=record.isIntersecting;sync(entry);}}},{rootMargin:'30px'});
const resize=new ResizeObserver(records=>{for(const record of records){const entry=[...entries.values()].find(item=>item.slot===record.target);if(entry)fit(entry);if(detail?.slot===record.target)fit(detail);}});
function scan(){
 for(const [card,entry]of entries)if(!card.isConnected){intersection.unobserve(card);resize.unobserve(entry.slot);entry.frame.src='about:blank';entries.delete(card);}
 for(const card of gallery.querySelectorAll('.home-widget[data-home-widget]')){
  if(entries.has(card))continue;
  const id=card.dataset.homeWidget,slot=document.createElement('div'),frame=document.createElement('iframe'),label=document.createElement('span');slot.className='catalog-preview';slot.dataset.ready='false';label.className='catalog-preview-label';label.textContent='Diseño guardado';frame.title='Diseño guardado · '+(card.querySelector('h3')?.textContent||id);frame.src='about:blank';frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');frame.setAttribute('allow','autoplay \'none\'');
  let button=card.querySelector('.home-widget-preview');if(button){button.before(slot);button.classList.remove('home-widget-preview');button.replaceChildren();}else{button=document.createElement('button');button.type='button';const edit=card.querySelector('.home-widget-actions button');button.setAttribute('aria-label',edit?.getAttribute('aria-label')||'Abrir widget');button.onclick=()=>edit?.click();card.prepend(slot);}
  button.classList.add('catalog-open-preview');slot.append(frame,label,button);
  const entry={id,card,slot,frame,label,visible:false,loaded:false};entries.set(card,entry);if(['chat','ranking'].includes(id)){const enlarge=document.createElement('button');enlarge.type='button';enlarge.className='secondary';enlarge.textContent='Ampliar';enlarge.setAttribute('aria-label','Ampliar '+card.querySelector('h3').textContent);enlarge.onclick=()=>openDetail(entry);card.querySelector('.home-widget-actions').append(enlarge);}intersection.observe(card);resize.observe(slot);
 }
}
addEventListener('message',event=>{if(event.origin!==location.origin||event.data?.type!=='streamnest-catalog-ready')return;if(detail?.frame.contentWindow===event.source){send(detail);return;}for(const entry of entries.values())if(entry.frame.contentWindow===event.source&&active(entry)){entry.slot.dataset.ready='true';send(entry);break;}});
addEventListener('message',event=>{if(event.origin!==location.origin||event.data?.type!=='streamnest-catalog-bounds')return;const b=event.data.bounds;if(!b||![b.left,b.top,b.width,b.height].every(Number.isFinite)||b.left<0||b.top<0||b.width<=0||b.height<=0||b.width>1920||b.height>1080)return;for(const entry of entries.values())if(['likes','chat','ranking'].includes(entry.id)&&entry.frame.contentWindow===event.source&&active(entry)){entry.bounds=b;fit(entry);break;}});
new MutationObserver(schedule).observe(gallery,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
addEventListener('streamnest-rules-state',schedule);addEventListener('streamnest-reader-transport',schedule);addEventListener('visibilitychange',schedule);addEventListener('pagehide',()=>{clearTimeout(refreshTimer);for(const entry of entries.values())entry.frame.src='about:blank';intersection.disconnect();resize.disconnect();},{once:true});scan();schedule();

// Native dialog: complete saved view, read-only catalog transport; never another WS.
const detailDialog=document.createElement('dialog');detailDialog.className='catalog-detail-dialog';detailDialog.setAttribute('aria-labelledby','catalogDetailTitle');
const detailHead=document.createElement('div');detailHead.className='catalog-detail-heading';const detailTitle=document.createElement('h2');detailTitle.id='catalogDetailTitle';const closeDetail=document.createElement('button');closeDetail.type='button';closeDetail.className='secondary';closeDetail.textContent='Cerrar vista ampliada';closeDetail.autofocus=true;detailHead.append(detailTitle,closeDetail);
const detailStage=document.createElement('div');detailStage.className='catalog-detail-stage';const detailFrame=document.createElement('iframe');detailFrame.title='Vista completa del diseño guardado';detailFrame.tabIndex=-1;detailFrame.setAttribute('aria-hidden','true');detailFrame.setAttribute('allow',"autoplay 'none'");detailFrame.src='about:blank';detailStage.append(detailFrame);const detailHelp=document.createElement('p');detailHelp.textContent='Vista completa del widget guardado. Para modificarlo, cierra esta vista y elige Editar.';detailDialog.append(detailHead,detailStage,detailHelp);document.body.append(detailDialog);resize.observe(detailStage);
function openDetail(entry){detailTitle.textContent=entry.card.querySelector('h3').textContent;detail={id:entry.id,slot:detailStage,frame:detailFrame,loaded:true};detailDialog.showModal();const url=new URL('/overlay/'+entry.id,location.origin);url.searchParams.set('preview','1');url.searchParams.set('catalog','1');detailFrame.src=url.pathname+url.search;fit(detail);}
closeDetail.onclick=()=>detailDialog.close();detailDialog.addEventListener('close',()=>{detailFrame.src='about:blank';detail=null;});
addEventListener('hashchange',()=>{if(detailDialog.open&&gallery.hidden)detailDialog.close();});
addEventListener('visibilitychange',()=>{if(document.hidden&&detailDialog.open)detailDialog.close();});

