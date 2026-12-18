import {REGIONAL_REWARDS} from "./regional-rewards.mjs";
import { ARCHETYPE_RANKS } from "./expanded-profiles.mjs";
import { matchesRegion } from "./geography.mjs";
import { usagePolicy } from "./usage.mjs";
import { validateProfile } from "./editor-data.mjs";
import { PROFILES, ARCHETYPE_ACTIONS } from "./profiles.mjs";
/** Pure game logic. No Foundry globals here, so it can be tested with Node. */
export const THRESHOLDS = [0, 3, 10, 25, 50];
export const RANK_NAMES = ["Außenstehend", "Bekannt", "Bewährt", "Einflussreich", "Führungsrang"];
export const VALID_ARCHETYPES = ["general", "intrigue", "military", "magic", "nature", "faith", "trade", "criminal", "noble", "scholarly", "mercenary", "cult"];
export const REWARDS = {
  general: [
    ["Lokaler Kontakt", "Ein einfacher Ansprechpartner innerhalb von {name} kann Hinweise oder Kontakte vermitteln.", "Kontakt"],
    ["Unterstützung", "Eine begrenzte Gefälligkeit oder lokale Unterstützung durch {name}.", "Gefallen"],
    ["Priorität", "Bevorzugte Unterstützung bei wichtigen Anliegen der Organisation.", "Privileg"],
    ["Einfluss", "Kann ausgewählte Ressourcen von {name} für eine größere Unternehmung anfragen; Entscheidung beim SL.", "Privileg"]
  ],
  intrigue: [
    ["Informant", "Ein lokaler Informant von {name} ist erreichbar.", "Kontakt"],
    ["Verdeckte Nachricht", "Einmal je Abenteuer eine diskrete Informationsanfrage stellen.", "Gefallen"],
    ["Sicheres Haus", "Zugang zu einem geschützten Treffpunkt und vertraulichen Briefwegen.", "Privileg"],
    ["Eigenes Netzwerk", "Kann im Auftrag von {name} ein kleines Netz von Kontaktpersonen koordinieren.", "Privileg"]
  ],
  military: [
    ["Garnisonskontakt", "Eine freundliche Ansprechperson in einem Stützpunkt von {name}.", "Kontakt"],
    ["Versorgungsnachschub", "Bei genehmigten Einsätzen einfache nichtmagische Versorgung anfordern.", "Gefallen"],
    ["Begleitschutz", "Bei passender Mission begrenzte Unterstützung durch ausgebildete Kräfte beantragen.", "Gefallen"],
    ["Befehlsbefugnis", "Kann im Rahmen einer Mission eigene Kräfte von {name} führen; SL-Entscheid.", "Privileg"]
  ],
  magic: [
    ["Arkaner Kontakt", "Kontakt zu einem kundigen Mitglied von {name}.", "Kontakt"],
    ["Schriftrollendienst", "Kann begrenzte magische Forschung oder eine einfache Schriftrolle anfragen.", "Gefallen"],
    ["Forschungszugang", "Zugang zu ausgewählten Archiven, Laboren und Fachleuten.", "Privileg"],
    ["Arkaner Auftrag", "Kann eine größere Untersuchung oder Unterstützung durch Fachmagier anregen.", "Privileg"]
  ],
  nature: [
    ["Pfadfinderkontakt", "Kontakt zu ortskundigen Mitgliedern von {name}.", "Kontakt"],
    ["Sicherer Pfad", "Einmal je Reise eine Empfehlung zu Gefahren oder sicheren Wegen erhalten.", "Gefallen"],
    ["Naturrefugium", "Zugang zu geschützten Lagern, Heilern oder Hütern.", "Privileg"],
    ["Ruf der Hüter", "Kann ein wichtiges Anliegen im Netzwerk von {name} priorisieren lassen.", "Privileg"]
  ],
  faith: [
    ["Tempelgast", "Einfachen Schutz, Rat und Unterkunft bei einer passenden Gemeinde erhalten.", "Kontakt"],
    ["Seelsorge", "Eine kleine religiöse Dienstleistung oder Fürsprache erbitten.", "Gefallen"],
    ["Heilige Zuflucht", "Zugang zu ausgewählten Heilkundigen oder geschützten Orten.", "Privileg"],
    ["Hohe Fürsprache", "Ein bedeutsames Anliegen vor leitende Vertreter bringen.", "Privileg"]
  ],
  trade: [
    ["Händlerkontakt", "Ein verlässlicher Händlerkontakt von {name}.", "Kontakt"],
    ["Handelsvorteil", "Bevorzugten Zugang zu Waren oder Transportangeboten anfragen.", "Gefallen"],
    ["Logistiknetz", "Vermittlung eines begrenzten Transports oder einer Handelsroute.", "Privileg"],
    ["Handelsautorität", "Kann strategische Handelsunterstützung innerhalb von {name} beantragen.", "Privileg"]
  ],
  criminal: [
    ["Diskreter Kontakt", "Ein Verbindungsmann im Milieu von {name}.", "Kontakt"],
    ["Schwarzmarkt", "Unter Auflagen Zugang zu seltenen, nicht zwingend legalen Gütern.", "Gefallen"],
    ["Verdeckter Transport", "Kann unauffälligen Transport oder Verstecke organisieren lassen.", "Privileg"],
    ["Schattenmacht", "Darf wichtige Geschäfte von {name} mitgestalten; mit erheblichen Risiken.", "Privileg"]
  ],
  noble: [
    ["Empfang", "Einladung zu ausgewählten gesellschaftlichen Veranstaltungen.", "Kontakt"],
    ["Empfehlungsschreiben", "Einmal je Abenteuer ein Schreiben für ein konkretes Anliegen erbitten.", "Gefallen"],
    ["Hofzugang", "Vermittlung einer Audienz bei hochrangigen Verbündeten.", "Privileg"],
    ["Politischer Einfluss", "Darf ein größeres Anliegen in die Agenda von {name} einbringen.", "Privileg"]
  ],
  scholarly: [
    ["Bibliothekskontakt", "Eine kundige Person hilft mit öffentlichen Aufzeichnungen.", "Kontakt"],
    ["Recherchehilfe", "Einmal je Abenteuer eine anspruchsvollere Recherche anfragen.", "Gefallen"],
    ["Sonderarchiv", "Zugang zu beaufsichtigten Spezialbeständen.", "Privileg"],
    ["Forschungsauftrag", "Kann eine größere Forschungsgruppe um Unterstützung bitten.", "Privileg"]
  ],
  mercenary: [
    ["Quartiermeisterkontakt", "Vermittlung von Ausrüstung und Logis im Umfeld von {name}.", "Kontakt"],
    ["Auftragsvermittlung", "Zugang zu ausgewählten Verträgen und Auftraggebern.", "Gefallen"],
    ["Söldnerhilfe", "Unter Bedingungen eine kleine Eskorte oder Fachkraft anfragen.", "Gefallen"],
    ["Kompaniekommando", "Kann eine Einheit im Rahmen einer vereinbarten Mission führen.", "Privileg"]
  ],
  cult: [
    ["Geheimer Kontakt", "Eine eingeschworene Verbindungsperson von {name}.", "Kontakt"],
    ["Ritueller Zugang", "Zugang zu einfachen Lehren und ausgewählten Ritualorten.", "Privileg"],
    ["Innerer Kreis", "Einfluss bei einem begrenzten Kreis von Eingeweihten.", "Privileg"],
    ["Geheimer Auftrag", "Kann eine größere Operation von {name} anstoßen, mit hohem Risiko.", "Privileg"]
  ]
};

