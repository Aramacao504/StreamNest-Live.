import type { DatabaseSync } from 'node:sqlite';

export function migrate(db: DatabaseSync) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const version=Number(db.prepare('PRAGMA user_version').get()!.user_version);
    if(version>7)throw Error('Esta base pertenece a una versión más nueva de StreamNest');
    if(version===0)db.exec(`
      CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
      CREATE TABLE sessions(source TEXT PRIMARY KEY,id TEXT NOT NULL);
      CREATE TABLE events(source TEXT NOT NULL,session TEXT NOT NULL,id TEXT NOT NULL,kind TEXT NOT NULL,userId TEXT NOT NULL,name TEXT NOT NULL,amount INTEGER NOT NULL,text TEXT NOT NULL,timestamp INTEGER NOT NULL,PRIMARY KEY(source,session,id));
      CREATE TABLE balances(source TEXT NOT NULL,userId TEXT NOT NULL,name TEXT NOT NULL,points INTEGER NOT NULL CHECK(points>=0),PRIMARY KEY(source,userId));
      CREATE TABLE ledger(source TEXT NOT NULL,session TEXT NOT NULL,eventId TEXT NOT NULL,delta INTEGER NOT NULL,PRIMARY KEY(source,session,eventId),FOREIGN KEY(source,session,eventId) REFERENCES events(source,session,id));
      CREATE TABLE totals(source TEXT NOT NULL,session TEXT NOT NULL,likes INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(source,session));
      CREATE INDEX recent_events ON events(source,session,timestamp DESC);
      CREATE INDEX top_balances ON balances(source,points DESC,userId);`);
    if(version<2)db.exec(`
      CREATE TABLE engagement(source TEXT NOT NULL,session TEXT NOT NULL,userId TEXT NOT NULL,name TEXT NOT NULL,likes INTEGER NOT NULL CHECK(likes>=0),diamonds INTEGER NOT NULL CHECK(diamonds>=0),PRIMARY KEY(source,session,userId));
      INSERT INTO engagement
        SELECT source,session,userId,MAX(CASE WHEN position=1 THEN name END),
          SUM(CASE WHEN kind='like' THEN amount ELSE 0 END),SUM(CASE WHEN kind='gift' THEN amount ELSE 0 END)
        FROM (SELECT *,ROW_NUMBER() OVER(PARTITION BY source,session,userId ORDER BY timestamp DESC,rowid DESC) AS position FROM events)
        GROUP BY source,session,userId HAVING SUM(CASE WHEN kind IN ('like','gift') THEN 1 ELSE 0 END)>0;
      CREATE INDEX engagement_likes ON engagement(source,session,likes DESC,userId);
      CREATE INDEX engagement_diamonds ON engagement(source,session,diamonds DESC,userId);
      CREATE INDEX chat_events ON events(source,session,kind,timestamp DESC);
      PRAGMA user_version=2;`);
    if(version<3)db.exec(`
      CREATE TABLE game_commands(
        source TEXT NOT NULL,commandId TEXT NOT NULL,session TEXT NOT NULL,userId TEXT NOT NULL,
        game TEXT NOT NULL,stake INTEGER NOT NULL CHECK(stake>0),policy TEXT NOT NULL,
        result TEXT NOT NULL,createdAt INTEGER NOT NULL,
        PRIMARY KEY(source,commandId),FOREIGN KEY(source,userId) REFERENCES balances(source,userId));
      CREATE TABLE game_movements(
        source TEXT NOT NULL,commandId TEXT NOT NULL,kind TEXT NOT NULL CHECK(kind IN ('stake','reward')),
        delta INTEGER NOT NULL CHECK((kind='stake' AND delta<0) OR (kind='reward' AND delta>=0)),
        PRIMARY KEY(source,commandId,kind),FOREIGN KEY(source,commandId) REFERENCES game_commands(source,commandId));
      CREATE INDEX recent_games ON game_commands(source,session,createdAt DESC);
      PRAGMA user_version=3;`);
    if(version<4)db.exec(`
      CREATE TABLE command_definitions(id TEXT PRIMARY KEY,trigger TEXT NOT NULL UNIQUE COLLATE NOCASE,name TEXT NOT NULL,action TEXT NOT NULL,response TEXT NOT NULL,cost INTEGER NOT NULL CHECK(cost>=0),cooldown INTEGER NOT NULL CHECK(cooldown>=0),enabled INTEGER NOT NULL CHECK(enabled IN (0,1)));
      CREATE TABLE command_receipts(source TEXT NOT NULL,session TEXT NOT NULL,eventId TEXT NOT NULL,result TEXT NOT NULL,createdAt INTEGER NOT NULL,PRIMARY KEY(source,session,eventId),FOREIGN KEY(source,session,eventId) REFERENCES events(source,session,id));
      CREATE TABLE command_movements(source TEXT NOT NULL,session TEXT NOT NULL,eventId TEXT NOT NULL,userId TEXT NOT NULL,delta INTEGER NOT NULL CHECK(delta<0),PRIMARY KEY(source,session,eventId),FOREIGN KEY(source,session,eventId) REFERENCES command_receipts(source,session,eventId));
      CREATE TABLE command_cooldowns(source TEXT NOT NULL,userId TEXT NOT NULL,commandId TEXT NOT NULL,lastAt INTEGER NOT NULL,PRIMARY KEY(source,userId,commandId));
      CREATE INDEX recent_command_receipts ON command_receipts(source,createdAt DESC);
      INSERT INTO command_definitions VALUES
      ('builtin-puntos','!puntos','Consultar puntos','points','{usuario}, tienes {puntos} puntos.',0,5,1),
      ('builtin-score','!score','Consultar score','points','{usuario}, tienes {puntos} puntos.',0,5,1),
      ('builtin-ayuda','!ayuda','Ayuda de comandos','help','',0,10,1),
      ('builtin-spin','!spin','Girar Spin','spin','{usuario}: premio {premio}. Saldo: {puntos} puntos.',100,10,1),
      ('builtin-plinko','!plinko','Lanzar Plinko','plinko','{usuario}: premio {premio}. Saldo: {puntos} puntos.',15,7,1),
      ('builtin-777','!777','Jugar777','slots777','{usuario}: premio {premio}. Saldo: {puntos} puntos.',100,10,1);
      PRAGMA user_version=4;`);
    if(version<5)db.exec(`
      CREATE TABLE action_templates(id TEXT PRIMARY KEY,name TEXT NOT NULL,kind TEXT NOT NULL,response TEXT NOT NULL);
      ALTER TABLE command_definitions ADD COLUMN actionId TEXT REFERENCES action_templates(id);
      INSERT INTO action_templates SELECT 'action-'||id,name,action,response FROM command_definitions;
      UPDATE command_definitions SET actionId='action-'||id;
      PRAGMA user_version=5;`);
    if(version<6)db.exec(`
      CREATE TABLE event_rule_receipts(source TEXT NOT NULL,session TEXT NOT NULL,eventId TEXT NOT NULL,ruleId TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('success','skipped')),result TEXT NOT NULL,createdAt INTEGER NOT NULL,PRIMARY KEY(source,session,eventId,ruleId),FOREIGN KEY(source,session,eventId) REFERENCES events(source,session,id));
      CREATE INDEX recent_event_rules ON event_rule_receipts(source,session,createdAt DESC);
      CREATE INDEX event_rule_wait ON event_rule_receipts(source,session,ruleId,createdAt DESC) WHERE status='success';
      PRAGMA user_version=6;`);
    if(version<7)db.exec(`
      CREATE TABLE manual_point_adjustments(
        source TEXT NOT NULL,id TEXT NOT NULL,userId TEXT NOT NULL,
        delta INTEGER NOT NULL CHECK(delta!=0),reason TEXT NOT NULL,
        balanceBefore INTEGER NOT NULL CHECK(balanceBefore>=0),balanceAfter INTEGER NOT NULL CHECK(balanceAfter>=0),createdAt INTEGER NOT NULL,
        PRIMARY KEY(source,id),FOREIGN KEY(source,userId) REFERENCES balances(source,userId),CHECK(balanceAfter=balanceBefore+delta));
      CREATE INDEX community_adjustments ON manual_point_adjustments(source,userId,createdAt DESC);
      CREATE INDEX community_events ON events(source,userId,timestamp DESC);
      CREATE INDEX community_commands ON command_movements(source,userId);
      CREATE INDEX community_games ON game_commands(source,userId,createdAt DESC);
      PRAGMA user_version=7;`);
    db.exec('COMMIT');
  } catch(e){db.exec('ROLLBACK');throw e;}
}
