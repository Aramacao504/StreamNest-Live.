import {mountCommandTesting} from './command-testing.js';
import './sequence-editor.js';
import {commandErrors,actionErrors} from './form-rules.js';

// Keep the existing event/economy layer; this file owns editor feedback and drafts.
const draftKey='streamnest-editor-drafts-v1';
let drafts={};
try{drafts=JSON.parse(sessionStorage.getItem(draftKey)||'{}');if(!drafts||Array.isArray(drafts)||typeof drafts!=='object')drafts={};}catch{}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function persist(){try{sessionStorage.setItem(draftKey,JSON.stringify(drafts));return true;}catch{return false;}}
const commandValue=()=>({name:el('commandName').value,trigger:el('commandTrigger').value,actionId:el('commandAction').value,cost:el('commandCost').value===''?NaN:Number(el('commandCost').value),cooldown:el('commandCooldown').value===''?NaN:Number(el('commandCooldown').value),enabled:el('commandEnabled').checked});
const actionValue=()=>({name:el('actionName').value,kind:el('actionKind').value,response:composerValue()});
const editors={};
function mount(kind,read,validate,saveId){
 const form=el(kind+'Form');form.noValidate=true;
 const status=document.createElement('p');status.className='editor-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const summary=document.createElement('div');summary.className='form-errors';summary.hidden=true;summary.tabIndex=-1;summary.setAttribute('role','alert');
 form.prepend(status,summary);
 const discard=document.createElement('button');discard.type='button';discard.className='secondary full draft-discard';discard.textContent='Descartar cambios';discard.hidden=true;el(saveId).after(discard);
 const editor={kind,form,status,summary,discard,read,validate,saveId,id:'',baseline:read(),saving:false,dirty:false};editors[kind]=editor;
 editor.update=()=>{
  editor.dirty=!same(read(),editor.baseline);discard.hidden=!editor.dirty||editor.saving;
  if(editor.saving)return;
  if(editor.dirty){drafts[kind]={id:editor.id,value:read(),baseline:editor.baseline,returnToCommand:kind==='action'&&!el('actionReturn').hidden};const stored=persist();editor.storageFailed=!stored;status.textContent=stored?'Cambios sin guardar · Borrador conservado en esta pestaña':'Cambios sin guardar · Mantén esta pestaña abierta para conservarlos';}
  else {if(drafts[kind]?.id===editor.id){delete drafts[kind];persist();}if(status.dataset.state!=='saved')status.textContent='Sin cambios pendientes';}
  status.dataset.state=editor.dirty?'dirty':'clean';
 };
 form.addEventListener('input',()=>{clearErrors(editor);editor.update();});form.addEventListener('change',()=>{clearErrors(editor);editor.update();});
 discard.onclick=()=>{delete drafts[kind+':'+editor.id];write(editor,editor.baseline);clearErrors(editor);editor.update();};
 editor.update();return editor;
}
function clearErrors(editor){editor.summary.hidden=true;editor.summary.replaceChildren();for(const node of editor.form.querySelectorAll('[aria-invalid]')){node.removeAttribute('aria-invalid');const errorId=node.id+'Error';node.setAttribute('aria-describedby',(node.getAttribute('aria-describedby')||'').split(' ').filter(id=>id&&id!==errorId).join(' '));}for(const node of editor.form.querySelectorAll('.field-error'))node.remove();}
function showErrors(editor,errors,message='Revisa estos datos para poder guardar:'){
 clearErrors(editor);const heading=document.createElement('strong');heading.textContent=message;editor.summary.append(heading);
 for(const [id,text] of Object.entries(errors)){const field=el(id),link=document.createElement('button');link.type='button';link.textContent=text;link.onclick=()=>field.focus();editor.summary.append(link);const error=document.createElement('p');error.id=id+'Error';error.className='field-error';error.textContent=text;field.after(error);field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',((field.getAttribute('aria-describedby')||'')+' '+error.id).trim());}
 editor.summary.hidden=false;editor.summary.focus();editor.status.textContent='No se guardó. Tu borrador se conserva.';editor.status.dataset.state='error';
}
function write(editor,value){
 if(editor.kind==='command'){for(const [key,id] of Object.entries({name:'commandName',trigger:'commandTrigger',actionId:'commandAction',cost:'commandCost',cooldown:'commandCooldown'}))el(id).value=value[key]??'';el('commandEnabled').checked=!!value.enabled;commandActionChanged();}
 else {el('actionName').value=value.name;el('actionKind').value=value.kind;loadComposer(value.response);}
}
function opened(editor,id){editor.id=id||'';el(editor.kind==='command'?'newCommand':'newAction').hidden=false;editor.baseline=editor.read();clearErrors(editor);const current=drafts[editor.kind],draft=current?.id===editor.id?current:drafts[editor.kind+':'+editor.id];if(draft?.id===editor.id&&draft.value){write(editor,draft.value);editor.baseline=draft.baseline||editor.baseline;}editor.status.dataset.state='clean';editor.update();}
const pending={...drafts};
const commandEditor=mount('command',commandValue,()=>commandErrors(commandValue(),lastState?.commands||[],editingCommand),'saveCommand');
const actionEditor=mount('action',actionValue,()=>actionErrors(actionValue()),'saveAction');
// Initialization of clean forms must not erase previously saved tab drafts.
drafts=pending;persist();
const previousEditCommand=editCommand,previousEditAction=editAction;
function archive(editor){if(editor.dirty){drafts[editor.kind+':'+editor.id]={id:editor.id,value:editor.read(),baseline:editor.baseline};persist();}}
editCommand=function(command){showCommandWorkspace();archive(commandEditor);previousEditCommand(command);opened(commandEditor,editingCommand);};
editAction=function(action,returnToCommand=false){showActionWorkspace();archive(actionEditor);previousEditAction(action,returnToCommand);opened(actionEditor,editingAction);updateActionImpact();};

const impact=document.createElement('div');impact.className='action-impact';el('actionKind').closest('label').after(impact);
function updateActionImpact(){const linked=(lastState?.commands||[]).filter(c=>c.actionId===editingAction),rules=(lastState?.eventRules?.rules||[]).filter(r=>r.actionId===editingAction);impact.replaceChildren();const title=document.createElement('strong'),detail=document.createElement('p');title.textContent=editingAction?'Esta acción se comparte':'Una acción puede usarse en comandos y reglas';const references=[linked.length?'comandos '+linked.map(c=>c.trigger).join(', '):'',rules.length?'reglas '+rules.map(r=>r.name).join(', '):''].filter(Boolean);detail.textContent=references.length?'Al guardar, el nuevo mensaje se usará en '+references.join(' y ')+'. Los costos de comandos y las esperas se conservan.':'Todavía no hay comandos ni reglas vinculados a esta acción.';impact.append(title,detail);if(editingAction){const reason=document.createElement('p');reason.textContent='La función de una acción guardada se conserva. Para hacer algo diferente, crea otra acción.';impact.append(reason);}}
async function saveEditor(editor,path,body,onSaved){
 if(editor.saving)return;
 const errors=editor.validate();if(Object.keys(errors).length){showErrors(editor,errors);return;}
 clearErrors(editor);editor.saving=true;editor.form.inert=true;el(editor.saveId).disabled=true;editor.status.textContent='Guardando en tu PC…';editor.status.dataset.state='saving';
 try{const state=await post(path,body);render(state);onSaved(state);delete drafts[editor.kind+':'+editor.id];editor.baseline=editor.read();editor.id=editor.kind==='command'?editingCommand:editingAction;delete drafts[editor.kind];persist();editor.dirty=false;editor.discard.hidden=true;editor.status.textContent='Guardado en tu PC';editor.status.dataset.state='saved';}
 catch(error){editor.saving=false;editor.update();const errors=editor.validate();showErrors(editor,errors,Object.keys(errors).length?'Revisa estos datos para poder guardar:':'No se pudo guardar: '+error.message);}
 finally{editor.saving=false;editor.form.inert=false;el(editor.saveId).disabled=false;if(!editor.summary.hidden)editor.summary.focus();}
}
el('commandForm').onsubmit=event=>{event.preventDefault();void saveEditor(commandEditor,'commands/save',{...(editingCommand?{id:editingCommand}:{}),...commandValue()},state=>{editingCommand=state.commands.find(c=>c.trigger===el('commandTrigger').value.trim().toLowerCase())?.id||'';el('commandFormTitle').textContent='Editar '+el('commandTrigger').value.trim().toLowerCase();});};
el('actionForm').onsubmit=event=>{event.preventDefault();void saveEditor(actionEditor,'actions/save',{...(editingAction?{id:editingAction}:{}),...actionValue()},state=>{if(!state.savedAction)throw Error('No se recibió la confirmación. Revisa la lista de acciones antes de guardar otra vez.');editingAction=state.savedAction.id;el('actionKind').disabled=true;el('actionFormTitle').textContent='Editar acción';if(!el('actionReturn').hidden){el('commandAction').value=editingAction;commandActionChanged();commandEditor.update();}updateActionImpact();});};
// Message buttons alter the DOM rather than a native input value.
new MutationObserver(()=>actionEditor.update()).observe(el('actionMessage'),{childList:true,subtree:true,characterData:true});
const previousPreview=previewAction;previewAction=function(){previousPreview();el('saveAction').disabled=actionEditor.saving;};
const previousRender=renderCommands;let restored=false;
renderCommands=function(state){previousRender(state);updateActionImpact();if(!restored){restored=true;restoreDrafts(state);}};
function restoreDrafts(state){
 for(const [kind,editor] of Object.entries(editors)){const draft=drafts[kind];if(!draft?.value)continue;const definition=(kind==='command'?state.commands:state.actions)?.find(item=>item.id===draft.id);if(draft.id&&!definition){delete drafts[kind];continue;}if(kind==='command'){previousEditCommand(definition||null);opened(editor,draft.id);}else {const route=location.hash;previousEditAction(definition||null,!!draft.returnToCommand);opened(editor,draft.id);location.hash=route;}editor.status.textContent='Borrador recuperado · Revisa y guarda cuando esté listo';}
 persist();
}
addEventListener('beforeunload',event=>{if(Object.values(editors).some(editor=>editor.dirty&&editor.storageFailed)){event.preventDefault();event.returnValue='';}});
el('commandTrigger').insertAdjacentHTML('afterend','<small class="field-help">Por ejemplo: !hola. Las personas lo escribirán en el chat.</small>');
el('commandCooldown').insertAdjacentHTML('afterend','<small class="field-help">Tiempo que debe esperar la misma persona para repetirlo. 0 permite usarlo sin espera.</small>');
if(lastState){restored=true;restoreDrafts(lastState);}updateActionImpact();

mountCommandTesting(commandEditor);

el('newCommand').hidden=false;el('newAction').hidden=false;
const commandWorkspace=el('commandForm').closest('.command-workspace'),commandLayout=el('commands').querySelector('.commands-layout');
function showCommandWorkspace(){const workspace=el('commandForm').closest('.command-workspace');if(workspace)workspace.hidden=false;el('commands').querySelector('.commands-layout').classList.remove('command-library-only');}
commandWorkspace.hidden=!commandEditor.dirty;commandLayout.classList.toggle('command-library-only',commandWorkspace.hidden);
const closeCommand=document.createElement('button');closeCommand.type='button';closeCommand.className='secondary';closeCommand.textContent='Volver a la lista';el('commandFormTitle').after(closeCommand);
closeCommand.onclick=()=>{commandEditor.update();archive(commandEditor);commandWorkspace.hidden=true;commandLayout.classList.add('command-library-only');el('newCommand').focus({preventScroll:true});};
// Drafts stay in this tab and reopen through New/Edit; returning never discards input.


// Actions use the same explicit list → New/Edit flow as Commands.
function showActionWorkspace(){el('actionForm').closest('.command-editor').hidden=false;el('actions').querySelector('.commands-layout').classList.remove('action-library-only');}
const actionWorkspace=el('actionForm').closest('.command-editor'),actionLayout=el('actions').querySelector('.commands-layout');
actionWorkspace.hidden=!actionEditor.dirty;actionLayout.classList.toggle('action-library-only',actionWorkspace.hidden);
const closeAction=document.createElement('button');closeAction.type='button';closeAction.className='secondary';closeAction.textContent='Volver a la lista de acciones';el('actionFormTitle').after(closeAction);
closeAction.onclick=()=>{actionEditor.update();archive(actionEditor);actionWorkspace.hidden=true;actionLayout.classList.add('action-library-only');el('newAction').focus({preventScroll:true});};
