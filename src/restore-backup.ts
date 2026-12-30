import {DatabaseSync,backup} from 'node:sqlite';
import {createConnection} from 'node:net';
import {existsSync,mkdirSync,renameSync,linkSync,unlinkSync,statSync} from 'node:fs';
import {dirname,resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {createDatabaseBackup,validateDatabaseBackup,finalizeDatabaseBackup} from './database-backup.ts';

function listening(port:number):Promise<boolean>{return new Promise(resolvePort=>{const socket=createConnection({host:'127.0.0.1',port});let done=false;const finish=(value:boolean)=>{if(done)return;done=true;socket.destroy();resolvePort(value);};socket.setTimeout(500,()=>finish(true));socket.once('connect',()=>finish(true));socket.once('error',()=>finish(false));});}

/** Offline Windows operation. A previous database is retained, never overwritten. */
export async function restoreDatabaseBackup(input:string,dbPath:string,ports=[3210,3211]){
  if(process.platform!=='win32')throw Error('Este restaurador está preparado para Windows. No se modificó la base.');
  const source=resolve(input),target=resolve(dbPath);
  if(source.toLocaleLowerCase('en')===target.toLocaleLowerCase('en'))throw Error('Elige un archivo de respaldo diferente de la base activa.');
  if(existsSync(source)&&existsSync(target)){const from=statSync(source),to=statSync(target);if(from.dev===to.dev&&from.ino===to.ino)throw Error('Elige un archivo de respaldo diferente de la base activa.');}
  validateDatabaseBackup(source);
  if((await Promise.all(ports.map(listening))).some(Boolean))throw Error('Cierra StreamNest y sus ventanas de servidor antes de restaurar. No se modificó la base.');
  mkdirSync(dirname(target),{recursive:true});
  const temporary=join(dirname(target),'.streamnest-restore-'+randomUUID()+'.sqlite');
  let current:DatabaseSync|undefined,archived:string|undefined,safety:string|undefined;
  try{
    if(existsSync(target)){
      current=new DatabaseSync(target);current.exec('PRAGMA busy_timeout=500;PRAGMA locking_mode=EXCLUSIVE;');
      try{current.exec('BEGIN EXCLUSIVE;ROLLBACK;');}catch{throw Error('La base está abierta por otro proceso. Cierra todas las instancias antes de restaurar.');}
      safety=(await createDatabaseBackup(current,target)).path;
    }
    const saved=new DatabaseSync(source,{readOnly:true});
    try{await backup(saved,temporary,{rate:128});}finally{saved.close();}
    finalizeDatabaseBackup(temporary);
    validateDatabaseBackup(temporary);
    // Verify that this filesystem supports the atomic install before archiving
    // the original. Unsupported/removable filesystems fail without replacing it.
    const probe=temporary+'.link-test';
    try{linkSync(temporary,probe);}catch{throw Error('Esta carpeta no permite una instalación atómica segura. No se sustituyó la base. Conserva tus respaldos y usa una carpeta local de Windows.');}
    unlinkSync(probe);
    if(current){current.exec('PRAGMA wal_checkpoint(TRUNCATE);');current.close();current=undefined;}
    // Windows refuses to rename a database held open by SQLite. Never force this.
    if(existsSync(target)){
      archived=join(dirname(target),'backups','before-restore-'+randomUUID()+'.sqlite');
      renameSync(target,archived);
    }
    // A hard link installs the complete file atomically and fails if another process
    // created the destination in the meantime. It never replaces a running database.
    try{linkSync(temporary,target);}catch(error){
      if(archived&&!existsSync(target)){linkSync(archived,target);}
      throw Error('No se instaló el respaldo. Conserva los archivos anteriores en data/backups y cierra cualquier instancia nueva. '+(error instanceof Error?error.message:''));
    }
    return {restored:target,previousBackup:safety??null,previousFile:archived??null};
  }finally{current?.close();if(existsSync(temporary))unlinkSync(temporary);}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{
    if(!process.argv[2])throw Error('Arrastra un respaldo .sqlite sobre RESTAURAR-RESPALDO.cmd. Cierra primero StreamNest.');
    const target=fileURLToPath(new URL('../data/streamnest.sqlite',import.meta.url));
    const result=await restoreDatabaseBackup(process.argv[2],target);
    console.log('Respaldo restaurado. Abre INICIAR.cmd.');
    if(result.previousBackup)console.log('La base anterior se conserva en: '+result.previousBackup);
  }catch(error){console.error(error instanceof Error?error.message:'No se pudo restaurar el respaldo.');process.exitCode=1;}
}
