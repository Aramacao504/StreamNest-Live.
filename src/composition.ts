import type {DatabaseSync} from 'node:sqlite';

interface LayerBase {
 id:string;name:string;x:number;y:number;width:number;height:number;rotation:number;opacity:number;hidden:boolean;
}
export interface TextLayer extends LayerBase {
 type:'text';text:string;color:string;fontSize:number;fontWeight:400|600|700;align:'left'|'center'|'right';fontFamily:'inter'|'rajdhani'|'system';binding?:'text'|'comment'|'likes'|'ranking';
}
export interface ImageLayer extends LayerBase {type:'image';imageId:string;}
export type CompositionLayer=TextLayer|ImageLayer;
const common=['id','type','name','x','y','width','height','rotation','opacity','hidden'];
const textFields=['text','color','fontSize','fontWeight','align','fontFamily','binding'];
function integer(value:unknown,min:number,max:number,label:string):number {
 if(typeof value!=='number'||!Number.isSafeInteger(value)||value<min||value>max)throw Error(label+' fuera de rango');
 return value;
}
function label(value:unknown,max:number):string {
 if(typeof value!=='string'||!value.trim()||value.length>max||/[\u0000-\u001f\u007f]/u.test(value))throw Error('Escribe un nombre de capa de 1 a '+max+' caracteres');
 return value.trim();
}
/** Array order is back to front. Values are copied; no names or text are normalized. */
export function validateCompositionLayers(raw:unknown,allowEmpty=false):CompositionLayer[] {
 if(!Array.isArray(raw)||raw.length>(20)||(!allowEmpty&&raw.length===0))throw Error('Una composición admite de 1 a 20 capas');
 const ids=new Set<string>();
 return raw.map(value=>{
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Capa inválida');
  const v=value as Record<string,unknown>;
  if(v.type!=='text'&&v.type!=='image')throw Error('Elige una capa de texto o de imagen');
  const allowed=[...common,...(v.type==='text'?textFields:['imageId'])];
  if(Object.keys(v).some(k=>!allowed.includes(k)))throw Error('Propiedad de capa no disponible');
  if(typeof v.id!=='string'||!/^layer-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v.id)||ids.has(v.id))throw Error('Las capas necesitan identificadores únicos');
  ids.add(v.id);
  if(typeof v.hidden!=='boolean')throw Error('El estado de la capa debe ser visible u oculto');
  const base:LayerBase={id:v.id,name:label(v.name,80),x:integer(v.x,-1920,1920,'Posición horizontal'),y:integer(v.y,-1080,1080,'Posición vertical'),width:integer(v.width,20,1920,'Ancho de capa'),height:integer(v.height,20,1080,'Alto de capa'),rotation:integer(v.rotation,-180,180,'Giro'),opacity:integer(v.opacity,0,100,'Opacidad'),hidden:v.hidden};
  if(v.type==='image'){
   if(typeof v.imageId!=='string'||!/^[a-f0-9]{64}$/.test(v.imageId))throw Error('Elige una imagen PNG de la biblioteca');
   return {...base,type:'image',imageId:v.imageId};
  }
  if(typeof v.text!=='string'||!v.text.trim()||v.text.length>500)throw Error('Escribe un texto de capa de 1 a 500 caracteres');
  if(v.binding!==undefined&&(typeof v.binding!=='string'||!['text','comment','likes','ranking'].includes(v.binding)))throw Error('Elige un contenido de capa disponible');
  if(typeof v.color!=='string'||!/^#[a-f0-9]{6}$/i.test(v.color))throw Error('Elige un color válido para la capa');
  if(![400,600,700].includes(Number(v.fontWeight))||typeof v.fontWeight!=='number')throw Error('Elige un grosor de texto disponible');
  if(typeof v.align!=='string'||!['left','center','right'].includes(v.align)||typeof v.fontFamily!=='string'||!['inter','rajdhani','system'].includes(v.fontFamily))throw Error('Elige una fuente y alineación disponibles');
  return {...base,type:'text',text:v.text,color:v.color,fontSize:integer(v.fontSize,12,200,'Tamaño del texto'),fontWeight:v.fontWeight as TextLayer['fontWeight'],align:v.align as TextLayer['align'],fontFamily:v.fontFamily as TextLayer['fontFamily'],...(v.binding!==undefined?{binding:v.binding as TextLayer['binding']}:{})};
 });
}
/** Called only while the widget save transaction owns the SQLite writer lock. */
export function checkCompositionImageRefs(db:DatabaseSync,layers:readonly CompositionLayer[]):void {
 const images=layers.filter((layer):layer is ImageLayer=>layer.type==='image');
 if(!images.length)return;
 const saved=db.prepare("SELECT value FROM settings WHERE key='alert-media-index-v1'").get();
 const library:unknown=saved?JSON.parse(String(saved.value)):[];
 if(!Array.isArray(library))throw Error('No se pudo leer la biblioteca de imágenes');
 for(const layer of images){
  if(!library.some(item=>item&&item.id===layer.imageId&&item.kind==='image'&&item.mime==='image/png')||!db.prepare('SELECT 1 FROM settings WHERE key=?').get('alert-media:'+layer.imageId))throw Error('La imagen de «'+layer.name+'» ya no está disponible. Elige un PNG de la biblioteca.');
 }
}
/** Archived definitions still need their images when restored. No import cycle. */
export function compositionImageInUse(db:DatabaseSync,imageId:string):string|null {
 const saved=db.prepare("SELECT value FROM settings WHERE key='custom-widgets-v1'").get();
 const widgets:unknown=saved?JSON.parse(String(saved.value)):[];
 if(!Array.isArray(widgets))throw Error('No se pudo comprobar el uso de la imagen en tus widgets');
 for(const widget of widgets){
  if(widget&&Array.isArray(widget.layers)&&widget.layers.some((layer:unknown)=>layer&&typeof layer==='object'&&(layer as Record<string,unknown>).type==='image'&&(layer as Record<string,unknown>).imageId===imageId))return String(widget.name);
 }
 return null;
}
