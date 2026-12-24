// Johnny's peaceful aerial arcade. Four distinct, input-operated activities.
// Pure scoring/presentation state only: no combat, damage, collision or flight
// physics modifications. All movement is measured from the game's position.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
const lerp=(a,b,t)=>a+(b-a)*t;
const horiz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const SITES=[
 {id:'portrait',name:'Aerial photography',short:'PHOTO ALBUM',kind:'photo',x:-25,y:23,z:22,r:28,color:0xffdf9b,goal:3,desc:'Frame the moving subject and press shutter.'},
 {id:'lantern',name:'Festival lantern rescue',short:'LANTERN RESCUE',kind:'lantern',x:34,y:25,z:-18,r:22,color:0xffb254,goal:2,desc:'Catch runaway lanterns and deliver them to the canopy.'},
 {id:'cloud',name:'Cloud surf',short:'CLOUD SURF',kind:'cloud',x:-24,y:25,z:-40,r:38,color:0x8de8ff,goal:1,desc:'Ride the moving cloud wave, carve at the crests.'},
 {id:'ribbon',name:'Sky art studio',short:'SKY ART',kind:'draw',x:24,y:24,z:40,r:27,color:0xffa44c,goal:1,desc:'Switch flame ink on, sketch through the air, then submit.'},
];
const STARS=[{x:0,y:28,z:0},{x:45,y:31,z:45},{x:-44,y:31,z:-7}];
const PHOTO_NAMES=['Golden balloon','Festival airship','Blue sky glider'];
export const SKY_STUDIO_SITES240=Object.freeze(SITES.map(Object.freeze));
export function createSkyStudio240(){
 return {kind:'torch',mode:'sky-studio-219',revision:0,nodes:SITES.map(n=>({...n,done:false,progress:0,quality:0,points:0,shots:[],attempts:0,carrying:false,deliveries:0,lantern:null,surfing:false,flow:.55,travel:0,crestHits:[],trick:0,offCourse:0,drawing:false,length:0,turn:0,lastHeading:null,guide:'free'})),
  bonus:STARS.map((s,i)=>({...s,id:i,found:false})),score:0,index:0,elapsed:0,clock:0,started:false,complete:false,saved:false,previous:null,active:null,
  notice:'Choose an activity. Each uses a real action button.',noticeAge:0,trail:[],artSaved:[],photoCapture:null,photoSerial:0,photoFrame:null,flash:0,surfPose:0};
}
function say(s,text,age=2.5){s.notice=text;s.noticeAge=age;}
function finish(s,n,q){n.done=true;n.progress=n.goal;n.quality=clamp(q);n.points=100+Math.round(50*n.quality);s.score+=n.points;s.index++;s.revision++;s.complete=s.nodes.every(q=>q.done);say(s,n.name+' complete · +'+n.points+' pts',3);}
function clearAttempt(s,n){if(n.kind==='lantern'){n.carrying=false;n.lantern=null;}if(n.kind==='cloud'){n.surfing=false;n.flow=.55;n.travel=0;n.progress=0;n.crestHits=[];n.trick=0;n.offCourse=0;}if(n.kind==='draw'&&n.drawing){n.drawing=false;n.length=0;n.turn=0;n.lastHeading=null;n.progress=0;s.trail=[];}}
function inSite(n,p){return horiz(n,p)<=n.r&&p.y>=n.y-13&&p.y<=n.y+18;}
export function skyPhotoTarget240(s,n=s.nodes[0]){
 const i=Math.min(n.shots.length,2),t=s.clock*(.37+.055*i)+i*2.03;
 return {i,name:PHOTO_NAMES[i],x:n.x+Math.sin(t)*7.5+(i-1)*3,y:n.y+3+Math.cos(t*.83)*2.1,z:n.z+Math.cos(t*.78)*7.5,r:[2.1,3.2,2.5][i]};
}
export function photoQuality240(frame,speed=0){
 if(!frame||!frame.visible||!Number.isFinite(frame.x)||!Number.isFinite(frame.y)||!Number.isFinite(frame.size))return {ok:false,q:0,center:0,size:0};
 const center=clamp(1-Math.hypot(frame.x,(frame.y-.08)*.88)/.78);
 // Apparent image size and composition matter; standing in a volume alone
 // cannot capture anything. Allow a passing aerial photograph, not hover-only.
 const size=clamp(1-Math.abs(Math.log(Math.max(.015,frame.size)/.26))/2.1);
 const motion=clamp(1-speed/38);
 const q=.62*center+.29*size+.09*motion;
 return {ok:frame.ready!==false&&Math.abs(frame.x)<.46&&Math.abs(frame.y-.08)<.43&&frame.size>.065&&frame.size<.82&&q>.48,q,center,size};
}
export function lanternReceiver240(s,n=s.nodes[1]){
 return {x:n.x-5+Math.sin(s.clock*.6)*2.2,y:n.y+7+Math.sin(s.clock*.44)*.8,z:n.z+6};
}
function newLantern(s,n){
 const i=n.deliveries,t=i*2.4;
 return {x:n.x+8*Math.cos(t),y:n.y-5+i*2,z:n.z+7*Math.sin(t),phase:t};
}
export function cloudPoint240(s,t,n=s.nodes[2]){
 t=clamp(t);const a=t*Math.PI*2;
 return {x:n.x-23+t*46,y:n.y+3+4.0*Math.sin(a*1.5+s.clock*.55)+1.2*Math.sin(a*3),z:n.z+8.4*Math.sin(a+s.clock*.36)+3*Math.sin(a*2)};
}
const CRESTS=[.25,.53,.80];
export function guidePoints240(n,kind=n.guide){
 if(kind==='free')return [];
 const points=[],count=56;
 if(kind==='four'){
  const pts=[[-8,9],[-1,-8],[7,-8],[7,11],[-3,0],[12,0]];
  for(let j=0;j<pts.length-1;j++)for(let i=0;i<12;i++){const q=i/12;points.push({x:n.x+lerp(pts[j][0],pts[j+1][0],q),y:n.y,z:n.z+lerp(pts[j][1],pts[j+1][1],q)});}return points;
 }
 for(let i=0;i<=count;i++){const t=i/count*Math.PI*2;const x=kind==='heart'?Math.pow(Math.sin(t),3)*12:Math.cos(t)*11;const z=kind==='heart'?-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*.74:Math.sin(t)*11;points.push({x:n.x+x,y:n.y,z:n.z+z});}
 return points;
}
function drawingScore(s,n){
 const p=s.trail;if(p.length<10||n.length<24)return {ok:false,q:0,reason:'Keep drawing: at least 24m of intentional flame ink.'};
 const guide=guidePoints240(n);
 if(guide.length){
  const hit=guide.filter(q=>p.some(r=>dist(q,r)<4.1)).length/guide.length;
  const fit=p.filter(r=>guide.some(q=>dist(q,r)<5)).length/p.length;
  if(hit<.54)return {ok:false,q:0,reason:'Trace more of the guide · '+Math.round(hit*100)+'% covered.'};
  return {ok:true,q:clamp(.65*hit+.35*fit),reason:'Guide coverage '+Math.round(hit*100)+'%'};
 }
 // Free art rewards a deliberate change in direction and a spacious sketch
 // rather than a straight flight; submit only by explicitly closing the pen.
 if(n.turn<1.0)return {ok:false,q:0,reason:'Add a curve or a corner to your drawing.'};
 const xs=p.map(q=>q.x),zs=p.map(q=>q.z),ys=p.map(q=>q.y);
 const spread=Math.max(...xs)-Math.min(...xs)+Math.max(...zs)-Math.min(...zs)+Math.max(...ys)-Math.min(...ys);
 const closed=dist(p[0],p.at(-1))<5;
 return {ok:true,q:clamp(.32+.26*clamp(n.turn/5)+.21*clamp(spread/40)+.21*Number(closed)),reason:closed?'Closed flame sketch':'Freeform flame sketch'};
}
export function setSkyGuide240(s,guide){
 const n=s.nodes.find(q=>q.id==='ribbon');
 if(n&&!n.done&&!n.drawing&&['free','loop','heart','four'].includes(guide)){n.guide=guide;say(s,'Guide: '+guide.toUpperCase()+' · press action to start ink.');return true;}return false;
}
export function stepSkyStudio240(s,p,dt,{flying=false,selected=true,flame=true,velocity=null,action=false,projection=null}={}){
 if(!s||s.mode!=='sky-studio-219')return false;dt=clamp(dt,0,.12);s.clock+=dt;s.noticeAge=Math.max(0,s.noticeAge-dt);s.flash=Math.max(0,s.flash-dt);
 if(!flying||!selected||!flame){s.previous=null;s.active=null;s.photoFrame=null;s.surfPose=0;for(const n of s.nodes)if(!n.done)clearAttempt(s,n);return false;}
 if(!dt)return false;
 const prev=s.previous;s.previous={x:p.x,y:p.y,z:p.z};if(!prev)return false;
 const d=dist(prev,p);if(d>Math.max(4,125*dt+2)){s.active=null;s.surfPose=0;for(const n of s.nodes)if(!n.done)clearAttempt(s,n);return false;}
 const dx=p.x-prev.x,dz=p.z-prev.z,dy=p.y-prev.y,speed=velocity?Math.hypot(velocity.x,velocity.z):Math.hypot(dx,dz)/dt;
 const vertical=velocity?velocity.y:dy/dt;
 const locked=s.nodes.find(n=>n.id===s.active&&!n.done&&(n.carrying||n.surfing||n.drawing)&&inSite(n,p));
 const active=locked||s.nodes.filter(n=>!n.done&&inSite(n,p)).sort((a,b)=>horiz(a,p)-horiz(b,p))[0]||null;
 s.active=active?.id||null;if(active)s.started=true;if(s.started&&!s.complete)s.elapsed+=dt;
 if(active?.kind!=='photo')s.photoFrame=null;
 let changed=false;
 for(const n of s.nodes){
  if(n.done)continue;
  if(n!==active){if(n.carrying||n.surfing||n.drawing)clearAttempt(s,n);continue;}
  if(n.kind==='photo'){
   const target=skyPhotoTarget240(s,n),q=photoQuality240(projection,speed);s.photoFrame={...q,x:projection?.x??0,y:projection?.y??0,subject:target.name,visible:!!projection?.visible,ready:projection?.ready!==false,bearing:projection?.bearing??0,elevation:projection?.elevation??0};
   if(action){n.attempts++;s.flash=.28;
    if(q.ok){
     const shot={name:target.name,quality:q.q,at:s.elapsed,serial:++s.photoSerial};
     n.shots.push(shot);n.progress=n.shots.length;s.photoCapture={...shot,target:{...target}};s.revision++;
     say(s,'PHOTO SAVED · '+target.name+' · '+Math.round(q.q*100)+'%');
     if(n.progress===n.goal){finish(s,n,n.shots.reduce((a,b)=>a+b.quality,0)/n.goal);changed=true;}
    }else say(s,projection?.ready===false?'LENS OPENING · wait for the photo view.':projection?.visible?'OUT OF FRAME · center and size the subject.':'Find the moving subject in your camera.');
   }
  }else if(n.kind==='lantern'){
   n.lantern??=newLantern(s,n);const l=n.lantern,receiver=lanternReceiver240(s,n);
   if(n.carrying){const a=1-Math.exp(-dt*7),vx=velocity?.x||0,vz=velocity?.z||0,v=Math.hypot(vx,vz);
    // The lantern trails off Johnny's shoulder instead of enclosing his
    // avatar or occupying the whole follow-camera view at a stop.
    const rx=v>.5?vz/v:1,rz=v>.5?-vx/v:0;
    l.x=lerp(l.x,p.x+rx*1.85-vx*.10,a);l.y=lerp(l.y,p.y+.85,a);l.z=lerp(l.z,p.z+rz*1.85-vz*.10,a);}
   else{l.x+=Math.sin(s.clock*.8+l.phase)*dt*.65;l.z+=Math.cos(s.clock*.68+l.phase)*dt*.65;l.y+=Math.sin(s.clock*1.3+l.phase)*dt*.40;}
   if(action){
    if(!n.carrying&&dist(l,p)<=4.7){n.carrying=true;say(s,'LANTERN CAUGHT · fly it to the festival canopy.');}
    else if(n.carrying){
     if(dist(l,receiver)<5.6&&speed<15){n.deliveries++;n.progress=n.deliveries;n.carrying=false;n.lantern=null;say(s,'LANTERN DELIVERED · '+n.deliveries+'/2');if(n.deliveries===2){finish(s,n,.95);changed=true;}}
     else{n.carrying=false;say(s,'Released · catch it again and bring it inside the canopy.');}
    }else say(s,'Get within arm’s reach of the drifting lantern.');
   }
  }else if(n.kind==='cloud'){
   n.trick=Math.max(0,n.trick-dt);
   const t=clamp((p.x-(n.x-23))/46),q=cloudPoint240(s,t,n),gap=Math.hypot(p.z-q.z,(p.y-q.y)*.95),near=gap<6.2,flowQuality=clamp(1-gap/7.4);
   if(!n.surfing&&action){const start=cloudPoint240(s,0,n);if(dist(p,start)<10){n.surfing=true;n.flow=.65;n.travel=0;n.crestHits=[];n.progress=0;n.offCourse=0;say(s,'SURF STARTED · fly east along the moving cloud wave.');}else say(s,'Fly into the first bright cloud to enter the surf.');}
   if(n.surfing){
    const moving=near&&dx>0&&speed>2.3;
    n.flow=clamp(n.flow+(moving?flowQuality*.25:-(near?.10:.45))*dt);
    n.offCourse=near?Math.max(0,n.offCourse-dt*2):n.offCourse+dt;
    if(moving){n.travel+=Math.min(dx,Math.max(0,(velocity?.x??dx/dt)*dt+.5));n.progress=clamp(n.travel/39);}
    if(action&&near&&speed>3.5){const crest=CRESTS.findIndex((c,i)=>Math.abs(t-c)<.12&&!n.crestHits.includes(i));if(crest>=0){n.crestHits.push(crest);n.trick=.8;n.flow=clamp(n.flow+.22);say(s,'CLOUD CARVE! · '+n.crestHits.length+' tricks');}else if(n.travel>3)say(s,'Time your carve near a bright crest.');}
    if(t>.94&&near&&n.travel>32&&n.crestHits.length){finish(s,n,clamp(.45+n.flow*.35+n.crestHits.length*.07));n.surfing=false;changed=true;}
    else if(n.offCourse>3.4||t>.99&&n.crestHits.length===0){clearAttempt(s,n);say(s,'Flow lost · return to the first cloud and try a crest.');}
   }
   n.courseT=t;n.gap=gap;n.crestReady=CRESTS.some((c,i)=>Math.abs(t-c)<.12&&!n.crestHits.includes(i))&&near&&speed>3.5;
  }else if(n.kind==='draw'){
   if(action&&!n.drawing){n.drawing=true;n.length=0;n.turn=0;n.lastHeading=null;n.progress=0;s.trail=[{x:p.x,y:p.y,z:p.z}];say(s,'FLAME INK ON · fly to draw. Press action again to submit.');}
   else if(action&&n.drawing){const q=drawingScore(s,n);if(q.ok){n.drawing=false;s.artSaved=s.trail.map(q=>({...q}));finish(s,n,q.q);changed=true;say(s,q.reason+' saved in your sky gallery.');}else say(s,q.reason);}
   if(n.drawing&&speed>=1.4&&speed<=42){
    const last=s.trail.at(-1),step=last?dist(last,p):0;if(step>.46&&s.trail.length<260){
     const heading=Math.atan2(dx,dz);if(n.lastHeading!==null){const a=Math.abs(Math.atan2(Math.sin(heading-n.lastHeading),Math.cos(heading-n.lastHeading)));n.turn+=Math.min(a,Math.PI*.5);}n.lastHeading=heading;n.length+=step;s.trail.push({x:p.x,y:p.y,z:p.z});n.progress=clamp(n.length/32);
    }
   }
  }
 }
 const surf=s.nodes[2];s.surfPose=lerp(s.surfPose,active===surf&&surf.surfing?clamp(speed/5)*1:0,1-Math.exp(-dt*6));
 for(const b of s.bonus)if(!b.found&&dist(p,b)<3.5){b.found=true;s.score+=35;s.revision++;say(s,'Sky souvenir discovered · +35 pts');changed=true;}
 return changed;
}
export function skyStudioRank240(s){return s.score>=585?'GOLD':s.score>=490?'SILVER':'BRONZE';}
export function skyStudioView240(s,p,selected=true,flying=true){
 const n=s.nodes.find(q=>q.id===s.active),nearest=s.nodes.filter(q=>!q.done).sort((a,b)=>dist(a,p)-dist(b,p))[0];let hint=!selected?'Switch to Johnny to continue.':!flying?'Flame On, then launch. Choose an activity.':s.complete?'Album complete. Replay from pause.':!n?'Nearest: '+nearest?.name+' · '+Math.round(dist(nearest,p))+'m':n.desc,action='',detail='';
 if(n?.kind==='photo'){action='SHUTTER';hint='Frame '+skyPhotoTarget240(s,n).name+' with flight and camera controls.';detail=n.shots.length+'/3 photos · '+(s.photoFrame?.ok?'FOCUS READY':'adjust framing')+' · '+Math.round((s.photoFrame?.q||0)*100)+'%';}
 if(n?.kind==='lantern'){action=n.carrying?'RELEASE':'CATCH';hint=n.carrying?'Guide the lantern into the swaying canopy. Slow down to release.':'Chase the drifting lantern; press catch when close.';detail=n.deliveries+'/2 deliveries';}
 if(n?.kind==='cloud'){action=n.surfing?'CARVE':'START SURF';hint=n.surfing?'Ride east along the moving cloud wave. Carve at bright crests.':'Enter the first cloud and press start.';detail=n.surfing?'Flow '+Math.round(n.flow*100)+'% · '+n.crestHits.length+' tricks'+(n.crestReady?' · CARVE NOW!':''):'Cloud wave · moving balance challenge';}
 if(n?.kind==='draw'){action=n.drawing?'SUBMIT ART':'FLAME INK ON';hint=n.drawing?'Your actual flight path is your brush. Curve, loop or trace the guide.':'Choose a guide or freeform, then switch flame ink on.';detail=n.drawing?Math.round(n.length)+'m ink · '+n.guide.toUpperCase():'Drawing guide: '+n.guide.toUpperCase();}
 return {title:s.complete?'SKY ALBUM · '+skyStudioRank240(s)+' · '+s.score+' PTS':'TORCH · SKY STUDIO '+s.index+'/4 · '+s.score+' PTS',hint,detail,action,notice:s.noticeAge>0?s.notice:'',found:s.bonus.filter(b=>b.found).length,active:n?.id||null,nodes:s.nodes.map(q=>({id:q.id,short:q.short,color:q.color,done:q.done,progress:clamp(q.progress/q.goal)})),progress:n?clamp(n.progress/n.goal):0,photo:s.photoFrame,photos:s.nodes[0].shots,guide:s.nodes[3].guide,drawing:s.nodes[3].drawing};
}
export function applySkyStudioPose240(base,s,{speed=0,bank=0,vertical=0,time=0}={}){
 if(!s||s.surfPose<.001)return base;
 const n=s.nodes[2],w=s.surfPose,flow=n.flow||0,phase=time*(3.8+flow*2.5),swing=Math.sin(phase),bounce=Math.cos(phase),carve=clamp(n.trick/.8),turn=clamp(bank,-1,1),pitch=clamp(vertical/16,-1,1);
 const targets={hip:[-.38+.15*swing,-.58-.12*swing],knee:[.64+.18*bounce,.92-.20*bounce],shoulder:[-.62-.23*turn-.14*swing,.28+.28*turn+.12*swing],elbow:[-.72-.15*carve,-.42-.28*carve],spread:[.47+.22*carve,.68+.22*carve],ankle:[.12+.08*swing,.20-.07*swing],bodyPitch:.48+.18*pitch-.09*carve,bodyRoll:.23*turn+.07*swing,headPitch:-.18-.10*pitch,chestTwist:.18*turn+.08*swing,chestRoll:-.12*turn+.04*bounce,chestPitch:-.04+.08*pitch,headYaw:.12*turn,headRoll:-.09*turn,hoverBob:.035*bounce};
 const out={...base,label:n.trick>0?'CLOUD CARVE':'CLOUD SURF · BANK & GLIDE'};
 for(const [k,v] of Object.entries(targets))out[k]=Array.isArray(v)?v.map((q,i)=>lerp(base[k]?.[i]??q,q,w)):lerp(base[k]??v,v,w);return out;
}
