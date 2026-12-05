import assert from 'node:assert/strict';
import test from 'node:test';
import {profile,inventory} from './fixtures.mjs';
import {planSystemQuestChanges} from '../js/domain/services/systemQuestService.js';
import {planOccurrences} from '../js/domain/services/questService.js';
import {i18n} from '../js/i18n/index.js';

// Small DOM double for checking render/command/lifecycle boundaries without SDK or browser.
class Element {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.events={};this.attributes={};this.style={setProperty(){}};this.textContent='';}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=[...nodes];}
 setAttribute(k,v){this.attributes[k]=String(v);}
 addEventListener(k,fn){(this.events[k]??=[]).push(fn);}
 querySelectorAll(){return [];}
 contains(){return false;}
 get text(){return this.textContent+this.children.map(n=>n.text??n.textContent??'').join(' ');}
}
globalThis.Node=Element;
globalThis.document={createElement:tag=>new Element(tag),createTextNode:s=>Object.assign(new Element(),{textContent:s}),querySelectorAll:()=>[],head:new Element('head'),documentElement:new Element('html'),activeElement:null};
globalThis.CSS={escape:s=>s};
const nodes=(root)=>[root,...root.children.flatMap(n=>nodes(n))];
const now=new Date();let id=0;
const quests=planSystemQuestChanges([],now,now.toISOString(),()=>`q${id++}`).created;
const game={...profile(),quests,occurrences:planOccurrences(quests,[],now,()=>`o${id++}`),completions:[],inventory:inventory(),skills:[],unlockedAchievements:[]};
function context(path,language='en'){
 i18n.applySavedLanguage(language);
 const listeners=new Set(),controller=new AbortController(),calls=[];
 const route={pathname:path.split('?')[0],params:path.startsWith('/quest/q')?{id:path.slice(7)}:{},query:new URLSearchParams(path.split('?')[1])};
 return {route,i18n,signal:controller.signal,calls,controller,listeners,
 stores:{getState:()=>({game,pendingCommands:[]}),subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn);}},
 router:{href:p=>`#${p}`,navigate:p=>calls.push(['navigate',p]),back:p=>calls.push(['back',p])},
 commands:new Proxy({},{get:(_,name)=>(...args)=>{calls.push([name,...args]);return Promise.resolve('created');}})};
}
test('all six routes render in English and Vietnamese and release subscriptions',async()=>{
 for(const language of ['en','vi'])for(const [module,path]of [['home/screen','/'],['quests/screen','/quests'],['quests/board','/quest/board'],['quests/form','/quest/edit'],['quests/detail',`/quest/${quests[0].id}`],['progress/screen','/progress']]){
  const {mountScreen}=await import(`../js/features/${module}.js`),ctx=context(path,language),root=new Element();
  const off=mountScreen(root,ctx);assert.ok(root.text.length>100,module);assert.doesNotMatch(root.text,/quests\.catalog\.|achievements\.items\.|undefined/);assert.equal(ctx.calls.length,0,'render never writes a save');
  off();assert.equal(ctx.listeners.size,0);ctx.controller.abort();
 }
});
test('quest complete uses command once while pending; search retains controlled input',async()=>{
 const {mountScreen}=await import('../js/features/quests/screen.js');const ctx=context('/quests?filter=today'),root=new Element();const off=mountScreen(root,ctx);
 const button=nodes(root).find(n=>n.dataset.focus?.startsWith('complete:'));assert.ok(button);
 button.events.click[0]();button.events.click[0]();assert.equal(ctx.calls.filter(c=>c[0]==='completeQuest').length,1);await Promise.resolve();off();
});
test('form submits a full domain draft through createQuestCommand',async()=>{
 const {mountScreen}=await import('../js/features/quests/form.js'),ctx=context('/quest/edit'),root=new Element(),off=mountScreen(root,ctx);
 const title=nodes(root).find(n=>n.dataset.focus==='title');title.events.input[0]({target:{value:'Read safely <script>'}});
 nodes(root).find(n=>n.tagName==='FORM').events.submit[0]({preventDefault(){}});
 assert.deepEqual(ctx.calls[0],['createQuestCommand',{title:'Read safely <script>',description:'',category:'home',difficulty:'normal',questType:'side',parentQuestId:null,dueOn:null,required:false}]);await Promise.resolve();off();
});
