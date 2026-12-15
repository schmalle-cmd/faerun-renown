import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const callbacks={};
class FakeApp { constructor(options){this.options=options}; async _prepareContext(){return {}}; async render(){this.lastContext=await this._prepareContext({});return this}; _onRender(){} }
globalThis.foundry={ applications:{ api:{ ApplicationV2:FakeApp, HandlebarsApplicationMixin:Base=>Base } } };
globalThis.Hooks={once:(event,fn)=>callbacks[event]=fn,on:(event,fn)=>callbacks[event]=fn};
const store=new Map();
const actor={id:'a1',name:'Testheld',type:'character',pack:null};
const mod={};
globalThis.game={
 user:{isGM:true,name:'GM'},
 actors:[actor],
 modules:{get:()=>mod},
 settings:{
  register:(pkg,key,info)=>store.set(key,info.default),
  get:(pkg,key)=>store.get(key),
  set:async(pkg,key,value)=>{store.set(key,value);return value;}
 }
};
globalThis.ui={notifications:{error:()=>{},warn:()=>{},info:()=>{}}};
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL('../'+url.replace('modules/faerun-renown/',''), import.meta.url),'utf8'))});
await import('../src/main.mjs');
callbacks.init();
await callbacks.ready();
const a=await mod.api.open();
assert.equal(a.lastContext.catalogCount,23);
assert.equal(a.lastContext.year,1492);
assert.equal(a.lastContext.selectedFaction.name,'Harfner');
assert.equal(a.lastContext.points,0);
assert.equal(a.lastContext.benefits.length,4);
assert.equal(a.lastContext.actors.length,1);
console.log('PASS: Init, Katalog, AppV2-Kontext und GM-Öffnung (Foundry-Mock)');
