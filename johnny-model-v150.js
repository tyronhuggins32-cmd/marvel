import {applyJohnnyBody230,makeJohnnyCloth230} from './johnny-body230.js?v=230';
import {applyJohnnyAnatomySkin229} from './johnny-anatomy229.js?v=229';
import {JOHNNY_ANATOMY229} from './johnny-anatomy229-data.js?v=229';
import {refineJohnnyHead206} from './johnny-head-refine206.js?v=206';
import {makeJohnnyFaceMorphs,createJohnnyFacePerformance,inkJohnnyLight} from './johnny-performance203.js?v=229';
import {makeJohnnyGroomInk} from './johnny-groom202.js?v=229';
// Johnny Storm, Annual 17 (pp.19–21) / Annual 18 & 19.
// A fresh original Blender sculpt, remeshed into one continuous body surface,
// with weighted shoulders, elbows, hips and knees. The existing controls and
// animation poses animate real bones; no disconnected limb primitives.
import { JOHNNY_BODY } from './johnny-sculpt-data.js?v=219';
import { JOHNNY_HEAD } from './johnny-head-data.js?v=205';
import {shapeJohnnyWardrobe,createJohnnyTailoring} from './johnny-wardrobe198.js?v=230';
function bytes(s){const b=atob(s);const out=new Uint8Array(b.length);for(let i=0;i<b.length;i++)out[i]=b.charCodeAt(i);return out;}
function geometry(T,data){
 const geo=new T.BufferGeometry(),pos=bytes(data.p),raw=new Int16Array(pos.buffer),p=new Float32Array(raw.length);
 for(let i=0;i<p.length;i++)p[i]=raw[i]/16000;
 geo.setAttribute('position',new T.BufferAttribute(p,3));
 const ix=bytes(data.i);geo.setIndex(new T.BufferAttribute(new Uint16Array(ix.buffer),1));
 geo.setAttribute('color',new T.BufferAttribute(bytes(data.c),3,true));
 const uvRaw=bytes(data.uv),uv16=new Uint16Array(uvRaw.buffer),uv=new Float32Array(uv16.length);for(let i=0;i<uv.length;i++)uv[i]=uv16[i]/65535;geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 if(data.j){const j=bytes(data.j),w=bytes(data.w),jj=new Uint16Array(data.vertices*4),ww=new Float32Array(data.vertices*4);for(let i=0;i<data.vertices;i++){for(let k=0;k<4;k++){jj[i*4+k]=j[i*4+k];ww[i*4+k]=w[i*4+k]/255;}}geo.setAttribute('skinIndex',new T.BufferAttribute(jj,4));geo.setAttribute('skinWeight',new T.BufferAttribute(ww,4));}
 geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();return geo;
}
function attachedMesh(T,parent,geo,mat,name){const m=new T.Mesh(geo,mat);m.name=name;m.userData.annualCharacter=true;m.userData.sculptedSurface=true;m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
function makeFireMap(T){
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fff5d3';x.fillRect(0,0,128,128);
 // Fine dark red engraved contour hatching, like Byrne's drawn Torch.
 x.strokeStyle='#872f1b';x.lineWidth=2.5;for(let i=-12;i<150;i+=12){x.beginPath();x.moveTo(i,0);x.quadraticCurveTo(i+9,64,i+4,128);x.stroke();}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2.2,1);return tex;
}
export function createJohnnyV150(T,johnny,mat,part,loft){
 const jSuit=new T.MeshStandardMaterial({color:0xffffff,vertexColors:false,roughness:.76,metalness:0,bumpMap:makeJohnnyCloth230(T),bumpScale:.0008});
 // Skin-space costume painting, evaluated per fragment rather than averaging
 // vertex colors across decimated triangles. This yields clean curved seams
 // even when the elbow, shoulders and hips deform under animation.
 jSuit.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 johnnyRestPosition; varying vec3 vJohnnyRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvJohnnyRest=johnnyRestPosition;');
  shader.fragmentShader='varying vec3 vJohnnyRest;\nfloat johnnySeg(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));}\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 rest=vJohnnyRest; float y=rest.y, sx=abs(rest.x);
   if(y>1.573)discard;
   float frontal=smoothstep(-.018,.125,rest.z);
   vec3 ink=vec3(.0020,.007,.020),navy=vec3(.005,.027,.083),blue=vec3(.017,.127,.268),cream=vec3(.91,.94,.90);
   float side=smoothstep(.045,.235,sx),highlight=.15+.69*side+.14*smoothstep(.035,.15,rest.z);
   vec3 cloth=mix(ink,navy,smoothstep(.03,.57,highlight));
   cloth=mix(cloth,blue,smoothstep(.30,.96,highlight)*.82);
   float collarEdge=1.490-.080*frontal+.023*smoothstep(.06,.238,sx)+.015*smoothstep(.165,.211,sx);
   float collar=smoothstep(collarEdge-.002,collarEdge+.002,y)*(1.-smoothstep(.188,.205,sx));
   float belt=smoothstep(.887,.890,y)*(1.-smoothstep(.933,.936,y))*(1.-smoothstep(.185,.205,sx));
   float glove=smoothstep(.205,.241,sx)*(1.-smoothstep(1.020,1.024,y))*smoothstep(.67,.705,y);
   float boot=1.-smoothstep(.330,.334,y);
   float trim=max(max(collar,belt),max(glove,boot));
   vec3 white=mix(vec3(.75,.80,.79),cream,.85+.15*smoothstep(.02,.15,rest.z));
   cloth=mix(cloth,white,clamp(trim,0.,1.));
   // Curved embroidered chest roundel lives on the actual cloth, so it
   // bends with the torso and cannot float or separate during movement.
   vec2 p=vec2(rest.x,y-1.238)/.077;
   float disc=(1.-smoothstep(.88,.93,length(p)))*smoothstep(.095,.116,rest.z);
   float four=min(johnnySeg(p,vec2(.16,.70),vec2(-.46,-.12)),min(johnnySeg(p,vec2(-.46,-.12),vec2(.53,-.12)),johnnySeg(p,vec2(.16,.70),vec2(.16,-.69))));
   vec3 crest=mix(cream,ink,1.-smoothstep(.12,.147,four));
   cloth=mix(cloth,crest,disc);
   // Narrow dark seam on the tailored collar and glove/boot edge; broad
   // blue highlights remain visible like the original inked costume.
   float piping=max(exp(-pow((y-collarEdge)/.0037,2.))*(1.-smoothstep(.192,.211,sx)),max(exp(-pow((y-1.023)/.003,2.))*smoothstep(.21,.24,sx),exp(-pow((y-.333)/.003,2.))));
   cloth*=1.-.14*piping*(1.-disc);
   // Tailor rather than paint: separate sleeve and side panels, sewn
   // seams, restrained woven surface and compression folds. The visible
   // trim pieces also have actual geometric sidewalls.
   float sides=smoothstep(.115,.205,sx)*smoothstep(.96,1.10,y)*(1.-smoothstep(1.43,1.51,y));
   float torsoSeam=exp(-pow((sx-(.157+.027*smoothstep(1.1,1.42,y)))/.0055,2.))*smoothstep(.95,1.07,y)*(1.-smoothstep(1.40,1.48,y));
   float upperSleeve=smoothstep(.205,.24,sx)*smoothstep(1.06,1.18,y);
   float armSeam=exp(-pow((rest.z+.045)/.0065,2.))*upperSleeve*(1.-smoothstep(1.36,1.46,y));
   float trouserSeam=exp(-pow((rest.z+.004)/.005,2.))*smoothstep(.15,.195,sx)*smoothstep(.34,.44,y)*(1.-smoothstep(.84,.92,y));
   float seam=max(torsoSeam,max(armSeam,trouserSeam))*(1.-trim)*(1.-disc);
   cloth=mix(cloth,cloth*vec3(.89,.95,1.03),sides*.80*(1.-trim));
   cloth*=1.-.23*seam;
   float seamHighlight=exp(-pow((sx-(.161+.027*smoothstep(1.1,1.42,y)))/.0035,2.))*smoothstep(.95,1.07,y)*(1.-smoothstep(1.40,1.48,y));
   cloth*=1.+.11*seamHighlight*(1.-trim);
   float deltoidInk=exp(-pow((y-(1.330+.10*(sx-.24)))/.007,2.))*smoothstep(.20,.245,sx)*(1.-smoothstep(.28,.32,sx))*smoothstep(.023,.09,rest.z);
   cloth*=1.-.12*deltoidInk*(1.-trim);

   float weave=.5+.5*sin(y*810.+rest.x*73.)*sin(rest.x*820.+rest.z*820.);
   float weaveFade=1.-smoothstep(1.3,3.0,fwidth(y*810.)+fwidth((rest.x+rest.z)*820.));
   cloth*=1.-.06*(1.-weave)*weaveFade*(1.-disc);
   float folds=.5+.5*sin(y*89.+rest.z*27.+sx*16.);
   float compression=.12*exp(-pow((y-.98)/.095,2.))*(1.-smoothstep(.19,.24,sx))+.10*exp(-pow((y-1.11)/.10,2.))*smoothstep(.20,.245,sx)+.09*exp(-pow((y-.46)/.10,2.));
   cloth*=1.-compression*(1.-folds)*(1.-disc);
   diffuseColor.rgb*=cloth;
   `);
  inkJohnnyLight(shader,.25,'suit');
 };
 jSuit.customProgramCacheKey=()=>'johnny-tailored-comic-uniform-230';
 const jWhite=new T.MeshStandardMaterial({color:0xf6f1e5,roughness:.71});
 const johnnyTextureLoader=new T.TextureLoader(), headDiffuse=johnnyTextureLoader.load('./assets/johnny-head229.webp?v=229'), headBump=johnnyTextureLoader.load('./assets/johnny-head229-bump.webp?v=229');
 headDiffuse.colorSpace=T.SRGBColorSpace;headDiffuse.anisotropy=headBump.anisotropy=4;
 const jSkin=new T.MeshStandardMaterial({color:0xffffff,vertexColors:false,roughness:.66,map:headDiffuse,bumpMap:headBump,bumpScale:.00045});
 jSkin.onBeforeCompile=applyJohnnyAnatomySkin229;jSkin.customProgramCacheKey=()=>'johnny-physical-anatomy-229';
 const jHair=new T.MeshStandardMaterial({color:0xf9e6bf,vertexColors:true,roughness:.62,side:T.DoubleSide,map:makeJohnnyGroomInk(T)});
 jHair.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 johnnyGroomRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njohnnyGroomRest=position;');
  s.fragmentShader='varying vec3 johnnyGroomRest;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 q=johnnyGroomRest;float az=atan(q.x,q.z+.010),theta=acos(clamp((q.y-.023)/.160,-1.,1.)),u=az*14.+theta*13.+4.5*sin(theta*2.35+az*.85);
   float strand=.5+.5*cos(u),fine=.5+.5*sin(u*3.0+sin(az*7.)*1.3);
   float groove=smoothstep(.83,.98,1.-strand)*(.60+.40*fine);
   float fineGrain=.5+.5*sin(az*102.+theta*72.+14.*sin(theta*2.35+az*.85));
   float glint=.5+.5*sin(az*57.+theta*54.+12.*sin(theta*2.35+az*.85));
   diffuseColor.rgb*=vec3(.80,.68,.46)*(1.-.08*groove)*(.88+.12*fineGrain+.07*glint);
   `);
  inkJohnnyLight(s,.20,'hair');
 };jHair.customProgramCacheKey=()=>'johnny-hand-inked-wave-groom-203';
 const jFlame=new T.MeshStandardMaterial({color:0xcf2815,emissive:0xa12909,emissiveIntensity:.58,roughness:.78,map:makeFireMap(T)});
 // This is the skin skeleton, matching the game's existing pose handles.
 const root=new T.Bone();root.name='Johnny pelvis/spine';johnny.add(root);
 const jArms=[],jLegs=[],bones=[root];
 for(const s of [-1,1]){
  const a=new T.Bone();a.name=s<0?'left shoulder':'right shoulder';a.position.set(s*.222,1.414,0);root.add(a);bones.push(a);
  const elbow=new T.Bone();elbow.name=s<0?'left elbow':'right elbow';elbow.position.set(s*.109,-.304,0);a.add(elbow);bones.push(elbow);jArms.push({a,elbow});
 }
 for(const s of [-1,1]){
  const l=new T.Bone();l.name=s<0?'left hip':'right hip';l.position.set(s*.103,.885,0);root.add(l);bones.push(l);
  const k=new T.Bone();k.name=s<0?'left knee':'right knee';k.position.set(0,-.440,0);l.add(k);bones.push(k);jLegs.push({l,k});
 }
 // Additional spine and ankle joints preserve the sculpt while allowing
 // counter-rotation, breathing, heel strike and toe-off.
 const spine=new T.Bone();spine.name='Johnny chest';spine.position.set(0,.985,0);root.add(spine);bones.push(spine);
 for(const {a} of jArms){root.remove(a);spine.add(a);a.position.y-=spine.position.y;}
 for(let i=0;i<2;i++){const {k}=jLegs[i],f=new T.Bone();f.name=i?'right ankle':'left ankle';f.position.set(0,-.380,0);k.add(f);bones.push(f);jLegs[i].f=f;}

 // Append anatomical joints without changing legacy skin indices or pose handles.
 const joint=(name,parent,x,y,z)=>{const b=new T.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);bones.push(b);return b;};
 const pelvis=joint('pelvis articulation',root,0,.885,0);
 const lumbar=joint('lumbar spine',pelvis,0,.10,0);
 lumbar.updateWorldMatrix(true,true);lumbar.attach(spine);
 const thorax=joint('upper thoracic spine',spine,0,.27,0);
 const upperChest=joint('upper chest',thorax,0,.13,0);
 const neckBase=joint('neck base',upperChest,0,.16,0);
 const neckTop=joint('neck upper',neckBase,0,.105,0);
 const headBone=joint('head',neckTop,0,.077,.004);
 const hands=[],feet=[],clavicles=[];
 for(let i=0;i<2;i++){
  const sign=i?1:-1,label=i?'right':'left',{a,elbow}=jArms[i],{f}=jLegs[i];
  const clavicle=joint(label+' clavicle',upperChest,sign*.075,.029,0);
  upperChest.updateWorldMatrix(true,true);clavicle.attach(a);
  clavicles.push(clavicle);
  // The 2.16 shoulder widening moved the sculpt's complete glove outward.
  // Bind to its actual wrist, palm and individual finger curves (metres in
  // the immutable rest-body frame), instead of grouping the digits by depth.
  const wristAt=[.373,.850,.005],palmAt=[.382,.797,.014];
  const bind=(name,parent,at,previous)=>joint(label+' '+name,parent,sign*(at[0]-previous[0]),at[1]-previous[1],at[2]-previous[2]);
  const wrist=bind('wrist',elbow,wristAt,[.331,1.110,0]);
  const palm=bind('palm',wrist,palmAt,wristAt);
  const fingerPaths=[
   [[.419,.829,.014],[.439,.796,.033],[.446,.771,.044]],
   [[.415,.787,.012],[.417,.755,.025],[.418,.723,.033]],
   [[.394,.787,.012],[.395,.751,.030],[.395,.714,.040]],
   [[.372,.787,.012],[.369,.753,.027],[.368,.718,.034]],
   [[.351,.787,.012],[.347,.759,.024],[.345,.732,.030]]
  ];
  const fingers=[];
  for(let d=0;d<5;d++){
   const name=['thumb','index','middle','ring','little'][d],points=fingerPaths[d];
   const base=bind(name+' proximal',palm,points[0],palmAt);
   const middle=bind(name+' middle',base,points[1],points[0]);
   const tip=bind(name+' distal',middle,points[2],points[1]);
   fingers.push([base,middle,tip]);
  }
  hands.push({wrist,palm,elbow,fingers,fingerPaths});
  feet.push(joint(label+' toe',f,0,-.035,.075));
 }
 const hairBones=[joint('hair front',headBone,0,.10,.065),joint('hair crown',headBone,0,.13,0),joint('hair nape',headBone,0,.035,-.075)];
 // Shoulder cap, upper-arm roll and forearm roll are weighted deformation
 // joints. Keep all 60 existing indices stable; the legacy pose handles
 // remain the source of gross shoulder/elbow motion.
 const armArticulations=jArms.map(({a,elbow},i)=>{
  const sign=i?1:-1,label=i?'right':'left';
  const cap=joint(label+' deltoid cap',a,0,0,0);
  const upperRoll=joint(label+' upper arm roll',a,sign*.055,-.151,0);
  const foreRoll=joint(label+' forearm roll',elbow,sign*.021,-.135,.003);
  // Local translations keep the original global bind centers exact.
  a.remove(elbow);upperRoll.add(elbow);elbow.position.sub(upperRoll.position);
  const wrist=hands[i].wrist;elbow.remove(wrist);foreRoll.add(wrist);wrist.position.sub(foreRoll.position);
  return {cap,upperRoll,foreRoll};
 });
 if(bones.length!==66)throw new Error('Johnny skeleton count '+bones.length);
 const bodyGeo=geometry(T,JOHNNY_BODY);
 // Continuous anatomical correction; preserve joint centers and skin weights.
 const bp=bodyGeo.attributes.position,B=(v,c,w)=>Math.exp(-(((v-c)/w)**2)),S=T.MathUtils.smoothstep;
 for(let i=0;i<bp.count;i++){
  const x=bp.getX(i),y=bp.getY(i),z=bp.getZ(i),a=Math.abs(x);
  const core=1-S(a,.175,.235),neck=B(y,1.565,.064)*(1-S(a,.065,.125));
  const waist=B(y,1.015,.12)*core,chest=B(y,1.29,.14)*core;
  const shoulder=B(y,1.405,.067)*B(a,.205,.075);
  const arm=S(a,.205,.265)*B(y,1.245,.15);
  const leg=B(y,.70,.19)*S(a,.045,.10)*(1-S(a,.19,.24));
  const dx=x*(-.055*waist+.035*chest-.035*neck)-Math.sign(x)*.004*shoulder;
  const dy=-.006*shoulder+.003*neck;
  const dz=z*(-.085*chest-.045*waist-.045*arm-.025*leg-.025*neck);
  bp.setXYZ(i,x+dx,y+dy,z+dz);
 }
 bp.needsUpdate=true;bodyGeo.computeVertexNormals();bodyGeo.computeBoundingBox();bodyGeo.computeBoundingSphere();
 const pos=bodyGeo.attributes.position,ji=bodyGeo.attributes.skinIndex,ww=bodyGeo.attributes.skinWeight;
 function transfer(i,from,to,amount){const ids=[],weights=[];for(let j=0;j<4;j++){ids.push(ji.array[i*4+j]);weights.push(ww.array[i*4+j]);}let source=ids.indexOf(from);if(source<0||amount<=0)return;let moved=weights[source]*amount;if(moved<.001)return;weights[source]-=moved;ids.push(to);weights.push(moved);const pairs=ids.map((id,k)=>[id,weights[k]]).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=pairs.reduce((a,b)=>a+b[1],0);for(let j=0;j<4;j++){ji.array[i*4+j]=pairs[j][0];ww.array[i*4+j]=pairs[j][1]/sum;}}
 for(let i=0;i<pos.count;i++){const y=pos.getY(i),x=pos.getX(i);transfer(i,0,9,T.MathUtils.smoothstep(y,1.00,1.36));if(y<.19)transfer(i,x<0?6:8,x<0?10:11,1-T.MathUtils.smoothstep(y,.055,.18));}


 // Blend new joints into the continuous skin before the garment is cloned.
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),side=x<0?0:1,hand=hands[side],a=Math.abs(x);
  const idx=b=>bones.indexOf(b);
  transfer(i,0,idx(pelvis),B(y,.89,.16));
  transfer(i,9,idx(thorax),S(y,1.13,1.32)* (1-S(a,.16,.23)));
  transfer(i,idx(thorax),idx(upperChest),S(y,1.30,1.43));
  transfer(i,idx(upperChest),idx(neckBase),S(y,1.43,1.57)*(1-S(a,.065,.13)));
  transfer(i,idx(neckBase),idx(neckTop),S(y,1.56,1.64));
  const shoulder=jArms[side].a,arm=armArticulations[side],clavicle=clavicles[side];
  const armRegion=S(a,.17,.255);
  transfer(i,idx(upperChest),idx(clavicle),B(y,1.405,.083)*B(a,.179,.067)*.35);
  transfer(i,idx(shoulder),idx(arm.cap),B(y,1.405,.082)*B(a,.249,.095)*.70);
  transfer(i,idx(shoulder),idx(arm.upperRoll),B(y,1.255,.125)*armRegion*.72);
  // Blend forearm roll into the radius/ulna surface, but keep cuff weights
  // on the wrist and preserve the 2.20 digit binding/hand corrections.
  transfer(i,idx(hand.elbow),idx(arm.foreRoll),B(y,.985,.095)*armRegion*.74*(S(y,.86,.915)));
  const wristBlend=(1-S(y,.833,.906))*S(a,.27,.315);
  transfer(i,side?4:2,idx(hand.wrist),wristBlend);
  transfer(i,idx(hand.wrist),idx(hand.palm),1-S(y,.808,.853));
  if(a>.30&&y<.837&&y>.64){
   // Follow the closest anatomical digit curve. The thumb is radial and
   // higher in the palm; all four fingertips now bind independently by
   // width as well as depth. Leave the metacarpal web weighted to the palm.
   const distance=(q,r)=>{const dx=r[0]-q[0],dy=r[1]-q[1],dz=r[2]-q[2],t=Math.max(0,Math.min(1,((a-q[0])*dx+(y-q[1])*dy+(z-q[2])*dz)/(dx*dx+dy*dy+dz*dz||1)));return Math.hypot(a-q[0]-dx*t,y-q[1]-dy*t,z-q[2]-dz*t)};
   let digit=0,nearest=Infinity;
   hand.fingerPaths.forEach((p,n)=>{const d=Math.min(distance(p[0],p[1]),distance(p[1],p[2]));if(d<nearest){nearest=d;digit=n;}});
   const points=hand.fingerPaths[digit],chain=hand.fingers[digit],thumb=digit===0;
   const strength=thumb?(1-S(y,.804,.836))*S(a,.407,.428):1-S(y,.758,.792);
   transfer(i,idx(hand.palm),idx(chain[0]),strength);
   transfer(i,idx(chain[0]),idx(chain[1]),1-S(y,points[1][1]-.012,points[1][1]+.012));
   transfer(i,idx(chain[1]),idx(chain[2]),1-S(y,points[2][1]-.010,points[2][1]+.010));
  }
  transfer(i,side?11:10,idx(feet[side]),S(z,.035,.115)*(1-S(y,.08,.15)));
 }
 const body=new T.SkinnedMesh(bodyGeo,jSuit);body.name='Johnny continuous skinned costume mesh';body.userData.annualCharacter=true;body.userData.sculptedSurface=true;body.userData.skinnedAsset=true;body.castShadow=body.receiveShadow=true;body.frustumCulled=false;johnny.add(body);
 johnny.updateMatrixWorld(true);body.bind(new T.Skeleton(bones));body.normalizeSkinWeights();
 // Separate fitted garment shell shares the anatomical skeleton, not its vertices.
 // Exact pre-2.30 garment topology and surface remain the flame-only
 // source. Human anatomy is a separate, opaque, fitted costume shell.
 const flameGarmentGeo=bodyGeo.clone();shapeJohnnyWardrobe(T,flameGarmentGeo);
 const flameGarment=new T.SkinnedMesh(flameGarmentGeo,jSuit);flameGarment.name='Johnny legacy flame-body shell';flameGarment.userData.annualCharacter=true;flameGarment.userData.sculptedSurface=true;flameGarment.userData.skinnedAsset=true;flameGarment.userData.garment=true;flameGarment.userData.flameVisual=true;flameGarment.frustumCulled=false;flameGarment.castShadow=flameGarment.receiveShadow=true;johnny.add(flameGarment);johnny.updateMatrixWorld(true);flameGarment.bind(body.skeleton,body.bindMatrix);flameGarment.normalizeSkinWeights();flameGarment.visible=false;
 const garmentGeo=bodyGeo.clone();const bodyAnatomy230=applyJohnnyBody230(T,garmentGeo);
 shapeJohnnyWardrobe(T,garmentGeo,{human230:true});
 const garment=new T.SkinnedMesh(garmentGeo,jSuit);garment.name='Johnny independently tailored uniform shell';garment.userData.annualCharacter=true;garment.userData.sculptedSurface=true;garment.userData.skinnedAsset=true;garment.userData.garment=true;garment.frustumCulled=false;garment.castShadow=garment.receiveShadow=true;johnny.add(garment);johnny.updateMatrixWorld(true);garment.bind(body.skeleton,body.bindMatrix);garment.normalizeSkinWeights();
 // Only the actual anatomical neck is exposed in the human form. The
 // hidden body underneath remains authoritative for garment collision.
 const neck=new T.MeshStandardMaterial({color:0xd6a17c,roughness:.68});
 neck.onBeforeCompile=s=>{
  s.vertexShader='varying float johnnyNeckY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njohnnyNeckY=position.y;');
  s.fragmentShader='varying float johnnyNeckY;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(johnnyNeckY<1.569 || johnnyNeckY>1.600)discard;\n diffuseColor.rgb*=mix(1.0,.78,smoothstep(1.569,1.600,johnnyNeckY));');
  inkJohnnyLight(s,.15,'skin');
 };neck.customProgramCacheKey=()=>'johnny-neck-only-203';
 body.material=neck;body.visible=true;body.castShadow=false;
 const tailoring=createJohnnyTailoring(T,garment);
 const jParts=[{mesh:flameGarment,m:jSuit}],jHuman=[],jHairRig=[];
 const jHead=headBone;
 const faceGeo=geometry(T,JOHNNY_ANATOMY229.face),hairGeo=geometry(T,JOHNNY_HEAD.hair),eyesGeo=geometry(T,JOHNNY_ANATOMY229.eyes);
 // Weld normals across duplicate texture-UV seam vertices (the seams need
 // separate UVs but should not create visible seams in the anatomical skin).
 const fn=faceGeo.attributes.normal,fp=faceGeo.attributes.position,normalWeld=new Map();
 for(let i=0;i<fp.count;i++){const key=[fp.getX(i),fp.getY(i),fp.getZ(i)].join(',');let n=normalWeld.get(key);if(!n){n=new T.Vector3();normalWeld.set(key,n);}n.x+=fn.getX(i);n.y+=fn.getY(i);n.z+=fn.getZ(i);}
 for(let i=0;i<fp.count;i++){const key=[fp.getX(i),fp.getY(i),fp.getZ(i)].join(',');const n=normalWeld.get(key).normalize();fn.setXYZ(i,n.x,n.y,n.z);}fn.needsUpdate=true;
 // Anatomical corrections take effect before expression targets, eye materials and hair springs are built.
 const portrait206={face:{vertices:faceGeo.attributes.position.count},eyes:{vertices:eyesGeo.attributes.position.count},reference:'CC0 MakeHuman young male anatomy, Annual 17 pp.19–22'};
 // Independent expression shapes, procedural iris gaze and eyelid closure.
 makeJohnnyFaceMorphs(T,faceGeo);
 const eyeMaterial=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.25,side:T.FrontSide});
 const humanFace=attachedMesh(T,jHead,faceGeo,jSkin,'sculpted face and ears');const hair=attachedMesh(T,jHead,hairGeo,jHair,'swept golden scalp sculpt');const eye=attachedMesh(T,jHead,eyesGeo,eyeMaterial,'surface-fitted blue irises and eyes');eye.castShadow=false;
 const facePerformance=createJohnnyFacePerformance(T,humanFace,eyeMaterial,jSkin);
 jHuman.push(garment,humanFace,hair,eye,body,...tailoring.pieces);
 const updateExpression=(dt,active=true,state={})=>facePerformance.update(dt,active,state);
 // Preserve the established stylized flame form independently of human skin.
 // Do not hide the head joint or depend on billboard particles to replace it.
 const jBurningHead=new T.Group();jBurningHead.name='Johnny sculpted flame head';jBurningHead.visible=false;jHead.add(jBurningHead);
 const faceFlame=new T.MeshStandardMaterial({color:0xc92c1b,emissive:0x9d200b,emissiveIntensity:.55,roughness:.65,map:jFlame.map});
 // Flame form retains its previously approved inked scarlet silhouette
 // and narrow gold eye patches. The new human eyeball anatomy is not lit as
 // two spheres in the stylized comic flame form.
 const burnGeo=geometry(T,JOHNNY_HEAD.face),burnEyes=geometry(T,JOHNNY_HEAD.eyes),burnGroom=hairGeo.clone();
 refineJohnnyHead206(T,burnGeo,burnEyes,burnGroom);burnGroom.dispose();
 const burningFace=attachedMesh(T,jBurningHead,burnGeo,faceFlame,'same sculpt, flame material');burningFace.userData.flameVisual=true;
 const burningEyes=attachedMesh(T,jBurningHead,burnEyes,new T.MeshBasicMaterial({color:0xffe85b,side:T.DoubleSide}),'gold flame eyes');burningEyes.userData.flameVisual=true;burningEyes.castShadow=false;
 const tongues=[],orange=new T.MeshBasicMaterial({color:0xff8f15,side:T.DoubleSide}),yellow=new T.MeshBasicMaterial({color:0xffe85b,side:T.DoubleSide});
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,w=.074+.014*Math.sin(i),height=.15+.047*(i%3);
  const g=new T.Group();g.position.set(Math.sin(a)*.067,.078,Math.cos(a)*.069);g.rotation.y=a;jBurningHead.add(g);
  for(const [size,m,d] of [[1,orange,0],[.68,yellow,.002]]){
   const shape=new T.Shape();shape.moveTo(-w*size,0);shape.bezierCurveTo(-w*.84*size,height*.31,-w*.32*size,height*.38,-w*.30*size,height*.65);shape.bezierCurveTo(w*.03*size,height*.86,w*.40*size,height*.78,w*.20*size,height);shape.bezierCurveTo(w*.76*size,height*.75,w*.84*size,height*.46,w*.38*size,height*.22);shape.quadraticCurveTo(w*.82*size,height*.07,w*.5*size,0);shape.closePath();const mesh=attachedMesh(T,g,new T.ShapeGeometry(shape,12),m,'gold flame lick');mesh.position.z=d;mesh.userData.flameVisual=true;mesh.castShadow=false;
  }
  tongues.push({g,a,phase:i*1.5});
 }
 const hairRest=hairGeo.attributes.position.array.slice();let lagX=0,lagZ=0,vx=0,vz=0,previousYaw=johnny.rotation.y,previousPitch=johnny.rotation.x,previousPos=johnny.position.clone(),previousSpeed=0;
 function updateHairMotion(dt,on,flight=false){
  dt=Math.min(.04,Math.max(.001,dt));const delta=Math.atan2(Math.sin(johnny.rotation.y-previousYaw),Math.cos(johnny.rotation.y-previousYaw))/dt,pitchSpeed=(johnny.rotation.x-previousPitch)/dt,speed=johnny.position.distanceTo(previousPos)/dt;
  previousYaw=johnny.rotation.y;previousPitch=johnny.rotation.x;previousPos.copy(johnny.position);
  const accel=Math.max(-25,Math.min(25,(speed-previousSpeed)/dt));previousSpeed=speed;
  const tx=on?0:T.MathUtils.clamp(-delta*.0028,-.013,.013),tz=on?0:T.MathUtils.clamp(-pitchSpeed*.0024-accel*.00016-(flight?.006:0),-.014,.012);
  vx+=(tx-lagX)*dt*90;vz+=(tz-lagZ)*dt*85;vx*=Math.exp(-dt*10);vz*=Math.exp(-dt*10);lagX+=vx*dt;lagZ+=vz*dt;
  hairBones.forEach((b,i)=>{b.rotation.x=lagZ*(5+i);b.rotation.z=-lagX*(5+i);});
  const attr=hairGeo.attributes.position;for(let i=0;i<attr.count;i++){const x=hairRest[i*3],y=hairRest[i*3+1],z=hairRest[i*3+2],pin=T.MathUtils.smoothstep(y,.035,.18)**1.45;attr.setXYZ(i,x+pin*lagX,y+pin*Math.abs(lagZ)*.08,z+pin*lagZ);}attr.needsUpdate=true;
 }
 function updateBurningHead(time,flight=false){for(const q of tongues){const t=time*8+q.phase;q.g.rotation.x=(flight?-.4:-.12)+.13*Math.sin(t);q.g.rotation.z=.09*Math.cos(t*.83);q.g.scale.y=1+.12*Math.sin(t);}}
 johnny.userData.modelVersion='2.30 CC0 anatomical portrait and tailored body / weighted 66-bone rig';johnny.userData.bodyAnatomy230=bodyAnatomy230;johnny.userData.headPortraitMetrics=portrait206;johnny.userData.comicReference='Annual 17 pages 19, 21, 22, 27, 37; Annual 19 page 11 rear hairstyle; Annual 18 classic uniform';
 return {bones,hands,feet,clavicles,hairBones,armArticulations,jSuit,jWhite,jSkin,jHair,jFlame,jParts,jHuman,jArms,jLegs,jHairRig,jHead,jBurningHead,updateBurningHead,updateHairMotion,updateExpression,facePerformance,root,spine,body,tailoring,garment,flameGarment};
}
export function setJohnnyFlameForm(model,on,flameMaterial){
 for(const o of model.jParts){o.mesh.material=on?flameMaterial:o.m;o.mesh.visible=!!on;}
 for(const o of model.jHuman)o.visible=!on;
 model.jBurningHead.visible=!!on;
}
