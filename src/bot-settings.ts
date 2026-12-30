import type {DatabaseSync} from 'node:sqlite';
export interface BotSettings{enabled:boolean;}
const key='command-bot-v1';
export function readBotSettings(db:DatabaseSync):BotSettings{const row=db.prepare('SELECT value FROM settings WHERE key=?').get(key);return row?validateBotSettings(JSON.parse(String(row.value))):{enabled:true};}
export function validateBotSettings(raw:Record<string,unknown>):BotSettings{if(!raw||Array.isArray(raw)||typeof raw!=='object'||Object.keys(raw).some(k=>k!=='enabled')||typeof raw.enabled!=='boolean')throw Error('Elige activar o pausar los comandos del chat');return {enabled:raw.enabled};}
export function saveBotSettings(db:DatabaseSync,raw:Record<string,unknown>):BotSettings{const value=validateBotSettings(raw);db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,JSON.stringify(value));return value;}
