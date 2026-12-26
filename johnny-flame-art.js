import {createFlameEmitterSchedule} from './johnny-flame-emitter210.js?v=210';
// Hand-inked Scarlet Torch presentation. Reference: Annual 17 pp.19–20, 33–34;
// Annual 18 pp.24–27: warm sculpted crimson figure, restrained comic inking and broad layered gold contours.
// This is an animation/material system only. It never moves the hero, modifies
// a gameplay state, or affects collision, flight inputs, or any other system.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;

// Five visibly distinct colors-and-silhouette opening animations. The reveal
// order is intentionally visual rather than simulating real heat or combustion.
export const FLAME_ART_CUES=Object.freeze([
 Object.freeze({name:'Scarlet Rising',wave:'rise',ribbon:1.06,sweep:0.34,crown:1.25,tempo:.82}),
 Object.freeze({name:'Golden Outline',wave:'outline',ribbon:1.20,sweep:0.28,crown:1.04,tempo:.70}),
 Object.freeze({name:'Comic Flash',wave:'flash',ribbon:1.24,sweep:0.18,crown:1.19,tempo:.60}),
 Object.freeze({name:'Spiral Reveal',wave:'spiral',ribbon:1.16,sweep:0.52,crown:1.09,tempo:.92}),
 Object.freeze({name:'Scarlet Afterglow',wave:'square',ribbon:1.02,sweep:0.40,crown:1.32,tempo:1.02}),
]);
export function createFlameArtState(){return {on:false,active:false,level:0,age:4,clock:0,cueIndex:-1,cue:FLAME_ART_CUES[0],swelling:0,speedBlend:0,flight:false};}
export function stepFlameArtState(state,dt,input={}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.05);
 const on=!!input.on;
 if(on&&!state.on){state.cueIndex=(state.cueIndex+1)%FLAME_ART_CUES.length;state.cue=FLAME_ART_CUES[state.cueIndex];state.age=0;}
 state.on=on;state.age+=dt;state.clock+=dt;
 state.level=mix(state.level,on?1:0,1-Math.exp(-dt*(on?4.6:14.0)));
 if(state.level>.999)state.level=1;if(state.level<.001)state.level=0;
 state.active=state.level>.012;
 const t=clamp(state.age/(state.cue.tempo+.30));
 // Distinct ignition profiles from the five annual-inspired opening cues.
 const burst=state.cue.wave==='flash'?Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,t)*1.38)),3):
   state.cue.wave==='spiral'?Math.sin(Math.PI*t)*(.8+.2*Math.sin(state.clock*12)):
   state.cue.wave==='outline'?Math.sin(Math.PI*t)*.68:
   Math.sin(Math.PI*t);
 state.swelling=on?Math.max(0,burst)*(input.ignition?1.32:1.0):0;
 state.speedBlend=mix(state.speedBlend,input.flight?clamp((Number(input.speed)||0)/45):0,1-Math.exp(-dt*4.8));
 state.flight=!!input.flight;
 return state;
}

