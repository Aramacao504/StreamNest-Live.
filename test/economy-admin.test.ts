import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {Store} from '../src/store.ts';
import {simulate} from '../src/events.ts';
import {saveCommand} from '../src/commands.ts';
import {playSpin} from '../src/games.ts';
import {readEconomy,saveEconomy,adjustPoints,listParticipants,listMovements} from '../src/economy.ts';

const source='simulator' as const;
const name='Demó 👩🏽‍🚀 · 𝕾𝖆𝖒𝖕𝖑𝖊 🏹';
function credit(s:Store,amount=100,userId='fan',person=name){
 const event=simulate({kind:'like',amount,userId,name:person},s.session(source));s.apply(event);return event;
}
function adjustment(delta:number,expectedBalance:number,extra:Record<string,unknown>={}){
 return {id:randomUUID(),source,userId:'fan',delta,reason:'Corrección acordada',expectedBalance,...extra};
}
const errorCode=(code:string)=>(error:unknown)=>Boolean(error&&typeof error==='object'&&'code' in error&&error.code===code);

test('economía: valores iniciales sin escritura, política solo futura y eventos duplicados no recalculados',()=>{
 const s=new Store(':memory:');try{
  const before=s.db.prepare('SELECT * FROM settings ORDER BY key').all();
  assert.deepEqual(readEconomy(s.db),{revision:0,comment:1,like:1,diamond:10});
  assert.deepEqual(s.db.prepare('SELECT * FROM settings ORDER BY key').all(),before);
  const old=credit(s,10);
  const policy=saveEconomy(s.db,{revision:0,comment:3,like:2,diamond:7});
  assert.equal(policy.revision,1);
  assert.equal(s.apply(old),false);
  s.apply(simulate({kind:'comment',userId:'fan',name,text:'Hola'},s.session(source)));
  s.apply(simulate({kind:'like',amount:5,userId:'fan',name},s.session(source)));
  s.apply(simulate({kind:'gift',amount:2,userId:'fan',name},s.session(source)));
  assert.equal(s.snapshot().ranking[0].points,37);
  assert.equal(s.db.prepare('SELECT delta FROM ledger WHERE eventId=?').get(old.id)!.delta,10);
  saveEconomy(s.db,{revision:1,comment:0,like:0,diamond:0});
  credit(s,1000);assert.equal(s.snapshot().ranking[0].points,37);
 }finally{s.close();}
});

test('economía: validación completa y revisión impiden sobrescribir configuración de otra ventana',()=>{
 const s=new Store(':memory:');try{
  const base=readEconomy(s.db);
  for(const change of [{comment:-1},{like:1.5},{diamond:10001},{comment:NaN},{like:'2'},{extra:true},{revision:-1}]){
   assert.throws(()=>saveEconomy(s.db,{...base,...change}));assert.deepEqual(readEconomy(s.db),base);
  }
  const first=saveEconomy(s.db,{...base,comment:2});
  assert.throws(()=>saveEconomy(s.db,{...base,diamond:8}),errorCode('STALE_POLICY'));
  assert.deepEqual(readEconomy(s.db),first);
 }finally{s.close();}
});

test('ajuste manual: comprobante idempotente conserva nombre Unicode y persiste después de reiniciar',()=>{
 const dir=mkdtempSync(join(tmpdir(),'streamnest-economy-admin-')),path=join(dir,'qa.sqlite');let s=new Store(path);
 try{
  credit(s);const command=adjustment(25,100),first=adjustPoints(s.db,command);
  assert.equal(first.balanceBefore,100);assert.equal(first.balanceAfter,125);assert.equal(first.replayed,false);
  assert.equal(s.snapshot().ranking[0].name,name);
  assert.equal(adjustPoints(s.db,command).replayed,true);assert.equal(s.snapshot().ranking[0].points,125);
  s.close();s=new Store(path);
  const replay=adjustPoints(s.db,command);assert.equal(replay.replayed,true);assert.equal(replay.balanceAfter,125);
  assert.equal(s.db.prepare('SELECT count(*) n FROM manual_point_adjustments').get()!.n,1);
  assert.equal(listParticipants(s.db,{source,query:'𝕾𝖆𝖒𝖕𝖑𝖊',offset:0}).participants[0].name,name);
  assert.throws(()=>adjustPoints(s.db,{...command,delta:26}),errorCode('ADJUSTMENT_CONFLICT'));
  assert.throws(()=>adjustPoints(s.db,{...command,reason:'Otro motivo'}),errorCode('ADJUSTMENT_CONFLICT'));
  assert.equal(s.snapshot().ranking[0].points,125);
 }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});

