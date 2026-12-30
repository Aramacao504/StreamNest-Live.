const $=selector=>document.querySelector(selector);
function art(n){const pieces=[
'<path d="M12 24H65L61 40C45 52 40 67 37 83H17C23 62 32 45 44 38H10Z" fill="url(#red)" stroke="#592218" stroke-width="4"/><path d="M12 24H65L61 40C45 52 40 67 37 83H17C23 62 32 45 44 38H10Z" fill="url(#red)" stroke="#fff0b1" stroke-width="2"/><path d="M16 28H60" stroke="#ffae8b" stroke-width="2"/>',
'<path d="M9 40L23 22H53L68 40L38 79Z" fill="#257fad" stroke="#17394c" stroke-width="2"/><path d="M9 40H68L38 79L25 40L23 22L38 40L53 22L50 40L38 79" fill="none" stroke="#b6f6ff" stroke-width="2"/><path d="M23 22H53L50 40H25Z" fill="#93e4fa"/>',
'<path d="M18 66C30 55 18 34 33 30V23H43V30C58 34 47 56 60 66Z" fill="url(#gold)" stroke="#694011" stroke-width="2"/><path d="M16 66H62V72H16Z" fill="url(#gold)" stroke="#694011"/><circle cx="39" cy="77" r="5" fill="#b58225"/><path d="M31 37L28 57" stroke="#fff4b3" stroke-width="3"/>',
'<path d="M39 20L48 39L69 42L54 57L58 78L39 68L20 78L24 57L9 42L30 39Z" fill="url(#gold)" stroke="#925417" stroke-width="2"/><path d="M39 26L39 58L16 44L32 42Z" fill="#fff4af" opacity=".6"/>',
'<path d="M22 57Q25 25 46 25Q42 49 49 59" fill="none" stroke="#406a22" stroke-width="3"/><path d="M42 25Q61 15 64 32Q50 39 42 25" fill="#4d9026" stroke="#294918"/><circle cx="23" cy="64" r="16" fill="url(#red)" stroke="#651b19" stroke-width="2"/><circle cx="51" cy="67" r="16" fill="url(#red)" stroke="#651b19" stroke-width="2"/><ellipse cx="18" cy="58" rx="5" ry="3" fill="#ffc7a0" opacity=".8"/><ellipse cx="46" cy="61" rx="5" ry="3" fill="#ffc7a0" opacity=".8"/>',
'<path d="M12 64C6 48 25 28 43 33L64 38C77 52 57 74 40 76Z" fill="url(#gold)" stroke="#ab7913" stroke-width="2"/><path d="M42 33Q51 18 64 27Q60 41 42 33" fill="#4c832a" stroke="#2b5016"/><path d="M18 53Q26 39 40 40" fill="none" stroke="#fff5ac" stroke-width="4"/>'
];return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 78 100" aria-hidden="true"><defs><linearGradient id="red" x2=".3" y2="1"><stop stop-color="#f56740"/><stop offset=".45" stop-color="#d82b20"/><stop offset="1" stop-color="#8a1113"/></linearGradient><linearGradient id="gold" x2=".6" y2="1"><stop stop-color="#fff6b1"/><stop offset=".35" stop-color="#efbd35"/><stop offset="1" stop-color="#ad6819"/></linearGradient></defs>'+pieces[n]+'</svg>';}
function cell(n){const e=document.createElement('div');e.className='symbol'+(n===0?' seven':'');e.dataset.symbol=n;e.innerHTML=art(n);const before=document.createElement('span'),after=document.createElement('span');before.innerHTML=art((n+4)%6);after.innerHTML=art((n+2)%6);before.firstChild.classList.add('peek','before');after.firstChild.classList.add('peek','after');e.append(before.firstChild,after.firstChild);return e;}


$('#notice').style.fontFamily="Arial,'Segoe UI','Segoe UI Symbol','Cambria Math','Segoe UI Historic','Segoe UI Emoji',sans-serif";
const lamps=$('.casino-lights');let lampIndex=0;function bulb(x,y){const b=document.createElement('i');b.className='bulb';b.style.left=(x-3)+'px';b.style.top=(y-3)+'px';b.style.setProperty('--i',lampIndex++);lamps.append(b)}

for(let x=57;x<=315;x+=24){bulb(x,39);bulb(x,177)}for(let y=67;y<=155;y+=18){bulb(35,y);bulb(334,y)}
function celebrate(mult,jackpot=false){$('.machine').classList.toggle('jackpot',jackpot);if(mult<=1)return;const holder=$('.coins');holder.replaceChildren();const count=jackpot?26:10;for(let i=0;i<count;i++){const c=document.createElement('i');c.className='coin';c.style.setProperty('--x',((Math.random()-.5)*260)+'px');c.style.setProperty('--y',(-50-Math.random()*90)+'px');c.style.setProperty('--delay',(i*.035)+'s');holder.append(c);c.addEventListener('animationend',()=>c.remove(),{once:true})}}



let active=null,context='',mode='',session='',motion=true,generation=0,currentSlotsPolicy=null;
function applySlotsPolicy(policy){
  const stake=Number(policy?.stake),triples=policy?.triples,pair=Number(policy?.pair??1);
  if(!Number.isSafeInteger(stake)||stake<1||!Array.isArray(triples)||triples.length!==6||!triples.every(n=>Number.isSafeInteger(n)&&n>=0))return;
  const maximum=Math.max(pair,...triples);$('.foot').textContent=stake.toLocaleString('es-HN')+' PUNTOS · PREMIO MÁX. ×'+maximum;
  $('#bet').textContent=stake.toLocaleString('es-HN');$('#result').textContent='Escribe !777 para jugar';$('.machine').dataset.policy=String(policy.id||'');
}
const PREVIEW=new URLSearchParams(location.search).get('preview')==='1',visualQueue=[],seen=new Set(),timers=new Map(),animations=new Set();
function wait(ms){return new Promise(resolve=>{const id=setTimeout(()=>{timers.delete(id);resolve(true);},ms);timers.set(id,resolve);});}
function setReels(reels){document.querySelectorAll('.strip').forEach((strip,i)=>{strip.replaceChildren(cell(reels[i]));strip.style.transform='translateY(0)';});}
function reset(){
  generation++;for(const [id,resolve] of timers){clearTimeout(id);resolve(false);}timers.clear();
  for(const animation of animations)animation.cancel();animations.clear();active=null;visualQueue.length=0;
  const machine=$('.machine');machine.classList.remove('spinning','win','jackpot');machine.classList.toggle('active',PREVIEW&&['simulator','tiktok'].includes(mode));
  $('.coins').replaceChildren();$('#notice').style.display='none';setReels([0,0,0]);machine.dataset.active='false';applySlotsPolicy(currentSlotsPolicy);$('#player').textContent='¡Tu turno de probar suerte!';$('#prize').textContent='—';$('#balance').textContent='—';
}
async function playNext(){
  if(active||!visualQueue.length||document.hidden)return;
  const result=visualQueue.shift(),token=generation,machine=$('.machine');active=result;
  applySlotsPolicy(result.policySnapshot||{id:result.policy,stake:result.stake,triples:[20,10,6,5,4,3],pair:1});
  $('#player').textContent=result.name;$('#bet').textContent=Number(result.stake).toLocaleString('es-HN');$('#prize').textContent='—';$('#balance').textContent='—';$('#result').textContent='Girando…';
  machine.classList.add('active','spinning');machine.classList.remove('win','jackpot');$('.coins').replaceChildren();$('#notice').style.display='none';
  machine.dataset.commandId=result.commandId;machine.dataset.active='true';
  try{
    await Promise.all([...document.querySelectorAll('.strip')].map(async(strip,i)=>{
      if(!motion||typeof strip.animate!=='function'){strip.replaceChildren(cell(result.reels[i]));return;}
      strip.replaceChildren();for(let j=0;j<24+i*5;j++)strip.append(cell(Math.floor(Math.random()*6)));
      strip.append(cell(result.reels[i]));const end=(strip.children.length-1)*strip.firstElementChild.getBoundingClientRect().height;
      strip.style.transform='translateY(0)';if(!await wait(30)||generation!==token)return;
      const animation=strip.animate([{transform:'translateY(0)'},{transform:'translateY(-'+end+'px)'}],{duration:2300+i*600,easing:'cubic-bezier(.15,.6,.15,1)',fill:'forwards'});
      animations.add(animation);await animation.finished;animations.delete(animation);strip.replaceChildren(cell(result.reels[i]));animation.cancel();strip.style.transform='translateY(0)';
    }));
  }catch{if(generation!==token)return;setReels(result.reels);}
  if(generation!==token)return;
  const maximum=Math.max(Number(result.policySnapshot?.pair??1),...(result.policySnapshot?.triples||[20,10,6,5,4,3]));
  const jackpot=result.reels.every(n=>n===0)&&result.multiplier===maximum&&result.multiplier>1;
  setReels(result.reels);machine.classList.remove('spinning');celebrate(result.multiplier,jackpot);if(result.multiplier>1)machine.classList.add('win');
  machine.dataset.reels=JSON.stringify(result.reels);machine.dataset.prize=String(result.prize);
  const label=jackpot?'¡JACKPOT 777!':result.multiplier>1?'¡GANASTE! ×'+result.multiplier:result.multiplier===1?'Recuperaste tu apuesta':'Esta vez no hubo premio';
  const name=document.createElement('small'),message=document.createElement('b');name.textContent=result.name;message.textContent=label+' · Premio: '+result.prize+' puntos · Saldo al cerrar: '+result.balanceAfter;
  $('#notice').replaceChildren(name,message);$('#notice').style.display='block';$('#prize').textContent=Number(result.prize).toLocaleString('es-HN');$('#balance').textContent=Number(result.balanceAfter).toLocaleString('es-HN');$('#result').textContent=label;
  if(!await wait(4000)||generation!==token)return;
  active=null;machine.dataset.active='false';$('#notice').style.display='none';machine.classList.remove('win','jackpot');$('.coins').replaceChildren();
  if(visualQueue.length)playNext();else{applySlotsPolicy(currentSlotsPolicy);machine.classList.toggle('active',PREVIEW&&['simulator','tiktok'].includes(mode));}
}
window.streamnestSubscribe(state=>{
  const look=state.gameAppearance?.slots777;if(look)$('.machine').style.filter=look.hue?'hue-rotate('+look.hue+'deg)':'';
  mode=state.mode;session=state.session;motion=state.config.motion;currentSlotsPolicy=state.gamePolicy?.slots777||{id:'slots777-demo-v1',stake:100,triples:[20,10,6,5,4,3],pair:1};if(!active)applySlotsPolicy(currentSlotsPolicy);document.body.classList.toggle('no-motion',!motion);
  const next=JSON.stringify([mode,session]);if(next!==context){context=next;seen.clear();reset();}
},connected=>{if(!connected)reset();},()=>{},result=>{
  if(!['simulator','tiktok'].includes(mode)||result.source!==mode||result.session!==session||result.game!=='slots777')return;
  if(!Array.isArray(result.reels)||result.reels.length!==3||!result.reels.every(n=>Number.isInteger(n)&&n>=0&&n<6))return;
  const key=JSON.stringify([result.source,result.commandId]);if(seen.has(key))return;seen.add(key);if(seen.size>1000)seen.delete(seen.values().next().value);
  if(visualQueue.length>=5){$('.machine').dataset.dropped=String(Number($('.machine').dataset.dropped||0)+1);return;}
  visualQueue.push(result);playNext();
});
addEventListener('pagehide',reset,{once:true});document.addEventListener('visibilitychange',reset);

