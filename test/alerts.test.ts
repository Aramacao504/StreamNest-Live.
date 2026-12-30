import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WebSocket} from 'ws';
import {createApp} from '../src/server.ts';

test('alertas: solo regalos nuevos después del commit, sin reproducción a clientes tardíos',async()=>{
  const app=createApp(':memory:'),origin=await app.listen(0),url=origin.replace('http:','ws:')+'/ws';
  const ws=new WebSocket(url,{origin});let late:WebSocket|undefined;
  try{
    await new Promise<void>((r,j)=>{ws.once('message',()=>r());ws.once('error',j);});
    const {token}=await(await fetch(origin+'/api/session')).json();
    const nextGift=new Promise<any>((resolve,reject)=>{
      const timer=setTimeout(()=>{ws.off('message',onMessage);reject(Error('No llegó alerta'));},3000);
      function onMessage(raw:Buffer){const m=JSON.parse(raw.toString());if(m.type==='event'){clearTimeout(timer);ws.off('message',onMessage);resolve(m.data);}}
      ws.on('message',onMessage);
    });
    const response=await fetch(origin+'/api/simulate',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-StreamNest-Token':token},body:JSON.stringify({kind:'gift',amount:10,name:'<b>Fan</b>'})});
    assert.equal(response.status,200);assert.equal((await response.json()).ranking[0].points,100);
    late=new WebSocket(url,{origin});let replayed=0;late.on('message',raw=>{if(JSON.parse(raw.toString()).type==='event')replayed++;});
    await new Promise<void>((r,j)=>{late!.once('message',()=>r());late!.once('error',j);});
    const gift=await nextGift;assert.equal(gift.kind,'gift');assert.equal(gift.name,'<b>Fan</b>');assert.equal(gift.amount,10);
    await new Promise(r=>setTimeout(r,250));assert.equal(replayed,0);
    assert.equal(app.store.db.prepare('SELECT count(*) AS n FROM ledger').get()!.n,1);
    for(const path of ['/overlay/alerts','/alerts.js'])assert.equal((await fetch(origin+path)).status,200);
  }finally{ws.terminate();late?.terminate();await app.close();}
});
