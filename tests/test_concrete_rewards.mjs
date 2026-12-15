import {PROFILES} from '../src/profiles.mjs';
import {fundingLimit} from '../src/redemption.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mergeCatalog, rewardsFor} from '../src/core.mjs';
import {CONCRETE_PERKS} from '../src/concrete-rewards.mjs';
import {sheetRows} from '../src/sheet.mjs';
import {partyDashboard} from '../src/dashboard.mjs';
import {changeUsage, decorateBenefit, resetAdventure} from '../src/usage.mjs';
import {makeBackup, validateBackup, planRestore} from '../src/backup.mjs';

const data = file => JSON.parse(readFileSync(new URL('../data/'+file+'.json', import.meta.url)));
const catalog = mergeCatalog(data('seed-factions'), data('wiki-organizations'), []);
const actor = {id:'a', name:'Ada', type:'character', assignedToPlayer:true};
const guilds = new Map([
  ['faction-bakers-guild', {mode:'adventure', cap:undefined}],
  ['faction-fellowship-of-bowyers-and-fletchers', {mode:'adventure', cap:undefined}],
  ['faction-guild-of-glassblowers-glaziers-and-spectacle-makers', {mode:'adventure', cap:180}],
  ['faction-vintners-distillers-and-brewers-guild', {mode:'adventure', cap:undefined}],
  ['faction-stationers-guild', {mode:'adventure', cap:undefined}],
  ['faction-surveyors-map-and-chart-makers-guild', {mode:'adventure', cap:150}],
  ['faction-splendid-order-of-armorers-locksmiths-and-finesmiths', {mode:'permanent', cap:undefined}],
  ['faction-guild-of-stonecutters-masons-potters-and-tile-makers', {mode:'permanent', cap:200}],
  ['faction-guild-of-fine-carvers', {mode:'permanent', cap:undefined}],
  ['faction-guild-of-trusted-pewterers-and-casters', {mode:'permanent', cap:120}],
  ['faction-most-excellent-order-of-weavers-and-dyers', {mode:'permanent', cap:undefined}],
  ['faction-league-of-skinners-and-tanners', {mode:'permanent', cap:undefined}],
  ['faction-order-of-master-taylors-glovers-and-mercers', {mode:'permanent', cap:150}],
  ['faction-order-of-cobblers-and-corvisers', {mode:'permanent', cap:undefined}],
  ['faction-saddlers-and-harness-makers-guild', {mode:'permanent', cap:150}],
  ['faction-order-of-master-shipwrights', {mode:'permanent', cap:250}],
  ['faction-stablemasters-and-farriers-guild', {mode:'permanent', cap:undefined}],
  ['faction-scrivners-scribes-and-clerks-guild', {mode:'permanent', cap:undefined}],
  ['faction-most-careful-order-of-skilled-smiths-and-metalforgers', {mode:'adventure', cap:200}],
  ['faction-guild-of-apothecaries-and-physicians', {mode:'adventure', cap:undefined}],
  ['faction-carpenters-roofers-and-plaisterers-guild', {mode:'adventure', cap:250}],
]);
assert.deepEqual(Object.keys(CONCRETE_PERKS).sort(),Object.keys(PROFILES).sort());
for (const id of Object.keys(CONCRETE_PERKS)) {
  const faction = catalog.find(f => f.id === id);
  assert.ok(faction, id);
  const perks = rewardsFor(faction, 50);
  assert.equal(perks[1].usageMode, id === 'emerald-enclave' ? 'manual' : (guilds.get(id)?.mode ?? 'adventure'));
  assert.equal(perks[2].usageMode, 'adventure');
  for (const [i, threshold] of [3,10,25,50].entries()) {
    const ledger = {['a::'+id]:threshold, ['other::'+id]:50};
    const row = sheetRows([faction], ledger, 'a')[0];
    const party = partyDashboard([actor], [faction], ledger).cards[0].factions[0];
    assert.equal(row.benefits.length, i+1);
    assert.deepEqual(row.benefits, party.benefits.map(({title,description,tracked,usageLabel}) => tracked ? {title,description,usageLabel} : {title,description}));
    assert.match(row.benefits[i].description, /SL-Freigabe/);
    assert.equal(perks[i].id, 'builtin-'+threshold);
  }
  const override = {title:'Eigener Vorteil', description:'<b>Text</b>', threshold:3};
  assert.deepEqual(sheetRows([{...faction,profile:{ranks:[{threshold:0,title:'Gast'},{threshold:3,title:'Partner'}],perks:[override]}}],
    {['a::'+id]:50}, 'a')[0].benefits, [{title:override.title,description:override.description}]);
}

