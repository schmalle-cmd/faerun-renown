import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ARCHETYPE_RANKS, EXPANDED_PROFILES} from '../src/expanded-profiles.mjs';
import {rankFor,rankLadder,rankOrigin,rewardsFor,factionRules,mergeCatalog,VALID_ARCHETYPES,normaliseFaction} from '../src/core.mjs';
import {PROFILES} from '../src/profiles.mjs';
import {partyDashboard} from '../src/dashboard.mjs';
import {sheetRows} from '../src/sheet.mjs';
import {validateProfile,applyOverrides} from '../src/editor-data.mjs';
import {decorateBenefit,changeUsage} from '../src/usage.mjs';
import {applyInferredMetadata,applyHistoricalEvidence,applyInstitutionContinuity} from '../src/history-catalog.mjs';
const load=async file=>JSON.parse(await readFile(new URL('../data/'+file,import.meta.url)));
const [seed,wiki,inferred,evidence,reviewed,institutions]=await Promise.all(['seed-factions.json','wiki-organizations.json','history-inferred.json','history-evidence.json','history-reviewed.json','history-institutions.json'].map(load));
assert.equal(Object.keys(EXPANDED_PROFILES).length,27);
assert.equal(Object.keys(PROFILES).length,67);
assert.deepEqual(Object.keys(ARCHETYPE_RANKS).sort(),[...VALID_ARCHETYPES].sort());
const base=mergeCatalog(seed,wiki,[]);
const catalog=applyHistoricalEvidence(applyInstitutionContinuity(applyInferredMetadata(base,inferred,evidence,reviewed),institutions,evidence,reviewed),evidence,reviewed);
const actor={id:'a',name:'A',type:'character',assignedToPlayer:true};
for(const type of VALID_ARCHETYPES){
 const f={id:'fallback-test',name:'Test',archetype:type};
 const ladder=rankLadder(f);
 assert.deepEqual(ladder.map(r=>r.threshold),[0,3,10,25,50]);
 assert.equal(new Set(ladder.map(r=>r.title)).size,5);
 assert.equal(rankFor(3,f).title,ARCHETYPE_RANKS[type][0]);
 assert.equal(rankFor(3,f).nextTitle,ARCHETYPE_RANKS[type][1]);
 assert.equal(rankFor(50,f).nextTitle,null);
}
const noble={id:'noble-test',name:'House Example',archetype:'noble',metadataInference:{nobleContinuity:true}};
assert.equal(rankFor(10,noble).title,'Freund des Hauses Example');
assert.equal(rankFor(10,{...noble,name:'Council',metadataInference:{}}).title,'Bewährter Fürsprecher');
for(const f of catalog){
 const ladder=rankLadder(f);
 assert.ok(ladder.every(r=>r.title.length>0&&r.title.length<=120),f.id);
 const points=25, ledger={[`a::${f.id}`]:points};
 const rank=rankFor(points,f);
 const d=partyDashboard([actor],[f],ledger).cards[0].factions[0];
 const s=sheetRows([f],ledger,'a')[0];
 assert.deepEqual([d.rank,d.next,d.nextTitle,d.rankOrigin],[rank.title,rank.next,rank.nextTitle,rankOrigin(f)],f.id);
 assert.deepEqual([s.rank,s.next,s.nextTitle,s.rankOrigin],[d.rank,d.next,d.nextTitle,d.rankOrigin],f.id);
 assert.deepEqual(rewardsFor(f,50).map(p=>p.id),['builtin-3','builtin-10','builtin-25','builtin-50'],f.id);
 // The generated profile must remain editable using the existing editor's validation.
 validateProfile({ranks:ladder,perks:rewardsFor(f,0),rules:factionRules(f,0).rules,downtime:true});
}
const f=catalog.find(f=>f.id==='church-mystra');
assert.equal(rankFor(10,f).title,'Hüter des Wissens');
assert.equal(rankOrigin(f),'Individuell · Homebrew');
const used=changeUsage({uses:{},history:[]},{actorId:'a',factionId:f.id,perk:rewardsFor(f,10)[1],action:'use'});
assert.equal(decorateBenefit(rewardsFor(f,25)[1],used,'a',f.id).spent,true);
const overridden=applyOverrides([f],{[f.id]:{profile:{ranks:[{threshold:0,title:'Gast'},{threshold:7,title:'Mein Titel'}],perks:[],rules:[],downtime:false}}},normaliseFaction)[0];
assert.equal(rankFor(10,overridden).title,'Mein Titel');
assert.equal(rankOrigin(overridden),'Eigenes Profil');
assert.equal(sheetRows([overridden],{[`a::${f.id}`]:10},'a')[0].rank,'Mein Titel');
assert.equal(rankFor(1,catalog.find(f=>f.id==='harpers')).title,'Watcher');
console.log(`PASS: 27 new profiles, 12 archetypes, ${catalog.length} catalog entries, custom title precedence, title and next-title consistency, stable perk IDs and usage`);
