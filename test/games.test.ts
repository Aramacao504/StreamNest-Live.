import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Worker} from 'node:worker_threads';
import {Store} from '../src/store.ts';
import {simulate} from '../src/events.ts';
import {GameError,playSpin,SPIN_PRIZES} from '../src/games.ts';
import type {SpinCommand} from '../src/games.ts';

function funded(s:Store,amount=1000):SpinCommand {
  s.apply(simulate({kind:'like',amount,userId:'u',name:'Fan'},s.session('simulator')));
  return {version:1,id:'command-1',source:'simulator',session:s.session('simulator'),userId:'u',name:'Fan',game:'spin',stake:100};
}
function hasCode(code:string){return (e:unknown)=>e instanceof GameError&&e.code===code;}
test('Spin: débito, premio, resultado e idempotencia después de reinicio',()=>{
  const dir=mkdtempSync(join(tmpdir(),'streamnest-games-')),path=join(dir,'test.sqlite');let s=new Store(path);
  try{
    const command=funded(s);let draws=0;const first=playSpin(s.db,command,()=>{draws++;return 7;});
    assert.equal(first.prize,250);assert.equal(first.net,150);assert.equal(first.balanceAfter,1150);assert.equal(first.replayed,false);
    assert.equal(s.snapshot().ranking[0].points,1150);assert.equal(s.snapshot().engagement.likes[0].score,1000);
    assert.equal(s.db.prepare('SELECT sum(delta) AS n FROM game_movements').get()!.n,150);
    s.close();s=new Store(path);
    const retry=playSpin(s.db,{...command,name:'Nombre actualizado'},()=>{draws++;return 11;});
    assert.deepEqual({...retry,replayed:false},first);assert.equal(draws,1);assert.equal(retry.replayed,true);
    assert.equal(s.db.prepare('SELECT count(*) AS n FROM game_movements').get()!.n,2);
    assert.throws(()=>playSpin(s.db,{...command,userId:'other'},()=>0),hasCode('ID_CONFLICT'));
  }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});
