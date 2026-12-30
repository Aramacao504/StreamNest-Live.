import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readCountdown, saveCountdown, controlCountdown, addGiftTime } from '../src/countdown.ts';
import { readGameAppearance, saveGameAppearance, GameAppearanceConflict } from '../src/game-appearance.ts';
import { createApp } from '../src/server.ts';

function db(){const connection=new DatabaseSync(':memory:');connection.exec('CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT NOT NULL)');return connection;}
const gift=(amount:number,name='Fan 🎁')=>({kind:'gift',amount,name});

test('temporizador: los regalos suman tiempo solo si está contando o en pausa', () => {
  const connection=db();
  try{
    // Older saved timers (without the 0.64 fields) read with safe defaults: no gift time, transparent, original font.
    const legacy=readCountdown(connection,0);assert.equal(legacy.perDiamond,0);assert.equal(legacy.backgroundOpacity,0);assert.equal(legacy.font,'original');
    saveCountdown(connection,{revision:0,title:'Subathon',durationSeconds:60,color:'#c4a7ff',perDiamond:10},1000);
    assert.equal(addGiftTime(connection,gift(5),2000),null,'detenido: no suma');
    controlCountdown(connection,{revision:1,action:'start'},10000);
    const added=addGiftTime(connection,gift(5),20000)!;
    assert.equal(added.deadline,10000+60000+50000);assert.equal(added.lastAdd?.seconds,50);assert.equal(added.lastAdd?.name,'Fan 🎁');
    assert.equal(added.revision,2,'un regalo no invalida borradores ni controles pendientes');
    controlCountdown(connection,{revision:2,action:'pause'},30000);
    const paused=addGiftTime(connection,gift(1),31000)!;assert.equal(paused.remainingMs,(120000-30000)+10000);assert.equal(paused.status,'paused');
    assert.equal(addGiftTime(connection,{kind:'like',amount:100,name:'x'},32000),null);
    assert.equal(addGiftTime(connection,gift(0),32000),null);
  }finally{connection.close();}
});

test('temporizador: tope de 7 días y diseño sin reiniciar la cuenta', () => {
  const connection=db();
  try{
    saveCountdown(connection,{revision:0,title:'Tope',durationSeconds:60,color:'#c4a7ff',perDiamond:3600},0);
    controlCountdown(connection,{revision:1,action:'start'},0);
    const capped=addGiftTime(connection,gift(1000000),0)!;assert.equal(capped.deadline,7*86400000);
    assert.equal(addGiftTime(connection,gift(1),0),null,'ya en el tope');
    const styled=saveCountdown(connection,{revision:2,title:'Tope',durationSeconds:60,color:'#ffffff',perDiamond:5,titleColor:'#ffe27a',background:'#000000',backgroundOpacity:60,font:'impact'},1000);
    assert.equal(styled.status,'running');assert.equal(styled.deadline,7*86400000);assert.equal(styled.font,'impact');assert.equal(styled.backgroundOpacity,60);
    const restarted=saveCountdown(connection,{revision:3,title:'Tope',durationSeconds:90,color:'#ffffff'},2000);
    assert.equal(restarted.status,'idle');assert.equal(restarted.remainingMs,90000);assert.equal(restarted.font,'impact','los campos omitidos conservan lo guardado');
    for(const bad of [{perDiamond:-1},{perDiamond:3601},{backgroundOpacity:101},{font:'comic'},{titleColor:'rojo'},{background:'#12345'}])
      assert.throws(()=>saveCountdown(connection,{revision:4,title:'x',durationSeconds:90,color:'#ffffff',...bad},3000));
  }finally{connection.close();}
});

test('apariencia de juegos: valores originales, validación y conflictos', () => {
  const connection=db();
  try{
    const original=readGameAppearance(connection);
    assert.deepEqual(original,{revision:0,spin:{title:'★ RULETA ★',hue:0,sound:false,volume:60},plinko:{title:'PLINKO DROP',hue:0},slots777:{hue:0}});
    const body={revision:0,spin:{title:'★ RUEDA 🏹 ★',hue:200,sound:true,volume:40},plinko:{title:'STREAMNEST DROP',hue:120},slots777:{hue:300}};
    const saved=saveGameAppearance(connection,body);assert.equal(saved.revision,1);assert.equal(readGameAppearance(connection).spin.title,'★ RUEDA 🏹 ★');
    assert.throws(()=>saveGameAppearance(connection,body),GameAppearanceConflict);
    for(const bad of [{spin:{...body.spin,hue:360}},{spin:{...body.spin,title:'a'.repeat(31)}},{spin:{...body.spin,title:'a\nb'}},{spin:{...body.spin,sound:'si'}},{plinko:{title:'x'}},{slots777:{hue:1,title:'x'}},{extra:1}])
      assert.throws(()=>saveGameAppearance(connection,{...body,revision:1,...bad}));
    assert.equal(readGameAppearance(connection).revision,1,'un error no guarda nada');
  }finally{connection.close();}
});

test('servidor: recuerda el usuario, publica la apariencia y un regalo simulado suma tiempo', async () => {
  const app=createApp(':memory:',{adapterFactory:()=>({status:'Prueba local',busy:false,dropped:0,connect:async()=>{},disconnect:async()=>{}})});
  const url=await app.listen(0);
  try{
    const token=(await(await fetch(url+'/api/session')).json()).token;
    const post=(path:string,body:unknown)=>fetch(url+'/api/'+path,{method:'POST',headers:{Origin:url,'Content-Type':'application/json','X-StreamNest-Token':token},body:JSON.stringify(body)});
    const state=await(await fetch(url+'/api/state')).json();
    assert.equal(state.gameAppearance.spin.title,'★ RULETA ★');assert.equal(state.connection.username,'');
    let countdown=state.countdown;
    countdown=(await(await post('countdown/save',{revision:countdown.revision,title:'Sub',durationSeconds:60,color:'#c4a7ff',perDiamond:10})).json()).countdown;
    countdown=(await(await post('countdown/control',{revision:countdown.revision,action:'start'})).json()).countdown;
    const before=countdown.deadline;
    assert.equal((await post('simulate',{kind:'gift',amount:3})).status,200);
    const after=(await(await fetch(url+'/api/state')).json()).countdown;
    assert.equal(after.deadline-before,30000);assert.equal(after.lastAdd.seconds,30);
    assert.equal((await post('games/appearance/save',{revision:0,spin:{title:'Hola',hue:10,sound:false,volume:60},plinko:{title:'P',hue:0},slots777:{hue:0}})).status,200);
    assert.equal((await post('games/appearance/save',{revision:0,spin:{title:'Otra',hue:10,sound:false,volume:60},plinko:{title:'P',hue:0},slots777:{hue:0}})).status,409);
    assert.equal((await post('mode',{mode:'tiktok'})).status,200);
    assert.equal((await post('tiktok/connect',{username:'@demo_streamer'})).status,200);
    assert.equal((await(await fetch(url+'/api/state')).json()).connection.username,'demo_streamer');
    await post('tiktok/connect',{username:'no válido!'});
    assert.equal((await(await fetch(url+'/api/state')).json()).connection.username,'demo_streamer','un usuario inválido no reemplaza el guardado');
  }finally{await app.close();}
});
