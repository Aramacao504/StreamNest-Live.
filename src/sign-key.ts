import {readFileSync,writeFileSync,rmSync,appendFileSync,statSync,renameSync} from 'node:fs';
import {dirname,join} from 'node:path';

// Optional free Euler Stream key. Kept in data/euler-key.txt, outside SQLite, so database backups never carry it.
export function validateSignKey(value:unknown):string{
  if(typeof value!=='string')throw Error('Clave inválida');
  const key=value.trim();
  if(key==='')return '';
  if(!/^[A-Za-z0-9_\-.=+/]{8,512}$/.test(key))throw Error('La clave no parece válida. Cópiala completa desde tu panel de Euler Stream, sin espacios.');
  return key;
}

export class SignKeyStore{
  file:string|null;
  memory='';
  constructor(dbPath:string){this.file=dbPath===':memory:'?null:join(dirname(dbPath),'euler-key.txt');}
  get():string{if(!this.file)return this.memory;try{return readFileSync(this.file,'utf8').trim();}catch{return '';}}
  has():boolean{return this.get()!=='';}
  set(value:unknown){
    const key=validateSignKey(value);
    if(!this.file){this.memory=key;return;}
    if(key)writeFileSync(this.file,key+'\n',{mode:0o600});else rmSync(this.file,{force:true});
  }
}

// Connection failures go to the INICIAR window and to data/tiktok-errores.log (max ~256 KiB, one previous copy).
export function tiktokLog(dbPath:string):(line:string)=>void{
  const file=dbPath===':memory:'?null:join(dirname(dbPath),'tiktok-errores.log');
  return line=>{
    console.error('[TikTok] '+line);
    if(!file)return;
    try{if((statSync(file,{throwIfNoEntry:false})?.size??0)>262144)renameSync(file,file+'.anterior');appendFileSync(file,line+'\n');}catch{}
  };
}
