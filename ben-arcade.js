import {BEN_PUNCH_REELS270,sampleBenPunch270,sampleBenPunchSecondary270} from './ben-punch270.js?v=270';
import {sampleVisualCurve212} from './ben-presentation212.js?v=212';
// Render-only comic-book performance and separate virtual scenery input.
// No hit detection, damage, target selection or real structural simulation.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export function createBulldozeInput(){return {held:false};}
export function stepBulldozeInput(state,{ben=false,r1=false,l3=false,key=false,touch=false}={}){
 const chord=!!(r1&&l3),held=!!(chord||key);
 const request=ben&&((held&&!state.held)||!!touch);
 state.held=held;
 return {request,consumeR1:ben&&chord};
}
export function benSprintSpeed(momentum){return 7.8+6.25*clamp(momentum);}
export const BEN_COMIC_REELS=Object.freeze([
 {name:'Rocky Beat I',anticipation:.31,open:1.45,curve:.22,tilt:.11,drop:.09,shape:1.15},
 {name:'Rocky Beat II',anticipation:.36,open:1.53,curve:.34,tilt:.13,drop:.10,shape:1.18},
 {name:'Boulder Flourish',anticipation:.42,open:1.68,curve:.48,tilt:.15,drop:.12,shape:1.30},
 {name:'Left Granite Sweep',shape:1.24},
 {name:'Right Granite Sweep',shape:1.24},...BEN_PUNCH_REELS270
].map(Object.freeze));
export const getBenReel=i=>BEN_COMIC_REELS[((i%BEN_COMIC_REELS.length)+BEN_COMIC_REELS.length)%BEN_COMIC_REELS.length];
// The whimsical extremes are silhouette keyframes for a superhuman rock
// character, not a physical fighting technique. The game retains all prior
// attack resolution; these visual ranges do not control contact.
// Hand-authored cartoon pose panels. Each starts and ends with the same
// relaxed stance, but the middle silhouettes and follow-through are different.
const rest=[-.60,.15,0,-1.12,0,.04,.02];
const panel=(...v)=>v;
const reelKeys=[
 [panel(-.18,.26,.18,-.93,.25,.05,.065),panel(-1.58,.11,-.24,-.16,-.40,.09,.045),panel(-.98,.19,-.13,-.47,-.23,.065,.045)],
 [panel(-.31,.35,.23,-1.13,.28,.035,.075),panel(-1.46,.10,-.30,-.21,-.44,.15,.065),panel(-1.05,.23,-.18,-.49,-.25,.09,.05)],
 [panel(-.09,.50,.35,-1.22,.40,.10,.13),panel(-1.72,.30,-.43,-.23,-.51,.18,.085),panel(-1.21,.42,-.26,-.49,-.29,.12,.07)]
];
export function sampleBenComicPose(i,t){
 const authored=sampleBenPunch270(i,t);if(authored)return authored;
 const n=((i%reelKeys.length)+reelKeys.length)%reelKeys.length,[a,b,c]=reelKeys[n];
 // Exaggerated comic silhouette passes for the two fictional bumper gestures.
 // Render keys only; existing virtual contact and displacement are untouched.
 const sweep=i===3||i===4;
 const keys=sweep?[[0,rest],[.19,panel(-.82,.78,.63,-.68,.21,.04,.035)],
 [.39,panel(-1.36,.46,.14,-.42,-.08,.06,.03)],
 [.60,panel(i===3?-1.38:-1.27,-.28,i===3?-.95:-.83,-.38,-.38,.08,.02)],
 [.78,panel(-.93,-.12,-.56,-.77,-.23,.05,.02)],[1,rest]]:
 [[0,rest],[.20,a],[.42,b],[.66,c],[1,rest]];
 return sampleVisualCurve212(keys,clamp(t));
}
export function sampleBenSecondary(i,t){
 const authored=sampleBenPunchSecondary270(i,t);if(authored)return authored;
 const n=((i%3)+3)%3,phase=Math.sin(Math.PI*clamp(t)),swing=Math.sin(Math.PI*smooth(clamp((t-.11)/.78)));
 const idle=[-.25,.09,-.42,0,0,0],shapes=[
  [-.57,.19,-.82,.07,-.04,.035],
  [-.52,.15,-.74,.08,-.03,-.025],
  [-.86,.35,-1.05,.12,-.065,.06]
 ][n];
 return idle.map((v,k)=>v+(shapes[k]-v)*(k<3?phase:swing));
}
// Render-only layer: blend from the locomotion pose, hold the comic panel,
// then settle back into the current gait without snapping to an idle pose.
export function createBenAnimationDirector(){return {weight:0,index:0,progress:1,phase:'locomotion',pulse:0,side:0};}
export function stepBenAnimationDirector(s,dt,{eligible=true,active=false,index=0,progress=0,side=0}={}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.05);
 if(!eligible){s.weight=0;s.progress=1;s.pulse=0;s.phase='locomotion';return {weight:0,pose:null,secondary:null,phase:s.phase,pulse:0,side:s.side};}
 active=!!active;
 if(active){s.progress=clamp(progress);s.index=index;s.side=side;}
 else s.progress=1;
 const desired=active?smooth(s.progress/.09)*(1-.35*smooth((s.progress-.76)/.24)):0;
 s.weight+=(desired-s.weight)*(1-Math.exp(-dt*(active?39:19)));
 if(s.weight<.004&&!active)s.weight=0;
 const panel=active?Math.sin(Math.PI*clamp((s.progress-.27)/.48)):0;
 s.pulse+=(panel-s.pulse)*(1-Math.exp(-dt*24));
 const phase=!s.weight?'locomotion':!active?'recovery':s.progress<.26?'anticipation':s.progress<.67?'comic-panel':'follow-through';
 s.phase=phase;
 return {weight:s.weight,pose:s.weight?sampleBenComicPose(s.index,s.progress):null,secondary:s.weight?sampleBenSecondary(s.index,s.progress):null,phase,pulse:s.pulse,side:s.side,progress:s.progress};
}
export function createBenComicArt(T,root,{mobile=false}={}){
 const g=new T.Group();g.name='Ben comic gesture accents';g.userData.flameVisual=true;root.add(g);g.visible=false;
 const count=mobile?5:8,segments=5;
 const geom=new T.BufferGeometry(),pos=new Float32Array(count*segments*2*3);const attr=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);geom.setAttribute('position',attr);
 const mat=new T.LineBasicMaterial({color:0xffd7a2,transparent:true,opacity:0,depthWrite:false});
 const lines=new T.LineSegments(geom,mat);lines.frustumCulled=false;g.add(lines);
 const swashGeo=new T.BufferGeometry(),swashPos=new Float32Array(34*3),swashIndex=[];
 for(let i=0;i<16;i++)swashIndex.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
 swashGeo.setAttribute('position',new T.BufferAttribute(swashPos,3).setUsage(T.DynamicDrawUsage));swashGeo.setIndex(swashIndex);
 const swashMat=new T.MeshBasicMaterial({color:0xffba71,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false});
 const swash=new T.Mesh(swashGeo,swashMat);swash.name='Granite sweep panel ink';swash.frustumCulled=false;swash.visible=false;g.add(swash);

 function update({active=false,t=0,side=0,index=0,reduced=false}={}){
  const pulse=active&&!reduced?Math.sin(Math.PI*clamp((t-.30)/.38)):0;
  g.visible=pulse>.02;mat.opacity=.77*pulse;
  // The hand action remains the old abstract fictional motion. A lightweight
  // inked panel swash distinguishes the broad sweep from the regular poses.
  swash.visible=g.visible&&(index===3||index===4);
  if(swash.visible){
   const sign=side===0?-1:1,phase=clamp((t-.30)/.38);
   for(let k=0;k<=16;k++){const u=k/16,a=-1.1+u*2.2,r=.49+.09*Math.sin(Math.PI*u)+.12*phase,w=.065*Math.sin(Math.PI*u);
    for(let l=0;l<2;l++){const rr=r+(l?w:-w),o=(2*k+l)*3;swashPos[o]=sign*(.22+rr*Math.sin(a));swashPos[o+1]=1.39+.20*Math.sin(a*.75);swashPos[o+2]=.44+rr*Math.cos(a);}}
   swashGeo.attributes.position.needsUpdate=true;swashMat.opacity=.58*pulse;
  }
  if(!g.visible)return;
  const s=side===0?-1:1,r=getBenReel(index),motion=clamp((t-.30)/.38);
  for(let j=0;j<count;j++){
   const a=(-.82+j/(count-1)*1.64)+index*.045;
   const x=s*(.49+.09*Math.sin(a)),y=1.19+.27*Math.sin(a*1.7),z=.38+.22*Math.cos(a);
   const p0=.06+motion*.20,len=.16*r.shape*pulse;
   for(let k=0;k<segments;k++){for(let endpoint=0;endpoint<2;endpoint++){
    const u=(k+endpoint)/segments,rad=p0+len*u,curve=a+.26*Math.sin(u*Math.PI);
    attr.setXYZ((j*segments+k)*2+endpoint,x+s*Math.sin(curve)*rad,y+Math.sin(curve*1.1)*rad,z+Math.cos(curve)*rad);
   }}
  }
  attr.needsUpdate=true;
 }
 return {update,visible:()=>g.visible,dispose(){g.removeFromParent();geom.dispose();mat.dispose();swashGeo.dispose();swashMat.dispose();}};
}
// Non-destructive stylized stencil. It only paints a tiny mark on the
// visible face of an already-contacted virtual object, never alters a collider.
export function createBenCrackArt(T,scene){
 const records=new Map(),mat0=new T.LineBasicMaterial({color:0x2b211f,transparent:true,opacity:.84,depthWrite:false});
 function stamp(o,p){
  if(!o||!o.mesh||records.has(o)||!(o.w>0&&o.d>0&&o.h>0))return false;
  const dx=p.x-o.x,dz=p.z-o.z,alongX=Math.abs(dx)/(o.w*.5)>Math.abs(dz)/(o.d*.5);
  const cx=alongX?o.x+Math.sign(dx||1)*(o.w*.5+.018):clamp(p.x,o.x-o.w*.5+.02,o.x+o.w*.5-.02);
  const cz=alongX?clamp(p.z,o.z-o.d*.5+.02,o.z+o.d*.5-.02):o.z+Math.sign(dz||1)*(o.d*.5+.018);
  const y=clamp((p.y||0)+.85,.07,Math.max(.08,o.h-.06)),scale=Math.min(.42,o.h*.28,alongX?o.d*.32:o.w*.32);
  const points=[],put=(u,v)=>new T.Vector3(cx+(alongX?0:u*scale),clamp(y+v*scale,.035,o.h-.025),cz+(alongX?u*scale:0));
  const art=[[[0,0],[-.24,.27],[-.13,.61],[-.55,.87]],[[0,0],[.38,.04],[.51,.39],[.82,.48]],[[0,0],[.19,-.26],[.04,-.61],[.34,-.88]],[[0,0],[-.38,-.17],[-.65,-.08]],[[.38,.04],[.65,-.19]],[[-.13,.61],[.18,.82]]];
  for(const branch of art)for(let i=1;i<branch.length;i++)points.push(put(...branch[i-1]),put(...branch[i]));
  const marker=new T.LineSegments(new T.BufferGeometry().setFromPoints(points),mat0.clone());marker.name='Comic surface scuff (visual only)';scene.add(marker);records.set(o,marker);return true;
 }
 function update(active){for(const [o,m] of records)if(!o.mesh?.parent||!active.includes(o)){m.removeFromParent();m.geometry.dispose();m.material.dispose();records.delete(o);}}
 return {stamp,update,count:()=>records.size,has:o=>records.has(o)};
}
