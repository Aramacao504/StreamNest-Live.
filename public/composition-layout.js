// Pure layer operations shared with tests. No DOM, transport or saved data access.
const clone=value=>JSON.parse(JSON.stringify(value));
const clamp=(value,min,max)=>Math.max(min,Math.min(max,Math.round(value)));
export function duplicateLayer(layers,id,newId){
 if(!Array.isArray(layers)||layers.length>=20)throw Error('La composición admite hasta 20 capas.');
 const index=layers.findIndex(layer=>layer.id===id);
 if(index<0||typeof newId!=='string'||!/^layer-[a-zA-Z0-9-]{1,80}$/.test(newId)||layers.some(layer=>layer.id===newId))throw Error('No se pudo identificar la capa para duplicarla.');
 if(![layers[index].x,layers[index].y].every(Number.isFinite))throw Error('Revisa la posición de la capa antes de duplicarla.');
 const next=clone(layers),layer=clone(layers[index]);
 layer.id=newId;
 // A layer title may be someone's real name. Never truncate it to add a suffix.
 if((layer.name+' · copia').length<=80)layer.name+=' · copia';
 layer.x=clamp(layer.x+20,-1920,1920);layer.y=clamp(layer.y+20,-1080,1080);
 next.splice(index+1,0,layer);return {layers:next,selected:newId};
}
export function alignLayer(layer,canvas,alignment){
 const {x,y,width,height,rotation}=layer;
 if(![x,y,width,height,rotation,canvas?.width,canvas?.height].every(Number.isFinite)||width<20||height<20||canvas.width<100||canvas.width>1920||canvas.height<100||canvas.height>1080)throw Error('Revisa el tamaño del lienzo y las medidas de la capa antes de alinearla.');
 if(!['left','center-x','right','top','center-y','bottom'].includes(alignment))throw Error('Elige una alineación válida.');
 const angle=rotation*Math.PI/180,c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
 const halfWidth=(width*c+height*s)/2,halfHeight=(width*s+height*c)/2;
 let nextX=x,nextY=y;
 if(alignment==='left')nextX=halfWidth-width/2;
 if(alignment==='center-x')nextX=(canvas.width-width)/2;
 if(alignment==='right')nextX=canvas.width-halfWidth-width/2;
 if(alignment==='top')nextY=halfHeight-height/2;
 if(alignment==='center-y')nextY=(canvas.height-height)/2;
 if(alignment==='bottom')nextY=canvas.height-halfHeight-height/2;
 return {x:clamp(nextX,-1920,1920),y:clamp(nextY,-1080,1080)};
}
