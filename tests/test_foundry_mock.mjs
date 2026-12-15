import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {partyDashboard} from '../src/dashboard.mjs';
const callbacks={};
class FakeApp { constructor(options){this.options=options}; async _prepareContext(){return {}}; async render(){this.rendered=true;this.lastContext=await this._prepareContext({});return this}; _onRender(){} }
globalThis.foundry={ applications:{ api:{ ApplicationV2:FakeApp, HandlebarsApplicationMixin:Base=>Base } } };
globalThis.Hooks={once:(event,fn)=>callbacks[event]=fn,on:(event,fn)=>callbacks[event]=fn};
const store=new Map();
const actor={id:'a1',name:'Testheld',type:'character',pack:null,hasPlayerOwner:true,img:'test.webp'};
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
assert.ok(a.lastContext.catalogCount>=182);
assert.equal(a.lastContext.year,1492);
assert.equal(a.lastContext.selectedFaction.name,'Harfner');
assert.equal(a.lastContext.points,0);
assert.equal(a.lastContext.benefits.length,4);
assert.equal(a.lastContext.actors.length,1);
console.log('PASS: Init, Katalog, AppV2-Kontext und GM-Öffnung (Foundry-Mock)');

assert.equal(a.lastContext.dashboardView,true);
assert.equal(a.lastContext.party.characterCount,1);
assert.equal(a.lastContext.party.totalBenefits,0);
store.set('ledger',{'a1::harpers':25});
await a.render();
assert.equal(a.lastContext.party.cards[0].factions[0].rank,'Wise Owl');
assert.equal(a.lastContext.party.totalBenefits,3);
await a.constructor.DEFAULT_OPTIONS.actions.managePair.call(a,null,{dataset:{actorId:'a1',factionId:'harpers'}});
assert.equal(a.lastContext.dashboardView,false);
assert.equal(a.lastContext.points,25);
await mod.api.open();
assert.equal(a.lastContext.dashboardView,true);
store.set('ledger',{'a1::harpers':2});
await a.render();
assert.equal(a.lastContext.party.totalBenefits,0);
assert.equal(a.lastContext.party.cards[0].factions[0].points,2);
const chars=[actor,{id:'a2',name:'GM Held',type:'character',hasPlayerOwner:false},{id:'a3',name:'NPC',type:'npc',hasPlayerOwner:true},{id:'a4',name:'Spieler 2',type:'character',hasPlayerOwner:true},{id:'a5',name:'Compendium',type:'character',pack:'test',hasPlayerOwner:true}];
const factions=[{id:'one',name:'One',archetype:'general'},{id:'two',name:'Two',archetype:'magic'}];
const ledger={'a1::one':50,'a1::two':10,'a2::one':3,'a3::one':50,'a1::missing':99,'a4::one':0,'a4::two':-5,'a5::one':50};
const party=partyDashboard(chars,factions,ledger);
assert.equal(party.characterCount,2);
assert.equal(party.factionCount,2);
assert.equal(party.totalBenefits,6);
assert.equal(party.cards.find(c=>c.id==='a4').factionCount,0);
assert.equal(party.cards.find(c=>c.id==='a1').factions[0].next,null);
assert.equal(partyDashboard(chars,factions,ledger,true).characterCount,3);
assert.equal(partyDashboard(chars,factions,ledger,true).totalBenefits,7);
assert.equal(ledger['a1::one'],50);
assert.equal(partyDashboard([],factions,ledger).characterCount,0);
await a.constructor.DEFAULT_OPTIONS.actions.togglePartyScope.call(a);
assert.equal(a.lastContext.showAllCharacters,true);
console.log('PASS: Party dashboard, cumulative benefits, rank loss, owner filtering, empty cards, navigation, roster toggle and unchanged ledger');

