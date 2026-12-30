import {randomUUID} from 'node:crypto';import type {DatabaseSync} from 'node:sqlite';import type {LiveEvent} from './events.ts';import {beginAtomic} from './atomic.ts';import {listCommands} from './commands.ts';import {readSequence} from '../public/action-sequence.js';
export interface EventRule {id:string;name:string;event:'gift'|'like'|'follow'|'share';threshold:number;source:'both'|'simulator'|'tiktok';actionId:string;cooldown:number;enabled:boolean;}
export interface RulesConfig {revision:number;enabled:boolean;rules:EventRule[];}
export interface RuleReceipt {ruleId:string;ruleName:string;eventId:string;source:string;session:string;userName:string;actionName:string;status:'success'|'skipped';message:string;createdAt:number;}
export class RuleConflict extends Error{}
const key='event-rules-v1';export const ruleActionKinds=new Set(['response','sequence','points','help']);
export function readRules(db:DatabaseSync):RulesConfig {const row=db.prepare('SELECT value FROM settings WHERE key=?').get(key);return row?JSON.parse(String(row.value)):{revision:0,enabled:true,rules:[]};}
function checkedRules(db:DatabaseSync,raw:unknown):EventRule[]{
 if(!Array.isArray(raw)||raw.length>20)throw Error('Puedes guardar hasta 20 reglas.');const ids=new Set<string>();
 return raw.map(value=>{if(!value||Array.isArray(value)||typeof value!=='object'||Object.keys(value).some(k=>!['id','name','event','threshold','source','actionId','cooldown','enabled'].includes(k)))throw Error('Regla incompleta.');const {id=randomUUID(),name,event,threshold,source,actionId,cooldown,enabled}=value;
  if(typeof id!=='string'||!/^[a-zA-Z0-9._-]{1,80}$/.test(id)||ids.has(id)||typeof name!=='string'||!name.trim()||name.length>80||!['gift','like','follow','share'].includes(event)||!Number.isSafeInteger(threshold)||threshold<1||threshold>1000000||!['both','simulator','tiktok'].includes(source)||typeof actionId!=='string'||typeof cooldown!=='number'||!Number.isSafeInteger(cooldown)||cooldown<0||cooldown>3600||typeof enabled!=='boolean')throw Error('Revisa el nombre, evento, cantidad, acción y espera de la regla.');
  if((event==='follow'||event==='share')&&threshold!==1)throw Error('Los seguimientos y compartidos se evalúan uno a uno.');
  const action=db.prepare('SELECT kind FROM action_templates WHERE id=?').get(actionId);if(!action||!ruleActionKinds.has(String(action.kind)))throw Error('Elige una acción de mensaje, puntos, ayuda o secuencia. Los juegos no están disponibles en reglas.');ids.add(id);return {id,name:name.trim(),event,threshold,source,actionId,cooldown,enabled};
 });
}
export function saveRules(db:DatabaseSync,raw:Record<string,unknown>):RulesConfig {
 if(!raw||Object.keys(raw).some(k=>!['expectedRevision','enabled','rules'].includes(k))||!Number.isSafeInteger(raw.expectedRevision)||typeof raw.enabled!=='boolean')throw Error('Configuración de reglas inválida.');
 const tx=beginAtomic(db);try{const old=readRules(db);if(old.revision!==raw.expectedRevision)throw new RuleConflict('Las reglas cambiaron en otra vista. Recarga antes de guardar.');const next={revision:old.revision+1,enabled:raw.enabled,rules:checkedRules(db,raw.rules)};db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,JSON.stringify(next));tx.commit();return next;}catch(error){tx.rollback();throw error;}
}
export function ruleHistory(db:DatabaseSync,source:string,session:string):RuleReceipt[]{return db.prepare('SELECT result FROM event_rule_receipts WHERE source=? AND session=? ORDER BY createdAt DESC,rowid DESC LIMIT 20').all(source,session).map(row=>JSON.parse(String(row.result)));}
export function executeEventRules(db:DatabaseSync,event:LiveEvent,now=Date.now()):{receipt:RuleReceipt;replayed:boolean}[]{
 if(!['gift','like','follow','share'].includes(event.kind)||db.prepare("SELECT value FROM settings WHERE key='mode'").get()?.value!==event.source)return [];
 const config=readRules(db);if(!config.enabled)return [];const tx=beginAtomic(db);
 try{
  const stored=db.prepare('SELECT kind,userId,amount FROM events WHERE source=? AND session=? AND id=?').get(event.source,event.session,event.id);if(!stored||stored.kind!==event.kind||stored.userId!==event.userId||stored.amount!==event.amount)throw Error('La regla requiere un evento guardado.');
  const total=event.kind==='like'?Number(db.prepare('SELECT likes FROM totals WHERE source=? AND session=?').get(event.source,event.session)?.likes??0):0;
  const matches=config.rules.filter(rule=>rule.enabled&&(rule.source==='both'||rule.source===event.source)&&rule.event===event.kind&&(event.kind==='like'?Math.floor(total/rule.threshold)>Math.floor((total-event.amount)/rule.threshold):event.amount>=rule.threshold));
  const results=matches.map(rule=>{
   const prior=db.prepare('SELECT result FROM event_rule_receipts WHERE source=? AND session=? AND eventId=? AND ruleId=?').get(event.source,event.session,event.id,rule.id);if(prior)return {receipt:JSON.parse(String(prior.result)) as RuleReceipt,replayed:true};
   const action=db.prepare('SELECT name,kind,response FROM action_templates WHERE id=?').get(rule.actionId),last=db.prepare("SELECT createdAt FROM event_rule_receipts WHERE source=? AND session=? AND ruleId=? AND status='success' ORDER BY createdAt DESC LIMIT 1").get(event.source,event.session,rule.id);
   let status:RuleReceipt['status']='success',message='';
   if(last&&now-Number(last.createdAt)<rule.cooldown*1000){status='skipped';message='Omitida por la espera de '+rule.cooldown+' segundos.';}
   else if(!action||!ruleActionKinds.has(String(action.kind))){status='skipped';message='La acción ya no está disponible. Edita la regla.';}
   else {const balance=Number(db.prepare('SELECT points FROM balances WHERE source=? AND userId=?').get(event.source,event.userId)?.points??0),help=()=> 'Comandos: '+listCommands(db).filter(c=>c.enabled).map(c=>c.trigger).join(', '),fill=(text:string)=>text.replace(/\{(usuario|puntos|argumentos|comando|premio)\}/g,(_,name:string)=>({usuario:event.name,puntos:String(balance),argumentos:'',comando:'',premio:'0'}[name]??''));message=action.kind==='sequence'?readSequence(String(action.response)).steps.map(step=>step.kind==='help'?help():fill(step.message)).join('\n'):action.kind==='help'?help():fill(String(action.response));}
   const receipt:RuleReceipt={ruleId:rule.id,ruleName:rule.name,eventId:event.id,source:event.source,session:event.session,userName:event.name,actionName:String(action?.name??'Acción no disponible'),status,message:message.slice(0,4000),createdAt:now};db.prepare('INSERT INTO event_rule_receipts VALUES(?,?,?,?,?,?,?)').run(event.source,event.session,event.id,rule.id,status,JSON.stringify(receipt),now);return {receipt,replayed:false};
  });tx.commit();return results;
 }catch(error){tx.rollback();throw error;}
}
export function ruleNotification(receipt:RuleReceipt){return {evento:'Notificacion',tipo:'info',titulo:receipt.ruleName,usuario:receipt.userName,mensaje:receipt.message,lineas:[] as string[]};}
