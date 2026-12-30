import type { Adapter, EventKind, LiveEvent } from './events.ts';
import { validateEvent } from './events.ts';
import type { EventEmitter } from 'node:events';

interface Payload {
  common?: {msgId?:unknown;roomId?:unknown}; user?:{id?:unknown;nickname?:unknown;displayId?:unknown};
  count?:unknown;gift?:{type?:number;diamondCount?:unknown};repeatEnd?:unknown;repeatCount?:unknown;
  groupId?:unknown;giftId?:unknown;content?:unknown;
}
// Only the modern 2.5.0 protobuf payload. Missing stable IDs are dropped, never invented.
export function normalizeTikTok(kind: EventKind, p: Payload, room: string): LiveEvent | null {
  const user=p.user, id=String(p.common?.msgId ?? ''),session=String(p.common?.roomId || room);
  if(!id||id==='0'||!session||session==='0'||!user?.id) return null;
  let amount=1;
  let eventId=id;
  if(kind==='like') amount=Number(p.count); // total is a room-wide cumulative total, never a user delta.
  if(kind==='gift') {
    if(!p.gift || (p.gift.type===1 && Number(p.repeatEnd)!==1)) return null;
    amount=Number(p.gift.diamondCount)*Number(p.repeatCount || 1);
    // Final streak redeliveries can have a different message ID.
    if(p.gift.type===1) {
      if(!p.groupId||String(p.groupId)==='0') return null;
      eventId=`gift:${user.id}:${p.giftId}:${p.groupId}`;
    }
  }
  try{return validateEvent({version:1,id:eventId,session,source:'tiktok',kind,userId:String(user.id),name:String(user.nickname||user.displayId||user.id),timestamp:Date.now(),amount,text:kind==='comment'?String(p.content??''):''});}catch{return null;}
}