function inkMaterial(T,head=false){
 // Use a RedFormat ramp: sampler2D samples red channel for cartoon bands.
 // A fresh texture avoids mutating anyone else's uniform material.
 const gradient=new T.DataTexture(new Uint8Array([84,164,255]),3,1,T.RedFormat);
 gradient.minFilter=gradient.magFilter=T.NearestFilter;gradient.generateMipmaps=false;gradient.needsUpdate=true;
 const mat=new T.MeshToonMaterial({color:0xffffff,emissive:0xd64008,emissiveIntensity:.36,gradientMap:gradient});
 mat.name=head?'Scarlet ink face':'Scarlet ink skinned costume';
 // Compatible with existing clock updates. The shader is a patch to Three's
 // supported toon shader, retaining the built-in skinning and morph chunks.
 mat.uniforms={clock:{value:0},rise:{value:0},wave:{value:0},pulse:{value:0}};
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uFlameArtClock=mat.uniforms.clock;shader.uniforms.uFlameArtRise=mat.uniforms.rise;
  shader.uniforms.uFlameArtWave=mat.uniforms.wave;shader.uniforms.uFlameArtPulse=mat.uniforms.pulse;
  shader.vertexShader='varying vec3 vFlameArtRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFlameArtRest=position;');
  shader.fragmentShader=`
 varying vec3 vFlameArtRest;
 uniform float uFlameArtClock,uFlameArtRise,uFlameArtWave,uFlameArtPulse;
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 inkRest=vFlameArtRest;
  float fy=clamp(inkRest.y${head?'+.13':''},0.,${head?'.27':'1.8'});
  float normY=fy/${head?'.27':'1.8'};
  float sx=abs(inkRest.x);
  float curve=sin(inkRest.y*20.+inkRest.z*12.)*.22;
  // Broken, curving pen lines in rest-space remain attached to the sculpt.
  float limbCenter=0.;
  ${head?'':'limbCenter=(1.-smoothstep(.75,.90,fy))*sign(inkRest.x)*.11; limbCenter=mix(limbCenter,sign(inkRest.x)*(.273+(1.40-fy)*.095),smoothstep(.205,.302,sx)*smoothstep(.65,.95,fy));'}
  float angle=atan(inkRest.z,inkRest.x-limbCenter+.0003);
  float lineCoord=angle*${head?'4.':'7.'}+fy*${head?'3.':'2.4'}+curve+sin(fy*18.+inkRest.x*22.)*.20;
  float lineDist=abs(fract(lineCoord)-.5);
  float aa=max(fwidth(lineCoord),.035);
  float stroke=(1.-smoothstep(.047,.047+aa,lineDist))*(.72+.28*smoothstep(-.2,.4,sin(fy*42.+angle*6.)));
  float crossCoord=inkRest.x*84.-fy*42.+sin(inkRest.z*31.)*.5;
  float crossDist=abs(fract(crossCoord)-.5);
  float darkPanel=smoothstep(.015,.25,abs(inkRest.x)+abs(inkRest.z)*.27);
  float hatch2=(1.-smoothstep(.06,.06+max(fwidth(crossCoord),.03),crossDist))*darkPanel*.52;
  float ink=clamp(max(stroke*(.36+darkPanel*.22),hatch2*.13),0.,.58);
  // Animated reveal sweeps over the sculpt's material only.
  float revealAxis=normY;
  if(uFlameArtWave>0.5 && uFlameArtWave<1.5)revealAxis=.65*normY+.35*smoothstep(.04,.24,sx);
  if(uFlameArtWave>=1.5 && uFlameArtWave<2.5)revealAxis=.5+.36*sin(normY*3.14);
  if(uFlameArtWave>=2.5 && uFlameArtWave<3.5)revealAxis=.50*normY+.50*(.5+.5*cos(inkRest.x*13.+normY*8.));
  if(uFlameArtWave>=3.5)revealAxis=.25*normY+.75*smoothstep(-.1,.13,inkRest.z);
  float reveal=smoothstep(revealAxis-.13,revealAxis+.13,uFlameArtRise*1.31-.08);
  float firePulse=.5+.5*sin(uFlameArtClock*5.7+normY*11.+inkRest.x*8.);
  float fireBand=smoothstep(.18,.82,.48+.32*sin(normY*7.+inkRest.z*9.-uFlameArtClock*2.8));
  vec3 scarlet=mix(vec3(.19,.004,.003),vec3(.63,.032,.010),.36+fireBand*.42+.10*firePulse);
  scarlet=mix(scarlet,vec3(.055,.003,.002),ink*.91);
  scarlet=mix(scarlet,vec3(.90,.13,.012),(.025+.075*firePulse)*(1.-ink));
  ${head?`vec3 previous=vec3(.73,.37,.21);`:`vec3 previous=vec3(.016,.056,.15);
  float collar=smoothstep(1.41,1.45,fy)*(1.-smoothstep(.22,.26,sx));
  float belt=smoothstep(.87,.88,fy)*(1.-smoothstep(.942,.95,fy));
  float boots=1.-smoothstep(.33,.34,fy);
  previous=mix(previous,vec3(.80,.83,.78),max(collar,max(belt,boots)));`}
  diffuseColor.rgb=mix(previous,scarlet,reveal);
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  totalEmissiveRadiance*=reveal*mix(.06,1.0,1.-ink);
 `).replace('#include <opaque_fragment>',`
  float painterLight=0.62+0.38*smoothstep(-.35,.85,dot(normalize(normal),normalize(vec3(-.45,.65,.62))));
  outgoingLight=mix(outgoingLight,diffuseColor.rgb*painterLight,.94*reveal);
  float rim=1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);
  float edge=smoothstep(.86,.995,rim)*reveal;
  // A fine, sun-yellow comic edge opens the contour without replacing the face.
  outgoingLight=mix(outgoingLight,vec3(.94,.21,.012),edge*.49);
  outgoingLight=mix(outgoingLight,vec3(1.,.84,.045),uFlameArtPulse*edge*.45);
  #include <opaque_fragment>`);
 };
 mat.customProgramCacheKey=()=>head?'johnny-scarlet-sculpted-face-v194':'johnny-scarlet-sculpted-body-v194';
 mat.userData.flameArt=true;
 return mat;
}

