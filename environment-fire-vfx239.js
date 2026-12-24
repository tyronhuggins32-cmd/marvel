// Original, stylized superhero-game fire ART. This renderer consumes an
// already-active visual flag and the object's bounding box. Profiles only
// select graphic silhouettes, colors and particle density; they never own
// ignition, damage, propagation, timing of game events or gameplay balance.
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,Number.isFinite(n)?n:0));
const wrap=n=>((n%1)+1)%1;
const hash=n=>((Math.sin(n*127.1+19.19)*43758.5453)%1+1)%1;
const TAU=Math.PI*2;
// A visual director's presets: vertical, wide, compact and fictional tech.
// Values are dimensions of authored sprites, palette and screen coverage.
export const FIRE_ART239=Object.freeze({
 prop:Object.freeze({name:'Compact ember',layout:'compact',width:.67,height:1.10,travel:.78,smoke:.72,tint:[0x951e18,0xff611e,0xffd45d,0xfff9ce],smokeTint:0x68565b}),
 vehicle:Object.freeze({name:'Cinematic gold',layout:'wide',width:.99,height:.96,travel:.65,smoke:1.02,tint:[0xa22520,0xff5717,0xffbf35,0xfff4b3],smokeTint:0x65565a}),
 tree:Object.freeze({name:'Tall scarlet plumes',layout:'vertical',width:.82,height:1.25,travel:.88,smoke:.85,tint:[0x932b25,0xfb6b19,0xffce53,0xfff3b1],smokeTint:0x7a665b}),
 timber:Object.freeze({name:'Broad vermilion folds',layout:'surface',width:.88,height:1.16,travel:.66,smoke:.86,tint:[0x9e251b,0xf65a16,0xffc946,0xfff4b5],smokeTint:0x766158}),
 roof:Object.freeze({name:'Panoramic crimson',layout:'panoramic',width:.93,height:.98,travel:.72,smoke:1.04,tint:[0x8c2523,0xf85a25,0xffba42,0xffeed0],smokeTint:0x6c5d65}),
 relay:Object.freeze({name:'Comic energy flare',layout:'compact',width:.78,height:1.08,travel:.88,smoke:.46,tint:[0x7e3e91,0xff7c43,0xffd965,0xffffe0],smokeTint:0x74617e}),
});
export const fireArtProfile239=kind=>FIRE_ART239[kind]||FIRE_ART239.prop;
const vertex=`
 attribute vec4 effectData;
 varying vec2 vUV;
 varying vec4 vArt;
 void main(){
  vUV=uv;vArt=effectData;
  vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  vec2 scale=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
  vec2 q=position.xy*scale;
  float cs=cos(effectData.z),sn=sin(effectData.z);
  q=mat2(cs,-sn,sn,cs)*q;
  gl_Position=projectionMatrix*(center+vec4(q,0.,0.));
 }`;
const noise=`
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){return .56*n2(p)+.28*n2(p*2.07+12.)+.16*n2(p*4.16+27.);}
 `;
