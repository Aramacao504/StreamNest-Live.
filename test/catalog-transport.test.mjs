import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function transport({embedded=true,search='?catalog=1',globals={}}={}){
 const listeners=new Map(),ready=[],sockets=[],window={},parent=embedded?{postMessage:(...args)=>ready.push(args)}:window;
 class Socket{constructor(url){this.url=url;sockets.push(this);}close(){this.closed=true;}}
 const context=vm.createContext({window,parent,location:{search,origin:'http://127.0.0.1:55927',host:'127.0.0.1:55927'},URLSearchParams,WebSocket:Socket,console,setTimeout,clearTimeout,Math,...globals,addEventListener:(name,fn)=>{if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(fn);},removeEventListener:(name,fn)=>listeners.get(name)?.delete(fn)});
 vm.runInContext(readFileSync(new URL('../public/client.js',import.meta.url),'utf8'),context);
 return{window,parent,ready,sockets,emit:(name,event)=>{for(const fn of listeners.get(name)||[])fn(event);}};
}
test('catalog thumbnails accept snapshots only from their own same-origin parent and create no WebSocket',()=>{
 const env=transport(),states=[],events=[],games=[],alerts=[],notifications=[];
 const stop=env.window.streamnestSubscribe(s=>states.push(s),()=>{},e=>events.push(e),g=>games.push(g),a=>alerts.push(a),n=>notifications.push(n));
 assert.equal(env.sockets.length,0);assert.equal(env.ready[0][0].type,'streamnest-catalog-ready');
 const state={config:{motion:false},ranking:[{name:'Demó 👩🏽‍🚀 · 𝕾𝖆𝖒𝖕𝖑𝖊',points:123}]};
 const message={source:env.parent,origin:'http://127.0.0.1:55927',data:{type:'streamnest-catalog-state',state}};
 env.emit('message',{...message,source:{}});env.emit('message',{...message,origin:'https://external.example'});assert.equal(states.length,0);
 for(const type of ['event','game','alert-preview','notification'])env.emit('message',{...message,data:{type,data:{}}});
 assert.equal(events.length+games.length+alerts.length+notifications.length,0);
 env.emit('message',message);assert.equal(states[0],state);assert.equal(states[0].ranking[0].name,state.ranking[0].name);
 stop();env.emit('message',message);assert.equal(states.length,1);assert.equal(env.sockets.length,0);
});
test('normal overlays and direct catalog URLs retain their real transport',()=>{
 for(const options of [{embedded:true,search:'?preview=1'},{embedded:false,search:'?catalog=1'}]){
  const env=transport(options),stop=env.window.streamnestSubscribe(()=>{});assert.equal(env.sockets.length,1);assert.equal(env.sockets[0].url,'ws://127.0.0.1:55927/ws');stop();assert.equal(env.sockets[0].closed,true);
 }
});

test('encuadre de catálogo usa comentarios reales y primer puesto sin cambiar el render ni crear sockets',()=>{
 const box=(left,top,width,height)=>({getBoundingClientRect:()=>({left,top,right:left+width,bottom:top+height,width,height}),querySelectorAll:()=>[]});
 for(const kind of ['chat','ranking']){
  const rows=[0,1,2,3].map(i=>box(44,60+i*45,362,32)),chat={querySelectorAll:()=>rows},head=box(10,10,180,24),entry=box(5,60,190,140),ranking={querySelector:s=>s==='.head'?head:s==='.entry'?entry:null};
  const document={documentElement:{clientWidth:kind==='chat'?450:200,clientHeight:650},getElementById:id=>kind==='ranking'&&id==='overlay'?ranking:null,querySelector:()=>kind==='chat'?chat:null};
  const env=transport({globals:{document,getComputedStyle:()=>({display:'block',visibility:'visible',opacity:'1'}),requestAnimationFrame:fn=>fn()}});let received=0;env.window.streamnestSubscribe(()=>received++);
  env.emit('message',{source:env.parent,origin:'http://127.0.0.1:55927',data:{type:'streamnest-catalog-state',state:{config:{motion:false}}}});
  const bounds=env.ready.find(([data])=>data.type==='streamnest-catalog-bounds')[0].bounds;
  assert.equal(received,1);assert.equal(env.sockets.length,0);assert.ok(bounds.height<250);
  if(kind==='chat'){assert.equal(bounds.top,91);assert.equal(bounds.width,390);}else{assert.equal(bounds.width,200);assert.equal(bounds.top,0);}
 }
});
