import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WebSocket} from 'ws';
import {createApp} from '../src/server.ts';
import {slots777Reels,slots777Multiplier} from '../src/games.ts';
test('777 API decide rodillos, paga una vez y rechaza resultados elegidos en cliente',async()=>{
 const app=createApp(':memory:'),origin=await app.listen(0),ws=new WebSocket(origin.replace('http:','ws:')+'/ws',{origin});
 try{
  await new Promise<void>((r,j)=>{ws.once('message',()=>r());ws.once('error',j);});let visuals=0;
  ws.on('message',data=>{const m=JSON.parse(data.toString());if(m.type==='game'&&m.data.game==='slots777')visuals++;});
  const {token}=await(await fetch(origin+'/api/session')).json();
  const post=(path:string,body:unknown)=>fetch(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-StreamNest-Token':token},body:JSON.stringify(body)});
  await post('simulate',{kind:'like',amount:100,userId:'fan',name:'Fan'});
  const command={id:'777-api',session:app.store.session('simulator'),userId:'fan',name:'Fan'};
  assert.equal((await post('simulator/slots777',{...command,reels:[0,0,0]})).status,409);
  const first=await(await post('simulator/slots777',command)).json(),result=first.slots777;
  assert.deepEqual(result.reels,slots777Reels(result.slot));assert.equal(result.multiplier,slots777Multiplier(result.slot));
  assert.equal(result.prize,result.multiplier*100);assert.equal(first.gamePlayers[0].points,result.prize);
  const retry=await(await post('simulator/slots777',command)).json();assert.equal(retry.slots777.replayed,true);assert.deepEqual(retry.slots777.reels,result.reels);
  await new Promise(r=>setTimeout(r,200));assert.equal(visuals,1);
  await post('mode',{mode:'tiktok'});assert.equal((await post('simulator/slots777',{...command,id:'blocked'})).status,409);
  for(const path of ['/overlay/slots777','/slots777.js'])assert.equal((await fetch(origin+path)).status,200);
  const html=await(await fetch(origin+'/overlay/slots777')).text();assert.doesNotMatch(html,/id="settings"|id="tests"|ws:\/\/127\.0\.0\.1:8080/);
  const js=await(await fetch(origin+'/slots777.js')).text();assert.doesNotMatch(js,/DoAction|sbWS|new WebSocket|localStorage|AudioContext/);
 }finally{ws.terminate();await app.close();}
});
