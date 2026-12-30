// Dashboard only: finite feedback, no timers, overlays, loops or dependencies.
const frames={
 navigation:[{opacity:.65,transform:'translateX(6px)'},{opacity:1,transform:'translateX(0)'}],
 activity:[{opacity:.45,transform:'translateX(-6px)'},{opacity:1,transform:'translateX(0)'}],
 feedback:[{opacity:.6},{opacity:1}]
};
export function createMotionController(doc,media){
 const running=new Set(),owners=new WeakMap();
 const cancel=()=>{for(const animation of running)animation.cancel();running.clear();};
 const onVisibility=()=>{if(doc.hidden)cancel();};
 const onPreference=()=>{if(media.matches)cancel();};
 doc.addEventListener('visibilitychange',onVisibility);media.addEventListener?.('change',onPreference);
 return {
  play(node,kind='feedback'){
   if(!frames[kind]||doc.hidden||!node?.animate||node.closest('[hidden]')||!node.getClientRects().length)return false;
   owners.get(node)?.cancel();if(running.size>=8)return false;
   const gentle=media.matches;
   const animation=node.animate(gentle?[{opacity:.8},{opacity:1}]:frames[kind],{duration:gentle?100:kind==='navigation'?180:160,easing:'cubic-bezier(.16,1,.3,1)'});
   owners.set(node,animation);running.add(animation);
   const cleanup=()=>{running.delete(animation);if(owners.get(node)===animation)owners.delete(node);};
   animation.onfinish=cleanup;animation.oncancel=cleanup;return true;
  },
  cancel,
  dispose(){cancel();doc.removeEventListener('visibilitychange',onVisibility);media.removeEventListener?.('change',onPreference);}
 };
}
export const activityIdentity=event=>JSON.stringify([event.kind,event.name,event.timestamp,event.amount,event.text]);
export function createActivityTracker(){
 let previous=null,context='';
 return (events,nextContext)=>{const keys=events.map(activityIdentity),fresh=new Set(previous&&context===nextContext?keys.filter(key=>!previous.has(key)).slice(0,3):[]);previous=new Set(keys);context=nextContext;return fresh;};
}
export const uiMotion=typeof document==='undefined'?null:createMotionController(document,matchMedia('(prefers-reduced-motion: reduce)'));
if(uiMotion){
 // app.js has already applied hidden and active states when this listener runs.
 addEventListener('hashchange',()=>{
  uiMotion.cancel();const panel=document.querySelector('[data-page-panel]:not([hidden])');
  if(!panel||panel.id==='studio')return;
  const heading=panel.querySelector('.home-heading,.page-heading,.live52-work-head,.notifications-bar');
  uiMotion.play(heading,'navigation');
 });
}
