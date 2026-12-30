addEventListener('error',event=>{if(event.error?.stack)console.error('STREAMNEST: '+event.error.stack);});
/* Read-only overlay transport. Every reconnect receives the authoritative snapshot. */
window.streamnestSubscribe = function (onState, onStatus = () => {}, onEvent = () => {}, onGame = () => {}, onAlertPreview = () => {}, onNotification = () => {}) {
  // Gallery thumbnails use the real renderer with the dashboard snapshot only.
  // They never connect to /ws or receive events, game results, alerts or sound.
  if(parent!==window&&new URLSearchParams(location.search).get('catalog')==='1'){
    let stopped=false;
    const reportBounds=()=>{if(stopped||typeof document==='undefined')return;const root=document.getElementById('barra-wrapper'),chat=document.querySelector('.crystal-chat-box'),ranking=document.getElementById('overlay');let nodes=root?[root,...root.querySelectorAll('*')]:chat?[...chat.querySelectorAll('.chat-message')].slice(-3):ranking?[ranking.querySelector('.head'),ranking.querySelector('.entry')||ranking.querySelector('.empty')].filter(Boolean):[];if(!nodes.length&&chat)nodes=[chat];if(!nodes.length)return;if(!root)nodes=nodes.flatMap(node=>[node,...node.querySelectorAll('*')]);const rectangles=nodes.filter(node=>{const style=getComputedStyle(node);return style.display!=='none'&&style.visibility!=='hidden'&&Number(style.opacity)!==0;}).map(node=>node.getBoundingClientRect()).filter(rect=>rect.width>0&&rect.height>0);if(!rectangles.length)return;const left=Math.max(0,Math.min(...rectangles.map(r=>r.left))-14),top=Math.max(0,Math.min(...rectangles.map(r=>r.top))-14),right=Math.min(document.documentElement.clientWidth,Math.max(...rectangles.map(r=>r.right))+14),bottom=Math.min(document.documentElement.clientHeight,Math.max(...rectangles.map(r=>r.bottom))+14);if(right>left&&bottom>top)parent.postMessage({type:'streamnest-catalog-bounds',bounds:{left,top,width:right-left,height:bottom-top}},location.origin);};
    const receive=event=>{if(stopped||event.source!==parent||event.origin!==location.origin||event.data?.type!=='streamnest-catalog-state'||!event.data.state?.config)return;onState(event.data.state);onStatus(event.data.connected===true);if(typeof requestAnimationFrame==='function')requestAnimationFrame(reportBounds);};
    addEventListener('message',receive);
    parent.postMessage({type:'streamnest-catalog-ready'},location.origin);
    const stop=()=>{stopped=true;removeEventListener('message',receive);};
    addEventListener('pagehide',stop,{once:true});return stop;
  }
  let socket, stopped=false, retry=500, timer;
  function connect() {
    socket=new WebSocket(`ws://${location.host}/ws`);
    socket.onopen=()=>{retry=500;onStatus(true);};
    socket.onmessage=event=>{try{const m=JSON.parse(event.data);if(m.type==='state')onState(m.data);else if(m.type==='event')onEvent(m.data);else if(m.type==='game')onGame(m.data);else if(m.type==='alert-preview')onAlertPreview(m.data);else if(m.type==='notification')onNotification(m.data);}catch(e){console.error('Estado inválido',e);}};
    socket.onerror=()=>socket.close();
    socket.onclose=()=>{onStatus(false);if(!stopped){timer=setTimeout(connect,retry+Math.random()*300);retry=Math.min(retry*2,10000);}};
  }
  connect();
  const stop=()=>{stopped=true;clearTimeout(timer);socket?.close();};
  addEventListener('pagehide',stop,{once:true});return stop;
};
