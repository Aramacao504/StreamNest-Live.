// Shared UI theme only. No overlay values, API, SQLite or account state are changed.
(()=>{
 const root=document.documentElement;
 if(!['app','likes','notifications'].includes(root.dataset.streamnestInterface))return;
 const key='streamnest-ui-theme-v1',valid=value=>['dark','light'].includes(value);
 let theme='dark';try{const stored=localStorage.getItem(key);if(valid(stored))theme=stored;}catch{}
 const send=()=>{if(root.dataset.streamnestInterface!=='app')return;for(const id of ['completeLikesMenu','notificationEditor'])document.getElementById(id)?.contentWindow?.postMessage({type:'streamnest-ui-theme',theme},location.origin);};
 function apply(value,persist=false){if(!valid(value))return;theme=value;root.dataset.deskTheme=theme;root.style.colorScheme=theme;const control=document.getElementById('deskThemeSelect');if(control)control.value=theme;if(persist)try{localStorage.setItem(key,theme);}catch{}send();}
 apply(theme);
 addEventListener('message',event=>{if(window.parent===window||event.source!==window.parent||event.origin!==location.origin||event.data?.type!=='streamnest-ui-theme')return;apply(event.data.theme);});
 addEventListener('storage',event=>{if(event.key===key&&valid(event.newValue))apply(event.newValue);});
 document.addEventListener('load',event=>{if(['completeLikesMenu','notificationEditor'].includes(event.target?.id))send();},true);
 function mount(){if(root.dataset.streamnestInterface!=='app')return;const group=document.createElement('label');group.className='desk-theme-control';group.id='deskThemeControl';const caption=document.createElement('span');caption.textContent='Apariencia';const select=document.createElement('select');select.id='deskThemeSelect';select.setAttribute('aria-label','Apariencia');for(const [value,text]of [['dark','Oscuro'],['light','Claro']]){const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option);}select.value=theme;select.onchange=()=>apply(select.value,true);group.append(caption,select);(document.querySelector('.topbar-right')||document.querySelector('.topbar')).append(group);send();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();


