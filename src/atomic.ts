import type {DatabaseSync} from 'node:sqlite';
let sequence=0;
/** Nested operations retain their rollback boundary within the event transaction. */
export function beginAtomic(db:DatabaseSync){
 const nested=db.isTransaction,name='streamnest_'+(++sequence);
 db.exec(nested?'SAVEPOINT '+name:'BEGIN IMMEDIATE');
 return {commit(){db.exec(nested?'RELEASE '+name:'COMMIT');},rollback(){db.exec(nested?'ROLLBACK TO '+name+'; RELEASE '+name:'ROLLBACK');}};
}
