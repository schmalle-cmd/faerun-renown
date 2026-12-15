import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {applyHistoricalEvidence,historicalSummary} from "../src/history-catalog.mjs";
import {yearStatus,mergeCatalog} from "../src/core.mjs";
const load=async file=>JSON.parse(await readFile(new URL("../data/"+file,import.meta.url)));
const seed=await load("seed-factions.json"), wiki=await load("wiki-organizations.json"), evidence=await load("history-evidence.json");
const raw=[...seed,...wiki];const out=applyHistoricalEvidence(raw,evidence);
assert.deepEqual(raw.map(x=>x.id),out.map(x=>x.id));
for(const r of out){const e=evidence[r.id];if(e){assert.equal(yearStatus(r,1492),e.status1492);assert.ok(r.historyEvidence);}}
const edited=applyHistoricalEvidence([{id:"wiki-7d97ed3581696d",name:"Feathergale Knights"}],evidence,{"wiki-7d97ed3581696d":{status1492:"active",endDR:null,evidenceNote:"DM alternative",evidenceUrl:"https://example.com"}});assert.equal(yearStatus(edited[0],1492),"active");
assert.equal(mergeCatalog(applyHistoricalEvidence(seed,evidence),applyHistoricalEvidence(wiki,evidence),[]).length,raw.length);
console.log("PASS: overlay IDs, statuses, source notes, reviewed precedence and catalog size",raw.length,historicalSummary(out,1492,yearStatus));
