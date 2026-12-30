import {test} from 'node:test';import assert from 'node:assert/strict';import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {WebSocket} from 'ws';
import {Store} from '../src/store.ts';import {readBotSettings,saveBotSettings} from '../src/bot-settings.ts';import {saveCommand} from '../src/commands.ts';import {simulate} from '../src/events.ts';import {createApp} from '../src/server.ts';
const event=(s:Store,id:string,text='!hola')=>({...simulate({kind:'comment',name:'QA1',userId:'fan',text},s.session('simulator')),id});
test('bot: lectura compatible sin escribir, validación estricta, rollback y persistencia de pausa',()=>{
 const dir=mkdtempSync(join(tmpdir(),'streamnest-bot-')),path=join(dir,'qa.sqlite');let s=new Store(path);try{const count=s.db.prepare('SELECT count(*) n FROM settings').get()!.n;assert.deepEqual(readBotSettings(s.db),{enabled:true});assert.equal(s.db.prepare('SELECT count(*) n FROM settings').get()!.n,count);
 saveBotSettings(s.db,{enabled:false});for(const raw of [{enabled:'false'},{enabled:1},{enabled:true,extra:1},{}])assert.throws(()=>saveBotSettings(s.db,raw));assert.deepEqual(readBotSettings(s.db),{enabled:false});
 s.db.exec("CREATE TRIGGER fail_bot BEFORE UPDATE ON settings WHEN NEW.key='command-bot-v1' BEGIN SELECT RAISE(ABORT,'qa'); END");assert.throws(()=>saveBotSettings(s.db,{enabled:true}));assert.deepEqual(readBotSettings(s.db),{enabled:false});s.db.exec('DROP TRIGGER fail_bot');s.close();s=new Store(path);assert.equal(s.snapshot().bot.enabled,false);
 }finally{s.close();rmSync(dir,{recursive:true});}
});
test('bot: pausar conserva participación y no cobra, ejecuta, consume cooldown ni reprocesa al reanudar',()=>{
 const s=new Store(':memory:');try{saveCommand(s.db,{trigger:'!hola',name:'Saludo',action:'response',response:'Hola {usuario}',cost:10,cooldown:30,enabled:true});s.apply(simulate({kind:'like',amount:100,name:'QA1',userId:'fan'},s.session('simulator')));
 saveBotSettings(s.db,{enabled:false});const paused=event(s,'paused');assert.equal(s.ingest(paused).execution,null);assert.equal(s.snapshot().ranking[0].points,101);assert.equal(s.db.prepare('SELECT count(*) n FROM command_receipts').get()!.n,0);assert.equal(s.db.prepare('SELECT count(*) n FROM command_movements').get()!.n,0);assert.equal(s.db.prepare('SELECT count(*) n FROM command_cooldowns').get()!.n,0);
 saveBotSettings(s.db,{enabled:true});assert.equal(s.ingest(paused).applied,false);const receipt=s.ingest(event(s,'resumed')).execution!.receipt;assert.equal(receipt.cost,10);assert.equal(receipt.balanceAfter,92);assert.equal(receipt.status,'success');assert.equal(s.db.prepare('SELECT count(*) n FROM command_receipts').get()!.n,1);
 }finally{s.close();}
});
test('bot: pausa comandos de juegos y de ambas fuentes sin detener likes ni regalos',()=>{
 const s=new Store(':memory:');try{saveBotSettings(s.db,{enabled:false});const spin=event(s,'spin','!spin');assert.equal(s.ingest(spin).execution,null);assert.equal(s.snapshot().games.length,0);
 for(const source of ['simulator','tiktok'] as const){s.setMode(source);const session=source==='simulator'?s.session(source):'live-qa';for(const [kind,amount] of [['like',20],['gift',2]] as const)s.ingest({...simulate({kind,amount,name:'QA1',userId:'fan'},session),source});const result=s.ingest({...event(s,source,'!puntos'),source,session});assert.equal(result.execution,null);assert.equal(s.snapshot().likes.total,20);assert.ok(Number(s.snapshot().ranking[0]?.points??0)>=41);assert.equal(s.snapshot().commandHistory.length,0);}
 assert.equal(s.snapshot().games.length,0);
 }finally{s.close();}
});
test('bot API: protegido, cambios idempotentes y sin alterar configuración, comandos, saldo o eventos',async()=>{
 const app=createApp(':memory:');try{const origin=await app.listen(0),{token}=await(await fetch(origin+'/api/session')).json();const before=app.snapshot();const post=(body:unknown,auth=true)=>fetch(origin+'/api/bot/save',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...(auth?{'X-StreamNest-Token':token}:{})},body:JSON.stringify(body)});
 assert.equal((await post({enabled:false},false)).status,403);assert.equal((await post({enabled:'false'})).status,400);for(let i=0;i<2;i++){const r=await post({enabled:false});assert.equal(r.status,200);assert.equal((await r.json()).bot.enabled,false);}
 const after=app.snapshot();assert.deepEqual(after.config,before.config);assert.deepEqual(after.commands,before.commands);assert.deepEqual(after.ranking,before.ranking);assert.equal(app.store.db.prepare('SELECT count(*) n FROM events').get()!.n,0);assert.equal(app.store.db.prepare('SELECT count(*) n FROM ledger').get()!.n,0);
 }finally{await app.close();}
});
test('bot pausado: comentarios llegan al núcleo sin notificación ni partida por comando',async()=>{
 const app=createApp(':memory:');let ws:WebSocket|undefined;try{const origin=await app.listen(0);saveBotSettings(app.store.db,{enabled:false});ws=new WebSocket(origin.replace('http:','ws:')+'/ws',{origin});await new Promise<void>((resolve,reject)=>{ws!.once('message',()=>resolve());ws!.once('error',reject);});const messages:string[]=[];ws.on('message',raw=>messages.push(JSON.parse(String(raw)).type));const e=event(app.store,'paused-ws','!spin');assert.equal(app.store.ingest(e).execution,null);
 // Use HTTP ingestion to exercise the visual notification transport as well.
 const {token}=await(await fetch(origin+'/api/session')).json();await fetch(origin+'/api/simulate',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-StreamNest-Token':token},body:JSON.stringify({kind:'comment',name:'QA1',userId:'fan',text:'!spin'})});await new Promise(resolve=>setTimeout(resolve,150));assert.ok(!messages.includes('notification'));assert.ok(!messages.includes('game'));assert.equal(app.store.db.prepare('SELECT count(*) n FROM events').get()!.n,2);assert.equal(app.store.db.prepare('SELECT count(*) n FROM command_receipts').get()!.n,0);assert.equal(app.snapshot().ranking[0].points,2);
 }finally{ws?.terminate();await app.close();}
});
