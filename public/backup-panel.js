const get=id=>document.getElementById(id);
let backup=null,busy=false;
function status(message,error=false){get('backupStatus').textContent=message;get('backupStatus').classList.toggle('community-error',error);}
function controls(){get('createBackup').disabled=busy;get('downloadBackup').disabled=busy||!backup;}
get('createBackup').onclick=async()=>{
  if(busy)return;busy=true;controls();status('Creando una copia consistente de tus datos…');
  try{backup=await post('backups/create',{});status('Copia guardada en data/backups: '+backup.filename+'. Puedes descargarla también.');}
  catch(error){status('No se pudo crear la copia. '+error.message,true);}
  finally{busy=false;controls();}
};
get('downloadBackup').onclick=async()=>{
  if(busy||!backup)return;busy=true;controls();status('Preparando descarga de la copia…');
  try{
    const response=await fetch('/api/backups/download',{method:'POST',headers:{'Content-Type':'application/json','X-StreamNest-Token':token},body:JSON.stringify({id:backup.id})});
    if(!response.ok){const data=await response.json();throw Error(data.error||'No se pudo descargar la copia.');}
    const file=await response.blob(),url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download=backup.filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);status('Descarga preparada. La copia local también permanece en data/backups.');
  }catch(error){status(error.message,true);}finally{busy=false;controls();}
};
controls();
