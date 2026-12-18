import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {applyHistoricalEvidence,applyInferredMetadata,applyInstitutionContinuity,assumedContinuity} from '../src/history-catalog.mjs';
import {mergeCatalog,yearStatus,rewardsFor,rankLadder,factionRules} from '../src/core.mjs';
import {validateProfile} from '../src/editor-data.mjs';
import {decorateBenefit,usageKey} from '../src/usage.mjs';
import {REGIONAL_REWARDS} from '../src/regional-rewards.mjs';
import {PROFILES} from '../src/profiles.mjs';
import {rewardBrowser} from '../src/reward-browser.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const evidence=load('history-evidence'),reviewed=load('history-reviewed');
const raw=[...load('seed-factions'),...load('wiki-organizations')];
const inferred=applyInferredMetadata(raw,load('history-inferred'),evidence,reviewed);
const institutions=applyInstitutionContinuity(inferred,load('history-institutions'),evidence,reviewed);
const catalog=mergeCatalog(applyHistoricalEvidence(institutions,evidence,reviewed),[],[]);
const active=catalog.filter(f=>yearStatus(f,1492)==='active');
const ids=new Set(active.map(f=>f.id));
const assumed=active.filter(f=>assumedContinuity(f,1492,yearStatus));
assert.ok(assumed.length && active.length>assumed.length);
for(const id of Object.keys(REGIONAL_REWARDS)) {
  assert.ok(ids.has(id),id);
  assert.ok(!PROFILES[id],id);
}
const titles=new Set(),texts=new Set();
for(const f of active) {
  assert.ok(REGIONAL_REWARDS[f.id]||PROFILES[f.id],f.name);
  const perks=rewardsFor(f,50);
  validateProfile({ranks:rankLadder(f),perks,rules:factionRules(f,0).rules,downtime:true});
  for(const [i,p] of perks.entries()) {
    assert.equal(p.id,'builtin-'+[3,10,25,50][i]);
    assert.match(p.description,/SL-Freigabe/);
    assert.doesNotMatch(p.description,/undefined|\{name\}/);
    assert.ok(!titles.has(p.title),p.title);
    titles.add(p.title);
    texts.add(p.description);
  }
  assert.deepEqual(rewardsFor({...f,profile:{perks:[]}},50),[]);
}
assert.equal(texts.size,4*active.length);
assert.equal(rewardBrowser([],active,{}, {},{catalog:true}).total,texts.size);
const zh=active.find(f=>f.id==='zhentarim');
const path=rewardsFor(zh,50);
assert.deepEqual(path.map(p=>p.usageMode),['permanent','adventure','adventure','permanent']);
assert.match(path[0].description,/Decknamen/);
assert.match(path[1].description,/Informant/);
assert.match(path[2].description,/Zelle/);
assert.match(path[3].description,/bürgen/);
const uses={[usageKey('a',zh.id,'builtin-10')]:{count:1}};
assert.ok(decorateBenefit(path[1],{uses},'a',zh.id).spent);
console.log('PASS:',active.length,'active including',assumed.length,'assumed,',texts.size,'distinct benefits');
