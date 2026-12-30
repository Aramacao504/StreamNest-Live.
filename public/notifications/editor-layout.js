// Reorganize existing controls without replacing their handlers or design values.
window.mountNotificationEditorLayout=function(editor){
 if(editor.classList.contains('f-organized'))return;
 const save=document.getElementById('fSave'),localStatus=document.getElementById('fLocalStatus'),load=document.getElementById('fLoadLocal'),status=document.getElementById('fStatus');
 const saveSection=save.closest('.f-section'),localSection=localStatus.closest('.f-section'),source=localSection.querySelector('a');
 const body=document.createElement('div');body.id='fEditorSections';body.className='f-editor-sections';body.setAttribute('aria-label','Secciones de edición');
 const sections=Array.from(editor.children).filter(node=>node.classList.contains('f-section')&&node!==localSection);
 const footer=document.createElement('footer');footer.id='fEditorSaveBar';footer.className='f-editor-savebar';footer.setAttribute('aria-label','Guardar diseño de Notificaciones');
 const actions=document.createElement('div');actions.className='f-actions';save.className='f-primary';save.textContent='Guardar notificaciones';save.type='button';actions.append(save,load);
 const scope=document.createElement('p');scope.className='f-save-scope';scope.textContent='Aplica este diseño a tu fuente de Notificaciones.';
 source.textContent='Ver fuente guardada ↗';footer.append(localStatus,actions,status,scope,source);status.hidden=!status.textContent||status.textContent===localStatus.textContent;
 const saveHeading=saveSection.querySelector('h2');if(saveHeading)saveHeading.textContent='Archivos y restauración';
 sections.forEach((section,index)=>{const heading=section.querySelector(':scope > h2');if(!heading){body.append(section);return;}
  const group=document.createElement('details');group.className='f-editor-group';group.open=index===0;const summary=document.createElement('summary');summary.textContent=heading.textContent.replace(/^\d+\s*\/\s*/,'');heading.remove();group.append(summary,section);body.append(group);
 });
 localSection.remove();editor.append(body,footer);editor.classList.add('f-organized');
 const title=editor.querySelector('.f-head h1');if(title)title.textContent='Editar notificaciones';
};
