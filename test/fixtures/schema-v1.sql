-- Esquema de la entrega 0.1, congelado para probar actualizaciones reales.
CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
CREATE TABLE sessions(source TEXT PRIMARY KEY,id TEXT NOT NULL);
CREATE TABLE events(source TEXT NOT NULL,session TEXT NOT NULL,id TEXT NOT NULL,kind TEXT NOT NULL,userId TEXT NOT NULL,name TEXT NOT NULL,amount INTEGER NOT NULL,text TEXT NOT NULL,timestamp INTEGER NOT NULL,PRIMARY KEY(source,session,id));
CREATE TABLE balances(source TEXT NOT NULL,userId TEXT NOT NULL,name TEXT NOT NULL,points INTEGER NOT NULL CHECK(points>=0),PRIMARY KEY(source,userId));
CREATE TABLE ledger(source TEXT NOT NULL,session TEXT NOT NULL,eventId TEXT NOT NULL,delta INTEGER NOT NULL,PRIMARY KEY(source,session,eventId),FOREIGN KEY(source,session,eventId) REFERENCES events(source,session,id));
CREATE TABLE totals(source TEXT NOT NULL,session TEXT NOT NULL,likes INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(source,session));
CREATE INDEX recent_events ON events(source,session,timestamp DESC);
CREATE INDEX top_balances ON balances(source,points DESC,userId);
PRAGMA user_version=1;
