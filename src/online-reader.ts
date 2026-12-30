import {spawn} from 'node:child_process';import {fileURLToPath} from 'node:url';
export const CARLOS_VOICE='edge:es-HN-CarlosNeural';
export class ReaderError extends Error {status:number;constructor(message:string,status=503){super(message);this.status=status;}}
export interface VoiceRequest {voice:string;text:string;rate:number;}
export function validateVoiceRequest(value:VoiceRequest):VoiceRequest {
 if(!value||Object.keys(value).some(k=>!['voice','text','rate'].includes(k))||value.voice!==CARLOS_VOICE||typeof value.text!=='string'||!value.text.trim()||value.text.length>320||typeof value.rate!=='number'||!Number.isFinite(value.rate)||value.rate<.5||value.rate>2)throw new ReaderError('Revisa el texto y los ajustes de Carlos.',400);
 return {voice:CARLOS_VOICE,text:value.text.replace(/[\u0000-\u001f\u007f]/g,' ').trim(),rate:value.rate};
}
export function runVoiceWorker(value:VoiceRequest,signal:AbortSignal,options:{file?:string;timeoutMs?:number}={}):Promise<Buffer> {
 return new Promise((resolve,reject)=>{
  if(signal.aborted){reject(new ReaderError('Lectura cancelada.',499));return;}
  const child=spawn(process.execPath,['--max-old-space-size=48',options.file??fileURLToPath(new URL('./online-reader-worker.ts',import.meta.url))],{windowsHide:true,stdio:['pipe','pipe','pipe']});
  let size=0,error:ReaderError|undefined;const chunks:Buffer[]=[];
  const stop=(reason:ReaderError)=>{error??=reason;child.kill();};
  const abort=()=>stop(new ReaderError('Lectura cancelada.',499));signal.addEventListener('abort',abort,{once:true});
  const timer=setTimeout(()=>stop(new ReaderError('Carlos tardó demasiado. Revisa Internet y vuelve a probar.')),options.timeoutMs??12000);
  child.stdout.on('data',(chunk:Buffer)=>{size+=chunk.length;if(size>524288)stop(new ReaderError('La respuesta de voz superó el límite.'));else chunks.push(chunk);});
  child.stderr.resume();child.stdin.on('error',()=>{});
  child.on('error',()=>{error??=new ReaderError('No se pudo iniciar la voz Carlos.');});
  child.on('close',code=>{clearTimeout(timer);signal.removeEventListener('abort',abort);if(error)reject(error);else if(code!==0||size<1000)reject(new ReaderError('Carlos no devolvió audio. Revisa Internet y usa Probar voz.'));else resolve(Buffer.concat(chunks));});
  child.stdin.end(JSON.stringify(value));if(signal.aborted)abort();
 });
}
export class OnlineReader {
 private controller:AbortController|undefined;private running:Promise<Buffer>|undefined;private nextAt=0;private closed=false;
 private readonly runner:typeof runVoiceWorker;
 constructor(runner:typeof runVoiceWorker=runVoiceWorker){this.runner=runner;}
 async speak(raw:VoiceRequest,signal:AbortSignal):Promise<Buffer>{
  const value=validateVoiceRequest(raw);if(this.controller?.signal.aborted)await this.running?.catch(()=>{});if(this.closed)throw new ReaderError('El lector se está cerrando.');if(this.controller)throw new ReaderError('Ya hay una lectura de Carlos en proceso.',429);if(Date.now()<this.nextAt)throw new ReaderError('Espera un momento antes de volver a probar Carlos.',429);
  const controller=new AbortController();this.controller=controller;const abort=()=>controller.abort();signal.addEventListener('abort',abort,{once:true});if(signal.aborted)abort();
  try{this.running=this.runner(value,controller.signal);return await this.running;}catch(error){if(!controller.signal.aborted)this.nextAt=Date.now()+5000;throw error;}finally{signal.removeEventListener('abort',abort);this.controller=undefined;this.running=undefined;}
 }
 close(){this.closed=true;this.controller?.abort();}
}
