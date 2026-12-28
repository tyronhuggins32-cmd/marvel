// Original scenic visual effects. Purely visual, independent of physics/gameplay.
// Two bounded instanced draw groups. No post-processing target or per-particle mesh allocations.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const fract=v=>v-Math.floor(v);
const tau=6.283185307179586;
function hash(i,j=0){let v=Math.imul(i+127,374761393)^Math.imul(j+131,668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295;}
export const SCENERY_VFX_TIERS260=Object.freeze({performance:72,balanced:136,cinematic:226,'ultra4k':288,ultra:288,'4k':288});
const THEMES=Object.freeze({
 county:{air:[0.77,0.68,0.45],mist:[0.73,0.72,0.62],fleck:[0.54,0.46,0.24]},
 manhattan:{air:[0.69,0.76,0.82],mist:[0.75,0.82,0.88],fleck:[0.81,0.77,0.68]},
 lunar:{air:[0.75,0.82,0.94],mist:[0.73,0.84,0.98],fleck:[0.75,0.82,0.94]},
 indoors:{air:[0.96,0.8,0.55],mist:[0.82,0.75,0.64],fleck:[0.86,0.78,0.61]}
});
export function sceneryTheme260(zone,indoors=false){if(indoors)return 'indoors';zone=String(zone||'town').toLowerCase();return /lunar|attilan|moon|space|watcher/.test(zone)?'lunar':/baxter|inside|interior/.test(zone)?'indoors':/manhattan|city|new york/.test(zone)?'manhattan':'county';}
export function sceneryBudget260(quality='balanced',mobile=false){let n=SCENERY_VFX_TIERS260[quality]??136;if(mobile)n=Math.round(n*.71);return n;}
export function sceneryAnchors260(obstacles=[],pattern=/roof ventilation/i){
 return obstacles.filter(o=>pattern.test(String(o.role??o.name??o.mesh?.name??''))).map(o=>({x:o.x,y:o.h+.08,z:o.z,w:o.w,d:o.d})).filter(o=>[o.x,o.y,o.z].every(Number.isFinite));
}
const VERT=`
attribute vec3 pCenter;
attribute vec2 pSize;
attribute vec4 pInfo;
attribute vec3 pTint;
varying vec2 vUv;
varying vec4 vInfo;
varying vec3 vTint;
uniform float uGround;
void main(){
 vUv=uv;vInfo=pInfo;vTint=pTint;
 vec2 a=position.xy*pSize;
 float co=cos(pInfo.y),si=sin(pInfo.y);a=mat2(co,-si,si,co)*a;
 if(uGround>0.5){
   gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(pCenter+vec3(a.x,0.,a.y),1.);
 }else{
   vec4 c=viewMatrix*modelMatrix*vec4(pCenter,1.);
   c.xy+=a; gl_Position=projectionMatrix*c;
 }
}`;
const FRAG=`
varying vec2 vUv;
varying vec4 vInfo;
varying vec3 vTint;
uniform float uTime;
uniform float uGround;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return noise(p)*.64+noise(p*2.03+6.2)*.23+noise(p*4.1+17.9)*.13;}
void main(){
 vec2 q=(vUv-.5)*2.;float k=vInfo.x,a=0.;vec3 rgb=vTint;
 if(uGround>.5){
   // Broken linear highlights along the asphalt grain. Subtle, nonreflective.
   float streak=pow(max(0.,1.-abs(q.y)),2.1)*pow(max(0.,1.-abs(q.x)),1.5);
   float grain=fb(vec2(q.x*7.+vInfo.w,q.y*26.));
   a=streak*smoothstep(.23,.78,grain)*(.72+.28*sin(uTime*.65+q.x*4.+vInfo.w));
 }else if(k<.5){
   // Fine floating irregular flecks, not orbs.
   float edge=abs(q.x)+abs(q.y)*.75;
   a=1.-smoothstep(.18,.8,edge+noise(q*5.+vInfo.w)*.24);
   a*=.55+.45*smoothstep(.25,.75,noise(q*4.+vInfo.w));
 }else if(k<1.5){
   // Windborne fibre, paper or straw: tapered slender polygon silhouette.
   float blade=abs(q.y+.16*sin(q.x*4.+vInfo.w));
   a=(1.-smoothstep(.1,.55,blade))*(1.-smoothstep(.57,1.,abs(q.x))) ;
   rgb*=.80+.20*noise(q*3.+vInfo.w);
 }else if(k<2.5){
   // Layered rooftop steam or low drifting dust, erosion and soft envelope.
   float r=dot(q*vec2(1.05,.88),q*vec2(1.05,.88));
   float n=fb(q*3.5+vec2(vInfo.w,uTime*.08));
   float shell=clamp(1.-r,0.,1.);
   a=shell*shell*smoothstep(.19,.68,n+shell*.12);
   rgb=mix(rgb,rgb*.75,n*.45);
 }else if(k<3.5){
   // Night insects: elongated wing strokes, fading warm center, no large glow.
   float wing=exp(-abs(q.y)*8.)*max(0.,1.-abs(q.x));
   float body=exp(-dot(q*vec2(5.,2.4),q*vec2(5.,2.4))*2.);
   a=max(wing*.48,body);a*=.5+.5*sin(uTime*1.7+vInfo.w);
 }else{
   float line=exp(-abs(q.y)*13.)*max(0.,1.-abs(q.x));
   float bar=exp(-abs(q.x)*13.)*max(0.,1.-abs(q.y));
   a=(line+bar*.55)*.58*(.72+.28*sin(uTime*1.3+vInfo.w));
 }
 a*=vInfo.z;
 if(a<.006)discard;
 gl_FragColor=vec4(rgb,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
function batch(T,parent,capacity,ground){
 const geo=new T.InstancedBufferGeometry(),base=new T.PlaneGeometry(1,1);
 geo.setAttribute('position',base.attributes.position.clone());geo.setAttribute('uv',base.attributes.uv.clone());geo.setIndex(base.index.clone());base.dispose();
 const pos=new Float32Array(capacity*3),size=new Float32Array(capacity*2),info=new Float32Array(capacity*4),tint=new Float32Array(capacity*3);
 const attrs=[['pCenter',pos,3],['pSize',size,2],['pInfo',info,4],['pTint',tint,3]];
 for(const [k,a,n] of attrs)geo.setAttribute(k,new T.InstancedBufferAttribute(a,n).setUsage(T.DynamicDrawUsage));
 geo.instanceCount=0;
 const mat=new T.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,uniforms:{uTime:{value:0},uGround:{value:ground?1:0}},toneMapped:true});
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=ground?3:12;mesh.name=ground?'Scenic asphalt glints':'Scenic airborne effects';parent.add(mesh);
 let n=0;
 function push(x,y,z,sx,sy,kind,angle,alpha,c,seed){if(n>=capacity||alpha<=.006||sx<=0||sy<=0)return;let p=n*3,u=n*2,i=n*4;pos[p]=x;pos[p+1]=y;pos[p+2]=z;size[u]=sx;size[u+1]=sy;info[i]=kind;info[i+1]=angle;info[i+2]=alpha;info[i+3]=seed;tint[p]=c[0];tint[p+1]=c[1];tint[p+2]=c[2];n++;}
 return {mesh,begin(){n=0;},push,finish(t){geo.instanceCount=n;mesh.visible=n>0;mat.uniforms.uTime.value=t;for(const [k] of attrs)geo.attributes[k].needsUpdate=true;return n;},dispose(){mesh.removeFromParent();geo.dispose();mat.dispose();}};
}
function valid(v){return v&&Number.isFinite(v.x)&&Number.isFinite(v.z);}
function contains(o,x,z,pad=0){return valid(o)&&Number.isFinite(o.w)&&Number.isFinite(o.d)&&Math.abs(x-o.x)<o.w*.5+pad&&Math.abs(z-o.z)<o.d*.5+pad;}
// Broadphase for cosmetic surface queries. The precise contains predicate
// is unchanged; only candidate lookup is spatially indexed.
export function makeSceneryGrid275(list,cell=8){const bins=new Map();for(const o of list){if(!valid(o)||!Number.isFinite(o.w)||!Number.isFinite(o.d))continue;
 const a=Math.floor((o.x-o.w*.5-.5)/cell),b=Math.floor((o.x+o.w*.5+.5)/cell),c=Math.floor((o.z-o.d*.5-.5)/cell),d=Math.floor((o.z+o.d*.5+.5)/cell);
 for(let x=a;x<=b;x++)for(let z=c;z<=d;z++){const k=x*65536+z;let arr=bins.get(k);if(!arr)bins.set(k,arr=[]);arr.push(o);}}
 return {some(x,z,pad=0,height=null){const list=bins.get(Math.floor(x/cell)*65536+Math.floor(z/cell));if(!list)return false;for(const o of list)if(contains(o,x,z,pad)&&(height===null||height<(o.h||0)))return true;return false;}};
}
function distance(x,y,z,p){return Math.hypot(x-p.x,y-(p.y||0),z-p.z);}
const EMPTY=Object.freeze([]);
const tintWarm=[0.95,0.79,0.38],tintSky=[0.71,0.83,0.94];
export function createSceneryVFX260(T,scene,{mobile=false,seed=260}={}){
 const group=new T.Group();group.name='Scenery VFX 260';scene.add(group);
 const air=batch(T,group,340,false),road=batch(T,group,64,true);
 const nearObstacles=[];let deferred275=0,lastRoads275=null,roadGrid275=null;let time=0,last={theme:null,air:0,ground:0,steam:0,nightInsects:0,layers:0,budget:0},lastZone='';const contactPool=Array.from({length:12},()=>({age:9,x:0,y:0,z:0,vx:0,vz:0,weight:1,road:false}));let contactCursor=0,travel=0;
 function update(dt,{zone='town',position,camera,quality='balanced',night=false,indoors=false,anchors={},wetness=0,active=true,isOpen=null,motion=null,interval=0}={}){
  if(!active||!position||!camera){group.visible=false;return last;}
  group.visible=true;deferred275+=Math.max(0,Number(dt)||0);if(zone===lastZone&&deferred275<interval)return last;const delta=clamp(deferred275,0,.1);deferred275=0;time=(time+delta)%4096;if(zone!==lastZone){for(const c of contactPool)c.age=9;travel=0;}
  const theme=sceneryTheme260(zone,indoors),p=position,themeColors=THEMES[theme],budget=sceneryBudget260(quality,mobile);indoors=theme==='indoors';
  const roadList=anchors.roads||EMPTY,vents=anchors.vents||EMPTY,lamps=anchors.lamps||EMPTY,allObstacles=anchors.obstacles||EMPTY;nearObstacles.length=0;for(const o of allObstacles){if(!valid(o))continue;if(Math.abs(o.x-p.x)<32+(o.w||0)*.5&&Math.abs(o.z-p.z)<32+(o.d||0)*.5)nearObstacles.push(o);}const obstacles=nearObstacles,obstacleGrid275=makeSceneryGrid275(obstacles);if(roadList!==lastRoads275){lastRoads275=roadList;roadGrid275=makeSceneryGrid275(roadList);}
  let windX=theme==='indoors'?.05:theme==='lunar'?.12:.52,windZ=theme==='indoors'?.03:theme==='lunar'?.09:.37;
  windX*=.82+.18*Math.sin(time*.59);windZ*=.86+.14*Math.sin(time*.47);
  let airN=0,steamN=0,insectN=0,groundN=0,hazeN=0,glowN=0;const open=(x,y,z)=>!isOpen||isOpen(x,y,z);
  air.begin();road.begin();
  // Fixed lattice of air cells; phase interpolation never emits with FPS.
  const cell=theme==='indoors'?1.7:theme==='lunar'?5:6,rad=theme==='indoors'?2:theme==='lunar'?3:4;
  const cx=Math.floor(p.x/cell),cz=Math.floor(p.z/cell),py=p.y||0;
  const density=theme==='indoors'?Math.max(1,Math.round(budget/32)):Math.max(1,Math.round(budget/92));
  for(let iz=-rad;iz<=rad;iz++)for(let ix=-rad;ix<=rad;ix++){
   const gx=cx+ix,gz=cz+iz;
   for(let j=0;j<density;j++){
    const i=(gx*113+gz*953+j*73+seed)|0,r=hash(i,5),r2=hash(i,7),r3=hash(i,3),phase=fract(time/(4+r*8)+hash(i,8));
    const off=(phase-.5);
    const x=(gx+.12+.76*r)*cell+off*windX*4,z=(gz+.12+.76*r2)*cell+off*windZ*4;
    let y=theme==='indoors'?py+.35+r3*1.65:theme==='lunar'?Math.max(.18,py-.65+r3*2.4):theme==='manhattan'?Math.max(.35,py-2.4+r3*6):Math.max(.22,py>8?py-3+r3*6:.18+r3*2.6);
    y+=Math.sin(time*.7+r*10)*.17;
    let dist=distance(x,y,z,p),fade=1-clamp((dist-(theme==='indoors'?2.1:13))/(theme==='indoors'?2.4:13));
    if(fade<=.05||!open(x,y,z))continue;
    if(theme==='county'&&py<8&&((y<.66&&roadGrid275.some(x,z,.1))||obstacleGrid275.some(x,z,-.1,y)))continue;
    if(theme==='manhattan'&&obstacleGrid275.some(x,z,-.06,y))continue;
    const envelope=Math.sin(phase*Math.PI),kind=theme==='lunar'?4:r>.66&&theme!=='indoors'?1:0;
    const s=theme==='indoors'?.023+r*.038:theme==='lunar'?.032+r*.055:kind===1?.055+r*.085:.034+r*.067;
    air.push(x,y,z,s*(kind===1?2.6:1),s*(kind===1?.48:1),kind,time*.24+r*tau,fade*envelope*(night?.65:.79),kind===1?themeColors.fleck:themeColors.air,r*37);airN++;
   }
  }
  // Low horizontal dust veils in farm/ruin scenes, not attached to player's camera.
  if(!indoors&&(theme==='county'||theme==='lunar')){
   const n=Math.floor(budget*.12),hcell=theme==='lunar'?5:7;
   const hx=Math.floor(p.x/hcell),hz=Math.floor(p.z/hcell);
   for(let j=0;j<n;j++){
    const g=j%7-3,k=Math.floor(j/7)-Math.floor(n/14),id=(hx+g)*139+(hz+k)*811,r=hash(id,22),r2=hash(id,13),phase=fract(time/(10+r*7)+hash(id,8));
    let x=(hx+g+r)*hcell+(phase-.5)*3.6,z=(hz+k+r2)*hcell+(phase-.5)*1.9,y=(theme==='lunar'?.26:.45)+.54*r;
    if(py>6||roadList.some(o=>contains(o,x,z,1.2))||obstacles.some(o=>contains(o,x,z,.5))||!open(x,y,z))continue;
    const d=distance(x,y,z,p),f=(1-clamp((d-9)/16))*Math.sin(phase*Math.PI);
    if(f<=.03)continue;
    air.push(x,y,z,2.8+r*2.5,.52+r*.65,2,r*.2-.1,f*(theme==='lunar'?.19:.25),themeColors.mist,r*49);hazeN++;
   }
  }
  // Real vent tops only. The plume rises in anchored layers, expands and fades,
  // and is excluded if too far away. No arbitrary steam in empty air.
  if(theme==='manhattan'&&!indoors){
   const stride=mobile?4:7;
   let count=0;
   for(let i=0;i<vents.length&&count<(mobile?5:8);i++){
    const v=vents[i];if(!valid(v)||!Number.isFinite(v.y)||distance(v.x,v.y,v.z,p)>42)continue;count++;
    for(let j=0;j<stride;j++){
     const r=hash(i*23+j,19),a=fract(time*.31+j/stride),age=Math.sin(a*Math.PI),rise=a*3.4;
     air.push(v.x+rise*.37+Math.sin(time*.7+j)*a*.18,v.y+.12+rise,v.z+rise*.13,(.27+a*1.16),(.4+a*.9),2,.25*Math.sin(time+j),age*.56,themeColors.mist,r*53);steamN++;
    }
   }
  }
  // Near actual streetlights when night is active; tiny insect wings pulse.
  if(night&&theme==='county'&&!indoors){
   let count=0;for(let i=0;i<lamps.length&&count<(mobile?4:7);i++){
    const v=lamps[i];if(!valid(v)||distance(v.x,v.y||2,v.z,p)>18)continue;count++;
    for(let j=0;j<3;j++){const a=time*(.71+j*.12)+hash(i,j)*tau,r=.28+j*.21;
     const x=v.x+Math.sin(a)*r,z=v.z+Math.cos(a*.82)*r,y=(v.y??2.7)-.22+Math.sin(a*1.21)*.21;
     air.push(x,y,z,.095,.052,3,a*.7,.66,tintWarm,hash(j,i)*tau);insectN++;
    }
   }
  }
  // Observatory glow: thin luminous dust columns at real fixtures only.
  if(theme==='lunar'&&!indoors){
   let count=0;for(let i=0;i<lamps.length&&count<(mobile?5:8);i++){
    const v=lamps[i];if(!valid(v)||distance(v.x,v.y||1,v.z,p)>24)continue;count++;
    for(let j=0;j<2;j++){const a=fract(time*.13+j*.5+hash(i,11));const x=v.x+Math.sin(a*tau)*.12,z=v.z+Math.cos(a*tau)*.12,y=(v.y??1.5)+.15+a*1.2;
     air.push(x,y,z,.13+a*.20,.06+a*.24,4,1.57,Math.sin(a*Math.PI)*.17,tintSky,hash(i,j)*tau);glowN++;}
   }
  }
  // Glints only on known road surfaces, aligned with their axis. Disabling
  // wetness removes them; dry streets receive only restrained thin highlights.
  if(!indoors&&theme!=='lunar'&&py<12){
   const limit=mobile?22:42;let used=0;
   for(let i=0;i<roadList.length&&used<limit;i++){
    const v=roadList[i];if(!valid(v)||!v.w||!v.d)continue;
    const wide=v.w>v.d,long=wide?v.w:v.d,short=wide?v.d:v.w,axis=wide?p.x:p.z,center=wide?v.x:v.z;
    const from=Math.max(-long*.5,axis-center-21),to=Math.min(long*.5,axis-center+21);
    if(from>to||Math.abs((wide?p.z:p.x)-(wide?v.z:v.x))>short*.5+21)continue;
    const first=Math.ceil(from/2.7),lastIndex=Math.floor(to/2.7);
    for(let k=first;k<=lastIndex&&used<limit;k++){
     const r=hash(i*997+k,37),r2=hash(i*997+k,41),a=k*2.7+.9*r2,b=(r-.5)*short*.62;
     const x=wide?v.x+a:v.x+b,z=wide?v.z+b:v.z+a;
     if(!contains(v,x,z,-.10)||obstacleGrid275.some(x,z,.15))continue;
     const d=distance(x,0,z,p),fade=1-clamp((d-8)/17);
     if(fade<.03)continue;
     road.push(x,Number.isFinite(v.y)?v.y+.023:(theme==='county'?.080:.052),z,1.1+r2*2.0,.20+r*.49,0,wide?0:Math.PI/2,fade*mix(.10,.35,clamp(wetness)),tintSky,r*23);used++;groundN++;
    }
   }
  }
  // Additional world-space movement wisps, driven only by grounded visual travel.
  // They leave no damage, collision surface or permanent residue.
  let contactN=0;
  if(!indoors&&motion?.grounded&&Number.isFinite(motion.speed)&&motion.speed>1.35&&motion.speed<22){
   travel+=motion.speed*delta;const stride=motion.speed>4?.95:1.35;
   if(travel>=stride){travel%=stride;const c=contactPool[contactCursor++%contactPool.length],len=Math.hypot(motion.vx||0,motion.vz||0)||1;
    c.age=0;c.x=p.x-(motion.vx||0)/len*.18;c.y=py+.09;c.z=p.z-(motion.vz||0)/len*.18;c.vx=-(motion.vx||0)/len*.25;c.vz=-(motion.vz||0)/len*.25;c.weight=clamp(motion.weight||1,.55,1.4);c.road=roadGrid275.some(c.x,c.z,.04);}
  }else travel=0;
  for(const c of contactPool){c.age+=delta;if(indoors||c.age>=.78)continue;const f=c.age/.78,alpha=Math.sin(Math.PI*f)*(1-f)*(c.road?.20:.46)*c.weight;if(alpha<.015)continue;
   air.push(c.x+c.vx*c.age,c.y+f*.12,c.z+c.vz*c.age,(.28+f*.62)*c.weight,(.10+f*.22)*c.weight,2,0,alpha,c.road?tintSky:themeColors.mist,c.x*19+c.z*3);contactN++;
  }
  const activeAir=air.finish(time),activeRoad=road.finish(time);
  last={theme,air:activeAir,ground:activeRoad,steam:steamN,nightInsects:insectN,haze:hazeN,observatoryGlow:glowN,contact:contactN,layers:Number(airN>0)+Number(steamN>0)+Number(insectN>0)+Number(hazeN>0)+Number(glowN>0)+Number(activeRoad>0)+Number(contactN>0),budget,drawCalls:Number(activeAir>0)+Number(activeRoad>0),quads:activeAir+activeRoad};
  lastZone=zone;
  return last;
 }
 return {group,update,metrics:()=>({...last}),dispose(){air.dispose();road.dispose();group.removeFromParent();}};
}
