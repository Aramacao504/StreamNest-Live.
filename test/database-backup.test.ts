import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:net';
import {mkdtempSync,rmSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Store} from '../src/store.ts';
import {simulate} from '../src/events.ts';
import {createDatabaseBackup,validateDatabaseBackup,backupBeforeUpgrade} from '../src/database-backup.ts';
import {restoreDatabaseBackup} from '../src/restore-backup.ts';

function fixture(){const dir=mkdtempSync(join(tmpdir(),'streamnest-backup-')),path=join(dir,'streamnest.sqlite');return {dir,path,store:new Store(path)};}
test('respaldo consistente captura WAL, configuración y nombres Unicode sin modificar el origen',async()=>{
 const {dir,path,store}=fixture();let second:DatabaseSync|undefined;
 try{
  const name='Demó 👩🏽‍🚀 · 𝕾𝖆𝖒𝖕𝖑𝖊';store.ingest(simulate({kind:'like',amount:123,userId:'unicode',name},store.session('simulator')));
  store.db.prepare('INSERT INTO settings VALUES(?,?)').run('backup-test','configuración intacta');
  second=new DatabaseSync(path);assert.equal(second.prepare('SELECT points FROM balances').get()!.points,123);
  assert.equal(store.db.prepare('PRAGMA journal_mode').get()!.journal_mode,'wal');
  const saved=await createDatabaseBackup(store.db,path);assert.ok(saved.bytes>0);assert.match(saved.filename,/^streamnest-.+\.sqlite$/);assert.equal(validateDatabaseBackup(saved.path).version,7);
  const copy=new DatabaseSync(saved.path,{readOnly:true});
  try{assert.equal(copy.prepare('SELECT name FROM balances').get()!.name,name);assert.equal(copy.prepare('SELECT points FROM balances').get()!.points,123);assert.equal(copy.prepare("SELECT value FROM settings WHERE key='backup-test'").get()!.value,'configuración intacta');assert.equal(copy.prepare('SELECT count(*) n FROM events').get()!.n,1);assert.equal(copy.prepare('PRAGMA journal_mode').get()!.journal_mode,'delete');}finally{copy.close();}
  assert.equal(store.snapshot().ranking[0].points,123);assert.equal(store.db.prepare('PRAGMA journal_mode').get()!.journal_mode,'wal');assert.deepEqual(readdirSync(join(dir,'backups')),[saved.filename]);
 }finally{second?.close();store.close();rmSync(dir,{recursive:true,force:true});}
});
test('respaldo antes de esquema7 conserva versión6 y no modifica sus filas',async()=>{
 const {dir,path,store}=fixture();store.db.exec('DROP TABLE manual_point_adjustments;DROP INDEX community_events;DROP INDEX community_commands;DROP INDEX community_games;PRAGMA user_version=6;');store.close();
 try{const saved=await backupBeforeUpgrade(path);assert.ok(saved);assert.equal(validateDatabaseBackup(saved.path).version,6);const original=new DatabaseSync(path,{readOnly:true});try{assert.equal(original.prepare('PRAGMA user_version').get()!.user_version,6);}finally{original.close();}}finally{rmSync(dir,{recursive:true,force:true});}
});
test('rechaza bases ajenas, versión posterior y contenido que no es SQLite',async()=>{
 const {dir,path,store}=fixture();store.close();
 try{
  const foreign=join(dir,'foreign.sqlite'),db=new DatabaseSync(foreign);db.exec('CREATE TABLE unrelated(v);PRAGMA user_version=7;');db.close();assert.throws(()=>validateDatabaseBackup(foreign),/estructura/);
  const newer=new DatabaseSync(path);newer.exec('PRAGMA user_version=999;');newer.close();assert.throws(()=>validateDatabaseBackup(path),/versión/);
  const text=join(dir,'not-sqlite.sqlite');writeFileSync(text,'No soy una base SQLite');assert.throws(()=>validateDatabaseBackup(text),/SQLite/);
  const memory=new Store(':memory:');try{await assert.rejects(createDatabaseBackup(memory.db,':memory:'),/base guardada/);}finally{memory.close();}
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('Windows: restaura offline y conserva la base anterior completa',{skip:process.platform!=='win32'},async()=>{
 const {dir,path,store}=fixture();let closed=false;
 try{
  store.ingest(simulate({kind:'like',amount:100,userId:'fan',name:'Démob 🏹'},store.session('simulator')));const saved=await createDatabaseBackup(store.db,path);
  store.ingest(simulate({kind:'like',amount:50,userId:'fan',name:'Démob 🏹'},store.session('simulator')));store.close();closed=true;
  const result=await restoreDatabaseBackup(saved.path,path,[]);assert.ok(result.previousBackup);assert.ok(result.previousFile);
  const restored=new Store(path);try{assert.equal(restored.snapshot().ranking[0].points,100);assert.equal(restored.snapshot().ranking[0].name,'Démob 🏹');}finally{restored.close();}
  const previous=new Store(result.previousBackup!);try{assert.equal(previous.snapshot().ranking[0].points,150);}finally{previous.close();}
 }finally{if(!closed)store.close();rmSync(dir,{recursive:true,force:true});}
});
test('Windows: servidor activo o conexión SQLite abierta impiden restaurar',{skip:process.platform!=='win32'},async()=>{
 const {dir,path,store}=fixture(),server=createServer();
 try{
  const saved=await createDatabaseBackup(store.db,path);await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));const address=server.address();assert.ok(address&&typeof address!=='string');
  await assert.rejects(restoreDatabaseBackup(saved.path,path,[address.port]),/Cierra STREAMNEST/);
  await new Promise<void>(resolve=>server.close(()=>resolve()));
  await assert.rejects(restoreDatabaseBackup(saved.path,path,[]),/base está abierta/);assert.equal(store.db.prepare('SELECT count(*) n FROM settings').get()!.n,3);
 }finally{if(server.listening)await new Promise<void>(resolve=>server.close(()=>resolve()));store.close();rmSync(dir,{recursive:true,force:true});}
});
test('Windows: respaldo inválido deja el destino idéntico',{skip:process.platform!=='win32'},async()=>{
 const {dir,path,store}=fixture();store.close();
 try{const before=readFileSync(path),bad=join(dir,'bad.sqlite');writeFileSync(bad,'archivo inválido');await assert.rejects(restoreDatabaseBackup(bad,path,[]));assert.deepEqual(readFileSync(path),before);}finally{rmSync(dir,{recursive:true,force:true});}
});
