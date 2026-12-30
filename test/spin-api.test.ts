import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WebSocket} from 'ws';
import {createApp} from '../src/server.ts';

test('Spin API: resultado del servidor, replay sin doble cargo/animación y aislamiento TikTok',async()=>{
  const app=createApp(':memory:'),origin=await app.listen(0),ws=new WebSocket(origin.replace('http:','ws:')+'/ws',{origin});
  try{
    await new Promise<void>((r,j)=>{ws.once('message',()=>r());ws.once('error',j);});
    const {token}=await(await fetch(origin+'/api/session')).json();let visuals=0;ws.on('message',raw=>{if(JSON.parse(raw.toString()).type==='game')visuals++;});
    const post=(path:string,body:unknown,t=token)=>fetch(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-StreamNest-Token':t},body:JSON.stringify(body)});
    await post('simulate',{kind:'like',amount:1000,userId:'fan',name:'Fan'});
    const command={id:'api-spin',session:app.store.session('simulator'),userId:'fan',name:'Fan'};
    assert.equal((await post('simulator/spin',command,'invalid')).status,403);
    assert.equal((await post('simulator/spin',{...command,slot:11,prize:1000})).status,409);
    const response=await post('simulator/spin',command);assert.equal(response.status,200);const first=await response.json();
    assert.equal(first.spin.replayed,false);assert.equal(first.gamePlayers[0].points,900+first.spin.prize);
    assert.equal(first.games[0].commandId,'api-spin');
    const retry=await(await post('simulator/spin',command)).json();assert.equal(retry.spin.replayed,true);assert.equal(retry.spin.prize,first.spin.prize);
    await new Promise(r=>setTimeout(r,200));assert.equal(visuals,1);
    assert.equal(app.store.db.prepare('SELECT count(*) AS n FROM game_commands').get()!.n,1);
    assert.equal((await post('simulator/spin',{...command,userId:'other'})).status,409);
    await post('mode',{mode:'tiktok'});assert.equal((await post('simulator/spin',{...command,id:'real'})).status,409);
    const live=await(await fetch(origin+'/api/state')).json();assert.equal(live.games.length,0);assert.equal(live.gamePlayers.length,0);
    assert.equal((await fetch(origin+'/overlay/spin')).status,200);
  }finally{ws.terminate();await app.close();}
});
