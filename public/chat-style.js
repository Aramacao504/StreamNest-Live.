const fonts={system:'system-ui, sans-serif',inter:'StreamNestInter, system-ui, sans-serif',rajdhani:'StreamNestRajdhani, sans-serif',georgia:'Georgia, serif'};
export function applyChatStyle(v){
 if(!v)return;const box=document.querySelector('.crystal-chat-box'),s=box.style;
 s.setProperty('--chat-accent',v.accent);s.setProperty('--chat-text',v.text);s.setProperty('--chat-font',fonts[v.font]||fonts.system);s.setProperty('--chat-size',v.fontSize+'px');s.setProperty('--chat-gap',v.gap+'px');
 s.background=v.background+Math.round(v.opacity*2.55).toString(16).padStart(2,'0');s.borderRadius=v.radius+'px';s.padding=v.padding+'px';box.dataset.layout=v.layout;box.classList.toggle('uppercase-names',v.uppercase);
 document.querySelector('.header-title').textContent=v.title;document.querySelector('.cyber-chat-header-ambient').hidden=!v.header;document.querySelector('.chat-box-footer').hidden=!v.footer;
}
