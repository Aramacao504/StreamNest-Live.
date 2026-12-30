import { randomUUID } from 'node:crypto';
import {fitText} from '../public/unicode-text.js';

export type EventKind = 'comment' | 'like' | 'gift' | 'follow' | 'share';
export type Source = 'simulator' | 'tiktok';
export interface LiveEvent {
  version: 1; id: string; session: string; source: Source; kind: EventKind;
  userId: string; name: string; timestamp: number; amount: number; text: string;
}
export interface Adapter { connect(username: string): Promise<void>; disconnect(): Promise<void>; }
export function integer(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min || value > max) throw Error('Número fuera de rango');
  return value;
}
function label(value: unknown, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw Error('Texto inválido');
  return value.trim();
}
export function validateEvent(v: LiveEvent): LiveEvent {
  if (!v || v.version !== 1 || !['simulator','tiktok'].includes(v.source) || !['comment','like','gift','follow','share'].includes(v.kind)) throw Error('Evento inválido');
  if((v.kind==='follow'||v.kind==='share')&&v.amount!==1)throw Error('Un evento social representa una recepción, no un total acumulado');
  return {version:1, id:label(v.id,200),session:label(v.session,150),source:v.source,kind:v.kind,
    userId:label(v.userId,100),name:label(v.name,80),timestamp:integer(v.timestamp,0,Number.MAX_SAFE_INTEGER),
    amount:integer(v.amount,1,1000000),text:typeof v.text === 'string' ? fitText(v.text,500) : ''};
}
export function simulate(input: Record<string, unknown>, session: string): LiveEvent {
  return validateEvent({version:1,id:randomUUID(),session,source:'simulator',kind:input.kind as EventKind,
    userId:label(input.userId ?? 'fan-demo',100),name:label(input.name ?? 'StreamNestFan',80),timestamp:Date.now(),
    amount:['comment','follow','share'].includes(String(input.kind)) ? 1 : integer(input.amount,1,1000000),text:String(input.text ?? '¡Vamos StreamNest!')});
}
