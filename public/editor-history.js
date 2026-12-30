export function createHistory({limit=24,bytes=32*1024*1024}={}){
 let states=[],index=-1,lastKey=null,lastAt=0;
 const trim=()=>{while(states.length>2&&(states.length>limit||states.reduce((n,s)=>n+s.length*2,0)>bytes)){states.shift();index--;}};
 return {reset(value){states=[JSON.stringify(value)];index=0;lastKey=null;},commit(value,key=null,now=Date.now()){const text=JSON.stringify(value);if(text===states[index])return false;states.length=index+1;if(key&&key===lastKey&&now-lastAt<450&&index>0)states[index]=text;else{states.push(text);index++;}lastKey=key;lastAt=now;trim();return true;},undo(){if(index<=0)return null;lastKey=null;return JSON.parse(states[--index]);},redo(){if(index>=states.length-1)return null;lastKey=null;return JSON.parse(states[++index]);},get canUndo(){return index>0;},get canRedo(){return index<states.length-1;}};
}
