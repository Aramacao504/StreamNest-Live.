import type {DatabaseSync} from 'node:sqlite';
import {beginAtomic} from './atomic.ts';
import {integer} from './events.ts';

const key='countdown-v1';
export type CountdownFont='original'|'rajdhani'|'arialblack'|'impact'|'consolas';
export interface CountdownState {revision:number;title:string;durationSeconds:number;remainingMs:number;deadline:number|null;status:'idle'|'running'|'paused'|'ended';color:string;
 // 0.64: optional gift time and design. Older saved timers receive these defaults.
 perDiamond:number;titleColor:string;background:string;backgroundOpacity:number;font:CountdownFont;lastAdd:{seconds:number;name:string;at:number}|null;}
const fonts:CountdownFont[]=['original','rajdhani','arialblack','impact','consolas'];
const extras={perDiamond:0,titleColor:'#f2f2f4',background:'#100d16',backgroundOpacity:0,font:'original' as CountdownFont,lastAdd:null};
const maxRemainingMs=7*86400000;
export class CountdownConflict extends Error {status=409;code='STALE_COUNTDOWN';}
function record(raw:unknown,keys:string[]):Record<string,unknown>{if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!keys.includes(k)))throw Error('Configuración de temporizador inválida');return raw as Record<string,unknown>;}
export function readCountdown(db:DatabaseSync,now=Date.now()):CountdownState {
 const row=db.prepare('SELECT value FROM settings WHERE key=?').get(key);
 const current:CountdownState={...extras,...(row?JSON.parse(String(row.value)):{revision:0,title:'Comenzamos en',durationSeconds:300,remainingMs:300000,deadline:null,status:'idle',color:'#c4a7ff'})};
 if(current.status==='running'&&current.deadline!==null){const remainingMs=Math.max(0,current.deadline-now);return {...current,remainingMs,status:remainingMs>0?'running':'ended'};}
 return current;
}
function persist(db:DatabaseSync,value:CountdownState){db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,JSON.stringify(value));return value;}
export function saveCountdown(db:DatabaseSync,raw:unknown,now=Date.now()):CountdownState {
 const value=record(raw,['revision','title','durationSeconds','color','perDiamond','titleColor','background','backgroundOpacity','font']),revision=integer(value.revision,0,Number.MAX_SAFE_INTEGER-1),durationSeconds=integer(value.durationSeconds,1,86400);
 if(typeof value.title!=='string'||[...value.title].length>80||/[\u0000-\u001f\u007f]/u.test(value.title))throw Error('Usa un título de hasta 80 caracteres, sin saltos de línea');
 if(typeof value.color!=='string'||!/^#[a-f0-9]{6}$/i.test(value.color))throw Error('Elige un color válido para el temporizador');
 for(const field of ['titleColor','background'] as const)if(value[field]!==undefined&&(typeof value[field]!=='string'||!/^#[a-f0-9]{6}$/i.test(value[field] as string)))throw Error('Elige colores válidos para el temporizador');
 if(value.font!==undefined&&!fonts.includes(value.font as CountdownFont))throw Error('Elige una letra disponible');
 const perDiamond=value.perDiamond===undefined?undefined:integer(value.perDiamond,0,3600),backgroundOpacity=value.backgroundOpacity===undefined?undefined:integer(value.backgroundOpacity,0,100);
 const tx=beginAtomic(db);
 try{const previous=readCountdown(db,now);if(previous.revision!==revision)throw new CountdownConflict('El temporizador cambió en otra vista. Carga lo guardado antes de continuar.');// Only a new duration restarts the timer; design or gift settings keep a running count intact.
  const timing=durationSeconds!==previous.durationSeconds?{remainingMs:durationSeconds*1000,deadline:null,status:'idle' as const,lastAdd:null}:{remainingMs:previous.remainingMs,deadline:previous.deadline,status:previous.status,lastAdd:previous.lastAdd};
  const next:CountdownState={...previous,...timing,revision:revision+1,title:value.title,durationSeconds,color:value.color,perDiamond:perDiamond??previous.perDiamond,titleColor:(value.titleColor as string|undefined)??previous.titleColor,background:(value.background as string|undefined)??previous.background,backgroundOpacity:backgroundOpacity??previous.backgroundOpacity,font:(value.font as CountdownFont|undefined)??previous.font};persist(db,next);tx.commit();return next;}catch(error){tx.rollback();throw error;}
}
export function controlCountdown(db:DatabaseSync,raw:unknown,now=Date.now()):CountdownState {
 const value=record(raw,['revision','action']),revision=integer(value.revision,0,Number.MAX_SAFE_INTEGER-1);
 if(!['start','pause','reset'].includes(String(value.action)))throw Error('Acción de temporizador inválida');
 const tx=beginAtomic(db);
 try{
  const previous=readCountdown(db,now);if(previous.revision!==revision)throw new CountdownConflict('El temporizador cambió. Revisa su estado antes de repetir la acción.');
  let next:CountdownState={...previous,revision:revision+1};
  if(value.action==='start'){
   if(previous.status==='running')throw new CountdownConflict('El temporizador ya está contando. No se reinició.');
   const remainingMs=previous.status==='ended'||previous.remainingMs<=0?previous.durationSeconds*1000:previous.remainingMs;
   next={...next,remainingMs,deadline:now+remainingMs,status:'running'};
  }else if(value.action==='pause'){
   if(previous.status!=='running')throw new CountdownConflict('Solo se puede pausar un temporizador que esté contando.');
   next={...next,deadline:null,status:'paused'};
  }else next={...next,remainingMs:previous.durationSeconds*1000,deadline:null,status:'idle'};
  persist(db,next);tx.commit();return next;
 }catch(error){tx.rollback();throw error;}
}
// Gifts add perDiamond seconds per diamond while the timer is running or paused. Event deduplication happens before this call.
// The revision is not bumped, so an open editor draft or a pending control is not invalidated by every gift.
export function addGiftTime(db:DatabaseSync,event:{kind:string;amount:number;name:string},now=Date.now()):CountdownState|null {
 if(event.kind!=='gift'||!Number.isSafeInteger(event.amount)||event.amount<=0)return null;
 const tx=beginAtomic(db);
 try{
  const current=readCountdown(db,now);
  if(current.perDiamond<=0||!['running','paused'].includes(current.status)){tx.commit();return null;}
  const wanted=Math.min(event.amount*current.perDiamond*1000,maxRemainingMs),remaining=current.status==='running'&&current.deadline!==null?current.deadline-now:current.remainingMs;
  const addedMs=Math.max(0,Math.min(wanted,maxRemainingMs-remaining));if(!addedMs){tx.commit();return null;}
  const name=[...event.name].slice(0,40).join('');
  const next:CountdownState=current.status==='running'?{...current,deadline:current.deadline!+addedMs,remainingMs:remaining+addedMs}:{...current,remainingMs:current.remainingMs+addedMs};
  next.lastAdd={seconds:Math.round(addedMs/1000),name,at:now};
  persist(db,next);tx.commit();return next;
 }catch(error){tx.rollback();throw error;}
}
