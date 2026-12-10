export const DRAFT_KEY = 'bws.projects.draft.v1';
export const categories = Object.freeze(['business','retail','community']);
const limits = {title:80,sector:50,description:180,brand:45,headline:80};
export function validateProjects(input) {
  if (!input || input.version !== 1 || !Array.isArray(input.projects) || input.projects.length > 50)
    throw new Error('Expected version 1 with up to 50 projects.');
  const seen = new Set();
  const projects = input.projects.map((raw, index) => {
    if (!raw || typeof raw !== 'object') throw new Error('Invalid project at row '+(index+1));
    const {id,category,theme} = raw;
    if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,49}$/.test(id) || seen.has(id)) throw new Error('Each project needs a unique valid ID.');
    seen.add(id);
    if (!categories.includes(category) || !Number.isInteger(theme) || theme < 1 || theme > 7) throw new Error('Invalid category or theme.');
    const project = {id,category,theme};
    for (const [key,max] of Object.entries(limits)) {
      if (typeof raw[key] !== 'string' || !raw[key].trim() || raw[key].trim().length > max) throw new Error('Invalid '+key+' for '+id+' (maximum '+max+' characters).');
      project[key] = raw[key].trim();
    }
    if (raw.liveUrl !== undefined && typeof raw.liveUrl !== 'string') throw new Error('Website URL must be text.');
    const liveUrl=(raw.liveUrl||'').trim();
    if(liveUrl){
      let url;
      try{url=new URL(liveUrl);}catch{throw new Error('Enter a complete HTTPS website URL.');}
      if(url.protocol!=='https:' || url.username || url.password || !url.hostname.includes('.') || /^(localhost|127\.|0\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[)/i.test(url.hostname) || /\.(localhost|local|test|invalid|internal)$/i.test(url.hostname) || liveUrl.length>500) throw new Error('Enter a public HTTPS website URL without credentials.');
      project.liveUrl=url.href;
    }
    if(raw.status!==undefined&&raw.status!==''&&!['in-development','deployment-pending'].includes(raw.status)) throw new Error('Invalid project status.');
    if(raw.status) project.status=raw.status;
    if(raw.repoUrl!==undefined&&typeof raw.repoUrl!=='string') throw new Error('Repository URL must be text.');
    const repoUrl=(raw.repoUrl||'').trim();
    if(repoUrl){
      if(!/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/.test(repoUrl)) throw new Error('Enter a GitHub repository URL.');
      project.repoUrl=repoUrl;
    }
    return project;
  });
  return {version:1,projects};
}
export function upsertProject(data,project) {
  const current = validateProjects(data);
  const index = current.projects.findIndex(p => p.id === project.id);
  if (index === -1) current.projects.push(project); else current.projects[index] = project;
  return validateProjects(current);
}
export function removeProject(data,id) {
  const current=validateProjects(data);
  return validateProjects({...current,projects:current.projects.filter(p=>p.id!==id)});
}
export function readDraft(storage) {
  const value=storage.getItem(DRAFT_KEY);
  return value===null ? null : validateProjects(JSON.parse(value));
}
export function writeDraft(storage,data) {
  storage.setItem(DRAFT_KEY,JSON.stringify(validateProjects(data)));
}
export async function loadPublished() {
  const response=await fetch(new URL('./projects.json?v=20261210-11',import.meta.url),{cache:'no-store'});
  if (!response.ok) throw new Error('Published content could not be loaded.');
  return validateProjects(await response.json());
}
export function downloadFile(text,name,type='text/plain;charset=utf-8') {
  const url=URL.createObjectURL(new Blob([text],{type}));
  const link=document.createElement('a');
  link.href=url; link.download=name;
  document.body.append(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
