import {bindCatalogSearch} from './catalog-search.mjs';
import {rewardBrowser} from './reward-browser.mjs';
import {confirmRedemption} from './redemption.mjs';
import { publishPromotions } from "./rank-notifications.mjs";
import {createGeography, geographySummary} from "./geography.mjs";
import {applyHistoricalEvidence,historicalSummary,applyInferredMetadata,assumedContinuity,applyInstitutionContinuity} from "./history-catalog.mjs";
import { QuestApp } from "./quest-app.mjs";
import { BackupApp } from "./backup-app.mjs";
import { BACKUP_KEYS, makeBackup } from "./backup.mjs";
import { planGroupAward, groupHistory } from "./group-award.mjs";
import { decorateBenefit, changeUsage, resetAdventure } from "./usage.mjs";
import { FactionEditor } from "./editor.mjs";
import { applyOverrides } from "./editor-data.mjs";
import { partyDashboard } from "./dashboard.mjs";
import { registerSheetIntegration } from "./sheet.mjs";
import { factionRules, rankFor, rankLadder, rankOrigin, yearStatus, rewardsFor, mergeCatalog, updateRenown, normaliseFaction, VALID_ARCHETYPES, filterCatalog, catalogPage, ARCHETYPE_LABELS, ORIGIN_LABELS } from "./core.mjs";

const ID = "faerun-renown";
const ASSET = `modules/${ID}`;
let builtInFactions = [];
let wikiFactions = [];
let historicalEvidence = {};
let reviewedEvidence = {};
let inferredMetadata = {};
let institutionContinuity = {};
let geography = createGeography();
let geographyHints = {};
const enriched = records => applyHistoricalEvidence(applyInstitutionContinuity(applyInferredMetadata(records,inferredMetadata,historicalEvidence,reviewedEvidence),institutionContinuity,historicalEvidence,reviewedEvidence),historicalEvidence,reviewedEvidence);
const baseCatalog = () => mergeCatalog(enriched(builtInFactions),enriched(wikiFactions),[]);
let app;
let editor;
let backupApp;
let questApp;
let refreshSheets = () => {};

const readSetting = (key) => game.settings.get(ID, key);
const writeSetting = (key, value) => game.settings.set(ID, key, value);
const allFactions = () => applyOverrides(mergeCatalog(baseCatalog(), [], readSetting("customFactions")), readSetting("factionOverrides"), normaliseFaction).map(f=>geography.enrich(f,geographyHints[f.id]));
const characters = () => game.actors.filter(a => a.type === "character" && !a.pack).sort((a,b) => a.name.localeCompare(b.name, "de"));

// Keep real Actor documents for permission checks, notifications and backups.
function rosterCharacters() {
  const assigned = new Set();
  for (const user of game.users.contents) {
    if (user.isGM) continue;
    const character = user.character;
    const id = typeof character === 'string' ? character : character?.id;
    if (id) assigned.add(id);
  }
  return characters().map(({id,name,type,img})=>({id,name,type,img,assignedToPlayer:assigned.has(id)}));
}

// Best effort, after successful persistence only. No chat on backup/import or profile edits.
async function notifyPromotions(rows){
 try{
  if(!game.user.isGM)return;
  const mode=readSetting("rankChatMode");if(mode==="off")return;
  const result=await publishPromotions({rows,factions:allFactions(),actors:characters(),users:game.users?.contents??[],mode,showPlayers:readSetting("showPlayerRenown"),gmId:game.user.id,create:data=>(globalThis.ChatMessage??foundry.documents.ChatMessage).create(data)});
  if(result.failed)ui.notifications.warn(`Renown gespeichert; ${result.failed} Rangnachricht(en) konnten nicht gesendet werden.`);
 }catch(error){console.warn("Faerûn Renown: Rangnachricht",error);ui.notifications.warn("Renown gespeichert; Rangnachricht fehlgeschlagen.");}
}

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

class RenownApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "faerun-renown-manager",
    classes: ["frn-window"],
    window: { title: "Faerûn Renown · 1492 DR", resizable: true },
    position: { width: 1060, height: 710 },
    actions: {
      selectFaction: this._selectFaction,
      changePage: this._changePage,
      clearFilters: this._clearFilters,
      showDashboard: this._showDashboard,
      showRewards: this._showRewards,
      toggleRewardScope: this._toggleRewardScope,
      rewardPage: this._rewardPage,
      clearRewards: this._clearRewards,
      searchRewards: this._searchRewards,
      showManager: this._showManager,
      showGroup: this._showGroup,
      searchGroup: this._searchGroup,
      selectGroupRoster: this._selectGroupRoster,
      chooseGroupRule: this._chooseGroupRule,
      awardGroup: this._awardGroup,
      togglePartyScope: this._togglePartyScope,
      managePair: this._managePair,
      changeBenefitUsage: this._changeBenefitUsage,
      resetAdventureUses: this._resetAdventureUses,
      award: this._award,
      chooseRule: this._chooseRule,
      addFaction: this._addFaction,
      editFaction: this._editFaction,
      exportData: this._exportData,
      openBackup: this._openBackup,
      openQuests: this._openQuests,
      openSource: this._openSource
    }
  };
  static PARTS = { main: { template: `${ASSET}/templates/main.hbs` } };

  constructor(options = {}) {
    super(options);
    this.view = "dashboard";
    this.showAllCharacters = false;
    this.rewardFilters = {};
    this.rewardShowAll = false;
    this.selectedFactionId = "harpers";
    this.selectedActorId = "";
    this.search = "";
    this.filter = "any";
    this.regionFilter = "any";
    this.typeFilter = "any";
    this.originFilter = "any";
    this.page = 0;
    this.group = {ids: new Set(), factionId: "", query: "", delta: "2", reason: "", showAll: false};
  }

  _catalogResults(factions,year) {
    const matches = filterCatalog(factions,{query:this.search,status:this.filter,region:this.regionFilter,archetype:this.typeFilter,origin:this.originFilter,year});
    const paging = catalogPage(matches,this.page);
    this.page = paging.page;
    return {
      factions: paging.items.map(f => ({
        ...f, selected: f.id === this.selectedFactionId,
        status: yearStatus(f, year),
        statusLabel: assumedContinuity(f,year,yearStatus)?"Aktiv*":({active:"Aktiv", unverified:"?", historical:"Historisch", future:"Zukunft"})[yearStatus(f, year)]
      })),
      resultCount: matches.length,
      pageNumber: paging.page+1, pageCount:paging.count, hasPrevious:paging.hasPrevious, hasNext:paging.hasNext,
    };
  }

  async _prepareContext(options) {
    const base = await super._prepareContext(options);
    const year = readSetting("campaignYear");
    const actors = rosterCharacters();
    if (this.view==='rewards' && game.user.isGM) {
      // Reuse the enriched catalog for paging and filtering only. Redemptions
      // always resolve against current settings in _changeBenefitUsage.
      const key=JSON.stringify([readSetting('customFactions'),readSetting('factionOverrides')]);
      if (this.rewardCache?.key!==key) this.rewardCache={key,factions:allFactions()};
      const {factions}=this.rewardCache;
      const browser=rewardBrowser(actors,factions,readSetting('ledger'),readSetting('benefitUsage'),this.rewardFilters,this.rewardShowAll);
      this.rewardFilters.page=browser.page;
      return {...base,year,catalogCount:factions.length,importedCount:wikiFactions.length,
        rewardsView:true,dashboardView:false,groupView:false,managerView:false,browser};
    }
    this.rewardCache=null;
    const factions=allFactions();
    const actor = actors.find(a => a.id === this.selectedActorId) || actors.find(a=>a.assignedToPlayer) || actors[0];
    if (actor) this.selectedActorId = actor.id;
    const selected = factions.find(f => f.id === this.selectedFactionId) || factions[0];
    if (selected) this.selectedFactionId = selected.id;
    const ledger = readSetting("ledger");
    const usage = readSetting("benefitUsage");
    const points = selected && actor ? Math.max(0, Number(ledger[`${actor.id}::${selected.id}`] || 0)) : 0;
    const ranks = rankFor(points, selected);
    this.searchCatalog=this.view==='manager' ? factions : null;
    const optionsFor = (values,current,labels={}) => [{value:"any",label:"Alle",selected:current==="any"},...values.map(value=>({value,label:labels[value] || value,selected:value===current}))];
    const recent = readSetting("history")
      .filter(e => e.actorId === actor?.id && e.factionId === selected?.id)
      .slice(-12).reverse().map(e => ({
        ...e, signed: e.delta > 0 ? `+${e.delta}` : String(e.delta),
        when: new Date(e.when).toLocaleString("de-DE")
      }));
    return {
      ...base, year, isGM: game.user.isGM, rewardsView:false,
      historicalSummary: historicalSummary(factions,year,yearStatus),
      geographySummary: geographySummary(factions),
      dashboardView: this.view === "dashboard",
      groupView: this.view === "group",
      managerView: this.view === "manager",
      group: this.view === "group" ? this._groupContext(factions,actors,ledger,year) : null,
      showAllCharacters: this.showAllCharacters,
      party: this.view === "dashboard" ? partyDashboard(actors, factions, ledger, this.showAllCharacters, usage) : null,
      selectedFaction: selected ? {
        ...selected,
        originLabel: ORIGIN_LABELS[selected.origin],
        typeLabel: ARCHETYPE_LABELS[selected.archetype],
        isActive: yearStatus(selected, year) === "active",
        statusLabel: assumedContinuity(selected,year,yearStatus)?"Aktiv (Fortbestandsannahme)":({active:"Aktiv (1492 / Setzung)", unverified:"Für Kampagnenjahr ungeprüft", historical:"Historisch", future:"Noch nicht gegründet"})[yearStatus(selected, year)]
      } : null,
      ...this._catalogResults(factions,year),
      regionOptions:geography.options(factions,this.regionFilter),
      typeOptions:optionsFor(VALID_ARCHETYPES,this.typeFilter,ARCHETYPE_LABELS),
      originOptions:optionsFor(Object.keys(ORIGIN_LABELS),this.originFilter,ORIGIN_LABELS),
      catalogCount: factions.length,
      importedCount: wikiFactions.length,
      actors: actors.map(a => ({ id:a.id, name:a.name, assignedToPlayer:a.assignedToPlayer, selected:a.id===actor?.id })),
      actorMissing: !actor,
      actorName: actor?.name || "Kein Charakter gefunden",
      points,
      rank: ranks.title,
      rankStep: ranks.index,
      nextRankTitle: ranks.nextTitle,
      rankOrigin: selected ? rankOrigin(selected) : "",
      rankLadder: selected ? rankLadder(selected).map((r,i)=>({...r,current:!!actor&&i===ranks.index,reached:!!actor&&i<=ranks.index})) : [],
      nextThreshold: ranks.next,
      ruleProfile: selected ? factionRules(selected, points) : null,
      benefits: selected ? rewardsFor(selected, points).map(p=>decorateBenefit(p,usage,actor?.id,selected.id)) : [],
      usageHistory: (usage?.history??[]).slice(-100).reverse().map(e=>({...e,when:new Date(e.when).toLocaleString("de-DE"),actionLabel:({use:"Verbraucht",restore:"Korrigiert",reset:"Abenteuer-Reset"})[e.action]})),
      history: recent,
      query: this.search,
      onlyActive: this.filter === "active",
      statusOptions: [
        {label:"Alle", value:"any", selected:this.filter==="any"},
        {label:"Aktiv (1492 / Setzung)",value:"active",selected:this.filter==="active"},
        {label:"Ungeprüft",value:"unverified",selected:this.filter==="unverified"},
        {label:"Historisch",value:"historical",selected:this.filter==="historical"},
        {label:"Zukünftig",value:"future",selected:this.filter==="future"}
      ],
      archetypes: VALID_ARCHETYPES.map(t=>({id:t, label:t})),
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const root = this.element;
    if (this.view==='rewards') {
      const search=root.querySelector('[data-role="reward-query"]');
      const list=root.querySelector('.frn-rlist');
      list.scrollTop=this.rewardFilters.scroll??0;
      list.addEventListener('scroll',()=>{this.rewardFilters.scroll=list.scrollTop;},{passive:true});
      search.addEventListener('keydown',event=>{
        if(event.key==='Enter'&&!event.isComposing) {
          event.preventDefault();
          RenownApp._searchRewards.call(this);
        }
      });
      for(const select of root.querySelectorAll('[data-reward-filter]')) {
        select.addEventListener('change',()=>{
          const key=select.dataset.rewardFilter;
          this.rewardFilters={...this.rewardFilters,[key]:select.value,query:search.value,page:0,scroll:0};
          this.render();
        });
      }
      return;
    }
    if (this.view === "group") {
      const g=this.group;
      for(const [role,key] of [["group-query","query"],["group-delta","delta"],["group-reason","reason"]]) {
        root.querySelector(`[data-role="${role}"]`)?.addEventListener("input",e=>{g[key]=e.target.value;this._refreshGroupPreview();});
      }
      root.querySelector('[data-role="group-faction"]')?.addEventListener('change',e=>{g.factionId=e.target.value;this.render();});
      root.querySelector('[data-role="group-scope"]')?.addEventListener('change',e=>{g.showAll=e.target.checked; if(!g.showAll){const allowed=new Set(rosterCharacters().filter(a=>a.assignedToPlayer).map(a=>a.id));g.ids=new Set([...g.ids].filter(id=>allowed.has(id)));}this.render();});
      for(const input of root.querySelectorAll('[data-role="group-actor"]')) input.addEventListener('change',e=>{if(e.target.checked)g.ids.add(e.target.value);else g.ids.delete(e.target.value);this._refreshGroupPreview();});
      this._refreshGroupPreview();
    }
    if (context.managerView) bindCatalogSearch(root,context,query=>{
      this.search=query;
      this.page=0;
      return this._catalogResults(this.searchCatalog,context.year);
    });
    root.querySelector('[data-role="filter"]')?.addEventListener("change", event => {
      this.filter = event.target.value;
      this.page = 0;
      this.render();
    });
    for (const [role,key] of [["region-filter","regionFilter"],["type-filter","typeFilter"],["origin-filter","originFilter"]]) {
      root.querySelector(`[data-role="${role}"]`)?.addEventListener("change", event => {
        this[key] = event.target.value;
        this.page = 0;
        this.render();
      });
    }
    root.querySelector('[data-role="actor"]')?.addEventListener("change", event => {
      this.selectedActorId = event.target.value;
      this.render();
    });
  }

  _groupContext(factions,actors,ledger,year) {
    const g=this.group, selected=factions.find(f=>f.id===g.factionId);
    const matches=filterCatalog(factions,{query:g.query,year});
    const options=matches.slice(0,100);
    if(selected&&!options.some(f=>f.id===selected.id))options.unshift(selected);
    const roster=actors.filter(a=>g.showAll||a.assignedToPlayer);
    const rosterIds=new Set(roster.map(a=>a.id));
    // Keep stale/deleted characters out of the preview and out of the next award.
    g.ids=new Set([...g.ids].filter(id=>rosterIds.has(id)));
    return {query:g.query,delta:g.delta,reason:g.reason,showAll:g.showAll,count:matches.length,
      options:options.map(f=>({id:f.id,name:f.name,region:f.region,status:yearStatus(f,year),selected:f.id===g.factionId})),
      selected, actors:roster.map(a=>({id:a.id,name:a.name,img:a.img||'icons/svg/mystery-man.svg',checked:g.ids.has(a.id),points:selected?Number(ledger[`${a.id}::${selected.id}`]||0):0})),
      rules:selected?factionRules(selected,0).rules.filter(r=>r.title!=="Downtime").map((r,index)=>({...r,index})):[]};
  }

  _refreshGroupPreview() {
    const g=this.group, root=this.element;
    const summary=root.querySelector('[data-role="group-summary"]');
    if(!summary)return;
    const button=root.querySelector('[data-action="awardGroup"]');
    let plan;
    try{plan=planGroupAward({ledger:readSetting('ledger'),actors:rosterCharacters().filter(a=>g.showAll||a.assignedToPlayer),faction:allFactions().find(f=>f.id===g.factionId),actorIds:[...g.ids],delta:Number(g.delta),reason:g.reason||'Vorschau'});}catch(e){summary.textContent=e.message;}
    const byId=new Map((plan?.rows??[]).map(r=>[r.actorId,r]));
    for(const node of root.querySelectorAll('[data-role="group-preview"]')){
      const row=byId.get(node.dataset.actorId);
      node.textContent=row?`${row.before} → ${row.after} (${row.delta>0?'+':''}${row.delta})${row.rankChanged?` · ${row.oldRank} → ${row.newRank}`:''}${row.delta===0?' · unverändert':''}`:'—';
    }
    if(plan)summary.textContent=`${plan.rows.length} ausgewählt · ${plan.changed.length} Änderungen${plan.rows.length!==plan.changed.length?' · unveränderte Werte werden übersprungen':''}`;
    if(button)button.disabled=!plan?.changed.length||!g.reason.trim()||!!this.awardBusy;
  }

  static async _showGroup(_event,target) {
    if(!game.user.isGM)return;
    if(target?.dataset?.fromManager==='true')this.group.factionId=this.selectedFactionId;
    this.view='group';await this.render();
  }
  static async _searchGroup(){await this.render();}
  static async _selectGroupRoster(_event,target){
    this.group.ids=target.dataset.mode==='all'?new Set(rosterCharacters().filter(a=>this.group.showAll||a.assignedToPlayer).map(a=>a.id)):new Set();
    await this.render();
  }
  static async _chooseGroupRule(_event,target){
    const f=allFactions().find(f=>f.id===this.group.factionId);
    const rule=f&&factionRules(f,0).rules.filter(r=>r.title!=="Downtime")[Number(target.dataset.index)];
    if(!rule)return;
    this.group.delta=String(rule.delta);this.group.reason=rule.reason.slice(0,240);await this.render();
  }
  static async _awardGroup(){
    if(!game.user.isGM||this.awardBusy)return;
    this.awardBusy=true;
    let ledgerWritten=false;
    try{
      const g=this.group;
      const args={ledger:readSetting('ledger'),actors:rosterCharacters().filter(a=>g.showAll||a.assignedToPlayer),faction:allFactions().find(f=>f.id===g.factionId),actorIds:[...g.ids],delta:Number(g.delta),reason:g.reason};
      const plan=planGroupAward(args);
      if(!plan.changed.length)throw new Error('Keine Werte würden sich ändern.');
      const snapshot=JSON.stringify(args.ledger);
      const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
      const details=plan.rows.map(r=>`<li>${escape(r.actorName)}: ${r.before} → ${r.after} (${r.delta>0?'+':''}${r.delta})</li>`).join('');
      const ok=await foundry.applications.api.DialogV2.confirm({window:{title:'Gruppenvergabe bestätigen'},content:`<p><strong>${escape(args.faction.name)}</strong> · ${args.delta>0?'+':''}${args.delta} Renown pro Charakter</p><p>${escape(plan.reason)}</p><ul>${details}</ul><p>${plan.changed.length} Änderungen, ${plan.rows.length-plan.changed.length} unverändert.</p>`,rejectClose:false});
      if(!ok||!game.user.isGM)return;
      if(JSON.stringify(readSetting('ledger'))!==snapshot)throw new Error('Renown wurde inzwischen geändert. Bitte Vorschau prüfen und erneut bestätigen.');
      const currentActors=rosterCharacters().filter(a=>g.showAll||a.assignedToPlayer);
      if(args.actorIds.some(id=>!currentActors.some(a=>a.id===id))||!allFactions().some(f=>f.id===args.faction.id))throw new Error('Auswahl ist nicht mehr gültig.');
      const history=groupHistory(readSetting('history'),plan,{when:new Date().toISOString(),gm:game.user.name,batchId:globalThis.crypto?.randomUUID?.()??`${Date.now()}-${Math.random()}`});
      await writeSetting('ledger',plan.next);ledgerWritten=true;
      await writeSetting('history',history);
      await notifyPromotions(plan.changed);
      g.ids.clear();g.reason='';
      ui.notifications.info(`Renown: ${plan.changed.length} Charakter(e) aktualisiert.`);
      await this.render();
    }catch(error){
      if(ledgerWritten){this.group.ids.clear();this.group.reason='';ui.notifications.error(`Renown gespeichert; weiterer Schritt fehlgeschlagen: ${error.message}. Nicht erneut vergeben, Historie prüfen.`);}
      else ui.notifications.error(`Renown: ${error.message}`);
    }finally{this.awardBusy=false;if(this.rendered&&this.view==='group')this._refreshGroupPreview();}
  }

  static async _showRewards(_event,target) {
    if (!game.user.isGM) return;
    const scope=target?.dataset?.scope;
    if (scope) this.rewardFilters={catalog:scope==='catalog',query:this.rewardFilters.query};
    this.view='rewards';
    await this.render();
  }

  static async _rewardPage(_event,target) {
    this.rewardFilters.scroll=0;
    this.rewardFilters.page+=Number(target.dataset.step);
    await this.render();
  }

  static async _clearRewards() {
    this.rewardFilters={catalog:this.rewardFilters.catalog};
    await this.render();
  }

  static async _searchRewards() {
    this.rewardFilters.query=this.element.querySelector('[data-role="reward-query"]').value;
    this.rewardFilters.scroll=0;
    this.rewardFilters.page=0;
    await this.render();
  }

  static async _showDashboard() {
    this.view = "dashboard";
    await this.render();
  }

  static async _showManager() {
    this.view = "manager";
    await this.render();
  }

  static async _togglePartyScope() {
    this.showAllCharacters = !this.showAllCharacters;
    await this.render();
  }

  static async _toggleRewardScope() {
    this.rewardShowAll=!this.rewardShowAll;
    this.rewardFilters={query:this.rewardFilters.query};
    await this.render();
  }

  static async _managePair(_event, target) {
    this.selectedActorId = target.dataset.actorId;
    this.selectedFactionId = target.dataset.factionId;
    this.search = "";
    this.filter = this.regionFilter = this.typeFilter = this.originFilter = "any";
    this.page = 0;
    this.view = "manager";
    await this.render();
  }

  static usageSnapshot() {
    return JSON.stringify(['benefitUsage','ledger','customFactions','factionOverrides'].map(readSetting));
  }

  static checkUsageSnapshot(snapshot) {
    if (!game.user.isGM || snapshot!==RenownApp.usageSnapshot())
      throw new Error('Berechtigung oder Daten geändert. Bitte erneut prüfen.');
  }

  static async saveUsage(next) {
    await writeSetting('benefitUsage',next);
    if (JSON.stringify(readSetting('benefitUsage'))!==JSON.stringify(next))
      throw new Error('Abweichender Speicherstand. Bitte vor der Ausgabe das Protokoll prüfen.');
  }

  static async _changeBenefitUsage(_event,target) {
    if(!game.user.isGM || this.usageBusy)return;
    this.usageBusy=true;
    try {
      const {actorId,factionId,perkId,usageAction:action}=target.dataset;
      const actor=characters().find(a=>a.id===actorId), faction=allFactions().find(f=>f.id===factionId);
      if(!actor||!faction)throw new Error('Charakter oder Fraktion nicht gefunden.');
      const points=readSetting('ledger')[`${actorId}::${factionId}`]||0;
      const perk=rewardsFor(faction,points).find(p=>p.id===perkId);
      if (!perk) throw new Error('Vorteil nicht gefunden.');
      const snapshot=RenownApp.usageSnapshot();
      const details=await confirmRedemption({actor,faction,points,perk,action,usage:readSetting('benefitUsage')});
      if (!details) return;
      RenownApp.checkUsageSnapshot(snapshot);
      if (!characters().some(a=>a.id===actorId)) throw new Error('Charakter nicht mehr vorhanden.');
      const next=changeUsage(readSetting('benefitUsage'),{details,actorId,factionId,perk,action,when:new Date().toISOString(),gm:game.user.name,actorName:actor.name,factionName:faction.name});
      await RenownApp.saveUsage(next);
      ui.notifications.info(action==='use'?'Nutzung vermerkt.':'Eine Nutzung zurückgenommen.');
      await this.render();
    } catch(e){ui.notifications.error(`Renown: ${e.message}`);} finally{this.usageBusy=false;}
  }

  static async _resetAdventureUses(_event,target) {
    if(!game.user.isGM||this.usageBusy)return;
    this.usageBusy=true;
    try {
      const actorId=target.dataset.actorId;
      const eligible=()=>rosterCharacters().filter(a=>(!actorId||a.id===actorId)&&(this.showAllCharacters||a.assignedToPlayer));
      const roster=eligible();
      if(!roster.length)return ui.notifications.warn('Keine Charaktere ausgewählt.');
      const snapshot=RenownApp.usageSnapshot();
      const ok=await foundry.applications.api.DialogV2.confirm({window:{title:'Neues Abenteuer'},content:`<p>Abenteuer-Kontingente für ${roster.length} Charakter(e) zurücksetzen? Einmalige und manuell verwaltete Vorteile bleiben unverändert.</p>`,rejectClose:false});
      if(!ok)return;
      RenownApp.checkUsageSnapshot(snapshot);
      const factions=new Map(allFactions().map(f=>[f.id,f]));
      if (JSON.stringify(eligible().map(a=>a.id))!==JSON.stringify(roster.map(a=>a.id)))
        throw new Error('Charakterauswahl geändert. Bitte erneut prüfen.');
      const names=new Map(roster.map(a=>[a.id,a.name]));
      const result=resetAdventure(readSetting('benefitUsage'),roster.map(a=>a.id),(a,f,p)=>{
        const faction=factions.get(f);if(!faction)return null;
        const perk=rewardsFor(faction,0).find(x=>x.id===p);return perk?{...perk,actorName:names.get(a),factionName:faction.name}:null;
      },{when:new Date().toISOString(),gm:game.user.name});
      if(result.count)await RenownApp.saveUsage(result.state);
      ui.notifications.info(`${result.count} Abenteuer-Kontingente zurückgesetzt.`);
      await this.render();
    }catch(e){ui.notifications.error(`Renown: ${e.message}`);}finally{this.usageBusy=false;}
  }

  static async _changePage(_event,target) {
    this.page += Number(target.dataset.step) || 0;
    await this.render();
  }

  static async _clearFilters() {
    this.search = "";
    this.filter = this.regionFilter = this.typeFilter = this.originFilter = "any";
    this.page = 0;
    await this.render();
  }

  static async _selectFaction(_event, target) {
    this.selectedFactionId = target.dataset.id;
    await this.render();
  }

  static _chooseRule(_event, target) {
    if (!game.user.isGM) return;
    const faction = allFactions().find(f=>f.id===this.selectedFactionId);
    if (!faction) return;
    const points = readSetting("ledger")[`${this.selectedActorId}::${faction.id}`] || 0;
    const rule = factionRules(faction, points).rules[Number(target.dataset.index)];
    if (!rule) return;
    const delta = this.element.querySelector('[data-role="delta"]');
    const reason = this.element.querySelector('[data-role="reason"]');
    if(delta && reason){delta.value=rule.delta;reason.value=rule.reason.slice(0,240);}
  }

  static async _award(_event, _target) {
    if (!game.user.isGM || this.awardBusy) return;
    this.awardBusy=true;
    const form = this.element;
    const actorId = form.querySelector('[data-role="actor"]')?.value;
    const factionId = this.selectedFactionId;
    const delta = Number(form.querySelector('[data-role="delta"]')?.value);
    const reason = form.querySelector('[data-role="reason"]')?.value.trim().slice(0, 240) || "Renown-Änderung";
    try {
      if (!game.actors.get(actorId)) throw new Error("Charakter nicht gefunden.");
      if (!allFactions().some(f=>f.id===factionId)) throw new Error("Fraktion nicht gefunden.");
      const { next, before, after, appliedDelta } = updateRenown(readSetting("ledger"), actorId, factionId, delta);
      // Only a GM may write these world-level settings.
      await writeSetting("ledger", next);
      const history = readSetting("history");
      history.push({ actorId, factionId, delta:appliedDelta, before, after,
        reason, when:new Date().toISOString(), gm:game.user.name });
      await writeSetting("history", history.slice(-600));
      await notifyPromotions([{actorId,factionId,before,after}]);
      ui.notifications.info(`Renown: ${before} → ${after} (${appliedDelta > 0?"+":""}${appliedDelta})`);
      await this.render();
    } catch (error) {
      ui.notifications.error(`Renown: ${error.message}`);
    } finally {this.awardBusy=false;}
  }

  static async _editFaction() {
    if (!game.user.isGM) return;
    if (editor?.rendered) { ui.notifications.warn("Bitte zuerst den offenen Fraktionseditor schließen."); return; }
    const faction = allFactions().find(f=>f.id===this.selectedFactionId);
    if(!faction) return;
    const getOverride=()=>readSetting("factionOverrides")[faction.id];
    const save=async value=>{
      if(!game.user.isGM)throw new Error("Nur GM.");
      await writeSetting("factionOverrides",{...readSetting("factionOverrides"),[faction.id]:value});
    };
    const reset=async()=>{
      if(!game.user.isGM)throw new Error("Nur GM.");
      const next={...readSetting("factionOverrides")};delete next[faction.id];await writeSetting("factionOverrides",next);
    };
    editor=new FactionEditor({faction,getOverride,save,reset});
    return editor.render({force:true});
  }

  static async _addFaction(_event, _target) {
    if (!game.user.isGM) return;
    const root = this.element;
    const name = root.querySelector('[data-role="new-name"]')?.value.trim();
    const archetype = root.querySelector('[data-role="new-type"]')?.value || "general";
    const region = root.querySelector('[data-role="new-region"]')?.value.trim() || "Unbekannt";
    if (!name) return ui.notifications.warn("Bitte einen Fraktionsnamen eingeben.");
    const id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`;
    const faction = normaliseFaction({ id, name, archetype, region, status1492:"unverified", origin:"custom" });
    if (!faction) return ui.notifications.error("Fraktion ist ungültig.");
    const custom = readSetting("customFactions");
    await writeSetting("customFactions", [...custom, faction]);
    this.selectedFactionId = id;
    this.search = "";
    this.filter = this.regionFilter = this.typeFilter = this.originFilter = "any";
    this.page = 0;
    ui.notifications.info(`Fraktion „${name}“ angelegt.`);
    await this.render();
  }

  static _exportData() {
    if (!game.user.isGM) return;
    const payload = makeBackup(Object.fromEntries(BACKUP_KEYS.map(k=>[k,readSetting(k)])), characters(), game.world?.id, game.world?.title);
    const blob = new Blob([JSON.stringify(payload,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href=url; link.download=`faerun-renown-backup-${new Date().toISOString().replace(/[:.]/g,"-")}.json`;
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  static async _openQuests() {
    if (!game.user.isGM) return;
    questApp ??= new QuestApp({read:readSetting,write:writeSetting,getActors:rosterCharacters,getFactions:allFactions,notifyPromotions});
    return questApp.render({force:true});
  }

  static async _openBackup() {
    if (!game.user.isGM) return;
    backupApp ??= new BackupApp({read:readSetting,write:writeSetting,getActors:characters,getBaseFactions:baseCatalog,exportCurrent:()=>RenownApp._exportData()});
    return backupApp.render({force:true});
  }

  static _openSource(_event, target) {
    const url = target.dataset.url;
    if (url?.startsWith("https://")) window.open(url,"_blank","noopener,noreferrer");
  }
}

Hooks.once("init", () => {
  game.settings.register(ID,"rankChatMode", {name:"Rangaufstiege im Chat",hint:"Nur nach gespeicherter Renown-Vergabe. Bei deaktivierter Spieleranzeige gehen Nachrichten ausschließlich an die SL.",scope:"world",config:true,type:String,choices:{off:"Aus",gm:"Nur Spielleitung",owners:"Spielleitung und Charakterbesitzer",public:"Öffentlich"},default:"owners"});
  game.settings.register(ID,"showPlayerRenown", {name:"Renown auf Spieler-Charakterbögen anzeigen", hint:"Deaktivieren: Der Bereich ist nur für die Spielleitung sichtbar. Die Anzeige ist schreibgeschützt.", scope:"world",config:true,type:Boolean,default:true,onChange:()=>refreshSheets()});
  refreshSheets = registerSheetIntegration({getFactions:allFactions,getLedger:()=>readSetting("ledger"),getUsage:()=>readSetting("benefitUsage"),showPlayers:()=>readSetting("showPlayerRenown")});
  game.settings.register(ID,"campaignYear", {name:"Kampagnenjahr (DR)", hint:"Standard: 1492 DR. Ungeprüfte Wiki-Einträge bleiben als ungeprüft gekennzeichnet.",scope:"world",config:true,type:Number,default:1492,onChange:()=>(app?.rendered && app.render())});
  game.settings.register(ID,"customFactions", {scope:"world",config:false,type:Array,default:[],onChange:()=>{(app?.rendered && app.render());refreshSheets();}});
  game.settings.register(ID,"factionOverrides", {scope:"world",config:false,type:Object,default:{},onChange:()=>{(app?.rendered && app.render());refreshSheets();}});
  game.settings.register(ID,"ledger", {scope:"world",config:false,type:Object,default:{},onChange:()=>{(app?.rendered && app.render());refreshSheets();}});
  game.settings.register(ID,"benefitUsage", {scope:"world",config:false,type:Object,default:{uses:{},history:[]},onChange:()=>{if(app?.rendered) app.render();refreshSheets();}});
  game.settings.register(ID,"quests", {scope:"world",config:false,type:Array,default:[]});
  game.settings.register(ID,"history", {scope:"world",config:false,type:Array,default:[],onChange:()=>(app?.rendered && app.render())});
});

Hooks.once("ready", async () => {
  try {
    const [seedResp, wikiResp] = await Promise.all([
      fetch(`${ASSET}/data/seed-factions.json`),
      fetch(`${ASSET}/data/wiki-organizations.json`)
    ]);
    if (!seedResp.ok || !wikiResp.ok) throw new Error("Katalog-Datei konnte nicht geladen werden.");
    builtInFactions = await seedResp.json();
    wikiFactions = await wikiResp.json();
    for (const [file,set] of [["history-evidence.json",v=>historicalEvidence=v],["history-reviewed.json",v=>reviewedEvidence=v],["history-inferred.json",v=>inferredMetadata=v],["history-institutions.json",v=>institutionContinuity=v],["geography.json",v=>geography=createGeography(v)],["geography-hints.json",v=>geographyHints=v]]) {
      try {const response=await fetch(`${ASSET}/data/${file}`);if(response.ok)set(await response.json());}
      catch(error){console.warn(`Faerûn Renown: ${file} nicht geladen`,error);}
    }
  } catch (error) {
    console.error("Faerûn Renown: Fehler beim Laden des Katalogs",error);
    ui.notifications.error("Faerûn Renown: Katalog konnte nicht geladen werden. Browser-Konsole prüfen.");
  }
  refreshSheets();
  game.modules.get(ID).api = {
    open: () => { if (!game.user.isGM) return ui.notifications.warn("Nur für die Spielleitung."); app ??= new RenownApp(); app.view = "dashboard"; return app.render({force:true}); },
    getFactions: () => allFactions(),
    getRenown: (actorId, factionId) => readSetting("ledger")[`${actorId}::${factionId}`] || 0
  };
});

// Convenience launcher in the Actors sidebar. The macro/API remains available if a custom theme hides this button.
Hooks.on("renderActorDirectory", (_app, html) => {
  if (!game.user?.isGM) return;
  const root = html instanceof HTMLElement ? html : html?.[0];
  if (!root || root.querySelector(".frn-open-btn")) return;
  const header = root.querySelector(".directory-header .header-actions, .directory-header") || root;
  const button = document.createElement("button");
  button.type="button";
  button.className="frn-open-btn";
  button.innerHTML='<i class="fa-solid fa-shield-halved"></i> Faerûn Renown';
  button.addEventListener("click", () => game.modules.get(ID)?.api?.open());
  header.append(button);
});

// Refresh open roster views only.
for (const event of ["createActor", "deleteActor", "updateActor"]) {
  Hooks.on(event, actor => {
    if (game.user?.isGM && app?.rendered && ["dashboard","group","rewards"].includes(app.view) && actor.type === "character" && !actor.pack) app.render();
  });
}

for (const event of ['createUser','updateUser','deleteUser']) {
  Hooks.on(event, (_user,changes)=>{
    if (!game.user?.isGM) return;
    if (event==='updateUser' && !('character' in changes || 'role' in changes)) return;
    if (app?.rendered && ['dashboard','group','rewards'].includes(app.view)) {
      if (!app.rewardShowAll) delete app.rewardFilters.actorId;
      app.render();
    }
    if (questApp?.rendered && questApp.draft && questApp.baseline) {
      questApp.capture();
      const allowed=new Set(questApp.roster().map(a=>a.id));
      questApp.ids=new Set([...questApp.ids].filter(id=>allowed.has(id)));
      questApp.preview=null;
      questApp.render();
    }
  });
}
