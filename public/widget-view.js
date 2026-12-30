// One read-only renderer for both the editor and the browser source.
import {renderComposition,restoreCompositionLayout,compositionFontFallback} from './composition-view.js';
export const widgetNames={text:'Texto en pantalla',comment:'Último comentario',likes:'Meta de likes',ranking:'Ranking de puntos',composition:'Composición con capas'};
const dimension=(value,min,max,fallback)=>Number.isInteger(value)&&value>=min&&value<=max?value:fallback;
const hexColor=(value,fallback)=>typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value)?value:fallback;
export function renderWidget(target,widget,state){
 if(!widget||widget.archived){restoreCompositionLayout(target);target.replaceChildren();target.style.background='transparent';delete target.dataset.renderKey;return;}
 if(widget.source!=='composition')restoreCompositionLayout(target);
 Object.assign(target.style,{width:dimension(widget.width,100,1920,800)+'px',height:dimension(widget.height,100,1080,300)+'px',color:hexColor(widget.color,'#c4a7ff'),fontSize:dimension(widget.fontSize,16,96,40)+'px',fontFamily:compositionFontFallback,textAlign:['left','center','right'].includes(widget.align)?widget.align:'left',background:hexColor(widget.background,'transparent')});
 const bindings=widget.source==='composition'?(widget.layers||[]).map(l=>l.binding):[widget.source];
 const key=JSON.stringify([widget,bindings.includes('comment')?state?.chat?.at(-1):null,bindings.includes('likes')?[state?.likes?.total,state?.likes?.meta]:null,bindings.includes('ranking')?state?.ranking?.slice(0,5):null]);
 if(target.dataset.renderKey===key)return;target.dataset.renderKey=key;
 if(widget.source==='composition'){renderComposition(target,widget,state);return;}
 const doc=target.ownerDocument,text=value=>{const p=doc.createElement('div');p.textContent=value;return p;};
 target.replaceChildren();
 if(widget.source==='likes'){
  const total=state?.likes?.total||0,goal=widget.goal||15000,heading=text(widget.text),value=text(total.toLocaleString('es-HN')+' / '+goal.toLocaleString('es-HN')+' likes'),track=doc.createElement('div'),fill=doc.createElement('div');
  value.style.fontSize='.7em';value.style.marginTop='12px';Object.assign(track.style,{height:'18px',borderRadius:'20px',background:'#ffffff30',overflow:'hidden',marginTop:'14px'});Object.assign(fill.style,{width:Math.min(100,total/goal*100)+'%',height:'100%',background:hexColor(widget.color,'#c4a7ff'),borderRadius:'inherit'});track.role='progressbar';track.setAttribute('aria-label','Meta de likes');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',String(goal));track.setAttribute('aria-valuenow',String(Math.min(total,goal)));track.append(fill);target.append(heading,value,track);
 }else if(widget.source==='ranking'){
  target.append(text(widget.text));const list=doc.createElement('ol');Object.assign(list.style,{margin:'16px 0 0',paddingLeft:'1.5em',fontSize:'.65em'});const players=state?.ranking?.slice(0,5)||[];if(!players.length)target.append(text('Todavía no hay participantes.'));for(const player of players){const item=doc.createElement('li');item.textContent=player.name+' · '+Number(player.points).toLocaleString('es-HN')+' puntos';item.style.marginBottom='8px';list.append(item);}target.append(list);
 }else{const comment=state?.chat?.at(-1);target.append(text(widget.source==='comment'&&comment?comment.name+': '+comment.text:widget.text));}
}
