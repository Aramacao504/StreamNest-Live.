import type {DatabaseSync} from 'node:sqlite';
import {mediaId,checkAlertMediaRefs} from './alert-media.ts';
export interface AlertSettings{enabled:boolean;title:string;duration:number;minimum:number;accent:string;background:string;layout:string;position:string;font:string;fontSize:number;text:string;opacity:number;radius:number;icon:boolean;progress:boolean;animation:string;imageId:string;soundId:string;volume:number;imageSize:number;}
export const DEFAULT_ALERTS:AlertSettings={enabled:true,title:'GRACIAS POR TU REGALO',duration:4,minimum:1,accent:'#c4a7ff',background:'#181522',layout:'card',position:'center',font:'system',fontSize:24,text:'#f2edf9',opacity:100,radius:17,icon:true,progress:true,animation:'slide',imageId:'',soundId:'',volume:70,imageSize:64};
export function validateAlerts(raw:Record<string,unknown>):AlertSettings{
 if(Object.keys(raw).some(key=>!Object.hasOwn(DEFAULT_ALERTS,key)))throw Error('Propiedad de alerta no disponible');
 const v={...DEFAULT_ALERTS,...raw};
 for(const [key,allowed] of Object.entries({layout:['card','banner','minimal'],position:['top','center','bottom'],font:['system','inter','rajdhani','georgia'],animation:['slide','fade','none']}))if(!allowed.includes(String(v[key as keyof AlertSettings])))throw Error('Estilo de alerta no disponible');
 for(const [key,min,max] of [['fontSize',16,32],['opacity',0,100],['radius',0,40],['volume',0,100],['imageSize',32,100]] as const)if(typeof v[key]!=='number'||!Number.isInteger(v[key])||v[key]<min||v[key]>max)throw Error('Valor de alerta fuera de rango: '+key);
 for(const id of [v.imageId,v.soundId])if(id!==''&&!mediaId(id))throw Error('Elige archivos de la biblioteca local');
 for(const key of ['icon','progress'] as const)if(typeof v[key]!=='boolean')throw Error('Activa o desactiva los detalles de la alerta');
 if(typeof v.text!=='string'||!/^#[a-f0-9]{6}$/i.test(v.text))throw Error('Elige un color de texto válido');
 if(typeof raw.enabled!=='boolean'||typeof raw.title!=='string'||!raw.title.trim()||raw.title.trim().length>80)throw Error('Escribe un título de hasta 80 caracteres');
 if(typeof raw.duration!=='number'||!Number.isInteger(raw.duration)||raw.duration<2||raw.duration>15)throw Error('La duración debe ser de 2 a 15 segundos');
 if(typeof raw.minimum!=='number'||!Number.isInteger(raw.minimum)||raw.minimum<1||raw.minimum>1000000)throw Error('El mínimo debe ser de 1 a 1,000,000 diamantes');
 if(typeof raw.accent!=='string'||!/^#[a-f0-9]{6}$/i.test(raw.accent)||typeof raw.background!=='string'||!/^#[a-f0-9]{6}$/i.test(raw.background))throw Error('Elige colores válidos');
 return {...v,title:raw.title.trim()};
}
export function readAlerts(db:DatabaseSync):AlertSettings{const saved=db.prepare("SELECT value FROM settings WHERE key='alerts-v1'").get();return saved?validateAlerts(JSON.parse(String(saved.value))):{...DEFAULT_ALERTS};}
export function saveAlerts(db:DatabaseSync,raw:Record<string,unknown>){const value=validateAlerts(raw);checkAlertMediaRefs(db,value);db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('alerts-v1',JSON.stringify(value));return value;}