const RINGS=22, SIDES=10;
function ribbonGeometry(T){
 const p=new Float32Array(RINGS*SIDES*3),colors=new Float32Array(p.length),uv=new Float32Array(RINGS*SIDES*2),idx=[];
 for(let j=0;j<RINGS;j++)for(let k=0;k<SIDES;k++){
 const t=j/(RINGS-1),i=j*SIDES+k;colors.set([1,1,1],i*3);uv.set([k/SIDES,t],i*2);
 if(j<RINGS-1){const n=j*SIDES+k,m=j*SIDES+(k+1)%SIDES;idx.push(n,m,n+SIDES,m,m+SIDES,n+SIDES);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(colors,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);return g;
}
function flowingFireMaterial(T,phase){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
 uniforms:{clock:{value:0},alpha:{value:0},phase:{value:phase}},
 vertexShader:`varying vec2 vFire; void main(){vFire=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vFire;uniform float clock,alpha,phase;
 void main(){
 float y=vFire.y,a=vFire.x*6.2831853;
 float flow=sin(y*19.-clock*7.+sin(a*2.+y*8.)*1.6+phase);
 float fold=sin(y*31.-clock*9.+cos(a*3.-y*5.)*2.+phase);
 float heat=(1.-y)*.62+.24*flow+.14*fold;
 vec3 red=vec3(.78,.025,.008),orange=vec3(1.,.29,.015),gold=vec3(1.,.82,.045),white=vec3(1.,1.,.72);
 vec3 c=mix(red,orange,smoothstep(.04,.32,heat));c=mix(c,gold,smoothstep(.32,.59,heat));c=mix(c,white,smoothstep(.64,.88,heat));
 float holes=smoothstep(-.89,-.47,flow*.68+fold*.32);
 float opacity=alpha*mix(1.,holes,smoothstep(.22,.8,y))*(1.-smoothstep(.88,1.,y));
 gl_FragColor=vec4(c,opacity);
 }`});return m;
}
function designRig(rig){
 const {jHead,jSpine,jArms,jLegs}=rig;
 // Wide areas of flame overlap from adjacent joint anchors at their roots,
 // then narrow to distinct curling tips. Nothing floats separately from rig.
 const specs=[
  [jHead,[-.077,.055,-.012],[-.28,.83,-.15],.23,.096,'crown'],
  [jHead,[ .077,.057,-.016],[ .23,.85,-.17],.24,.095,'crown'],
  [jHead,[ .000,.072,-.074],[ .02,.88,-.28],.30,.12,'crown'],
  [jHead,[ .000,.098,-.026],[ .03,.84,-.16],.17,.062,'crown'],
  [jSpine,[-.165,.21,-.080],[-.21,.68,-.24],.39,.100,'body'],
  [jSpine,[ .165,.21,-.080],[ .22,.68,-.24],.43,.105,'body'],
  [jSpine,[ 0,.19,-.133],[ .05,.71,-.30],.49,.136,'body'],
  [jSpine,[-.155,.03,-.075],[-.19,.73,-.26],.40,.102,'body'],
  [jSpine,[ .155,.03,-.075],[ .18,.72,-.25],.39,.100,'body'],
  [jArms[0].a,[-.042,-.09,-.052],[-.35,.45,-.10],.35,.090,'limb'],
  [jArms[1].a,[ .042,-.09,-.052],[ .35,.45,-.10],.38,.090,'limb'],
  [jArms[0].elbow,[-.040,-.16,-.035],[-.20,.36,-.29],.34,.078,'limb'],
  [jArms[1].elbow,[ .040,-.16,-.035],[ .20,.36,-.29],.32,.080,'limb'],
  [jLegs[0].l,[-.085,-.14,-.034],[-.18,.30,-.32],.36,.091,'limb'],
  [jLegs[1].l,[ .085,-.14,-.034],[ .18,.30,-.32],.38,.092,'limb'],
  [jLegs[0].k,[-.048,-.15,-.055],[-.16,.31,-.38],.38,.081,'limb'],
  [jLegs[1].k,[ .048,-.15,-.055],[ .16,.31,-.38],.41,.080,'limb'],
  [jLegs[0].f,[ .00,.004,-.037],[-.12,.28,-.40],.40,.083,'foot'],
  [jLegs[1].f,[ .00,.004,-.037],[ .12,.28,-.40],.45,.083,'foot'],
 ];
 return specs;
}