// Explains a connector failure in plain Spanish and keeps the original message (without secrets) for diagnosis.
export function describeTikTokError(error:unknown,secret=''):{reason:string;detail:string}{
  const e=(error&&typeof error==='object'?error:{}) as {name?:unknown;message?:unknown;reason?:unknown;code?:unknown;cause?:{message?:unknown;code?:unknown};retryAfter?:unknown;exception?:unknown;info?:unknown};
  const inner=(e.exception&&typeof e.exception==='object'?e.exception:undefined) as {name?:unknown;message?:unknown;constructor?:{name?:string}}|undefined;
  const type=String((error as {constructor?:{name?:string}})?.constructor?.name||e.name||'Error');
  // Composite errors ("all sources failed") keep each source's failure in config.requestErrs.
  const sources=((e as {config?:{requestErrs?:unknown}}).config?.requestErrs);
  const sourceErrs=(Array.isArray(sources)?sources:[]).slice(0,4).map(x=>{const s=(x&&typeof x==='object'?x:{}) as {message?:unknown;code?:unknown;constructor?:{name?:string}};return [s.constructor?.name&&s.constructor.name!=='Object'?s.constructor.name+':':'',s.message,s.code].filter(v=>typeof v==='string'&&v).join(' ');});
  const parts=[typeof error==='string'?error:'',e.message,e.reason?`[${e.reason}]`:'',e.code,e.cause?.message,e.cause?.code,e.info,inner?.message,...sourceErrs].filter(v=>typeof v==='string'&&v.trim()) as string[];
  let detail=!parts.length?'':(inner?.constructor?.name&&inner.constructor.name!=='Object'?inner.constructor.name+': ':type!=='Object'?type+': ':'')+[...new Set(parts)].join(' · ');
  if(secret)detail=detail.split(secret).join('<clave oculta>');
  detail=detail.replace(/((?:api[-_ ]?key|x-api-key|authorization|token)["'=:\s]+)[^\s"'&,;]+/gi,'$1<oculto>').replace(/[|+\-]{6,}/g,' ').replace(/\s+/g,' ').trim().slice(0,600);
  const all=(type+' '+(inner?.constructor?.name||'')+' '+detail).toLowerCase();
  let reason='error externo de TikTok o del servicio de firma';
  if(/useroffline|isn't online|is not online|not live/.test(all))reason='tu LIVE no está en línea o el usuario no existe. Conecta cuando ya estés transmitiendo';
  else if(/ratelimit|rate limit|rate limited|429/.test(all))reason=secret?'se alcanzó el límite diario de tu clave gratuita de Euler Stream; espera a que se renueve':'se alcanzó el límite de Euler Stream sin clave. Agrega tu clave gratuita en esta misma pantalla';
  else if(/invaliduniqueid|unique ?id/.test(all))reason='el usuario de TikTok no es válido';
  else if(/premium|authenticated ws|401|403|unauthori|forbidden|invalid api key|api key/.test(all))reason=secret?'Euler Stream rechazó la clave; revisa que la copiaste completa':'Euler Stream pidió una clave. Agrega tu clave gratuita en esta misma pantalla';
  else if(/timeout|timed out/.test(all))reason='TikTok tardó demasiado en responder; intenta de nuevo en un minuto';
  else if(/enotfound|eai_again|econnrefused|econnreset|etimedout|fetch failed|network|socket hang up|getaddrinfo/.test(all))reason='no hay conexión a Internet o la red bloqueó la conexión';
  else if(/signapi|sign error|sign server|signature|euler/.test(all))reason='falló el servicio de firma (Euler Stream)';
  return {reason,detail:detail||'Sin detalle del conector'};
}

export class TikTokAdapter implements Adapter {
  connection: import('tiktok-live-connector').TikTokLiveConnection | null = null;
  status = 'Desconectado';
  detail = '';
  dropped = 0;
  lastAttempt = 0;
  busy = false;
  emit: (e: LiveEvent)=>void;
  changed: ()=>void;
  signKey: ()=>string;
  log: (line:string)=>void;
  constructor(emit:(e:LiveEvent)=>void,changed:()=>void,options:{signKey?:()=>string;log?:(line:string)=>void}={}){this.emit=emit;this.changed=changed;this.signKey=options.signKey??(()=>'');this.log=options.log??(()=>{});}
  private fail(prefix:string,error:unknown,key:string){
    const {reason,detail}=describeTikTokError(error,key);
    this.status=`${prefix}: ${reason}.`;this.detail=detail;
    this.log(`${new Date().toISOString()} ${prefix}: ${reason}. Detalle: ${detail}`);
  }
  async connect(username:string) {
    if(!/^@?[a-zA-Z0-9_.]{2,32}$/.test(username)) throw Error('Escribe solo el usuario TikTok');
    if(this.busy||this.connection) throw Error('Ya hay una conexión o intento activo');
    if(Date.now()-this.lastAttempt<60000) throw Error('Espera un minuto antes de reintentar; protegemos el límite gratuito');
    this.busy=true;this.lastAttempt=Date.now();this.status='Conectando (experimental)';this.detail='';this.changed();
    const key=this.signKey();
    try {
      const {TikTokLiveConnection,WebcastEvent,ControlEvent,SignConfig}=await import('tiktok-live-connector');
      // Only the optional free Euler Stream key saved by the user; never inherited environment keys or paid routes.
      SignConfig.apiKey=key;
      SignConfig.basePath='https://api.eulerstream.com';
      SignConfig.cachedInstance=undefined;
      const c=new TikTokLiveConnection(username.replace(/^@/,''),{signApiKey:key,processInitialData:false,enableExtendedGiftInfo:false});
      this.connection=c;
      for(const [event,kind] of [[WebcastEvent.CHAT,'comment'],[WebcastEvent.LIKE,'like'],[WebcastEvent.GIFT,'gift'],[WebcastEvent.FOLLOW,'follow'],[WebcastEvent.SHARE,'share']] as const) {
        // 2.5.0's typed-emitter declaration loses .on under NodeNext; runtime is EventEmitter.
        (c as unknown as EventEmitter).on(event,(payload:Payload)=>{
          if(this.connection!==c)return;
          const e=normalizeTikTok(kind,payload,c.roomId);
          if(!e){this.dropped++;return;}
          try{this.emit(e);}catch{this.status='Error al guardar evento; revisa disco/base';this.changed();}
        });
      }
      (c as unknown as EventEmitter).on(ControlEvent.ERROR,(error:unknown)=>{this.fail('Error externo de TikTok o de la firma',error,key);this.status+=' Sin reintento automático ni pagos.';this.changed();});
      (c as unknown as EventEmitter).on(ControlEvent.DISCONNECTED,()=>{if(this.connection===c)this.connection=null;this.status='Desconectado. Reintento manual disponible.';this.changed();});
      await c.connect();
      this.status='Conectado a TikTok (experimental)';this.detail='';
    } catch(error) {
      await this.connection?.disconnect().catch(()=>{});this.connection=null;
      this.fail('No se pudo conectar',error,key);
      throw Error(this.status);
    } finally {this.busy=false;this.changed();}
  }
  async disconnect(){
    if(this.busy) throw Error('Espera a que termine el intento activo');
    const c=this.connection;this.connection=null;await c?.disconnect();this.status='Desconectado';this.changed();
  }
}
