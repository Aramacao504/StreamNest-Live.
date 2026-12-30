export function widgetErrors(v){const errors={};
 if(!v.name.trim()||v.name.trim().length>80)errors.customName='Escribe un nombre de hasta 80 caracteres.';
 if(!v.text.trim()||v.text.length>500)errors.customText='Escribe un texto de 1 a 500 caracteres.';
 if(!Number.isInteger(v.fontSize)||v.fontSize<16||v.fontSize>96)errors.customFontSize='Elige un tamaño entero entre 16 y 96 píxeles.';
 if('width' in v&&(!Number.isInteger(v.width)||v.width<100||v.width>1920))errors.customWidth='El ancho debe ser de 100 a 1920 píxeles.';
 if('height' in v&&(!Number.isInteger(v.height)||v.height<100||v.height>1080))errors.customHeight='El alto debe ser de 100 a 1080 píxeles.';
 if(v.source==='likes'&&(!Number.isInteger(v.goal)||v.goal<1||v.goal>1000000000))errors.customGoal='Escribe una meta entera entre 1 y 1,000,000,000 likes.';
 if(v.source==='composition'&&(!Array.isArray(v.layers)||v.layers.length<1||v.layers.length>20))errors.customLayers='Añade entre 1 y 20 capas a la composición.';
 if(Array.isArray(v.layers)){
  const ids=new Set();
  for(const layer of v.layers){
   let invalid=!layer||!['text','image'].includes(layer.type)||typeof layer.id!=='string'||ids.has(layer.id)||typeof layer.name!=='string'||!layer.name.trim()||layer.name.length>80||typeof layer.hidden!=='boolean';
   for(const [key,min,max]of [['x',-1920,1920],['y',-1080,1080],['width',20,1920],['height',20,1080],['rotation',-180,180],['opacity',0,100]])if(!Number.isInteger(layer?.[key])||layer[key]<min||layer[key]>max)invalid=true;
   if(layer?.type==='text'&&(typeof layer.text!=='string'||!layer.text.trim()||layer.text.length>500||!/^#[a-f0-9]{6}$/i.test(layer.color)||!Number.isInteger(layer.fontSize)||layer.fontSize<12||layer.fontSize>200||![400,600,700].includes(layer.fontWeight)||!['left','center','right'].includes(layer.align)||!['inter','rajdhani','system'].includes(layer.fontFamily)))invalid=true;
   if(layer?.type==='text'&&layer.binding!==undefined&&!['text','comment','likes','ranking'].includes(layer.binding))invalid=true;
   if(layer?.type==='image'&&!/^[a-f0-9]{64}$/.test(layer.imageId))invalid=true;
   if(invalid){errors.customLayers='Revisa el nombre, contenido y medidas de cada capa antes de guardar.';break;}ids.add(layer.id);
  }
 }
 return errors;
}
export function propertyErrors(v){const errors={};
 for(const [key,min,max,label] of [['goal',1,1000000000,'Escribe una meta entera entre 1 y 1,000,000,000 likes.'],['chatLimit',1,25,'Elige entre 1 y 25 mensajes.'],['rotateSeconds',5,120,'Elige una espera de 5 a 120 segundos.']])if(key in v&&(!Number.isInteger(v[key])||v[key]<min||v[key]>max))errors[key]=label;
 if('scale' in v&&(!Number.isFinite(v.scale)||v.scale<0.5||v.scale>4))errors.scale='Elige una escala entre 0.5 y 4.';
 return errors;
}
