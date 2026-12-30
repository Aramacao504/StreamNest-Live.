import type {DatabaseSync} from 'node:sqlite';
import type {Source} from './events.ts';
import {integer} from './events.ts';
import {beginAtomic} from './atomic.ts';

export type ConfigurableGame='spin'|'plinko'|'slots777';
export interface WeightedGamePolicy{id:string;stake:number;prizes:number[];weights:number[];simulatorOnly:false;}
export interface SlotsGamePolicy{id:string;stake:number;triples:number[];pair:number;weights:number[];simulatorOnly:false;}
export interface GamePolicies{revision:number;spin:WeightedGamePolicy;plinko:WeightedGamePolicy;slots777:SlotsGamePolicy;}
export class GameSettingsConflict extends Error{
  status=409;code='STALE_GAME_POLICY';
}
const key='game-policies-v1';
function defaults():GamePolicies{return {
  revision:0,
  spin:{id:'spin-demo-v1',stake:100,prizes:[0,10,25,50,75,100,0,250,350,500,750,1000],weights:Array(12).fill(1),simulatorOnly:false},
  plinko:{id:'plinko-demo-v1',stake:15,prizes:[150,30,7,30,150],weights:[5,12,66,12,5],simulatorOnly:false},
  slots777:{id:'slots777-demo-v1',stake:100,triples:[20,10,6,5,4,3],pair:1,weights:Array(6).fill(1),simulatorOnly:false}
};}
export function readGamePolicies(db:DatabaseSync):GamePolicies{
  const row=db.prepare('SELECT value FROM settings WHERE key=?').get(key);
  const value:GamePolicies=row?JSON.parse(String(row.value)):defaults();
  // Keep saved odds, costs, revision and historical receipts; expose current source support.
  for(const game of ['spin','plinko','slots777'] as const)value[game].simulatorOnly=false;
  return value;
}
function numbers(value:unknown,length:number,max:number,name:string):number[]{
  if(!Array.isArray(value)||value.length!==length)throw Error('Revisa las '+length+' cantidades de '+name+'.');
  return value.map(n=>integer(n,0,max));
}
export function saveGamePolicy(db:DatabaseSync,raw:Record<string,unknown>):GamePolicies{
  if(!raw||Array.isArray(raw)||!['spin','plinko','slots777'].includes(String(raw.game)))throw Error('Elige un juego disponible.');
  const game=raw.game as ConfigurableGame,allowed=game==='slots777'?['revision','game','stake','weights','triples','pair']:['revision','game','stake','weights','prizes'];
  if(Object.keys(raw).some(k=>!allowed.includes(k)))throw Error('Campo de juego no permitido.');
  const revision=integer(raw.revision,0,Number.MAX_SAFE_INTEGER-1),stake=integer(raw.stake,1,1000000),length=game==='spin'?12:game==='plinko'?5:6;
  const weights=numbers(raw.weights,length,10000,'probabilidades');
  if(!weights.some(n=>n>0))throw Error('Al menos un resultado debe tener probabilidad mayor que cero.');
  const values=game==='slots777'?{triples:numbers(raw.triples,6,1000,'premios triples'),pair:integer(raw.pair,0,100)}:{prizes:numbers(raw.prizes,length,1000000000,'premios')};
  const tx=beginAtomic(db);
  try{
    const previous=readGamePolicies(db);
    if(previous.revision!==revision)throw new GameSettingsConflict('La configuración de juegos cambió en otra ventana. Carga lo guardado antes de continuar.');
    const next=structuredClone(previous);next.revision=revision+1;
    const updated={id:game+'-personal-v1:r'+next.revision,stake,weights,simulatorOnly:false as const,...values};
    if(game==='slots777')next.slots777=updated as SlotsGamePolicy;else next[game]=updated as WeightedGamePolicy;
    db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,JSON.stringify(next));
    db.prepare('UPDATE command_definitions SET cost=? WHERE COALESCE((SELECT kind FROM action_templates WHERE id=command_definitions.actionId),action)=?').run(stake,game);
    tx.commit();return next;
  }catch(error){tx.rollback();throw error;}
}
export function gameRequestStake(db:DatabaseSync,game:ConfigurableGame,commandId:unknown,source:Source='simulator'):number{
  const saved=typeof commandId==='string'?db.prepare('SELECT game,stake FROM game_commands WHERE source=? AND commandId=?').get(source,commandId):undefined;
  return saved?.game===game?Number(saved.stake):readGamePolicies(db)[game].stake;
}
/** New requests carry the revision they displayed. Historical receipts remain confirmable. */
export function validateGameRequestRevision(db:DatabaseSync,game:ConfigurableGame,commandId:unknown,revision:unknown,source:Source='simulator'):number{
  const current=readGamePolicies(db).revision;
  const saved=typeof commandId==='string'?db.prepare('SELECT game FROM game_commands WHERE source=? AND commandId=?').get(source,commandId):undefined;
  if(saved?.game===game)return current;
  if(revision===undefined&&current===0)return current;
  if(!Number.isSafeInteger(revision)||revision!==current)throw new GameSettingsConflict('Cambió el costo o la configuración de juegos. Actualiza el juego y revisa el costo antes de jugar.');
  return current;
}
