import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {Store} from '../src/store.ts';
import {simulate} from '../src/events.ts';
import {saveCommand,listCommands} from '../src/commands.ts';
import {readGamePolicies,saveGamePolicy,gameRequestStake,validateGameRequestRevision,GameSettingsConflict} from '../src/game-settings.ts';
import {playSpin,playPlinko,playSlots777,SPIN_PRIZES,PLINKO_PRIZES,PLINKO_WEIGHTS,SLOTS777_TRIPLES} from '../src/games.ts';

function fund(s:Store,amount=10000){s.ingest(simulate({kind:'like',amount,userId:'fan',name:'Demó 👩🏽‍🚀'},s.session('simulator')));}
function command(s:Store,id:string,stake=100){return {version:1 as const,id,source:'simulator' as const,session:s.session('simulator'),userId:'fan',name:'Demó 👩🏽‍🚀',stake};}
function spin(s:Store,stake=20){const p=readGamePolicies(s.db);return saveGamePolicy(s.db,{revision:p.revision,game:'spin',stake,prizes:Array.from({length:12},(_,i)=>i===2?222:0),weights:Array.from({length:12},(_,i)=>Number(i===2))});}

test('políticas juegos: valores iniciales exactos y lectura sin escribir configuración',()=>{
 const s=new Store(':memory:');try{
  const p=readGamePolicies(s.db);assert.equal(p.revision,0);assert.deepEqual(p.spin.prizes,[...SPIN_PRIZES]);assert.deepEqual(p.plinko.prizes,[...PLINKO_PRIZES]);assert.deepEqual(p.plinko.weights,[...PLINKO_WEIGHTS]);assert.deepEqual(p.slots777.triples,[...SLOTS777_TRIPLES]);
  assert.equal(p.spin.stake,100);assert.equal(p.plinko.stake,15);assert.equal(p.slots777.stake,100);
  assert.equal(p.spin.id,'spin-demo-v1');assert.equal(p.plinko.id,'plinko-demo-v1');assert.equal(p.slots777.id,'slots777-demo-v1');
  assert.equal(s.db.prepare("SELECT count(*) n FROM settings WHERE key='game-policies-v1'").get()!.n,0);
 }finally{s.close();}
});

test('políticas juegos: revisión, validación estricta y sincronización limitada de comandos',()=>{
 const s=new Store(':memory:');try{
  const before=listCommands(s.db),original=readGamePolicies(s.db),p=spin(s);assert.equal(p.revision,1);assert.equal(p.spin.stake,20);assert.deepEqual(p.plinko,original.plinko);
  const after=listCommands(s.db);for(const row of after){const old=before.find(c=>c.id===row.id)!;assert.deepEqual(row,{...old,cost:row.action==='spin'?20:old.cost});}
  assert.throws(()=>saveCommand(s.db,{name:'Giro',trigger:'!giro',action:'spin',response:'Premio {premio}',cost:100,cooldown:2,enabled:true}),/costo actual/);
  assert.equal(saveCommand(s.db,{name:'Giro',trigger:'!giro',action:'spin',response:'Premio {premio}',cost:20,cooldown:2,enabled:true}).cost,20);
  assert.throws(()=>saveGamePolicy(s.db,{revision:0,game:'spin',stake:20,prizes:Array(12).fill(0),weights:Array(12).fill(1)}),GameSettingsConflict);
  const invalid=[{stake:0},{stake:1000001},{prizes:Array(11).fill(0)},{prizes:Array(12).fill(-1)},{weights:Array(12).fill(0)},{weights:Array(12).fill(.5)},{weights:Array(12).fill(10001)},{result:2}];
  for(const patch of invalid)assert.throws(()=>saveGamePolicy(s.db,{revision:1,game:'spin',stake:20,prizes:Array(12).fill(0),weights:Array(12).fill(1),...patch}));
  assert.equal(readGamePolicies(s.db).revision,1);
 }finally{s.close();}
});

test('política juegos y costos se revierten juntos si falla la actualización de comandos',()=>{
 const s=new Store(':memory:');try{
  const before=listCommands(s.db);s.db.exec("CREATE TRIGGER fail_cost BEFORE UPDATE OF cost ON command_definitions BEGIN SELECT RAISE(ABORT,'fallo costo'); END");
  assert.throws(()=>spin(s),/fallo costo/);assert.equal(readGamePolicies(s.db).revision,0);assert.deepEqual(listCommands(s.db),before);
 }finally{s.close();}
});