// Skin-conforming aura: outward-expanded back faces form a halo at the
// actual silhouette, without coating the face or hiding the sculpt.
// Body and face shells use their existing render geometry only.
function installAura(T,rig,burningFace){
 const layers=[{width:.023,opacity:.58,color:0xffd82e}];
 const sources=[...rig.jParts.map(p=>p.mesh),burningFace].filter(Boolean),shells=[],mats=[];
 for(let layer=0;layer<layers.length;layer++){
  const spec=layers[layer],m=new T.MeshBasicMaterial({color:spec.color,side:T.BackSide,transparent:true,depthWrite:false,toneMapped:false,opacity:0});
  const uniforms={auraClock:{value:0},auraWidth:{value:0},auraLayer:{value:layer}};
  m.userData.aura=uniforms;
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,uniforms);
   shader.vertexShader=`uniform float auraClock;uniform float auraWidth;varying float auraBand;varying vec3 auraNormal;varying vec3 auraView;
`+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     float ripple=sin(position.y*18.-auraClock*6.+position.x*10.)*.21+sin(position.y*33.-auraClock*9.+position.z*16.)*.095;
     auraBand=.5+.5*sin(position.y*14.-auraClock*4.+position.z*9.);
     transformed+=normal*auraWidth*(1.+ripple);`).replace('#include <project_vertex>',`#include <project_vertex>
     #ifdef USE_SKINNING
       auraNormal=transformedNormal;
     #else
       auraNormal=normalMatrix*normal;
     #endif
     auraView=-mvPosition.xyz;`);
   shader.fragmentShader=`uniform float auraLayer;varying float auraBand;varying vec3 auraNormal;varying vec3 auraView;
`+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 ember=vec3(1.,.34,.015),gold=vec3(1.,.88,.055);
     diffuseColor.rgb=mix(ember,gold,auraLayer<.5?.68+.32*auraBand:.24+.57*auraBand);
     float facing=abs(dot(normalize(auraNormal),normalize(auraView)));
     // Fade right at the expanded contour as well as inside its back face,
     // producing a soft halo rather than a stack of opaque silhouettes.
     float edge=smoothstep(.005,.28,facing)*(1.-smoothstep(.48,.95,facing));
     diffuseColor.a*=edge*(.62+.38*auraBand);`);
  };
  m.customProgramCacheKey=()=>('johnny-197-ink-aura-'+layer);mats.push({m,...spec,uniforms});
  for(const source of sources){
   const mesh=source.isSkinnedMesh?new T.SkinnedMesh(source.geometry,m):new T.Mesh(source.geometry,m);
   mesh.position.copy(source.position);mesh.quaternion.copy(source.quaternion);mesh.scale.copy(source.scale);
   source.parent.add(mesh);if(source.isSkinnedMesh){mesh.bindMode=source.bindMode;mesh.bind(source.skeleton,source.bindMatrix);}
   mesh.name='Solar aura silhouette '+layer;mesh.userData.flameVisual=true;mesh.castShadow=false;mesh.receiveShadow=false;mesh.frustumCulled=false;mesh.renderOrder=7+layer;mesh.visible=false;shells.push(mesh);
  }
 }
 return {shells,mats,update(state,input){
  const intensity=smooth(state.level),launch=clamp(input.takeoff||0);
  for(const {m,width,opacity,uniforms} of mats){
   uniforms.auraClock.value=state.clock;
   const contourMotion=1+.10*Math.sin(state.clock*6.2)+.06*Math.sin(state.clock*9.8+1.1);
   uniforms.auraWidth.value=width*intensity*contourMotion*(1+.36*state.swelling+.40*launch+.16*state.speedBlend);
   m.opacity=opacity*intensity*(.89+.11*Math.sin(state.clock*5.5));
  }
  for(const shell of shells)shell.visible=state.active;
 },dispose(){shells.forEach(x=>x.removeFromParent());mats.forEach(x=>x.m.dispose());}};
}

