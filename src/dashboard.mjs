import { decorateBenefit } from "./usage.mjs";
import { rankFor, rewardsFor, rankOrigin } from './core.mjs';

// A read-only view over the same ledger as the manager and character sheets.
export function partyDashboard(actors, factions, ledger, showAll = false, usage = {}) {
  const byId = new Map(factions.map(f => [f.id, f]));
  const byActor = new Map();
  for (const [key, value] of Object.entries(ledger ?? {})) {
    const [actorId, factionId, extra] = key.split('::');
    const points = Math.max(0, Math.trunc(Number(value) || 0));
    const faction = byId.get(factionId);
    if (extra !== undefined || !actorId || !faction || !Number.isFinite(points) || !points) continue;
    const rank = rankFor(points, faction);
    const benefits = rewardsFor(faction, points).filter(r => r.unlocked).map(r=>decorateBenefit(r,usage,actorId,factionId));
    const row = { id: faction.id, name: faction.name, points, rank: rank.title,
      next: rank.next, nextTitle:rank.nextTitle, rankOrigin:rankOrigin(faction), benefits, benefitCount: benefits.length };
    if (!byActor.has(actorId)) byActor.set(actorId, []);
    byActor.get(actorId).push(row);
  }
  const eligible = actors.filter(a => a.type === 'character' && !a.pack);
  const playerCount = eligible.filter(a => a.assignedToPlayer).length;
  const cards = eligible.filter(a => showAll || a.assignedToPlayer).map(a => {
    const rows = (byActor.get(a.id) ?? []).sort((x,y) => y.points-x.points || x.name.localeCompare(y.name,'de'));
    return { id:a.id, name:a.name, img:a.img || 'icons/svg/mystery-man.svg',
      factions:rows, factionCount:rows.length, benefitCount:rows.reduce((n,f)=>n+f.benefitCount,0) };
  }).sort((a,b)=>a.name.localeCompare(b.name,'de'));
  return { cards, playerCount, allCount:eligible.length, characterCount:cards.length,
    availableLimited:cards.flatMap(a=>a.factions.flatMap(f=>f.benefits)).filter(p=>p.tracked&&!p.spent).length,
    spentBenefits:cards.flatMap(a=>a.factions.flatMap(f=>f.benefits)).filter(p=>p.spent).length,
    totalBenefits:cards.reduce((n,a)=>n+a.benefitCount,0),
    factionCount:new Set(cards.flatMap(a=>a.factions.map(f=>f.id))).size };
}