test('partidas configuradas: pesos exactos, premio histórico y replay tras cambiar costo y reiniciar',()=>{
 const dir=mkdtempSync(join(tmpdir(),'streamnest-game-policy-')),file=join(dir,'db.sqlite');let s=new Store(file);
 try{
  fund(s);spin(s);const original=playSpin(s.db,{...command(s,'configured-spin',20),game:'spin',policyRevision:1});assert.equal(original.slot,2);assert.equal(original.prize,222);assert.equal(original.stake,20);assert.equal(original.name,'Demó 👩🏽‍🚀');assert.deepEqual(original.policySnapshot?.weights,[0,0,1,0,0,0,0,0,0,0,0,0]);
  spin(s,70);assert.equal(gameRequestStake(s.db,'spin','configured-spin'),20);assert.equal(gameRequestStake(s.db,'spin','new-game'),70);
  s.close();s=new Store(file);
  assert.equal(validateGameRequestRevision(s.db,'spin','configured-spin',1),2);
  const replay=playSpin(s.db,{...command(s,'configured-spin',20),game:'spin',policyRevision:1},()=>{throw Error('no sortear replay');});assert.deepEqual(replay,{...original,replayed:true});
  assert.throws(()=>validateGameRequestRevision(s.db,'spin','new-game',1),GameSettingsConflict);
  assert.throws(()=>validateGameRequestRevision(s.db,'spin','new-game',undefined),GameSettingsConflict);
  assert.throws(()=>playSpin(s.db,{...command(s,'stale-direct',70),game:'spin',policyRevision:1}),GameSettingsConflict);
  assert.equal(s.db.prepare('SELECT count(*) n FROM game_commands').get()!.n,1);
  assert.equal(s.db.prepare('SELECT points FROM balances WHERE source=? AND userId=?').get('simulator','fan')!.points,10202);
 }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});

test('Plinko y 777 usan premios, pesos y multiplicadores configurados en el servidor',()=>{
 const s=new Store(':memory:');try{
  fund(s);
  saveGamePolicy(s.db,{revision:0,game:'plinko',stake:7,prizes:[10,11,12,13,23],weights:[0,0,0,0,1]});
  const drop=playPlinko(s.db,{...command(s,'configured-plinko',7),game:'plinko'});assert.equal(drop.slot,4);assert.equal(drop.prize,23);
  saveGamePolicy(s.db,{revision:1,game:'slots777',stake:20,triples:[1,2,3,4,5,7],pair:4,weights:[0,0,0,0,0,1]});
  const reels=playSlots777(s.db,{...command(s,'configured-reels',20),game:'slots777'});assert.deepEqual(reels.reels,[5,5,5]);assert.equal(reels.multiplier,7);assert.equal(reels.prize,140);
  const pair=playSlots777(s.db,{...command(s,'configured-pair',20),game:'slots777'},()=>1);assert.deepEqual(pair.reels,[0,0,1]);assert.equal(pair.multiplier,4);assert.equal(pair.prize,80);
  assert.equal(pair.policySnapshot?.prizes.length,216);assert.deepEqual(pair.policySnapshot?.triples,[1,2,3,4,5,7]);
  assert.throws(()=>playSlots777(s.db,{...command(s,'real-source',20),source:'tiktok',game:'slots777'}),/fuente de puntos cambió/);
 }finally{s.close();}
});

test('comandos de juego usan el costo configurado y el resultado no vuelve a cobrarse',()=>{
 const s=new Store(':memory:');try{
  fund(s,100);spin(s,20);const event=simulate({kind:'comment',userId:'fan',name:'Demó 👩🏽‍🚀',text:'!spin'},s.session('simulator'));
  const first=s.ingest(event).execution!;assert.equal(first.receipt.cost,20);assert.equal(first.game?.stake,20);assert.equal(first.game?.prize,222);assert.equal(first.receipt.balanceAfter,303);
  const again=s.ingest(event);assert.equal(again.applied,false);assert.equal(s.db.prepare('SELECT count(*) n FROM game_commands').get()!.n,1);
  assert.equal(s.db.prepare('SELECT points FROM balances WHERE source=? AND userId=?').get('simulator','fan')!.points,303);
 }finally{s.close();}
});
