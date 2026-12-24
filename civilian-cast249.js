// Five generic civilian archetypes, connected anatomical skinning and fitted
// costume relief. Reuses the existing authorized sculpt library; no new
// collision, AI, animation controller or prop/gameplay behaviour.
import {COUNTY_PEOPLE_DATA as DATA} from './county-people-data207.js?v=214';
import {createCivilianRelief249} from './civilian-relief249.js?v=249';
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
function faceMaterial(T,i,d,style){
 const m=new T.MeshStandardMaterial({color:style[1],roughness:.78,metalness:0});m.name=style[0]+' sculpted face';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 cp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncp=position;');
  const ls=[
   '#include <color_fragment>','vec3 p=cp;float x=abs(p.x),f=smoothstep(.022,.072,p.z),eye='+(.043*d.head/.103).toFixed(4)+';',
   'vec3 dark=vec3(.16,.085,.062),rose=vec3(.57,.29,.21),skin=diffuseColor.rgb;',
   'float browY=.046+.0065*(1.-pow(clamp((x-eye)/.026,-1.,1.),2.))+.0025*clamp((x-eye)/.026,-1.,1.);float brow=G(p.y,browY,'+(i===0?.0046:.0033)+')*G(x,eye,.023)*f;brow=smoothstep(.10,.67,brow);',
   'skin=mix(skin,'+rgb(T,i===1?0x7a6254:i===2?0x744a31:style[2])+',brow*.84);',
   'float nose=G(x,.019,.0037)*G(p.y,-.043,.0038)*f,noseSide=G(x,.017,.0044)*G(p.y,-.006,.027)*f*.14;',
   'skin=mix(skin,dark,clamp(nose*.64+noseSide,0.,.77));',
   'float mouthY=-.086+'+[.006,-.003,.002,-.002,.004,.008][i].toFixed(4)+'*pow(clamp(x/.040,0.,1.),2.);',
   'float lips=G(p.y,mouthY,.008)*G(x,0.,.035)*f,seam=G(p.y,mouthY,.0019)*G(x,0.,.036)*f;',
   'skin=mix(skin,rose,lips*'+((i===2||i===4)?.49:.28)+');skin=mix(skin,dark,seam*.69);',
   'skin=mix(skin,rose,G(p.y,-.105,.0028)*G(x,0.,.025)*f*.18);',
   'float warmCheek=G(x,eye+.020,.025)*G(p.y,-.012,.021)*f;skin=mix(skin,rose,warmCheek*.105);',
   'float underEye=G(x,eye,.022)*G(p.y,.006,.0055)*f;skin=mix(skin,dark,underEye*.15);',
   'float phil=G(x,0.,.008)*G(p.y,-.062,.011)*f;skin=mix(skin,dark,phil*.12);',
   'float ear=G(x,'+(d.head*1.04).toFixed(4)+',.014)*G(p.y,-.006,.022)*G(p.z,-.005,.020);skin=mix(skin,rose,ear*.35);float earR=G(x,'+(d.head*1.03).toFixed(4)+',.0055)*G(p.y,-.006,.013)*G(p.z,.009,.015);skin=mix(skin,dark,earR*.23);'
  ];
  if(i===3)ls.push('float crease=G(x,eye+.032,.005)*G(p.y,.008-.55*(x-eye-.028),.002)*f;',
   'float forehead=(G(p.y,.081+.009*cos(x*45.),.0019)+.72*G(p.y,.099+.007*cos(x*40.),.0016))*G(x,0.,.061)*f;',
   'float fold=G(x,.028+.31*(-p.y-.045),.0023)*G(p.y,-.058,.021)*f;',
   'skin=mix(skin,dark,clamp(crease*.20+forehead*.14+fold*.21,0.,.43));');
  if(i===0||i===3)ls.push('float moustache=G(p.y,-.069+.075*x,.008)*G(x,0.,.038)*f;skin=mix(skin,'+rgb(T,style[2])+',moustache*.68);');
  if(i===3)ls.push('float hollow=G(x,.071,.018)*G(p.y,-.064,.028)*f;skin=mix(skin,rose,hollow*.16);');
  ls.push('diffuseColor.rgb=skin;');
  s.fragmentShader='varying vec3 cp;\nfloat G(float v,float m,float w){return exp(-pow((v-m)/w,2.));}\n'+s.fragmentShader.replace('#include <color_fragment>',ls.join('\n'));commonFragment(s);
 };m.customProgramCacheKey=()=> 'civilian-face249-'+i+'-'+style[1]+'-'+style[2];return m;
}
function hairMaterial(T,i,style){
 const m=new T.MeshStandardMaterial({color:style[2],roughness:.9});
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 cp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncp=position;');
  s.fragmentShader='varying vec3 cp;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat theta=atan(cp.x,cp.z+.018);float flow=theta*28.+cp.y*82.+sin(theta*2.+cp.y*18.)*3.;float wave=sin(flow);float fine=sin(flow*2.9+.7);float inkLine=smoothstep(.70,.96,wave);diffuseColor.rgb*=.91+.085*wave+.025*fine-.14*inkLine;');commonFragment(s);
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
  if(i===2){top=.062+.036*rear-.050*front;bottom=-.022-.030*rear+.022*front;}
  if(i===3)bottom+=.037*front+.013*front*Math.sin(t*3-.4);
  if(i===4)bottom=.022+.070*front-.062*rear;
  if(i===5)bottom=.012+.082*front-(shortBob?.093:.171)*rear-(shortBob?.053:.092)*side*(1-front*.75);
  const f=j/rows,y=top+(bottom-top)*f;
  let r=radius(Math.min(.173,y),si,co);
  let rise=i===0?.016:i===5?.016:i===3?.012:.007;
  if(i!==2&&y>.165){const tTop=clamp01((top-y)/(top-.165));r=radius(.165,si,co)*Math.sqrt(tTop*(2-tTop));}
  let r2=r+rise*(.35+.65*Math.sin(Math.PI*clamp01(f*.96+.02)));if(i!==2&&y>.165){const cap=clamp01((top-y)/(top-.165));r2=r+rise*.52*Math.sqrt(cap);}
  if(i===2&&front>.55){r2=r-.012;} // bare frontal scalp; side hair roots remain
  if(i===5&&y<-.065){r2=Math.max(r2,.091+side*.017-.018*rear);}
  if(i!==5&&side>.80&&y>-.041&&y<.046)r2=Math.min(r2,d.head*(1.025+.015*rear));
  if(i!==2&&f===0)r2=.001;
  const wave=Math.sin(t*(i===0?6:i===5?10:12)+f*6+1.9*Math.sin(t*2+f*4));
  const waveWeight=Math.sin(Math.PI*clamp01(f*.96+.02));r2+=(i===0?.0082:i===5?.0069:.0041)*wave*waveWeight+.0014*Math.sin(t*28+f*18)*waveWeight;
  let yy=y;if(i===0)yy+=.009*waveWeight*front*Math.cos(t-.4);if(i===5)yy+=.004*wave*waveWeight;
  p.push(si*r2,yy,co*r2);
 }
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;ix.push(a,a+n,b,b,a+n,b+n);}
 return makeGeo(T,p,ix);
}
function clamp01(v){return Math.max(0,Math.min(1,v));}
function eyeGeo(T,headGeo,d,i,side,style){
 const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1)),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3(),arr=headGeo.attributes.position,idx=headGeo.index.array,subset=[];
 let cx=side*.043*d.head/.103,cy=.022,rx=.0205*d.head/.103,ry=i===3?.0069:(i===2||i===4)?.0092:.0084;
 for(let k=0;k<idx.length;k+=3){
  let minX=Math.min(arr.getX(idx[k]),arr.getX(idx[k+1]),arr.getX(idx[k+2])),maxX=Math.max(arr.getX(idx[k]),arr.getX(idx[k+1]),arr.getX(idx[k+2]));
  let minY=Math.min(arr.getY(idx[k]),arr.getY(idx[k+1]),arr.getY(idx[k+2])),maxY=Math.max(arr.getY(idx[k]),arr.getY(idx[k+1]),arr.getY(idx[k+2]));
  if(maxX>=cx-rx-.006&&minX<=cx+rx+.006&&maxY>=cy-ry-.006&&minY<=cy+ry+.006)subset.push(k);
 }
 function front(x,y){ray.origin.set(x,y,.4);let z=-Infinity;for(const k of subset){a.fromBufferAttribute(arr,idx[k]);b.fromBufferAttribute(arr,idx[k+1]);c.fromBufferAttribute(arr,idx[k+2]);if(ray.intersectTriangle(a,b,c,false,hit))z=Math.max(z,hit.z);}return Number.isFinite(z)?z:d.depth*.92;}
 let p=[],ix=[],colors=[],n=24,rows=9,pivot=[cx,cy,front(cx,cy)],white=new T.Color(0xe5e0d5),iris=new T.Color(style[6]),dark=new T.Color(0x292029),highlight=new T.Color(0xfffff9),lid=new T.Color(style[1]).multiplyScalar(.65);
 for(let j=0;j<=rows;j++)for(let k=0;k<=n;k++){
  let u=-1+2*k/n,v=-1+2*j/rows,x=cx+u*rx,y=cy+v*ry*Math.pow(Math.max(0,1-u*u),.65)+side*u*.0015,z=front(x,y)+.0018+.004*Math.max(0,1-u*u)*Math.max(0,1-v*v);
  p.push(x-pivot[0],y-pivot[1],z-pivot[2]);let r=Math.hypot((x-cx)/.008,(y-cy)/.0086),co=white.clone();
  if(r<1)co.copy(iris);if(r<.48)co.copy(dark);if(r>.82&&r<1.06)co.lerp(dark,.45);if(Math.hypot(x-cx+.0024,y-cy-.0027)<.0018)co.copy(highlight);
  if(j===rows)co.copy(dark);else if(k===0||k===n)co.copy(lid);else if(j===0)co.lerp(lid,.85);colors.push(co.r,co.g,co.b);
 }
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){let a=j*(n+1)+k,b=a+1;ix.push(a,b,a+n+1,b,b+n+1,a+n+1);}
 return {geometry:makeGeo(T,p,ix,colors),pivot};
}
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
 const raw=DATA[k],shape=raw.shape,body=decode(T,raw.body),head=decode(T,raw.head),role=['Broad collared worker','Blue formal jacket','Red tailored blouse','Olive older resident','Gold tailored blouse'][i];
 // Maintain the clothing, skin and hair palette from the replaced models.
 // Attilan ceremonial contrast is confined to narrow trim and fasteners.
 const trim=new T.Color(d.shirt).lerp(new T.Color(attilan?0xd5be83:0xb5a592),.31).getHex(),dark=new T.Color(d.shirt).multiplyScalar(.62).getHex();
 const style=[role,d.skin,d.hair,d.shirt,d.pants,0x302b2b,[0x59412d,0x697988,0x544234,0x716a5f,0x5d7982][i],null,trim,dark];
 // The two feminine variants use one shared high quality source topology;
 // choose a different facial silhouette and shorter bob on variant four.
 if(i===4){const a=head.attributes.position;for(let j=0;j<a.count;j++){let x=a.getX(j),y=a.getY(j),z=a.getZ(j),jaw=Math.max(0,Math.min(1,(-y+.015)/.16));a.setXYZ(j,x*(.97-.045*jaw),y*.99,z+.004*Math.exp(-((x/.025)**2+((y+.013)/.03)**2)));}a.needsUpdate=true;head.computeVertexNormals();head.computeBoundingBox();head.computeBoundingSphere();}
 const wardrobe=createCivilianRelief249(T,body,i,shape,style,attilan),wardrobeMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.83});wardrobeMat.onBeforeCompile=commonFragment;wardrobeMat.customProgramCacheKey=()=> 'civilian-relief249';
 const out={i,shape,style,body,head,wardrobe,wardrobeMat,bodyMat:bodyMaterial(T,i,shape,style,attilan),faceMat:faceMaterial(T,i,shape,style),hair:scalpGeo(T,HAIR[i],shape,head,i===4),hairMat:hairMaterial(T,i,style),skinInk:ink(T,true),headInk:ink(T,false),eyeMat:new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.54}),eyes:[-1,1].map(s=>eyeGeo(T,head,shape,i,s,style))};c.set(key,out);return out;
}
function mark(o,name){o.name=name;o.userData.sculptedSurface=true;o.userData.annualCharacter=true;o.castShadow=true;o.receiveShadow=true;return o;}
export function createCivilian249(T,parent,d,attilan=false){
 const t=template(T,d,attilan),i=t.i,shape=t.shape,style=t.style;
 const root=new T.Group();root.name=style[0];parent.add(root);root.scale.set(d.w,d.h,d.w);
 const pivot=new T.Bone();pivot.name='Civilian pelvis and torso';root.add(pivot);
 const head=new T.Bone();head.name='Civilian articulated head';head.position.set(0,1.61,0);pivot.add(head);
 const arms=[],legs=[],bones=[pivot,head];
 for(let s of [-1,1]){const arm=new T.Bone();arm.position.set(s*shape.shoulder,1.36,0);pivot.add(arm);arm.rotation.z=s*.49;const elbow=new T.Bone();elbow.position.y=-.266;arm.add(elbow);arms.push({arm,elbow});bones.push(arm,elbow);}
 for(let s of [-1,1]){const leg=new T.Bone();leg.position.set(s*shape.hip*.57,.82,0);pivot.add(leg);leg.rotation.z=s*.07;const knee=new T.Bone();knee.position.y=-.39;leg.add(knee);const foot=new T.Bone();foot.position.y=-.38;knee.add(foot);legs.push({leg,knee,foot});bones.push(leg,knee,foot);}
 const mesh=mark(new T.SkinnedMesh(t.body,t.bodyMat),'Connected civilian sculpt');mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.35);root.add(mesh);root.updateWorldMatrix(true,true);const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);
 const outline=mark(new T.SkinnedMesh(t.body,t.skinInk),'Articulated silhouette');outline.boundingSphere=new T.Sphere(new T.Vector3(0,.90,0),1.35);outline.castShadow=outline.receiveShadow=false;root.add(outline);root.updateWorldMatrix(true,true);outline.bind(skeleton,mesh.bindMatrix);
 const wardrobe=mark(new T.SkinnedMesh(t.wardrobe,t.wardrobeMat),'Fitted collar and cloth relief');wardrobe.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.35);wardrobe.castShadow=false;root.add(wardrobe);root.updateWorldMatrix(true,true);wardrobe.bind(skeleton,mesh.bindMatrix);
 for(const a of arms)a.arm.rotation.z=0;for(const l of legs)l.leg.rotation.z=0;
 head.scale.set(i===0?.96:.93,.94,i===0?.97:.94);
 const face=mark(new T.Mesh(t.head,t.faceMat),'Sculpted face with anatomical ears and nose');head.add(face);
 const faceInk=mark(new T.Mesh(t.head,t.headInk),'Face contour');faceInk.castShadow=faceInk.receiveShadow=false;head.add(faceInk);
 const hair=mark(new T.Mesh(t.hair,t.hairMat),'Surface-fitted sculpted hair');head.add(hair);
 const hairInk=mark(new T.Mesh(t.hair,t.headInk),'Hair contour');hairInk.castShadow=hairInk.receiveShadow=false;head.add(hairInk);
 const eyes=t.eyes.map(({geometry,pivot})=>{const eye=mark(new T.Mesh(geometry,t.eyeMat),'Surface-fitted iris and eyelids');eye.position.set(...pivot);head.add(eye);eye.castShadow=false;return eye;});
 root.updateWorldMatrix(true,true);skeleton.update();
 let age=(i+1)*.27,next=2.8+i*.21;
 function updateArt(dt=0){age+=Math.min(.10,Math.max(0,dt));const q=Math.abs(age-next);if(age>next+.20)next=age+3.5+.8*Math.sin(age*1.17);const f=1-.91*Math.max(0,1-q/.115);for(const eye of eyes)eye.scale.y=f;}
 return {root,head,arms,legs,mesh,wardrobe,skeleton,face,hair,eyes,index:i,role:style[0],updateArt,metrics:()=>({role:style[0],attilan,palette:[d.shirt,d.pants,d.hair,d.skin],bodyVertices:t.body.attributes.position.count,faceVertices:t.head.attributes.position.count,wardrobeVertices:t.wardrobe.attributes.position.count,bones:bones.length,connected:true,finite:bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)),eyes:eyes.map(e=>e.scale.y)})};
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
