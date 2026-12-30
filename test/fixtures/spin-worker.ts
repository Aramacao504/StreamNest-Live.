import {parentPort,workerData} from 'node:worker_threads';
import {Store} from '../../src/store.ts';
import {GameError,playSpin,playPlinko} from '../../src/games.ts';
const store=new Store(workerData.path);
parentPort!.once('message',()=>{
  let draws=0;
  try{
    const result=workerData.command.game==='plinko'
      ?playPlinko(store.db,workerData.command,()=>{draws++;return workerData.ticket;})
      :playSpin(store.db,workerData.command,()=>{draws++;return workerData.slot;});
    parentPort!.postMessage({result,draws});
  }
  catch(e){parentPort!.postMessage({error:e instanceof GameError?e.code:'unexpected',draws});}
  finally{store.close();}
});
parentPort!.postMessage({ready:true});
