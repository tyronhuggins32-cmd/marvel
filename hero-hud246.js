// Read-only presentation adapter; none of these values control gameplay.
const PROFILES={
 ben:{title:'THE THING',name:'BEN GRIMM',crest:'B',guard:'STONE GUARD',special:'POWER PANEL'},
 torch:{title:'HUMAN TORCH',name:'JOHNNY STORM',crest:'J',guard:'GUARD',special:'NOVA FLAME'},
 reed:{title:'MR. FANTASTIC',name:'REED RICHARDS',crest:'R',guard:'GUARD',special:'ELASTIC SPECIAL'},
 sue:{title:'INVISIBLE WOMAN',name:'SUE STORM',crest:'S',guard:'GUARD',special:''}
};
const percent=v=>Math.max(0,Math.min(100,Number.isFinite(v)?v:0));
export function heroHudView(role,s){
 const p=PROFILES[role]||PROFILES.ben,torch=role==='torch';
 const thermal=percent(s.thermalEnergy);
 const cooldown=Math.max(0,torch?s.torchBurstCooldown:s.smashCooldown)||0;
 const specialAvailable=role!=='sue'&&(!torch||!!s.flameEnabled&&!s.part4);
 const status=!torch?'':s.flying?'AIRBORNE':s.gliding?'GLIDING':s.flameEnabled?'FLAME ON':'HUMAN FORM';
 return {...p,role,status,guardVisible:!torch||!!s.guarding||s.guardEnergy<99.5,thermalVisible:torch&&!!s.flameEnabled&&!s.part4,thermal,
 specialAvailable,specialValue:cooldown>0?cooldown.toFixed(1)+'s':torch&&thermal<35?'LOW HEAT':'READY',
 specialPercent:100*(1-Math.min(1,cooldown/(torch?5:3.5))),buttonText:role==='torch'?'BURST':role==='reed'?'SPECIAL':'POWER PANEL'};
}
export function createHeroHud(doc){
 const $=id=>doc.getElementById(id),panel=$('statusPanel');
 const names={title:$('heroName'),name:$('heroSub'),crest:$('heroCrest246'),status:$('heroStatus246')};
 const rows={guard:$('guardRow246'),special:$('specialRow246'),thermal:$('thermalRow246')};
 const assign=(el,value)=>{if(el.textContent!==value)el.textContent=value};
 return { update(role,state){
  const v=heroHudView(role,state);
  if(panel.dataset.role!==role){
   panel.dataset.role=role;assign(names.title,v.title);assign(names.name,v.name);assign(names.crest,v.crest);
  }
  names.status.hidden=!v.status;assign(names.status,v.status);
  rows.guard.hidden=!v.guardVisible;assign($('guardLabel246'),v.guard);
  rows.special.hidden=!v.specialAvailable;assign($('specialLabel246'),v.special);
  assign($('clobberText'),v.specialValue);$('clobberFill').style.width=v.specialPercent+'%';
  rows.thermal.hidden=!v.thermalVisible;assign($('thermalText246'),Math.round(v.thermal)+'%');$('thermalFill246').style.width=v.thermal+'%';
  // Keep existing touch actions, but don't advertise Sue's unavailable shared special.
  $('smash').hidden=!v.specialAvailable;
 }};
}
