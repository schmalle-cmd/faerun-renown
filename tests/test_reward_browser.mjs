import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mergeCatalog,rewardsFor} from '../src/core.mjs';
import {rewardBrowser} from '../src/reward-browser.mjs';
import {REGIONAL_REWARDS} from '../src/regional-rewards.mjs';
import {PROFILES} from '../src/profiles.mjs';
import {sheetRows} from '../src/sheet.mjs';
import {usageKey} from '../src/usage.mjs';
const data = file => JSON.parse(readFileSync(new URL('../data/'+file+'.json',import.meta.url)));
const factions=mergeCatalog(data('seed-factions'),data('wiki-organizations'),[]);
const actors=['Ada','Ben','SL'].map(name=>({name,id:name,type:'character',assignedToPlayer:name!=='SL'}));
const ledger={'Ada::harpers':10,'Ben::harpers':1,'SL::harpers':50,'Ada::missing':99,'ghost::harpers':3};
const usage={uses:{[usageKey('Ada','harpers','builtin-10')]:{count:1}},history:[{note:'Geheim'}]};
const browse=(filters,all)=>rewardBrowser(actors,factions,ledger,usage,filters,all);
const view=browse();
assert.deepEqual(view.counts,{available:1,spent:1,locked:6});
assert.equal(browse({},true).total,12);
assert.equal(browse({actorId:'SL'}).total,0);
assert.equal(browse({status:'locked',actorId:'Ben'}).items[0].missing,2);
assert.equal(browse({mode:'permanent',status:'available'}).items[0].canUse,false);
const spent=browse({factionId:'harpers',actorId:'Ada',type:'Gefallen',query:'RECHERCHE gerucht',mode:'adventure',status:'spent'});
assert.equal(spent.total,1);
assert.ok(spent.items[0].canRestore&&!spent.items[0].canUse);
assert.ok(!JSON.stringify(view).includes('Geheim'));
assert.equal(browse({query:'nichtsgefunden'}).total,0);
const preview=browse({catalog:true});
const expected=4*(Object.keys(PROFILES).length+Object.keys(REGIONAL_REWARDS).length);
assert.equal(preview.total,expected);
assert.equal(preview.items.length,20);
assert.equal(browse({catalog:true,page:999}).pageNumber,preview.pages);
const keys=new Set();
for(let page=0;page<preview.pages;page++) {
  for(const item of browse({catalog:true,page}).items) {
    assert.ok(!item.canUse&&!item.canRestore&&!item.actorId);
    keys.add(item.factionId+':'+item.id);
  }
}
assert.equal(keys.size,expected);
const f=factions.find(f=>f.id==='harpers');
assert.equal(sheetRows([f],ledger,'Ben')[0].preview.titles,rewardsFor(f,3)[0].title);
assert.equal(sheetRows([f],ledger,'SL')[0].preview,null);
const custom={...f,profile:{ranks:[{threshold:0,title:'Gast'},{threshold:7,title:'Freund'}],
 perks:[{id:'p',threshold:7,title:'Bücherei',description:'Zugang',type:'Hausrecht',usageMode:'manual',usageLimit:2}]}};
const own=rewardBrowser(actors,[custom],ledger,usage,{query:'bucherei',actorId:'Ada'}).items[0];
assert.equal(own.remaining,2);
assert.ok(own.canUse);
assert.equal(rewardBrowser([], [custom], {}, {}, {catalog:true}).total,1);
console.log('PASS: roster, search, filters, preview, pagination, custom rewards and privacy');
