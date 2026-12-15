import {decorateBenefit} from './usage.mjs';
import { rankFor, rankOrigin, rewardsFor } from './core.mjs';

// Read-only projection of the existing world ledger, not duplicate Actor data.
export function sheetRows(factions, ledger, actorId, usage = {}) {
  return factions.flatMap(f => {
    const points = Math.max(0, Math.trunc(Number(ledger[`${actorId}::${f.id}`]) || 0));
    if (!points) return [];
    const rank = rankFor(points, f);
    const next = rank.next;
    const perks = rewardsFor(f, points);
    const upcoming = perks.find(p=>!p.unlocked);
    const preview = upcoming ? {
      missing:upcoming.threshold-points,
      titles:perks.filter(p=>p.threshold===upcoming.threshold).map(p=>p.title).join(', ')
    } : null;
    const benefits = perks.filter(p => p.unlocked)
      .map(perk => {
        const {title,description,tracked,usageLabel} = decorateBenefit(perk,usage,actorId,f.id);
        return tracked ? {title,description,usageLabel} : {title,description};
      });
    return [{ id:f.id, preview, benefits, name:f.name, points, rank:rank.title, next, nextTitle:rank.nextTitle, rankOrigin:rankOrigin(f),
      progress: next === null ? 100 : Math.round(100 * (points-rank.threshold)/(next-rank.threshold)) }];
  }).sort((a,b) => b.points-a.points || a.name.localeCompare(b.name));
}

export function canSeeSheet(actor, user, showPlayers) {
  return actor?.type === 'character' && !actor.pack &&
    (user?.isGM || (showPlayers && actor.isOwner));
}

export function registerSheetIntegration({ getFactions, getLedger, getUsage, showPlayers }) {
  const open = new Map();
  const asElement = value => value?.querySelector ? value : value?.[0];
  function update(app, root) {
    const actor = app.actor ?? app.document;
    const old = root.querySelector('.frn-sheet-panel');
    if (!canSeeSheet(actor, game.user, showPlayers())) { old?.remove(); return; }
    const rows = sheetRows(getFactions(), getLedger(), actor.id, getUsage());
    // Prefer a biography tab/part. No modifications to the actual biography data.
    const target = root.querySelector('section[data-tab="biography"], div[data-tab="biography"], [data-application-part="biography"], section[data-tab="bio"], div[data-tab="bio"]')
      ?? root.querySelector('.window-content');
    if (!target) return;
    const expanded = new Set(Array.from(old?.querySelectorAll('details[open]')??[],node=>node.dataset.factionId));
    const panel = document.createElement('details');
    panel.className = 'frn-sheet-panel';
    panel.open = old?.open ?? true;
    const create = (tag, cls, text) => {
      const el = document.createElement(tag); if (cls) el.className = cls;
      if (text !== undefined) el.textContent = text; return el;
    };
    const header = create('summary','frn-sheet-heading','Fraktionsruf und Belohnungen');
    panel.append(header);
    if (!rows.length) panel.append(create('p','frn-sheet-empty','Noch kein Renown erworben.'));
    for (const row of rows) {
      const line = create('div','frn-sheet-row');
      const body = create('div','frn-sheet-info');
      body.append(create('strong','',row.name), create('span','frn-sheet-rank',row.rank), create('small','',row.next === null ? 'Höchster Rang erreicht' : `Nächster: ${row.nextTitle} (${row.next} Renown)`));
      body.append(create('small','frn-rank-origin',row.rankOrigin));
      if (row.preview) body.append(create('small','',`Noch ${row.preview.missing} Renown bis „${row.preview.titles}“`));
      if (row.benefits.length) {
        const list = create('details');
        list.dataset.factionId = row.id;
        list.open = expanded.has(row.id);
        list.append(create('summary', '', `Freigeschaltete Vorteile (${row.benefits.length}) · Einlösung über die SL`));
        for (const perk of row.benefits) {
          const item = create('div','frn-sheet-perk');
          item.append(create('strong', '', perk.title));
          if (perk.usageLabel) item.append(create('div', 'frn-balance', perk.usageLabel));
          item.append(create('p', '', perk.description));
          list.append(item);
        }
        body.append(list);
      }
      const bar = create('div','frn-sheet-track');
      const fill = create('div','frn-sheet-fill'); fill.style.width = `${row.progress}%`; bar.append(fill); body.append(bar);
      line.append(body, create('span','frn-sheet-score',String(row.points))); panel.append(line);
    }
    if (old && old.parentElement === target) old.replaceWith(panel);
    else { old?.remove(); target.prepend(panel); }
  }
  function render(app, html) {
    const root = asElement(html);
    const actor = app.actor ?? app.document;
    if (!root || actor?.type !== 'character' || actor.pack) return;
    // Actor sheet hooks only; avoid modifying other Actor-related applications.
    open.set(app, root);
    try { update(app,root); } catch (e) { console.warn('Faerûn Renown: character sheet integration',e); }
  }
  Hooks.on('renderActorSheetV2',render);
  Hooks.on('renderActorSheet',render);
  // D&D5e uses its own base sheet class in some system versions.
  Hooks.on('renderApplicationV2',(app,html) => {
    const actor = app.actor ?? app.document;
    if (actor?.type === 'character' && (app === actor.sheet || /ActorSheet|CharacterSheet/i.test(app.constructor.name))) render(app,html);
  });
  Hooks.on('closeApplicationV2',app=>open.delete(app));
  Hooks.on('closeActorSheet',app=>open.delete(app));
  return () => {
    for (const [app,root] of open) {
      if (!root.isConnected) { open.delete(app); continue; }
      try { update(app,root); } catch(e) { console.warn('Faerûn Renown: character sheet refresh',e); }
    }
  };
}
