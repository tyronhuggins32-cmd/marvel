import {refineNpcSurfaces267,applyNpcMaterial267} from './npc-fidelity267.js?v=267';
// Reference-led Julie Angel, Annual 17 pp. 19–21. Original continuous
// authored anatomy, fitted period clothing, curl sculpture and expressive eyes.
import {JULIE_SCULPT as DATA} from './julie-sculpt214.js?v=214';
import {createJulieBody249,createJulieFace249,julieFacePoint249,julieWardrobe249,JULIE_RIG249} from './julie-anatomy249.js?v=249';
function makeGeo(T,p,indices,col=null){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);
 if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function commonFragment(s){
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',[
 'float lum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));',
 'float lux=dot(outgoingLight,vec3(.2126,.7152,.0722))/max(.007,lum);',
 'float tone=.61+.38*smoothstep(.40,.84,lux)+.16*smoothstep(1.17,1.43,lux);',
 'outgoingLight=mix(outgoingLight,diffuseColor.rgb*tone,.38);','#include <opaque_fragment>'].join('\n'));
}
function bodyMaterial(T,d,layer=0){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:layer===0?.76:layer===4?.53:.88});m.name=layer?'Julie Angel · independent garment shell '+layer:'Julie Angel · continuous human surface';
 m.onBeforeCompile=s=>{
 s.vertexShader='attribute float julieArmWeight;'+(layer?'attribute float julieGarmentMask; varying float jmask;':'')+'varying vec3 jp;varying float ja;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njp=position;ja=julieArmWeight;'+(layer?'jmask=julieGarmentMask;':''));
 s.fragmentShader=(layer?'varying float jmask;':'')+'varying vec3 jp;varying float ja;float ln(float x,float w){return 1.-smoothstep(w*.4,w,abs(x));}\n'+s.fragmentShader.replace('#include <color_fragment>',[
 '#include <color_fragment>',layer?'if(jmask<.52)discard;':'','vec3 p=jp;float y=p.y,x=abs(p.x),z=p.z,arm=smoothstep(.27,.73,ja);',
 'float ay=(y-1.36)*.88233-(x-'+d.shoulder.toFixed(5)+')*.47063;',
 'vec3 skin=vec3(.74,.45,.33),white=vec3(.91,.89,.82),red=vec3(.64,.042,.066),blue=vec3(.028,.19,.34),shoe=vec3(.037,.037,.055),trim=vec3(.86,.87,.82);',
 'float front=smoothstep(.015,.076,z);float shirt=smoothstep(.945,.963,y)*(1.-arm)+arm*smoothstep(-.19,-.172,ay);',
 'float neckline=1.468+.020*smoothstep(.05,.15,x);float collar=(1.-arm)*smoothstep(neckline-.011,neckline+.011,y);shirt*=1.-collar;',
 'float shortMask=(1.-arm)*(1.-smoothstep(.947,.956,y))*smoothstep(.686,.703,y+.022*sin(9.*x));',
 'float sock=(1.-arm)*(1.-smoothstep(.235,.25,y)) * smoothstep(.101,.115,y);',
 'float foot=(1.-arm)*(1.-smoothstep(.103,.115,y));',
 'vec3 col=skin;',
 'float grain=.012*sin(x*490.+y*215.)*sin(z*310.-y*330.);',
 'float shirtFold=.055*sin(y*56.+x*31.+sin(x*32.))*exp(-pow((y-1.02)/.17,2.));',
 'col=mix(col,white*(.97+grain+shirtFold),clamp(shirt,0.,1.));',
 'float band=ln(y-.928,.010)*(1.-arm)*shortMask,hem=ln(y-.714+.022*sin(9.*x),.008)*shortMask,stitched=ln(x-.147,.002)*shortMask;',
 'col=mix(col,red*(.91+grain+.06*sin(y*81.+x*52.)),shortMask);col=mix(col,red*.56,clamp((band+hem)*.70+stitched*.35,0.,1.));',
 'float draw=ln(x-.015-.035*(.915-y),.0035)*smoothstep(.872,.885,y)*(1.-smoothstep(.923,.928,y))*front*shortMask;',
 'col=mix(col,vec3(.96,.63,.50),draw*.94);',
 'float cuff=ln(ay+.172,.009)*arm*shirt,neck=ln(y-neckline+.014,.008)*(1.-arm)*shirt;',
 'col=mix(col,white*.75,clamp(cuff+neck,0.,1.)*.74);col=mix(col,vec3(.10,.13,.17),neck*.60);',
 'col=mix(col,blue*(.87+.12*sin(y*160.+3.*sin(x*85.))+grain),sock);',
 'col=mix(col,shoe,foot);float sole=(1.-smoothstep(.025,.041,y))*foot;',
 'float toe=foot*smoothstep(.105,.140,z);float stripe=foot*ln(x-.12,.018)*smoothstep(.017,.043,y);',
 'float lace=foot*front*smoothstep(.037,.071,y)*ln(sin(z*103.),.16)*ln(x-.145,.030);',
 'col=mix(col,trim,clamp(max(sole,toe*.93)+stripe*.50+lace*.75,0.,1.));',
 'diffuseColor.rgb=col*(1.-.07*exp(-pow((y-.438)/.042,2.))*front*(1.-arm));'
 ].join('\n'));commonFragment(s);};
 m.customProgramCacheKey=()=> 'julieSportswear249-'+layer;return m;
}
function faceMaterial(T,d){
 const m=new T.MeshStandardMaterial({color:0xfff2e9,roughness:.64});m.name='Julie individualized textured facial topology';
 if(typeof document!=='undefined'){
  m.map=new T.TextureLoader().load(new URL('./assets/sharon-face229.webp',import.meta.url).href,t=>{t.colorSpace=T.SRGBColorSpace;m.needsUpdate=true;});
  m.bumpMap=new T.TextureLoader().load(new URL('./assets/sharon-face229-bump.webp',import.meta.url).href,()=>{m.needsUpdate=true;});m.bumpScale=.00036;
 }
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 jp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njp=position;');
  s.fragmentShader='varying vec3 jp;float G(float x,float m,float w){return exp(-pow((x-m)/w,2.));}\n'+s.fragmentShader.replace('#include <color_fragment>',[
   '#include <color_fragment>','vec3 p=jp;float x=abs(p.x),f=smoothstep(.020,.069,p.z);vec3 skin=diffuseColor.rgb;',
   'float cheek=G(x,.065,.023)*G(p.y,-.018,.022)*f;float brow=G(p.y,.043+.004*sin(clamp((x-.038)/.021,-1.,1.)*2.),.0023)*G(x,.038,.020)*f;',
   'skin*=vec3(1.+.025*cheek,1.-.065*cheek,1.-.065*cheek);skin=mix(skin,vec3(.034,.021,.021),brow*.65);',
   'float pore=sin(dot(p,vec3(1533.,2135.,827.)))*sin(dot(p,vec3(831.,1239.,2405.)))*.016;skin=mix(skin,vec3(.74,.45,.33),1.-smoothstep(-.120,-.088,p.y));diffuseColor.rgb=skin*(1.+pore*(1.-smoothstep(.4,2.5,fwidth(p.y*1300.))));'
  ].join('\n'));};m.customProgramCacheKey=()=> 'julieFace249';return m;
}
// Connected volume of tightly curled short dark hair. Varying fringe
// length leaves the brows, eyes and swept little sideburns exposed.
// Broad overlapping curl relief is part of the surface, not a cap of beads.
function hairGeo(T,mobile){
 const n=mobile?112:144,rows=mobile?58:76,p=[],ix=[],cols=[];
 const dark=new T.Color(0x171723),gloss=new T.Color(0x403745),deep=new T.Color(0x111019);
 for(let j=0;j<=rows;j++){
  const t=j/rows;
  for(let k=0;k<n;k++){
   const a=k/n*Math.PI*2,front=Math.max(0,Math.cos(a)),rear=Math.max(0,-Math.cos(a)),side=Math.abs(Math.sin(a));
   const end=2.03-.47*front+.18*rear+.035*side+.074*Math.sin(a*9+.6)+.028*Math.sin(a*23);
   const phi=.008+(end-.008)*t,s=Math.sin(phi),co=Math.cos(phi);
   const curlA=Math.sin(a*38+phi*19+1.1*Math.sin(phi*21)),curlB=Math.sin(phi*43-a*18+1.3*Math.cos(a*14));
   const curl=Math.pow(Math.max(0,curlA*curlB),1.8);
   const ridge=.0052*curl+.0034*Math.cos(a*52-phi*22)*Math.cos(a*13+phi*48);
   const puff=.0045*Math.sin(a*7+phi*5)*Math.sin(phi)+.0025*Math.sin(phi*18+a*12);
   const r=1+(ridge+puff)*Math.min(1,s*3)/.14;
   const xx=.128*s*Math.sin(a)*r,yy=.046+.139*co+r*.0030*Math.sin(a*13+phi*32)*s,zz=-.010+.128*s*Math.cos(a)*r;
   p.push(xx,yy,zz);
   const v=.18+.21*curl+.09*Math.sin(a*46+phi*31)+.06*Math.sin(a*37-phi*42);
   const shade=dark.clone().lerp(gloss,Math.max(0,v)*(.8+.2*Math.sin(phi))).lerp(deep,Math.max(0,-ridge)*18);
   cols.push(shade.r,shade.g,shade.b);
  }
 }
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;ix.push(a,a+n,b,b,a+n,b+n);}
 return makeGeo(T,p,ix,cols);
}
export function createJulieAngel214(T,parent,{mobile=false}={}){
 const d=DATA.shape,bodyGeo=createJulieBody249(T),faceGeo=createJulieFace249(T),R=JULIE_RIG249;
 const actor=new T.Group();actor.name='Julie Angel — reference sculpt';parent.add(actor);
 const body=new T.Group();body.name='Julie articulated pose';actor.add(body);
 const spine=new T.Bone();spine.name='Julie pelvis/spine';body.add(spine);
 const head=new T.Bone();head.name='Julie neck/head';head.position.set(0,R.headY,0);spine.add(head);
 const arms=[],legs=[],bones=[spine,head];
 for(const s of [-1,1]){const arm=new T.Bone();arm.name='Julie upper arm';arm.position.set(s*d.shoulder,1.36,0);spine.add(arm);arm.rotation.z=s*.49;const fore=new T.Bone();fore.name='Julie elbow';fore.position.y=-R.upper;arm.add(fore);const wrist=new T.Bone();wrist.name='Julie wrist';wrist.position.y=-R.lower;fore.add(wrist);arms.push({arm,fore,wrist,s});bones.push(arm,fore);}
 for(const s of [-1,1]){const leg=new T.Bone();leg.name='Julie thigh';leg.position.set(s*d.hip*.57,.82,0);spine.add(leg);leg.rotation.z=s*.07;const knee=new T.Bone();knee.name='Julie knee';knee.position.y=-.39;leg.add(knee);const foot=new T.Bone();foot.name='Julie ankle';foot.position.y=-.38;knee.add(foot);legs.push({leg,knee,foot,s});bones.push(leg,knee,foot);}
 for(const a of arms)bones.push(a.wrist);
 const mark=(o,n,shadow=true)=>{o.name=n;o.castShadow=shadow;o.receiveShadow=true;o.userData.sculptedSurface=true;return o;};
 const skin=mark(new T.SkinnedMesh(bodyGeo,bodyMaterial(T,d)),'Connected Julie Angel anatomy');
 skin.frustumCulled=false;body.add(skin);body.updateWorldMatrix(true,true);const skeleton=new T.Skeleton(bones);skin.bind(skeleton);
 const wardrobe=[1,2,3,4].map(kind=>{const g=julieWardrobe249(T,bodyGeo,kind),m=mark(new T.SkinnedMesh(g,bodyMaterial(T,d,kind)),['','Fitted cotton top','Tailored red track shorts','Ribbed blue socks','Separate tennis shoes'][kind]);m.frustumCulled=false;body.add(m);body.updateWorldMatrix(true,true);m.bind(skeleton,skin.bindMatrix.clone());return m;});
 for(const a of arms)a.arm.rotation.z=0;for(const l of legs)l.leg.rotation.z=0;
 const face=mark(new T.Mesh(faceGeo,faceMaterial(T,d)),'Sculpted Julie face');head.add(face);

 const afro=hairGeo(T,mobile),hair=mark(new T.Mesh(afro,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.68,side:T.DoubleSide})),'Short black shaped curl volume');head.add(hair);

 const eyes=[-1,1].map(side=>{
  const geo=new T.SphereGeometry(1,32,20),p=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);uv.setXY(i,.704+x*.289,.704+y*.289);}
  const m=mark(new T.Mesh(geo,new T.MeshPhysicalMaterial({color:0xdeddda,roughness:.28,clearcoat:.42,clearcoatRoughness:.17})),'Natural inset eyeball',false);
  m.position.set(...julieFacePoint249(side*.0414,.022,.0738));m.scale.set(.0209*.866,.0202*.885,.020*.87);
  m.userData.originalScale=m.scale.clone();
  if(typeof document!=='undefined')m.material.map=new T.TextureLoader().load(new URL('./assets/sharon-iris229.webp',import.meta.url).href,t=>{t.colorSpace=T.SRGBColorSpace;m.material.needsUpdate=true;});
  head.add(m);return m;
 });
 body.updateWorldMatrix(true,true);skeleton.update();
 let t=0,carryBlend=0,walkBlend=0,blinkAt=3.2;
 function poseJulie({dt=0,carry=false,walk=0,talking=false,playerPosition=null}={}){
  dt=Math.max(0,Math.min(.1,Number(dt)||0));t+=dt;
  carryBlend+=(Number(carry)-carryBlend)*(1-Math.exp(-dt*10));
  walkBlend+=(Math.min(1,Math.abs(walk))-walkBlend)*(1-Math.exp(-dt*9));
  const b=carryBlend;
  body.position.y=.012*Math.sin(t*2.1)*(1-b);
  // Torso settles across Johnny’s arms rather than dangling vertically.
  body.rotation.z=-1.02*b;
  body.rotation.x=.09*b;
  head.rotation.x=.055*Math.sin(t*1.15)*(1-b)-.12*b;
  head.rotation.z=.30*b+.025*Math.sin(t*1.4)*(1-b);
  head.rotation.y=.07*Math.sin(t*.9)*(1-b)+.21*b;
  for(const {arm,fore,wrist,s} of arms){
   const wave=talking&&s===1?-.45-.13*Math.sin(t*3.4):.06*Math.sin(t*1.7+s);
   arm.rotation.z=s*(.055+.15*b);
   arm.rotation.x=wave*(1-b)+(-.77-.12*s)*b+s*.22*Math.sin(t*7)*walkBlend;
   fore.rotation.x=-.13-1.16*b-(talking&&s===1?.4:.07)*(1-b);wrist.rotation.x=(.045*Math.sin(t*2.1+s)+.12*(talking&&s===1?1:0))*(1-b)-.06*b;wrist.rotation.z=s*.025*Math.sin(t*1.3)*(1-b);
  }
  for(const {leg,knee,foot,s} of legs){const phase=t*7+s*Math.PI/2;
   leg.rotation.z=s*(.028+.055*b);leg.rotation.x=(-1.1+.12*s)*b+.31*Math.sin(phase)*walkBlend*(1-b);
   knee.rotation.x=1.31*b+Math.max(0,-.36*Math.sin(phase))*walkBlend*(1-b);
   foot.rotation.x=-.12*b-.08*Math.sin(phase)*walkBlend*(1-b);
  }
  if(t>blinkAt+.2)blinkAt=t+3.6+.5*Math.sin(t*.6);
  const eyeF=1-.94*Math.max(0,1-Math.abs(t-blinkAt)/.105);for(const eye of eyes)eye.scale.y=eye.userData.originalScale.y*eyeF;face.morphTargetInfluences[0]=talking?(Math.sin(t*8)*.5+.5)*.65:.06*Math.sin(t*2.2)**2;face.morphTargetInfluences[1]=talking?.32+.18*Math.sin(t*2.1):.06;
 }
 refineNpcSurfaces267(actor,'surface');applyNpcMaterial267(hair.material,'hair');poseJulie({dt:.03});
 return {actor,body,skin,head,hair,eyes,skeleton,bones,arms,legs,poseJulie,metrics:()=>({bodyVertices:bodyGeo.attributes.position.count,faceVertices:faceGeo.attributes.position.count,hairVertices:afro.attributes.position.count,bones:bones.length,garments:wardrobe.length,carryBlend})};
}