// Use named house titles only for classified houses, not every political body.
function fallbackRankTitles(faction) {
  if (faction?.archetype === "noble" && (faction.metadataInference?.nobleContinuity === true || /^House\s/i.test(faction.name??""))) {
    const name=String(faction.name??"").replace(/^House\s+/i, "").trim();
    if (name && name.length<=85) return [`Gast des Hauses ${name}`,`Freund des Hauses ${name}`,`Vertrauter des Hauses ${name}`,`Ehrenverbündeter des Hauses ${name}`];
  }
  return ARCHETYPE_RANKS[faction?.archetype] ?? ARCHETYPE_RANKS.general;
}

export function rankLadder(faction) {
  if (faction?.profile) return faction.profile.ranks;
  const profile = PROFILES[faction?.id];
  const thresholds = profile?.classic ? [0,1,3,10,25,50] : THRESHOLDS;
  const titles = [RANK_NAMES[0], ...(profile?.ranks ?? fallbackRankTitles(faction))];
  return thresholds.map((threshold,i)=>({threshold,title:titles[i]}));
}

export function rankFor(value, faction) {
  const ranks=rankLadder(faction);
  const n=Math.max(0,Math.trunc(Number(value)||0));
  let i=ranks.length-1;
  while(i>0 && n<ranks[i].threshold)i--;
  return {index:i,...ranks[i],next:ranks[i+1]?.threshold??null,nextTitle:ranks[i+1]?.title??null};
}

