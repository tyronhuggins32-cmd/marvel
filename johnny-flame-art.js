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
 state.swelling=on?Math.sin(Math.PI*t)*(input.ignition?1:.82):0;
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
 const p=new Float32Array(RINGS*SIDES*3),colors=new Float32Array(p.length),idx=[];
 for(let j=0;j<RINGS;j++)for(let k=0;k<SIDES;k++){
  // Two broad yellow faces, with orange edge facets and warm tips.
  const t=j/(RINGS-1),facet=Math.abs(Math.cos(k/SIDES*Math.PI*2)),edge=facet>.86,red=t<.15?.48:0;
  const c=new T.Color(edge?0xf36e0c:t>.88?0xffd82b:facet>.5?0xffb419:0xffe84a);
  if(red)c.lerp(new T.Color(0xf55013),red);
  colors.set([c.r,c.g,c.b],(j*SIDES+k)*3);
  if(j<RINGS-1){const a=j*SIDES+k,b=j*SIDES+(k+1)%SIDES;idx.push(a,b,a+SIDES,b,b+SIDES,a+SIDES);}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
 g.setAttribute('color',new T.BufferAttribute(colors,3));
 g.setIndex(idx);return g;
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

export function createJohnnyFlameArt(T,johnny,rig,{mobile=false}={}){
 const state=createFlameArtState(),material=inkMaterial(T,false),faceMaterial=inkMaterial(T,true);
 const group=new T.Group();group.name='Sculpted golden fire contours';group.userData.flameArt=true;
 group.visible=false;johnny.add(group);
 const burningFace=rig.jBurningHead.children.find(x=>x.isMesh&&x.name==='same sculpt, flame material');
 const burningEyes=rig.jBurningHead.children.find(x=>x.isMesh&&x.name==='gold flame eyes');
 if(burningFace){burningFace.material=faceMaterial;}
 if(burningEyes){burningEyes.material.color.setHex(0xffe497);}
 // Retain both the burning face and surface-fitted eyes. Only replace the
 // older crown tongue geometry. The shared rig still toggles the parent.
 for(const o of rig.jBurningHead.children)if(o.isGroup)o.visible=false;
 const colors=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:true,toneMapped:false});
 const specs=designRig(rig);
 const ribbons=specs.filter((s,i)=>!mobile||![3,7,8,14].includes(i)).map(([node,offset,dir,length,width,kind],i)=>{
  const geometry=ribbonGeometry(T);
  const mesh=new T.Mesh(geometry,colors);
  mesh.name=`Paired flame contour ${kind} ${i+1}`;
  mesh.userData.flameVisual=true;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);
  return {node,offset:new T.Vector3(...offset),natural:new T.Vector3(...dir).normalize(),length,width,kind,mesh,geometry,phase:i*2.39996323};
 });
 const fleckCount=mobile?18:34, fleckGeo=new T.BufferGeometry();
 const fleckPos=new T.BufferAttribute(new Float32Array(fleckCount*3),3).setUsage(T.DynamicDrawUsage);
 fleckGeo.setAttribute('position',fleckPos);
 const fleckMat=new T.PointsMaterial({color:0xffd341,size:.026,transparent:true,opacity:.72,depthWrite:false,sizeAttenuation:true});
 const flecks=new T.Points(fleckGeo,fleckMat);flecks.frustumCulled=false;flecks.name='Golden flecks';group.add(flecks);
 const temp=new T.Vector3(),base=new T.Vector3(),dir=new T.Vector3(),worldTrail=new T.Vector3(),normalSide=new T.Vector3(),crossSide=new T.Vector3(),center=new T.Vector3(),vertex=new T.Vector3(),quat=new T.Quaternion(),up=new T.Vector3(0,1,0),right=new T.Vector3(1,0,0);
 function update(dt,input={}){
  stepFlameArtState(state,dt,input);
  group.visible=state.active;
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
  for(const q of ribbons){
   temp.copy(q.offset);q.node.localToWorld(temp);base.copy(temp);johnny.worldToLocal(base);
   // Natural directions are authored in the hero-local silhouette rather than
   // bone rotation; anchor positions follow all real skeletal poses.
   dir.copy(q.natural).lerp(up,q.kind==='crown'?.08:.22).lerp(worldTrail,.74*state.speedBlend);
   if(q.kind==='crown')dir.lerp(worldTrail,.24*state.speedBlend);
   dir.normalize();
   normalSide.crossVectors(dir,Math.abs(dir.y)>.92?right:up).normalize();
   crossSide.crossVectors(dir,normalSide).normalize();
   const time=state.clock*3.2+q.phase;
   const travel=state.flight?(input.nova?.72:.46)*state.speedBlend:0;
   const crown=q.kind==='crown'?state.cue.crown:1;
   const rootRise=smooth(clamp((state.level-(q.kind==='crown'?.30:q.kind==='body'?.18:0))/.62));
   const length=q.length*crown*(q.kind==="crown"?1.10:1.15)*(.94+.06*Math.sin(time))*Math.max(.035,rootRise)+travel*(q.kind==='body'||q.kind==='foot'?1:.45)+state.swelling*.105;
   const width=q.width*(q.kind==="crown"?.92:1.03+.09*Math.sin(time*.8))*rootRise*(1+state.swelling*(state.cue.ribbon-.68));
   const ar=q.geometry.attributes.position;
   for(let j=0;j<RINGS;j++){
    const t=j/(RINGS-1);
    // Broad irregular base, two alternating lobes, thin curled tip.
    const taper=Math.pow(Math.max(.001,1-t),.95)*(.86+.23*Math.sin(Math.PI*t));
    const lobes=.78+.12*Math.sin(t*10+q.phase+time*.65)+.05*Math.sin(t*19-time*.47);
    const spread=width*taper*(.42+.74*lobes)+.0006;
    const curl=(Math.sin(t*5.6+time)*.53+Math.sin(t*10.7-time*.6)*.10)*Math.pow(t,1.12)*length*.27;
    const curl2=Math.cos(t*6.2+time*.82)*t*t*length*.14;
    center.copy(base).addScaledVector(dir,length*t).addScaledVector(normalSide,curl).addScaledVector(crossSide,curl2);
    for(let k=0;k<SIDES;k++){
     const a=k/SIDES*Math.PI*2;
     const asym=1+.19*Math.sin(a*3+t*14+time*.48);
     vertex.copy(center).addScaledVector(normalSide,Math.cos(a)*spread*asym).addScaledVector(crossSide,Math.sin(a)*spread*.46*(1+.10*Math.sin(t*15+a)));
     ar.setXYZ(j*SIDES+k,vertex.x,vertex.y,vertex.z);
    }
   }
   ar.needsUpdate=true;
  }
  // Small flecks follow joint positions and recede in flight; no halo.
  for(let i=0;i<fleckCount;i++){
   const r=ribbons[(i*7)%ribbons.length],u=(state.clock*(.79+i%3*.16)+i*.381966)%1,a=i*2.39996;
   temp.copy(r.offset);r.node.localToWorld(temp);johnny.worldToLocal(temp);
   temp.addScaledVector(worldTrail,(.11+u*.45)*level);
   temp.x+=Math.sin(a+u*.8)*(.07+.14*u)*level;
   temp.z+=Math.cos(a+u*.8)*(.07+.14*u)*level;
   fleckPos.setXYZ(i,temp.x,temp.y,temp.z);
  }fleckPos.needsUpdate=true;fleckMat.opacity=level*(.55+state.swelling*.28);
 }
 function metrics(){return {visible:group.visible,ribbons:ribbons.length,level:state.level,cue:state.cue.name,age:state.age,speed:state.speedBlend,skinnedParts:rig.jParts.filter(p=>p.mesh.isSkinnedMesh).length,bodyAttached:rig.jParts.some(p=>p.mesh.isSkinnedMesh&&p.mesh.parent===johnny),burningFace:!!burningFace,eyes:!!burningEyes};}
 function dispose(){for(const q of ribbons)q.geometry.dispose();colors.dispose();fleckGeo.dispose();fleckMat.dispose();material.gradientMap?.dispose();faceMaterial.gradientMap?.dispose();material.dispose();faceMaterial.dispose();group.removeFromParent();}
 return {material,faceMaterial,group,state,update,metrics,dispose};
}
