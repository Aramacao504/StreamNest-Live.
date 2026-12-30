window.applyLikesAppearance=function(style,config){
 if(!style)return;const root=document.documentElement,bar=document.getElementById('barra'),wrap=document.getElementById('barra-wrapper'),scale=config.scale||1;
 document.querySelector('.tit.normal').textContent=style.title;
 const family={system:'Arial,sans-serif',rajdhani:'StreamNestRajdhani,sans-serif',inter:'StreamNestInter,sans-serif',georgia:'Georgia,serif'}[style.font];bar.style.fontFamily=family;
 bar.style.background=style.background+Math.round(style.opacity*2.55).toString(16).padStart(2,'0');bar.style.borderColor=style.border;bar.style.borderRadius={pill:'999px',soft:'12px',square:'0'}[style.shape];
 wrap.style.width=style.width/scale+'px';wrap.style.height=style.height+'px';
 const x=style.align==='left'?20:style.align==='right'?innerWidth-style.width-20:(innerWidth-style.width)/2,y=style.position==='top'?20:style.position==='bottom'?innerHeight-style.height*scale-20:(innerHeight-style.height*scale)/2;
 wrap.style.left=Math.max(0,x)/scale+'px';wrap.style.top=Math.max(0,y)/scale+'px';wrap.style.transform='none';
 document.getElementById('icono').hidden=!style.heart;document.querySelector('.ghost-orbit-container').hidden=!style.ghost;document.getElementById('porcentaje').hidden=!style.percent;
 document.querySelectorAll('.tit,.nivel').forEach(node=>{node.style.fontSize=Math.round(style.fontSize*.83)+'px';node.style.color=style.text;});document.querySelectorAll('.valor').forEach(node=>{node.style.fontSize=style.fontSize+'px';node.style.color=style.text;});
 if(!style.celebrate)bar.classList.remove('celebrando');root.style.setProperty('--naranja',config.accent);
};
