import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {readCountdown,saveCountdown,controlCountdown,CountdownConflict} from '../src/countdown.ts';
function db(){const connection=new DatabaseSync(':memory:');connection.exec('CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT NOT NULL)');return connection;}
test('temporizador: guardar conserva Unicode y reinicia sin arrancar; validación atómica',()=>{const connection=db();try{
 const initial=readCountdown(connection,1000);assert.equal(initial.durationSeconds,300);assert.equal(initial.status,'idle');assert.equal(connection.prepare('SELECT count(*) n FROM settings').get()!.n,0);
 const saved=saveCountdown(connection,{revision:0,title:'𝕾𝖆𝖒𝖕𝖑𝖊 🏹 · Demó 👨‍👩‍👧‍👦',durationSeconds:90,color:'#abcdef'},1000);assert.equal(saved.title,'𝕾𝖆𝖒𝖕𝖑𝖊 🏹 · Demó 👨‍👩‍👧‍👦');assert.equal(saved.remainingMs,90000);assert.equal(saved.deadline,null);assert.equal(saved.status,'idle');
 for(const bad of [{durationSeconds:0},{durationSeconds:86401},{durationSeconds:1.5},{color:'red'},{title:'a\nb'},{title:'a'.repeat(81)},{extra:true}])assert.throws(()=>saveCountdown(connection,{revision:1,title:'Prueba',durationSeconds:10,color:'#123456',...bad},1000));assert.deepEqual(readCountdown(connection,1000),saved);
 assert.throws(()=>saveCountdown(connection,{revision:0,title:'Otra',durationSeconds:10,color:'#123456'},1000),CountdownConflict);
 }finally{connection.close();}});
test('temporizador: pausa exacta, reanudación, final y reset; reintentos no desplazan deadline',()=>{const connection=db();try{
 saveCountdown(connection,{revision:0,title:'Comenzamos',durationSeconds:10,color:'#c4a7ff'},1000);
 const started=controlCountdown(connection,{revision:1,action:'start'},1000);assert.equal(started.deadline,11000);
 assert.throws(()=>controlCountdown(connection,{revision:1,action:'start'},2000),CountdownConflict);assert.equal(readCountdown(connection,2000).deadline,11000);
 assert.throws(()=>controlCountdown(connection,{revision:2,action:'start'},2000),CountdownConflict);assert.equal(readCountdown(connection,2000).revision,2);
 const paused=controlCountdown(connection,{revision:2,action:'pause'},3500);assert.equal(paused.remainingMs,7500);assert.equal(paused.deadline,null);assert.equal(readCountdown(connection,100000).remainingMs,7500);
 const resumed=controlCountdown(connection,{revision:3,action:'start'},200000);assert.equal(resumed.deadline,207500);assert.equal(readCountdown(connection,208000).status,'ended');assert.equal(readCountdown(connection,208000).remainingMs,0);
 assert.throws(()=>controlCountdown(connection,{revision:4,action:'pause'},208000),CountdownConflict);
 const restarted=controlCountdown(connection,{revision:4,action:'start'},208000);assert.equal(restarted.deadline,218000);assert.equal(restarted.remainingMs,10000);
 const reset=controlCountdown(connection,{revision:5,action:'reset'},209000);assert.equal(reset.status,'idle');assert.equal(reset.remainingMs,10000);assert.equal(reset.deadline,null);
 }finally{connection.close();}});
test('temporizador: el plazo sobrevive reapertura; pausar no modifica el tiempo con servidor apagado',()=>{const directory=mkdtempSync(join(tmpdir(),'streamnest-countdown-')),path=join(directory,'test.sqlite');let connection=new DatabaseSync(path);try{
 connection.exec('CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT NOT NULL)');saveCountdown(connection,{revision:0,title:'Regresamos',durationSeconds:60,color:'#c4a7ff'},1000);controlCountdown(connection,{revision:1,action:'start'},1000);connection.close();connection=new DatabaseSync(path);
 assert.equal(readCountdown(connection,31000).remainingMs,30000);assert.equal(readCountdown(connection,62000).status,'ended');
 const paused=controlCountdown(connection,{revision:2,action:'reset'},62000);controlCountdown(connection,{revision:paused.revision,action:'start'},63000);controlCountdown(connection,{revision:4,action:'pause'},64000);connection.close();connection=new DatabaseSync(path);assert.equal(readCountdown(connection,999999).remainingMs,59000);assert.equal(readCountdown(connection,999999).status,'paused');
 }finally{connection.close();rmSync(directory,{recursive:true,force:true});}});
test('temporizador: error de escritura revierte estado y no cambia otras configuraciones',()=>{const connection=db();try{
 connection.prepare('INSERT INTO settings VALUES(?,?)').run('unrelated','conservar');saveCountdown(connection,{revision:0,title:'Tiempo',durationSeconds:20,color:'#123456'},1000);const before=readCountdown(connection,1000);
 connection.exec("CREATE TRIGGER reject_timer BEFORE UPDATE ON settings WHEN NEW.key='countdown-v1' BEGIN SELECT RAISE(ABORT,'test'); END");assert.throws(()=>controlCountdown(connection,{revision:1,action:'start'},1000));assert.deepEqual(readCountdown(connection,1000),before);assert.equal(connection.prepare("SELECT value FROM settings WHERE key='unrelated'").get()!.value,'conservar');
 }finally{connection.close();}});
