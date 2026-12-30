import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Store} from '../src/store.ts';
import {simulate} from '../src/events.ts';
import {GameError,playSlots777,playSpin,slots777Reels,slots777Multiplier,SLOTS777_PRIZES} from '../src/games.ts';
import type {Slots777Command} from '../src/games.ts';
function setup(s:Store):Slots777Command {
  s.apply(simulate({kind:'like',amount:1000,userId:'fan',name:'Fan'},s.session('simulator')));
  return {version:1,id:'slots-1',source:'simulator',session:s.session('simulator'),userId:'fan',name:'Fan',game:'slots777',stake:100};
}
const code=(value:string)=>(e:unknown)=>e instanceof GameError&&e.code===value;
test('777 cubre216 combinaciones uniformes,6 triples,90 pares,120 pérdidas y jackpot único',()=>{
  let triples=0,pairs=0,losses=0,jackpots=0;const combinations=new Set();
  for(let slot=0;slot<216;slot++){
    const reels=slots777Reels(slot),multiplier=slots777Multiplier(slot);combinations.add(JSON.stringify(reels));
    assert.equal(SLOTS777_PRIZES[slot],100*multiplier);
    if(reels.every(n=>n===reels[0]))triples++;else if(multiplier===1)pairs++;else losses++;
    if(multiplier===20)jackpots++;
  }
  assert.equal(combinations.size,216);assert.deepEqual([triples,pairs,losses,jackpots],[6,90,120,1]);
  assert.equal(SLOTS777_PRIZES.reduce((a,b)=>a+b,0),13800);
  for(const slot of [-1,216,.5,NaN,Infinity])assert.throws(()=>slots777Reels(slot),code('INVALID_RESULT'));
});
test('777 liquida jackpot y conserva rodillos al reintentar; IDs compartidos y fuente inactiva bloqueada',()=>{
  const s=new Store(':memory:');try{
    const command=setup(s);let draws=0;const result=playSlots777(s.db,command,()=>{draws++;return 0;});
    assert.deepEqual(result.reels,[0,0,0]);assert.equal(result.prize,2000);assert.equal(result.balanceAfter,2900);
    const retry=playSlots777(s.db,command,()=>{draws++;return 1;});assert.equal(retry.replayed,true);assert.deepEqual(retry.reels,result.reels);assert.equal(draws,1);
    assert.equal(s.db.prepare('SELECT sum(delta) AS n FROM game_movements').get()!.n,1900);
    assert.deepEqual(s.snapshot().games[0].reels,[0,0,0]);
    assert.throws(()=>playSpin(s.db,{...command,game:'spin'},()=>0),code('ID_CONFLICT'));
    assert.throws(()=>playSlots777(s.db,{...command,source:'tiktok'}),code('MODE_CHANGED'));
  }finally{s.close();}
});
test('777 revierte cargo y comando si falla el premio; rechaza apuesta y sorteo inválidos',()=>{
  const s=new Store(':memory:');try{
    const command=setup(s);
    assert.throws(()=>playSlots777(s.db,{...command,stake:99}),code('INVALID_COMMAND'));
    assert.throws(()=>playSlots777(s.db,command,()=>216),code('INVALID_RESULT'));
    s.db.exec("CREATE TRIGGER fail777 BEFORE INSERT ON game_movements WHEN NEW.kind='reward' BEGIN SELECT RAISE(ABORT,'fault'); END");
    assert.throws(()=>playSlots777(s.db,command,()=>0));assert.equal(s.snapshot().ranking[0].points,1000);
    assert.equal(s.db.prepare('SELECT count(*) AS n FROM game_commands').get()!.n,0);
    assert.equal(s.db.prepare('SELECT count(*) AS n FROM game_movements').get()!.n,0);
  }finally{s.close();}
});