function installSoftAura(T,johnny,rig){
 // Original hand-painted style silhouette texture, inspired by Annual 17
 // pp.19–20, 34; Annual 18 pp.24–25 and Annual 19 p.11. The printed panels
 // surround the red figure with irregular flat yellow ink, not a neon blur.
 // Three independently drawn, asymmetric flame silhouettes alternate in
 // staggered phases. Their outline resembles irregular printed fire, not a
 // fixed yellow disc or a blurred glowing bubble.
 const maps=Array.from({length:3},(_,variant)=>{
  const pixels=new Uint8Array(64*64*4);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const dx=(x-31.5)/31.5,dy=(y-31.5)/31.5;
   const a=Math.atan2(dy,dx),r=Math.hypot(dx,dy);
   const spire=Math.pow(Math.max(0,Math.sin(a*7-variant*1.7)),4);
   const split=Math.pow(Math.max(0,Math.sin(a*12+variant*1.31)),7);
   const boundary=.68+.086*Math.sin(a*4+.5+variant*.9)+.148*spire+.047*split;
   const fade=1-smooth(clamp((r-boundary+.085)/.11));
   const rim=smooth(clamp((r/boundary-.48)/.52));
   const seam=.5+.5*Math.sin(a*9+variant*2.4+r*13);
   const i=(y*64+x)*4;
   pixels[i]=255;pixels[i+1]=Math.round(233-97*rim+13*seam);
   pixels[i+2]=Math.round(65-51*rim);
   pixels[i+3]=Math.round(fade*255);
  }
  const map=new T.DataTexture(pixels,64,64,T.RGBAFormat);
  map.name='Johnny animated ink-fire silhouette '+variant;
  map.colorSpace=T.SRGBColorSpace;map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
 });
 const root=new T.Group();root.name='Printed golden fire contour';root.visible=false;johnny.add(root);
 const points=[
  [rig.jHead,[0,.012,0],.48,.52,.22],
  [rig.jSpine,[0,.20,0],.86,.80,.34],
  [rig.jSpine,[0,-.18,0],.68,.74,.29],
  ...rig.jArms.flatMap(({a,elbow})=>[[a,[0,-.12,0],.40,.46,.19],[elbow,[0,-.15,0],.35,.40,.20],[elbow,[0,-.30,.02],.37,.36,.20]]),
  ...rig.jLegs.flatMap(({l,k,f})=>[[l,[0,-.17,0],.46,.55,.23],[k,[0,-.13,0],.37,.50,.19],[f,[0,-.02,.06],.36,.37,.19]])
 ];
 const sprites=points.map(([node,p,w,h,depth],i)=>{
  const m=new T.SpriteMaterial({map:maps[i%maps.length],color:0xffffff,transparent:true,depthWrite:false,depthTest:true,opacity:0,toneMapped:false});
  const sprite=new T.Sprite(m);sprite.frustumCulled=false;sprite.renderOrder=3;root.add(sprite);
  sprite.name='Printed solar ink '+i;return {sprite,node,p:new T.Vector3(...p),w,h,depth,i};
 });
 const world=new T.Vector3(),behind=new T.Vector3(),camera=new T.Vector3(),local=new T.Vector3();
 return {root,sprites,update(state,input){
  root.visible=state.active;if(!root.visible)return;
  johnny.updateWorldMatrix(true,true);camera.copy(input.cameraPosition||new T.Vector3(0,2,5));
  const level=smooth(state.level),surge=clamp(input.takeoff||0);
  for(const q of sprites){
   world.copy(q.p);q.node.localToWorld(world);
   behind.copy(world).sub(camera).normalize();
   local.copy(world).addScaledVector(behind,q.depth);johnny.worldToLocal(local);
   // Each lobe has an independent tempo and lateral motion. The head,
   // shoulders, forearms and feet do not pulse together in lockstep.
   const beat=state.clock*(3.1+.11*(q.i%5))+q.i*2.17;
   const flutter=Math.sin(beat)+.44*Math.sin(beat*1.91+.7);
   local.x+=Math.sin(beat*.67)*.014;
   local.y+=Math.cos(beat*.86)*.009;
   q.sprite.position.copy(local);
   const flutterScale=1+.09*flutter+.14*surge+.08*state.swelling;
   q.sprite.scale.set(q.w*flutterScale*(.98+.03*Math.sin(beat*2)),q.h*flutterScale*(1+.045*Math.sin(beat*.8)),1);
   const frame=Math.floor(state.clock*(1.7+.19*(q.i%3))+q.i*.67)%maps.length;
   if(q.sprite.material.map!==maps[frame])q.sprite.material.map=maps[frame];
   q.sprite.material.opacity=clamp(level*(.60+.20*surge)*( .86+.14*Math.sin(beat*1.10)),0,1);
   q.sprite.material.rotation=q.i*2.3999+.15*Math.sin(beat*.60)+.09*Math.sin(beat*1.45);
  }
 },dispose(){sprites.forEach(q=>q.sprite.material.dispose());maps.forEach(m=>m.dispose());root.removeFromParent();}};
}

