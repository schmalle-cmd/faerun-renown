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
const actor = {id:'a', name:'Ada', type:'character', hasPlayerOwner:true};
assert.equal(Object.keys(CONCRETE_PERKS).length, 13);
for (const id of Object.keys(CONCRETE_PERKS)) {
  const faction = catalog.find(f => f.id === id);
  assert.ok(faction, id);
  const perks = rewardsFor(faction, 50);
  assert.equal(perks[1].usageMode, id === 'emerald-enclave' ? 'manual' : 'adventure');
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
