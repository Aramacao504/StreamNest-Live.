import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Store } from '../src/store.ts';
import { simulate } from '../src/events.ts';

test('chat conserva comentarios aunque haya ráfagas de likes; filtro, límite y duplicados',()=>{
  const s=new Store(':memory:');try{
    const session=s.session('simulator');let last;
    for(let n=0;n<40;n++){
      last={...simulate({kind:'comment',text:n%10===0?'!comando'+n:'Mensaje '+n},session),timestamp:n};s.apply(last);
    }
    assert.equal(s.apply(last!),false);
    for(let n=0;n<60;n++)s.apply({...simulate({kind:'like',amount:1},session),timestamp:100+n});
    const snapshot=s.snapshot();assert.equal(snapshot.chat.length,25);assert.equal(snapshot.chat.at(-1)!.text,'Mensaje 39');
    assert.ok(snapshot.recent.every(e=>e.kind==='like'));assert.ok(snapshot.chat.every(e=>!String(e.text).startsWith('!')));
    s.configureWidgets({chat:{maxMessages:3,hideCommands:true},ranking:{rotateSeconds:5}});
    assert.deepEqual(s.snapshot().chat.map(e=>e.text),['Mensaje 37','Mensaje 38','Mensaje 39']);
    s.configureWidgets({chat:{maxMessages:25,hideCommands:false},ranking:{rotateSeconds:5}});
    assert.ok(s.snapshot().chat.some(e=>e.text==='!comando30'));
    const before=s.widgets();assert.throws(()=>s.configureWidgets({chat:{maxMessages:26,hideCommands:true},ranking:{rotateSeconds:1}}));assert.deepEqual(s.widgets(),before);
    assert.throws(()=>s.configureWidgets({chat:{maxMessages:1,hideCommands:'true'},ranking:{rotateSeconds:5}}));
    s.setMode('tiktok');assert.deepEqual(s.snapshot().chat,[]);
  }finally{s.close();}
});
test('ranking de sesión separado de puntos, por ID y con desempate estable',()=>{
  const s=new Store(':memory:');try{
    const base=simulate({kind:'like',amount:50},s.session('simulator'));
    for(const id of ['d','c','b','a'])s.apply({...base,id:'like-'+id,userId:id,name:'Mismo nombre'});
    const gift={...base,id:'gift-a',kind:'gift' as const,userId:'a',amount:7};s.apply(gift);assert.equal(s.apply(gift),false);
    s.apply({...base,id:'comment-d',kind:'comment',userId:'d',amount:1,text:'hola'});
    const snapshot=s.snapshot();assert.deepEqual(snapshot.engagement.likes.map(e=>e.userId),['a','b','c']);
    assert.equal(snapshot.engagement.diamonds[0].score,7);assert.equal(snapshot.ranking[0].points,120);
    s.setSession('simulator','otra-sesion');assert.deepEqual(s.snapshot().engagement.likes,[]);assert.equal(s.snapshot().ranking.length,4);
    s.setMode('tiktok');assert.deepEqual(s.snapshot().engagement.diamonds,[]);
  }finally{s.close();}
});
test('fallo en proyección de ranking revierte ledger, saldo y cambio de sesión',()=>{
  const s=new Store(':memory:');try{
    s.db.exec("CREATE TRIGGER projection_fault BEFORE INSERT ON engagement BEGIN SELECT RAISE(ABORT,'projection failure'); END");
    const e={...simulate({kind:'like',amount:100},'new-room'),source:'tiktok' as const};
    assert.throws(()=>s.apply(e));assert.equal(s.session('tiktok'),'unconnected');
    for(const table of ['events','ledger','balances','engagement','totals'])assert.equal(s.db.prepare('SELECT count(*) AS n FROM '+table).get()!.n,0);
    s.db.exec('DROP TRIGGER projection_fault');assert.equal(s.apply(e),true);
    s.setMode('tiktok');assert.equal(s.snapshot().engagement.likes[0].score,100);
  }finally{s.close();}
});
