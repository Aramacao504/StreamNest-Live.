import {readRules,ruleHistory,executeEventRules} from './event-rules.ts';
import {readReaderSettings} from './reader-settings.ts';
import {readBotSettings} from './bot-settings.ts';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { integer, validateEvent } from './events.ts';
import type { LiveEvent, Source } from './events.ts';
import { migrate } from './schema.ts';
import {beginAtomic} from './atomic.ts';
import {executeCommand,listCommands} from './commands.ts';
import {listActions} from './actions.ts';
import {readEconomy} from './economy.ts';

export interface WidgetConfig {chat:{maxMessages:number;hideCommands:boolean};ranking:{rotateSeconds:number};}

export class Store {
  db: DatabaseSync;
  constructor(path: string) {
    this.db = new DatabaseSync(path);
    try {
      this.db.exec('PRAGMA busy_timeout=3000;');
      // Reject newer databases before changing journal mode or schema.
      if(Number(this.db.prepare('PRAGMA user_version').get()!.user_version)>7)throw Error('Esta base pertenece a una versión más nueva de StreamNest');
      this.db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;');
      migrate(this.db);
    }catch(e){this.db.close();throw e;}
    for (const source of ['simulator','tiktok']) this.db.prepare('INSERT OR IGNORE INTO sessions VALUES(?,?)').run(source, source==='simulator' ? randomUUID() : 'unconnected');
    this.db.prepare('INSERT OR IGNORE INTO settings VALUES(?,?)').run('overlay', JSON.stringify({goal:15000,scale:1,accent:'#ff7a14',motion:true}));
    this.db.prepare('INSERT OR IGNORE INTO settings VALUES(?,?)').run('mode','simulator');
    this.db.prepare('INSERT OR IGNORE INTO settings VALUES(?,?)').run('widgets',JSON.stringify({chat:{maxMessages:25,hideCommands:true},ranking:{rotateSeconds:20}}));
  }
  session(source: Source): string { return String((this.db.prepare('SELECT id FROM sessions WHERE source=?').get(source)!).id); }
  setSession(source: Source, id: string) { this.db.prepare('UPDATE sessions SET id=? WHERE source=?').run(id,source); }
  mode(): Source {return String(this.db.prepare("SELECT value FROM settings WHERE key='mode'").get()!.value) as Source;}
  setMode(mode: Source) { this.db.prepare("UPDATE settings SET value=? WHERE key='mode'").run(mode); }
  config(): {goal:number;scale:number;accent:string;motion:boolean} {return JSON.parse(String(this.db.prepare("SELECT value FROM settings WHERE key='overlay'").get()!.value));}
  configure(v: Record<string, unknown>) {
    const goal=integer(v.goal,1,1000000000);
    if(typeof v.scale!=='number'||!Number.isFinite(v.scale)||v.scale<0.5||v.scale>4||typeof v.accent!=='string'||!/^#[0-9a-f]{6}$/i.test(v.accent)||typeof v.motion!=='boolean') throw Error('Configuración inválida');
    this.db.prepare("UPDATE settings SET value=? WHERE key='overlay'").run(JSON.stringify({goal,scale:v.scale,accent:v.accent,motion:v.motion}));
  }
  widgets(): WidgetConfig {return JSON.parse(String(this.db.prepare("SELECT value FROM settings WHERE key='widgets'").get()!.value));}
  configureWidgets(v: unknown) {
    if(!v||typeof v!=='object')throw Error('Configuración de overlays inválida');
    const w=v as WidgetConfig;
    const maxMessages=integer(w.chat?.maxMessages,1,25),rotateSeconds=integer(w.ranking?.rotateSeconds,5,120);
    if(typeof w.chat?.hideCommands!=='boolean')throw Error('Filtro de comandos inválido');
    this.db.prepare("UPDATE settings SET value=? WHERE key='widgets'").run(JSON.stringify({chat:{maxMessages,hideCommands:w.chat.hideCommands},ranking:{rotateSeconds}}));
  }
  apply(raw: LiveEvent): boolean {
    const e=validateEvent(raw);
    const transaction=beginAtomic(this.db);
    try {
      if (this.db.prepare('INSERT OR IGNORE INTO events VALUES(?,?,?,?,?,?,?,?,?)').run(e.source,e.session,e.id,e.kind,e.userId,e.name,e.amount,e.text,e.timestamp).changes===0) {transaction.commit();return false;}
      if(e.source==='tiktok')this.setSession('tiktok',e.session);
      // Credit once using the policy active in this transaction; historical ledger entries never change.
      const policy=readEconomy(this.db);
      const delta=e.amount*(e.kind==='gift'?policy.diamond:e.kind==='like'?policy.like:e.kind==='comment'?policy.comment:0);
      const old=Number(this.db.prepare('SELECT points FROM balances WHERE source=? AND userId=?').get(e.source,e.userId)?.points ?? 0);
      if(!Number.isSafeInteger(old+delta)) throw Error('Saldo demasiado grande');
      this.db.prepare('INSERT INTO balances VALUES(?,?,?,?) ON CONFLICT(source,userId) DO UPDATE SET name=excluded.name,points=excluded.points').run(e.source,e.userId,e.name,old+delta);
      this.db.prepare('INSERT INTO ledger VALUES(?,?,?,?)').run(e.source,e.session,e.id,delta);
      if(e.kind==='like'||e.kind==='gift') {
        const previous=this.db.prepare('SELECT likes,diamonds FROM engagement WHERE source=? AND session=? AND userId=?').get(e.source,e.session,e.userId);
        const likes=Number(previous?.likes??0)+(e.kind==='like'?e.amount:0),diamonds=Number(previous?.diamonds??0)+(e.kind==='gift'?e.amount:0);
        if(!Number.isSafeInteger(likes)||!Number.isSafeInteger(diamonds))throw Error('Ranking demasiado grande');
        this.db.prepare('INSERT INTO engagement VALUES(?,?,?,?,?,?) ON CONFLICT(source,session,userId) DO UPDATE SET name=excluded.name,likes=excluded.likes,diamonds=excluded.diamonds').run(e.source,e.session,e.userId,e.name,likes,diamonds);
      }
      if(e.kind==='like') {
        const total=Number(this.db.prepare('SELECT likes FROM totals WHERE source=? AND session=?').get(e.source,e.session)?.likes ?? 0);
        if(!Number.isSafeInteger(total+e.amount)) throw Error('Total demasiado grande');
        this.db.prepare('INSERT INTO totals VALUES(?,?,?) ON CONFLICT(source,session) DO UPDATE SET likes=excluded.likes').run(e.source,e.session,total+e.amount);
      }
      transaction.commit();return true;
    } catch(err) {transaction.rollback();throw err;}
  }
  ingest(event:LiveEvent){event=validateEvent(event);const transaction=beginAtomic(this.db);try{const applied=this.apply(event),execution=applied?executeCommand(this.db,event):null;const rules=applied?executeEventRules(this.db,event):[];transaction.commit();return {applied,execution,rules};}catch(e){transaction.rollback();throw e;}}
  snapshot() {
    const source=this.mode(),session=this.session(source),config=this.config(),widgets=this.widgets();
    const total=Number(this.db.prepare('SELECT likes FROM totals WHERE source=? AND session=?').get(source,session)?.likes ?? 0);
    const level=Math.floor(total/config.goal);
    return {version:1,mode:source,session,config,widgets,economy:readEconomy(this.db),likes:{evento:'BarraLikes',total,base:level*config.goal,meta:(level+1)*config.goal,paso:config.goal,nivel:level+1},
      gamePlayers:this.db.prepare('SELECT userId,name,points FROM balances WHERE source=? ORDER BY points DESC,userId LIMIT 100').all(source),
      commands:listCommands(this.db),
      eventRules:readRules(this.db),ruleHistory:ruleHistory(this.db,source,session),bot:readBotSettings(this.db),reader:readReaderSettings(this.db),
      actions:listActions(this.db),
      commandHistory:this.db.prepare('SELECT result FROM command_receipts WHERE source=? AND session=? ORDER BY createdAt DESC,rowid DESC LIMIT 20').all(source,session).map(row=>JSON.parse(String(row.result))),
      games:this.db.prepare('SELECT result FROM game_commands WHERE source=? AND session=? ORDER BY createdAt DESC,rowid DESC LIMIT 5').all(source,session).map(row=>JSON.parse(String(row.result))),
      chat:this.db.prepare("SELECT id,name,text,timestamp FROM events WHERE source=? AND session=? AND kind='comment' AND (?=0 OR ltrim(text) NOT LIKE '!%') ORDER BY timestamp DESC,rowid DESC LIMIT ?").all(source,session,Number(widgets.chat.hideCommands),widgets.chat.maxMessages).reverse(),
      engagement:{
        likes:this.db.prepare('SELECT userId,name,likes AS score FROM engagement WHERE source=? AND session=? AND likes>0 ORDER BY likes DESC,userId LIMIT 3').all(source,session),
        diamonds:this.db.prepare('SELECT userId,name,diamonds AS score FROM engagement WHERE source=? AND session=? AND diamonds>0 ORDER BY diamonds DESC,userId LIMIT 3').all(source,session)
      },
      ranking:this.db.prepare('SELECT userId,name,points FROM balances WHERE source=? ORDER BY points DESC,userId LIMIT 10').all(source),
      recent:this.db.prepare('SELECT kind,name,amount,text,timestamp FROM events WHERE source=? AND session=? ORDER BY timestamp DESC,rowid DESC LIMIT 20').all(source,session)};
  }
  close(){this.db.close();}
}