export function rankOrigin(faction) {
  if (faction?.profile) return "Eigenes Profil";
  if (PROFILES[faction?.id]?.classic) return "Klassische Rangtitel";
  if (PROFILES[faction?.id]) return "Individuell · Homebrew";
  return "Typabhängig · Homebrew";
}

export function yearStatus(f, year = 1492) {
  const start = f.startDR == null ? null : Number(f.startDR);
  const end = f.endDR == null ? null : Number(f.endDR);
  if (Number.isFinite(start) && start !== null && start > year) return "future";
  if (Number.isFinite(end) && end !== null && end < year) return "historical";
  if (year === 1492 && f.status1492 === "historical") return "historical";
  if (year === 1492 && f.status1492 === "active") return "active";
  if (year === 1492 && !f.edited && (f.status1492??"unverified") === "unverified" && (f.metadataInference?.nobleContinuity === true || Boolean(f.metadataInference?.institutionContinuity))) return "active";
  return "unverified";
}

export function rewardsFor(faction, renown) {
  if (faction.profile) return faction.profile.perks.map(p=>({...p,unlocked:renown>=p.threshold,origin:"homebrew"}));
  const source = PROFILES[faction.id]?.perks || REGIONAL_REWARDS[faction.id] || REWARDS[faction.archetype] || REWARDS.general;
  return [3, 10, 25, 50].map((threshold, i) => ({
    id: `builtin-${threshold}`,
    threshold,
    title: source[i][0],
    description: source[i][1].replaceAll("{name}", faction.name),
    type: source[i][2],
    usageMode: source[i][3],
    unlocked: renown >= threshold,
    origin: "homebrew"
  })).map(p=>({...p,...usagePolicy(p)}));
}

export function factionRules(faction, points=0) {
  const profile = PROFILES[faction.id];
  const actions = profile?.actions || ARCHETYPE_ACTIONS[faction.archetype] || ARCHETYPE_ACTIONS.general;
  const rules = faction.profile ? faction.profile.rules.map(r=>({...r})) : [
    {delta:1, title:"Interessen fördern", reason:actions[0], origin:"DMG 2024"},
    {delta:2, title:"Direkter Auftrag", reason:actions[1], origin:"DMG 2024"},
    {delta:3, title:"Großer Erfolg", reason:actions[2], origin:"DMG 2024"},
    {delta:4, title:"Außergewöhnlicher Erfolg", reason:actions[2]+" Außergewöhnliche Tragweite; statt +3 vergeben.", origin:"DMG 2024"},
    {delta:-2, title:"Schwerer Vertrauensbruch", reason:actions[3], origin:"Homebrew"},
    {delta:-5, title:"Massiver Verrat", reason:actions[3]+" Besonders schwere Folgen.", origin:"Homebrew"}
  ];
  const n = Math.max(0, Math.trunc(Number(points)||0));
  if(n>=1 && (faction.profile?.downtime ?? true)) rules.push({delta:1,title:"Downtime",reason:`${10*n} Tage nachweisbare Mitarbeit und Kontaktpflege seit dem letzten Downtime-Gewinn.`,origin:"DMG 2024"});
  return { individual: !!(profile || faction.profile), classic: !faction.profile && !!profile?.classic, rules };
}

