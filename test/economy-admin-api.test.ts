import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createApp} from '../src/server.ts';
import {simulate} from '../src/events.ts';

test('economía API: todas las rutas exigen origen y token, validan antes de modificar',async()=>{
 const app=createApp(':memory:');try{
  const origin=await app.listen(0),{token}=await(await fetch(origin+'/api/session')).json();
  const post=(path:string,body:unknown,headers:Record<string,string>={})=>fetch(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-StreamNest-Token':token,...headers},body:JSON.stringify(body)});
  for(const path of ['community/list','community/history','community/adjust','economy/save']){
   assert.equal((await post(path,{}, {'X-StreamNest-Token':''})).status,403);
   assert.equal((await post(path,{}, {Origin:'https://unrelated.invalid'})).status,403);
  }
  const before=app.store.snapshot();
  assert.equal((await post('economy/save',{revision:0,comment:2,like:-1,diamond:4})).status,400);
  assert.deepEqual(app.store.snapshot(),before);
  const changed=await post('economy/save',{revision:0,comment:2,like:3,diamond:4});assert.equal(changed.status,200);
  const state=await changed.json();assert.deepEqual(state.economy,{revision:1,comment:2,like:3,diamond:4});
  const stale=await post('economy/save',{revision:0,comment:9,like:9,diamond:9});assert.equal(stale.status,409);assert.equal((await stale.json()).code,'STALE_POLICY');
  assert.equal((await post('community/list',{source:'tiktok',query:'',offset:-1})).status,400);
 }finally{await app.close();}
});

test('comunidad API: ajuste confirmado, reintento único, historial y fuente de TikTok separada',async()=>{
 const app=createApp(':memory:');try{
  const origin=await app.listen(0),{token}=await(await fetch(origin+'/api/session')).json();
  const post=(path:string,body:unknown)=>fetch(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-StreamNest-Token':token},body:JSON.stringify(body)});
  const name='Démob Demó 👩🏽‍🚀';app.store.apply(simulate({kind:'like',amount:20,userId:'fan',name},app.store.session('simulator')));
  const query={source:'simulator',query:'Démob',offset:0},listed=await(await post('community/list',query)).json();
  assert.equal(listed.total,1);assert.equal(listed.participants[0].name,name);
  const command={id:randomUUID(),source:'simulator',userId:'fan',delta:7,reason:'Premio manual probado',expectedBalance:20};
  const first=await post('community/adjust',command);assert.equal(first.status,200);const saved=await first.json();
  assert.equal(saved.adjustment.balanceAfter,27);assert.equal(saved.adjustment.replayed,false);assert.equal(saved.ranking[0].points,27);
  const replay=await post('community/adjust',command);assert.equal(replay.status,200);assert.equal((await replay.json()).adjustment.replayed,true);
  const conflict=await post('community/adjust',{...command,delta:8});assert.equal(conflict.status,409);assert.equal((await conflict.json()).code,'ADJUSTMENT_CONFLICT');
  const stale=await post('community/adjust',{...command,id:randomUUID()});assert.equal(stale.status,409);assert.equal((await stale.json()).code,'STALE_BALANCE');
  const history=await(await post('community/history',{source:'simulator',userId:'fan',offset:0})).json();
  assert.equal(history.movements.filter((m:{kind:string})=>m.kind==='adjustment').length,1);
  assert.equal(history.movements.reduce((sum:number,m:{delta:number})=>sum+Number(m.delta),0),27);
  const other=await(await post('community/list',{source:'tiktok',query:'',offset:0})).json();assert.equal(other.total,0);
  assert.equal(app.store.db.prepare('SELECT count(*) n FROM manual_point_adjustments').get()!.n,1);
 }finally{await app.close();}
});
