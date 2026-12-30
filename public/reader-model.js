// Only new transport events enter this queue. Snapshots never enter it.
import {fitText} from './unicode-text.js';
export class ReaderQueue {
 constructor(){this.pending=[];this.seen=new Set();this.users=new Map();}
 clear(){this.pending=[];this.users.clear();}
 push(event,settings,context,now=Date.now()){
  if(event?.kind!=='comment'||event.source!==context?.mode||event.session!==context.session||typeof event.id!=='string'||typeof event.text!=='string'||typeof event.userId!=='string'||typeof event.name!=='string'||!Number.isFinite(event.timestamp)||Math.abs(now-event.timestamp)>15000)return false;
  const key=JSON.stringify([event.source,event.session,event.id]);if(this.seen.has(key))return false;
  this.seen.add(key);if(this.seen.size>1000)this.seen.delete(this.seen.values().next().value);
  if(settings.blockedUsers?.some(user=>user.source===event.source&&user.userId===event.userId))return false;
  let text=event.text.replace(/[\u0000-\u001f\u007f]/g,' ').trim();
  if(settings.readMode==='command'){
   const first=text.split(/\s/,1)[0];if(first.toLowerCase()!==(settings.trigger||'!tts').toLowerCase())return false;
   text=text.slice(first.length).trim();
  }else if(settings.skipCommands&&text.startsWith('!'))return false;
  if(!text||(settings.skipLinks&&/(?:https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|net|org|io|gg|tv)\b)/i.test(text)))return false;
  const previous=this.users.get(event.userId);if(previous!==undefined&&now-previous<3000)return false;
  this.pending=this.pending.filter(item=>now-item.at<=15000);if(this.pending.length>=5)return false;
  this.users.set(event.userId,now);if(this.users.size>1000)this.users.delete(this.users.keys().next().value);
  const name=event.name.replace(/[\u0000-\u001f\u007f]/g,' '),prefix=settings.readName?name+' dice: ':'';
  this.pending.push({text:prefix+fitText(text,Math.min(240,Math.max(0,320-prefix.length))),at:now});return true;
 }
 next(now=Date.now()){while(this.pending.length){const item=this.pending.shift();if(now-item.at<=15000)return item;}return null;}
}
