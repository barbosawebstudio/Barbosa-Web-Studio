import {loadPublished,validateProjects,upsertProject,removeProject,readDraft,writeDraft,downloadFile,DRAFT_KEY} from './content.mjs?v=20261210-11';
const $=id=>document.getElementById(id);
const status=$('editor-status'), form=$('editor-form'), list=$('project-list');
const fields=['title','category','sector','description','brand','headline','theme','liveUrl','status','repoUrl'];
let published, data, selected=null;
const notify=message=>{status.textContent=message;};
function resetForm() {
  selected=null;
  form.reset();
  $('edit-title').textContent='New project';
  $('delete-project').disabled=true;
  [...list.querySelectorAll('button')].forEach(button=>button.setAttribute('aria-pressed','false'));
}
function edit(id) {
  const p=data.projects.find(item=>item.id===id);
  if (!p) return;
  selected=id;
  fields.forEach(key=>{$('project-'+key).value=String(p[key]??'');});
  $('edit-title').textContent='Edit project';
  $('delete-project').disabled=false;
  [...list.querySelectorAll('button')].forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.id===id)));
}
function render() {
  list.replaceChildren();
  $('project-total').textContent='('+data.projects.length+')';
  for (const p of data.projects) {
    const button=document.createElement('button');
    button.type='button'; button.className='editor-item'; button.dataset.id=p.id;
    button.setAttribute('aria-pressed',String(p.id===selected));
    const title=document.createElement('strong'); title.textContent=p.title;
    const detail=document.createElement('span'); detail.textContent=p.sector+' / '+p.category;
    button.append(title,detail);
    button.addEventListener('click',()=>edit(p.id)); list.append(button);
  }
  if (!data.projects.length) {const p=document.createElement('p');p.textContent='No projects. Add a new project.';list.append(p);}
}
function persist(next,message) {
  try {writeDraft(localStorage,next);data=next;render();notify(message);return true;}
  catch(error){notify('Draft not saved: '+error.message);return false;}
}
form.addEventListener('submit',event=>{
  event.preventDefault();
  if (!data || !form.reportValidity()) return;
  try {
    const project={id:selected || 'project-'+crypto.randomUUID().replaceAll('-','')};
    fields.forEach(key=>{project[key]=key==='theme'?Number($('project-'+key).value):$('project-'+key).value;});
    if (persist(upsertProject(data,project),'Project saved to this browser.')) edit(project.id);
  } catch(error){notify(error.message);}
});
$('new-project').addEventListener('click',()=>{resetForm();$('project-title').focus();notify('Enter details for a new project.');});
$('delete-project').addEventListener('click',()=>{
  if (selected && confirm('Delete this project from the local draft?')) {
    if (persist(removeProject(data,selected),'Project deleted from local draft.')) {resetForm();$('new-project').focus();}
  }
});
$('export-projects').addEventListener('click',()=>{
  downloadFile(JSON.stringify(validateProjects(data),null,2)+'\n','projects.json','application/json');
  notify('Exported projects.json. Review changes and commit the file to publish.');
});
$('import-projects').addEventListener('change',async event=>{
  const file=event.target.files[0];if(!file)return;
  try {
    if(file.size>65536)throw new Error('Import exceeds 64 KB.');
    const next=validateProjects(JSON.parse(await file.text()));
    if (persist(next,'Imported project data into local draft.')) resetForm();
  }catch(error){notify('Import rejected: '+error.message);}
  finally{event.target.value='';}
});
$('reset-draft').addEventListener('click',()=>{
  if (!confirm('Discard this browser’s local draft and restore published projects?')) return;
  try{localStorage.removeItem(DRAFT_KEY);data=published;render();resetForm();notify('Published projects restored.');}
  catch(error){notify('Reset failed: '+error.message);}
});
async function initialize(){
  try {
    published=await loadPublished();
    let warning='';
    try{data=readDraft(localStorage)||published;}catch(error){data=published;warning=' Local draft unavailable; published projects loaded.';}
    render();
    ['editor-fields','new-project','export-projects','reset-draft','import-projects'].forEach(id=>{$(id).disabled=false;});
    notify('Content editor ready.'+warning);
  }catch(error){notify('Unable to load projects: '+error.message);}
}
initialize();
