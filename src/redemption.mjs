import {decorateBenefit} from './usage.mjs';
import {rankFor} from './core.mjs';

// Only unmodified campaign grants have a fixed funding ceiling.
const grants = new Map([
  ['wiki-ddb5fcdf59d84e',200],
  ['wiki-eb320d86852090',180],
  ['wiki-2dcfcedd338fa3',250],
  ['wiki-a7da751ee6352a',200],
  ['wiki-461d33b990106c',200],
  ['wiki-a340aa1a788ee6',250],
  ['faction-hhune',200],
  ['faction-crownsilver',250],
  ['faction-guild-of-watermen',150],
  ['faction-fellowship-of-innkeepers',180],
  ['faction-master-mariners-guild',250],
  ['flaming-fist',200],
  ['faction-guild-of-glassblowers-glaziers-and-spectacle-makers',180],
  ['faction-surveyors-map-and-chart-makers-guild',150],
  ['faction-guild-of-stonecutters-masons-potters-and-tile-makers',200],
  ['faction-guild-of-trusted-pewterers-and-casters',120],
  ['faction-order-of-master-taylors-glovers-and-mercers',150],
  ['faction-saddlers-and-harness-makers-guild',150],
  ['faction-order-of-master-shipwrights',250],
  ['faction-most-careful-order-of-skilled-smiths-and-metalforgers',200],
  ['faction-carpenters-roofers-and-plaisterers-guild',250],
  ['church-mystra',150],
  ['church-lathander',250],
  ['church-eilistraee',150],
  ['faction-church-of-ilmater',200],
  ['faction-church-of-tempus',200],
  ['faction-church-of-waukeen',250],
  ['adventurer-guild-waterdeep',250], ['order-gauntlet',200],
  ['watchful-order',250], ['faction-church-of-tymora',300], ['wiki-a1b5d2ca947463',250]
]);

export function fundingLimit(faction,perk) {
  if (faction.profile) return;
  if (perk.id==='builtin-50') return grants.get(faction.id);
  if (perk.id==='builtin-25' && ['adventurer-guild-waterdeep','wiki-a1b5d2ca947463'].includes(faction.id)) return 50;
}

const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

export async function confirmRedemption({actor,faction,points,perk,action,usage}) {
  const view = decorateBenefit(perk,usage,actor.id,faction.id);
  const undo = action==='restore';
  if (!(undo ? view.canRestore : view.canUse)) throw new Error('Diese Buchung ist nicht verfügbar.');
  const cap = undo ? undefined : fundingLimit(faction,perk);
  const label = undo ? 'Eine Nutzung zurücknehmen' : 'Einlösung bestätigen';
  const content = `<p><strong>${escape(actor.name)} · ${escape(faction.name)}</strong><br>
    ${escape(rankFor(points,faction).title)} · ${points} Renown</p>
    <p><strong>${escape(perk.title)}</strong><br>${escape(perk.description)}</p>
    <p>${escape(view.usageLabel)} · Danach ${view.remaining+(undo?1:-1)}/${view.usageLimit}</p>
    ${cap ? `<label>Gewährter Betrag in GP (max. ${cap})<input name="amountGP" type="number" min="0.01" max="${cap}" step="0.01" required></label>` : ''}
    <label>${undo?'Grund der Rücknahme (Pflichtfeld)':'Gewährte Leistung / Notiz (optional)'}
    <textarea name="note" rows="3" maxlength="500" ${undo?'required':''}></textarea></label>
    <small>Nur Protokollierung. Keine automatische Vergabe. Keine vertraulichen Angaben eintragen.</small>`;
  const form = await foundry.applications.api.DialogV2.input({
    window:{title:label}, content, ok:{label}, modal:true, rejectClose:false
  });
  if (!form) return null;
  const note = String(form.note??'').trim();
  if (undo && !note) throw new Error('Bitte die Rücknahme begründen.');
  const details = note ? {note} : {};
  if (cap) {
    const amountGP = Number(form.amountGP);
    if (!(amountGP>0 && amountGP<=cap)) throw new Error(`Betrag muss zwischen 0,01 und ${cap} GP liegen.`);
    details.amountGP = amountGP;
  }
  return details;
}
