// Original reference-led Ben Grimm, Annual 17 pp. 21, 22, 25, 32, 33, 36.
// Continuous fused anatomy, weighted rocky silhouette, individually sculpted
// brow, jaw, knuckles and toes. No scans or comic images are shipped.
import { THING_SCULPT } from './thing-sculpt-data.js?v=191';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function geometry(T,data){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(bytes(data.p).buffer),n=>n/10000),3));
 g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(data.i).buffer),1));
 if(data.c)g.setAttribute('color',new T.BufferAttribute(bytes(data.c),3,true));
 if(data.j){g.setAttribute('skinIndex',new T.BufferAttribute(Uint16Array.from(bytes(data.j)),4));g.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(bytes(data.w),n=>n/255),4));}
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function tag(o,name){o.name=name;o.userData.sculptedSurface=true;o.userData.annualCharacter=true;o.castShadow=true;o.receiveShadow=true;return o;}
function material(T,c,roughness=.84,vertexColors=false){return new T.MeshStandardMaterial({color:c,roughness,vertexColors});}
function stoneMaterial(T,face=false){
 const m=material(T,0xffffff,.93);
 // 3D seeded cells avoid repeated UV atlas seams. Large irregular orange
 // plates with dark narrow ink contours, a warm bevel and tiny directional
 // height relief. The rest-space pattern follows the deforming rig.
 m.onBeforeCompile=s=>{
  const source=face?'position':'benRestPosition';
  s.vertexShader=(face?'':'attribute vec3 benRestPosition; attribute float benSuit; varying float benCloth;\n')+'varying vec3 benRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbenRest='+source+';'+(face?'':'benCloth=benSuit;'));
  s.fragmentShader='varying vec3 benRest;\n'+(face?'':'varying float benCloth;\n')+`
   vec3 benHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
   float benBell(float x,float mu,float w){float q=(x-mu)/w;return exp(-q*q);}
   vec3 benStone(vec3 p) {
    vec3 cell=floor(p),f=fract(p);float d1=99.,d2=99.,tone=0.;
    for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
     vec3 c=vec3(float(x),float(y),float(z)),h=benHash(cell+c);
     vec3 r=c+.13+.74*h-f;float d=dot(r,r);
     if(d<d1){d2=d1;d1=d;tone=h.x;}else if(d<d2)d2=d;
    }
    return vec3(sqrt(d2)-sqrt(d1),tone,sqrt(d1));
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 q=benRest;
    vec3 uv=q*${face?'15.5':'10.0'}+vec3(.34,.71,.21);
    uv+=.09*sin(uv.yzx*2.7)+.035*sin(uv.zxy*8.);
    vec3 cells=benStone(uv);
    float edge=cells.x;
    float plate=smoothstep(.016,.058,edge),rim=smoothstep(.018,.055,edge)*(1.-smoothstep(.062,.135,edge));
    float grit=.98+.02*sin(dot(q,vec3(263.,171.,127.)))*cos(dot(q,vec3(199.,227.,169.)));
    vec3 base=mix(vec3(.66,.22,.025),vec3(.98,.48,.075),cells.y);
    vec3 stoneInk=vec3(.035,.009,.003);
    vec3 stone=mix(stoneInk,base*grit,plate);
    stone+=vec3(.10,.047,.008)*rim*plate;
    ${face?`float front=smoothstep(.12,.19,q.z);
     float mouth=benBell(q.y,-.134+.010*pow(abs(q.x)/.19,2.),.006)*benBell(q.x,0.,.154)*front;
     float corners=benBell(abs(q.x),.155,.01)*benBell(q.y,-.129,.012)*front;
     float nostril=benBell(abs(q.x),.043,.014)*benBell(q.y,-.083,.007)*front;
     stone=mix(stone,stoneInk,max(mouth*.93,max(corners*.82,nostril*.84))); `:`if(benCloth>.50&&q.y>.735&&q.y<1.035)stone=mix(vec3(.008,.025,.065),vec3(.91,.93,.90),smoothstep(.963,.968,q.y));`}
    diffuseColor.rgb*=stone;
    float benRelief=plate*.0055+rim*.002;
   `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 bx=dFdx(-vViewPosition),by=dFdy(-vViewPosition);
    vec3 b1=cross(by,normal),b2=cross(normal,bx);
    float determinant=dot(bx,b1);
    vec3 gradient=sign(determinant)*(dFdx(benRelief)*b1+dFdy(benRelief)*b2);
    normal=normalize(normal*max(.00001,abs(determinant))-gradient);
   `);
 };
 m.customProgramCacheKey=()=>face?'thing-191-head-stone':'thing-191-body-stone';return m;
}
function shortsMaterial(T,blue){
 const m=blue||material(T,0xffffff,.81);
 // Material instance is intentionally shared with the game's Ben cloth
 // simulation. Art mask prevents stone upper thighs or hands painting blue.
 m.color.set(0xffffff);m.roughness=.81;
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 benRestPosition; attribute float benSuit; varying vec3 benRest; varying float benCloth;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbenRest=benRestPosition;benCloth=benSuit;');
  s.fragmentShader='varying vec3 benRest; varying float benCloth;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    if(benCloth<.50||benRest.y<.735||benRest.y>1.035)discard;
    vec3 q=benRest;float y=q.y,ax=abs(q.x);
    float highlight=smoothstep(.05,.31,ax)*.48+.17*smoothstep(.03,.22,q.z);
    float fold=.93+.055*sin(y*90.+ax*26.)+.015*sin(y*197.+q.z*150.);
    float band=smoothstep(.963,.966,y),hem=1.-smoothstep(.737,.753,y);
    vec3 col=mix(vec3(.004,.014,.043),vec3(.019,.10,.255),highlight)*fold;
    col=mix(col,vec3(.008,.015,.032),hem*.72);
    col=mix(col,vec3(.90,.92,.89),band);
    diffuseColor.rgb*=col;
   `);
 };
 m.customProgramCacheKey=()=>'thing-191-blue-trunks-white-belt';
 return m;
}
function subsetCloth(T,base){
 const p=base.attributes.position,n=base.attributes.normal,j=base.attributes.skinIndex,w=base.attributes.skinWeight,mask=base.attributes.benSuit;const src=base.index.array;
 const ids=[],mapping=new Map(),pos=[],rest=[],norm=[],idx=[],wt=[],blend=[];
 function add(old){
  if(mapping.has(old))return mapping.get(old);
  const i=mapping.size;mapping.set(old,i);
  let x=p.getX(old),y=p.getY(old),z=p.getZ(old),nx=n.getX(old),ny=n.getY(old),nz=n.getZ(old);const gap=.010;
  rest.push(x,y,z);pos.push(x+nx*gap,y+ny*gap,z+nz*gap);norm.push(nx,ny,nz);blend.push(mask.getX(old));
  for(let k=0;k<4;k++){idx.push(j.array[old*4+k]);wt.push(w.array[old*4+k]);}
  return i;
 }
 const potential=i=>p.getY(i)>.70&&p.getY(i)<1.07&&mask.getX(i)>.35;
 for(let i=0;i<src.length;i+=3){let a=src[i],b=src[i+1],c=src[i+2];if(potential(a)||potential(b)||potential(c))ids.push(add(a),add(b),add(c));}
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('benRestPosition',new T.Float32BufferAttribute(rest,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(idx,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(wt,4));g.setAttribute('benSuit',new T.Float32BufferAttribute(blend,1));g.setIndex(ids);g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function createThing191(T,body,blue){
 const root=new T.Bone();root.name='Ben body pose root';body.add(root);
 const boneList=[root],arms=[],elbows=[],legs=[],feet=[];
 for(const s of [-1,1]){
  const arm=new T.Bone();arm.name=s<0?'Ben left shoulder':'Ben right shoulder';arm.position.set(s*.49,1.56,0);root.add(arm);arms.push(arm);
  const elbow=new T.Bone();elbow.name=s<0?'Ben left elbow':'Ben right elbow';elbow.position.set(s*.10,-.38,0);arm.add(elbow);elbows.push(elbow);boneList.push(arm,elbow);
 }
 for(const s of [-1,1]){
  const leg=new T.Bone();leg.name=s<0?'Ben left hip':'Ben right hip';leg.position.set(s*.19,.85,0);root.add(leg);
  const knee=new T.Bone();knee.name=s<0?'Ben left knee':'Ben right knee';knee.position.y=-.38;leg.add(knee);
  const foot=new T.Bone();foot.name=s<0?'Ben left ankle':'Ben right ankle';foot.position.y=-.36;knee.add(foot);feet.push(foot);legs.push({leg,knee});boneList.push(leg,knee,foot);
 }
 const base=geometry(T,THING_SCULPT.body),p=base.attributes.position,j=base.attributes.skinIndex,w=base.attributes.skinWeight;
 base.setAttribute('benRestPosition',new T.BufferAttribute(p.array.slice(),3));
 const clothMask=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){
  let armWeight=0;for(let k=0;k<4;k++){const id=j.array[i*4+k];if(id>=1&&id<=4)armWeight+=w.array[i*4+k];}
  clothMask[i]=1-T.MathUtils.smoothstep(armWeight,.05,.4);
 }
 base.setAttribute('benSuit',new T.BufferAttribute(clothMask,1));
 const rock=tag(new T.SkinnedMesh(base,stoneMaterial(T)),'Ben continuous rocky anatomy');rock.userData.skinnedAsset=true;rock.frustumCulled=false;body.add(rock);
 body.updateWorldMatrix(true,true);rock.bind(new T.Skeleton(boneList));rock.normalizeSkinWeights();
 const trunks=tag(new T.SkinnedMesh(subsetCloth(T,base),shortsMaterial(T,blue)),'Ben fitted white-belt trunks');trunks.userData.skinnedAsset=true;trunks.userData.garment=true;trunks.frustumCulled=false;body.add(trunks);body.updateWorldMatrix(true,true);trunks.bind(rock.skeleton,rock.bindMatrix);trunks.normalizeSkinWeights();
 const head=new T.Group();head.name='Ben articulated sculpted head';head.position.set(0,1.99,.046);root.add(head);
 const face=tag(new T.Mesh(geometry(T,THING_SCULPT.face),stoneMaterial(T,true)),'Ben sculpted brows and broad jaw');head.add(face);
 const eyes=tag(new T.Mesh(geometry(T,THING_SCULPT.eyes),material(T,0xffffff,.60,true)),'Ben eyes fitted into sculpted sockets');head.add(eyes);eyes.castShadow=false;
 // Subtle independent facial performance (render only). All original
 // positions and skeleton stay intact. Blend the brow and cheek planes rather
 // than scaling the entire head, and keep both eyes anchored in their sockets.
 const facePos=face.geometry.attributes.position,deltaBrow=[],deltaCheek=[];
 for(let i=0;i<facePos.count;i++){
  const x=facePos.getX(i),y=facePos.getY(i),z=facePos.getZ(i),front=T.MathUtils.smoothstep(z,.075,.18);
  const brow=front*Math.exp(-(((y-.09)/.075)**2))*Math.exp(-(((Math.abs(x)-.10)/.105)**2));
  const cheek=front*Math.exp(-(((y+.10)/.08)**2))*Math.exp(-(((Math.abs(x)-.105)/.095)**2));
  deltaBrow.push(0,-.009*brow,.003*brow);deltaCheek.push(.002*Math.sign(x)*cheek,.006*cheek,.003*cheek);
 }
 face.geometry.morphAttributes.position=[new T.Float32BufferAttribute(deltaBrow,3),new T.Float32BufferAttribute(deltaCheek,3)];face.geometry.morphTargetsRelative=true;face.updateMorphTargets();
 const centerY=eyes.geometry.boundingBox.getCenter(new T.Vector3()).y;
 let eyeClock=0,blinkAt=3.1,squint=0,cheekLift=0;
 function updateExpression(dt,{effort=0,alert=0,active=true}={}){
  dt=Math.max(0,Math.min(.05,dt));eyeClock+=dt;
  if(eyeClock>blinkAt+.14){eyeClock=0;blinkAt=2.5+1.45*(.5+.5*Math.sin(blinkAt*9.41));}
  const blink=Math.max(0,1-Math.abs(eyeClock-blinkAt)/.12);
  squint=T.MathUtils.damp(squint,active?Math.min(1,.72*effort+.28*alert):.02,12,dt);
  cheekLift=T.MathUtils.damp(cheekLift,active?.13+.27*effort:.04,7,dt);
  face.morphTargetInfluences[0]=squint;face.morphTargetInfluences[1]=cheekLift;
  eyes.scale.y=Math.max(.14,1-.27*squint-.86*blink);eyes.position.y=(1-eyes.scale.y)*centerY;
 }
 body.userData.modelVersion='1.91 continuous reference-led Thing sculpt';
 body.userData.comicReference='Fantastic Four Annual 17 pages 21, 22, 25, 32, 33, 36';
 return {head,arms,elbows,legs,feet,model:{rock,trunks,face,eyes,boneList,root,updateExpression}};
}