await a.constructor.DEFAULT_OPTIONS.actions.showManager.call(a);
a.regionFilter="Waterdeep"; await a.render();
assert.equal(a.lastContext.resultCount,50);
assert.ok(a.lastContext.factions.every(f=>f.region==="Waterdeep"));
await a.constructor.DEFAULT_OPTIONS.actions.clearFilters.call(a);
assert.ok(a.lastContext.pageCount>=2);
await a.constructor.DEFAULT_OPTIONS.actions.changePage.call(a,null,{dataset:{step:"1"}});
assert.equal(a.lastContext.pageNumber,2);
console.log("PASS: catalog filters, reset and pagination in Foundry mock");
const delta={value:0},reason={value:''};
a.element={querySelector:s=>s.includes('delta')?delta:s.includes('reason')?reason:null};
a.selectedActorId='a1';a.selectedFactionId='harpers';
const beforeRule=JSON.stringify(store.get('ledger'));
a.constructor.DEFAULT_OPTIONS.actions.chooseRule.call(a,null,{dataset:{index:'1'}});
assert.equal(delta.value,2);
assert.match(reason.value,/Informanten/);
assert.equal(JSON.stringify(store.get('ledger')),beforeRule);
console.log('PASS: rule preset fills inputs without changing ledger');
const editor=await a.constructor.DEFAULT_OPTIONS.actions.editFaction.call(a);
assert.equal(editor.lastContext.draft.id,'harpers');
assert.equal(editor.lastContext.draft.profile.ranks[1].title,'Watcher');
const oldLedger=JSON.stringify(store.get('ledger'));
const oldHistory=JSON.stringify(store.get('history'));
const draft=editor.lastContext.draft;
draft.profile.ranks[1].title='Test-Rang';
editor.capture=()=>{};editor.close=async()=>{editor.rendered=false;};
await editor.constructor.DEFAULT_OPTIONS.actions.saveFaction.call(editor);
assert.equal(store.get('factionOverrides').harpers.profile.ranks[1].title,'Test-Rang');
assert.equal(JSON.stringify(store.get('ledger')),oldLedger);assert.equal(JSON.stringify(store.get('history')),oldHistory);
await a.render();assert.equal(a.lastContext.rank,'Test-Rang');assert.equal(a.lastContext.selectedFaction.edited,true);
const editor2=await a.constructor.DEFAULT_OPTIONS.actions.editFaction.call(a);
assert.equal(editor2.lastContext.hasOverride,true);
foundry.applications.api.DialogV2={confirm:async()=>true};editor2.close=async()=>{editor2.rendered=false;};
await editor2.constructor.DEFAULT_OPTIONS.actions.resetFaction.call(editor2);
assert.equal(store.get('factionOverrides').harpers,undefined);
await a.render();assert.equal(a.lastContext.rank,'Watcher');
assert.equal(JSON.stringify(store.get('ledger')),oldLedger);assert.equal(JSON.stringify(store.get('history')),oldHistory);
console.log('PASS: editor open, save, reset and manager refresh (Foundry mock)');
store.set('ledger',{'a1::harpers':10});
await mod.api.open();
const benefit=a.lastContext.party.cards[0].factions[0].benefits.find(p=>p.usageMode==='adventure');
assert.equal(benefit.remaining,1);
const target={dataset:{actorId:'a1',factionId:'harpers',perkId:benefit.id,usageAction:'use'}};
await a.constructor.DEFAULT_OPTIONS.actions.changeBenefitUsage.call(a,null,target);
assert.equal(a.lastContext.party.spentBenefits,1);
assert.equal(store.get('benefitUsage').history.length,1);
await a.constructor.DEFAULT_OPTIONS.actions.changeBenefitUsage.call(a,null,target);
assert.equal(store.get('benefitUsage').history.length,1);
await a.constructor.DEFAULT_OPTIONS.actions.resetAdventureUses.call(a,null,{dataset:{actorId:'a1'}});
assert.equal(a.lastContext.party.spentBenefits,0);
assert.equal(store.get('benefitUsage').history.length,2);
assert.equal(store.get('ledger')['a1::harpers'],10);
assert.equal(JSON.stringify(store.get('history')),oldHistory);
game.user.isGM=false;
await a.constructor.DEFAULT_OPTIONS.actions.changeBenefitUsage.call(a,null,target);
assert.equal(store.get('benefitUsage').history.length,2);
game.user.isGM=true;
console.log('PASS: GM-only consumption, repeat guard, individual reset and unchanged Renown in Foundry mock');
