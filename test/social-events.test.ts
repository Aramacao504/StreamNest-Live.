import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Store} from '../src/store.ts';
import {normalizeTikTok} from '../src/tiktok.ts';
import {simulate,validateEvent} from '../src/events.ts';
import type {LiveEvent} from '../src/events.ts';
import {saveRules,readRules} from '../src/event-rules.ts';
import {saveAction} from '../src/actions.ts';
import {listMovements} from '../src/economy.ts';
import {createApp} from '../src/server.ts';
import {WebSocket} from 'ws';
const name='𝕾𝖆𝖒𝖕𝖑𝖊 · Demó 👩🏽‍🚀';
function social(kind:'follow'|'share',id:string):LiveEvent{return normalizeTikTok(kind,{common:{msgId:id,roomId:'room'},user:{id:'person',nickname:name},count:999},'room')!;}
function rules(s:Store){const action=saveAction(s.db,{name:'Gracias',kind:'response',response:'Gracias {usuario}'});return (['follow','share'] as const).map(event=>({id:event,name:event==='follow'?'Nuevo seguimiento':'Compartieron el LIVE',event,threshold:1,source:'both' as const,actionId:action.id,cooldown:0,enabled:true}));}
test('social: contrato 2.5, ID obligatorio, nombres intactos y una recepción por mensaje',()=>{
 for(const kind of ['follow','share'] as const){const e=social(kind,'stable');assert.equal(e.amount,1);assert.equal(e.text,'');assert.equal(e.name,name);assert.equal(normalizeTikTok(kind,{user:{id:'person',nickname:name}},'room'),null);assert.equal(normalizeTikTok(kind,{common:{msgId:'0'},user:{id:'person'}},'room'),null);assert.throws(()=>validateEvent({...e,amount:99}));assert.equal(simulate({kind,amount:123,name},'sim').amount,1);}
});
test('social: no créditos, likes, diamantes, chat ni comandos; idempotencia y separación de fuentes',()=>{
 const s=new Store(':memory:');try{s.setMode('tiktok');for(const [i,kind]of (['follow','share'] as const).entries()){const e=social(kind,'social'+i),r=s.ingest(e);assert.equal(r.execution,null);assert.equal(s.ingest(e).applied,false);}
 assert.equal(s.snapshot().likes.total,0);assert.deepEqual(s.snapshot().engagement,{likes:[],diamonds:[]});assert.deepEqual(s.snapshot().chat,[]);assert.equal(s.snapshot().ranking[0].points,0);assert.deepEqual(s.db.prepare('SELECT delta FROM ledger').all().map(r=>r.delta),[0,0]);const m=listMovements(s.db,{source:'tiktok',userId:'person'});assert.ok(m.movements.every(r=>String(r.reason).includes('sin puntos')));s.setMode('simulator');assert.equal(s.snapshot().ranking.length,0);assert.equal(s.snapshot().recent.length,0);
 }finally{s.close();}
});
test('social: reglas individuales, pausa y revisión; no acepta metas ficticias de seguidores',()=>{
 const s=new Store(':memory:');try{const configured=rules(s);saveRules(s.db,{expectedRevision:0,enabled:true,rules:configured});assert.throws(()=>saveRules(s.db,{expectedRevision:1,enabled:true,rules:[{...configured[0],threshold:2}]}),/uno a uno/);s.setMode('tiktok');assert.equal(s.ingest(social('follow','f')).rules[0].receipt.message,'Gracias '+name);assert.equal(s.ingest(social('share','s')).rules[0].receipt.ruleId,'share');assert.equal(s.ingest(social('share','s')).rules.length,0);saveRules(s.db,{expectedRevision:readRules(s.db).revision,enabled:false,rules:configured});assert.equal(s.ingest(social('follow','paused')).rules.length,0);assert.equal(s.snapshot().ranking[0].points,0);
 }finally{s.close();}
});
test('social: fallo de notificación revierte evento, saldo e historial juntos',()=>{
 const s=new Store(':memory:');try{saveRules(s.db,{expectedRevision:0,enabled:true,rules:rules(s)});s.setMode('tiktok');s.db.exec("CREATE TRIGGER reject_social BEFORE INSERT ON event_rule_receipts BEGIN SELECT RAISE(ABORT,'qa-social'); END");assert.throws(()=>s.ingest(social('follow','rollback')),/qa-social/);for(const table of ['events','balances','ledger','event_rule_receipts'])assert.equal(s.db.prepare('SELECT count(*) n FROM '+table).get()!.n,0);
 }finally{s.close();}
});
test('social: adaptador inyectado → SQLite → evento y Notificaciones por WebSocket, sin TikTok externo',async t=>{
 let emit!:(e:LiveEvent)=>void;const app=createApp(':memory:',{adapterFactory:send=>{emit=send;return {status:'Prueba local',busy:false,dropped:0,connect:async()=>{},disconnect:async()=>{}};}});let ws:WebSocket|undefined;t.after(async()=>{ws?.terminate();await app.close();});app.store.setMode('tiktok');saveRules(app.store.db,{expectedRevision:0,enabled:true,rules:rules(app.store)});const origin=await app.listen(0);ws=new WebSocket(origin.replace('http:','ws:')+'/ws',{origin});const messages:any[]=[];ws.on('message',data=>messages.push(JSON.parse(String(data))));await new Promise<void>(resolve=>ws!.once('open',()=>resolve()));emit(social('follow','end-to-end'));emit(social('follow','end-to-end'));for(let i=0;i<60&&!messages.some(m=>m.type==='notification');i++)await new Promise(r=>setTimeout(r,10));assert.equal(messages.filter(m=>m.type==='notification').length,1);assert.equal(messages.filter(m=>m.type==='event'&&m.data.kind==='follow').length,1);assert.equal(messages.find(m=>m.type==='notification').data.payload.usuario,name);assert.equal(app.store.snapshot().ranking[0].points,0);
});
