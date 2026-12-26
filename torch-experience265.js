// Original virtual hero traversal presentation and persistent player preferences.
// No changes to combat, movement authority or story progression.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const TORCH_OPTIONS_KEY265='ff17.torch.settings.v1',TORCH_MASTERY_KEY265='ff17.torch.mastery.v1';
export const TORCH_SETTINGS265=Object.freeze({
 bank:{label:'Camera banking',values:['off','low','full'],default:'full'},
 shake:{label:'Flight vibration',values:['off','low','full'],default:'low'},
 blur:{label:'Speed motion blur',values:['off','low','full'],default:'off'},
 distance:{label:'Chase distance',values:['close','standard','far'],default:'standard'},
 sound:{label:'Flight sound effects',values:['off','low','full'],default:'low'}
});
export function cleanTorchSettings265(input){
 return Object.fromEntries(Object.entries(TORCH_SETTINGS265).map(([k,v])=>[k,v.values.includes(input?.[k])?input[k]:v.default]));
}
export function readTorchSettings265(storage){try{return cleanTorchSettings265(JSON.parse(storage?.getItem(TORCH_OPTIONS_KEY265)));}catch{return cleanTorchSettings265(null);}}
export function saveTorchSettings265(storage,input){const s=cleanTorchSettings265(input);try{storage?.setItem(TORCH_OPTIONS_KEY265,JSON.stringify(s))}catch{}return s;}
export function cycleTorchSetting265(settings,key,dir=1){
 const item=TORCH_SETTINGS265[key];if(!item)return settings;
 return {...settings,[key]:item.values[(item.values.indexOf(settings[key])+dir+item.values.length)%item.values.length]};
}
export const FLIGHT_RANKS265=Object.freeze([
 {name:'Rookie',xp:0,flourish:'Classic',trail:'Classic'},
 {name:'Skywalker',xp:350,flourish:'Comet arc',trail:'Golden comet'},
 {name:'Flame pilot',xp:1000,flourish:'Solar fan',trail:'White-hot'},
 {name:'Living comet',xp:2200,flourish:'Fire crown',trail:'Copper sunset'}
]);
export const FLIGHT_TRAIL265=Object.freeze([
 [0xf34b12,0xffa51a,0xffef79],[0xee6b15,0xffbf2c,0xfff19b],
 [0xfc7722,0xffd369,0xfff5dd],[0xa94327,0xee7a3c,0xffd58e]
]);
const integer=(x,max)=>clamp(Math.trunc(Number(x)||0),0,max);
const uniq=(v,max=80)=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&x.length<80))].slice(0,max):[];
export function cleanTraversalMastery265(v){
 const xp=integer(v?.xp,10000000),rank=FLIGHT_RANKS265.reduce((n,r,i)=>xp>=r.xp?i:n,0);
 return {version:1,xp,rank,flourish:integer(v?.flourish,rank),trail:integer(v?.trail,rank),distance:integer(v?.distance,100000000),
  tricks:integer(v?.tricks,1000000),landings:integer(v?.landings,1000000),precision:integer(v?.precision,1000000),
  flows:integer(v?.flows,1000000),roofs:uniq(v?.roofs),landmarks:uniq(v?.landmarks),riverRuns:integer(v?.riverRuns,100000),riverBest:Number.isFinite(v?.riverBest)&&v.riverBest>0?clamp(v.riverBest,0,100000):null};
}
export function readTraversalMastery265(storage){try{return cleanTraversalMastery265(JSON.parse(storage?.getItem(TORCH_MASTERY_KEY265)));}catch{return cleanTraversalMastery265(null);}}
export function saveTraversalMastery265(storage,value){const v=cleanTraversalMastery265(value);try{storage?.setItem(TORCH_MASTERY_KEY265,JSON.stringify(v))}catch{}return v;}
export function createTraversalProgress265(storage){
 return {store:storage,data:readTraversalMastery265(storage),armed:false,lastStunt:0,lastLand:0,lastFlow:0,lastRiver:0,distanceRemainder:0,precisionAge:0,flightAge:0,flowAwarded:false,dirty:false,saveAge:0,notice:'',noticeAge:0,rankNotice:false};
}
const award=(s,xp,notice)=>{
 const old=s.data.rank;s.data.xp=integer(s.data.xp+xp,10000000);
 s.data.rank=FLIGHT_RANKS265.reduce((n,r,i)=>s.data.xp>=r.xp?i:n,0);
 s.dirty=true;s.notice=notice;s.noticeAge=2.5;if(s.data.rank>old){s.rankNotice=true;s.notice='RANK UP · '+FLIGHT_RANKS265[s.data.rank].name.toUpperCase();}
};
export function flushTraversal265(s){
 if(!s.dirty)return false;saveTraversalMastery265(s.store,s.data);s.dirty=false;s.saveAge=0;return true;
}
export function chooseTraversalCosmetic265(s,key,dir=1){
 if(!['flourish','trail'].includes(key))return false;
 const old=s.data[key],count=s.data.rank+1;s.data[key]=(old+dir+count)%count;s.dirty=true;flushTraversal265(s);return true;
}
export function stepTraversalProgress265(s,dt,{eligible=false,flying=false,grounded=false,blocked=false,travel=0,speed=0,stuntSerial=0,landSerial=0,landStrength=1,runningLand=false,flow=0,roof=null,landmarks=[],riverRuns=0,riverBest=null,precision=false}={}){
 dt=clamp(Number(dt)||0,0,.12);s.noticeAge=Math.max(0,s.noticeAge-dt);s.saveAge+=dt;
 // Always synchronize event counters while unavailable (hero switches,
 // authored scene transitions, QA poses and menus never generate XP).
 if(!eligible||!s.armed){s.armed=eligible;s.lastStunt=stuntSerial;s.lastLand=landSerial;s.lastFlow=flow;s.lastRiver=riverRuns;s.flightAge=0;s.flowAwarded=false;s.precisionAge=0;if(s.dirty&&s.saveAge>.7)flushTraversal265(s);return s;}
 if(blocked){s.flightAge=0;s.flowAwarded=false;s.precisionAge=0;}
 if(flying&&!blocked){
  const d=clamp(Number(travel)||0,0,Math.min(11,Math.max(0,speed)*dt*2.1+.1));
  s.distanceRemainder+=d;
  if(s.distanceRemainder>=60){const m=Math.floor(s.distanceRemainder/60);s.distanceRemainder-=m*60;s.data.distance+=m*60;award(s,12*m,'DISTANCE FLOW');}
  if(speed>7){s.flightAge+=dt;if(s.flightAge>=12&&!s.flowAwarded){s.data.flows++;award(s,65,'UNINTERRUPTED FLIGHT');s.flowAwarded=true;}}
  if(precision&&speed>3&&speed<25){s.precisionAge+=dt;if(s.precisionAge>=2.2){s.data.precision++;award(s,40,'PRECISION GLIDE');s.precisionAge=0;}}
  else s.precisionAge=Math.max(0,s.precisionAge-dt*2);
 }else{s.flightAge=0;s.flowAwarded=false;s.precisionAge=0;}
 if(stuntSerial>s.lastStunt&&!blocked&&flying){s.data.tricks++;award(s,90,'AERIAL TRICK');}
 if(landSerial>s.lastLand&&!blocked&&grounded&&(runningLand||landStrength<.79)){s.data.landings++;award(s,65,'CONTROLLED LANDING');}
 if(roof&&grounded&&!flying&&!s.data.roofs.includes(roof)&&s.data.roofs.length<80){s.data.roofs.push(roof);award(s,60,'ROOFTOP DISCOVERY');}
 // The real story landmarks and optional course are independent of unlocks.
 for(const key of landmarks)if(typeof key==='string'&&!s.data.landmarks.includes(key)&&s.data.landmarks.length<80){s.data.landmarks.push(key);award(s,54,'CITY DISCOVERY');}
 if(riverRuns>s.lastRiver&&Number.isFinite(riverBest)&&riverBest>0){s.data.riverRuns++;s.data.riverBest=s.data.riverBest===null?riverBest:Math.min(s.data.riverBest,riverBest);award(s,220,'RIVER RUN COMPLETE');}
 // Sky Flow already scores tricks, distance and momentum. Use only a
 // bounded small reward for the bank/dive flow not otherwise captured.
 if(flow>s.lastFlow&&flying&&!blocked&&stuntSerial===s.lastStunt&&flow-s.lastFlow<=110){award(s,Math.min(20,Math.round((flow-s.lastFlow)*.18)),'FLAME FLOW');}
 s.lastStunt=stuntSerial;s.lastLand=landSerial;s.lastFlow=flow;s.lastRiver=riverRuns;
 if(s.dirty&&s.saveAge>.7)flushTraversal265(s);
 return s;
}
export function createFlightComfort265(){return {roll:0,shake:0,blur:0,distance:1,clock:0,metrics:{}};}
export function applyFlightComfort265(state,settings,view,dt,{active=false,reduced=false,speed=0,boost=false}={}){
 dt=clamp(dt,0,.12);state.clock+=dt;
 const bankScale=settings.bank==='full'?1:settings.bank==='low'?.36:0,shakeScale=settings.shake==='full'?1:settings.shake==='low'?.36:0,blurScale=settings.blur==='full'?1:settings.blur==='low'?.42:0;
 const speedFeel=clamp((speed-15)/100,0,1),enabled=active&&!reduced;
 state.roll=damp(state.roll,enabled?view.roll*bankScale:0,10,dt);
 state.shake=damp(state.shake,enabled?(speedFeel*.027+(boost?.020:0))*shakeScale:0,8,dt);
 state.blur=damp(state.blur,enabled?speedFeel*blurScale*.75:0,9,dt);
 const distance=settings.distance==='close'?.78:settings.distance==='far'?1.34:1;
 state.distance=damp(state.distance,active?distance:1,8,dt);
 state.metrics={roll:state.roll,shake:state.shake,blur:state.blur,distance:state.distance};
 return {...view,roll:state.roll,distance:view.distance*state.distance,
  shakeX:Math.sin(state.clock*42)*state.shake,shakeY:Math.cos(state.clock*37)*state.shake*.72,blur:state.blur};
}
// Three new optional additive full-body choreography phrases. They remain
// cosmetic layers on an already-authorized stunt with no movement authority.
export function applyMasteryFlourish265(p,style,t){
 if(style<1)return p;
 const a=Math.sin(Math.PI*clamp(t,0,1))**2;if(a<1e-5)return p;
 const forms=[
  null,
  {hip:[-.45,.18],knee:[.55,.10],shoulder:[-1.05,.60],elbow:[-.73,-.18],spread:[.24,.47],ankle:[.08,.24],chestTwist:.23,chestPitch:-.12,headPitch:-.12},
  {hip:[-.22,-.34],knee:[.55,.67],shoulder:[-.77,-.77],elbow:[-.30,-.30],spread:[1.12,1.12],ankle:[.14,.13],chestTwist:0,chestPitch:-.12,headPitch:.06},
  {hip:[-.08,-.11],knee:[.14,.23],shoulder:[-2.1,-1.93],elbow:[-.29,-.42],spread:[.18,.27],ankle:[.26,.23],chestTwist:-.11,chestPitch:.10,headPitch:-.19}
 ];
 const form=forms[style];if(!form)return p;const out={...p};
 for(const [k,v] of Object.entries(form)){out[k]=Array.isArray(v)?v.map((x,i)=>p[k][i]+(x-p[k][i])*a):(p[k]??0)+(v-(p[k]??0))*a;}
 return {...out,label:FLIGHT_RANKS265[style].flourish};
}
