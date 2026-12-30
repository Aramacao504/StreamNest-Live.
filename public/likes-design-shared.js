const HX=/^#[0-9a-f]{6}$/i,O=a=>a.map(x=>Array.isArray(x)?x:[x,x]);
const R=(k,l,min,max,u,d,s=1,x)=>({t:'r',k,l,min,max,u,d,s,...x}),C=(k,l,d)=>({t:'c',k,l,d}),T=(k,l,d,x)=>({t:'x',k,l,d,...x}),G=(k,l,d,x)=>({t:'g',k,l,d,...x}),Sg=(k,l,o,d)=>({t:'s',k,l,o:O(o),d}),Se=(k,l,o,d)=>({t:'e',k,l,o:O(o),d});
const TIPOS=['fantasma','bruja','calavera','calabaza','murcielago','gato','copo','estrella','regalo','catrina'];
const EMO={fantasma:'👻',bruja:'🧙',calavera:'💀',calabaza:'🎃',murcielago:'🦇',gato:'🐈‍⬛',copo:'❄️',estrella:'⭐',regalo:'🎁'};
const AD=[
['personaje','Personaje flotante','Pasa por delante y por detrás de la barra','gen',[Se('tipo','Personaje',TIPOS,'fantasma'),R('tam','Tamaño',12,40,'px',22)]],
['luces','Luces navideñas','Guirnalda con focos que titilan','nav',[R('focos','Focos por tramo',2,6,'',4)]],
['baston','Relleno bastón de caramelo','Franjas diagonales en la barra','nav',[C('color','Color de franja','#e63946')]],
['nieve','Nieve en la barra','Copos que caen dentro de la barra','nav',[R('cant','Cantidad',3,30,'',9)]],
['gorrito','Gorrito de Santa','Sobre el corazón','nav',[]],
['destello','Destello en la punta','Brillo donde termina el relleno','gen',[]],
['pop','Pop del corazón','El corazón salta al subir los likes','gen',[]],
['telarana','Telarañas en las esquinas','Decoración de Halloween','hal',[]],
['murcielagos','Murciélagos volando','Cruzan la barra de lado a lado','hal',[R('cant','Cantidad',1,8,'',3)]],
['slime','Gotas de slime','Gotean desde el borde','hal',[R('cant','Cantidad',1,10,'',4)]],
['brasas','Brasas que suben','Partículas cálidas','hal',[R('cant','Cantidad',3,30,'',10)]],
['estrellas','Estrellitas titilantes','Destellos sobre la barra','gen',[R('cant','Cantidad',3,20,'',8)]],
['aura','Aura brillante','Resplandor en el borde','gen',[]],['papel','Papel picado','Banderines de colores que se mecen','mue',[R('cant','Banderines',5,14,'',9)]],['cempasuchil','Flores de cempasúchil','Flores alrededor de la barra','mue',[R('cant','Cantidad',3,16,'',7)]],['velas','Velas encendidas','Con llama que parpadea','mue',[R('cant','Cantidad',1,4,'',2)]]];
const OR={inicio:'#ff4500',principal:'#ff7a14',final:'#ffb066',corazon:'#ff7a14',meta:'#b7ff3c',fondo:'#0a0812',borde:'#ff7a14'};
const NV={inicio:'#0a865d',principal:'#3bd69b',final:'#e63946',corazon:'#e63946',meta:'#75e0a1',fondo:'#051d19',borde:'#8fe5b8'};
const TH={predeterminada:{n:'Predeterminada',ad:[],p:OR,em:''},halloween:{n:'Halloween',ad:['personaje','murcielagos','telarana','slime'],p:OR,em:'🎃 ',tipo:'fantasma'},navidad:{n:'Navidad',ad:['luces','nieve','baston','gorrito','destello','personaje','pop'],p:NV,em:'🎄 ',tipo:'copo'},muertos:{n:'Día de Muertos',ad:['personaje','papel','cempasuchil','velas','destello','estrellas'],p:{inicio:'#ff2e88',principal:'#ff9f1c',final:'#ffd23f',corazon:'#ff9f1c',meta:'#2ec4b6',fondo:'#1a0a2b',borde:'#ff9f1c'},em:'🌼 ',tipo:'catrina'}};
const SC={
likes:{n:'Barra de likes',url:'http://127.0.0.1:3210/overlay/likes',tabs:[
{id:'dis',l:'Diseño',i:'lay',g:[{t:'Estilo',f:[Sg('diseno','Estilo de la barra',[['original','Original'],['plano','Plano'],['neon','Neón'],['tarjeta','Tarjeta']],'original')]},{t:'Tamaño y forma',f:[R('largo','Largo',160,1600,'px',420),R('alto','Alto',30,500,'px',40),R('radio','Redondeo',0,999,'px',999),R('grosor','Grosor de la pista',2,40,'px',4),R('zoom','Escala',.5,4,'×',1,.05)]}]},
{id:'col',l:'Colores',i:'pal',g:[{t:'Tema',f:[{t:'th'}]},{t:'Barra de progreso',f:[C('inicio','Inicio','#ff4500'),C('principal','Principal','#ff7a14'),C('final','Final','#ffb066'),C('meta','Al cumplir la meta','#b7ff3c')]},{t:'Contenedor',f:[C('fondo','Fondo','#0a0812'),R('opac','Opacidad del fondo',0,100,'%',92),C('borde','Borde','#ff7a14')]},{t:'Elementos',f:[C('corazon','Corazón','#ff7a14'),C('texto','Texto','#ffffff'),C('pista','Pista','#ffffff')]}]},
{id:'txt',l:'Textos',i:'typ',g:[{t:'Título',f:[T('titulo','Texto del título','Like Goal',{desc:'Aparece arriba a la izquierda de la barra.'}),R('fuente','Tamaño del texto',8,36,'px',12),R('tcorazon','Tamaño del corazón',10,64,'px',18)]}]},
{id:'ado',l:'Adornos',i:'spk',g:[{t:'Mis imágenes (PNG)',f:[{t:'imgs'}]},{t:'Adornos incluidos',f:[{t:'ad'}]}]},
{id:'cal',l:'Fechas',i:'cal',g:[{t:'Cambio automático por fecha',f:[{t:'cal'}]}]},
{id:'met',l:'Meta',i:'tgt',g:[{t:'Meta',f:[R('paso','Likes por meta',1000,100000,'',15000,500),G('sig','Empezar la siguiente al completar',true)]},{t:'Efectos',f:[G('animacion','Animaciones',true,{desc:'Latido del corazón y adornos en movimiento.'}),G('confeti','Confeti al cumplir la meta',true,{nuevo:1}),R('fiesta','Duración de la celebración',1,15,'s',4.5,.5,{nuevo:1})]}]},
{id:'adv',l:'Avanzado',i:'sld',g:[{t:'Posición',f:[R('x','Horizontal',0,100,'%',50),R('y','Vertical',0,1600,'px',20)]},{t:'Fuente para OBS',f:[{t:'url'}]},{t:'Configuración',f:[{t:'btns'}]}]}]},
notif:{n:'Notificaciones',url:'http://127.0.0.1:3210/overlay/notifications',tabs:[
{id:'dis',l:'Diseño',i:'lay',g:[{t:'Estilo',f:[Se('tema','Tema',[['hal','Halloween'],['mue','Día de Muertos'],['nav','Navidad'],['sen','Sencillo']],'hal'),Sg('pos','Posición en pantalla',['Arriba','Centro','Abajo'],'Abajo'),R('escala','Escala',.5,3,'×',1,.05)]},{t:'Colores',f:[C('fondo','Fondo','#1c1026'),C('borde','Borde','#ff6a00'),C('acento','Cantidad destacada','#b7ff3c')]}]},
{id:'men',l:'Mensajes',i:'msg',g:[{t:'Aviso de puntos',f:[T('titulo','Título','¡Tus puntos!'),T('plantilla','Mensaje','{usuario} tiene {puntos} puntos',{desc:'Variables: {usuario} y {puntos}.'}),R('dur','Duración en pantalla',2,15,'s',5)]},{t:'Texto',f:[Se('fuente','Fuente',['Rajdhani','Anton','Bangers','Barlow','Bebas','Oswald','Poppins','Inter'],'Rajdhani'),R('tam','Tamaño',12,40,'px',20)]}]},
{id:'dec',l:'Decoración',i:'spk',g:[{t:'Elementos',f:[G('calabaza','Calabaza de fondo',true),G('arana','Araña colgando',true),G('murc','Murciélagos',true)]},{t:'Mis imágenes (PNG)',f:[{t:'imgs'}]}]},
{id:'son',l:'Sonido',i:'vol',g:[{t:'Sonido',f:[G('sonido','Reproducir sonido',true),Se('tono','Sonido',['Moneda','Campana','Ninguno'],'Moneda'),R('vol','Volumen',0,100,'%',60)]}]},
{id:'adv',l:'Avanzado',i:'sld',g:[{t:'Fuente para OBS',f:[{t:'url'}]},{t:'Configuración',f:[{t:'btns'}]}]}]}};
const flat=s=>SC[s].tabs.flatMap(t=>t.g.flatMap(g=>g.f));
const MES=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'],MESL=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const defAuto=()=>({on:true,fb:'predeterminada',rules:[{th:'halloween',dm:10,dd:15,hm:10,hd:31,on:true},{th:'muertos',dm:11,dd:1,hm:11,hd:3,on:true},{th:'navidad',dm:12,dd:1,hm:1,hd:6,on:true}]});
const init=s=>{const o={imgs:[]};flat(s).forEach(f=>{if(f.k)o[f.k]=f.d});if(s==='likes'){o.tema='predeterminada';o.profiles={};o.ed={};o.simd='';o.auto=defAuto();o.ad={};AD.forEach(a=>{const p={on:false};a[4].forEach(f=>p[f.k]=f.d);o.ad[a[0]]=p})}return o};
const PK=['diseno','largo','alto','radio','grosor','zoom','inicio','principal','final','meta','fondo','opac','borde','corazon','texto','pista','titulo','fuente','tcorazon','ad','imgs'],cl=o=>JSON.parse(JSON.stringify(o)),mdn=d=>(d.getMonth()+1)*100+d.getDate();
function preset(id){const b=init('likes'),t=TH[id],n={};PK.forEach(k=>n[k]=cl(b[k]));Object.assign(n,t.p);AD.forEach(a=>n.ad[a[0]].on=t.ad.includes(a[0]));if(t.tipo)n.ad.personaje.tipo=t.tipo;return n}

