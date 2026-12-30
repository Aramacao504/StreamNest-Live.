import {readSequence} from '../public/action-sequence.js';
import {randomUUID} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
export interface ActionTemplate{id:string;name:string;kind:string;response:string;}
export function listActions(db:DatabaseSync):ActionTemplate[]{return db.prepare('SELECT * FROM action_templates ORDER BY name,id').all() as unknown as ActionTemplate[];}
export function saveAction(db:DatabaseSync,raw:Record<string,unknown>):ActionTemplate{
 if(Object.keys(raw).some(k=>!['id','name','kind','response'].includes(k)))throw Error('Campo de acción no permitido');
 const id=raw.id===undefined?randomUUID():String(raw.id),name=typeof raw.name==='string'?raw.name.trim():'',kind=String(raw.kind),response=typeof raw.response==='string'?raw.response:'';
 if(!/^[a-zA-Z0-9._-]{1,100}$/.test(id)||!name||name.length>80)throw Error('Escribe un nombre de acción válido');
 if(!['response','points','help','spin','plinko','slots777','sequence'].includes(kind))throw Error('Elige una función disponible');
 if(kind==='sequence')readSequence(response);
 if((kind!=='sequence'&&response.length>500)||(kind==='response'&&!response.trim()))throw Error('Escribe un mensaje de hasta500 caracteres');
 const previous=db.prepare('SELECT kind FROM action_templates WHERE id=?').get(id);
 if(raw.id!==undefined&&!previous)throw Error('Esta acción ya no existe');
 if(previous&&previous.kind!==kind)throw Error('Para cambiar la función, crea otra acción. Así conservas los costos de los comandos vinculados.');
 if(!previous&&Number(db.prepare('SELECT count(*) n FROM action_templates').get()!.n)>=200)throw Error('Límite de200 acciones alcanzado');
 db.prepare('INSERT INTO action_templates VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,response=excluded.response').run(id,name,kind,response);
 return {id,name,kind,response};
}
