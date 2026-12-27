// Versioned checkpoints for the connected Annual 17 → Annual 18 adventure.
// Only real story milestones call recordCheckpoint; menu shortcuts never
// fabricate a completion flag. Saves store a safe scene entrance, not a
// fragile half-completed cutscene or object transform.
export const CAMPAIGN_KEY='ff.legacy.connected.v1';
export const CAMPAIGN_CHECKPOINTS=Object.freeze(['opening','manhattan','investigation','lunar','baxter','royal','complete']);
export const PART4_ENTRIES=Object.freeze([Object.freeze({id:4,checkpoint:'manhattan',label:'ANNUAL 17 · PART 4A: MANHATTAN — FLAME ON',skipManhattan:false}),Object.freeze({id:41,checkpoint:'investigation',label:'ANNUAL 17 · PART 4B: KING’S CROSSING — THE INVESTIGATION',skipManhattan:true})]);
export function part4Entry(id){return PART4_ENTRIES.find(entry=>entry.id===Number(id))??null;}
const names=Object.freeze({opening:'Annual 17 · Stranded',manhattan:'Annual 17 · Part 4A — Manhattan',investigation:'Annual 17 · Part 4B — King’s Crossing',lunar:'Annual 18 · Lunar Conspiracy',baxter:'Annual 18 · Baxter Building',royal:'Annual 18 · Attilan',complete:'Annual 17 & 18 complete'});
export function createCampaignProgress(){return {version:1,checkpoint:'opening',annual17:false,annual18:false};}
export function readCampaignProgress(storage){
 const base=createCampaignProgress();try{
  const s=JSON.parse(storage?.getItem(CAMPAIGN_KEY)||'null');
  if(s?.version===1&&CAMPAIGN_CHECKPOINTS.includes(s.checkpoint))return {version:1,checkpoint:s.checkpoint,annual17:!!s.annual17,annual18:!!s.annual18};
  // Import only explicitly earned older completion flags, not menu visits.
  // If an older save completed just Sharon's story, continue to Johnny.
  if(storage?.getItem('ff17.annual17.complete')==='true'){base.annual17=true;base.checkpoint='baxter';}
  else if(storage?.getItem('ff17.chapter1.part3')==='complete')base.checkpoint='manhattan';
  if(storage?.getItem('ff18.adventure.complete')==='true'&&base.annual17){base.annual18=true;base.checkpoint='complete';}
 }catch{}return base;
}
export function recordCheckpoint(progress,checkpoint,storage){
 if(!CAMPAIGN_CHECKPOINTS.includes(checkpoint))return false;
 const before=CAMPAIGN_CHECKPOINTS.indexOf(progress.checkpoint),after=CAMPAIGN_CHECKPOINTS.indexOf(checkpoint);
 if(after<before)return false;
 progress.checkpoint=checkpoint;if(after>=3)progress.annual17=true;if(checkpoint==='complete')progress.annual18=true;
 try{storage?.setItem(CAMPAIGN_KEY,JSON.stringify(progress));}catch{}return true;
}
export function restartCampaignProgress(storage){const p=createCampaignProgress();try{storage?.setItem(CAMPAIGN_KEY,JSON.stringify(p));}catch{}return p;}
export function checkpointLabel(checkpoint){return names[checkpoint]||names.opening;}
export function createAnnualBridge(){return {age:0,phase:'farewell',done:false};}
export function stepAnnualBridge(state,dt){if(state.done)return null;state.age+=Math.max(0,Math.min(.2,dt));const phase=state.age>=5.2?'baxter':state.age>=2.9?'invitation':'farewell';if(phase===state.phase)return null;state.phase=phase;if(phase==='baxter')state.done=true;return phase;}
