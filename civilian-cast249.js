// Five generic civilian archetypes, connected anatomical skinning and fitted
// costume relief. Reuses the existing authorized sculpt library; no new
// collision, AI, animation controller or prop/gameplay behaviour.
import {COUNTY_PEOPLE_DATA as DATA} from './county-people-data207.js?v=214';
import {createCivilianRelief249} from './civilian-relief249.js?v=249';
import {createCivilianHeadGeometry250,createCivilianSkin250,createCivilianEyeGeometry250,createCivilianEyeMaterial250} from './civilian-face250.js?v=250';
import {attachNpcHeadLod252} from './npc-head-lod252.js?v=252';
import {createCivilianBody251,civilianGarmentMaterial251,CIVILIAN_BODY251_RIG} from './civilian-body251.js?v=252';
import {createGenericMale253} from './civilian-male253.js?v=253';
const MAP=[0,3,5,1,5],HAIR=[0,3,5,2,5];
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function rgb(T,x){const c=new T.Color(x);return 'vec3('+[c.r,c.g,c.b].map(q=>q.toFixed(6)).join(',')+')';}
function decode(T,d){
 const g=new T.BufferGeometry(),r=new Int16Array(bytes(d.p).buffer),p=Float32Array.from(r,x=>x/16000);
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.Uint16BufferAttribute(new Uint16Array(bytes(d.i).buffer),1));
 if(d.j){g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bytes(d.j),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(Float32Array.from(bytes(d.w),x=>x/255),4));}g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function makeGeo(T,p,indices,col=null){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);
 if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingBox();return g;
}
function ink(T,skinned=false){
 const m=new T.MeshBasicMaterial({color:0x201923,side:T.BackSide});
 m.onBeforeCompile=s=>s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed += normalize(normal) * 0.00145;');
 m.customProgramCacheKey=()=>skinned?'countySkinInk207':'countySurfaceInk207';return m;
}
function commonFragment(s){
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',[
 'float lum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));',
 'float lux=dot(outgoingLight,vec3(.2126,.7152,.0722))/max(.007,lum);',
 'float tone=.64+.32*smoothstep(.45,.78,lux)+.18*smoothstep(1.19,1.47,lux);',
 'outgoingLight=mix(outgoingLight,diffuseColor.rgb*tone,.39);','#include <opaque_fragment>'].join('\n'));
}
function hairMaterial(T,i,style){
 const m=new T.MeshStandardMaterial({color:style[2],roughness:.9});
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 cp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncp=position;');
  s.fragmentShader='varying vec3 cp;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat theta=atan(cp.x,cp.z+.018);float flow=theta*28.+cp.y*82.+sin(theta*2.+cp.y*18.)*3.;float wave=sin(flow);float fine=sin(flow*2.9+.7);float inkLine=smoothstep(.70,.96,wave);float fade=1.-smoothstep(.8,3.1,fwidth(flow*2.9));diffuseColor.rgb*=.94+.075*wave+.025*fine*fade-.10*inkLine;');commonFragment(s);
 };m.customProgramCacheKey=()=> 'civilian-hair249-'+i+'-'+style[2];return m;
}
// Surface-fitted hair cap. Ray samples place the strands beyond the
// actual remeshed skull instead of assuming an ellipsoidal cranium.
function scalpGeo(T,i,d,g,shortBob=false){
 const n=72,rows=36,p=[],ix=[],arr=g.attributes.position,idx=g.index.array;
 const bins=Array.from({length:90},()=>[]),bin=y=>Math.max(0,Math.min(89,Math.floor((y+.18)*220)));
 for(let j=0;j<idx.length;j+=3){
  const lo=Math.min(arr.getY(idx[j]),arr.getY(idx[j+1]),arr.getY(idx[j+2])),hi=Math.max(arr.getY(idx[j]),arr.getY(idx[j+1]),arr.getY(idx[j+2]));
  for(let k=bin(lo);k<=bin(hi);k++)bins[k].push(j);
 }
 const ray=new T.Ray(new T.Vector3(),new T.Vector3()),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3();
 function radius(y,x,z){ray.origin.set(x*.36,y,z*.36);ray.direction.set(-x,0,-z);let out=-Infinity;for(const k of bins[bin(y)]){a.fromBufferAttribute(arr,idx[k]);b.fromBufferAttribute(arr,idx[k+1]);c.fromBufferAttribute(arr,idx[k+2]);if(ray.intersectTriangle(a,b,c,false,hit))out=Math.max(out,hit.x*x+hit.z*z);}return Number.isFinite(out)?Math.max(0,out):0;}
 for(let j=0;j<=rows;j++)for(let k=0;k<n;k++){
  const t=k/n*Math.PI*2,co=Math.cos(t),si=Math.sin(t),front=Math.max(0,co),rear=Math.max(0,-co),side=Math.abs(si);
  let top=.180+(i===0?.007:i===5?.005:0),bottom=.022+.073*front-.068*rear;
  if(i===0)bottom+=front*(.018*Math.sin(t*3+.9)-.011)-.023*front*Math.exp(-Math.pow((t-.36)/.42,2));
  if(i===1)bottom=.025+.048*front-.058*rear;
  if(i===2){top=.072+.042*rear-.055*front;bottom=-.026-.025*rear+.022*front+.061*Math.pow(side,4)*(1-.35*front);}
  if(i===3)bottom+=.037*front+.013*front*Math.sin(t*3-.4);
  if(i===4)bottom=.022+.070*front-.062*rear;
  if(i===5)bottom=.012+.082*front-(shortBob?.093:.171)*rear-(shortBob?.053:.092)*side*(1-front*.75);
  const f=j/rows,y=top+(bottom-top)*f;
  let r=radius(Math.min(.173,y),si,co);
  let rise=i===0?.016:i===5?.016:i===3?.012:i===2?.0042:.007;
  if(i!==2&&y>.165){const tTop=clamp01((top-y)/(top-.165));r=radius(.165,si,co)*Math.sqrt(tTop*(2-tTop));}
  let r2=r+rise*(.35+.65*Math.sin(Math.PI*clamp01(f*.96+.02)));if(i!==2&&y>.165){const cap=clamp01((top-y)/(top-.165));r2=r+rise*.52*Math.sqrt(cap);}
  if(i===2){r2=r+rise*(.08+.92*Math.sin(Math.PI*clamp01(f)));if(front>.50)r2-=.012*smoothHair249(front); } // cropped fringe blends into the receding scalp
  if(i===5&&y<-.065){r2=Math.max(r2,.091+side*.017-.018*rear);}
  if(i!==5&&side>.80&&y>-.041&&y<.046)r2=Math.min(r2,d.head*(1.025+.015*rear));
  if(i!==2&&f===0)r2=.001;
  const wave=Math.sin(t*(i===0?6:i===5?10:12)+f*6+1.9*Math.sin(t*2+f*4));
  const waveWeight=Math.sin(Math.PI*clamp01(f*.96+.02));r2+=(i===0?.0082:i===5?.0069:i===2?.0014:.0041)*wave*waveWeight+(i===2?.0006:.0014)*Math.sin(t*28+f*18)*waveWeight;
  let yy=y;if(i===0)yy+=.009*waveWeight*front*Math.cos(t-.4);if(i===5)yy+=.004*wave*waveWeight;
  // Keep groom strands outside the remapped anatomical surface even at
  // valleys: no skin pinholes through the dark or blond hair shell.
  if(i!==2&&f>.008&&f<.999){const surface=radius(yy,si,co);if(surface>0)r2=Math.max(r2,surface+.0025);}
  p.push(si*r2,yy,co*r2);
 }
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;ix.push(a,a+n,b,b,a+n,b+n);}
 return makeGeo(T,p,ix);
}
function clamp01(v){return Math.max(0,Math.min(1,v));}
function smoothHair249(v){const t=clamp01((v-.50)/.32);return t*t*(3-2*t);}
function bodyMaterial(T,i,d,style,attilan){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.84,metalness:0});m.name=style[0]+' tailored fabric and skin';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 cp; varying float ca;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncp=position;vec4 a=step(vec4(1.5),skinIndex)*(1.-step(vec4(5.5),skinIndex));ca=dot(a,skinWeight);');
  const ls=[
   '#include <color_fragment>',
   'vec3 p=cp;float x=abs(p.x),y=p.y,z=p.z,front=smoothstep(.024,.105,z),arm=smoothstep(.22,.72,ca);',
   'float ax=x-'+d.shoulder.toFixed(4)+',ay=(y-1.36)*.88233-ax*.47063;',
   'vec3 skin='+rgb(T,style[1])+',shirt='+rgb(T,style[3])+',pants='+rgb(T,style[4])+',boot='+rgb(T,style[5])+',trim='+rgb(T,style[8])+',dark='+rgb(T,style[9])+';',
   'float twill=sin(p.x*380.+p.z*240.)*sin(p.y*440.+p.z*160.);float grain=twill*.018;',
   'float folds=sin(y*35.+x*26.+sin(z*24.)*.20)*.018;float upper=clamp(smoothstep(.913,.946,y)*(1.-arm)+arm,0.,1.);',
   'vec3 col=mix(pants*(.98+grain+folds),shirt*(.98+grain+folds),upper);',
   'float sleeve='+[-.29,-.41,-.22,-.34,-.25][i].toFixed(4)+';',
   'float forearm=(1.-smoothstep(sleeve-.004,sleeve+.004,ay))*arm;',
   'float neck=smoothstep(1.456,1.49,y)*(1.-arm);',
   'float collarHole=front*(1.-smoothstep(.027+.12*max(0.,y-1.35),.041+.12*max(0.,y-1.35),x))*smoothstep(1.37,1.42,y)*(1.-arm);',
   'float collar=L(y-(1.435-.23*x),.010)*front*smoothstep(.024,.039,x)*(1.-smoothstep(.10,.14,x))*(1.-arm);',
   'float cuff=L(ay-sleeve-.019,.010)*arm;',
   'float belt=L(y-.946,.018)*(1.-arm);col=mix(col,dark,belt*.95);',
   'float sideseam=L(abs(p.x)-'+(d.hip*.82).toFixed(4)+',.004)*smoothstep(.19,.36,y)*(1.-smoothstep(.74,.91,y))*(1.-arm);col=mix(col,pants*.69,sideseam*.52);',
   'float placket=L(x,.0042)*front*smoothstep(.98,1.05,y)*(1.-smoothstep(1.37,1.42,y))*(1.-arm);col=mix(col,dark,placket*.72);',
  ];
  if(attilan)ls.push('float panel=L(y-(1.24+.28*x),.013)*upper*(1.-arm)*smoothstep(.045,.09,x);col=mix(col,trim,panel*.72);float cuffline=L(ay-sleeve-.034,.005)*arm;col=mix(col,trim,cuffline*.90);');
  if(i===1||i===3)ls.push('float lapel=L(x-(.037+.26*max(0.,y-1.23)),.009)*front*upper*(1.-arm);col=mix(col,dark,lapel*.88);');
  if(i===2||i===4)ls.push('float seam=L(x-(.066+.04*sin((y-.94)*5.)),.0045)*front*upper*(1.-arm);col=mix(col,dark,seam*.46);');
  ls.push('col=mix(col,trim,clamp(collar*.63+cuff*.60,0.,1.));','col=mix(col,skin,max(max(forearm,neck),collarHole));','float bootMask=(1.-smoothstep(.122,.138,y))*(1.-arm),sole=(1.-smoothstep(.020,.032,y))*bootMask;col=mix(col,boot,bootMask);col=mix(col,boot*.45,sole);','float knuckle=L(y-.122,.003)*bootMask;col=mix(col,boot*.65,knuckle*.55);float welt=L(y-.033,.003)*bootMask;col=mix(col,trim,welt*.22);','diffuseColor.rgb*=col;');
  s.fragmentShader='varying vec3 cp; varying float ca;\nfloat L(float t,float w){return 1.-smoothstep(w,w+.003,abs(t));}\n'+s.fragmentShader.replace('#include <color_fragment>',ls.join('\n'));commonFragment(s);
 };
 m.customProgramCacheKey=()=>`civilian-body249-${i}-${attilan}-${style[1]}-${style[3]}-${style[4]}`;return m;
}
const caches=new WeakMap();
function template(T,d,attilan){
 const i=((Math.floor(Number(d.style)||0)%5)+5)%5,key=JSON.stringify([i,d.skin,d.shirt,d.pants,d.hair,attilan]),k=MAP[i];let c=caches.get(T);if(!c)caches.set(T,c=new Map());if(c.has(key))return c.get(key);
 const raw=DATA[k],pilot=i===2||i===4,anatomy=pilot?createCivilianBody251(T,i):null,shape=pilot?{...raw.shape,shoulder:CIVILIAN_BODY251_RIG.shoulder,hip:CIVILIAN_BODY251_RIG.hip/.57,chest:i===2?.162:.166,belly:i===2?.147:.149}:raw.shape,head=createCivilianHeadGeometry250(T,i),role=['Broad collared worker','Blue formal jacket','Red tailored blouse','Olive older resident','Gold tailored blouse'][i];
 // Maintain the clothing, skin and hair palette from the replaced models.
 // Attilan ceremonial contrast is confined to narrow trim and fasteners.
 const trim=new T.Color(d.shirt).lerp(new T.Color(attilan?0xd5be83:0xb5a592),.31).getHex(),dark=new T.Color(d.shirt).multiplyScalar(.62).getHex();
 const style=[role,d.skin,d.hair,d.shirt,d.pants,0x302b2b,[0x59412d,0x697988,0x544234,0x716a5f,0x5d7982][i],null,trim,dark];
 const male=pilot?null:createGenericMale253(T,i,style,attilan),body=anatomy?.body||male?.body||decode(T,raw.body);
 const wardrobe=createCivilianRelief249(T,anatomy?.proxy||male?.proxy||body,i,shape,style,attilan),wardrobeMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.83});wardrobeMat.onBeforeCompile=commonFragment;wardrobeMat.customProgramCacheKey=()=> 'civilian-relief249';
 const out={i,pilot,male,shape,style,body,head,wardrobe,wardrobeMat,garments:anatomy?.layers.map((g,k)=>({g,mat:civilianGarmentMaterial251(T,k,style,attilan,i)}))||male?.pieces||[],bodyMat:bodyMaterial(T,i,shape,style,attilan),faceMat:createCivilianSkin250(T,i,style),hair:i===3?null:scalpGeo(T,HAIR[i],shape,head,i===4),hairMat:hairMaterial(T,i,style),skinInk:ink(T,true),headInk:ink(T,false),eyeMat:createCivilianEyeMaterial250(T,i,style),eyes:[-1,1].map(s=>createCivilianEyeGeometry250(T,i,s))};c.set(key,out);return out;
}
function mark(o,name){o.name=name;o.userData.sculptedSurface=true;o.userData.annualCharacter=true;o.castShadow=true;o.receiveShadow=true;return o;}
export function createCivilian249(T,parent,d,attilan=false){
 const t=template(T,d,attilan),i=t.i,shape=t.shape,style=t.style;
 const root=new T.Group();root.name=style[0];parent.add(root);root.scale.set(d.w,d.h,d.w);
 const pivot=new T.Bone();pivot.name='Civilian pelvis and torso';root.add(pivot);
 const head=new T.Bone();head.name='Civilian articulated head';head.position.set(0,1.61,0);pivot.add(head);
 const arms=[],legs=[],bones=[pivot,head];
 for(let s of [-1,1]){const arm=new T.Bone();arm.position.set(s*shape.shoulder,1.36,0);pivot.add(arm);arm.rotation.z=s*.49;const elbow=new T.Bone();elbow.position.y=-(t.pilot?CIVILIAN_BODY251_RIG.upper:.266);arm.add(elbow);arms.push({arm,elbow});bones.push(arm,elbow);}
 for(let s of [-1,1]){const leg=new T.Bone();leg.position.set(s*shape.hip*.57,.82,0);pivot.add(leg);leg.rotation.z=s*.07;const knee=new T.Bone();knee.position.y=-.39;leg.add(knee);const foot=new T.Bone();foot.position.y=-.38;knee.add(foot);legs.push({leg,knee,foot});bones.push(leg,knee,foot);}
 const mesh=mark(new T.SkinnedMesh(t.body,t.bodyMat),'Connected civilian sculpt');mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.35);root.add(mesh);root.updateWorldMatrix(true,true);const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);
 const outline=mark(new T.SkinnedMesh(t.body,t.skinInk),'Articulated silhouette');outline.boundingSphere=new T.Sphere(new T.Vector3(0,.90,0),1.35);outline.castShadow=outline.receiveShadow=false;root.add(outline);root.updateWorldMatrix(true,true);outline.bind(skeleton,mesh.bindMatrix);
 if(t.male){mesh.visible=false;mesh.castShadow=false;outline.visible=false;}
 const garments=t.garments.map(({g,mat,kind})=>{const m=mark(new T.SkinnedMesh(g,mat),g.userData.layer||mat.name||kind);m.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.40);m.castShadow=!!t.male;root.add(m);root.updateWorldMatrix(true,true);m.bind(skeleton,mesh.bindMatrix);return m;});
 const wardrobe=mark(new T.SkinnedMesh(t.wardrobe,t.wardrobeMat),'Fitted collar and cloth relief');wardrobe.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.35);wardrobe.castShadow=false;root.add(wardrobe);root.updateWorldMatrix(true,true);wardrobe.bind(skeleton,mesh.bindMatrix);
 for(const a of arms)a.arm.rotation.z=0;for(const l of legs)l.leg.rotation.z=0;
 head.scale.set(i===0?.96:.93,.94,i===0?.97:.94);
 const face=mark(new T.Mesh(t.head,t.faceMat),'Textured individualized anatomical face with eyelids and ears');head.add(face);
 attachNpcHeadLod252(T,head,face,{mobile:typeof window!=='undefined'&&Math.min(window.innerWidth,window.innerHeight)<520});
 const hair=t.hair?mark(new T.Mesh(t.hair,t.hairMat),'Surface-fitted sculpted hair'):null;if(hair){head.add(hair);const hairInk=mark(new T.Mesh(t.hair,t.headInk),'Hair contour');hairInk.castShadow=hairInk.receiveShadow=false;head.add(hairInk);}
 const eyes=t.eyes.map(({geometry,pivot})=>{const eye=mark(new T.Mesh(geometry,t.eyeMat),'Seated ocular globe and iris');eye.position.set(...pivot);head.add(eye);eye.castShadow=false;return eye;});
 root.updateWorldMatrix(true,true);skeleton.update();
 let age=(i+1)*.27,next=2.8+i*.21;
 function updateArt(dt=0){age+=Math.min(.10,Math.max(0,dt));const q=Math.abs(age-next);if(age>next+.20)next=age+3.5+.8*Math.sin(age*1.17);const blink=Math.max(0,1-q/.115),f=1-.91*blink;face.morphTargetInfluences[0]=blink;face.morphTargetInfluences[1]=.12+.14*Math.sin(age*.42+i);face.morphTargetInfluences[2]=.16+.13*Math.cos(age*.56+i*.4);for(const eye of eyes){eye.scale.y=f;eye.rotation.y=.075*Math.sin(age*.53+i);eye.rotation.x=.035*Math.cos(age*.63+i);}}
 return {root,head,arms,legs,mesh,wardrobe,garments,skeleton,face,hair,eyes,index:i,role:style[0],updateArt,metrics:()=>({role:style[0],attilan,palette:[d.shirt,d.pants,d.hair,d.skin],bodyVertices:t.body.attributes.position.count,anatomy251:t.pilot,anatomy253:!!t.male,sourceRole253:t.male?.sourceRole??null,garmentVertices:garments.map(m=>m.geometry.attributes.position.count),faceVertices:t.head.attributes.position.count,wardrobeVertices:t.wardrobe.attributes.position.count,bones:bones.length,connected:true,finite:bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)),eyes:eyes.map(e=>e.scale.y)})};
}

