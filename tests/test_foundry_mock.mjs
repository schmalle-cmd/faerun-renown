import {filterCatalog} from '../src/core.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {partyDashboard} from '../src/dashboard.mjs';
const callbacks={};
class FakeApp { constructor(options){this.options=options}; async _prepareContext(){return {}}; async render(){this.rendered=true;this.lastContext=await this._prepareContext({});return this}; _onRender(){} }
globalThis.foundry={ applications:{ api:{ ApplicationV2:FakeApp, HandlebarsApplicationMixin:Base=>Base } } };
globalThis.Hooks={once:(event,fn)=>callbacks[event]=fn,on:(event,fn)=>callbacks[event]=fn};
const store=new Map();
const actor={testUserPermission:u=>u.id==='owner',id:'a1',name:'Testheld',type:'character',pack:null,hasPlayerOwner:true,assignedToPlayer:true,img:'test.webp'};
const mod={};
globalThis.game={
 user:{isGM:true,name:'GM',id:'gm'},
 users:{contents:[{id:'gm',isGM:true},{id:'owner',character:actor,active:false},{id:'other',character:'b2'}]},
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
const chat=[];
globalThis.ChatMessage={create:async data=>{chat.push(data);}};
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
assert.equal(a.lastContext.party.cards[0].factions[0].nextTitle,'High Harper');
assert.equal(a.lastContext.party.totalBenefits,3);
await a.constructor.DEFAULT_OPTIONS.actions.managePair.call(a,null,{dataset:{actorId:'a1',factionId:'harpers'}});
assert.equal(a.lastContext.dashboardView,false);
assert.equal(a.lastContext.points,25);
assert.equal(a.lastContext.nextRankTitle,'High Harper');
assert.equal(a.lastContext.rankLadder.find(r=>r.current).title,'Wise Owl');
assert.equal(a.lastContext.rankLadder.length,6);
await mod.api.open();
assert.equal(a.lastContext.dashboardView,true);
store.set('ledger',{'a1::harpers':2});
await a.render();
assert.equal(a.lastContext.party.totalBenefits,0);
assert.equal(a.lastContext.party.cards[0].factions[0].points,2);
const chars=[actor,{id:'a2',name:'GM Held',type:'character',assignedToPlayer:false},{id:'a3',name:'NPC',type:'npc',assignedToPlayer:true},{id:'a4',name:'Spieler 2',type:'character',assignedToPlayer:true},{id:'a5',name:'Compendium',type:'character',pack:'test',assignedToPlayer:true}];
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
// Historical evidence can assign imported factions to Waterdeep. Test the
// filter against the loaded catalog instead of the original seed-only count.
const waterdeepExpected = mod.api.getFactions().filter(f=>f.region==="Waterdeep"||f.geography?.memberships.includes("Waterdeep"));
assert.ok(waterdeepExpected.length>=50);
assert.equal(a.lastContext.resultCount,waterdeepExpected.length);
assert.equal(a.lastContext.pageCount,Math.ceil(waterdeepExpected.length/100));
assert.deepEqual(a.lastContext.factions.map(f=>f.id),waterdeepExpected.slice(0,100).map(f=>f.id));
assert.ok(a.lastContext.factions.every(f=>f.region==="Waterdeep"||f.geography?.memberships.includes("Waterdeep")));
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
const redeem = () => a.constructor.DEFAULT_OPTIONS.actions.changeBenefitUsage.call(a,null,target);
const dialog = foundry.applications.api.DialogV2;
dialog.input = async()=>null;
await redeem();
assert.equal(store.get('benefitUsage').history.length,0);
dialog.input = async()=>{store.set('ledger',{'a1::harpers':9}); return {};};
await redeem();
assert.equal(store.get('benefitUsage').history.length,0);
store.set('ledger',{'a1::harpers':10});
dialog.input = async()=>{game.user.isGM=false; return {};};
await redeem();
game.user.isGM=true;
assert.equal(store.get('benefitUsage').history.length,0);
dialog.input = async()=>({note:'Recherche'});
const setSetting = game.settings.set;
game.settings.set = async()=>{throw new Error('Speicherfehler');};
await redeem();
game.settings.set = setSetting;
assert.equal(store.get('benefitUsage').history.length,0);
const previousUsage = store.get('benefitUsage');
dialog.input = async()=>{
  store.set('benefitUsage',{...previousUsage, history:[{action:'reset'}]});
  return {};
};
await redeem();
assert.equal(store.get('benefitUsage').history.at(-1).action,'reset');
store.set('benefitUsage',previousUsage);
let opened = 0;
dialog.input = async()=>{opened++;return {note:'Recherche'};};
await Promise.all([redeem(),redeem()]);
assert.equal(opened,1);
assert.equal(store.get('benefitUsage').history[0].note,'Recherche');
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
await a.constructor.DEFAULT_OPTIONS.actions.showGroup.call(a);
assert.equal(a.lastContext.groupView,true);assert.equal(a.lastContext.group.actors[0].checked,false);
const player2={id:'b2',name:'Zweitheld',type:'character',assignedToPlayer:true};game.actors.push(player2);
a.group.factionId='harpers';a.group.ids=new Set(['a1','b2']);a.group.reason='Gemeinsame Quest';a.group.delta='2';
const usageBefore=JSON.stringify(store.get('benefitUsage'));
await a.constructor.DEFAULT_OPTIONS.actions.awardGroup.call(a);
assert.equal(store.get('ledger')['a1::harpers'],12);assert.equal(store.get('ledger')['b2::harpers'],2);assert.equal(store.get('history').length,2);assert.equal(store.get('history')[0].batchId,store.get('history')[1].batchId);assert.equal(a.group.ids.size,0);assert.equal(JSON.stringify(store.get('benefitUsage')),usageBefore);
assert.equal(chat.length,1);assert.deepEqual(chat[0].whisper,['gm']);
a.group.ids.add('a1');a.group.reason='Cancel';foundry.applications.api.DialogV2.confirm=async()=>false;
await a.constructor.DEFAULT_OPTIONS.actions.awardGroup.call(a);assert.equal(store.get('ledger')['a1::harpers'],12);assert.equal(store.get('history').length,2);
foundry.applications.api.DialogV2.confirm=async()=>true;game.user.isGM=false;
await a.constructor.DEFAULT_OPTIONS.actions.awardGroup.call(a);assert.equal(store.get('ledger')['a1::harpers'],12);game.user.isGM=true;
console.log('PASS: group view, confirmed multi-character award, shared batch history, unchanged usage, cancel and GM guard (Foundry mock)');
const {makeBackup,BACKUP_KEYS}=await import('../src/backup.mjs');
const saved=makeBackup(Object.fromEntries(BACKUP_KEYS.map(k=>[k,store.get(k)])),game.actors,'test','Testwelt');
game.world={id:'target',title:'Zielwelt'};
const backupApp=await a.constructor.DEFAULT_OPTIONS.actions.openBackup.call(a);
assert.equal(backupApp.lastContext.loaded,false);
const fields=()=>Object.entries(backupApp.mapping).map(([id,value])=>({dataset:{backupActor:id},value}));
backupApp.element={querySelector:s=>s.includes('backup-file')?{files:[{size:1024,text:async()=>JSON.stringify(saved)}]}:s.includes('backup-saved')?{checked:true}:null,querySelectorAll:()=>fields()};
const actions=backupApp.constructor.DEFAULT_OPTIONS.actions;
await actions.loadBackup.call(backupApp);assert.equal(backupApp.lastContext.loaded,true);assert.equal(backupApp.mapping.a1,'a1');
store.set('ledger',{'a1::harpers':99});await actions.previewBackup.call(backupApp);assert.equal(backupApp.lastContext.preview.counts.scores,2);
foundry.applications.api.DialogV2.confirm=async()=>false;await actions.applyBackup.call(backupApp);assert.equal(store.get('ledger')['a1::harpers'],99);
foundry.applications.api.DialogV2.confirm=async()=>true;await actions.applyBackup.call(backupApp);assert.equal(store.get('ledger')['a1::harpers'],12);assert.equal(backupApp.lastContext.loaded,false);assert.equal(store.get('history').length,2);
console.log('PASS: Backup window, file read, mapping, preview, cancel and restore in Foundry mock');
const questUsageBefore=JSON.stringify(store.get("benefitUsage"));
const questApp=await a.constructor.DEFAULT_OPTIONS.actions.openQuests.call(a);
const qa=questApp.constructor.DEFAULT_OPTIONS.actions;
await qa.newQuest.call(questApp);questApp.draft.title='Test-Auftrag';questApp.draft.rewards=[{factionId:'harpers',delta:2,reason:'Auftrag'}];
questApp.element={querySelector:()=>null,querySelectorAll:()=>[]};
await qa.saveQuest.call(questApp);assert.equal(store.get('quests').length,1);assert.equal(questApp.lastContext.saved,true);
questApp.ids.add('a1');await qa.previewQuest.call(questApp);assert.equal(questApp.lastContext.preview.changed,1);
foundry.applications.api.DialogV2.confirm=async()=>false;await qa.completeQuest.call(questApp);assert.equal(store.get('ledger')['a1::harpers'],12);assert.equal(store.get('quests')[0].status,'planned');
foundry.applications.api.DialogV2.confirm=async()=>true;await qa.completeQuest.call(questApp);assert.equal(store.get('ledger')['a1::harpers'],14);assert.equal(store.get('quests')[0].status,'completed');assert.equal(store.get('history').at(-1).batchId,store.get('quests')[0].id);await qa.completeQuest.call(questApp);assert.equal(store.get('ledger')['a1::harpers'],14);
assert.equal(store.get('ledger')['b2::harpers'],2);assert.equal(JSON.stringify(store.get('benefitUsage')),questUsageBefore);
await qa.newQuest.call(questApp);questApp.draft.title='Abbruch';questApp.draft.rewards=[{factionId:'harpers',delta:3,reason:''}];await qa.saveQuest.call(questApp);await qa.cancelQuest.call(questApp);assert.equal(store.get('quests').find(q=>q.title==='Abbruch').status,'cancelled');assert.equal(store.get('ledger')['a1::harpers'],14);
console.log('PASS: Quest window, save, preview, confirm, double-award guard, cancellation and unchanged benefit usage in Foundry mock');
assert.equal(chat.length,1); // No rank change, cancelled award, import, profile edits or aborted quest.
await qa.newQuest.call(questApp);questApp.draft.title='Rangquest';questApp.draft.rewards=[{factionId:'harpers',delta:11,reason:'Aufstieg'}];await qa.saveQuest.call(questApp);questApp.ids.add('a1');await qa.completeQuest.call(questApp);assert.equal(store.get('ledger')['a1::harpers'],25);assert.equal(chat.length,2);assert.match(chat.at(-1).content,/Wise Owl/);assert.deepEqual(chat.at(-1).whisper,['gm','owner']);await qa.completeQuest.call(questApp);assert.equal(chat.length,2);
game.actors.get=id=>game.actors.find(a=>a.id===id);a.selectedFactionId='harpers';a.element={querySelector:s=>({value:s.includes('actor')?'a1':s.includes('delta')?'1':'Einzelvergabe'})};store.set('ledger',{'a1::harpers':49});await a.constructor.DEFAULT_OPTIONS.actions.award.call(a);assert.equal(store.get('ledger')['a1::harpers'],50);assert.equal(chat.length,3);assert.match(chat.at(-1).content,/High Harper/);
console.log('PASS: notifications after group, quest and individual commits only');

// Exercise a grant and its audited reversal through the real application actions.
const guildId = 'adventurer-guild-waterdeep';
store.set('ledger', {['a1::'+guildId]:50});
Object.assign(target.dataset,{factionId:guildId,perkId:'builtin-50'});
const countBefore = store.get('benefitUsage').history.length;
dialog.input = async()=>({amountGP:251});
await redeem();
assert.equal(store.get('benefitUsage').history.length,countBefore);
dialog.input = async()=>({amountGP:180,note:'Expedition'});
await redeem();
assert.equal(store.get('benefitUsage').history.at(-1).amountGP,180);
target.dataset.usageAction='restore';
dialog.input = async()=>({note:' '});
await redeem();
assert.equal(store.get('benefitUsage').history.length,countBefore+1);
dialog.input = async()=>({note:'Fehlbuchung'});
await redeem();
assert.equal(store.get('benefitUsage').history.at(-1).note,'Fehlbuchung');
assert.equal(store.get('benefitUsage').history.at(-1).after,0);

// Grants require an amount. Books and services use a note.
for (const [id,limit] of [['faction-most-careful-order-of-skilled-smiths-and-metalforgers',200],
                          ['faction-guild-of-apothecaries-and-physicians',null],
                          ['wiki-ddb5fcdf59d84e',200], ['candlekeep',null]]) {
  store.set('ledger',{['a1::'+id]:50});
  Object.assign(target.dataset,{factionId:id,perkId:'builtin-50',usageAction:'use'});
  const before=store.get('benefitUsage').history.length;
  if (limit) {
    dialog.input=async()=>({amountGP:limit+1});
    await redeem();
    assert.equal(store.get('benefitUsage').history.length,before);
  }
  dialog.input=async({content})=>{
    assert.equal(content.includes('name="amountGP"'),!!limit);
    return limit ? {amountGP:180} : {note:'Bewilligt'};
  };
  await redeem();
  const events=store.get('benefitUsage').history;
  assert.equal(events.length,before+1);
  assert.equal(events.at(-1).amountGP,limit?180:undefined);
  assert.equal(events.at(-1).factionId,id);
}

const rewardActions=a.constructor.DEFAULT_OPTIONS.actions;
store.set('ledger',{'a1::harpers':10});
store.set('benefitUsage',{uses:{},history:[]});
await rewardActions.showRewards.call(a);
assert.ok(a.lastContext.rewardsView);
const available=a.lastContext.browser.items.find(item=>item.canUse);
assert.equal(available.actorId,'a1');
Object.assign(target.dataset,{actorId:available.actorId,factionId:available.factionId,perkId:available.id,usageAction:'use'});
dialog.input=async()=>({note:'Über Übersicht'});
await redeem();
assert.equal(a.lastContext.browser.counts.spent,1);
target.dataset.usageAction='restore';
dialog.input=async()=>({note:'Korrektur'});
await redeem();
assert.equal(a.lastContext.browser.counts.spent,0);
await rewardActions.showRewards.call(a,null,{dataset:{scope:'catalog'}});
assert.ok(a.lastContext.browser.catalog);
await rewardActions.rewardPage.call(a,null,{dataset:{step:'1'}});
assert.equal(a.lastContext.browser.pageNumber,2);
await rewardActions.clearRewards.call(a);
assert.equal(a.lastContext.browser.pageNumber,1);
const dashboardScope=a.showAllCharacters;
await rewardActions.showRewards.call(a,null,{dataset:{scope:'party'}});
await rewardActions.toggleRewardScope.call(a);
assert.equal(a.lastContext.browser.showAll,true);
assert.equal(a.showAllCharacters,dashboardScope);

// Ownership alone does not make an actor a participant, even with Renown.
const concept={...actor,id:'test',name:'Testkonzept'};
delete concept.assignedToPlayer;
game.actors.push(concept);
game.users.contents=[{id:'owner',active:false,character:actor},{id:'other',character:null},
  {id:'gm',isGM:true,character:concept},{id:'shared',character:actor}];
store.set('ledger',{'a1::harpers':10,'test::harpers':10});
a.showAllCharacters=a.rewardShowAll=a.group.showAll=false;
await rewardActions.showDashboard.call(a);
assert.deepEqual(a.lastContext.party.cards.map(c=>c.id),['a1']);
assert.deepEqual(questApp.roster().map(c=>c.id),['a1']);
await rewardActions.showRewards.call(a,null,{dataset:{scope:'party'}});
assert.deepEqual(a.lastContext.browser.actors.map(x=>x.value),['a1']);
await rewardActions.toggleRewardScope.call(a);
assert.ok(a.lastContext.browser.actors.some(x=>x.value==='test'));
await rewardActions.showGroup.call(a);
await rewardActions.selectGroupRoster.call(a,null,{dataset:{mode:'all'}});
assert.deepEqual([...a.group.ids],['a1']);
await rewardActions.showDashboard.call(a);
const uses={};
for(const actorId of ['a1','test']) {
  uses[JSON.stringify([actorId,'harpers','builtin-10'])]={actorId,factionId:'harpers',perkId:'builtin-10',count:1};
}
store.set('benefitUsage',{uses,history:[]});
dialog.confirm=async()=>true;
await rewardActions.resetAdventureUses.call(a,null,{dataset:{}});
assert.deepEqual(Object.values(store.get('benefitUsage').uses).map(x=>x.actorId),['test']);
game.users.contents=[{id:'owner',character:null}];
await a.render();
assert.equal(a.lastContext.party.characterCount,0);
game.users.contents[0].character=concept;
await a.render();
assert.deepEqual(a.lastContext.party.cards.map(c=>c.id),['test']);
dialog.confirm=async()=>{game.users.contents[0].character=actor;return true;};
await rewardActions.resetAdventureUses.call(a,null,{dataset:{}});
assert.equal(Object.values(store.get('benefitUsage').uses)[0].actorId,'test');
console.log('PASS: offline assignment, shared actors, test sheets, no assignment and reset isolation');

// Search the real catalog without replacing the input or scheduling a render.
await rewardActions.showManager.call(a);
await rewardActions.clearFilters.call(a);
a.page=1;
const previous=a.element;
const controls=new Map();
const node=()=>({dataset:{},classList:{add(){},toggle(){}},querySelector:()=>node()});
const getControl=selector=>{
  if (!controls.has(selector)) controls.set(selector,{
    ...node(),content:{firstElementChild:{cloneNode:node}},
    addEventListener(event,fn){this[event]=fn;},
    replaceChildren(...rows){this.rows=rows;}
  });
  return controls.get(selector);
};
a.element={querySelector:getControl,ownerDocument:{createElement:node}};
const initialContext=a.lastContext;
a._onRender(initialContext,{});
const input=getControl('[data-role="search"]');
const list=getControl('.frn-faction-list');
input.value='';
const fullCatalog=mod.api.getFactions();
for(const ch of 'Zhentarim'){
  input.value+=ch;
  input.input({target:input});
  assert.equal(a.page,0);
  assert.deepEqual(list.rows.map(row=>row.dataset.id),filterCatalog(fullCatalog,{query:input.value}).slice(0,100).map(f=>f.id));
}
assert.ok(list.rows.some(row=>row.dataset.id==='zhentarim'));
input.value='no-such-faction-123';input.input({target:input});
assert.equal(list.rows[0].className,'frn-empty');
input.value='';input.input({target:input});
assert.equal(list.rows.length,100);
await new Promise(resolve=>setTimeout(resolve,250));
assert.equal(a.lastContext,initialContext);
a.element=previous;
console.log('PASS: live catalog search preserves the manager and resets pagination');
