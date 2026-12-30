import type {DatabaseSync} from 'node:sqlite';
import type {CommandReceipt} from './commands.ts';
import {beginAtomic} from './atomic.ts';
export const NOTIFICATION_LIMIT=16*1024*1024;
export class NotificationConflict extends Error{}
export function prepareNotificationHTML(html:unknown){
 if(typeof html!=='string'||Buffer.byteLength(html)>NOTIFICATION_LIMIT)throw Error('El diseño supera 16 MB o no es válido. Reduce imágenes o sonidos antes de guardar.');
 let config:any;const blocks=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
 for(const match of blocks)if(/\bid=["']streamnest-config["']/i.test(match[1])){if(config)throw Error('Configuración repetida');config=JSON.parse(match[2]);}
 if(!config?.base||!config.snapshots?.base||!Array.isArray(config.catalog)||!config.assets||!html.includes('id="notificacion"'))throw Error('Exporta el diseño desde el editor de Notificaciones.');
 if(config.catalog.length>40||config.catalog.some((key:unknown)=>typeof key!=='string'||!/^[a-z0-9_-]+$/i.test(key))||Object.keys(config.snapshots).length>8||Object.values(config.snapshots).some((snapshot:any)=>!snapshot||typeof snapshot.rootStyle!=='string'||typeof snapshot.cardStyle!=='string'||!snapshot.attrs||!snapshot.decor))throw Error('El diseño exportado está incompleto.');
 for(const value of [config.base,...Object.values(config.snapshots).map((x:any)=>x.patch||{})])for(const key of ['botHost','botPort','botPassword','botSecure'])delete value[key];
 const json=(value:unknown)=>JSON.stringify(value).replace(/</g,'\\u003c');
 let result=html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,(_,attributes:string,text:string)=>/\bid=["']streamnest-config["']/i.test(attributes)?'<script id="streamnest-config" type="application/json">'+json(config)+'</script>':/\bid=["']streamnest-font-licenses["']/i.test(attributes)?'<script id="streamnest-font-licenses" type="application/json">'+json(JSON.parse(text))+'</script>':'');
 const withoutJSON=result.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,'');
 const allowed=new Set(['html','head','meta','title','style','body','div','img','span','ul','ol','li','label','input','button','p','br','strong','b','small','section']);
 if([...withoutJSON.matchAll(/<\/?([a-z][\w:-]*)\b/gi)].some(m=>!allowed.has(m[1].toLowerCase()))||/\son[a-z]+\s*=|javascript\s*:|http-equiv\s*=/i.test(withoutJSON))throw Error('El diseño contiene elementos no admitidos. Exporta desde el editor integrado.');
 result=result.replace('</body>','<script src="/client.js"></script><script src="/notifications/runtime.js"></script><script src="/notifications/view.js"></script><script src="/notifications/local-view.js"></script><script src="/notifications/bridge.js"></script></body>');
 return {html:result,config:config.base};
}
export class NotificationDesign{
 db:DatabaseSync;current:{revision:number;html:string;config:any};
 constructor(db:DatabaseSync,seed:string){this.db=db;const row=db.prepare("SELECT value FROM settings WHERE key='notifications-current-v1'").get();this.current=row?JSON.parse(String(row.value)):{revision:0,...prepareNotificationHTML(seed)};}
 html(){return this.current.html.replace('</head>','<meta name="streamnest-local-revision" content="'+this.current.revision+'"></head>');}
 save(raw:Record<string,unknown>){if(Object.keys(raw).some(k=>!['expectedRevision','html'].includes(k))||!Number.isInteger(raw.expectedRevision))throw Error('Guardado de Notificaciones inválido');const prepared=prepareNotificationHTML(raw.html),tx=beginAtomic(this.db);try{const row=this.db.prepare("SELECT value FROM settings WHERE key='notifications-current-v1'").get(),previous=row?JSON.parse(String(row.value)):this.current;if(previous.revision!==raw.expectedRevision)throw new NotificationConflict('El diseño cambió en otro editor. Carga el diseño guardado antes de reemplazarlo.');const next={revision:previous.revision+1,...prepared};if(row)this.db.prepare('INSERT OR IGNORE INTO settings VALUES(?,?)').run('notifications-history-'+previous.revision,JSON.stringify(previous));this.db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('notifications-current-v1',JSON.stringify(next));tx.commit();this.current=next;return {revision:next.revision};}catch(error){tx.rollback();throw error;}}
}
export function commandNotification(result:CommandReceipt){if(result.status==='success'&&result.action==='points')return {evento:'MostrarPuntos',usuario:result.userName,puntos:result.balanceAfter};return {evento:'Notificacion',tipo:result.status==='rejected'?(result.message.startsWith('Espera ')?'cooldown':'error'):result.action==='help'?'ayuda':'info',titulo:result.name,usuario:result.userName,mensaje:result.action==='help'&&result.status==='success'?'':result.message,lineas:result.action==='help'&&result.status==='success'?result.message.replace(/^Comandos:\s*/,'').split(', ').slice(0,10):[]};}
