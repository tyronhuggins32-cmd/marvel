// Fictional arcade health bookkeeping. Existing gameplay supplies all HP
// changes; no anatomical injury, attack scaling, or target selection.
const clamp=(v,min=0,max=100)=>Math.max(min,Math.min(max,Number.isFinite(v)?v:max));
export const HERO_IDS=['ben','torch','reed','sue'];
export const HERO_NAMES={ben:'Ben',torch:'Johnny',reed:'Reed',sue:'Sue'};
export function makeVitals(hp=100){
 return {hp:clamp(hp),max:100,change:0,trail:clamp(hp),rest:0,energy:100,observedLoss:0,restored:0,state:'Ready'};
}
export function observeVitals(v,hp,dt,{quiet=false,moving=false}={}){
 dt=clamp(dt,0,.25);hp=clamp(hp,0,v.max);
 const delta=hp-v.hp;if(delta<0){v.observedLoss-=delta;v.rest=0;}else if(delta>0)v.restored+=delta;
 v.hp=hp;v.change=delta===0?v.change*Math.exp(-dt*3):delta;
 v.trail= Math.max(hp,v.trail+(hp-v.trail)*(1-Math.exp(-dt*4)));
 v.rest=quiet&&!moving?Math.min(180,v.rest+dt):0;
 v.energy=clamp(v.energy+dt*(moving?-.8:2.2));
 v.state=hp<=0?'Checkpoint needed':v.rest>3&&hp<100?'Resting':hp<35?'Low health':hp<75?'Recovering':'Ready';
 return v;
}
export function createHeroVitals(){
 const records=Object.fromEntries(HERO_IDS.map(id=>[id,makeVitals()]));
 let current='ben';
 return {records,get current(){return current},select(id,oldHP){
  if(!records[id])return oldHP;
  observeVitals(records[current],oldHP,0);current=id;return records[id].hp;
 },observe(id,hp,dt,options){
  if(!records[id])return;current=id;observeVitals(records[id],hp,dt,options);
 },reset(){for(const id of HERO_IDS)records[id]=makeVitals();},snapshot(){return Object.fromEntries(HERO_IDS.map(id=>[id,{...records[id]}]));}};
}
export function makeCitizen(){return {energy:100,comfort:100,condition:'Settled',rest:0};}
export function stepCitizen(v,dt,{moving=false,unsettled=false}={}){
 dt=clamp(dt,0,1);
 v.energy=clamp(v.energy+dt*(moving?-.32:1.1));
 v.comfort=clamp(v.comfort+dt*(unsettled?-.85:.58));
 v.rest=moving?0:Math.min(90,v.rest+dt);
 v.condition=v.comfort<65?'Needs reassurance':v.energy<65?'Taking a break':'Settled';
 return v;
}
export function createCommunityVitals(storage,key='ff.community.v1'){
 const people=new Map();let saved={};
 try{saved=JSON.parse(storage?.getItem(key)||'{}')||{};}catch{}
 function get(id){if(!people.has(id)){const raw=saved[id],v=makeCitizen();if(raw&&typeof raw==='object'){v.energy=clamp(raw.energy);v.comfort=clamp(raw.comfort);}people.set(id,v);}return people.get(id);}
 function update(id,dt,options){return stepCitizen(get(id),dt,options);}
 function save(){try{const out={...saved};for(const [k,v] of people)out[k]={energy:v.energy,comfort:v.comfort};storage?.setItem(key,JSON.stringify(out));saved=out;}catch{}}
 function summary(prefix=''){const values=[...people].filter(([id])=>id.startsWith(prefix)).map(([,v])=>v);return {count:values.length,settled:values.filter(v=>v.condition==='Settled').length,resting:values.filter(v=>v.condition==='Taking a break').length,support:values.filter(v=>v.condition==='Needs reassurance').length};}
 return {get,update,save,summary};
}
