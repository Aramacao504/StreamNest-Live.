import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createApp} from '../src/server.ts';

test('composición API: origen/token, veinte textos Unicode y rechazo sin guardados parciales',async()=>{
 const app=createApp(':memory:');try{
  const origin=await app.listen(0),{token}=await(await fetch(origin+'/api/session')).json();
  const post=(body:unknown,auth=true)=>fetch(origin+'/api/widgets/custom/save',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...(auth?{'X-StreamNest-Token':token}:{})},body:JSON.stringify(body)});
  const layers=Array.from({length:20},(_,i)=>({id:'layer-'+randomUUID(),type:'text',name:'Capa '+i,x:i,y:0,width:400,height:200,rotation:0,opacity:100,hidden:false,text:'界'.repeat(500),color:'#c4a7ff',fontSize:40,fontWeight:600,align:'left',fontFamily:'inter'}));
  const value={id:'custom-'+randomUUID(),name:'Demó 👩🏽‍🚀',source:'composition',text:'Composición',color:'#c4a7ff',fontSize:40,align:'left',layers};
  assert.ok(Buffer.byteLength(JSON.stringify(value))>8192);
  assert.equal((await post(value,false)).status,403);
  const response=await post(value);assert.equal(response.status,200);const saved=await response.json();assert.deepEqual(saved.savedWidget.layers,layers);
  assert.equal((await post({...value,layers:[...layers,layers[0]]})).status,400);
  assert.equal((await post({...value,layers:[{...layers[0],imageId:'a'.repeat(64)}]})).status,400);
  const current=await(await fetch(origin+'/api/state')).json();assert.deepEqual(current.customWidgets[0].layers,layers);assert.equal(current.customWidgets[0].name,value.name);assert.equal(current.ranking.length,0);
 }finally{await app.close();}
});
