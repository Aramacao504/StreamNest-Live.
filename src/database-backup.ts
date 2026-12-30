import {DatabaseSync,backup} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {mkdirSync,existsSync,renameSync,statSync,openSync,readSync,closeSync,unlinkSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';

export interface DatabaseBackup{id:string;filename:string;path:string;createdAt:number;bytes:number;}
const baseTables=['settings','sessions','events','balances','ledger','totals'];
const versionTables=[...baseTables,'engagement','game_commands','game_movements','command_definitions','command_receipts','command_movements','command_cooldowns','action_templates','event_rule_receipts','manual_point_adjustments'];
const requiredColumns:Record<string,string[]>={
 spotify_requests:['id','source','userId','name','trackId','status','cost','createdAt','detail','track'],
 settings:['key','value'],sessions:['source','id'],events:['source','session','id','kind','userId','name','amount','text','timestamp'],balances:['source','userId','name','points'],ledger:['source','session','eventId','delta'],totals:['source','session','likes'],
 engagement:['source','session','userId','name','likes','diamonds'],game_commands:['source','commandId','session','userId','game','stake','policy','result','createdAt'],game_movements:['source','commandId','kind','delta'],
 command_definitions:['id','trigger','name','action','response','cost','cooldown','enabled','actionId'],command_receipts:['source','session','eventId','result','createdAt'],command_movements:['source','session','eventId','userId','delta'],command_cooldowns:['source','userId','commandId','lastAt'],action_templates:['id','name','kind','response'],event_rule_receipts:['source','session','eventId','ruleId','status','result','createdAt'],manual_point_adjustments:['source','id','userId','delta','reason','balanceBefore','balanceAfter','createdAt']
};

/** Reads only. No migration or SQL taken from the uploaded file is executed. */
export function validateDatabaseBackup(path:string,maxVersion=7):{version:number;tables:number}{
  const fd=openSync(path,'r');
  try{const header=Buffer.alloc(16);if(readSync(fd,header,0,16,0)!==16||!header.equals(Buffer.from('SQLite format 3\0')))throw Error('El archivo no es un respaldo SQLite válido de StreamNest.');}finally{closeSync(fd);}
  const db=new DatabaseSync(path,{readOnly:true,enableForeignKeyConstraints:true});
  try{
    db.exec('PRAGMA trusted_schema=OFF;PRAGMA query_only=ON;PRAGMA busy_timeout=1000;');
    const version=Number(db.prepare('PRAGMA user_version').get()!.user_version);
    if(!Number.isInteger(version)||version<1||version>maxVersion)throw Error('El respaldo pertenece a una versión no compatible de StreamNest.');
    const objects=db.prepare("SELECT type,name,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'").all();
    if(objects.some(row=>row.type==='trigger'||row.type==='view'||(row.type==='table'&&/\bVIRTUAL\b/i.test(String(row.sql)))))throw Error('El respaldo contiene estructuras no admitidas.');
    const tables=objects.filter(row=>row.type==='table').map(row=>String(row.name));
    const expected=version<2?6:version<3?7:version<4?9:version<5?13:version<6?14:version<7?15:16;
    // Spotify is an additive optional feature table on core schema 7. Older
    // backups remain valid; unknown tables are still rejected, not trusted.
    const spotifyExtension=version===7&&tables.includes('spotify_requests');
    if(tables.length!==expected+(spotifyExtension?1:0)||versionTables.slice(0,expected).some(name=>!tables.includes(name)))throw Error('Este archivo no tiene la estructura de StreamNest.');
    for(const name of tables){
      const columns=name==='command_definitions'&&version<5?requiredColumns[name].slice(0,-1):requiredColumns[name];
      const found=db.prepare('PRAGMA table_info("'+name+'")').all().map(row=>String(row.name));
      if(found.length!==columns.length||columns.some((column,index)=>found[index]!==column))throw Error('La estructura del respaldo no es compatible.');
    }
    const integrity=db.prepare('PRAGMA quick_check').all();
    if(integrity.length!==1||Object.values(integrity[0])[0]!=='ok'||db.prepare('PRAGMA foreign_key_check').all().length)throw Error('El respaldo está dañado o tiene referencias incompletas.');
    return {version,tables:tables.length};
  }finally{db.close();}
}

/** Only for a newly generated destination, never the active source database.
 * SQLite backup preserves WAL journal mode in the copied header. Convert that
 * closed destination to a standalone file before validation and publication. */
export function finalizeDatabaseBackup(path:string):void{
  const db=new DatabaseSync(path);
  try{
    db.exec('PRAGMA trusted_schema=OFF;PRAGMA busy_timeout=1000;PRAGMA wal_checkpoint(TRUNCATE);');
    const result=db.prepare('PRAGMA journal_mode=DELETE').get();
    if(!result||Object.values(result)[0]!=='delete')throw Error('No se pudo cerrar el respaldo como archivo independiente.');
  }finally{db.close();}
}

/** SQLite's online backup captures committed WAL content without copying a live file. */
export async function createDatabaseBackup(db:DatabaseSync,dbPath:string):Promise<DatabaseBackup>{
  if(!dbPath||dbPath===':memory:')throw Error('El respaldo completo requiere una base guardada en tu PC.');
  const directory=join(dirname(resolve(dbPath)),'backups');mkdirSync(directory,{recursive:true});
  const id=randomUUID(),createdAt=Date.now(),filename='streamnest-'+new Date(createdAt).toISOString().replaceAll(':','-')+'-'+id+'.sqlite',path=join(directory,filename),temporary=path+'.partial';
  try{
    await backup(db,temporary,{rate:128});
    finalizeDatabaseBackup(temporary);
    validateDatabaseBackup(temporary);
    renameSync(temporary,path);
    return {id,filename,path,createdAt,bytes:statSync(path).size};
  }catch(error){if(existsSync(temporary))unlinkSync(temporary);throw error;}
}

/** Must run before Store opens an older database. Failing the backup aborts upgrade. */
export async function backupBeforeUpgrade(path:string,targetVersion=7):Promise<DatabaseBackup|null>{
  if(!existsSync(path))return null;
  const db=new DatabaseSync(path,{readOnly:true});
  try{
    const version=Number(db.prepare('PRAGMA user_version').get()!.user_version);
    if(version===0||version>=targetVersion)return null;
    return await createDatabaseBackup(db,path);
  }finally{db.close();}
}
