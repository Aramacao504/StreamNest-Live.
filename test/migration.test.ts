import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Store } from '../src/store.ts';
import { simulate } from '../src/events.ts';

test('actualiza base 0.1 con datos: reconstruye ranking una vez y conserva puntos/config/chat',()=>{
  const dir=mkdtempSync(join(tmpdir(),'streamnest-migration-')),path=join(dir,'test.sqlite');
  let old=new DatabaseSync(path);
  old.exec(readFileSync(new URL('./fixtures/schema-v1.sql',import.meta.url),'utf8'));
  old.exec(`INSERT INTO sessions VALUES('simulator','session-old'),('tiktok','unconnected');
    INSERT INTO settings VALUES('mode','simulator'),('overlay','{"goal":2000,"scale":1.5,"accent":"#abcdef","motion":false}');
    INSERT INTO events VALUES('simulator','session-old','l','like','u','Fan',100,'',1),('simulator','session-old','g','gift','u','Fan',10,'',2),('simulator','session-old','c','comment','u','Fan nuevo',1,'Hola anterior',3);
    INSERT INTO balances VALUES('simulator','u','Fan nuevo',201);
    INSERT INTO ledger VALUES('simulator','session-old','l',100),('simulator','session-old','g',100),('simulator','session-old','c',1);
    INSERT INTO totals VALUES('simulator','session-old',100);`);old.close();
  let s=new Store(path);
  try{
    assert.equal(s.db.prepare('PRAGMA user_version').get()!.user_version,7);
    assert.equal(s.snapshot().engagement.likes[0].score,100);assert.equal(s.snapshot().engagement.diamonds[0].score,10);
    assert.equal(s.snapshot().ranking[0].points,201);assert.equal(s.snapshot().chat[0].text,'Hola anterior');assert.equal(s.config().goal,2000);
    s.configureWidgets({chat:{maxMessages:8,hideCommands:false},ranking:{rotateSeconds:7}});s.close();s=new Store(path);
    assert.equal(s.snapshot().engagement.likes[0].score,100);assert.equal(s.widgets().chat.maxMessages,8);
    const e={...simulate({kind:'like',amount:5,userId:'u'},'session-old'),id:'l'};
    assert.equal(s.apply(e),false);assert.equal(s.snapshot().ranking[0].points,201);
    assert.equal(s.apply({...e,id:'new'}),true);assert.equal(s.snapshot().engagement.likes[0].score,105);assert.equal(s.snapshot().ranking[0].points,206);
  }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});
test('una versión futura se rechaza sin bajar versión ni crear tablas',()=>{
  const dir=mkdtempSync(join(tmpdir(),'streamnest-future-')),path=join(dir,'test.sqlite');
  const future=new DatabaseSync(path);future.exec('PRAGMA user_version=999;CREATE TABLE sentinel(value TEXT);INSERT INTO sentinel VALUES(\'intacto\')');future.close();
  try{assert.throws(()=>new Store(path),/versión más nueva/);const check=new DatabaseSync(path);try{assert.equal(check.prepare('PRAGMA user_version').get()!.user_version,999);assert.equal(check.prepare('SELECT value FROM sentinel').get()!.value,'intacto');assert.equal(check.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table'").get()!.n,1);}finally{check.close();}}
  finally{rmSync(dir,{recursive:true,force:true});}
});
test('una migración fallida conserva el esquema anterior y sus datos',()=>{
  const dir=mkdtempSync(join(tmpdir(),'streamnest-failed-migration-')),path=join(dir,'test.sqlite');
  const old=new DatabaseSync(path);old.exec(readFileSync(new URL('./fixtures/schema-v1.sql',import.meta.url),'utf8'));
  // Simula datos dañados de una base vieja: la proyección nueva debe rechazarlos atómicamente.
  old.exec("INSERT INTO events VALUES('simulator','s','bad','like','u','Fan',-1,'',1)");old.close();
  try{
    assert.throws(()=>new Store(path),/CHECK constraint/);
    const check=new DatabaseSync(path);try{
      assert.equal(check.prepare('PRAGMA user_version').get()!.user_version,1);
      assert.equal(check.prepare('SELECT amount FROM events').get()!.amount,-1);
      assert.equal(check.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name='engagement'").get()!.n,0);
    }finally{check.close();}
  }finally{rmSync(dir,{recursive:true,force:true});}
});

const removeSchema7='DROP TABLE manual_point_adjustments;DROP INDEX community_events;DROP INDEX community_commands;DROP INDEX community_games;PRAGMA user_version=6;';
function allRows(db:DatabaseSync){
 const names=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(r=>String(r.name));
 return new Map(names.map(name=>[name,db.prepare('SELECT * FROM '+name).all().map(row=>({...row}))]));
}

test('migración 6→7 conserva las 15 tablas anteriores y añade auditoría vacía una sola vez',()=>{
 const dir=mkdtempSync(join(tmpdir(),'streamnest-migration-v7-')),path=join(dir,'qa.sqlite');let s=new Store(path);
 try{
  s.apply(simulate({kind:'like',amount:42,userId:'fan',name:'Demó 👩🏽‍🚀'},s.session('simulator')));
  s.db.exec(removeSchema7);const before=allRows(s.db);assert.equal(before.size,15);
  s.close();s=new Store(path);
  assert.equal(s.db.prepare('PRAGMA user_version').get()!.user_version,7);
  for(const [name,rows]of before)assert.deepEqual(s.db.prepare('SELECT * FROM '+name).all().map(row=>({...row})),rows,name);
  assert.equal(s.db.prepare('SELECT count(*) n FROM manual_point_adjustments').get()!.n,0);
  assert.equal(allRows(s.db).size,16);s.close();s=new Store(path);
  assert.equal(s.snapshot().ranking[0].name,'Demó 👩🏽‍🚀');assert.equal(s.snapshot().ranking[0].points,42);
  assert.equal(s.db.prepare('SELECT count(*) n FROM manual_point_adjustments').get()!.n,0);
 }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});

test('migración 7 fallida no modifica versión6, tablas existentes ni historial',()=>{
 const dir=mkdtempSync(join(tmpdir(),'streamnest-migration-v7-fail-')),path=join(dir,'qa.sqlite');const s=new Store(path);
 s.apply(simulate({kind:'comment',text:'Historial intacto',userId:'fan',name:'Demó 🏹'},s.session('simulator')));
 s.db.exec(removeSchema7+"CREATE TABLE manual_point_adjustments(sentinel TEXT);INSERT INTO manual_point_adjustments VALUES('intacto');");
 const before=allRows(s.db);s.close();
 try{
  assert.throws(()=>new Store(path));const db=new DatabaseSync(path);
  try{assert.equal(db.prepare('PRAGMA user_version').get()!.user_version,6);assert.deepEqual(allRows(db),before);assert.equal(db.prepare("SELECT count(*) n FROM sqlite_master WHERE name='community_events'").get()!.n,0);}
  finally{db.close();}
 }finally{rmSync(dir,{recursive:true,force:true});}
});
