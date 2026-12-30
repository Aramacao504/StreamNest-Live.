import {randomInt} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import type {Source} from './events.ts';
import {beginAtomic} from './atomic.ts';
import {readGamePolicies,validateGameRequestRevision} from './game-settings.ts';

// Políticas personales de puntos virtuales, aisladas por fuente y sesión.
export const SPIN_PRIZES=Object.freeze([0,10,25,50,75,100,0,250,350,500,750,1000]);
export const SPIN_POLICY='spin-demo-v1';
export const SPIN_STAKE=100;
export const PLINKO_WEIGHTS=Object.freeze([5,12,66,12,5]);
export const PLINKO_NUMERATORS=Object.freeze([20,4,1,4,20]);
export const PLINKO_DENOMINATOR=2;
export const PLINKO_STAKE=15;
export const PLINKO_PRIZES=Object.freeze(PLINKO_NUMERATORS.map(n=>Math.floor(PLINKO_STAKE*n/PLINKO_DENOMINATOR)));
export const PLINKO_POLICY='plinko-demo-v1';
export const SLOTS777_STAKE=100;
export const SLOTS777_POLICY='slots777-demo-v1';
export const SLOTS777_TRIPLES=Object.freeze([20,10,6,5,4,3]);
export function slots777Reels(slot:number):readonly [number,number,number] {
  if(!Number.isSafeInteger(slot)||slot<0||slot>=216)throw new GameError('INVALID_RESULT','Combinación777 inválida');
  return [Math.floor(slot/36),Math.floor(slot/6)%6,slot%6];
}
export function slots777Multiplier(slot:number):number {
  const [a,b,c]=slots777Reels(slot);return a===b&&b===c?SLOTS777_TRIPLES[a]:a===b||a===c||b===c?1:0;
}
export const SLOTS777_PRIZES=Object.freeze(Array.from({length:216},(_,slot)=>SLOTS777_STAKE*slots777Multiplier(slot)));

export type GameName='spin'|'plinko'|'slots777';
export interface GameCommand<G extends GameName=GameName> {
  version:1;id:string;source:Source;session:string;userId:string;name:string;game:G;stake:number;policyRevision?:number;
}
export interface GameResult<G extends GameName=GameName> {
  version:1;commandId:string;source:Source;session:string;userId:string;name:string;game:G;
  stake:number;prize:number;net:number;slot:number;policy:string;balanceAfter:number;createdAt:number;
  reels?:readonly [number,number,number];multiplier?:number;policySnapshot?:GamePolicySnapshot;
}
export type SpinCommand=GameCommand<'spin'>;
export type SpinResult=GameResult<'spin'>;
export type PlinkoCommand=GameCommand<'plinko'>;
export type PlinkoResult=GameResult<'plinko'>;
export type Slots777Command=GameCommand<'slots777'>;
export type Slots777Result=GameResult<'slots777'>;
export type GameErrorCode='INVALID_COMMAND'|'SIMULATOR_ONLY'|'ID_CONFLICT'|'MODE_CHANGED'|'SESSION_CHANGED'|'INSUFFICIENT_POINTS'|'INVALID_RESULT';
export class GameError extends Error {
  code:GameErrorCode;
  constructor(code:GameErrorCode,message:string){super(message);this.name='GameError';this.code=code;}
}
export interface GamePolicySnapshot{revision:number;id:string;stake:number;weights:readonly number[];prizes:readonly number[];triples?:readonly number[];pair?:number;}
interface Policy<G extends GameName> extends GamePolicySnapshot{game:G;}
function policyAt<G extends GameName>(db:DatabaseSync,game:G):Policy<G>{
  const all=readGamePolicies(db),saved=all[game];
  if('prizes' in saved)return {...saved,game,revision:all.revision};
  const prizes=Array.from({length:216},(_,slot)=>{const [a,b,c]=slots777Reels(slot);return saved.stake*(a===b&&b===c?saved.triples[a]:a===b||a===c||b===c?saved.pair:0);});
  return {...saved,game,revision:all.revision,prizes};
}
function text(value:unknown,max:number):string {
  if(typeof value!=='string'||!value.trim()||value.length>max)throw new GameError('INVALID_COMMAND','Identificador de juego inválido');
  return value.trim();
}
function validate<G extends GameName>(raw:GameCommand<G>,game:G):GameCommand<G> {
  if(!raw||raw.version!==1||raw.game!==game||!['simulator','tiktok'].includes(raw.source)||!Number.isSafeInteger(raw.stake)||raw.stake<1||raw.stake>1000000)
    throw new GameError('INVALID_COMMAND','El costo de puntos no coincide con el juego.');
  const id=text(raw.id,120);
  if(!/^[a-zA-Z0-9._:-]+$/.test(id))throw new GameError('INVALID_COMMAND','ID de comando inválido');
  return {version:1,id,source:raw.source,session:text(raw.session,150),userId:text(raw.userId,100),name:text(raw.name,80),game,stake:raw.stake,...(raw.policyRevision===undefined?{}:{policyRevision:raw.policyRevision})};
}

