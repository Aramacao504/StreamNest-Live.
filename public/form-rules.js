import {readSequence} from './action-sequence.js';
// Pure UI rules. The server remains the authority for every saved definition.
export function commandErrors(value, commands=[], id='') {
 const errors={};
 if(!value.name.trim()||value.name.trim().length>80)errors.commandName='Escribe un nombre de hasta 80 caracteres para reconocerlo.';
 const trigger=value.trigger.trim().toLowerCase();
 if(!/^![a-z0-9_]{1,32}$/.test(trigger))errors.commandTrigger='Empieza con ! y usa de 1 a 32 letras sin acentos, números o guion bajo. Ejemplo: !hola.';
 else if(commands.some(c=>c.id!==id&&c.trigger===trigger))errors.commandTrigger='Ya existe '+trigger+'. Elige otro comando.';
 if(!value.actionId)errors.commandAction='Elige una acción o usa Crear acción.';
 if(!Number.isInteger(value.cost)||value.cost<0||value.cost>1000000)errors.commandCost='Escribe una cantidad entera entre 0 y 1,000,000 puntos.';
 if(!Number.isInteger(value.cooldown)||value.cooldown<0||value.cooldown>3600)errors.commandCooldown='Escribe una espera de 0 a 3,600 segundos, sin decimales.';
 return errors;
}
export function actionErrors(value) {
 const errors={};
 if(!value.name.trim()||value.name.trim().length>80)errors.actionName='Escribe un nombre de hasta 80 caracteres para reconocer esta acción.';
 if(value.kind==='sequence'){try{readSequence(value.response);}catch(error){errors.sequenceStepKind=error.message;}return errors;}
 if(value.response.length>500)errors.actionMessage='El mensaje es demasiado largo. Quita '+(value.response.length-500)+' caracteres.';
 else if(value.kind==='response'&&!value.response.trim())errors.actionMessage='Escribe el mensaje que quieres mostrar.';
 return errors;
}