// Art-only mount for the three existing wedding rescue guests. Their owner
// group still follows the original gameplay transform/timing; this child rig
// lies face-up along the old Z axis and stands over the same foot anchor.
export function mountRescuedCivilian249(T,victim,index){
 const i=((index%3)+3)%3,palette=[0x813c92,0x31876d,0xdaa83a],d={shirt:palette[i],pants:0x33465c,skin:0xe4b18e,hair:[0x29232b,0x775139,0xd6b35e][i],w:[.88,.94,.88][i],h:[.94,.98,.96][i],style:[2,1,4][i]};
 const rig=createCivilian249(T,victim,d,true),r=rig.root;
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 function update(dt=0,escape=0){
  const angle=Math.max(0,Math.min(Math.PI/2,-victim.rotation.x)),u=angle/(Math.PI/2),rise=Math.sin(Math.PI*u),settle=smooth((escape-.72)/.80);
  // Fixed quarter-turn means the preceding victim rotation can move the
  // new anatomy from face-up to upright. The local visual clearance eases
  // the intermediate foot arc above the floor and is zeroed at standing.
  r.rotation.set(Math.PI/2,Math.PI*(1-settle),0,'XYZ');
  const predicted=victim.position.y-.88*Math.sin(angle)-.10*Math.cos(angle),lift=Math.max(0,.004-predicted);
  r.position.set(0,lift*Math.cos(angle),-.88+lift*Math.sin(angle));
  for(let j=0;j<2;j++){
   const s=j?1:-1,a=rig.arms[j],l=rig.legs[j];
   a.arm.rotation.set(-(.10+.19*rise)*(1-settle),0,s*(.095+.16*rise)*(1-settle));
   a.elbow.rotation.x=-(.20+.38*rise)*(1-settle);l.leg.rotation.x=-.06*(1-u)-.22*rise;l.knee.rotation.x=.12*(1-u)+.39*rise;l.foot.rotation.x=-l.leg.rotation.x-l.knee.rotation.x;
  }
  rig.head.rotation.x=-.055*(1-u)+.10*rise;rig.head.rotation.y=.08*(1-u)*(i===1?-1:1);rig.updateArt(dt);
 }
 victim.userData.rescueArt249={rig,update};update(0,0);return victim.userData.rescueArt249;
}
