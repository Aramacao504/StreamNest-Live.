function notificationPage(){const active=document.body.dataset.page==='notifications',frame=el('notificationEditor');if(active&&frame.getAttribute('src')==='about:blank')frame.src='/notifications/editor.html';else if(!active&&frame.getAttribute('src')!=='about:blank')frame.src='about:blank';}
addEventListener('hashchange',notificationPage);notificationPage();
el('copyNotifications').onclick=async()=>{const url=location.origin+'/overlay/notifications';try{await navigator.clipboard.writeText(url);el('notificationCopyStatus').textContent='Enlace de Notificaciones copiado. Usa 800 × 600 píxeles como tamaño inicial.';notice('Enlace de Notificaciones copiado · 800 × 600 px iniciales.');}catch{notice('Enlace de Notificaciones: '+url+' · 800 × 600 px iniciales.');}};
const notificationFrame=el('notificationEditor'),notificationToggle=el('openNotificationEditor');
notificationToggle.setAttribute('aria-controls','notificationEditor');
notificationToggle.setAttribute('aria-expanded','false');
notificationFrame.addEventListener('load',()=>{notificationToggle.disabled=notificationFrame.getAttribute('src')==='about:blank';if(!notificationToggle.disabled)notificationFrame.contentWindow.postMessage({type:'streamnest-notification-editor-status'},location.origin);});
addEventListener('message',event=>{if(event.source!==notificationFrame.contentWindow||event.origin!==location.origin||event.data?.type!=='streamnest-notification-editor-state'||typeof event.data.open!=='boolean')return;notificationToggle.setAttribute('aria-expanded',String(event.data.open));notificationToggle.textContent=event.data.open?'Ocultar controles':'Mostrar controles';});
notificationToggle.onclick=()=>notificationFrame.contentWindow.postMessage({type:'streamnest-toggle-notification-editor'},location.origin);
