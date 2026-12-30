import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {createApp} from '../src/server.ts';
import {simulate} from '../src/events.ts';
import {validateDatabaseBackup} from '../src/database-backup.ts';

test('respaldo API: origen y token, copia íntegra descargable sin ruta elegible por cliente',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'streamnest-backup-api-')),app=createApp(join(dir,'streamnest.sqlite'));
 try{
  const origin=await app.listen(0),{token}=await(await fetch(origin+'/api/session')).json();
  const post=(path:string,body:unknown,authorized=true)=>fetch(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...(authorized?{'X-StreamNest-Token':token}:{})},body:JSON.stringify(body)});
  app.store.ingest(simulate({kind:'like',amount:55,userId:'fan',name:'Démob 👩🏽‍🚀'},app.store.session('simulator')));
  assert.equal((await post('backups/create',{},false)).status,403);
  assert.equal((await post('backups/create',{path:'C:/other.sqlite'})).status,400);
  const response=await post('backups/create',{});assert.equal(response.status,200);const saved=await response.json();
  assert.equal(saved.path,undefined);assert.match(saved.filename,/^streamnest-.*\.sqlite$/);
  const files=readdirSync(join(dir,'backups'));assert.deepEqual(files,[saved.filename]);
  assert.equal(validateDatabaseBackup(join(dir,'backups',saved.filename)).version,7);
  const download=await post('backups/download',{id:saved.id});assert.equal(download.status,200);assert.match(download.headers.get('content-disposition')||'',/attachment/);
  const body=Buffer.from(await download.arrayBuffer()),stored=readFileSync(join(dir,'backups',saved.filename));
  assert.equal(createHash('sha256').update(body).digest('hex'),createHash('sha256').update(stored).digest('hex'));
  assert.equal((await post('backups/download',{id:saved.id},false)).status,403);
  assert.equal((await post('backups/download',{id:'../../streamnest.sqlite'})).status,404);
  assert.equal((await post('backups/create',{})).status,429);
  assert.equal(app.snapshot().ranking[0].points,55);
 }finally{await app.close();rmSync(dir,{recursive:true,force:true});}
});
