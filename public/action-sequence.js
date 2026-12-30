export function readSequence(text){
 if(typeof text!=='string'||text.length>3500)throw Error('La secuencia es demasiado larga.');
 let value;try{value=JSON.parse(text);}catch{throw Error('Revisa los pasos de la secuencia.');}
 if(!value||Array.isArray(value)||value.version!==1||Object.keys(value).some(k=>!['version','steps'].includes(k))||!Array.isArray(value.steps)||value.steps.length<1||value.steps.length>5)throw Error('Agrega entre 1 y 5 pasos.');
 let total=0;const steps=value.steps.map(step=>{
  if(!step||Array.isArray(step)||typeof step!=='object'||Object.keys(step).some(k=>!['kind','message'].includes(k))||!['response','points','help'].includes(step.kind)||typeof step.message!=='string'||step.message.length>500||(step.kind!=='help'&&!step.message.trim())||(step.kind==='help'&&step.message!==''))throw Error('Cada paso necesita un mensaje de hasta 500 caracteres o una lista de comandos.');
  total+=step.message.length;return {kind:step.kind,message:step.message};
 });if(total>1500)throw Error('Usa hasta 1,500 caracteres entre todos los pasos.');return {version:1,steps};
}
