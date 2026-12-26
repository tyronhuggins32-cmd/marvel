// Grounded fictional superhero motion. No authored root displacement:
// movement and all contacts remain in the game's ordinary swept solver.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export function createParkour265(){return {mode:'idle',age:0,duration:0,cooldown:0,held:false,hold:0,rocketUsed:false,slideHeld:false,slideSpeed:0,slideX:0,slideZ:0,grounded:false,transition:0,keepLow:false,measuredHeight:1.72,count:0,last:'idle'};}
const label={slide:'Ground slide',crouch:'Low clearance',vault:'Two hand vault','ledge-hop':'Ledge hop','edge-leap':'Rooftop leap','running-leap':'Running leap','fire-boost':'Fire-assisted jump',jump:'Jump',rocket:'Rocket transition',landing:'Landing recovery','running-landing':'Running touchdown'};
export const isLow265=s=>s.mode==='slide'||s.mode==='crouch';
export function beginParkour265(s,mode,duration=.55){s.mode=mode;s.last=mode;s.age=0;s.measuredHeight=1.72;s.duration=duration;s.count++;return s;}
export function parkourHeight265(s){if(!isLow265(s))return 1.72;const authored=s.mode==='crouch'?1.16:1.72-.56*ease(s.age/.13);return Math.max(authored,clamp(s.measuredHeight??authored,1.1,1.9));}
export function wantsSlide265({active,grounded,sprint,speed,slide}){return !!(active&&grounded&&sprint&&speed>4.6&&slide);}
export function stepParkour265(s,dt,c){
 dt=clamp(dt,0,.066);s.age+=dt;s.cooldown=Math.max(0,s.cooldown-dt);s.transition=Math.max(0,s.transition-dt);
 if(!c.active){s.held=!!c.jump;s.hold=0;s.rocketUsed=false;s.slideHeld=!!c.slide;s.grounded=!!c.grounded;if(s.mode!=='rocket'||s.transition<=0)s.mode='idle';return {slide:false,rocket:false};}
 if(c.grounded&&!s.grounded){s.rocketUsed=false;s.hold=0;}
 s.grounded=!!c.grounded;s.keepLow=c.canRise===false;
 if(c.jump)s.hold+=dt;else{s.hold=0;s.rocketUsed=false;}
 const pressed=c.slide&&!s.slideHeld;s.slideHeld=!!c.slide;s.held=!!c.jump;
 if(c.grounded&&pressed&&s.cooldown<=0&&wantsSlide265(c)&&!c.jump){
  beginParkour265(s,'slide',.67);s.cooldown=.84;const len=Math.hypot(c.vx,c.vz);s.slideSpeed=Math.min(11.5,Math.max(5,len));s.slideX=c.vx/Math.max(.001,len);s.slideZ=c.vz/Math.max(.001,len);
 }
 if(s.mode==='slide'){
  // Friction on the existing player velocity, not a canned trajectory.
  s.slideSpeed=Math.max(1.9,s.slideSpeed*Math.exp(-dt*2.05));
  const l=Math.hypot(c.dx,c.dz);if(l>.12){s.slideX+=(c.dx/l-s.slideX)*dt*.84;s.slideZ+=(c.dz/l-s.slideZ)*dt*.84;const n=Math.hypot(s.slideX,s.slideZ);s.slideX/=Math.max(.001,n);s.slideZ/=Math.max(.001,n);}
  if(!c.grounded||c.blocked){s.mode='idle';s.slideSpeed=0;}
  else if(s.age>=s.duration||c.jump){if(c.canRise!==false){s.mode='idle';s.slideSpeed=0;}else beginParkour265(s,'crouch',1);}
 }else if(s.mode==='crouch'&&c.canRise!==false){s.mode='idle';}
 else if(s.age>s.duration&&c.grounded&&!isLow265(s)){s.mode='idle';}
 const rocket=c.jump&&s.hold>=.57&&!s.rocketUsed&&c.canRocket&&!isLow265(s);
 if(rocket){s.rocketUsed=true;s.transition=.37;beginParkour265(s,'rocket',.37);}
 return {slide:s.mode==='slide',rocket};
}
export function slideContact265(s){if(s.mode==='slide'){s.slideSpeed=0;s.age=s.duration;}}
function rayBox(p,dx,dz,o,r){
 let lo=0,hi=30;
 for(const [a,v,b,w] of [[p.x,dx,o.x,o.w],[p.z,dz,o.z,o.d]]){
  const min=b-w/2-r,max=b+w/2+r;
  if(Math.abs(v)<1e-6){if(a<min||a>max)return Infinity;}
  else{let l=(min-a)/v,h=(max-a)/v;if(l>h)[l,h]=[h,l];lo=Math.max(lo,l);hi=Math.min(hi,h);if(lo>hi)return Infinity;}
 }
 return {lo,hi};
}
// Only physical scenery in front at step-compatible distances is considered.
// A higher wall is never treated as a traversable ledge.
export function ledgeCandidate265(p,dx,dz,solids,{auto=false}={}){
 const n=Math.hypot(dx,dz);if(n<.12)return null;dx/=n;dz/=n;
 let best=null;
 for(const o of solids){
  if(![o.x,o.z,o.w,o.d,o.h].every(Number.isFinite)||o.h-p.y<.35||o.h-p.y>(auto?1.30:2.45)||o.w<.12||o.d<.12)continue;
  const clearance=o.h-p.y,interval=rayBox(p,dx,dz,o,.31),d=interval===Infinity?Infinity:interval.lo;
  if(d===Infinity||d>(auto?.82:1.46))continue;
  if(d<.005){const ex=p.x-clamp(p.x,o.x-o.w/2,o.x+o.w/2),ez=p.z-clamp(p.z,o.z-o.d/2,o.z+o.d/2);if((Math.abs(ex)+Math.abs(ez)<.001)||ex*dx+ez*dz>=0)continue;}
  const mode=clearance<=1.30?'vault':'ledge-hop',depth=interval.hi-d-.62;
  // A narrow decorative window sill backed by a tall wall is not a
  // traversable object. A ledge needs space to actually stand on its top.
  // For a thin barrier, require a genuine clear route beyond the far edge.
  if(mode==='ledge-hop'&&(depth<.76||Math.min(o.w,o.d)<.72))continue;
  const topDistance=Math.min(interval.hi-.31,d+.77),farDistance=interval.hi+.30;
  const topX=p.x+dx*topDistance,topZ=p.z+dz*topDistance,farX=p.x+dx*farDistance,farZ=p.z+dz*farDistance;
  const blockedAt=(x,z,h)=>solids.some(b=>b!==o&&b.h>h+.18&&Math.abs(x-b.x)<b.w*.5+.31&&Math.abs(z-b.z)<b.d*.5+.31);
  const topSafe=depth>.68&&!blockedAt(topX,topZ,o.h),farSafe=farDistance<6.2&&!blockedAt(farX,farZ,p.y);
  if(mode==='ledge-hop'?!topSafe:!topSafe&&!farSafe)continue;
  if(!best||d<best.distance)best={record:o,distance:d,height:clearance,mode,landing:{x:topX,z:topZ,top:o.h},farSafe};
 }
 return best;
}
export function supportBelow265(p,solids,roofTop=0){
 let top=roofTop;for(const o of solids)if(o.h<=p.y+.13&&Math.abs(p.x-o.x)<o.w/2+.05&&Math.abs(p.z-o.z)<o.d/2+.05)top=Math.max(top,o.h);return top;
}
export function parkourJump265({ledge,roofEdge,running}){
 if(ledge)return {mode:ledge.mode,vy:ledge.mode==='vault'?6.3+ledge.height*.9:7.9+ledge.height*.55,duration:ledge.mode==='vault'?.66:.92};
 if(roofEdge)return {mode:'edge-leap',vy:8.05,duration:.76};
 return {mode:running?'running-leap':'jump',vy:running?7.2:6.8,duration:.65};
}
// Authored body, shoulder, elbow, hip, knee and ankle targets. Keyframes
// blend on top of the normal skeletal gait; no animation owns collision.
const pose=(body,chest,head,dip,hip,knee,ankle,shoulder,elbow,spread)=>({body,chest,head,dip,hip,knee,ankle,shoulder,elbow,spread});
const tracks={
 slide:[pose(.25,.18,-.09,.15,[-.62,-.39],[.40,.93],[-.14,-.24],[-.28,.39],[-.55,-.51],[.19,.20]),pose(.73,.20,-.32,.48,[-1.54,-.38],[.22,1.47],[-.16,-.44],[.55,-.65],[-.23,-.47],[.34,.22]),pose(.40,.18,-.14,.28,[-.81,-.48],[.49,.98],[-.22,-.28],[.40,-.47],[-.54,-.63],[.23,.22])],
 crouch:[pose(.72,.22,-.30,.51,[-1.04,-.98],[1.31,1.27],[-.43,-.41],[-.44,-.49],[-.63,-.63],[.22,.22])],
 vault:[pose(.35,.18,-.17,0,[-.56,-.24],[.88,.40],[.05,.14],[-1.28,-1.39],[-.48,-.45],[.19,.19]),pose(.79,.13,-.24,0,[-1.10,-.96],[1.37,1.31],[.25,.23],[-1.59,-1.74],[-.24,-.27],[.22,.21]),pose(.35,.16,-.08,0,[-.33,.06],[.58,.18],[.18,.14],[.35,-.89],[-.67,-.45],[.32,.24])],
 'ledge-hop':[pose(.16,.18,-.17,0,[-.69,-.26],[.96,.51],[.18,.11],[-2.13,-1.91],[-.31,-.39],[.16,.16]),pose(.45,.31,-.15,0,[-1.09,-.55],[1.34,.91],[.25,.19],[-1.55,-1.72],[-.77,-.70],[.19,.22]),pose(.29,.15,-.10,0,[-.43,-.27],[.72,.39],[.18,.15],[-.67,-.56],[-.42,-.57],[.25,.29])],
 'edge-leap':[pose(.43,.10,-.18,0,[-.57,.04],[.78,.15],[.20,.27],[-1.11,.61],[-.42,-.38],[.15,.19]),pose(.58,.19,-.25,0,[-.83,-.45],[1.02,.83],[.23,.20],[-1.63,-.98],[-.77,-.62],[.32,.30]),pose(.18,.12,-.07,0,[-.31,-.18],[.61,.27],[.12,.17],[-.78,.46],[-.47,-.59],[.44,.40])],
 'fire-boost':[pose(.08,.12,-.19,0,[-.42,-.31],[.68,.55],[.1,.16],[-.52,-.66],[-.68,-.57],[.19,.20]),pose(-.33,.05,-.18,0,[-.17,-.09],[.27,.17],[.25,.23],[-1.91,-1.53],[-.27,-.31],[.25,.24]),pose(-.11,.07,-.10,0,[-.17,-.25],[.29,.38],[.25,.24],[-1.48,-.82],[-.29,-.43],[.24,.27])],
 rocket:[pose(-.01,.16,-.14,0,[-.51,-.32],[.82,.48],[.12,.18],[-.92,-1.15],[-.58,-.57],[.23,.24]),pose(-.28,.05,-.21,0,[-.09,-.14],[.12,.23],[.28,.27],[-2.12,-1.87],[-.22,-.38],[.22,.23])],
};
const blend=(a,b,w)=>Object.fromEntries(Object.keys(a).map(k=>[k,Array.isArray(a[k])?a[k].map((v,i)=>v+(b[k][i]-v)*w):a[k]+(b[k]-a[k])*w]));
export function sampleParkour265(s){
 const track=tracks[s.mode];if(!track)return null;
 const t=clamp(s.age/Math.max(.001,s.duration),0,s.mode==='slide'&&s.keepLow?.5:1),f=t*(track.length-1),i=Math.floor(f),j=Math.min(track.length-1,i+1),pose=blend(track[i],track[j],ease(f-i));
 const weight=s.mode==='crouch'?1:s.mode==='rocket'?ease(1-t):s.mode==='slide'?ease(s.age/.11)*(s.keepLow?1:ease((1-t)/.24)):ease(s.age/.11)*ease((1-t)/.35);
 return {pose,weight,label:label[s.mode]||s.mode};
}
