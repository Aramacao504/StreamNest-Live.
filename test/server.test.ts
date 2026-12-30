import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WebSocket } from 'ws';
import { createApp } from '../src/server.ts';
import { request } from 'node:http';

test('HTTP → SQLite → WebSocket → reconexión: estado consistente y seguridad',async()=>{
  const app=createApp(':memory:'),url=await app.listen(0),wsUrl=url.replace('http:','ws:')+'/ws';
  const ws=new WebSocket(wsUrl,{origin:url});
  try{
    await new Promise<void>((resolve,reject)=>{ws.once('message',()=>resolve());ws.once('error',reject);});
    const token=(await(await fetch(url+'/api/session')).json()).token;
    const post=(path:string,body:unknown,origin=url,t=token)=>fetch(url+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-StreamNest-Token':t},body:JSON.stringify(body)});
    assert.equal((await post('simulate',{kind:'like',amount:100},'https://evil.test')).status,403);
    assert.equal((await post('simulate',{kind:'like',amount:100},url,'wrong')).status,403);
    assert.equal((await post('simulate',{kind:'like',amount:-1})).status,400);
    const message=new Promise<any>((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('WS timeout')),3000);ws.once('message',raw=>{clearTimeout(timer);resolve(JSON.parse(raw.toString()));});});
    assert.equal((await post('simulate',{kind:'like',amount:100})).status,200);
    assert.equal((await message).data.likes.total,100);
    const again=new WebSocket(wsUrl,{origin:url});try{const state=await new Promise<any>((r,j)=>{again.once('message',d=>r(JSON.parse(d.toString())));again.once('error',j);});assert.equal(state.data.likes.total,100);}finally{again.close();}
    assert.equal((await post('mode',{mode:'tiktok'})).status,200);
    assert.equal((await post('simulate',{kind:'like',amount:100})).status,409);
    assert.equal((await(await fetch(url+'/api/state')).json()).likes.total,0);
    assert.equal((await fetch(url+'/../package.json')).status,404);
    const badHost=await new Promise<number|undefined>((resolve,reject)=>{const r=request(url+'/api/state',{headers:{Host:'evil.test'}},response=>{response.resume();resolve(response.statusCode);});r.on('error',reject);r.end();});
    assert.equal(badHost,403);
    const page=await fetch(url+'/');assert.match(page.headers.get('content-security-policy')!,/script-src 'self'/);assert.match(await page.text(),/StreamNest/);
    const evil=new WebSocket(wsUrl,{origin:'https://evil.test'});await new Promise<void>((resolve,reject)=>{evil.once('error',()=>resolve());evil.once('open',()=>reject(Error('Origin accepted')));});
  }finally{ws.terminate();await app.close();}
});
