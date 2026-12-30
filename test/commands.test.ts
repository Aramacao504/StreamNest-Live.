import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {Store} from '../src/store.ts';
import {saveCommand,executeCommand,listCommands} from '../src/commands.ts';
import {simulate} from '../src/events.ts';
import {createApp} from '../src/server.ts';
function comment(s:Store,text:string,id:string){return {...simulate({kind:'comment',userId:'u',name:'Fan',text},s.session('simulator')),id};}
const custom={trigger:'!hola',name:'Saludo',action:'response',response:'Hola {usuario}: {argumentos}. Saldo {puntos}',cost:10,cooldown:5,enabled:true};
test('comandos: semillas, creación/edición persistente y nombres duplicados o acciones peligrosas rechazados',()=>{
 const dir=mkdtempSync(join(tmpdir(),'streamnest-commands-')),path=join(dir,'db');let s=new Store(path);try{
 assert.equal(listCommands(s.db).length,6);const c=saveCommand(s.db,custom);assert.throws(()=>saveCommand(s.db,{...custom,trigger:'!HOLA'}),/existe/);
 assert.throws(()=>saveCommand(s.db,{...custom,trigger:'!mal comando'}));assert.throws(()=>saveCommand(s.db,{...custom,action:'javascript'}));assert.throws(()=>saveCommand(s.db,{...custom,action:'spin',cost:1}));
 saveCommand(s.db,{...c,response:'Editado',enabled:false});s.close();s=new Store(path);assert.equal(listCommands(s.db).find(x=>x.id===c.id)!.response,'Editado');assert.equal(listCommands(s.db).length,7);
 }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});
test('respuesta con costo: evento, cobro y comprobante atómicos; duplicado y reinicio no cobran otra vez',()=>{
 const dir=mkdtempSync(join(tmpdir(),'streamnest-command-replay-')),path=join(dir,'db');let s=new Store(path);try{
 saveCommand(s.db,custom);s.apply(simulate({kind:'like',amount:100,userId:'u',name:'Fan'},s.session('simulator')));const e=comment(s,'!HOLA <img onerror=x>','same');
 const first=s.ingest(e);assert.equal(first.execution!.receipt.balanceAfter,91);assert.match(first.execution!.receipt.message,/<img onerror=x>/);assert.equal(s.ingest(e).applied,false);
 s.close();s=new Store(path);assert.equal(s.ingest(e).applied,false);assert.equal(s.snapshot().ranking[0].points,91);assert.equal(s.db.prepare('SELECT sum(delta) n FROM command_movements').get()!.n,-10);
 }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});
test('cooldown persistente por usuario, falta de saldo, desactivación y mensaje desconocido',()=>{
 const s=new Store(':memory:');try{
 const c=saveCommand(s.db,{...custom,cost:0});assert.equal(s.ingest(comment(s,'!hola uno','a')).execution!.receipt.status,'success');
 assert.match(s.ingest(comment(s,'!hola dos','b')).execution!.receipt.message,/Espera/);
 const other={...comment(s,'!hola tres','c'),userId:'other'};assert.equal(s.ingest(other).execution!.receipt.status,'success');
 saveCommand(s.db,{...c,enabled:false});assert.match(s.ingest(comment(s,'!hola','d')).execution!.receipt.message,/desactivado/);
 assert.equal(s.ingest(comment(s,'!desconocido','e')).execution,null);
 assert.match(s.ingest(comment(s,'!spin','f')).execution!.receipt.message,/Necesitas/);
 }finally{s.close();}
});
test('fallo de comprobante revierte evento, puntos y partida; reintento confirma un único juego',()=>{
 const s=new Store(':memory:');try{
 s.apply(simulate({kind:'like',amount:500,userId:'u',name:'Fan'},s.session('simulator')));const e=comment(s,'!777','game');
 s.db.exec("CREATE TRIGGER fail_receipt BEFORE INSERT ON command_receipts BEGIN SELECT RAISE(ABORT,'fault'); END");assert.throws(()=>s.ingest(e));assert.equal(s.snapshot().ranking[0].points,500);assert.equal(s.snapshot().games.length,0);assert.equal(s.db.prepare('SELECT count(*) n FROM events WHERE id=?').get('game')!.n,0);
 s.db.exec('DROP TRIGGER fail_receipt');const result=s.ingest(e);assert.equal(result.execution!.game!.game,'slots777');assert.equal(s.ingest(e).applied,false);assert.equal(s.snapshot().games.length,1);
 assert.equal(s.snapshot().ranking[0].points,401+result.execution!.game!.prize);
 }finally{s.close();}
});
test('TikTok exige saldo suficiente; respuestas locales no se envían al chat externo; puntos separados',()=>{
 const s=new Store(':memory:');try{
 s.setMode('tiktok');const e={...comment(s,'!spin','real'),source:'tiktok' as const,session:'live'};assert.match(s.ingest(e).execution!.receipt.message,/Necesitas 100 puntos/);assert.equal(s.snapshot().games.length,0);
 const query={...e,id:'points',text:'!puntos'};assert.match(s.ingest(query).execution!.receipt.message,/tienes 2 puntos/);assert.equal(s.db.prepare('SELECT count(*) n FROM command_movements').get()!.n,0);
 }finally{s.close();}
});
test('no ejecuta un comando sin evento persistido ni evalúa plantillas como código',()=>{
 const s=new Store(':memory:');try{assert.throws(()=>executeCommand(s.db,comment(s,'!puntos','fake')),/guardado/);saveCommand(s.db,{...custom,cost:0,response:'${process.exit()} {usuario}'});assert.equal(s.ingest(comment(s,'!hola','literal')).execution!.receipt.message,'${process.exit()} Fan');}finally{s.close();}
});
test('API de comandos requiere acceso local y ejecuta comentario del simulador',async()=>{
 const app=createApp(':memory:'),origin=await app.listen(0);try{
 const {token}=await(await fetch(origin+'/api/session')).json();const post=(path:string,body:unknown,t=token)=>fetch(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-StreamNest-Token':t},body:JSON.stringify(body)});
 assert.equal((await post('commands/save',custom,'bad')).status,403);assert.equal((await post('commands/save',{...custom,cost:0})).status,200);
 const result=await(await post('simulate',{kind:'comment',userId:'u',name:'Fan',text:'!hola Mundo'})).json();assert.equal(result.commands.length,7);assert.equal(result.commandHistory[0].status,'success');assert.match(result.commandHistory[0].message,/Hola Fan: Mundo/);
 }finally{await app.close();}
});
