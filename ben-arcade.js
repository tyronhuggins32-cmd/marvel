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
 {name:'Boulder Beat',anticipation:.35,open:1.38,curve:.18,tilt:.10,drop:.10,shape:1.0},
 {name:'Granite Pop',anticipation:.38,open:1.12,curve:.30,tilt:.07,drop:.07,shape:1.15},
 {name:'Kirby Panel',anticipation:.46,open:1.50,curve:.42,tilt:.15,drop:.12,shape:1.24},
 {name:'Meteor Pose',anticipation:.27,open:1.72,curve:.36,tilt:-.10,drop:.09,shape:1.12},
 {name:'Orange Thunder',anticipation:.41,open:1.26,curve:.50,tilt:.18,drop:.10,shape:1.28},
 {name:'Rocky Flourish',anticipation:.32,open:1.44,curve:.56,tilt:-.06,drop:.08,shape:1.06},
 {name:'Comic Close-Up',anticipation:.24,open:1.16,curve:.22,tilt:.15,drop:.07,shape:1.04},
 {name:'Big Ben',anticipation:.44,open:1.60,curve:.38,tilt:.13,drop:.11,shape:1.30}
].map(Object.freeze));
export const getBenReel=i=>BEN_COMIC_REELS[((i% BEN_COMIC_REELS.length)+BEN_COMIC_REELS.length)%BEN_COMIC_REELS.length];
// The whimsical extremes are silhouette keyframes for a superhuman rock
// character, not a physical fighting technique. The game retains all prior
// attack resolution; these visual ranges do not control contact.
// Hand-authored cartoon pose panels. Each starts and ends with the same
// relaxed stance, but the middle silhouettes and follow-through are different.
const rest=[-.60,.15,0,-1.12,0,.04,.02];
const panel=(...v)=>v;
const reelKeys=[
 [panel(-.14,.29,.16,-1.34,.27,.09,.105),panel(-1.48,.14,-.22,-.31,-.39,.12,.065),panel(-1.18,.24,-.16,-.59,-.26,.10,.065)],
 [panel(-.42,.17,.08,-1.16,.14,.04,.05),panel(-1.22,.10,-.07,-.44,-.22,.05,.035),panel(-.87,.16,-.04,-.56,-.12,.03,.03)],
 [panel(-.21,.54,.28,-1.25,.38,.09,.13),panel(-1.43,.37,-.35,-.52,-.45,.14,.08),panel(-.97,.43,-.18,-.62,-.27,.11,.08)],
 [panel(-1.00,.36,.17,-1.38,.18,-.07,.09),panel(-1.80,.20,-.21,-.37,-.26,-.07,.047),panel(-1.37,.29,-.18,-.57,-.17,.035,.05)],
 [panel(-.32,.42,.25,-1.28,.35,.17,.14),panel(-1.26,.16,-.21,-.35,-.40,.20,.10),panel(-.90,.30,-.20,-.65,-.28,.12,.06)],
 [panel(-.18,.60,.31,-1.13,.32,.01,.075),panel(-1.34,.48,-.37,-.64,-.42,-.025,.045),panel(-1.04,.53,-.21,-.82,-.26,.025,.06)],
 [panel(-.42,.19,.06,-1.20,.14,.07,.08),panel(-1.04,.15,-.11,-.52,-.18,.14,.05),panel(-.78,.22,-.07,-.72,-.10,.09,.04)],
 [panel(-.11,.43,.27,-1.37,.32,.12,.14),panel(-1.62,.25,-.22,-.21,-.42,.16,.09),panel(-1.32,.37,-.17,-.39,-.28,.13,.07)]
];
export function sampleBenComicPose(i,t){
 const n=((i%reelKeys.length)+reelKeys.length)%reelKeys.length,[a,b,c]=reelKeys[n],keys=[[0,rest],[.28,a],[.50,b],[.69,c],[1,rest]];
 t=clamp(t);if(t===0||t===1)return rest.slice();let j=1;while(j<keys.length-1&&t>keys[j][0])j++;
 const [time0,v0]=keys[j-1],[time1,v1]=keys[j],u=smooth((t-time0)/(time1-time0));
 return v0.map((v,k)=>v+(v1[k]-v)*u);
}
export function sampleBenSecondary(i,t){
 const n=((i%8)+8)%8,phase=Math.sin(Math.PI*clamp(t)),swing=Math.sin(Math.PI*smooth(clamp((t-.16)/.69)));
 const idle=[-.57,.14,-.95,0,0,0];
 const shapes=[
  [-.84,.17,-1.21,.08,-.04,.025],
  [-.64,.11,-.78,.045,.02,.014],
  [-.55,.43,-.97,.10,-.06,.065],
  [-1.10,.30,-1.05,.04,-.13,-.035],
  [-.48,.31,-1.24,.07,.065,.045],
  [-.75,.47,-1.11,.14,-.05,-.06],
  [-.61,.13,-1.09,.055,.06,.02],
  [-.92,.31,-1.32,.02,-.08,.035]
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
 const desired=active?smooth(s.progress/.15)*(1-.42*smooth((s.progress-.72)/.28)):0;
 s.weight+=(desired-s.weight)*(1-Math.exp(-dt*(active?25:16)));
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
 function update({active=false,t=0,side=0,index=0,reduced=false}={}){
  const pulse=active&&!reduced?Math.sin(Math.PI*clamp((t-.30)/.38)):0;
  g.visible=pulse>.02;mat.opacity=.77*pulse;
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
 return {update,visible:()=>g.visible,dispose(){g.removeFromParent();geom.dispose();mat.dispose();}};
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
