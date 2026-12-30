
// Load the separate editor only when explicitly requested.
(()=>{'use strict';const targetOrigin=location.protocol==='file:'?'*':location.origin;let panel=null,loaded=false;const settings=()=>JSON.parse(document.getElementById('streamnest-config').textContent).base;
function show(open){if(!panel){if(!open)return;panel=document.createElement('iframe');panel.id='streamnest-editor-window';panel.title='Editor de notificaciones';panel.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:2147483647;background:#101018;';panel.src=new URL('/notifications/editor.html?overlayEditor=1',document.baseURI).href;panel.addEventListener('load',()=>{loaded=true;panel.contentWindow.postMessage({type:'streamnest-open-design',config:settings()},targetOrigin)});document.body.append(panel)}panel.hidden=!open;if(open){if(loaded)panel.contentWindow.postMessage({type:'streamnest-open-editor'},targetOrigin);panel.focus()}else window.focus()}
window.addEventListener('keydown',e=>{if(e.ctrlKey&&e.shiftKey&&!e.altKey&&!e.metaKey&&(e.code==='KeyE'||String(e.key).toLowerCase()==='e')){e.preventDefault();if(!e.repeat)show(!panel||panel.hidden)}},true);
window.addEventListener('message',e=>{if(panel&&e.source===panel.contentWindow&&e.origin===(location.protocol==='file:'?'null':location.origin)&&e.data?.type==='streamnest-close-editor')show(false)});
})();