// Un boleto de 0–99 se asigna exactamente a los pesos del tablero original.
export function plinkoSlot(ticket:number,weights:readonly number[]=PLINKO_WEIGHTS):number {
  const total=weights.reduce((sum,n)=>sum+n,0);
  if(!Number.isSafeInteger(ticket)||ticket<0||ticket>=total)throw new GameError('INVALID_RESULT','Boleto Plinko inválido');
  let limit=0;
  for(let slot=0;slot<weights.length;slot++){limit+=weights[slot];if(ticket<limit)return slot;}
  throw new GameError('INVALID_RESULT','No se pudo resolver el boleto Plinko');
}

/** Solo servidor: resultado, débito y premio se comprometen antes de responder al navegador. */
function settle<G extends GameName>(db:DatabaseSync,raw:GameCommand<G>,game:G,draw:(policy:Policy<G>)=>number):GameResult<G>&{replayed:boolean} {
  const command=validate(raw,game);
  const transaction=beginAtomic(db);
  try {
    const previous=db.prepare('SELECT * FROM game_commands WHERE source=? AND commandId=?').get(command.source,command.id);
    if(previous){
      if(previous.session!==command.session||previous.userId!==command.userId||previous.game!==command.game||previous.stake!==command.stake)
        throw new GameError('ID_CONFLICT','Ese ID ya pertenece a otro comando de juego');
      const result=JSON.parse(String(previous.result)) as GameResult<G>;
      transaction.commit();return {...result,replayed:true};
    }
    const policy=policyAt(db,game);
    if(command.stake!==policy.stake)throw new GameError('INVALID_COMMAND','El costo cambió. Actualiza el juego antes de jugar.');
    if(command.policyRevision!==undefined)validateGameRequestRevision(db,game,command.id,command.policyRevision,command.source);
    const mode=db.prepare("SELECT value FROM settings WHERE key='mode'").get()?.value;
    if(mode!==command.source)throw new GameError('MODE_CHANGED','La fuente de puntos cambió; no se realizó el juego');
    const session=db.prepare('SELECT id FROM sessions WHERE source=?').get(command.source)?.id;
    if(session!==command.session)throw new GameError('SESSION_CHANGED','La sesión cambió; no se realizó el juego');
    const balance=Number(db.prepare('SELECT points FROM balances WHERE source=? AND userId=?').get(command.source,command.userId)?.points??0);
    if(balance<command.stake)throw new GameError('INSUFFICIENT_POINTS','No hay suficientes puntos para este juego');
    const slot=draw(policy);
    if(!Number.isSafeInteger(slot)||slot<0||slot>=policy.prizes.length)throw new GameError('INVALID_RESULT','El resultado del juego no es válido');
    const prize=policy.prizes[slot],balanceAfter=balance-command.stake+prize;
    if(!Number.isSafeInteger(balanceAfter))throw new GameError('INVALID_RESULT','El saldo resultante es demasiado grande');
    const result:GameResult<G>={version:1,commandId:command.id,source:command.source,session:command.session,userId:command.userId,name:command.name,game:command.game,stake:command.stake,prize,net:prize-command.stake,slot,policy:policy.id,balanceAfter,createdAt:Date.now()};
    const {game:policyGame,...savedPolicy}=policy;result.policySnapshot=savedPolicy;
    if(command.game==='slots777'){result.reels=slots777Reels(slot);result.multiplier=prize/command.stake;}
    db.prepare('INSERT INTO game_commands VALUES(?,?,?,?,?,?,?,?,?)').run(command.source,command.id,command.session,command.userId,command.game,command.stake,policy.id,JSON.stringify(result),result.createdAt);
    db.prepare('INSERT INTO game_movements VALUES(?,?,?,?)').run(command.source,command.id,'stake',-command.stake);
    db.prepare('INSERT INTO game_movements VALUES(?,?,?,?)').run(command.source,command.id,'reward',prize);
    db.prepare('UPDATE balances SET points=?,name=? WHERE source=? AND userId=?').run(balanceAfter,command.name,command.source,command.userId);
    transaction.commit();return {...result,replayed:false};
  }catch(e){transaction.rollback();throw e;}
}
function weightedIndex(weights:readonly number[]):number{return plinkoSlot(randomInt(weights.reduce((sum,n)=>sum+n,0)),weights);}
export function playSpin(db:DatabaseSync,command:SpinCommand,draw?:()=>number):SpinResult&{replayed:boolean} {
  return settle(db,command,'spin',policy=>draw?draw():weightedIndex(policy.weights));
}
export function playPlinko(db:DatabaseSync,command:PlinkoCommand,drawTicket?:()=>number):PlinkoResult&{replayed:boolean} {
  return settle(db,command,'plinko',policy=>plinkoSlot(drawTicket?drawTicket():randomInt(policy.weights.reduce((sum,n)=>sum+n,0)),policy.weights));
}
export function playSlots777(db:DatabaseSync,command:Slots777Command,draw?:()=>number):Slots777Result&{replayed:boolean} {
  return settle(db,command,'slots777',policy=>draw?draw():weightedIndex(policy.weights)*36+weightedIndex(policy.weights)*6+weightedIndex(policy.weights));
}
