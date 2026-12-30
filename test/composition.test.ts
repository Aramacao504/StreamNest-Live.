import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {Store} from '../src/store.ts';
import {saveCustomWidget,listCustomWidgets} from '../src/custom-widgets.ts';
import {validateCompositionLayers} from '../src/composition.ts';
import {saveAlertMedia,manageAlertMedia,readAlertMedia} from '../src/alert-media.ts';
import {png,wav} from './media-fixtures.ts';

const name='Demó 👩🏽‍🚀 · 𝕾𝖆𝖒𝖕𝖑𝖊 é';
const layer=()=>({id:'layer-'+randomUUID(),type:'text',name,x:15,y:25,width:350,height:150,rotation:12,opacity:80,hidden:false,text:name,color:'#c4a7ff',fontSize:42,fontWeight:600,align:'center',fontFamily:'inter'});
const widget=()=>({id:'custom-'+randomUUID(),name:'Composición de '+name,source:'composition',text:'Composición',color:'#c4a7ff',fontSize:40,align:'left',width:800,height:400,background:'transparent',goal:15000,archived:false,layers:[layer()]});

test('composición: texto Unicode intacto, orden y transformaciones sobreviven al reinicio',()=>{
 const dir=mkdtempSync(join(tmpdir(),'streamnest-composition-')),path=join(dir,'streamnest.sqlite');let s=new Store(path);
 try{
  const second={...layer(),text:'<img src=x onerror=alert(1)>',rotation:-180,opacity:0,hidden:true};
  const value=widget();value.layers.push(second);const saved=saveCustomWidget(s.db,value);
  assert.deepEqual(saved.layers,value.layers);assert.equal(saved.layers![0].name,name);assert.equal(saved.layers![0].type==='text'&&saved.layers![0].text,name);
  s.close();s=new Store(path);assert.deepEqual(listCustomWidgets(s.db)[0],saved);
  const reversed=saveCustomWidget(s.db,{...saved,layers:[...saved.layers!].reverse()});assert.equal(reversed.layers![0].id,second.id);
  assert.equal(s.db.prepare('SELECT count(*) n FROM events').get()!.n,0);assert.deepEqual(s.config(),{goal:15000,scale:1,accent:'#ff7a14',motion:true});
 }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});

test('composición: límites, IDs únicos, campos estrictos y texto no recortado',()=>{
 const valid=layer();
 assert.equal(validateCompositionLayers([{...valid,text:'界'.repeat(500)}])[0].type,'text');
 for(const change of [{id:'../x'},{type:'html'},{name:''},{x:1921},{y:-1081},{width:19},{height:1081},{rotation:181},{opacity:101},{hidden:1},{text:' '},{text:'x'.repeat(501)},{color:'url(https://x)'},{fontSize:201},{fontWeight:'600'},{fontFamily:'remote-font'},{fontFamily:['inter']},{align:'justify'},{align:['left']},{html:'<script>'},{imageId:'a'.repeat(64)}])assert.throws(()=>validateCompositionLayers([{...valid,...change}]));
 for(const value of [null,{},[],Array.from({length:21},()=>layer()),[valid,{...valid}]])assert.throws(()=>validateCompositionLayers(value));
 assert.deepEqual(validateCompositionLayers([],true),[]);
 assert.equal(valid.text,name);
});
test('composición: contenidos del directo se validan y persisten sin aceptar código o campos ajenos',()=>{
 const s=new Store(':memory:');try{for(const binding of ['text','comment','likes','ranking']){const item={...layer(),binding};assert.equal((validateCompositionLayers([item])[0] as any).binding,binding);}for(const binding of ['html','script',['comment'],null,{},23])assert.throws(()=>validateCompositionLayers([{...layer(),binding}]));const value={...widget(),layers:[{...layer(),binding:'comment'}]};assert.equal((saveCustomWidget(s.db,value).layers![0] as any).binding,'comment');}finally{s.close();}
});

test('composición: PNG existente requerido y protección de imágenes incluso en widgets archivados',()=>{
 const s=new Store(':memory:');try{
  const picture=saveAlertMedia(s.db,{kind:'image',name:'Marco de Demó.png',data:png().toString('base64')});
  const sound=saveAlertMedia(s.db,{kind:'sound',name:'Sonido.wav',data:wav().toString('base64')});
  const image={id:'layer-'+randomUUID(),type:'image',name:'Mi marco 🏹',x:0,y:0,width:200,height:200,rotation:0,opacity:100,hidden:false,imageId:picture.id};
  const value={...widget(),layers:[image,layer()]};let saved=saveCustomWidget(s.db,value);
  for(const id of ['a'.repeat(64),sound.id,'https://example.com/image.png'])assert.throws(()=>saveCustomWidget(s.db,{...value,layers:[{...image,imageId:id}]}));
  assert.deepEqual(listCustomWidgets(s.db)[0],saved);
  assert.throws(()=>manageAlertMedia(s.db,{operation:'delete',id:picture.id}),/widget/);
  saved=saveCustomWidget(s.db,{...saved,archived:true});assert.throws(()=>manageAlertMedia(s.db,{operation:'delete',id:picture.id}),/archivados/);
  manageAlertMedia(s.db,{operation:'rename',id:picture.id,name:'Nuevo nombre.png'});assert.ok(readAlertMedia(s.db,picture.id));
  saveCustomWidget(s.db,{...saved,layers:[layer()]});manageAlertMedia(s.db,{operation:'delete',id:picture.id});assert.equal(readAlertMedia(s.db,picture.id),null);
 }finally{s.close();}
});

test('composición: fallo de guardado revierte el widget y no altera saldos ni biblioteca',()=>{
 const s=new Store(':memory:');try{
  const saved=saveCustomWidget(s.db,widget()),before=listCustomWidgets(s.db);
  s.db.exec("CREATE TRIGGER fail_composition BEFORE UPDATE ON settings WHEN NEW.key='custom-widgets-v1' BEGIN SELECT RAISE(ABORT,'qa layers'); END");
  assert.throws(()=>saveCustomWidget(s.db,{...saved,layers:[{...layer(),x:200}]}),/qa layers/);
  assert.deepEqual(listCustomWidgets(s.db),before);assert.equal(s.db.prepare('SELECT count(*) n FROM balances').get()!.n,0);
  s.db.exec('DROP TRIGGER fail_composition');assert.equal(saveCustomWidget(s.db,{...saved,layers:[{...layer(),x:200}]}).layers![0].x,200);
 }finally{s.close();}
});

test('composición: editores anteriores conservan capas omitidas y modos anteriores no ganan capas ficticias',()=>{
 const s=new Store(':memory:');try{
  for(const source of ['text','comment','likes','ranking']){const value=widget();const {layers,...legacy}=value;const saved=saveCustomWidget(s.db,{...legacy,source});assert.equal('layers' in saved,false);assert.equal('layers' in listCustomWidgets(s.db).find(w=>w.id===saved.id)!,false);}
  const saved=saveCustomWidget(s.db,widget()),{layers,...older}=saved;
  assert.deepEqual(saveCustomWidget(s.db,{...older,name:'Nombre editado'}).layers,layers);
  assert.deepEqual(saveCustomWidget(s.db,{...older,source:'text'}).layers,layers);
  assert.throws(()=>saveCustomWidget(s.db,{...saved,layers:[]}));
 }finally{s.close();}
});
