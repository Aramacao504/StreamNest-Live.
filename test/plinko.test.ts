import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Worker} from 'node:worker_threads';
import {Store} from '../src/store.ts';
import {simulate} from '../src/events.ts';
import {GameError,playPlinko,playSpin,plinkoSlot,PLINKO_WEIGHTS,PLINKO_PRIZES} from '../src/games.ts';
import type {PlinkoCommand} from '../src/games.ts';
function setup(s:Store):PlinkoCommand {
  s.apply(simulate({kind:'like',amount:100,userId:'fan',name:'Fan'},s.session('simulator')));
  return {version:1,id:'plinko-1',source:'simulator',session:s.session('simulator'),userId:'fan',name:'Fan',game:'plinko',stake:15};
}
function hasCode(code:string){return(e:unknown)=>e instanceof GameError&&e.code===code;}
test('Plinko asigna los100 boletos exactamente a pesos5/12/66/12/5 y redondea premios a enteros',()=>{
  const counts=[0,0,0,0,0];for(let ticket=0;ticket<100;ticket++)counts[plinkoSlot(ticket)]++;
  assert.deepEqual(counts,PLINKO_WEIGHTS);assert.deepEqual(PLINKO_PRIZES,[150,30,7,30,150]);
  assert.equal(PLINKO_PRIZES.reduce((sum,prize,i)=>sum+prize*counts[i],0),2682);
  for(const ticket of [-1,100,NaN,Infinity,0.1])assert.throws(()=>plinkoSlot(ticket),hasCode('INVALID_RESULT'));
});
test('Plinko descuenta15, paga el resultado, deduplica y comparte espacio de IDs con Spin',()=>{
  const s=new Store(':memory:');try{
    const command=setup(s);let draws=0;const first=playPlinko(s.db,command,()=>{draws++;return 17;});
    assert.equal(first.slot,2);assert.equal(first.prize,7);assert.equal(first.balanceAfter,92);assert.equal(first.policy,'plinko-demo-v1');
    assert.equal(playPlinko(s.db,command,()=>{draws++;return 0;}).replayed,true);assert.equal(draws,1);
    assert.equal(s.db.prepare('SELECT sum(delta) AS n FROM game_movements').get()!.n,-8);
    assert.throws(()=>playSpin(s.db,{...command,game:'spin',stake:100},()=>0),hasCode('ID_CONFLICT'));
    assert.throws(()=>playPlinko(s.db,{...command,source:'tiktok'}),hasCode('MODE_CHANGED'));
    assert.equal(s.snapshot().games[0].game,'plinko');
  }finally{s.close();}
});
test('Plinko revierte el comando si falla el premio y rechaza apuestas o boletos inválidos',()=>{
  const s=new Store(':memory:');try{
    const command=setup(s);
    for(const stake of [0,14,16,15.5,NaN,Infinity])assert.throws(()=>playPlinko(s.db,{...command,stake}),hasCode('INVALID_COMMAND'));
    assert.throws(()=>playPlinko(s.db,command,()=>100),hasCode('INVALID_RESULT'));
    s.db.exec("CREATE TRIGGER fail_plinko BEFORE INSERT ON game_movements WHEN NEW.kind='reward' BEGIN SELECT RAISE(ABORT,'fault'); END");
    assert.throws(()=>playPlinko(s.db,command,()=>0));assert.equal(s.snapshot().ranking[0].points,100);
    assert.equal(s.db.prepare('SELECT count(*) AS n FROM game_commands').get()!.n,0);assert.equal(s.db.prepare('SELECT count(*) AS n FROM game_movements').get()!.n,0);
    s.db.exec('DROP TRIGGER fail_plinko');assert.equal(playPlinko(s.db,command,()=>0).balanceAfter,235);
  }finally{s.close();}
});
test('Spin y Plinko concurrentes comparten saldo y no producen sobregiro',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'streamnest-crossgame-')),path=join(dir,'test.sqlite'),s=new Store(path),command=setup(s);s.close();
  const workers=[
    new Worker(new URL('./fixtures/spin-worker.ts',import.meta.url),{workerData:{path,command:{...command,id:'spin-cross',game:'spin',stake:100},slot:0}}),
    new Worker(new URL('./fixtures/spin-worker.ts',import.meta.url),{workerData:{path,command:{...command,id:'plinko-cross'},ticket:17}})
  ];
  try{
    await Promise.all(workers.map(w=>new Promise<void>((r,j)=>{w.once('message',()=>r());w.once('error',j);})));
    const results=await Promise.all(workers.map(w=>new Promise<{result?:{balanceAfter:number};error?:string;draws:number}>((r,j)=>{w.once('message',r);w.once('error',j);w.postMessage('go');})));
    assert.equal(results.filter(r=>r.result).length,1);assert.equal(results.filter(r=>r.error==='INSUFFICIENT_POINTS').length,1);assert.equal(results.reduce((n,r)=>n+r.draws,0),1);
    const check=new Store(path);try{assert.equal(check.snapshot().ranking[0].points,results.find(r=>r.result)!.result!.balanceAfter);assert.equal(check.db.prepare('SELECT count(*) AS n FROM game_commands').get()!.n,1);}finally{check.close();}
  }finally{await Promise.all(workers.map(w=>w.terminate()));rmSync(dir,{recursive:true,force:true});}
});
