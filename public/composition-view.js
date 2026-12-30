// Shared, read-only composition renderer. Editing controls live outside this module.
const originalStyles=new WeakMap(),fontDocuments=new WeakSet();
export const compositionFontFallback="'Segoe UI Emoji','Segoe UI Symbol','Cambria Math','Segoe UI Historic','Segoe UI',sans-serif";
const families={inter:"StreamNestInter,"+compositionFontFallback,rajdhani:"StreamNestRajdhani,"+compositionFontFallback,system:compositionFontFallback};
const bounded=(value,min,max,fallback)=>typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max?value:fallback;
const color=value=>typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value)?value:'#c4a7ff';
function fonts(doc){
 if(fontDocuments.has(doc))return;fontDocuments.add(doc);
 // Both assets are already part of the portable application; no remote fonts.
 if(!doc.getElementById('streamnestCompositionFonts')&&!doc.querySelector?.('link[href="/likes-fonts.css"]')){
  const link=doc.createElement('link');link.id='streamnestCompositionFonts';link.rel='stylesheet';link.href='/likes-fonts.css';doc.head?.append(link);
 }
}
export function restoreCompositionLayout(target){
 const previous=originalStyles.get(target);if(!previous)return;
 Object.assign(target.style,previous);originalStyles.delete(target);delete target.dataset.composition;
}
export function compositionText(layer,widget,state){
 const kind=layer.binding||'text';
 if(kind==='comment'){const c=state?.chat?.at(-1);return c?c.name+': '+c.text:layer.text;}
 if(kind==='likes')return layer.text+'\n'+Number(state?.likes?.total||0).toLocaleString('es-HN')+' / '+Number(state?.likes?.meta||widget.goal||15000).toLocaleString('es-HN')+' likes';
 if(kind==='ranking'){const people=state?.ranking?.slice(0,5)||[];return layer.text+'\n'+(people.length?people.map((p,i)=>(i+1)+'. '+p.name+' · '+Number(p.points).toLocaleString('es-HN')+' puntos').join('\n'):'Todavía no hay participantes.');}
 return typeof layer.text==='string'?layer.text:'';
}
export function renderComposition(target,widget,state){
 const doc=target.ownerDocument;fonts(doc);
 if(!originalStyles.has(target))originalStyles.set(target,{position:target.style.position||'',padding:target.style.padding||'',display:target.style.display||'',overflow:target.style.overflow||''});
 const position=doc.defaultView?.getComputedStyle?.(target).position||target.style.position;
 Object.assign(target.style,{padding:'0',display:'block',overflow:'hidden'});
 if(!position||position==='static')target.style.position='relative';
 target.dataset.composition='true';
 const layers=Array.isArray(widget.layers)?widget.layers:[],nodes=[];
 for(let index=0;index<Math.min(20,layers.length);index++){
  const layer=layers[index];if(!layer||typeof layer!=='object'||!['text','image'].includes(layer.type))continue;
  const node=doc.createElement('div');node.className='composition-layer';
  if(typeof layer.id==='string')node.dataset.layerId=layer.id;
  const x=bounded(layer.x,-1920,1920,0),y=bounded(layer.y,-1080,1080,0),width=bounded(layer.width,20,1920,200),height=bounded(layer.height,20,1080,80),rotation=bounded(layer.rotation,-180,180,0),opacity=bounded(layer.opacity,0,100,100);
  Object.assign(node.style,{position:'absolute',left:x+'px',top:y+'px',width:width+'px',height:height+'px',transform:'rotate('+rotation+'deg)',transformOrigin:'center',opacity:String(opacity/100),zIndex:String(index+1),boxSizing:'border-box',margin:'0',padding:'0',overflow:'visible',display:layer.hidden?'none':'block'});
  if(layer.type==='text'){
   node.textContent=compositionText(layer,widget,state);
   Object.assign(node.style,{fontFamily:families[layer.fontFamily]||families.inter,fontSize:bounded(layer.fontSize,12,200,40)+'px',fontWeight:String([400,600,700].includes(layer.fontWeight)?layer.fontWeight:600),lineHeight:'1.3',color:color(layer.color),textAlign:['left','center','right'].includes(layer.align)?layer.align:'left',whiteSpace:'pre-wrap',overflowWrap:'anywhere',wordBreak:'normal'});
  }else{
   const image=doc.createElement('img');image.alt=typeof layer.name==='string'?layer.name:'';image.draggable=false;image.decoding='async';
   Object.assign(image.style,{width:'100%',height:'100%',display:'block',objectFit:'contain',pointerEvents:'none'});
   if(typeof layer.imageId==='string'&&/^[a-f0-9]{64}$/i.test(layer.imageId))image.src='/api/alerts/media/'+encodeURIComponent(layer.imageId);
   node.append(image);
  }
  nodes.push(node);
 }
 target.replaceChildren(...nodes);
}
