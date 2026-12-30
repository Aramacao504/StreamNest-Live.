import type {DatabaseSync} from 'node:sqlite';
import {beginAtomic} from './atomic.ts';
import {integer} from './events.ts';

// 0.64: visual options for Spin, Plinko and 777. Separate from game policies, so changing a title never touches costs or odds.
export interface GameAppearance{
  revision:number;
  spin:{title:string;hue:number;sound:boolean;volume:number};
  plinko:{title:string;hue:number};
  slots777:{hue:number}; // the 777 machine has no visible title
}
export class GameAppearanceConflict extends Error{status=409;code='STALE_GAME_APPEARANCE';}
const key='game-appearance-v1';
function defaults():GameAppearance{return {revision:0,spin:{title:'★ RULETA ★',hue:0,sound:false,volume:60},plinko:{title:'PLINKO DROP',hue:0},slots777:{hue:0}};}
export function readGameAppearance(db:DatabaseSync):GameAppearance{
  const base=defaults(),row=db.prepare('SELECT value FROM settings WHERE key=?').get(key);
  if(!row)return base;
  const saved=JSON.parse(String(row.value)) as Partial<GameAppearance>;
  return {revision:saved.revision??0,spin:{...base.spin,...saved.spin},plinko:{...base.plinko,...saved.plinko},slots777:{hue:saved.slots777?.hue??0}};
}
function object(raw:unknown,keys:string[],label:string):Record<string,unknown>{
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!keys.includes(k))||keys.some(k=>!(k in raw)))throw Error(label);
  return raw as Record<string,unknown>;
}
function title(value:unknown):string{
  if(typeof value!=='string'||[...value].length>30||/[\u0000-\u001f\u007f]/u.test(value))throw Error('Usa un título de hasta 30 caracteres, sin saltos de línea');
  return value;
}
export function saveGameAppearance(db:DatabaseSync,raw:unknown):GameAppearance{
  const body=object(raw,['revision','spin','plinko','slots777'],'Apariencia de juegos inválida'),revision=integer(body.revision,0,Number.MAX_SAFE_INTEGER-1);
  const spin=object(body.spin,['title','hue','sound','volume'],'Apariencia de Spin inválida'),plinko=object(body.plinko,['title','hue'],'Apariencia de Plinko inválida'),slots=object(body.slots777,['hue'],'Apariencia de 777 inválida');
  if(typeof spin.sound!=='boolean')throw Error('Elige si Spin tiene sonido');
  const next:GameAppearance={revision:revision+1,
    spin:{title:title(spin.title),hue:integer(spin.hue,0,359),sound:spin.sound,volume:integer(spin.volume,0,100)},
    plinko:{title:title(plinko.title),hue:integer(plinko.hue,0,359)},
    slots777:{hue:integer(slots.hue,0,359)}};
  const tx=beginAtomic(db);
  try{
    if(readGameAppearance(db).revision!==revision)throw new GameAppearanceConflict('La apariencia cambió en otra vista. Carga lo guardado antes de continuar.');
    db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,JSON.stringify(next));
    tx.commit();return next;
  }catch(error){tx.rollback();throw error;}
}
