import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {Store} from '../src/store.ts';
import {createApp} from '../src/server.ts';
import {listCustomWidgets,saveCustomWidget} from '../src/custom-widgets.ts';
const sample=()=>({id:'custom-'+randomUUID(),name:'Bienvenida',source:'text',text:'Hola <img src=x>',color:'#c4a7ff',fontSize:40,align:'center'});
test('compatibilidad0.12: dimensiones predeterminadas y archivo/restauración sin perder ajustes',()=>{
 const store=new Store(':memory:');try{const legacy=sample();store.db.prepare('INSERT INTO settings VALUES(?,?)').run('custom-widgets-v1',JSON.stringify([legacy]));let widget=listCustomWidgets(store.db)[0];assert.equal(widget.width,800);assert.equal(widget.height,300);assert.equal(widget.background,'transparent');assert.equal(widget.archived,false);
 widget=saveCustomWidget(store.db,{...widget,source:'likes',goal:25000,width:960,height:240,background:'#181522'});saveCustomWidget(store.db,{...widget,archived:true});assert.equal(listCustomWidgets(store.db)[0].archived,true);assert.equal(listCustomWidgets(store.db)[0].goal,25000);
 // An older editor omitting the new fields must not silently unarchive or reset them.
 saveCustomWidget(store.db,{...legacy,text:'Editado'});widget=listCustomWidgets(store.db)[0];assert.equal(widget.archived,true);assert.equal(widget.width,960);assert.equal(widget.background,'#181522');saveCustomWidget(store.db,{...widget,archived:false});assert.equal(listCustomWidgets(store.db)[0].text,'Editado');
 for(const bad of [{width:99},{height:1081},{goal:0},{background:'url(https://x)'},{archived:'false'}])assert.throws(()=>saveCustomWidget(store.db,{...widget,...bad}));assert.equal(listCustomWidgets(store.db)[0].archived,false);
 }finally{store.close();}
});
test('nuevas plantillas y copia independiente mantienen metas y fondos separados',()=>{
 const store=new Store(':memory:');try{const original=saveCustomWidget(store.db,{...sample(),source:'likes',goal:1000,width:700,height:220,background:'#111111'}),copy=saveCustomWidget(store.db,{...original,id:sample().id,name:'Copia',goal:5000});saveCustomWidget(store.db,{...copy,archived:true});saveCustomWidget(store.db,{...sample(),source:'ranking',height:420});assert.equal(listCustomWidgets(store.db).find(w=>w.id===original.id)?.goal,1000);assert.equal(listCustomWidgets(store.db).find(w=>w.id===original.id)?.archived,false);assert.equal(listCustomWidgets(store.db).length,3);assert.equal(store.config().goal,15000);
 }finally{store.close();}
});
test('widgets: sobreviven a reinicio y el límite permite editar sin duplicar',()=>{
 const directory=mkdtempSync(join(tmpdir(),'streamnest-custom-')),path=join(directory,'db');let store=new Store(path);
 try{for(let i=0;i<50;i++)saveCustomWidget(store.db,{...sample(),name:'Widget '+i});const first=listCustomWidgets(store.db)[0];assert.throws(()=>saveCustomWidget(store.db,sample()),/50 widgets/);saveCustomWidget(store.db,{...first,text:'Conservado'});store.close();store=new Store(path);assert.equal(listCustomWidgets(store.db).length,50);assert.equal(listCustomWidgets(store.db)[0].text,'Conservado');}
 finally{store.close();rmSync(directory,{recursive:true,force:true});}
});
test('widgets independientes: upsert reintentable y validación sin afectar configuración ni saldo',()=>{
 const store=new Store(':memory:');try{const widget=sample(),config=store.config();saveCustomWidget(store.db,widget);saveCustomWidget(store.db,widget);assert.equal(listCustomWidgets(store.db).length,1);const second={...sample(),source:'comment',text:'Esperando'};saveCustomWidget(store.db,second);saveCustomWidget(store.db,{...widget,text:'Nuevo'});assert.equal(listCustomWidgets(store.db).find(w=>w.id===second.id)?.text,'Esperando');assert.deepEqual(store.config(),config);
 for(const bad of [{fontSize:0},{fontSize:40.5},{source:'javascript'},{text:''},{color:'red;display:none'},{name:' '},{id:'../x'},{html:'<script>'}])assert.throws(()=>saveCustomWidget(store.db,{...widget,...bad}));assert.equal(listCustomWidgets(store.db).find(w=>w.id===widget.id)?.text,'Nuevo');
 }finally{store.close();}
});
test('API widget: protección local, persistencia y contenido servido como texto',async()=>{
 const app=createApp(':memory:');try{const origin=await app.listen(0),widget=sample(),{token}=await(await fetch(origin+'/api/session')).json();
 assert.equal((await fetch(origin+'/api/widgets/custom/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(widget)})).status,403);
 const response=await fetch(origin+'/api/widgets/custom/save',{method:'POST',headers:{Origin:origin,'X-StreamNest-Token':token,'Content-Type':'application/json'},body:JSON.stringify(widget)});assert.equal(response.status,200);const state=await response.json();assert.equal(state.savedWidget.id,widget.id);assert.equal(state.customWidgets.length,1);assert.equal((await(await fetch(origin+'/api/state')).json()).customWidgets[0].text,widget.text);
 const overlay=await fetch(origin+'/overlay/custom?id='+widget.id);assert.equal(overlay.status,200);assert.ok((await overlay.text()).includes('/custom-widget.js'));assert.equal((await fetch(origin+'/widget-editor.js')).status,200);
 }finally{await app.close();}
});
