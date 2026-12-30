import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/server.ts';

test('temporizador API: guardar detenido, iniciar sin duplicar, pausar y servir fuente transparente',async()=>{
 const app=createApp(':memory:');try{
  const origin=await app.listen(0),{token}=await(await fetch(origin+'/api/session')).json();
  const post=(route:string,body:unknown,auth=true)=>fetch(origin+'/api/'+route,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...(auth?{'X-StreamNest-Token':token}:{})},body:JSON.stringify(body)});
  const before=app.snapshot();assert.equal(before.countdown.status,'idle');
  const body={revision:0,title:'Demó 👩🏽‍🚀 · Comenzamos',durationSeconds:300,color:'#c4a7ff'};
  assert.equal((await post('countdown/save',body,false)).status,403);
  assert.equal((await post('countdown/save',{...body,durationSeconds:0})).status,400);
  assert.equal((await post('countdown/save',body)).status,200);
  const first=await post('countdown/control',{revision:1,action:'start'});assert.equal(first.status,200);const active=await first.json();
  assert.equal(active.countdown.status,'running');assert.equal(active.countdown.title,body.title);
  assert.equal((await post('countdown/control',{revision:1,action:'start'})).status,409);
  assert.equal(app.snapshot().countdown.deadline,active.countdown.deadline);
  const pause=await post('countdown/control',{revision:2,action:'pause'});assert.equal(pause.status,200);assert.equal((await pause.json()).countdown.status,'paused');
  assert.deepEqual(app.snapshot().ranking,before.ranking);assert.equal(app.store.db.prepare('SELECT count(*) n FROM events').get()!.n,0);
  const overlay=await fetch(origin+'/overlay/countdown');assert.equal(overlay.status,200);const html=await overlay.text();assert.match(html,/background:transparent/);assert.match(html,/countdown\.js/);
  assert.equal((await fetch(origin+'/countdown-panel.js')).status,200);
 }finally{await app.close();}
});
