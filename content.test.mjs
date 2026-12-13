import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateProjects,upsertProject,removeProject,readDraft,writeDraft,DRAFT_KEY} from './content.mjs';
const data=JSON.parse(readFileSync(new URL('./projects.json',import.meta.url)));
test('published data validates and contains four projects',()=>assert.equal(validateProjects(data).projects.length,4));
test('create, update and delete are immutable',()=>{
 const p={...data.projects[0],id:'new-project',title:'New concept'};
 const added=upsertProject(data,p);
 assert.equal(added.projects.length,5);assert.equal(data.projects.length,4);
 const edited=upsertProject(added,{...p,title:'Edited'});assert.equal(edited.projects.at(-1).title,'Edited');
 assert.equal(removeProject(edited,p.id).projects.length,4);
});
test('rejects unsupported schema, duplicate IDs and invalid fields',()=>{
 for(const input of [null,{version:2,projects:[]},{version:1,projects:[data.projects[0],data.projects[0]]},{version:1,projects:[{...data.projects[0],category:'invalid'}]},{version:1,projects:[{...data.projects[0],theme:8}]},{version:1,projects:[{...data.projects[0],title:' '}]},{version:1,projects:[{...data.projects[0],id:'<bad>'}]}])assert.throws(()=>validateProjects(input));
});
test('draft roundtrip and invalid persisted data',()=>{
 const storage=new Map();const adapter={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
 assert.equal(readDraft(adapter),null);writeDraft(adapter,data);assert.deepEqual(readDraft(adapter),validateProjects(data));
 storage.set(DRAFT_KEY,'invalid');assert.throws(()=>readDraft(adapter));
});
test('untrusted markup stays literal text, extra properties are removed',()=>{
 const p={...data.projects[0],title:'<img src=x onerror=alert(1)>',extra:'discard'};
 const result=validateProjects({version:1,projects:[p]});
 assert.equal(result.projects[0].title,p.title);assert.equal('extra' in result.projects[0],false);
});

test('optional project URL accepts public HTTPS and rejects unsafe or local addresses',()=>{
 const p=data.projects[0];
 assert.equal(validateProjects({version:1,projects:[{...p,liveUrl:'https://example.com/demo'}]}).projects[0].liveUrl,'https://example.com/demo');
 for(const liveUrl of ['javascript:alert(1)','http://example.com','https://localhost','https://127.0.0.1','https://user:secret@example.com','invalid'])assert.throws(()=>validateProjects({version:1,projects:[{...p,liveUrl}]}));
 assert.equal(validateProjects({version:1,projects:[{...p,liveUrl:''}]}).projects[0].liveUrl,undefined);
});

test('only active portfolio projects are published with truthful statuses',()=>{
 const projects=validateProjects(data).projects;
 assert.deepEqual(projects.map(p=>p.id),['summit','mcauliffe','powell','road-to-pro']);
 const road=projects.find(p=>p.id==='road-to-pro');assert.equal(road.status,undefined);assert.equal(road.liveUrl,'https://road-to-pro.onrender.com/');assert.equal(road.repoUrl,'https://github.com/barbosawebstudio/Road-to-Pro');
 const roof=projects.find(p=>p.id==='powell');assert.equal(roof.status,undefined);assert.equal(roof.liveUrl,'https://barbosawebstudio.github.io/Powells-Roofing/');assert.equal(roof.repoUrl,'https://github.com/barbosawebstudio/Powells-Roofing');
 assert.throws(()=>validateProjects({version:1,projects:[{...road,status:'unknown'}]}));assert.throws(()=>validateProjects({version:1,projects:[{...roof,repoUrl:'javascript:alert(1)'}]}));
});

 test('branded shortcut icons and manifest use repository-relative paths', async()=>{
  const {readFile}=await import('node:fs/promises');
  const html=await readFile('index.html','utf8');
  const manifest=JSON.parse(await readFile('site.webmanifest','utf8'));
  assert.equal(manifest.short_name,'Barbosa Web');assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');
  assert.ok(html.includes('href="./apple-touch-icon.png"'));assert.ok(html.includes('href="./site.webmanifest"'));
  for(const [file,size] of [['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512],['favicon-32.png',32]]){
    const bytes=await readFile(file);assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(bytes.readUInt32BE(16),size);assert.equal(bytes.readUInt32BE(20),size);
  }
 });
