import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {Store} from '../src/store.ts';
import {saveAction,listActions} from '../src/actions.ts';
import {saveCommand,listCommands} from '../src/commands.ts';
import {simulate} from '../src/events.ts';
test('acciones reutilizables: crear, vincular dos comandos y actualizar la respuesta sin cambiar costos',()=>{
 const s=new Store(':memory:');try{
 const action=saveAction(s.db,{name:'Saludo',kind:'response',response:'Hola {usuario}'});
 for(const trigger of ['!hola','!saludo'])saveCommand(s.db,{trigger,name:'Saludar',actionId:action.id,cost:0,cooldown:0,enabled:true});
 saveAction(s.db,{...action,response:'Bienvenido {usuario}'});
 for(const [i,text] of ['!hola','!saludo'].entries()){const event={...simulate({kind:'comment',userId:'fan',name:'Fan',text},s.session('simulator')),id:'action-'+i};assert.equal(s.ingest(event).execution!.receipt.message,'Bienvenido Fan');}
 assert.throws(()=>saveAction(s.db,{...action,kind:'spin'}),/otra acción/);
 assert.throws(()=>saveCommand(s.db,{trigger:'!otro',name:'Inválido',actionId:'missing',cost:0,cooldown:0,enabled:true}),/existente/);
 const spin=saveAction(s.db,{name:'Mi ruleta',kind:'spin',response:'Premio {premio}'});assert.throws(()=>saveCommand(s.db,{trigger:'!ruleta',name:'Mi ruleta',actionId:spin.id,action:'response',cost:0,cooldown:0,enabled:true}),/costo actual/);
 }finally{s.close();}
});
test('migración4→5 conserva mensajes, estado, costo y saldo al crear acciones para los comandos existentes',()=>{
 const dir=mkdtempSync(join(tmpdir(),'streamnest-actions-migrate-')),path=join(dir,'db');let s=new Store(path);try{
 const old=saveCommand(s.db,{name:'Anterior',trigger:'!viejo',action:'response',response:'Mensaje anterior {usuario}',cost:7,cooldown:13,enabled:false});
 s.apply(simulate({kind:'like',amount:100,userId:'u',name:'Fan'},s.session('simulator')));
 s.db.exec('DROP TABLE manual_point_adjustments;DROP INDEX community_events;DROP INDEX community_commands;DROP INDEX community_games;DROP TABLE event_rule_receipts;ALTER TABLE command_definitions DROP COLUMN actionId;DROP TABLE action_templates;PRAGMA user_version=4');s.close();s=new Store(path);
 const saved=listCommands(s.db).find(c=>c.id===old.id)!;assert.equal(saved.cost,7);assert.equal(saved.cooldown,13);assert.equal(saved.enabled,false);assert.equal(saved.response,old.response);assert.ok(saved.actionId);assert.equal(s.snapshot().ranking[0].points,100);assert.equal(listActions(s.db).length,7);assert.equal(s.db.prepare('PRAGMA user_version').get()!.user_version,7);
 }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});
