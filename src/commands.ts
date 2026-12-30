import {readBotSettings} from './bot-settings.ts';
import {fitText} from '../public/unicode-text.js';
import {readSequence} from '../public/action-sequence.js';
import {createHash,randomUUID} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import type {LiveEvent} from './events.ts';
import {integer} from './events.ts';
import {beginAtomic} from './atomic.ts';
import {playSpin,playPlinko,playSlots777,GameError} from './games.ts';
import {readGamePolicies,gameRequestStake} from './game-settings.ts';
import type {ConfigurableGame} from './game-settings.ts';
import type {GameResult} from './games.ts';
export interface CommandDefinition{id:string;trigger:string;name:string;action:string;response:string;cost:number;cooldown:number;enabled:boolean;actionId?:string|null;}
export interface CommandReceipt {source:string;session:string;eventId:string;trigger:string;name:string;action:string;userId:string;userName:string;status:'success'|'rejected';message:string;cost:number;balanceAfter:number;createdAt:number;}
export function listCommands(db:DatabaseSync):CommandDefinition[]{return db.prepare('SELECT c.*,COALESCE(a.kind,c.action) AS action,COALESCE(a.response,c.response) AS response FROM command_definitions c LEFT JOIN action_templates a ON a.id=c.actionId ORDER BY c.trigger').all().map(r=>({...r,enabled:Boolean(r.enabled)})) as unknown as CommandDefinition[];}
export function saveCommand(db:DatabaseSync,raw:Record<string,unknown>):CommandDefinition{
 if(Object.keys(raw).some(k=>!['id','trigger','name','action','response','cost','cooldown','enabled','actionId'].includes(k)))throw Error('Campo de comando no permitido');
 const actionId=raw.actionId===undefined||raw.actionId===null?null:String(raw.actionId);
 if(actionId){const saved=db.prepare('SELECT kind,response FROM action_templates WHERE id=?').get(actionId);if(!saved)throw Error('Elige una acción existente');raw={...raw,action:saved.kind,response:saved.response};}
 const trigger=typeof raw.trigger==='string'?raw.trigger.trim().toLowerCase():'';
 if(!/^![a-z0-9_]{1,32}$/.test(trigger))throw Error('Usa ! y entre1 y32 letras, números o guion bajo');
 const name=typeof raw.name==='string'?raw.name.trim():'';if(!name||name.length>80)throw Error('Nombre de comando inválido');
 const action=String(raw.action);if(!['response','points','help','spin','plinko','slots777','sequence'].includes(action))throw Error('Acción no disponible');
 const response=typeof raw.response==='string'?raw.response:'';if(action==='sequence')readSequence(response);if((action!=='sequence'&&response.length>500)||(action==='response'&&!response.trim()))throw Error('La respuesta debe tener entre1 y500 caracteres');
 const cost=integer(raw.cost,0,1000000),cooldown=integer(raw.cooldown,0,3600);
 if(typeof raw.enabled!=='boolean')throw Error('Estado de comando inválido');
 if(['points','help'].includes(action)&&cost!==0)throw Error('Consultar puntos o ayuda es gratis');
 const id=raw.id===undefined?randomUUID():String(raw.id);
 if(!/^[a-zA-Z0-9._-]{1,80}$/.test(id))throw Error('Identificador inválido');
 if(raw.id!==undefined&&!db.prepare('SELECT id FROM command_definitions WHERE id=?').get(id))throw Error('El comando ya no existe');
 const tx=beginAtomic(db);try{
  const fixed=['spin','plinko','slots777'].includes(action)?readGamePolicies(db)[action as ConfigurableGame].stake:null;
  if(fixed!==null&&cost!==fixed)throw Error('El costo actual de este juego es '+fixed+' puntos. Configúralo desde el juego.');
  if(raw.id===undefined&&Number(db.prepare('SELECT count(*) n FROM command_definitions').get()!.n)>=200)throw Error('Límite de200 comandos alcanzado');
  const duplicate=db.prepare('SELECT id FROM command_definitions WHERE trigger=? AND id<>?').get(trigger,id);if(duplicate)throw Error('Ese comando ya existe');
  db.prepare('INSERT INTO command_definitions(id,trigger,name,action,response,cost,cooldown,enabled,actionId) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET trigger=excluded.trigger,name=excluded.name,action=excluded.action,response=excluded.response,cost=excluded.cost,cooldown=excluded.cooldown,enabled=excluded.enabled,actionId=excluded.actionId').run(id,trigger,name,action,response,cost,cooldown,Number(raw.enabled),actionId);
  tx.commit();return {id,trigger,name,action,response,cost,cooldown,enabled:raw.enabled,actionId};
 }catch(e){tx.rollback();throw e;}
}
export function executeCommand(db:DatabaseSync,event:LiveEvent,now=Date.now()):{receipt:CommandReceipt;game?:GameResult;replayed:boolean}|null{
 if(event.kind!=='comment')return null;
 const match=event.text.trim().match(/^(![a-z0-9_]{1,32})(?:\s+([\s\S]*))?$/i);if(!match)return null;
 const tx=beginAtomic(db);try{
  const previous=db.prepare('SELECT result FROM command_receipts WHERE source=? AND session=? AND eventId=?').get(event.source,event.session,event.id);
  if(previous){tx.commit();return {receipt:JSON.parse(String(previous.result)),replayed:true};}
  const persisted=db.prepare('SELECT userId,text FROM events WHERE source=? AND session=? AND id=?').get(event.source,event.session,event.id);
  if(!persisted||persisted.userId!==event.userId||persisted.text!==event.text)throw Error('El comando debe corresponder a un evento guardado');
  if(!readBotSettings(db).enabled){tx.commit();return null;}
  const command=listCommands(db).find(c=>c.trigger===match[1].toLowerCase());if(!command){tx.commit();return null;}
  if(['spin','plinko','slots777'].includes(command.action))command.cost=readGamePolicies(db)[command.action as ConfigurableGame].stake;
  let balance=Number(db.prepare('SELECT points FROM balances WHERE source=? AND userId=?').get(event.source,event.userId)?.points??0),message='',status:CommandReceipt['status']='success',game:GameResult|undefined;
  const last=Number(db.prepare('SELECT lastAt FROM command_cooldowns WHERE source=? AND userId=? AND commandId=?').get(event.source,event.userId,command.id)?.lastAt??0);
  const reject=(text:string)=>{status='rejected';message=text;};
  if(!command.enabled)reject('Este comando está desactivado.');
  else if(db.prepare("SELECT value FROM settings WHERE key='mode'").get()?.value!==event.source)reject('La fuente del comando no está activa.');
  else if(last&&now-last<command.cooldown*1000)reject('Espera '+Math.ceil((command.cooldown*1000-(now-last))/1000)+' segundos para usar este comando.');
  else if(balance<command.cost)reject('Necesitas '+command.cost+' puntos; tienes '+balance+'.');
  else {
   if(['spin','plinko','slots777'].includes(command.action)){
    const id='chat-'+createHash('sha256').update(JSON.stringify([event.source,event.session,event.id])).digest('hex');
    const base={version:1 as const,id,source:event.source,session:event.session,userId:event.userId,name:event.name,stake:gameRequestStake(db,command.action as ConfigurableGame,id,event.source)};
    try{game=command.action==='spin'?playSpin(db,{...base,game:'spin'}):command.action==='plinko'?playPlinko(db,{...base,game:'plinko'}):playSlots777(db,{...base,game:'slots777'});balance=game.balanceAfter;}
    catch(e){if(e instanceof GameError)reject(e.message);else throw e;}
   }else if(command.cost)balance-=command.cost;
   if(status==='success'){
    const help=()=> 'Comandos: '+listCommands(db).filter(c=>c.enabled).map(c=>c.trigger).join(', ');
    const fill=(text:string)=>text.replace(/\{(usuario|puntos|argumentos|comando|premio)\}/g,(_,key:string)=>({usuario:event.name,puntos:String(balance),argumentos:fitText(match[2]||'',300),comando:command.trigger,premio:String(game?.prize??0)}[key]??''));
    message=command.action==='sequence'?readSequence(command.response).steps.map(step=>step.kind==='help'?help():fill(step.message)).join('\n'):command.action==='help'?help():fill(command.response);
    db.prepare('INSERT INTO command_cooldowns VALUES(?,?,?,?) ON CONFLICT(source,userId,commandId) DO UPDATE SET lastAt=excluded.lastAt').run(event.source,event.userId,command.id,now);
   }
  }
  const receipt:CommandReceipt={source:event.source,session:event.session,eventId:event.id,trigger:command.trigger,name:command.name,action:command.action,userId:event.userId,userName:event.name,status,message:fitText(message,4000),cost:status==='success'?(game?.stake??command.cost):0,balanceAfter:balance,createdAt:now};
  db.prepare('INSERT INTO command_receipts VALUES(?,?,?,?,?)').run(event.source,event.session,event.id,JSON.stringify(receipt),now);
  if(status==='success'&&!game&&command.cost){db.prepare('INSERT INTO command_movements VALUES(?,?,?,?,?)').run(event.source,event.session,event.id,event.userId,-command.cost);db.prepare('UPDATE balances SET points=? WHERE source=? AND userId=?').run(balance,event.source,event.userId);}
  tx.commit();return {receipt,game,replayed:false};
 }catch(e){tx.rollback();throw e;}
}
