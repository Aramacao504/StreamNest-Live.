const countdownRoot=document.getElementById('countdownOverlay'),countdownTitle=document.getElementById('countdownTitle'),countdownDigits=document.getElementById('countdownDigits'),countdownCaption=document.getElementById('countdownState');let countdownState=null,countdownFitPending=false,countdownFitKey='';
function timerText(milliseconds){const seconds=Math.max(0,Math.ceil(milliseconds/1000)),hours=Math.floor(seconds/3600),minutes=Math.floor(seconds%3600/60),rest=seconds%60;return (hours?String(hours).padStart(2,'0')+':':'')+String(minutes).padStart(2,'0')+':'+String(rest).padStart(2,'0');}
function fitCountdown(){
 countdownFitPending=false;const width=document.documentElement.clientWidth,height=document.documentElement.clientHeight;if(!width||!height)return;
 countdownRoot.style.transform='none';countdownRoot.style.padding=Math.min(20,Math.max(4,height*.05))+'px';
 let titleSize=Math.min(36,Math.max(18,width*.04)),digitSize=Math.min(104,Math.max(44,width*.14)),captionSize=16;
 const applySizes=()=>{countdownTitle.style.fontSize=titleSize+'px';countdownDigits.style.fontSize=digitSize+'px';countdownCaption.style.fontSize=captionSize+'px';};applySizes();
 // Resize the full text, never slice Unicode names or split emoji sequences.
 for(let pass=0;pass<24;pass++){
  const tooTall=countdownRoot.getBoundingClientRect().height>height-2,tooWide=countdownDigits.scrollWidth>countdownDigits.clientWidth;
  if(!tooTall&&!tooWide)break;
  if(tooTall&&titleSize>10)titleSize=Math.max(10,titleSize-2);
  else{digitSize=Math.max(20,digitSize-4);captionSize=Math.max(10,captionSize-1);}
  if(tooWide)digitSize=Math.max(20,digitSize-4);applySizes();
 }
 // Very small browser sources retain all text by scaling the complete layout.
 const actualHeight=countdownRoot.getBoundingClientRect().height,contentWidth=Math.max(countdownTitle.scrollWidth,countdownDigits.scrollWidth,countdownCaption.scrollWidth),innerWidth=countdownRoot.clientWidth-parseFloat(getComputedStyle(countdownRoot).paddingLeft)*2;
 const scale=Math.min(1,(height-2)/Math.max(1,actualHeight),innerWidth/Math.max(1,contentWidth));if(scale<1)countdownRoot.style.transform='scale('+Math.max(.01,scale)+')';
}
function scheduleCountdownFit(){if(countdownFitPending)return;countdownFitPending=true;requestAnimationFrame(fitCountdown);}
const countdownFonts={original:"'Inter','Segoe UI','Segoe UI Symbol','Cambria Math','Segoe UI Historic','Segoe UI Emoji',sans-serif",rajdhani:"StreamNestRajdhani,'Segoe UI','Segoe UI Symbol','Segoe UI Emoji',sans-serif",arialblack:"'Arial Black','Segoe UI Black','Segoe UI Symbol','Segoe UI Emoji',sans-serif",impact:"Impact,'Arial Narrow','Segoe UI Symbol','Segoe UI Emoji',sans-serif",consolas:"Consolas,'Courier New','Segoe UI Symbol','Segoe UI Emoji',monospace"};let countdownLook='';
function styleCountdown(s){const look=[s.font,s.titleColor,s.background,s.backgroundOpacity].join('|');if(look===countdownLook)return;countdownLook=look;
 countdownRoot.style.fontFamily=countdownFonts[s.font]||countdownFonts.original;countdownTitle.style.color=s.titleColor||'#f2f2f4';countdownCaption.style.color=s.titleColor||'#f2f2f4';
 const hex=/^#[0-9a-f]{6}$/i.test(s.background||'')?s.background:'#100d16',alpha=Math.max(0,Math.min(100,Number(s.backgroundOpacity)||0))/100;
 countdownRoot.style.backgroundColor=alpha?'rgba('+parseInt(hex.slice(1,3),16)+','+parseInt(hex.slice(3,5),16)+','+parseInt(hex.slice(5,7),16)+','+alpha+')':'transparent';countdownRoot.dataset.panel=String(alpha>0);countdownFitKey='';}
function drawCountdown(){if(!countdownState)return;styleCountdown(countdownState);const remaining=countdownState.status==='running'&&countdownState.deadline!==null?Math.max(0,countdownState.deadline-Date.now()):countdownState.remainingMs,digits=timerText(remaining),added=countdownState.lastAdd&&Date.now()-countdownState.lastAdd.at<4000&&remaining>0?countdownState.lastAdd:null,caption=remaining<=0?'Tiempo terminado':countdownState.status==='paused'?'En pausa':added?'+'+added.seconds+' s · '+added.name:'';countdownCaption.dataset.added=String(Boolean(added)&&countdownState.status!=='paused');if(countdownTitle.textContent!==countdownState.title)countdownTitle.textContent=countdownState.title;if(countdownDigits.textContent!==digits)countdownDigits.textContent=digits;if(countdownCaption.textContent!==caption)countdownCaption.textContent=caption;countdownRoot.style.setProperty('--timer-color',countdownState.color);const key=countdownState.title+'\n'+digits.length+'\n'+caption;if(key!==countdownFitKey){countdownFitKey=key;scheduleCountdownFit();}}
window.streamnestSubscribe(state=>{countdownState=state.countdown;drawCountdown();},connected=>{countdownRoot.dataset.connected=String(connected);});
const countdownResize=new ResizeObserver(scheduleCountdownFit);countdownResize.observe(document.documentElement);document.fonts?.ready.then(scheduleCountdownFit);
const countdownTick=setInterval(drawCountdown,250);addEventListener('pagehide',()=>{clearInterval(countdownTick);countdownResize.disconnect();},{once:true});
