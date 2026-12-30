/* Vista del chat original, proyección autoritativa y acotada del servidor. */
import {applyChatStyle} from './chat-style.js';
const preview=new URLSearchParams(location.search).get('preview')==='1'&&window.parent!==window;let draft=null,sample=false,last=null;
const examples=[{id:'example-1',name:'StreamNestFan',text:'¡Qué buena transmisión!'},{id:'example-2',name:'Luna',text:'Hola a todos 💜'},{id:'example-3',name:'Alex',text:'Este es un ejemplo para ajustar el diseño del chat.'}];
const log=document.getElementById('log'),nodes=new Map();
let context='';
function paint(state){
  last=state;applyChatStyle(draft||state.chatAppearance);
  document.body.classList.toggle('no-motion',!state.config.motion);
  const nextContext=JSON.stringify([state.mode,state.session]);
  if(nextContext!==context){context=nextContext;nodes.clear();log.replaceChildren();}
  const rows=sample?examples:(state.chat||[]),visible=new Set(rows.map(row=>row.id));
  for(const [id,node] of nodes)if(!visible.has(id)){node.remove();nodes.delete(id);}
  rows.forEach((row,index)=>{
    let node=nodes.get(row.id);
    if(!node){
      node=document.createElement('div');node.className='chat-message';node.dataset.eventId=row.id;
      const name=document.createElement('span'),separator=document.createElement('span'),text=document.createElement('span');
      name.className='user-name';name.textContent=row.name;separator.className='message-separator';separator.textContent=' : ';
      text.className='message-text';text.textContent=row.text;node.append(name,separator,text);nodes.set(row.id,node);
    }
    if(log.children[index]!==node)log.insertBefore(node,log.children[index]||null);
  });
  log.scrollTop=log.scrollHeight;
}
addEventListener('message',event=>{if(!preview||event.origin!==location.origin||event.source!==window.parent||event.data?.type!=='streamnest-chat-preview')return;draft=event.data.appearance;sample=event.data.sample===true;if(last)paint(last);});
window.streamnestSubscribe(paint,connected=>{document.getElementById('status').textContent=connected?'CONECTADO':'SIN CONEXIÓN';document.querySelector('.crystal-chat-box').style.opacity=connected?'1':'.5';});