export {init,preset,TH};
export function currentDesign(value,preview=false,now=new Date()){
 const out={...value},calendar=out.auto;
 if(calendar?.on){let month,day;if(preview&&out.simd){[month,day]=out.simd.slice(5).split('-').map(Number);}else{const parts=new Intl.DateTimeFormat('en-US',{month:'numeric',day:'numeric'}).formatToParts(now);month=Number(parts.find(p=>p.type==='month').value);day=Number(parts.find(p=>p.type==='day').value);}
 const date=month*100+day;let theme=calendar.fb;for(const rule of calendar.rules){const start=rule.dm*100+rule.dd,end=rule.hm*100+rule.hd;if(rule.on&&(start<=end?date>=start&&date<=end:date>=start||date<=end)){theme=rule.th;break;}}
 if(theme!==out.tema){Object.assign(out,out.profiles[theme]||preset(theme));out.tema=theme;}
 }return out;
}
export function migrateDesign(state){const out=init('likes'),a=state.likesAppearance,c=state.config;Object.assign(out,{titulo:a.title,largo:a.width,alto:a.height,zoom:c.scale,principal:c.accent,inicio:c.accent,final:c.accent,corazon:c.accent,fondo:a.background,texto:a.text,borde:a.border,opac:a.opacity,fuente:a.fontSize,radio:a.shape==='pill'?999:a.shape==='soft'?12:0,paso:c.goal,animacion:c.motion,confeti:a.celebrate,fontFamily:a.font,showHeart:a.heart,showPercent:a.percent,showGhost:a.ghost});out.auto.on=false;out.ad.personaje.on=a.ghost;return out;}
