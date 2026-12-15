import { USAGE_MODES } from "./usage.mjs";
import { rankLadder, rewardsFor, factionRules, VALID_ARCHETYPES, ARCHETYPE_LABELS } from './core.mjs';
import { validateProfile, validateMetadata } from './editor-data.mjs';
const {ApplicationV2,HandlebarsApplicationMixin}=foundry.applications.api;
const clone=v=>JSON.parse(JSON.stringify(v));
export function editorDraft(f) {
  const profile=f.profile ?? {ranks:rankLadder(f),perks:rewardsFor(f,0).map(({unlocked,origin,...perk})=>perk),rules:factionRules(f,0).rules,downtime:true};
  return {...clone(f),aliasesText:(f.aliases??[]).join('\n'),profile:clone(profile)};
}
export class FactionEditor extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS={id:'faerun-renown-faction-editor',classes:['frn-window','frn-editor-window'],window:{title:'Faerûn Renown · Fraktionseditor',resizable:true},position:{width:850,height:760},actions:{addRow:this._addRow,removeRow:this._removeRow,saveFaction:this._saveFaction,resetFaction:this._resetFaction,cancelEdit:this._cancelEdit}};
  static PARTS={main:{template:'modules/faerun-renown/templates/editor.hbs'}};
  constructor({faction,getOverride,save,reset,...options}) {
    super(options);this.faction=faction;this.draft=editorDraft(faction);this.getOverride=getOverride;this.saveOverride=save;this.resetOverride=reset;this.baseline=JSON.stringify(getOverride());
  }
  async _prepareContext(options){
    return {...await super._prepareContext(options),draft:{...this.draft,profile:{...this.draft.profile,perks:this.draft.profile.perks.map(p=>({...p,usageOptions:Object.entries(USAGE_MODES).map(([value,label])=>({value,label,selected:p.usageMode===value}))}))}},hasOverride:!!this.getOverride(),archetypes:VALID_ARCHETYPES.map(value=>({value,label:ARCHETYPE_LABELS[value],selected:this.draft.archetype===value})),statuses:[['active','Aktiv (Setzung)'],['unverified','Ungeprüft'],['historical','Historisch']].map(([value,label])=>({value,label,selected:this.draft.status1492===value}))};
  }
  capture(){
    const root=this.element;
    for(const key of ['name','region','archetype','status1492','startDR','endDR','sourceUrl','aliasesText','note'])this.draft[key]=root.querySelector(`[data-field="${key}"]`).value;
    this.draft.profile.downtime=root.querySelector('[data-field="downtime"]').checked;
    const fields={ranks:['threshold','title'],perks:['id','threshold','title','type','description','usageMode','usageLimit'],rules:['delta','title','reason']};
    for(const [kind,keys] of Object.entries(fields))this.draft.profile[kind]=Array.from(root.querySelectorAll(`[data-row="${kind}"]`),row=>Object.fromEntries(keys.map(key=>[key,row.querySelector(`[data-cell="${key}"]`).value])));
  }
  static async _addRow(_event,target){
    if(!game.user.isGM)return;
    this.capture();const kind=target.dataset.kind;
    const templates={ranks:{threshold:'',title:''},perks:{id:'custom-'+(globalThis.crypto?.randomUUID?.()??Math.random().toString(36).slice(2)),threshold:'',title:'',type:'Privileg',description:'',usageMode:'permanent',usageLimit:1},rules:{delta:1,title:'',reason:''}};
    if(!Object.hasOwn(templates,kind))return;
    if(this.draft.profile[kind].length>=(kind==='ranks'?30:50))return ui.notifications.warn('Maximale Anzahl erreicht.');
    this.draft.profile[kind].push(templates[kind]);await this.render();
  }
  static async _removeRow(_event,target){
    if(!game.user.isGM)return;
    this.capture();const kind=target.dataset.kind,index=Number(target.dataset.index);
    if(!['ranks','perks','rules'].includes(kind)||!Number.isInteger(index)||index<0||index>=this.draft.profile[kind].length)return;
    this.draft.profile[kind].splice(index,1);await this.render();
  }
  static async _saveFaction(){
    if(!game.user.isGM||this.saving)return;
    this.saving=true;
    try{this.capture();if(JSON.stringify(this.getOverride())!==this.baseline)throw new Error('Profil wurde zwischenzeitlich geändert. Editor neu öffnen.');
      const metadata=validateMetadata(this.draft,VALID_ARCHETYPES),profile=validateProfile(this.draft.profile);
      await this.saveOverride({...metadata,profile});ui.notifications.info('Fraktionsprofil gespeichert.');await this.close();
    }catch(e){ui.notifications.error(`Fraktionseditor: ${e.message}`);}finally{this.saving=false;}
  }
  static async _resetFaction(){
    if(!game.user.isGM||this.saving||!this.getOverride())return;
    const ok=await foundry.applications.api.DialogV2.confirm({window:{title:'Fraktion zurücksetzen'},content:'<p>Alle lokalen Änderungen an diesem Profil entfernen? Renown und Historie bleiben erhalten.</p>',rejectClose:false});
    if(!ok)return;
    if(JSON.stringify(this.getOverride())!==this.baseline)return ui.notifications.warn('Profil wurde zwischenzeitlich geändert. Editor neu öffnen.');
    this.saving=true;
    try{await this.resetOverride();ui.notifications.info('Standardprofil wiederhergestellt.');await this.close();}catch(e){ui.notifications.error(e.message);}finally{this.saving=false;}
  }
  static async _cancelEdit(){if(!this.saving)await this.close();}
}
