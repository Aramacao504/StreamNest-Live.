import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Store } from '../src/store.ts';
import { simulate } from '../src/events.ts';
import { normalizeTikTok } from '../src/tiktok.ts';

test('duplicados: solo un abono, incluso después de reiniciar SQLite',()=>{
  const dir=mkdtempSync(join(tmpdir(),'streamnest-test-')),path=join(dir,'test.sqlite');let s=new Store(path);
  try{const e=simulate({kind:'like',amount:100},s.session('simulator'));
    assert.equal(s.apply(e),true);assert.equal(s.apply(e),false);s.close();s=new Store(path);
    assert.equal(s.apply(e),false);assert.equal(s.snapshot().likes.total,100);assert.equal(s.snapshot().ranking[0].points,100);
    assert.equal(s.db.prepare('SELECT count(*) AS n FROM ledger').get()!.n,1);
  }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});
test('rollback: error en ledger revierte evento, saldo y likes',()=>{
  const s=new Store(':memory:');try{
    s.db.exec("CREATE TRIGGER fail_ledger BEFORE INSERT ON ledger BEGIN SELECT RAISE(ABORT,'fault'); END");
    const e=simulate({kind:'like',amount:100},s.session('simulator'));assert.throws(()=>s.apply(e));
    assert.equal(s.snapshot().ranking.length,0);assert.equal(s.snapshot().likes.total,0);
    assert.equal(s.db.prepare('SELECT count(*) AS n FROM events').get()!.n,0);
    s.db.exec('DROP TRIGGER fail_ledger');assert.equal(s.apply(e),true);
  }finally{s.close();}
});
test('simulación aislada, IDs por sesión y varias metas de un salto',()=>{
  const s=new Store(':memory:');try{
    const e=simulate({kind:'like',amount:45001},s.session('simulator'));s.apply(e);
    assert.equal(s.snapshot().likes.nivel,4);assert.equal(s.snapshot().likes.meta,60000);
    s.setMode('tiktok');s.setSession('tiktok','room-a');assert.equal(s.snapshot().likes.total,0);assert.equal(s.snapshot().ranking.length,0);
    s.apply({...e,source:'tiktok',session:'room-a'});s.apply({...e,source:'tiktok',session:'room-b'});
    assert.equal(s.snapshot().likes.total,45001);assert.equal(s.snapshot().ranking[0].points,90002);
  }finally{s.close();}
});
test('validación rechaza fracciones, negativos, NaN, Infinity y configuración peligrosa',()=>{
  const s=new Store(':memory:');try{
    for(const amount of [-1,0,1.5,NaN,Infinity,1000001,'100'])assert.throws(()=>simulate({kind:'gift',amount},'s'));
    assert.throws(()=>s.configure({goal:0,scale:1,accent:'#fff000',motion:true}));
    assert.throws(()=>s.configure({goal:100,scale:1,accent:'url(evil)',motion:true}));
    s.configure({goal:100,scale:2,accent:'#abcdef',motion:false});assert.equal(s.config().goal,100);
  }finally{s.close();}
});
test('regalos: ignorar rachas intermedias, deduplicar cierre por grupo',()=>{
  const p={common:{msgId:'90071992547409931234',roomId:'room'},user:{id:'123',nickname:'Fan'},giftId:'8',gift:{type:1,diamondCount:2},repeatCount:5,repeatEnd:0,groupId:'77'};
  assert.equal(normalizeTikTok('gift',p,'room'),null);
  const final=normalizeTikTok('gift',{...p,repeatEnd:1},'room')!;
  assert.equal(final.amount,10);
  const s=new Store(':memory:');try{
    assert.equal(s.apply(final),true);assert.equal(s.apply(normalizeTikTok('gift',{...p,repeatEnd:1,common:{...p.common,msgId:'other'}},'room')!),false);
    s.setMode('tiktok');assert.equal(s.snapshot().ranking[0].points,100);
  }finally{s.close();}
});
test('TikTok: IDs grandes conservados y count delta; nunca total acumulado',()=>{
  const p={common:{msgId:'90071992547409931234'},user:{id:'90071992547409931235',displayId:'Fan'},count:5,total:'99999'};
  const e=normalizeTikTok('like',p,'room')!;assert.equal(e.amount,5);assert.equal(e.userId,p.user.id);assert.equal(e.id,p.common.msgId);
  assert.equal(normalizeTikTok('like',{...p,common:{}},'room'),null);
  assert.equal(normalizeTikTok('comment',{...p,content:'hola'},'room')!.text,'hola');
});