test('ajustes: saldo cambiado, fondos insuficientes, entradas inválidas y fuentes independientes',()=>{
 const s=new Store(':memory:');try{
  credit(s);const event=simulate({kind:'like',amount:20,userId:'fan',name:'Démob 🐾'},'live-qa');s.apply({...event,source:'tiktok'});
  assert.throws(()=>adjustPoints(s.db,adjustment(5,99)),errorCode('STALE_BALANCE'));
  assert.throws(()=>adjustPoints(s.db,adjustment(-101,100)),errorCode('INSUFFICIENT_POINTS'));
  for(const change of [{delta:0},{delta:1.2},{delta:1000000001},{reason:'  '},{reason:'x'.repeat(201)},{source:'other'},{expectedBalance:-1},{id:''},{extra:1}]){
   assert.throws(()=>adjustPoints(s.db,adjustment(5,100,change)));
  }
  assert.throws(()=>adjustPoints(s.db,adjustment(5,0,{userId:'missing'})));
  assert.equal(s.db.prepare('SELECT count(*) n FROM manual_point_adjustments').get()!.n,0);
  const command=adjustment(-100,100);assert.equal(adjustPoints(s.db,command).balanceAfter,0);
  assert.equal(listParticipants(s.db,{source:'tiktok',query:'Démob',offset:0}).participants[0].points,20);
  assert.equal(listMovements(s.db,{source:'tiktok',userId:'fan',offset:0}).movements.some(m=>m.kind==='adjustment'),false);
  assert.equal(adjustPoints(s.db,{...command,source:'tiktok',delta:5,expectedBalance:20}).balanceAfter,25);
  assert.equal(listParticipants(s.db,{source,query:'',offset:0}).participants[0].points,0);
  assert.equal(s.db.prepare('SELECT name FROM balances WHERE source=? AND userId=?').get(source,'fan')!.name,name);
 }finally{s.close();}
});

test('ajustes: desbordamiento de saldo no deja movimiento ni modifica el participante',()=>{
 const s=new Store(':memory:');try{
  s.db.prepare('INSERT INTO balances VALUES(?,?,?,?)').run(source,'fan',name,Number.MAX_SAFE_INTEGER);
  assert.throws(()=>adjustPoints(s.db,adjustment(1,Number.MAX_SAFE_INTEGER)));
  assert.equal(s.db.prepare('SELECT points FROM balances WHERE source=? AND userId=?').get(source,'fan')!.points,Number.MAX_SAFE_INTEGER);
  assert.equal(s.db.prepare('SELECT count(*) n FROM manual_point_adjustments').get()!.n,0);
 }finally{s.close();}
});

test('ajustes: fallo de auditoría revierte saldo y permite reintentar el mismo identificador',()=>{
 const s=new Store(':memory:');try{
  credit(s);const command=adjustment(9,100);
  s.db.exec("CREATE TRIGGER fail_adjust BEFORE INSERT ON manual_point_adjustments BEGIN SELECT RAISE(ABORT,'qa'); END");
  assert.throws(()=>adjustPoints(s.db,command));
  assert.equal(s.snapshot().ranking[0].points,100);
  assert.equal(s.db.prepare('SELECT count(*) n FROM manual_point_adjustments').get()!.n,0);
  s.db.exec('DROP TRIGGER fail_adjust');
  assert.equal(adjustPoints(s.db,command).balanceAfter,109);
 }finally{s.close();}
});

test('comunidad: paginación acotada e historial concilian créditos, comandos, juegos y ajustes',()=>{
 const s=new Store(':memory:');try{
  credit(s,1000);for(let i=0;i<26;i++)credit(s,i+1,'person-'+i,'Participante '+i);
  const first=listParticipants(s.db,{source,query:'',offset:0}),second=listParticipants(s.db,{source,query:'',offset:25});
  assert.equal(first.total,27);assert.equal(first.participants.length,25);assert.equal(second.participants.length,2);
  assert.equal(new Set([...first.participants,...second.participants].map(p=>p.userId)).size,27);
  saveCommand(s.db,{name:'Saludo con costo',trigger:'!holaqa',action:'response',response:'Hola {usuario}',cost:5,cooldown:0,enabled:true});
  s.ingest(simulate({kind:'comment',text:'!holaqa',userId:'fan',name},s.session(source)));
  playSpin(s.db,{version:1,id:'qa-economy-history',source,session:s.session(source),userId:'fan',name,game:'spin',stake:100},()=>0);
  const balance=Number(s.db.prepare('SELECT points FROM balances WHERE source=? AND userId=?').get(source,'fan')!.points);
  adjustPoints(s.db,adjustment(4,balance));
  const history=listMovements(s.db,{source,userId:'fan',offset:0});
  assert.ok(history.movements.length<=25);assert.ok(history.total>=6);
  for(const kind of ['event','command','game','adjustment'])assert.ok(history.movements.some(m=>m.kind===kind),kind);
  assert.equal(history.movements.reduce((sum,m)=>sum+Number(m.delta),0),s.snapshot().ranking[0].points);
  assert.throws(()=>listParticipants(s.db,{source,query:'',offset:-1}));
  assert.throws(()=>listMovements(s.db,{source:'invalid',userId:'fan',offset:0}));
 }finally{s.close();}
});