const flameFragment=`
 varying vec2 vUV;varying vec4 vArt;
 uniform float clock;uniform vec3 outerColor,midColor,goldColor,hotColor;
 ${noise}
 void main(){
  vec2 p=(vUV-.5)*2.;float y=vUV.y,seed=vArt.x,age=vArt.y;
  float time=clock*2.8+seed*11.78;
  float flow=fbm(vec2(p.x*3.2+seed*9.,y*5.4-time*.75));
  float drift=sin(time*.72+seed*3.)*.16;
  p.x+=.10*sin(y*6.2+time)+(.27+.07*y)*(flow-.5);
  // Billowing, interlinked lobes and a thinner irregular licking tip.
  // This is an animated procedural flipbook look, not a uniform triangle.
  float d0=.62-length((p-vec2(-.08,-.25))*vec2(1.17,.91));
  float d1=.45-length((p-vec2(.24+drift,.03))*vec2(1.31,.86));
  float d2=.41-length((p-vec2(-.21+drift*.50,.24))*vec2(1.35,.81));
  float d3=.29-length((p-vec2(drift,.43))*vec2(1.35,.74));
  float d4=.19-length((p-vec2(drift+.11*sin(time*1.45),.67))*vec2(1.48,.65));
  float d=max(max(d0,d1),max(d2,max(d3,d4)));
  d+=(flow-.50)*.22;
  float mask=smoothstep(-.125,.035,d)*smoothstep(.012,.093,y)*(1.-smoothstep(.86,.994,y));
  float fold=fbm(vec2(p.x*4.2+seed*8.,y*6.1-time*.96));
  float bands=smoothstep(.006,.23,d)*(.74+.26*fold);
  vec3 rgb=mix(mix(outerColor,midColor,.64),midColor,bands);
  float inner=smoothstep(.085,.34,d)*(1.-smoothstep(.59,.99,y));
  rgb=mix(rgb,goldColor,inner);
  float core=smoothstep(.13,.38,d)*(1.-smoothstep(.12,.50,abs(p.x+sin(y*6.+time)*.08)))*(1.-smoothstep(.53,.92,y))*smoothstep(.015,.13,y)*(.74+.26*fold);
  rgb=mix(rgb,hotColor,core);
  float edgeGlow=smoothstep(-.25,-.105,d)*(1.-smoothstep(-.10,.018,d))*.105;
  float alpha=(mask*.86+edgeGlow)*vArt.w;
  if(alpha<.006)discard;
  gl_FragColor=vec4(rgb*(.91+.15*fold),alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
const smokeFragment=`
 varying vec2 vUV;varying vec4 vArt;
 uniform float clock;uniform vec3 smokeColor;
 ${noise}
 float puff(vec2 p,vec2 c,float r){return r-length(p-c);}
 void main(){
  vec2 p=(vUV-.5)*2.;float seed=vArt.x,age=vArt.y,t=clock*.46+seed*14.;
  float s=sin(seed*23.);
  float d=max(max(puff(p,vec2(-.24,.07),.61),puff(p,vec2(.20,.26),.58)),max(puff(p,vec2(.31,-.12),.52),puff(p,vec2(-.08,-.25),.54)));
  d=max(d,puff(p,vec2(s*.38,.36),.40));
  float cloud=fbm(p*3.0+vec2(seed*9.,t*.23));
  float d2=d+(cloud-.5)*.17;
  float mask=smoothstep(-.15,.13,d2);
  float lobe=smoothstep(-.06,.44,d2+.09*(p.y+.2));
  vec3 dark=smokeColor*.42;
  vec3 lite=mix(smokeColor,vec3(.42,.38,.40),age*.29);
  vec3 rgb=mix(dark,lite,clamp(lobe*.76+cloud*.25,0.,1.));
  float alpha=mask*vArt.w*(.85-.12*cloud);
  if(alpha<.007)discard;
  gl_FragColor=vec4(rgb,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
const emberFragment=`
 varying vec2 vUV;varying vec4 vArt;uniform vec3 hotColor,goldColor;
 void main(){
  vec2 p=(vUV-.5)*2.;
  float d=length(p*vec2(1.9,.63));
  float core=1.-smoothstep(.05,.45,d);
  float halo=(1.-smoothstep(.23,.98,d))*.26;
  float alpha=(core*.91+halo)*vArt.w;
  if(alpha<.007)discard;
  gl_FragColor=vec4(mix(goldColor,hotColor,core),alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
const haloFragment=`
 varying vec2 vUV;varying vec4 vArt;uniform vec3 goldColor,midColor;
 void main(){vec2 p=(vUV-.5)*2.;float d=length(p*vec2(.92,1.12));float a=pow(max(0.,1.-d),2.5)*vArt.w*.16;
 if(a<.002)discard;gl_FragColor=vec4(mix(midColor,goldColor,1.-d),a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
function surfaceMaterial(T,scorch=false){
 return new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,
  blending:scorch?T.NormalBlending:T.AdditiveBlending,
  uniforms:{strength:{value:0},clock:{value:0},tint:{value:new T.Color(scorch?0x382622:0xff892b)}},
  vertexShader:`varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vUV;uniform float strength,clock;uniform vec3 tint;
  ${noise}
  void main(){vec2 p=(vUV-.5)*2.;float r=length(p);float edge=fbm(p*4.5+vec2(2.,1.));float fall=clamp(1.-(r+(.5-edge)*.24),0.,1.);float alpha=pow(fall,${scorch?'1.65':'2.2'})*strength*${scorch?'.57':'.68'};if(alpha<.004)discard;gl_FragColor=vec4(tint,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
}
// Relative locations for art composition, rather than fuel or ignition data.
// Large silhouettes use multiple small picture elements around the bounds.
export function artAnchor239(layout,i,bounds){
 const {x,y,z}=bounds,k=hash(i*31.127+7),j=hash(i*5.73+11.2),ang=i*2.399963;
 if(layout==='panoramic')return {x:(k-.5)*x*.82,y:y*.79,z:(j-.5)*z*.82};
 if(layout==='wide')return {x:(k-.5)*x*.82,y:y*(.13+.16*j),z:(j-.5)*z*.72};
 if(layout==='vertical')return {x:Math.cos(ang)*x*.34,y:y*(.12+.62*j),z:Math.sin(ang)*z*.34};
 if(layout==='surface')return {x:(k-.5)*x*.77,y:y*(.16+.35*j),z:(j-.5)*z*.74};
 return {x:Math.cos(ang)*x*.34,y:y*(.10+.30*j),z:Math.sin(ang)*z*.34};
}
export function createEnvironmentalFireVFX239(T,scene,{mobile=false}={}){
 const maxFires=mobile?16:28,counts={flames:mobile?18:28,smoke:mobile?8:14,embers:mobile?14:24,halo:mobile?6:10};
 const effects=new Set(),pool=[];let clock=0,allocations=0;
 const light=new T.PointLight(0xff963e,0,7,2);light.name='Environment fire art highlight';scene.add(light);
 const dummy=new T.Object3D(),box=new T.Box3(),size=new T.Vector3(),center=new T.Vector3(),sampleRay=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
 const makeLayer=(name,count,fragment,blending=T.NormalBlending,renderOrder=0)=>{
  const geo=new T.PlaneGeometry(1,1),attr=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('effectData',attr);
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,blending,
   uniforms:{clock:{value:0},outerColor:{value:new T.Color()},midColor:{value:new T.Color()},goldColor:{value:new T.Color()},hotColor:{value:new T.Color()},smokeColor:{value:new T.Color()}},
   vertexShader:vertex,fragmentShader:fragment});
  const m=new T.InstancedMesh(geo,mat,count);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.renderOrder=renderOrder;m.name=name;
  return m;
 };
 function allocate(){
  const root=new T.Group();root.name='Layered environmental fire VFX';root.visible=true;
  const flames=makeLayer('Animated turbulent flame cards',counts.flames,flameFragment,T.NormalBlending,17);
  const smoke=makeLayer('Billowing layered smoke cards',counts.smoke,smokeFragment,T.NormalBlending,16);
  const embers=makeLayer('Glowing animated spark motes',counts.embers,emberFragment,T.AdditiveBlending,19);
  const halo=makeLayer('Warm cinematic glow cards',counts.halo,haloFragment,T.AdditiveBlending,18);
  const glow=new T.Mesh(new T.PlaneGeometry(2,2),surfaceMaterial(T));glow.name='Fire contact radiance';glow.rotation.x=-Math.PI/2;glow.renderOrder=15;
  const scorch=new T.Mesh(new T.PlaneGeometry(2,2),surfaceMaterial(T,true));scorch.name='Soft visual contact decal';scorch.rotation.x=-Math.PI/2;scorch.renderOrder=14;
  root.add(flames,smoke,embers,halo,glow,scorch);allocations++;
  return {root,flames,smoke,embers,halo,glow,scorch,phase:0,age:0,profile:null};
 }
 function make(target){
  if(target?.fireArt)return target.fx;
  if(!target||effects.size>=maxFires)return null;
  const art=pool.pop()||allocate(),profile=fireArtProfile239(target.kind);
  art.root.visible=true;art.root.name='Environmental VFX: '+profile.name;art.profile=profile;
  art.phase=hash(++make.serial)*TAU;art.age=0;art.sockets=null;art.socketWorld=[];art.sideSocket=[];art.surfaceY=0;
  const [outer,mid,gold,hot]=profile.tint;
  for(const m of [art.flames,art.smoke,art.embers,art.halo]){
   const u=m.material.uniforms;u.outerColor.value.setHex(outer);u.midColor.value.setHex(mid);u.goldColor.value.setHex(gold);u.hotColor.value.setHex(hot);u.smokeColor.value.setHex(profile.smokeTint);m.visible=true;
  }
  art.glow.material.uniforms.strength.value=0;art.scorch.material.uniforms.strength.value=0;
  art.glow.material.uniforms.tint.value.setHex(gold);scene.add(art.root);target.fx=art.root;target.fireArt=art;effects.add(target);return art.root;
 }
 make.serial=0;
 function remove(target){
  if(!target?.fireArt){if(target)target.fx=null;return;}
  const a=target.fireArt;a.root.removeFromParent();a.root.visible=false;a.glow.material.uniforms.strength.value=0;a.scorch.material.uniforms.strength.value=0;
  target.fx=null;target.fireArt=null;effects.delete(target);pool.push(a);
 }
 function instance(m,i,x,y,z,w,h,seed,age,angle,opacity){
  dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(Math.max(.001,w),Math.max(.001,h),1);dummy.updateMatrix();
  m.setMatrixAt(i,dummy.matrix);m.geometry.attributes.effectData.setXYZW(i,seed,age,angle,clamp(opacity));
 }
 function finish(m){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.effectData.needsUpdate=true;m.material.uniforms.clock.value=clock;}
 // Art sockets are sampled from the already-visible mesh solely to
 // attach billboard bases to rendered surfaces. They have no effect on
 // gameplay contact, activation or the object's state.
 function updateSockets(a,target,b,c){
  const m=target.m,visual={x:clamp(b.x,.35,8),y:clamp(b.y,.35,7),z:clamp(b.z,.35,8)};
  if(!a.sockets){
   a.sockets=[];m.updateWorldMatrix(true,true);
   const n=a.profile.layout==='vertical'?(mobile?9:13):(mobile?7:11);
   for(let i=0;i<n;i++){
    const fallback=artAnchor239(a.profile.layout,i+Math.floor(a.phase*10),visual);
    let hit=null,sideHit=false;
    const lateral=a.profile.layout==='vertical'?i%2===1:a.profile.layout==='panoramic'?false:i%3===0;
    if(lateral){
     const angle=i*2.39996+a.phase,dir=new T.Vector3(-Math.cos(angle),0,-Math.sin(angle)),rad=Math.max(b.x,b.z)*.7+.55;
     const artHeight=a.profile.layout==='vertical'&&i%5!==1?b.y*(.48+.29*hash(i*7.17)):fallback.y;
     const yy=box.min.y+clamp(artHeight,.10,Math.max(.12,b.y-.10));
     origin.set(c.x+Math.cos(angle)*rad,yy,c.z+Math.sin(angle)*rad);
     sampleRay.set(origin,dir);sampleRay.near=0;sampleRay.far=rad*2;
     hit=sampleRay.intersectObject(m,true).find(q=>q.object.visible);sideHit=!!hit;
    }
    if(!hit){
     // Resample toward the visual center if an arbitrary atlas socket
     // falls into empty bounding-box space. Never leave a plume floating
     // over a corner with no underlying rendered surface.
     for(const fraction of [1,.58,.24,0]){
      origin.set(c.x+fallback.x*fraction,box.max.y+.40,c.z+fallback.z*fraction);
      sampleRay.set(origin,down);sampleRay.near=0;sampleRay.far=b.y+.8;
      hit=sampleRay.intersectObject(m,true).find(q=>q.object.visible&&q.point.y>=box.min.y-.02);
      if(hit)break;
     }
    }
    const point=hit?hit.point.clone():a.sockets.length?m.localToWorld(a.sockets[i%a.sockets.length].clone()):c.clone();
    if(hit?.face){const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);point.addScaledVector(normal,sideHit?.050:.012);}
    point.y+=.012;a.sockets.push(m.worldToLocal(point));a.socketWorld.push(new T.Vector3());a.sideSocket.push(sideHit);
   }
  }
  a.surfaceY=0;
  m.updateWorldMatrix(true,false);
  a.sockets.forEach((v,i)=>{const world=a.socketWorld[i];world.copy(v);m.localToWorld(world);world.sub(a.root.position);a.surfaceY+=world.y/a.sockets.length;});
 }
 function draw(a,b){
  const p=a.profile,visualSize={x:clamp(b.x,.35,8),y:clamp(b.y,.35,7),z:clamp(b.z,.35,8)};
  const extent=Math.max(visualSize.x,visualSize.z),near=Math.min(visualSize.x,visualSize.z);
  // Art scales only; normalized screen composition instead of a thermal model.
  const w=clamp(Math.sqrt(Math.max(.20,near*extent))*.43,.43,1.65)*p.width;
  const h=clamp(.58+visualSize.y*.17+extent*.16,.78,2.20)*p.height;
  const intro=clamp(a.age*4),flow=clock+a.phase;
  for(let i=0;i<counts.flames;i++){
   const seed=hash(i*2.37+a.phase),slot=i%a.socketWorld.length,anchor=a.socketWorld[slot],side=a.sideSocket[slot];
   const age=wrap(a.age*(.91+.44*seed)+hash(i*7.3+a.phase)),grounded=i%4!==3,rise=grounded?0:age*age*h*.35*p.travel;
   const tall=i%5===0,pulse=.78+.22*Math.sin(age*Math.PI);
   const W=w*(tall?.72:1.19)*(.73+.57*seed)*pulse*(side?.72:1),H=h*(tall?1.35:grounded?.86:.76)*(.70+.36*hash(i+17.6))*pulse*(side?.75:1);
   const jitter=w*.11*Math.sin(flow*2.1+i*2.39);
   const fade=(grounded?.73+.27*Math.sin(age*Math.PI):clamp(Math.sin(age*Math.PI)*2.4))*(.80+.20*seed)*intro;
   // Most sheets remain socket-connected; only the interleaved wisps
   // rise and fade. Continuous bases keep the effect visually cohesive.
   instance(a.flames,i,anchor.x+jitter+Math.sin(flow*.73+i)*rise*.21,anchor.y+H*(grounded?.36:.43)+rise,anchor.z+Math.sin(flow*1.9+i)*w*.12,W,H,seed,age,Math.sin(i*2.4+flow*1.3)*.22,fade);
  }
  for(let i=0;i<counts.smoke;i++){
   const seed=hash(i*7.37+a.phase),anchor=a.socketWorld[(i*5+7)%a.socketWorld.length];
   const age=wrap(a.age*(.30+.10*seed)+hash(i*9.71+a.phase)),lift=h*(.47+age*2.0);
   const W=w*(.96+age*1.42)*(1+.22*seed),H=W*(.87+.26*seed),fade=clamp(Math.sin(age*Math.PI)*1.35)*.56*p.smoke*intro;
   const drift=age*age*w*1.12;
   instance(a.smoke,i,anchor.x*.83+Math.sin(flow*.32+i)*drift,anchor.y+lift,anchor.z*.82+Math.cos(flow*.27+i)*drift,W,H,seed,age,flow*.19+i*.57,fade);
  }
  for(let i=0;i<counts.embers;i++){
   const seed=hash(i*11.1+a.phase),anchor=a.socketWorld[(i*3+5)%a.socketWorld.length];
   const age=wrap(a.age*(.50+.79*seed)+hash(i*2.78+a.phase)),angle=i*2.399963+flow*.28,spread=w*(.12+.66*age);
   const width=.020+.038*seed;
   const opacity=clamp(Math.sin(age*Math.PI)*2.4)*intro*.82;
   instance(a.embers,i,anchor.x+Math.cos(angle)*spread,anchor.y+h*(.23+1.61*age),anchor.z+Math.sin(angle)*spread,width,width*(1.25+seed*1.05),seed,age,-Math.sin(angle)*.54,opacity);
  }
  for(let i=0;i<counts.halo;i++){
   const seed=hash(i*4.7+a.phase),slot=i%a.socketWorld.length,anchor=a.socketWorld[slot],side=a.sideSocket[slot];
   const size=w*(side?.92:1.38),opacity=intro*(.68+.15*Math.sin(flow*5+i));
   instance(a.halo,i,anchor.x,anchor.y+h*.27,anchor.z,size*1.5,h*.86,seed,.2,0,opacity);
  }
  for(const m of [a.flames,a.smoke,a.embers,a.halo])finish(m);
  // Contact light and soft irregular decal stay at the depicted surface.
  const surface=a.surfaceY; a.glow.visible=a.scorch.visible=p.layout!=='vertical';
  a.glow.position.y=surface+.025;a.scorch.position.y=surface+.014;
  const sx=clamp(visualSize.x*.56,.30,4.2),sz=clamp(visualSize.z*.56,.30,4.2);
  a.glow.scale.set(sx*1.18,sz*1.18,1);a.scorch.scale.set(sx,sz,1);
  a.glow.material.uniforms.strength.value=intro*(.82+.12*Math.sin(flow*8.6));
  a.glow.material.uniforms.clock.value=clock;a.scorch.material.uniforms.strength.value=intro*.78;
 }
 function update(dt,targets){
  const frame=clamp(dt,0,.05);clock+=frame;
  const active=new Set(targets),camera=scene.userData.fireCamera;let closest=null,dist=Infinity;
  for(const target of [...effects])if(!active.has(target)||!target.lit||!target.m?.visible||!target.m.parent)remove(target);
  for(const target of targets){
   if(!target?.lit||!target.m?.visible||!target.m.parent){remove(target);continue;}
   const a=target.fireArt||(make(target),target.fireArt);if(!a)continue;
   box.setFromObject(target.m);if(box.isEmpty()){remove(target);continue;}
   box.getSize(size);box.getCenter(center);a.root.position.set(center.x,box.min.y,center.z);
   a.age+=frame;updateSockets(a,target,size,center);draw(a,size);
   const d=camera?center.distanceToSquared(camera.position):0;
   if(d<dist){closest=a;dist=d;}
  }
  if(closest){light.position.copy(closest.root.position).add(new T.Vector3(0,closest.surfaceY+.50,0));light.intensity=(mobile?.82:1.32)*(.91+.09*Math.sin(clock*8));}else light.intensity=0;
 }
 function clear(){for(const t of [...effects])remove(t);light.intensity=0;}
 return {make,remove,update,clear,metrics:()=>({burning:effects.size,limit:maxFires,physics:'art-directed-particle-vfx239',presentation:'layered-shader-cards',activeParticles:effects.size*(counts.flames+counts.smoke+counts.embers+counts.halo),simulatedPlumes:effects.size*(counts.flames+counts.smoke),pooled:pool.length,allocations,profiles:[...effects].map(t=>t.fireArt?.profile?.name)})};
}