test('sin saldo o sesión vigente no hay giro ni consumo de azar; el replay sí recupera un resultado cerrado',()=>{
  const s=new Store(':memory:');try{
    const command=funded(s,100);let draws=0;
    const result=playSpin(s.db,command,()=>{draws++;return 0;});assert.equal(result.balanceAfter,0);
    assert.throws(()=>playSpin(s.db,{...command,id:'second'},()=>{draws++;return 1;}),hasCode('INSUFFICIENT_POINTS'));
    assert.equal(draws,1);assert.equal(s.db.prepare('SELECT count(*) AS n FROM game_commands').get()!.n,1);
    s.setSession('simulator','new-session');assert.throws(()=>playSpin(s.db,{...command,id:'late'},()=>0),hasCode('SESSION_CHANGED'));
    s.setMode('tiktok');assert.throws(()=>playSpin(s.db,{...command,id:'wrong-mode'},()=>0),hasCode('MODE_CHANGED'));
    assert.equal(playSpin(s.db,command,()=>{throw Error('No volver a sortear');}).replayed,true);
  }finally{s.close();}
});
test('fallo al registrar premio revierte resultado, movimientos y saldo; reintentar es seguro',()=>{
  const s=new Store(':memory:');try{
    const command=funded(s);
    s.db.exec("CREATE TRIGGER fail_reward BEFORE INSERT ON game_movements WHEN NEW.kind='reward' BEGIN SELECT RAISE(ABORT,'fault'); END");
    assert.throws(()=>playSpin(s.db,command,()=>11));assert.equal(s.snapshot().ranking[0].points,1000);
    assert.equal(s.db.prepare('SELECT count(*) AS n FROM game_commands').get()!.n,0);
    assert.equal(s.db.prepare('SELECT count(*) AS n FROM game_movements').get()!.n,0);
    s.db.exec('DROP TRIGGER fail_reward');assert.equal(playSpin(s.db,command,()=>11).balanceAfter,1900);
  }finally{s.close();}
});
test('entradas y resultados inválidos se rechazan sin movimientos; cada segmento usa su premio exacto',()=>{
  const s=new Store(':memory:');try{
    const command=funded(s,10000);
    for(const stake of [-1,0,1,99,101,NaN,Infinity,100.5])assert.throws(()=>playSpin(s.db,{...command,stake}),hasCode('INVALID_COMMAND'));
    assert.throws(()=>playSpin(s.db,{...command,source:'tiktok'}),hasCode('MODE_CHANGED'));
    for(const slot of [-1,12,NaN,Infinity,0.5])assert.throws(()=>playSpin(s.db,command,()=>slot),hasCode('INVALID_RESULT'));
    assert.equal(s.db.prepare('SELECT count(*) AS n FROM game_commands').get()!.n,0);
    for(let slot=0;slot<SPIN_PRIZES.length;slot++)assert.equal(playSpin(s.db,{...command,id:'slot-'+slot},()=>slot).prize,SPIN_PRIZES[slot]);
    const credit=Number(s.db.prepare('SELECT sum(delta) AS n FROM ledger').get()!.n),games=Number(s.db.prepare('SELECT sum(delta) AS n FROM game_movements').get()!.n);
    assert.equal(s.snapshot().ranking[0].points,credit+games);
  }finally{s.close();}
});
test('dos conexiones SQLite concurrentes cobran un comando una sola vez',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'streamnest-concurrent-')),path=join(dir,'test.sqlite'),s=new Store(path),command=funded(s);
  // Ambas conexiones deben poder actualizar una base 0.3 (esquema 2) al mismo tiempo.
  s.db.exec('DROP TABLE manual_point_adjustments;DROP INDEX community_events;DROP INDEX community_commands;DROP INDEX community_games;DROP TABLE event_rule_receipts;DROP TABLE command_movements;DROP TABLE command_receipts;DROP TABLE command_cooldowns;DROP TABLE command_definitions;DROP TABLE action_templates;DROP TABLE game_movements;DROP TABLE game_commands;PRAGMA user_version=2;');s.close();
  const workers=[7,11].map(slot=>new Worker(new URL('./fixtures/spin-worker.ts',import.meta.url),{workerData:{path,command,slot}}));
  try{
    await Promise.all(workers.map(worker=>new Promise<void>((r,j)=>{worker.once('message',()=>r());worker.once('error',j);})));
    const results=await Promise.all(workers.map(worker=>new Promise<{result:{prize:number;replayed:boolean};draws:number}>((r,j)=>{worker.once('message',r);worker.once('error',j);worker.postMessage('go');})));
    assert.equal(results[0].result.prize,results[1].result.prize);assert.equal(results.filter(r=>r.result.replayed).length,1);assert.equal(results.reduce((n,r)=>n+r.draws,0),1);
    const check=new Store(path);try{assert.equal(check.db.prepare('SELECT count(*) AS n FROM game_commands').get()!.n,1);assert.equal(check.snapshot().ranking[0].points,900+results[0].result.prize);}finally{check.close();}
  }finally{await Promise.all(workers.map(w=>w.terminate()));rmSync(dir,{recursive:true,force:true});}
});
test('dos comandos diferentes compiten por el mismo saldo sin sobregiro',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'streamnest-overdraft-')),path=join(dir,'test.sqlite'),s=new Store(path),command=funded(s,100);s.close();
  const workers=[1,2].map(n=>new Worker(new URL('./fixtures/spin-worker.ts',import.meta.url),{workerData:{path,command:{...command,id:'concurrent-'+n},slot:0}}));
  try{
    await Promise.all(workers.map(worker=>new Promise<void>((r,j)=>{worker.once('message',()=>r());worker.once('error',j);})));
    const results=await Promise.all(workers.map(worker=>new Promise<{result?:unknown;error?:string;draws:number}>((r,j)=>{worker.once('message',r);worker.once('error',j);worker.postMessage('go');})));
    assert.equal(results.filter(r=>r.result).length,1);assert.equal(results.filter(r=>r.error==='INSUFFICIENT_POINTS').length,1);assert.equal(results.reduce((n,r)=>n+r.draws,0),1);
    const check=new Store(path);try{assert.equal(check.snapshot().ranking[0].points,0);assert.equal(check.db.prepare('SELECT count(*) AS n FROM game_commands').get()!.n,1);}finally{check.close();}
  }finally{await Promise.all(workers.map(w=>w.terminate()));rmSync(dir,{recursive:true,force:true});}
});
