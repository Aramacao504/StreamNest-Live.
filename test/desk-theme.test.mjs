import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const origin='http://127.0.0.1:55936',storageKey='streamnest-ui-theme-v1';
function boot({surface='app',stored=null,embedded=false,storageBlocked=false}={}){
 const listeners=new Map(),documentListeners=new Map(),created=[],writes=[],messages=new Map();
 const root={dataset:surface===null?{}:{streamnestInterface:surface},style:{}},window={};window.parent=embedded?{}:window;
 const frames={};
 for(const id of ['completeLikesMenu','notificationEditor','overlayPreview','live52Preview','fPreview','gamePreview']){
  const calls=[];messages.set(id,calls);frames[id]={id,contentWindow:{postMessage:(data,to)=>calls.push({data:JSON.parse(JSON.stringify(data)),origin:to})}};
 }
 const topbar={children:[],append(...nodes){this.children.push(...nodes);}};
 const add=(map,name,fn)=>{if(!map.has(name))map.set(name,[]);map.get(name).push(fn);};
 const document={documentElement:root,readyState:'loading',getElementById:id=>frames[id]||created.find(n=>n.id===id)||null,querySelector:selector=>selector==='.topbar-right'||selector==='.topbar'?topbar:null,
  createElement:tag=>{const element={tagName:tag.toUpperCase(),children:[],attributes:{},append(...nodes){this.children.push(...nodes);},setAttribute(key,value){this.attributes[key]=value;}};created.push(element);return element;},
  addEventListener:(name,fn)=>add(documentListeners,name,fn)};
 let value=stored,reads=0;
 const localStorage={getItem:key=>{reads++;if(storageBlocked)throw Error('storage blocked');assert.equal(key,storageKey);return value;},setItem:(key,next)=>{if(storageBlocked)throw Error('storage blocked');writes.push([key,next]);value=next;}};
 vm.runInNewContext(readFileSync(new URL('../public/desk-theme.js',import.meta.url),'utf8'),{document,window,localStorage,location:{origin},addEventListener:(name,fn)=>add(listeners,name,fn)});
 return {root,window,frames,messages,writes,get reads(){return reads;},select:()=>document.getElementById('deskThemeSelect'),emit:(name,event)=>{for(const fn of listeners.get(name)||[])fn(event);},emitDocument:(name,event)=>{for(const fn of documentListeners.get(name)||[])fn(event);},topbar};
}

test('tema: preferencia guardada se aplica antes del DOM; elegir modo persiste solo la clave de interfaz',()=>{
 const app=boot({stored:'light'});assert.equal(app.root.dataset.deskTheme,'light');assert.equal(app.root.style.colorScheme,'light');assert.equal(app.select(),null);assert.deepEqual(app.writes,[]);
 app.emitDocument('DOMContentLoaded',{});const select=app.select();assert.equal(select.value,'light');assert.equal(select.attributes['aria-label'],'Apariencia');select.value='dark';select.onchange();assert.equal(app.root.dataset.deskTheme,'dark');assert.deepEqual(app.writes,[[storageKey,'dark']]);
 const next=boot({stored:app.writes[0][1]});assert.equal(next.root.dataset.deskTheme,'dark');
});

test('tema: mensajes de sincronización van solo a los dos editores UI, jamás a overlays o previews',()=>{
 const app=boot({stored:'light'});app.emitDocument('DOMContentLoaded',{});const select=app.select();select.value='dark';select.onchange();
 for(const id of ['completeLikesMenu','notificationEditor']){const calls=app.messages.get(id);assert.ok(calls.length>0);assert.deepEqual(calls.at(-1),{origin,data:{type:'streamnest-ui-theme',theme:'dark'}});}
 for(const id of ['overlayPreview','live52Preview','fPreview','gamePreview'])assert.equal(app.messages.get(id).length,0,id);
 const before=app.messages.get('completeLikesMenu').length;app.emitDocument('load',{target:app.frames.overlayPreview});assert.equal(app.messages.get('completeLikesMenu').length,before);
 app.emitDocument('load',{target:app.frames.completeLikesMenu});assert.equal(app.messages.get('completeLikesMenu').length,before+1);
 app.emit('message',{source:app.frames.overlayPreview.contentWindow,origin,data:{type:'streamnest-ui-theme',theme:'light'}});assert.equal(app.root.dataset.deskTheme,'dark');
});

test('tema: editores incrustados exigen parent exacto, mismo origen y valor válido; no guardan diseño',()=>{
 for(const surface of ['likes','notifications']){
  const editor=boot({surface,embedded:true,stored:'dark'}),valid={source:editor.window.parent,origin,data:{type:'streamnest-ui-theme',theme:'light'}};
  for(const invalid of [{...valid,source:{}},{...valid,origin:'https://external.invalid'},{...valid,data:{type:'streamnest-complete-design',theme:'light'}},{...valid,data:{type:'streamnest-ui-theme',theme:'pink'}},{...valid,data:{type:'streamnest-ui-theme',theme:{value:'light'}}}]){editor.emit('message',invalid);assert.equal(editor.root.dataset.deskTheme,'dark');}
  editor.emit('message',valid);assert.equal(editor.root.dataset.deskTheme,'light');assert.equal(editor.root.style.colorScheme,'light');assert.deepEqual(editor.writes,[]);editor.emitDocument('DOMContentLoaded',{});assert.equal(editor.select(),null);for(const calls of editor.messages.values())assert.equal(calls.length,0);
 }
});

test('tema: storage bloqueado no impide cambiar el cromado y eventos ajenos no alteran la elección',()=>{
 const app=boot({stored:'garbage',storageBlocked:true});assert.equal(app.root.dataset.deskTheme,'dark');app.emitDocument('DOMContentLoaded',{});app.select().value='light';assert.doesNotThrow(()=>app.select().onchange());assert.equal(app.root.dataset.deskTheme,'light');
 app.emit('storage',{key:'overlay',newValue:'dark'});assert.equal(app.root.dataset.deskTheme,'light');app.emit('storage',{key:storageKey,newValue:'pink'});assert.equal(app.root.dataset.deskTheme,'light');app.emit('storage',{key:storageKey,newValue:'dark'});assert.equal(app.root.dataset.deskTheme,'dark');assert.equal(app.select().value,'dark');assert.deepEqual(app.writes,[]);
});

test('tema: documentos sin atributo UI salen antes de leer preferencias o tocar valores de fuente',()=>{
 for(const surface of [null,'overlay','custom']){const overlay=boot({surface,stored:'light'});assert.equal(overlay.reads,0);assert.equal(overlay.root.dataset.deskTheme,undefined);assert.deepEqual(overlay.root.style,{});assert.deepEqual(overlay.writes,[]);overlay.emitDocument('DOMContentLoaded',{});assert.equal(overlay.select(),null);for(const calls of overlay.messages.values())assert.equal(calls.length,0);}
});
