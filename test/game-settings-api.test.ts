import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/server.ts';

test('juegos configurables API: costo revisado, premio del servidor y replay histórico tras editar',async()=>{
 const app=createApp(':memory:');try{
  const origin=await app.listen(0),{token}=await(await fetch(origin+'/api/session')).json();
  const post=(path:string,body:unknown,auth=true)=>fetch(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...(auth?{'X-StreamNest-Token':token}:{})},body:JSON.stringify(body)});
  await post('simulate',{kind:'like',amount:1000,userId:'fan',name:'Demó 🏹'});
  const policy={revision:0,game:'spin',stake:50,prizes:Array(12).fill(77),weights:[1,...Array(11).fill(0)]};
  assert.equal((await post('games/policy/save',policy,false)).status,403);
  assert.equal((await post('games/policy/save',{...policy,weights:Array(12).fill(0)})).status,400);
  const configured=await post('games/policy/save',policy);assert.equal(configured.status,200);
  assert.equal((await configured.json()).gamePolicy.spin.stake,50);
  const command={id:'new-policy-api',session:app.store.session('simulator'),userId:'fan',name:'Demó 🏹',policyRevision:1};
  const played=await post('simulator/spin',command);assert.equal(played.status,200);const first=await played.json();
  assert.equal(first.spin.slot,0);assert.equal(first.spin.stake,50);assert.equal(first.spin.prize,77);assert.equal(first.spin.balanceAfter,1027);
  assert.equal(first.spin.policySnapshot.prizes[0],77);
  assert.equal((await post('games/policy/save',{...policy,revision:1,stake:75,prizes:Array(12).fill(555)})).status,200);
  const replay=await post('simulator/spin',command);assert.equal(replay.status,200);const second=await replay.json();
  assert.equal(second.spin.replayed,true);assert.equal(second.spin.stake,50);assert.equal(second.spin.prize,77);assert.deepEqual(second.spin.policySnapshot,first.spin.policySnapshot);
  assert.equal((await post('simulator/spin',{...command,id:'stale-new-id'})).status,409);
  assert.equal((await post('simulator/spin',{...command,id:'missing-revision',policyRevision:undefined})).status,409);
  assert.equal((await post('simulator/spin',{...command,id:'browser-prize',policyRevision:2,prize:10000})).status,409);
  assert.equal(app.snapshot().gamePlayers[0].points,1027);
  assert.equal(app.store.db.prepare('SELECT count(*) n FROM game_commands').get()!.n,1);
  assert.equal(app.snapshot().commands.find(c=>c.trigger==='!spin')!.cost,75);
  assert.equal((await post('games/policy/save',{...policy,stake:900})).status,409);
  await post('mode',{mode:'tiktok'});assert.equal((await post('simulator/spin',{...command,id:'live',policyRevision:2})).status,409);
  assert.equal((await fetch(origin+'/game-settings-panel.js')).status,200);
 }finally{await app.close();}
});
