import {test} from 'node:test';import assert from 'node:assert/strict';
import {Store} from '../src/store.ts';import {saveGamePolicy,readGamePolicies} from '../src/game-settings.ts';import {saveBotSettings} from '../src/bot-settings.ts';
import {playSpin,playPlinko,playSlots777,GameError} from '../src/games.ts';
import {normalizeTikTok} from '../src/tiktok.ts';import {createApp} from '../src/server.ts';import {WebSocket} from 'ws';import type {LiveEvent} from '../src/events.ts';
const name='𝕾𝖆𝖒𝖕𝖑𝖊 · Demó 👩🏽‍🚀',room='room-qa';
function policies(s:Store){saveGamePolicy(s.db,{revision:0,game:'spin',stake:10,prizes:Array(12).fill(30),weights:[1,...Array(11).fill(0)]});saveGamePolicy(s.db,{revision:1,game:'plinko',stake:5,prizes:Array(5).fill(20),weights:[1,0,0,0,0]});saveGamePolicy(s.db,{revision:2,game:'slots777',stake:10,triples:Array(6).fill(4),pair:1,weights:[1,0,0,0,0,0]});}
function event(kind:'comment'|'like',id:string,text=''):LiveEvent{return normalizeTikTok(kind,{common:{msgId:id,roomId:room},user:{id:'real-user',nickname:name},content:text,count:100},room)!;}
test('Los tres comandos TikTok usan política guardada, saldos separados y una liquidación por evento',()=>{
 const s=new Store(':memory:');try{policies(s);s.setMode('tiktok');s.ingest(event('like','fund'));const receipts=[];
 for(const [i,command]of ['!spin','!plinko','!777'].entries()){const e=event('comment','cmd'+i,command),r=s.ingest(e);assert.equal(r.execution?.receipt.status,'success');assert.equal(r.execution?.game?.name,name);assert.equal(s.ingest(e).applied,false);receipts.push(r.execution!.game!);}
 assert.deepEqual(receipts.map(g=>[g.stake,g.prize]),[[10,30],[5,20],[10,40]]);assert.equal(s.db.prepare("SELECT count(*) n FROM game_commands WHERE source='tiktok'").get()!.n,3);assert.equal(s.db.prepare("SELECT count(*) n FROM game_movements WHERE source='tiktok'").get()!.n,6);assert.equal(s.db.prepare("SELECT count(*) n FROM balances WHERE source='simulator'").get()!.n,0);assert.equal(s.snapshot().ranking[0].points,168);assert.equal(readGamePolicies(s.db).spin.simulatorOnly,false);
 }finally{s.close();}
});
test('TikTok: rollback completo ante fallo de premio; pausa no cobra ni recupera comentarios anteriores',()=>{
 const s=new Store(':memory:');try{policies(s);s.setMode('tiktok');s.ingest(event('like','fund'));const before=s.snapshot().ranking[0].points;
 s.db.exec("CREATE TRIGGER qa_reject_reward BEFORE INSERT ON game_movements WHEN NEW.kind='reward' BEGIN SELECT RAISE(ABORT,'qa'); END");const e=event('comment','fail','!spin');assert.throws(()=>s.ingest(e));assert.equal(s.db.prepare('SELECT count(*) n FROM game_commands').get()!.n,0);assert.equal(s.snapshot().ranking[0].points,before);assert.equal(s.db.prepare("SELECT count(*) n FROM events WHERE id='fail'").get()!.n,0);s.db.exec('DROP TRIGGER qa_reject_reward');assert.equal(s.ingest(e).execution?.receipt.status,'success');
 saveBotSettings(s.db,{enabled:false});const paused=event('comment','paused','!plinko');assert.equal(s.ingest(paused).execution,null);saveBotSettings(s.db,{enabled:true});assert.equal(s.ingest(paused).applied,false);assert.equal(s.db.prepare('SELECT count(*) n FROM game_commands').get()!.n,1);
 }finally{s.close();}
});
test('TikTok: modo y sesión se validan, saldos no cruzan fuentes, replay histórico conserva premio',()=>{
 const s=new Store(':memory:');try{policies(s);s.setMode('tiktok');s.ingest(event('like','fund'));const base={version:1 as const,id:'direct-qa',source:'tiktok' as const,session:room,userId:'real-user',name,stake:10,game:'spin' as const};
 const first=playSpin(s.db,base,()=>0);s.setMode('simulator');assert.equal(playSpin(s.db,base,()=>11).replayed,true);assert.throws(()=>playSpin(s.db,{...base,id:'wrong-mode'},()=>0),(e:unknown)=>e instanceof GameError&&e.code==='MODE_CHANGED');s.setMode('tiktok');s.setSession('tiktok','another');assert.throws(()=>playSpin(s.db,{...base,id:'wrong-session'},()=>0),(e:unknown)=>e instanceof GameError&&e.code==='SESSION_CHANGED');assert.equal(first.prize,30);assert.equal(s.db.prepare('SELECT count(*) n FROM game_commands').get()!.n,1);
 }finally{s.close();}
});
test('Adaptador inyectado → normalización → puntos/comando → WebSocket; sin red TikTok ni juegos manuales LIVE',async t=>{
 let emit!:(e:LiveEvent)=>void;const app=createApp(':memory:',{adapterFactory:send=>{emit=send;return {status:'Prueba local, sin conexión TikTok',busy:false,dropped:0,connect:async()=>{},disconnect:async()=>{}};}});const origin=await app.listen(0);let ws:WebSocket|undefined;t.after(async()=>{ws?.terminate();await app.close();});policies(app.store);app.store.setMode('tiktok');
 ws=new WebSocket(origin.replace('http:','ws:')+'/ws',{origin});const messages:any[]=[];ws.on('message',data=>messages.push(JSON.parse(String(data))));await new Promise<void>(r=>ws!.once('open',()=>r()));await new Promise(r=>setTimeout(r,20));
 emit(event('like','qa-fund'));emit(event('comment','qa-live','!spin'));for(let i=0;i<40&&!messages.some(m=>m.type==='game');i++)await new Promise(r=>setTimeout(r,10));
 const game=messages.find(m=>m.type==='game')?.data;assert.equal(game.source,'tiktok');assert.equal(game.name,name);assert.equal(game.prize,30);assert.ok(messages.some(m=>m.type==='notification'));emit(event('comment','qa-live','!spin'));await new Promise(r=>setTimeout(r,150));assert.equal(messages.filter(m=>m.type==='game').length,1);
 const {token}=await(await fetch(origin+'/api/session')).json();const r=await fetch(origin+'/api/simulator/spin',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-StreamNest-Token':token},body:JSON.stringify({id:'fake-live',userId:'real-user',name,session:room,policyRevision:3})});assert.equal(r.status,409);assert.equal(app.store.db.prepare('SELECT count(*) n FROM game_commands').get()!.n,1);
});
