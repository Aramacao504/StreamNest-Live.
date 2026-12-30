import type {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash} from 'node:crypto';
import {beginAtomic} from './atomic.ts';
import {adjustPoints} from './economy.ts';
import type {LiveEvent} from './events.ts';

type Fetcher=typeof fetch;
type Config={clientId:string;enabled:boolean;command:string;cost:number;maxQueue:number;cooldown:number;allowExplicit:boolean;autoApprove:boolean;revision:number};
type Track={id:string;uri:string;name:string;artist:string;image:string;duration:number;explicit:boolean;url:string;query?:string};
type RequestRow={id:string;source:string;userId:string;name:string;trackId:string;status:string;cost:number;createdAt:number;detail:string;track:string};
const defaults:Config={clientId:'',enabled:true,command:'!play',cost:0,maxQueue:10,cooldown:30,allowExplicit:false,autoApprove:true,revision:0};
export function spotifyTrackId(value:unknown):string{
 if(typeof value!=='string')throw Error('Pega el enlace de una canción de Spotify.');
 const match=value.trim().match(/^spotify:track:([A-Za-z0-9]{22})$/)||value.trim().match(/^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?track\/([A-Za-z0-9]{22})(?:\?[^\s]*)?$/);
 if(!match)throw Error('Usa un enlace open.spotify.com/track/… o spotify:track:…; álbumes y enlaces cortos no sirven.');
 return match[1];
}
export class Spotify {
 private db:DatabaseSync;private fetcher:Fetcher;private changed:()=>void;
 private auth:{state:string;verifier:string;redirect:string;expires:number;clientId:string}|null=null;
 private credentials:{access:string;refresh:string;expires:number;clientId:string}|null=null;
 private refreshing:Promise<void>|null=null;private busy=false;private closed=false;private epoch=0;private blockedUntil=0;
 private current:unknown=null;private status='Sin vincular';private polling=false;private pollTimer:ReturnType<typeof setTimeout>|null=null;
 private alert:{id:string;song:string;artist:string;name:string;status:string;at:number}|null=null;
 private jobs:string[]=[];private working:Promise<void>|null=null;
 constructor(db:DatabaseSync,changed:()=>void,fetcher:Fetcher=fetch){
  this.db=db;this.changed=changed;this.fetcher=fetcher;
  db.exec(`CREATE TABLE IF NOT EXISTS spotify_requests(id TEXT PRIMARY KEY,source TEXT NOT NULL,userId TEXT NOT NULL,name TEXT NOT NULL,trackId TEXT NOT NULL,status TEXT NOT NULL,cost INTEGER NOT NULL,createdAt INTEGER NOT NULL,detail TEXT NOT NULL,track TEXT NOT NULL); CREATE INDEX IF NOT EXISTS spotify_requests_status ON spotify_requests(status,createdAt);`);
  // An interrupted external POST may have succeeded. Never resend it after restart.
  db.prepare("UPDATE spotify_requests SET status='uncertain',detail='El programa se cerró durante el envío. Comprueba Spotify antes de resolver.' WHERE status='sending'").run();
 }
 config():Config{const row=this.db.prepare('SELECT value FROM settings WHERE key=?').get('spotify-v1');return row?{...defaults,...JSON.parse(String(row.value))}:{...defaults};}
 snapshot(){const rows=this.db.prepare("SELECT id,source,userId,name,trackId,status,cost,createdAt,detail,track FROM spotify_requests ORDER BY CASE WHEN status IN ('pending','sending','uncertain') THEN 0 ELSE 1 END,createdAt DESC,rowid DESC LIMIT 200").all() as RequestRow[];return {config:this.config(),connected:!!this.credentials,status:this.status,current:this.current,alert:this.alert,requests:rows.map(r=>({...r,track:JSON.parse(r.track)})),redirectPath:'/api/spotify/callback'};}
 overlay(){return {alert:this.alert};}
 save(raw:Record<string,unknown>){
  const old=this.config();if(Object.keys(raw).some(k=>!Object.keys(defaults).includes(k))||raw.revision!==old.revision)throw Error('Los ajustes cambiaron. Recarga Spotify antes de guardar.');
  const c={...old,...raw} as Config;
  if(typeof c.clientId!=='string'||!/^$|^[a-fA-F0-9]{32}$/.test(c.clientId)||typeof c.enabled!=='boolean'||typeof c.allowExplicit!=='boolean'||typeof c.autoApprove!=='boolean'||typeof c.command!=='string'||!/^![A-Za-z][A-Za-z0-9_]{0,23}$/.test(c.command))throw Error('Revisa el identificador y el comando de Spotify.');
  if(c.enabled&&this.db.prepare('SELECT id FROM command_definitions WHERE lower(trigger)=lower(?) AND enabled=1').get(c.command))throw Error('Ese comando ya tiene otra acción. Elige un nombre distinto para Spotify.');
  for(const [v,min,max]of [[c.cost,0,1000000],[c.maxQueue,1,50],[c.cooldown,0,3600]])if(!Number.isSafeInteger(v)||v<min||v>max)throw Error('Revisa costo, límite y espera de peticiones.');
  if(c.clientId!==old.clientId){if(this.busy)throw Error('Espera a que termine la operación.');this.disconnect();}
  c.revision=old.revision+1;this.db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('spotify-v1',JSON.stringify(c));this.changed();return this.snapshot();
 }
 authorize(origin:string){
  if(this.busy)throw Error('Espera a que termine la petición antes de vincular otra cuenta.');
  const c=this.config();if(!c.clientId)throw Error('Guarda primero el Client ID de tu aplicación de Spotify.');
  const state=randomBytes(32).toString('base64url'),verifier=randomBytes(48).toString('base64url'),redirect=origin+'/api/spotify/callback';
  this.auth={state,verifier,redirect,expires:Date.now()+600000,clientId:c.clientId};
  const query=new URLSearchParams({client_id:c.clientId,response_type:'code',redirect_uri:redirect,state,code_challenge_method:'S256',code_challenge:createHash('sha256').update(verifier).digest('base64url'),scope:'user-read-currently-playing user-read-playback-state user-modify-playback-state'});
  return {url:'https://accounts.spotify.com/authorize?'+query};
 }
 async callback(query:URLSearchParams){
  const a=this.auth;if(!a||a.state!==query.get('state')||a.expires<Date.now())throw Error('La vinculación venció o no corresponde a esta ventana. Vuelve a conectar.');
  this.auth=null;if(query.has('error')||!query.get('code'))throw Error('No se autorizó Spotify. Puedes volver a intentarlo.');
  const epoch=this.epoch;
  const t=await this.tokenRequest({grant_type:'authorization_code',code:query.get('code')!,redirect_uri:a.redirect,client_id:a.clientId,code_verifier:a.verifier});
  if(typeof t.refresh_token!=='string')throw Error('Spotify no devolvió una autorización renovable. Vuelve a conectar.');
  if(this.closed||epoch!==this.epoch||this.config().clientId!==a.clientId)throw Error('La conexión fue cancelada.');
  this.credentials={access:t.access_token,refresh:t.refresh_token,expires:Date.now()+t.expires_in*1000,clientId:a.clientId};this.status='Vinculado · comprobando reproducción';this.changed();void this.poll();
 }
 private async tokenRequest(body:Record<string,string>){
  let response:Response;try{response=await this.fetcher('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(body),signal:AbortSignal.timeout(10000),redirect:'error'});}catch{throw Error('No se pudo completar la autorización con Spotify.');}
  if(!response.ok)throw Error('Spotify rechazó la autorización. Vuelve a vincular la cuenta.');
  const value=await response.json();if(typeof value.access_token!=='string'||!Number.isFinite(value.expires_in))throw Error('Spotify devolvió una autorización incompleta.');return value;
 }
 private async access(){
  if(!this.credentials)throw Error('Vincula primero tu cuenta de Spotify.');
  if(this.credentials.expires<Date.now()+30000){
   if(!this.refreshing){const c=this.credentials,epoch=this.epoch;this.refreshing=(async()=>{try{const t=await this.tokenRequest({grant_type:'refresh_token',refresh_token:c.refresh,client_id:c.clientId});if(this.credentials===c&&epoch===this.epoch)this.credentials={...c,access:t.access_token,refresh:t.refresh_token||c.refresh,expires:Date.now()+t.expires_in*1000};}catch(e){if(this.credentials===c)this.clearConnection();throw e;}finally{this.refreshing=null;}})();}
   await this.refreshing;
  }
  if(!this.credentials)throw Error('Vuelve a vincular Spotify.');return this.credentials.access;
 }
 private async api(path:string,method='GET'){
  if(Date.now()<this.blockedUntil)throw Error('Spotify pidió una pausa. Espera antes de reintentar.');
  const access=await this.access();
  const response=await this.fetcher('https://api.spotify.com/v1/'+path,{method,headers:{Authorization:'Bearer '+access},signal:AbortSignal.timeout(10000),redirect:'error'});
  if(response.status===429){this.blockedUntil=Date.now()+Math.min(3600000,Math.max(30000,Number(response.headers.get('retry-after')||60)*1000||60000));const e=new Error('Límite de Spotify alcanzado. Las peticiones quedan pausadas.') as Error&{definite?:boolean};e.definite=true;throw e;}
  if(response.status===401){this.clearConnection();const e=new Error('La autorización venció. Vuelve a vincular Spotify.') as Error&{definite?:boolean};e.definite=true;throw e;}
  if(!response.ok){const e=new Error(response.status===403?'Spotify no permite esta operación: revisa Premium, permisos y acceso de la aplicación.':response.status===404?'Abre Spotify y reproduce una canción para activar el dispositivo.':'Spotify rechazó la operación ('+response.status+').') as Error&{definite?:boolean};e.definite=response.status>=400&&response.status<500;throw e;}
  return response.status===204?null:response.json();
 }
 private track(t:any):Track{
  if(!t||t.type!=='track'||typeof t.name!=='string'||!Array.isArray(t.artists))throw Error('Spotify no devolvió una canción válida.');
  return {id:t.id,uri:t.uri,name:t.name,artist:t.artists.map((a:any)=>String(a.name)).join(', '),image:/^https:\/\/i\.scdn\.co\//.test(t.album?.images?.[0]?.url||'')?t.album.images[0].url:'',duration:t.duration_ms,explicit:t.explicit===true,url:'https://open.spotify.com/track/'+t.id};
 }
 async poll(){
  if(this.polling||!this.credentials||this.closed)return;this.polling=true;const epoch=this.epoch;
  try{const data=await this.api('me/player/currently-playing');if(epoch===this.epoch){this.current=data?.item?.type==='track'?{...this.track(data.item),playing:data.is_playing===true,progress:data.progress_ms,at:Date.now()}:null;this.status=this.current?'Vinculado':'Vinculado · sin canción activa';}}
  catch(e){if(epoch===this.epoch)this.status=e instanceof Error?e.message:'No se pudo leer Spotify';}
  finally{this.polling=false;this.changed();if(this.credentials&&!this.closed){if(this.pollTimer)clearTimeout(this.pollTimer);this.pollTimer=setTimeout(()=>void this.poll(),Math.max(15000,this.blockedUntil-Date.now()));this.pollTimer.unref();}}
 }
 request(raw:{id:string;source:string;userId:string;name:string;link:string}){
  if(!/^[a-f0-9]{64}$/.test(raw.id)||!['simulator','tiktok','manual'].includes(raw.source)||typeof raw.name!=='string'||raw.name.length>200||typeof raw.userId!=='string'||raw.userId.length>100)throw Error('Petición inválida.');
  if(typeof raw.link!=='string'||raw.link.trim().length<2||raw.link.length>240||/[\u0000-\u001f\u007f]/u.test(raw.link))throw Error('Escribe el nombre de la canción y el artista.');
  const query=raw.link.trim();let trackId='';
  if(/^https?:|^spotify:/i.test(query))trackId=spotifyTrackId(query);
  const previous=this.row(raw.id);if(previous){const saved=JSON.parse(previous.track);if((saved?.query? saved.query!==query:previous.trackId!==trackId)||previous.source!==raw.source||previous.userId!==raw.userId)throw Error('Este comprobante pertenece a otra petición.');return previous;}
  const c=this.config();if(raw.source!=='manual'&&!c.enabled)throw Error('Las peticiones del chat están pausadas.');
  if(raw.source!=='simulator'&&!this.credentials)throw Error('Vincula Spotify antes de recibir peticiones.');
  const tx=beginAtomic(this.db);try{
   const count=Number(this.db.prepare("SELECT count(*) n FROM spotify_requests WHERE source=? AND status IN ('pending','sending','uncertain')").get(raw.source)!.n);if(count>=c.maxQueue)throw Error('La cola de peticiones está llena.');
   const latest=this.db.prepare('SELECT createdAt FROM spotify_requests WHERE source=? AND userId=? ORDER BY createdAt DESC LIMIT 1').get(raw.source,raw.userId);if(latest&&Date.now()-Number(latest.createdAt)<c.cooldown*1000)throw Error('Espera antes de pedir otra canción.');
   const cost=raw.source==='manual'?0:c.cost;
   if(cost)this.points(raw.id,raw.source,raw.userId,-cost,'Reserva de petición Spotify');
   this.db.prepare('INSERT INTO spotify_requests VALUES(?,?,?,?,?,?,?,?,?,?)').run(raw.id,raw.source,raw.userId,raw.name,trackId,'pending',cost,Date.now(),c.autoApprove?'Esperando búsqueda y envío automático':'Pendiente de aprobación',JSON.stringify({query}));tx.commit();this.changed();
   if(c.autoApprove){this.jobs.push(raw.id);queueMicrotask(()=>this.startJobs());}return this.row(raw.id)!;
  }catch(e){tx.rollback();throw e;}
 }
 private startJobs(){
  if(this.working||this.closed||this.busy||!this.jobs.length)return;
  this.working=(async()=>{while(this.jobs.length&&!this.closed){const id=this.jobs.shift()!,r=this.row(id);if(r?.status!=='pending')continue;if(!this.config().autoApprove)continue;try{await this.decide(id,'approve');}catch(e){this.status=e instanceof Error?e.message:'No se pudo procesar la petición';this.changed();}}})().finally(()=>{this.working=null;if(this.jobs.length&&!this.closed)queueMicrotask(()=>this.startJobs());});
 }
 onEvent(event:LiveEvent){
  const c=this.config();if(!c.enabled||event.kind!=='comment')return;
  const parts=event.text.trim().split(/\s+/);if(parts[0].toLowerCase()!==c.command.toLowerCase())return;
  if(this.db.prepare('SELECT id FROM command_definitions WHERE lower(trigger)=lower(?) AND enabled=1').get(c.command)){this.status='El comando de Spotify coincide con otra acción. Cambia su nombre.';this.changed();return;}
  const id=createHash('sha256').update(JSON.stringify([event.source,event.session,event.id])).digest('hex');
  try{this.request({id,source:event.source,userId:event.userId,name:event.name,link:parts.slice(1).join(' ')});}catch(e){this.status=e instanceof Error?e.message:'Petición no aceptada';this.changed();}
 }
 private row(id:string){return this.db.prepare('SELECT * FROM spotify_requests WHERE id=?').get(id) as RequestRow|undefined;}
 private points(id:string,source:string,userId:string,delta:number,reason:string){
  const balance=Number(this.db.prepare('SELECT points FROM balances WHERE source=? AND userId=?').get(source,userId)?.points??0);
  adjustPoints(this.db,{id:'spotify_'+id+(delta>0?'_refund':'_reserve'),source,userId,delta,reason,expectedBalance:balance});
 }
 private finish(row:RequestRow,status:string,detail:string,refund=false,track:Track|null=null){
  const tx=beginAtomic(this.db);try{
   if(refund&&row.cost)this.points(row.id,row.source,row.userId,row.cost,'Devolución de petición Spotify');
   const query=JSON.parse(row.track)?.query;this.db.prepare('UPDATE spotify_requests SET status=?,detail=?,track=? WHERE id=?').run(status,detail,JSON.stringify(track?{...track,...(query?{query}:{})}:query?{query}:null),row.id);tx.commit();this.changed();
  }catch(e){tx.rollback();throw e;}
 }
 async decide(id:string,action:string){
  if(this.busy)throw Error('Espera a que termine la petición actual.');const row=this.row(id);if(!row)throw Error('Petición no encontrada.');
  if(action==='reject'&&row.status==='pending'){this.finish(row,'rejected','Rechazada; puntos devueltos',true);return;}
  if(row.status==='uncertain'&&['confirm','refund'].includes(action)){this.finish(row,action==='confirm'?'accepted':'rejected',action==='confirm'?'Confirmada manualmente tras revisar Spotify':'Resuelta manualmente; puntos devueltos',action==='refund');return;}
  if(action!=='approve'||row.status!=='pending')throw Error('Esta petición ya fue procesada.');
  if(row.source==='simulator'){this.finish(row,'simulated','Prueba local: no se envió a Spotify');return;}
  this.busy=true;let sending=false;let track:Track|null=null;
  try{
   const query=JSON.parse(row.track)?.query||row.trackId;
   if(row.trackId){track=this.track(await this.api('tracks/'+row.trackId));if(track.id!==row.trackId)throw Error('Spotify devolvió una pista diferente.');}
   else{const results=await this.api('search?'+new URLSearchParams({q:query,type:'track',limit:'5'}));const items=results?.tracks?.items;
    const match=Array.isArray(items)?items.find((t:any)=>t?.type==='track'&&t.is_playable!==false&&(this.config().allowExplicit||t.explicit!==true)):null;
    if(!match)throw Error('No encontré una canción disponible con ese nombre y artista. Prueba un nombre más preciso.');track=this.track(match);
   }
   if(!/^[A-Za-z0-9]{22}$/.test(track.id)||track.uri!=='spotify:track:'+track.id)throw Error('Spotify devolvió una pista inválida.');
   if(track.explicit&&!this.config().allowExplicit)throw Error('Esta canción está marcada como explícita.');
   // Persist before the external side effect, and do not retry an uncertain POST.
   this.db.prepare("UPDATE spotify_requests SET status='sending',detail='Enviando a Spotify' WHERE id=?").run(id);sending=true;this.changed();
   await this.api('me/player/queue?uri='+encodeURIComponent(track.uri),'POST');
   this.finish(row,'accepted','Spotify recibió la orden de añadir a la cola',false,{...track,query} as Track);this.alert={id,song:track.name,artist:track.artist,name:row.name,status:'ACEPTADA',at:Date.now()};this.changed();
   if(this.current&&(this.current as {playing:boolean}).playing===false){try{await this.api('me/player/play','PUT');}catch{this.status='Canción añadida. Spotify no permitió reanudar la reproducción; revisa su dispositivo.';this.changed();}}
  }catch(e){const definite=(e as Error&{definite?:boolean}).definite===true;
   this.finish(row,sending&&!definite?'uncertain':'failed',sending&&!definite?'Resultado incierto. Revisa la cola de Spotify antes de resolver.':e instanceof Error?e.message:'No se pudo enviar',!sending||definite,track);
  }finally{this.busy=false;queueMicrotask(()=>this.startJobs());}
 }
 preview(){this.alert={id:randomBytes(16).toString('hex'),song:'Una canción de ejemplo',artist:'Vista de tu diseño',name:'𝕾𝖆𝖒𝖕𝖑𝖊 · Demó 👩🏽‍🚀',status:'PRUEBA',at:Date.now()};this.changed();}
 private clearConnection(){this.epoch++;this.credentials=null;this.auth=null;this.current=null;this.status='Sin vincular';if(this.pollTimer)clearTimeout(this.pollTimer);this.changed();}
 disconnect(){if(this.busy)throw Error('Espera a que termine el envío antes de desconectar.');this.clearConnection();}
 async close(){this.closed=true;this.jobs=[];if(this.working)await this.working;this.epoch++;this.credentials=null;this.auth=null;if(this.pollTimer)clearTimeout(this.pollTimer);}
}
