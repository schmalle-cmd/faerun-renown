import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {promotionRows,recipients,promotionContent,publishPromotions} from '../src/rank-notifications.mjs';
import {WATERDEEP_PROFILES} from '../src/waterdeep-profiles.mjs';
import {PROFILES} from '../src/profiles.mjs';
import {rankFor,rewardsFor,factionRules,rankLadder,mergeCatalog} from '../src/core.mjs';
import {validateProfile} from '../src/editor-data.mjs';
const load=async file=>JSON.parse(await readFile(new URL('../data/'+file,import.meta.url)));
const catalog=mergeCatalog(await load('seed-factions.json'),await load('wiki-organizations.json'),[]);
assert.equal(Object.keys(WATERDEEP_PROFILES).length,22);assert.equal(Object.keys(PROFILES).length,67);
for(const id of Object.keys(WATERDEEP_PROFILES)){
 const f=catalog.find(f=>f.id===id);
 // The public repo can be tested before importing the optional wiki catalog.
 if(!f&&id.startsWith('wiki-'))continue;
 assert.ok(f,id);assert.deepEqual(rankLadder(f).map(r=>r.threshold),[0,3,10,25,50]);
 assert.equal(new Set(rankLadder(f).map(r=>r.title)).size,5);
 validateProfile({ranks:rankLadder(f),perks:rewardsFor(f,0),rules:factionRules(f,0).rules,downtime:true});
}
const actor={id:'a',name:'<Test>',testUserPermission:u=>u.id==='owner'},faction={id:'harpers',name:'Harpers & Friends',archetype:'intrigue'},users=[{id:'gm',isGM:true},{id:'owner'},{id:'other'}];
const rows=[{actorId:'a',factionId:'harpers',before:2,after:26},{actorId:'a',factionId:'harpers',before:26,after:27},{actorId:'a',factionId:'harpers',before:27,after:2}];
const p=promotionRows(rows,[faction],[actor]);assert.equal(p.length,1);assert.equal(p[0].newRank,'Wise Owl');assert.equal(p[0].perks.length,3);assert.match(promotionContent(p[0]),/&lt;Test&gt;/);assert.match(promotionContent(p[0]),/Harpers &amp; Friends/);assert.ok(!promotionContent(p[0]).includes('<Test>'));
assert.deepEqual(recipients(actor,users,'owners',true,'gm'),['gm','owner']);assert.deepEqual(recipients(actor,users,'public',true,'gm'),[]);assert.deepEqual(recipients(actor,users,'public',false,'gm'),['gm']);assert.deepEqual(recipients(actor,users,'gm',true,'gm'),['gm']);assert.equal(recipients(actor,[],'owners',false,null),null);
let messages=[];const args={rows,factions:[faction],actors:[actor],users,mode:'owners',showPlayers:true,gmId:'gm',create:async x=>messages.push(x)};
assert.deepEqual(await publishPromotions(args),{sent:1,failed:0});assert.deepEqual(messages[0].whisper,['gm','owner']);assert.deepEqual(await publishPromotions({...args,mode:'off'}),{sent:0,failed:0});assert.equal(messages.length,1);
const warn=console.warn;console.warn=()=>{};try{assert.deepEqual(await publishPromotions({...args,create:async()=>{throw Error('Chat down')}}),{sent:0,failed:1});}finally{console.warn=warn;}
const custom={...faction,profile:{ranks:[{threshold:0,title:'Gast'},{threshold:7,title:'<Meister>'}],perks:[{id:'special',threshold:7,title:'Eigener Vorteil',description:'<b>Text</b>'}],rules:[]}};
const cp=promotionRows([{actorId:'a',factionId:'harpers',before:6,after:7}],[custom],[actor])[0];assert.equal(cp.newRank,'<Meister>');assert.match(promotionContent(cp),/&lt;b&gt;Text&lt;\/b&gt;/);
console.log('PASS: 22 Waterdeep profiles, multi-rank promotion, custom profiles, private routing, escaping, opt-out and chat failure');