const faction = catalog.find(f => f.id === 'adventurer-guild-waterdeep');
const perk = rewardsFor(faction,50)[3];
assert.equal(perk.usageMode,'once');
const when = '2026-12-15T10:00:00.000Z';
const meta = {actorId:'a',factionId:faction.id,perk,action:'use',when,gm:'SL',actorName:actor.name,factionName:faction.name};
const benefitUsage = changeUsage({},{...meta,details:{amountGP:180.25,note:'Expedition'}});
assert.equal(resetAdventure(benefitUsage,['a'],()=>perk).count,0);
const source = {customFactions:[],factionOverrides:{},ledger:{['a::'+faction.id]:25},history:[],
  benefitUsage,campaignYear:1492,showPlayerRenown:true,quests:[]};
const backup = validateBackup(JSON.parse(JSON.stringify(makeBackup(source,[actor],'test','Test',when))));
const restored = planRestore(backup,{a:'b'},[{...actor,id:'b'}],[faction],source).next;
for (const points of [25,50]) {
  const view = decorateBenefit(rewardsFor(faction,points)[3],restored.benefitUsage,'b',faction.id);
  assert.equal(view.spent,true);
  assert.equal(view.canUse,false);
}
assert.throws(()=>changeUsage(restored.benefitUsage,{...meta,actorId:'b'}), /verbraucht/);
console.log('PASS: concrete rewards, sheet, dashboard, overrides and restored grant');
assert.equal(restored.benefitUsage.history[0].amountGP,180.25);
assert.equal(restored.benefitUsage.history[0].note,'Expedition');
const projected = sheetRows([faction],{['b::'+faction.id]:50},'b',restored.benefitUsage)[0].benefits[3];
assert.match(projected.usageLabel,/0\/1 verfügbar/);
assert.equal(projected.note,undefined);
assert.equal(projected.amountGP,undefined);
for (const invalid of [{amountGP:-1},{amountGP:0.001},{amountGP:'10'},{note:'x'.repeat(501)}]) {
  const copy = structuredClone(backup);
  Object.assign(copy.benefitUsage.history[0], invalid);
  assert.throws(()=>validateBackup(copy));
}

const churches = new Map([
  ['church-mystra', 150],
  ['church-lathander', 250],
  ['church-eilistraee', 150],
  ['faction-church-of-tyr', undefined],
  ['faction-church-of-helm', undefined],
  ['faction-church-of-ilmater', 200],
  ['faction-church-of-tempus', 200],
  ['faction-church-of-waukeen', 250],
  ['faction-church-of-gond', undefined],
  ['faction-church-of-oghma', undefined],
]);
for (const [id,cap] of churches) {
  const church = catalog.find(f => f.id===id);
  const rewards = rewardsFor(church,50);
  assert.deepEqual(rewards.map(p=>p.usageMode),['permanent','adventure','adventure','once'],id);
  assert.equal(fundingLimit(church,rewards[3]),cap);
  assert.equal(fundingLimit({...church,profile:{}},rewards[3]),undefined);
  if (cap) assert.ok(rewards[3].description.includes(cap+' GP'));
  const book = { ...meta, factionId:id, factionName:church.name };
  let state = changeUsage({},{...book,perk:rewards[1]});
  assert.equal(decorateBenefit(rewards[1],state,'a',id).spent,true);
  state = changeUsage(state,{...book,perk:rewards[3]});
  const reset = resetAdventure(state,['a'],(_actor,_id,key)=>rewards.find(p=>p.id===key));
  assert.equal(reset.count,1);
  assert.equal(decorateBenefit(rewards[1],reset.state,'a',id).remaining,1);
  assert.throws(()=>changeUsage(reset.state,{...book,perk:rewards[3]}),/verbraucht/);
}

