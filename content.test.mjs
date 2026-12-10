import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateProjects,upsertProject,removeProject,readDraft,writeDraft,DRAFT_KEY} from './content.mjs';
const data=JSON.parse(readFileSync(new URL('./projects.json',import.meta.url)));
test('published data validates and contains seven projects',()=>assert.equal(validateProjects(data).projects.length,7));
test('create, update and delete are immutable',()=>{
 const p={...data.projects[0],id:'new-project',title:'New concept'};
 const added=upsertProject(data,p);
 assert.equal(added.projects.length,8);assert.equal(data.projects.length,7);
 const edited=upsertProject(added,{...p,title:'Edited'});assert.equal(edited.projects.at(-1).title,'Edited');
 assert.equal(removeProject(edited,p.id).projects.length,7);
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
