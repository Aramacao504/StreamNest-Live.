import {frameImage,rankingSize} from './ranking-frames.js';
/* Proyección autoritativa; ejemplos exclusivos del editor. */
const byId=id=>document.getElementById(id),params=new URLSearchParams(location.search),fixed=['likes','diamonds','points'].includes(params.get('view'))?params.get('view'):null,preview=params.get('preview')==='1'&&window.parent!==window;
const examples=[{name:'StreamNestFan',score:12500},{name:'Luna',score:8400},{name:'Alex',score:5100}];
let state=null,current=fixed||'likes',timer=null,interval=0,context='',signature='',draft=null,sample=false,draftSeconds=20,mode='';
function appearance(){return draft||state.rankingAppearance;}
function applyStyle(v){const box=byId('overlay'),s=box.style;for(const key of ['accent','first','second','third'])s.setProperty('--rank-'+key,v[key]);s.setProperty('--rank-size',v.fontSize+'px');s.setProperty('--rank-font',({system:'system-ui, sans-serif',inter:'StreamNestInter, sans-serif',rajdhani:'StreamNestRajdhani, sans-serif',georgia:'Georgia, serif'})[v.font]);s.background=v.background+Math.round(v.opacity*2.55).toString(16).padStart(2,'0');s.borderRadius=v.radius+'px';box.dataset.layout=v.layout;box.dataset.orientation=v.orientation||'vertical';const size=rankingSize(v);s.width=size.width+'px';s.maxHeight=size.height+'px';box.classList.toggle('no-portraits',!v.portraits);byId('heading').hidden=!v.header;document.querySelector('.rule').hidden=!v.header;}
function render(){
 if(!state)return;const v=appearance();document.body.classList.toggle('no-motion',!state.config.motion);
 const rows=sample?examples:current==='points'?(state.ranking||[]).slice(0,3).map(row=>({...row,score:row.points})):(state.engagement?.[current]||[]);
 const nextSignature=JSON.stringify([context,current,rows,v]);if(nextSignature===signature)return;signature=nextSignature;applyStyle(v);
 byId('heading').textContent={likes:'♥ '+v.likesTitle,diamonds:'◈ '+v.giftsTitle,points:'★ '+v.pointsTitle}[current];
 const entries=rows.map((row,index)=>{
  const entry=document.createElement('div'),portrait=document.createElement('div'),initials=document.createElement('div'),name=document.createElement('div'),score=document.createElement('div');
  entry.className='entry';portrait.className='portrait';portrait.hidden=!v.portraits;initials.className='initials';const frameStyle=v[['frameFirst','frameSecond','frameThird'][index]]||'original';portrait.dataset.frame=frameStyle;const artwork=frameImage(frameStyle);if(artwork){const decoration=document.createElement('img');decoration.className='rank-frame-art';decoration.src=artwork;decoration.alt='';decoration.decoding='async';decoration.draggable=false;const position=document.createElement('span');position.className='rank-frame-position';position.textContent=String(index+1);portrait.append(decoration,position);portrait.classList.add('decorated');}
  initials.textContent=Array.from(row.name.trim()).slice(0,2).join('').toLocaleUpperCase();portrait.append(initials);
  if(index===0&&v.crown&&!artwork){const crown=document.createElement('span');crown.className='crown';crown.textContent='👑';portrait.append(crown);}
  name.className='name';name.textContent=`${index+1}. ${row.name}`;name.title=row.name;score.className='score';score.hidden=!v.scores;score.textContent=({likes:'♥ ',diamonds:'◈ ',points:'★ '})[current]+Number(row.score).toLocaleString('es-HN')+({likes:'',diamonds:' diam.',points:' pts'})[current];entry.append(portrait,name,score);return entry;
 });
 if(!entries.length){const empty=document.createElement('div');empty.className='empty';empty.textContent={likes:'Esperando me gusta…',diamonds:'Esperando regalos…',points:'Todavía sin puntos…'}[current];entries.push(empty);}
 byId('slide').replaceChildren(...entries);byId('d0').classList.toggle('active',current==='likes');byId('d1').classList.toggle('active',current==='diamonds');document.querySelector('.dots').hidden=!!fixed||v.view!=='rotate'||!v.dots;
}
function sync(){if(!state)return;const selected=fixed||appearance().view,seconds=draft?draftSeconds:state.widgets.ranking.rotateSeconds;if(mode!==selected){mode=selected;current=selected==='rotate'?'likes':selected;signature='';clearInterval(timer);timer=null;interval=0;}if(selected==='rotate'&&seconds!==interval){clearInterval(timer);interval=seconds;timer=setInterval(()=>{current=current==='likes'?'diamonds':'likes';render();},seconds*1000);}render();}
window.streamnestSubscribe(next=>{const nextContext=JSON.stringify([next.mode,next.session]);if(context!==nextContext){context=nextContext;mode='';signature='';clearInterval(timer);timer=null;interval=0;}state=next;sync();},connected=>{byId('status').textContent=connected?'':'Sin conexión al núcleo';byId('overlay').style.opacity=connected?'1':'.5';});
addEventListener('message',event=>{if(!preview||event.origin!==location.origin||event.source!==window.parent||event.data?.type!=='streamnest-ranking-preview')return;draft=event.data.appearance;sample=event.data.sample===true;draftSeconds=event.data.seconds;sync();});
addEventListener('pagehide',()=>clearInterval(timer),{once:true});