export function createJohnnyFlameArt(T,johnny,rig,{mobile=false}={}){
 const state=createFlameArtState(),material=inkMaterial(T,false),faceMaterial=inkMaterial(T,true);
 const group=new T.Group();group.name='Sparse solar wisps';group.userData.flameArt=true;
 group.visible=false;johnny.add(group);
 const burningFace=rig.jBurningHead.children.find(x=>x.isMesh&&x.name==='same sculpt, flame material');
 const burningEyes=rig.jBurningHead.children.find(x=>x.isMesh&&x.name==='gold flame eyes');
 if(burningFace){burningFace.material=faceMaterial;}
 if(burningEyes){burningEyes.material.color.setHex(0xffe497);}
 // Retain both the burning face and surface-fitted eyes. Only replace the
 // older crown tongue geometry. The shared rig still toggles the parent.
 for(const o of rig.jBurningHead.children)if(o.isGroup)o.visible=false;
 const colors=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:true,toneMapped:false});
 const aura=installAura(T,rig,burningFace),softAura=installSoftAura(T,johnny,rig);
 // Each tongue is reborn at a different point on the animated skeleton.
 // 19 potential sites: crown, torso, shoulders, arms, legs, and feet.
 const specs=designRig(rig),emitter=createFlameEmitterSchedule(mobile?7:11,specs.length);
 const ribbons=emitter.slots.map((slot,i)=>{
  const geometry=ribbonGeometry(T);
  const flameMaterial=flowingFireMaterial(T,i*2.39996323);
  flameMaterial.transparent=true;flameMaterial.opacity=0;flameMaterial.depthWrite=false;
  const mesh=new T.Mesh(geometry,flameMaterial);
  mesh.name=`Migrating cel flame ${i+1}`;
  mesh.userData.flameVisual=true;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);
  return {slot,mesh,geometry,material:flameMaterial,phase:i*2.39996323};
 });
 const fleckCount=mobile?16:32, fleckGeo=new T.BufferGeometry();
 const fleckPos=new T.BufferAttribute(new Float32Array(fleckCount*3),3).setUsage(T.DynamicDrawUsage);
 fleckGeo.setAttribute('position',fleckPos);
 const fleckMat=new T.PointsMaterial({color:0xffd341,size:.020,transparent:true,opacity:.72,depthWrite:false,sizeAttenuation:true});
 const flecks=new T.Points(fleckGeo,fleckMat);flecks.frustumCulled=false;flecks.name='Golden flecks';group.add(flecks);
 const temp=new T.Vector3(),base=new T.Vector3(),dir=new T.Vector3(),worldTrail=new T.Vector3(),normalSide=new T.Vector3(),crossSide=new T.Vector3(),center=new T.Vector3(),vertex=new T.Vector3(),quat=new T.Quaternion(),up=new T.Vector3(0,1,0),right=new T.Vector3(1,0,0);
 function update(dt,input={}){
  stepFlameArtState(state,dt,input);
  emitter.update(dt,{active:state.active,flight:state.flight,speed:input.speed,ignition:state.swelling});
  group.visible=state.active;
  aura.update(state,input);softAura.update(state,input);
  for(const m of [material,faceMaterial]){
   m.uniforms.clock.value=state.clock;
   m.uniforms.rise.value=state.level;
   m.uniforms.wave.value=state.cueIndex;
   m.uniforms.pulse.value=state.swelling;
  }
  if(!group.visible)return;
  johnny.updateWorldMatrix(true,true);johnny.getWorldQuaternion(quat).invert();
  worldTrail.copy(up);
  // Purely artistic contour sweep, following the visually reported direction.
  // A flight pose without world movement still shows softly rising ribbons.
  if(input.flight&&input.worldVelocity&&input.worldVelocity.lengthSq()>1){
   worldTrail.copy(input.worldVelocity).negate().normalize().applyQuaternion(quat);
  }else if(input.flight&&state.speedBlend>.08)worldTrail.set(0,.12,-1).normalize();
  const level=state.on?smooth(state.level):state.level;
  const motionArt=input.flight&&Number.isFinite(input.propulsion),propulsion=motionArt?clamp(input.propulsion):.45,diveArt=motionArt&&input.traversalMode==='dive',brakeArt=motionArt&&input.traversalMode==='brake';
  for(const q of ribbons){
   const slot=q.slot,[node,offset,authoredDir,authoredLength,authoredWidth,kind]=specs[slot.anchor];
   q.mesh.visible=slot.opacity>.014;
   q.material.opacity=slot.opacity*level*(.80+.19*state.swelling);q.material.uniforms.alpha.value=q.material.opacity;q.material.uniforms.clock.value=state.clock;
   temp.set(...offset);node.localToWorld(temp);base.copy(temp);johnny.worldToLocal(base);
   // The emitted flame never owns the character's position. It follows the
   // actual moving shoulder/forearm/head/leg joint, with subtle local drift.
   const driftPhase=state.clock*3.6+slot.drift+q.phase;
   base.x+=Math.sin(driftPhase*.68)*.015;
   base.z+=Math.cos(driftPhase*.74)*.014;
   base.y+=Math.sin(driftPhase*.52)*.008;
   const natural=dir.set(...authoredDir).normalize(),airWeight=state.speedBlend;
   dir.lerp(up,kind==='crown'?.09:.20).lerp(worldTrail,(kind==='crown'?.30:.72)*airWeight).normalize();
   normalSide.crossVectors(dir,Math.abs(dir.y)>.92?right:up).normalize();
   crossSide.crossVectors(dir,normalSide).normalize();
   const time=state.clock*(4.1+.5*slot.scale)+q.phase+slot.cycle*2.43;
   const travel=state.flight?(input.nova?.34:.19)*airWeight*(motionArt?(diveArt?.18:.70+propulsion):1):0;
   const crown=kind==='crown'?state.cue.crown:1;
   const rootRise=smooth(clamp((state.level-(kind==='crown'?.29:kind==='body'?.17:.10))/.63));
   const grow=smooth(clamp(slot.age/.17));
   const length=authoredLength*(kind==='crown'?.67:.76)*slot.scale*crown*
    (.80+.23*Math.sin(time*.85)) *Math.max(.035,rootRise)*grow*(diveArt?.72:1)+
    travel*(kind==='body'||kind==='foot'?1:.60)+state.swelling*.11;
   const width=authoredWidth*.67*rootRise*(.75+.23*slot.scale)*(brakeArt?1.32:1)*
    (1+state.swelling*.52)*Math.max(.015,grow);
   const ar=q.geometry.attributes.position;
   for(let j=0;j<RINGS;j++){
    const t=j/(RINGS-1);
    // Irregular expanding/contracting flames: folded roots, travelling
    // asymmetric lobes, animated curling tips. Each birth uses new phases.
    const taper=Math.pow(Math.max(.0001,1-t),.84)*(.81+.30*Math.sin(Math.PI*t));
    const wave1=Math.sin(t*13.-time*1.38+slot.drift);
    const wave2=Math.sin(t*26.+time*.91+q.phase);
    const spread=width*taper*(.78+.22*wave1+.09*wave2)+.0007;
    const curl=(Math.sin(t*7.1+time)*.57+Math.sin(t*13.0-time*.77)*.22)*Math.pow(t,1.30)*length*.48;
    const curl2=Math.cos(t*6.7+time*.93+slot.drift)*t*t*length*.26;
    center.copy(base).addScaledVector(dir,length*t).addScaledVector(normalSide,curl).addScaledVector(crossSide,curl2);
    for(let k=0;k<SIDES;k++){
     const a=k/SIDES*Math.PI*2;
     const asym=1+.22*Math.sin(a*3+t*16-time*.68+slot.drift);
     const twist=a+t*(1.8+.55*Math.sin(time*.26));
     vertex.copy(center).addScaledVector(normalSide,Math.cos(twist)*spread*asym)
       .addScaledVector(crossSide,Math.sin(twist)*spread*.34);
     ar.setXYZ(j*SIDES+k,vertex.x,vertex.y,vertex.z);
    }
   }
   ar.needsUpdate=true;
  }
  // Small flecks follow joint positions and recede in flight; no halo.
  for(let i=0;i<fleckCount;i++){
   const r=ribbons[(i*7)%ribbons.length],site=specs[r.slot.anchor],u=(state.clock*(.79+i%3*.16)+i*.381966)%1,a=i*2.39996;
   temp.set(...site[1]);site[0].localToWorld(temp);johnny.worldToLocal(temp);
   temp.addScaledVector(worldTrail,(.06+u*.48)*level);
   temp.x+=Math.sin(a+u*.8)*(.04+.07*u)*level;
   temp.z+=Math.cos(a+u*.8)*(.04+.07*u)*level;
   fleckPos.setXYZ(i,temp.x,temp.y,temp.z);
  }fleckPos.needsUpdate=true;fleckMat.opacity=level*(.55+state.swelling*.28)*(diveArt?.86:1);
 }
 function metrics(){return {visible:group.visible,ribbons:ribbons.length,emission:emitter.metrics(),auraMeshes:aura.shells.length,auraVisible:aura.shells.filter(x=>x.visible).length,softGlow:softAura.root.visible,glowSprites:softAura.sprites.length,level:state.level,cue:state.cue.name,age:state.age,speed:state.speedBlend,skinnedParts:rig.jParts.filter(p=>p.mesh.isSkinnedMesh).length,bodyAttached:rig.jParts.some(p=>p.mesh.isSkinnedMesh&&p.mesh.parent===johnny),burningFace:!!burningFace,eyes:!!burningEyes};}
 function dispose(){aura.dispose();softAura.dispose();for(const q of ribbons){q.geometry.dispose();q.material.dispose();}colors.dispose();fleckGeo.dispose();fleckMat.dispose();material.gradientMap?.dispose();faceMaterial.gradientMap?.dispose();material.dispose();faceMaterial.dispose();group.removeFromParent();}
 return {material,faceMaterial,group,state,aura,softAura,update,metrics,dispose};
}
