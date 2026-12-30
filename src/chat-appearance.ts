import type {DatabaseSync} from 'node:sqlite';
export const DEFAULT_CHAT={title:'CHAT.',background:'#120e1a',accent:'#cbd0f5',text:'#ffffff',opacity:85,radius:28,padding:24,font:'system',fontSize:14,gap:14,layout:'inline',uppercase:true,header:true,footer:true} as const;
export type ChatAppearance={[K in keyof typeof DEFAULT_CHAT]:typeof DEFAULT_CHAT[K] extends number?number:typeof DEFAULT_CHAT[K] extends boolean?boolean:string};
export function validateChatAppearance(raw:unknown):ChatAppearance{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Diseño del chat inválido');const v=raw as Record<string,unknown>;
 if(Object.keys(v).some(k=>!Object.hasOwn(DEFAULT_CHAT,k)))throw Error('Opción del chat no disponible');
 if(typeof v.title!=='string'||!v.title.trim()||v.title.length>40)throw Error('Escribe un título de hasta 40 caracteres');
 for(const k of ['background','accent','text'])if(typeof v[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(String(v[k])))throw Error('Elige colores válidos');
 for(const [k,min,max] of [['opacity',0,100],['radius',0,60],['padding',8,40],['fontSize',12,32],['gap',0,32]] as const)if(typeof v[k]!=='number'||!Number.isInteger(v[k])||v[k]<min||v[k]>max)throw Error('Valor del chat fuera de rango: '+k);
 if(!['system','inter','rajdhani','georgia'].includes(String(v.font))||!['inline','stacked','bubbles'].includes(String(v.layout)))throw Error('Estilo del chat no disponible');
 for(const k of ['uppercase','header','footer'])if(typeof v[k]!=='boolean')throw Error('Activa o desactiva las opciones del chat');
 return {...v,title:v.title.trim()} as ChatAppearance;
}
export function readChatAppearance(db:DatabaseSync):ChatAppearance{const row=db.prepare("SELECT value FROM settings WHERE key='chat-appearance-v1'").get();return row?validateChatAppearance(JSON.parse(String(row.value))):{...DEFAULT_CHAT};}
export function saveChatAppearance(db:DatabaseSync,raw:unknown){const value=validateChatAppearance(raw);db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('chat-appearance-v1',JSON.stringify(value));return value;}
