import type {DatabaseSync} from 'node:sqlite';
import {beginAtomic} from './atomic.ts';
import {integer} from './events.ts';

export interface EconomyPolicy{revision:number;comment:number;like:number;diamond:number;}
const policyKey='economy-policy-v1';
export class EconomyError extends Error{
  status=409;
  code:string;
  constructor(code:string,message:string){super(message);this.code=code;}
}
function record(raw:unknown,keys:string[]):Record<string,unknown>{
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!keys.includes(k)))throw Error('Datos de puntos inválidos');
  return raw as Record<string,unknown>;
}
function sourceOf(value:unknown):'simulator'|'tiktok'{if(value!=='simulator'&&value!=='tiktok')throw Error('Elige puntos del simulador o de TikTok');return value;}
function text(value:unknown,min:number,max:number){if(typeof value!=='string'||value.trim().length<min||value.length>max||/[\u0000-\u001f\u007f]/u.test(value))throw Error('Texto de puntos inválido');return value.trim();}
export function readEconomy(db:DatabaseSync):EconomyPolicy{
  const row=db.prepare('SELECT value FROM settings WHERE key=?').get(policyKey);
  return row?JSON.parse(String(row.value)):{revision:0,comment:1,like:1,diamond:10};
}
export function saveEconomy(db:DatabaseSync,raw:unknown):EconomyPolicy{
  const v=record(raw,['revision','comment','like','diamond']),expected=integer(v.revision,0,Number.MAX_SAFE_INTEGER-1);
  const values={comment:integer(v.comment,0,10000),like:integer(v.like,0,10000),diamond:integer(v.diamond,0,10000)};
  const tx=beginAtomic(db);
  try{
    const current=readEconomy(db);
    if(current.revision!==expected)throw new EconomyError('STALE_POLICY','La configuración cambió en otra ventana. Carga los valores actuales antes de guardar.');
    const next={revision:expected+1,...values};
    db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(policyKey,JSON.stringify(next));
    tx.commit();return next;
  }catch(e){tx.rollback();throw e;}
}
export interface AdjustmentReceipt{id:string;source:'simulator'|'tiktok';userId:string;delta:number;reason:string;balanceBefore:number;balanceAfter:number;createdAt:number;replayed:boolean;}
export function adjustPoints(db:DatabaseSync,raw:unknown):AdjustmentReceipt{
  const v=record(raw,['id','source','userId','delta','reason','expectedBalance']),source=sourceOf(v.source),id=text(v.id,8,100),userId=text(v.userId,1,100),reason=text(v.reason,3,200);
  if(!/^[A-Za-z0-9_-]+$/.test(id))throw Error('Comprobante de ajuste inválido');
  const delta=integer(v.delta,-1000000000,1000000000),expectedBalance=integer(v.expectedBalance,0,Number.MAX_SAFE_INTEGER);
  if(delta===0)throw Error('La cantidad del ajuste debe ser mayor que cero');
  const tx=beginAtomic(db);
  try{
    const previous=db.prepare('SELECT * FROM manual_point_adjustments WHERE source=? AND id=?').get(source,id);
    if(previous){
      if(previous.userId!==userId||previous.delta!==delta||previous.reason!==reason||previous.balanceBefore!==expectedBalance)throw new EconomyError('ADJUSTMENT_CONFLICT','Este comprobante ya corresponde a otro ajuste. No se repitió el movimiento.');
      tx.commit();return {id,source,userId,delta,reason,balanceBefore:Number(previous.balanceBefore),balanceAfter:Number(previous.balanceAfter),createdAt:Number(previous.createdAt),replayed:true};
    }
    const user=db.prepare('SELECT points FROM balances WHERE source=? AND userId=?').get(source,userId);
    if(!user)throw new EconomyError('PARTICIPANT_NOT_FOUND','El participante no existe en esta fuente de puntos.');
    const balanceBefore=Number(user.points);
    if(balanceBefore!==expectedBalance)throw new EconomyError('STALE_BALANCE','El saldo cambió. Actualiza el participante y revisa el ajuste antes de enviarlo.');
    const balanceAfter=balanceBefore+delta;
    if(balanceAfter<0)throw new EconomyError('INSUFFICIENT_POINTS','El descuento supera los puntos disponibles.');
    if(!Number.isSafeInteger(balanceAfter))throw Error('Saldo demasiado grande');
    const createdAt=Date.now();
    db.prepare('INSERT INTO manual_point_adjustments(source,id,userId,delta,reason,balanceBefore,balanceAfter,createdAt) VALUES(?,?,?,?,?,?,?,?)').run(source,id,userId,delta,reason,balanceBefore,balanceAfter,createdAt);
    db.prepare('UPDATE balances SET points=? WHERE source=? AND userId=?').run(balanceAfter,source,userId);
    tx.commit();return {id,source,userId,delta,reason,balanceBefore,balanceAfter,createdAt,replayed:false};
  }catch(e){tx.rollback();throw e;}
}
const registered=new WeakSet<DatabaseSync>();
export function listParticipants(db:DatabaseSync,raw:unknown){
  const v=record(raw,['source','query','offset']),source=sourceOf(v.source),offset=integer(v.offset??0,0,10000000),limit=25;
  if(typeof v.query!=='string'||v.query.length>100)throw Error('Escribe una búsqueda de hasta 100 caracteres');
  const query=v.query.trim().normalize('NFC').toLocaleLowerCase('es');
  // Case folding is only for comparison. Stored and displayed names remain untouched.
  if(!registered.has(db)){db.function('streamnest_name_contains',{deterministic:true},(name,search)=>Number(String(name).normalize('NFC').toLocaleLowerCase('es').includes(String(search))));registered.add(db);}
  const where='source=? AND streamnest_name_contains(name,?)=1';
  const total=Number(db.prepare('SELECT count(*) n FROM balances WHERE '+where).get(source,query)!.n);
  const participants=db.prepare('SELECT userId,name,points FROM balances WHERE '+where+' ORDER BY points DESC,userId LIMIT ? OFFSET ?').all(source,query,limit,offset);
  return {source,total,offset,limit,participants};
}
export function listMovements(db:DatabaseSync,raw:unknown){
  const v=record(raw,['source','userId','offset']),source=sourceOf(v.source),userId=text(v.userId,1,100),offset=integer(v.offset??0,0,10000000),limit=25;
  const query=`
    SELECT 'event:'||e.session||':'||e.id id,'event' kind,l.delta delta,
      CASE e.kind WHEN 'comment' THEN 'Comentario' WHEN 'like' THEN 'Likes recibidos' WHEN 'follow' THEN 'Seguimiento recibido (sin puntos)' WHEN 'share' THEN 'Compartido recibido (sin puntos)' ELSE 'Diamantes recibidos' END reason,e.timestamp createdAt,NULL balanceAfter
      FROM ledger l JOIN events e ON e.source=l.source AND e.session=l.session AND e.id=l.eventId WHERE e.source=? AND e.userId=?
    UNION ALL SELECT 'command:'||m.session||':'||m.eventId,'command',m.delta,'Costo de comando',r.createdAt,NULL
      FROM command_movements m JOIN command_receipts r ON r.source=m.source AND r.session=m.session AND r.eventId=m.eventId WHERE m.source=? AND m.userId=?
    UNION ALL SELECT 'game:'||m.commandId||':'||m.kind,'game',m.delta,
      CASE m.kind WHEN 'stake' THEN 'Costo de ' ELSE 'Premio de ' END || CASE g.game WHEN 'slots777' THEN '777' ELSE g.game END,g.createdAt,NULL
      FROM game_movements m JOIN game_commands g ON g.source=m.source AND g.commandId=m.commandId WHERE g.source=? AND g.userId=?
    UNION ALL SELECT 'adjustment:'||id,'adjustment',delta,reason,createdAt,balanceAfter FROM manual_point_adjustments WHERE source=? AND userId=?`;
  const args=[source,userId,source,userId,source,userId,source,userId];
  const total=Number(db.prepare('SELECT count(*) n FROM ('+query+')').get(...args)!.n);
  const movements=db.prepare('SELECT * FROM ('+query+') ORDER BY createdAt DESC,id DESC LIMIT ? OFFSET ?').all(...args,limit,offset);
  return {source,userId,total,offset,limit,movements};
}
