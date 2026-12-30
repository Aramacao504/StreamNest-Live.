import type {DatabaseSync} from 'node:sqlite';
import {beginAtomic} from './atomic.ts';
import {validateCompositionLayers,checkCompositionImageRefs} from './composition.ts';
import type {CompositionLayer} from './composition.ts';
export interface CustomWidget {id:string;name:string;source:'text'|'comment'|'likes'|'ranking'|'composition';text:string;color:string;fontSize:number;align:'left'|'center'|'right';width:number;height:number;background:string;goal:number;archived:boolean;layers?:CompositionLayer[];}
const key='custom-widgets-v1';
export function listCustomWidgets(db:DatabaseSync):CustomWidget[]{return JSON.parse(String(db.prepare('SELECT value FROM settings WHERE key=?').get(key)?.value||'[]')).map((widget:CustomWidget)=>Object.assign({width:800,height:300,background:'transparent',goal:15000,archived:false},widget));}
export function saveCustomWidget(db:DatabaseSync,raw:Record<string,unknown>):CustomWidget{
 if(Object.keys(raw).some(k=>!['id','name','source','text','color','fontSize','align','width','height','background','goal','archived','layers'].includes(k)))throw Error('Propiedad del widget no disponible');
 if(typeof raw.id!=='string'||!/^custom-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(raw.id))throw Error('Identificador de widget inválido');
 if(typeof raw.name!=='string'||!raw.name.trim()||raw.name.trim().length>80)throw Error('Escribe un nombre de hasta 80 caracteres');
 if(typeof raw.source!=='string'||!['text','comment','likes','ranking','composition'].includes(raw.source))throw Error('Elige una base disponible');
 if(typeof raw.text!=='string'||!raw.text.trim()||raw.text.length>500)throw Error('Escribe un texto de hasta 500 caracteres');
 if(typeof raw.color!=='string'||!/^#[a-f0-9]{6}$/i.test(raw.color))throw Error('Elige un color válido');
 if(typeof raw.fontSize!=='number'||!Number.isInteger(raw.fontSize)||raw.fontSize<16||raw.fontSize>96)throw Error('El tamaño debe ser de 16 a 96 píxeles');
 if(typeof raw.align!=='string'||!['left','center','right'].includes(raw.align))throw Error('Elige una alineación disponible');
 const tx=beginAtomic(db);try{
 const all=listCustomWidgets(db),previous=all.find(w=>w.id===raw.id);
 const width=raw.width===undefined?previous?.width??800:raw.width,height=raw.height===undefined?previous?.height??300:raw.height,goal=raw.goal===undefined?previous?.goal??15000:raw.goal,background=raw.background===undefined?previous?.background??'transparent':raw.background,archived=raw.archived===undefined?previous?.archived??false:raw.archived;
 if(typeof width!=='number'||!Number.isInteger(width)||width<100||width>1920||typeof height!=='number'||!Number.isInteger(height)||height<100||height>1080)throw Error('Dimensiones: ancho de 100 a 1920 y alto de 100 a 1080 píxeles');
 if(typeof goal!=='number'||!Number.isInteger(goal)||goal<1||goal>1000000000)throw Error('Escribe una meta entera de 1 a 1,000,000,000 likes');
 if(typeof background!=='string'||(background!=='transparent'&&!/^#[a-f0-9]{6}$/i.test(background)))throw Error('Elige un fondo transparente o un color válido');
 if(typeof archived!=='boolean')throw Error('Estado del widget inválido');
 const widget:CustomWidget={id:raw.id,name:raw.name.trim(),source:raw.source as CustomWidget['source'],text:raw.text,color:raw.color,fontSize:raw.fontSize,align:raw.align as CustomWidget['align'],width,height,goal,background,archived};
 const layerInput=raw.layers===undefined?previous?.layers:raw.layers;
 if(layerInput!==undefined||widget.source==='composition'){
  widget.layers=validateCompositionLayers(layerInput,widget.source!=='composition');
  checkCompositionImageRefs(db,widget.layers);
 }
 const index=all.findIndex(w=>w.id===widget.id);if(index<0){if(all.length>=50)throw Error('Ya tienes 50 widgets creados. Edita uno de los existentes.');all.push(widget);}else all[index]=widget;
 db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,JSON.stringify(all));tx.commit();return widget;}catch(e){tx.rollback();throw e;}
}
