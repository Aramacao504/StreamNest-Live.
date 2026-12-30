// Approved raster family. All paths come from this fixed local allowlist.
export const FRAME_STYLES=[['original','Original'],['none','Sin marco'],['laurel','Laurel dorado'],['royal','Corona real'],['ruby','Rubí aprobado'],['emerald','Esmeralda'],['silver','Plata'],['bronze','Bronce']];
export const PNG_FRAMES=['laurel','royal','ruby','emerald','silver','bronze'];
export function frameImage(style){return PNG_FRAMES.includes(style)?'/frames/'+style+'-v1.png':null;}
export function rankingSize(v={}){return v.orientation==='horizontal'?{width:780,height:260}:['frameFirst','frameSecond','frameThird'].some(k=>PNG_FRAMES.includes(v[k]))?{width:240,height:640}:{width:200,height:480};}