export function normaliseFaction(f) {
  if (typeof f !== "object" || !f || typeof f.name !== "string") return null;
  const name = f.name.trim().slice(0, 150);
  if (!name) return null;
  const id = String(f.id || "").trim();
  if (!/^[a-z0-9][a-z0-9-_]{1,100}$/i.test(id)) return null;
  let profile;
  if(f.profile) { try { profile=validateProfile(f.profile); } catch { /* Invalid imported profiles fall back to defaults. */ } }
  return {
    ...(profile?{profile}:{}),
    ...(f.historyEvidence ? {historyEvidence:f.historyEvidence} : {}),
    ...(f.metadataInference ? {metadataInference:f.metadataInference} : {}),
    id,
    name,
    aliases: Array.isArray(f.aliases) ? f.aliases.filter(a => typeof a === "string").map(a => a.trim().slice(0,150)).filter(Boolean).slice(0,20) : [],
    archetype: VALID_ARCHETYPES.includes(f.archetype) ? f.archetype : "general",
    region: String(f.region || "Unbekannt").slice(0, 100),
    status1492: ["active", "historical", "unverified"].includes(f.status1492) ? f.status1492 : "unverified",
    startDR: Number.isInteger(f.startDR) ? f.startDR : null,
    endDR: Number.isInteger(f.endDR) ? f.endDR : null,
    sourceUrl: /^https:\/\//.test(String(f.sourceUrl || "")) ? f.sourceUrl : "",
    note: String(f.note || "").slice(0, 400),
    origin: ["curated", "wiki-import", "custom"].includes(f.origin) ? f.origin : "custom"
  };
}

export function mergeCatalog(seed, wiki, custom) {
  const map = new Map();
  // Custom entries can override imported and curated entries with the same id.
  for (const f of [...seed, ...wiki, ...custom]) {
    const clean = normaliseFaction(f);
    if (clean) map.set(clean.id, clean);
  }
  return Array.from(map.values()).sort((a,b) => a.name.localeCompare(b.name, "de"));
}

export function updateRenown(ledger, actorId, factionId, delta) {
  if (!actorId || !factionId || !Number.isInteger(delta) || delta < -20 || delta > 20 || delta === 0) {
    throw new Error("Ungültige Renown-Änderung (nur ganze Werte von -20 bis +20, ohne 0).");
  }
  const key = `${actorId}::${factionId}`;
  const before = Math.max(0, Math.trunc(Number(ledger[key]) || 0));
  const after = Math.max(0, Math.min(10000, before + delta));
  if (after === before) throw new Error("Dieser Wert würde sich nicht ändern.");
  return { next: {...ledger, [key]: after}, before, after, appliedDelta: after - before };
}

// Search and pagination are pure so the expanded catalog can be tested independently.
export const ARCHETYPE_LABELS = {general:"Allgemein", intrigue:"Geheimnetzwerk", military:"Militär", magic:"Magie", nature:"Natur", faith:"Religion", trade:"Handel / Handwerk", criminal:"Kriminalität", noble:"Adel / Politik", scholarly:"Wissen / Forschung", mercenary:"Söldner", cult:"Kult"};
export const ORIGIN_LABELS = {curated:"Kuratierter Katalog", "wiki-import":"Wiki-Import", custom:"Eigene Fraktion"};
const searchKey = value => String(value ?? "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[’‘]/g,"'");
export function filterCatalog(factions, {query="", status="any", region="any", archetype="any", origin="any", year=1492}={}) {
  const terms = searchKey(query).trim().split(/\s+/).filter(Boolean);
  return factions.filter(f => {
    if (status !== "any" && yearStatus(f,year)!==status) return false;
    if (!matchesRegion(f,region)) return false;
    if (archetype !== "any" && f.archetype!==archetype) return false;
    if (origin !== "any" && f.origin!==origin) return false;
    const hay = searchKey([f.name,...(f.aliases || []),f.region,...(f.geography?.memberships??[]),f.archetype,ARCHETYPE_LABELS[f.archetype],f.note].join(" "));
    return terms.every(term => hay.includes(term));
  });
}
export function catalogPage(matches, requested=0, size=100) {
  const count = Math.max(1,Math.ceil(matches.length/size));
  const page = Math.min(count-1,Math.max(0,Math.trunc(Number(requested)||0)));
  return {page,count,items:matches.slice(page*size,(page+1)*size),hasPrevious:page>0,hasNext:page+1<count};
}
