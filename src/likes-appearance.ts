import type {DatabaseSync} from 'node:sqlite';
export interface LikesAppearance{title:string;width:number;height:number;shape:'pill'|'soft'|'square';background:string;text:string;border:string;opacity:number;font:'system'|'rajdhani'|'inter'|'georgia';fontSize:number;align:'left'|'center'|'right';position:'top'|'center'|'bottom';heart:boolean;ghost:boolean;percent:boolean;celebrate:boolean;}
export const DEFAULT_LIKES_APPEARANCE:LikesAppearance={title:'Like Goal',width:420,height:40,shape:'pill',background:'#0a0812',text:'#ffffff',border:'#ff7a14',opacity:92,font:'system',fontSize:12,align:'center',position:'top',heart:true,ghost:true,percent:true,celebrate:true};
export function validateLikesAppearance(raw:Record<string,unknown>):LikesAppearance{
 if(Object.keys(raw).some(k=>!Object.hasOwn(DEFAULT_LIKES_APPEARANCE,k))||typeof raw.title!=='string'||!raw.title.trim()||raw.title.length>40)throw Error('Escribe un título de hasta 40 caracteres');
 for(const [key,min,max] of [['width',240,720],['height',32,100],['fontSize',10,20],['opacity',0,100]] as const)if(typeof raw[key]!=='number'||!Number.isInteger(raw[key])||raw[key]<min||raw[key]>max)throw Error('Valor fuera de rango: '+key);
 if(Number(raw.height)<Number(raw.fontSize)*2+8)throw Error('Aumenta el alto de la barra para que quepa el texto');
 for(const key of ['background','text','border'])if(typeof raw[key]!=='string'||!/^#[a-f0-9]{6}$/i.test(String(raw[key])))throw Error('Elige colores válidos');
 for(const [key,values] of Object.entries({shape:['pill','soft','square'],font:['system','rajdhani','inter','georgia'],align:['left','center','right'],position:['top','center','bottom']}))if(!values.includes(String(raw[key])))throw Error('Opción de apariencia no disponible');
 for(const key of ['heart','ghost','percent','celebrate'])if(typeof raw[key]!=='boolean')throw Error('Activa o desactiva las opciones de apariencia');
 return {...raw,title:raw.title.trim()} as unknown as LikesAppearance;
}
export function readLikesAppearance(db:DatabaseSync):LikesAppearance{const row=db.prepare("SELECT value FROM settings WHERE key='likes-appearance-v1'").get();return row?validateLikesAppearance(JSON.parse(String(row.value))):{...DEFAULT_LIKES_APPEARANCE};}
export function saveLikesAppearance(db:DatabaseSync,raw:Record<string,unknown>){const value=validateLikesAppearance(raw);db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('likes-appearance-v1',JSON.stringify(value));return value;}
