import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createApp } from './server.ts';
import {backupBeforeUpgrade} from './database-backup.ts';
const data=fileURLToPath(new URL('../data/',import.meta.url));
let app:ReturnType<typeof createApp>|undefined;
try{
  mkdirSync(data,{recursive:true});
  const backup=await backupBeforeUpgrade(data+'streamnest.sqlite');
  if(backup)console.log('Respaldo anterior a la actualización: '+backup.path);
  app=createApp(data+'streamnest.sqlite');
  const url=await app.listen();console.log(`StreamNest personal 0.63 · ${url}\nDatos en ${data}\nCtrl+C para cerrar. Sin servicios de pago.`);
  const running=app;
  for(const signal of ['SIGINT','SIGTERM'] as const)process.once(signal,()=>{void running.close().then(()=>process.exit(0));});
}catch(e){
  console.error('No se pudo iniciar StreamNest. Revisa si ya está abierto y conserva tu carpeta data.');
  console.error(e instanceof Error?e.message:'No se pudieron abrir los datos locales.');app?.store.close();process.exitCode=1;
}
