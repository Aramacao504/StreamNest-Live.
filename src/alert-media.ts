import type {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {crc32} from 'node:zlib';import {beginAtomic} from './atomic.ts';
import {compositionImageInUse} from './composition.ts';
export interface AlertMedia{id:string;name:string;kind:'image'|'sound';mime:string;bytes:number;created:number;}
const indexKey='alert-media-index-v1',prefix='alert-media:';
export const mediaId=(value:unknown):value is string=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
export function listAlertMedia(db:DatabaseSync):AlertMedia[]{const row=db.prepare('SELECT value FROM settings WHERE key=?').get(indexKey);return row?JSON.parse(String(row.value)):[];}
function inspect(bytes:Buffer,kind:unknown):string{
 if(kind==='image'){
  if(bytes.length>2*1024*1024||bytes.length<45||!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw Error('Usa un PNG de hasta 2 MB');
  let pos=8,header=false,data=false,end=false;
  while(pos+12<=bytes.length){const n=bytes.readUInt32BE(pos);if(n>bytes.length-pos-12)throw Error('PNG incompleto');const type=bytes.toString('ascii',pos+4,pos+8);if(crc32(bytes.subarray(pos+4,pos+8+n))!==bytes.readUInt32BE(pos+8+n))throw Error('PNG dañado');if(!header){if(type!=='IHDR'||n!==13)throw Error('Cabecera PNG inválida');const w=bytes.readUInt32BE(pos+8),h=bytes.readUInt32BE(pos+12);if(!w||!h||w>2048||h>2048)throw Error('El PNG debe medir como máximo 2048 × 2048');header=true;}else if(type==='IHDR')throw Error('PNG inválido');if(type==='acTL')throw Error('Usa un PNG estático');if(type==='IDAT')data=true;if(type==='IEND'){end=true;pos+=n+12;break;}pos+=n+12;}
  if(!data||!end||pos!==bytes.length)throw Error('PNG incompleto');return 'image/png';
 }
 if(kind!=='sound'||bytes.length<12||bytes.length>5*1024*1024)throw Error('Usa un WAV o MP3 de hasta 5 MB');
 if(bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WAVE'){
  if(bytes.readUInt32LE(4)+8!==bytes.length)throw Error('WAV incompleto');let pos=12,rate=0,block=0,data=0;
  while(pos+8<=bytes.length){const size=bytes.readUInt32LE(pos+4),type=bytes.toString('ascii',pos,pos+4);if(size>bytes.length-pos-8)throw Error('WAV incompleto');if(type==='fmt '){if(size<16||bytes.readUInt16LE(pos+8)!==1)throw Error('Usa WAV PCM sin compresión');const channels=bytes.readUInt16LE(pos+10),frequency=bytes.readUInt32LE(pos+12),bits=bytes.readUInt16LE(pos+22);rate=bytes.readUInt32LE(pos+16);block=bytes.readUInt16LE(pos+20);if(![1,2].includes(channels)||frequency<8000||frequency>48000||![8,16,24,32].includes(bits)||block!==channels*bits/8||rate!==frequency*block)throw Error('Formato WAV no compatible');}if(type==='data')data+=size;pos+=8+size+(size%2);}
  if(!rate||!data||data%block||data/rate>30||pos!==bytes.length)throw Error('El WAV debe durar como máximo 30 segundos');return 'audio/wav';
 }
 let start=0;if(bytes.toString('ascii',0,3)==='ID3'){if(bytes.length<10||bytes.subarray(6,10).some(n=>n>127))throw Error('MP3 inválido');start=10+bytes[6]*2097152+bytes[7]*16384+bytes[8]*128+bytes[9];}
 if(start+4>bytes.length||bytes[start]!==255||(bytes[start+1]&224)!==224||((bytes[start+1]>>1)&3)!==1||((bytes[start+1]>>3)&3)===1||[0,15].includes(bytes[start+2]>>4)||((bytes[start+2]>>2)&3)===3)throw Error('Usa un archivo WAV o MP3 válido');return 'audio/mpeg';
}
export function readAlertMedia(db:DatabaseSync,id:string){if(!mediaId(id))return null;const row=db.prepare('SELECT value FROM settings WHERE key=?').get(prefix+id);if(!row)return null;const saved=JSON.parse(String(row.value)) as AlertMedia&{data:string};return {...saved,buffer:Buffer.from(saved.data,'base64')};}
export function checkAlertMediaRefs(db:DatabaseSync,value:{imageId:string;soundId:string}){const list=listAlertMedia(db);for(const [id,kind] of [[value.imageId,'image'],[value.soundId,'sound']])if(id&&!list.some(item=>item.id===id&&item.kind===kind))throw Error('Elige un archivo de la biblioteca local');}
export function manageAlertMedia(db:DatabaseSync,raw:Record<string,unknown>):AlertMedia[]{
 if(!mediaId(raw.id)||typeof raw.operation!=='string'||!['rename','delete'].includes(raw.operation)||Object.keys(raw).some(k=>!['id','operation','name'].includes(k)))throw Error('Operación de biblioteca inválida');
 if(raw.operation==='rename'&&(typeof raw.name!=='string'||!raw.name.trim()||raw.name.trim().length>80||/[\u0000-\u001f\u007f]/.test(raw.name)))throw Error('Escribe un nombre de 1 a 80 caracteres');
 const tx=beginAtomic(db);
 try{
  const list=listAlertMedia(db),item=list.find(entry=>entry.id===raw.id);
  if(!item)throw Error('El archivo ya no está en la biblioteca. Actualiza la lista.');
  let next:AlertMedia[];
  if(raw.operation==='delete'){
   const saved=db.prepare("SELECT value FROM settings WHERE key='alerts-v1'").get();
   const active=saved?JSON.parse(String(saved.value)):{};
   if(active.imageId===item.id||active.soundId===item.id)throw Error('Este archivo está aplicado a tu alerta. Elige otro o ninguno y pulsa Guardar alertas antes de eliminarlo.');
   if(item.kind==='image'){
    const widget=compositionImageInUse(db,item.id);
    if(widget!==null)throw Error('Esta imagen está en el widget «'+widget+'». Quita la capa y guarda ese widget antes de eliminarla; los widgets archivados también conservan sus imágenes.');
   }
   db.prepare('DELETE FROM settings WHERE key=?').run(prefix+item.id);next=list.filter(entry=>entry.id!==item.id);
  }else{
   const row=db.prepare('SELECT value FROM settings WHERE key=?').get(prefix+item.id);
   if(!row)throw Error('No se pudo leer el archivo');
   const updated={...item,name:String(raw.name).trim()};
   db.prepare('UPDATE settings SET value=? WHERE key=?').run(JSON.stringify({...JSON.parse(String(row.value)),name:updated.name}),prefix+item.id);
   next=list.map(entry=>entry.id===item.id?updated:entry);
  }
  db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(indexKey,JSON.stringify(next));tx.commit();return next;
 }catch(error){tx.rollback();throw error;}
}
export function saveAlertMedia(db:DatabaseSync,raw:Record<string,unknown>):AlertMedia{
 if(Object.keys(raw).some(k=>!['name','kind','data'].includes(k))||typeof raw.name!=='string'||!raw.name.trim()||raw.name.length>80||typeof raw.data!=='string'||raw.data.length>7*1024*1024||!raw.data.length||(raw.data.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(raw.data)))throw Error('Archivo inválido');
 const bytes=Buffer.from(raw.data,'base64');if(bytes.toString('base64')!==raw.data)throw Error('Archivo inválido');const mime=inspect(bytes,raw.kind),id=createHash('sha256').update(bytes).digest('hex'),tx=beginAtomic(db);
 try{const list=listAlertMedia(db),existing=list.find(item=>item.id===id);if(existing){tx.commit();return existing;}if(list.length>=20||list.reduce((sum,item)=>sum+item.bytes,0)+bytes.length>32*1024*1024)throw Error('La biblioteca admite 20 archivos y 32 MB en total');const meta:AlertMedia={id,name:raw.name.trim(),kind:raw.kind as AlertMedia['kind'],mime,bytes:bytes.length,created:Date.now()};db.prepare('INSERT INTO settings VALUES(?,?)').run(prefix+id,JSON.stringify({...meta,data:raw.data}));db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(indexKey,JSON.stringify([...list,meta]));tx.commit();return meta;}catch(e){tx.rollback();throw e;}
}
