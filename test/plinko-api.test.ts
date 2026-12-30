import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WebSocket} from 'ws';
import {createApp} from '../src/server.ts';
import {PLINKO_PRIZES} from '../src/games.ts';

test('Plinko API confirma premio y saldo; replay, campos prohibidos y TikTok bloqueados',async()=>{
  const app=createApp(':memory:'),origin=await app.listen(0),ws=new WebSocket(origin.replace('http:','ws:')+'/ws',{origin});
  try{
    await new Promise<void>((r,j)=>{ws.once('message',()=>r());ws.once('error',j);});let visuals=0;
    ws.on('message',data=>{const m=JSON.parse(data.toString());if(m.type==='game'&&m.data.game==='plinko')visuals++;});
    const {token}=await(await fetch(origin+'/api/session')).json();
    const post=(path:string,body:unknown,t=token)=>fetch(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-StreamNest-Token':t},body:JSON.stringify(body)});
    await post('simulate',{kind:'like',amount:100,userId:'fan',name:'Fan'});
    const command={id:'plinko-api',session:app.store.session('simulator'),userId:'fan',name:'Fan'};
    assert.equal((await post('simulator/plinko',command,'bad')).status,403);
    assert.equal((await post('simulator/plinko',{...command,prize:150,slot:0})).status,409);
    const first=await(await post('simulator/plinko',command)).json();assert.equal(first.plinko.game,'plinko');assert.equal(first.plinko.stake,15);
    assert.equal(first.plinko.prize,PLINKO_PRIZES[first.plinko.slot]);assert.equal(first.gamePlayers[0].points,85+first.plinko.prize);
    const retry=await(await post('simulator/plinko',command)).json();assert.equal(retry.plinko.replayed,true);assert.equal(retry.plinko.slot,first.plinko.slot);
    assert.equal((await post('simulator/spin',command)).status,409);
    await new Promise(r=>setTimeout(r,200));assert.equal(visuals,1);
    await post('mode',{mode:'tiktok'});assert.equal((await post('simulator/plinko',{...command,id:'blocked'})).status,409);
    for(const path of ['/overlay/plinko','/plinko.js','/vendor/matter.min.js'])assert.equal((await fetch(origin+path)).status,200);
    const js=await(await fetch(origin+'/plinko.js')).text();assert.doesNotMatch(js,/DoAction|Plinko_PagarPremio|sbWS|Runner\.run/);
  }finally{ws.terminate();await app.close();}
});