assert.equal(guilds.size,21);
for (const [id,{mode,cap}] of guilds) {
  const guild = catalog.find(f=>f.id===id);
  const perks = rewardsFor(guild,50);
  assert.deepEqual(perks.map(p=>p.usageMode),['permanent',mode,'adventure','once'],id);
  assert.equal(fundingLimit(guild,perks[3]),cap);
  assert.equal(fundingLimit({...guild,profile:{}},perks[3]),undefined);
  if (cap) assert.ok(perks[3].description.includes(cap+' GP'));
  else assert.match(perks[3].description,/Buchstudium/);
  const favor = perks[2];
  if (favor.title==='Rohstoffrabatt') assert.match(favor.description,/10 %.*Höchstens \d+ GP.*Nicht mit anderen/);
  if (favor.title==='Werkzeugleihe') assert.match(favor.description,/drei Tage.*zurückgeben/);
  let state = {};
  for (const perk of perks.filter(p=>p.usageMode!=='permanent')) {
    state=changeUsage(state,{...meta,factionId:id,factionName:guild.name,perk});
  }
  const reset=resetAdventure(state,['a'],(_actor,_id,key)=>perks.find(p=>p.id===key));
  assert.equal(reset.count,mode==='adventure'?2:1);
  assert.equal(decorateBenefit(favor,reset.state,'a',id).remaining,1);
  assert.equal(decorateBenefit(rewardsFor(guild,50)[3],reset.state,'a',id).spent,true);
}

const patronage = new Map([
  ['wiki-ddb5fcdf59d84e',200],
  ['wiki-eb320d86852090',180],
  ['wiki-efc7d2b8ec23c5',undefined],
  ['wiki-2dcfcedd338fa3',250],
  ['wiki-af220d3eba95d0',undefined],
  ['wiki-a7da751ee6352a',200],
  ['wiki-d4b9503b3a8c70',undefined],
  ['wiki-461d33b990106c',200],
  ['wiki-a340aa1a788ee6',250],
  ['faction-hhune',200],
  ['faction-crownsilver',250],
  ['faction-truesilver',undefined],
  ['faction-house-baenre',undefined],
  ['faction-guild-of-watermen',150],
  ['faction-fellowship-of-innkeepers',180],
  ['faction-master-mariners-guild',250],
  ['purple-dragons',undefined],
  ['war-wizards',undefined],
  ['faction-griffon-cavalry',undefined],
  ['flaming-fist',200],
  ['candlekeep',undefined],
  ['xanathar-guild',undefined],
  ['bregan-daerthe',undefined],
]);
assert.equal(patronage.size,23);
for (const [id,cap] of patronage) {
  const org = catalog.find(f=>f.id===id);
  const perks = rewardsFor(org,50);
  assert.deepEqual(perks.map(p=>p.usageMode),['permanent','adventure','adventure','once'],id);
  assert.equal(fundingLimit(org,perks[3]),cap);
  assert.equal(fundingLimit({...org,profile:{}},perks[3]),undefined);
  if (cap) assert.ok(perks[3].description.includes(cap+' GP'));
  const entry = {...meta,factionId:id,factionName:org.name};
  let state = changeUsage({},{...entry,perk:perks[1]});
  assert.equal(decorateBenefit(perks[2],state,'a',id).remaining,1);
  for (const perk of perks.slice(2)) state=changeUsage(state,{...entry,perk});
  const reset=resetAdventure(state,['a'],(_actor,_id,key)=>perks.find(p=>p.id===key));
  assert.equal(reset.count,2);
  assert.equal(decorateBenefit(perks[3],reset.state,'a',id).spent,true);
  assert.equal(decorateBenefit(perks[3],reset.state,'b',id).remaining,1);
  assert.throws(()=>changeUsage(reset.state,{...entry,perk:perks[3]}),/verbraucht/);
}
