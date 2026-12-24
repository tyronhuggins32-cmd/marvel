// Original comic-book VFX for an existing game event. These are decorative
// illustrations and keyframed stage props, not physical blast fragments.
// No colliders, forces, damage, ignition, propagation, or game-rule changes.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
const mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const random=i=>((Math.sin(i*127.1+311.7)*43758.5453)%1+1)%1;
const ease=t=>1-Math.pow(1-clamp(t),3);
export const COMIC_BURST_ART244=Object.freeze({duration:3.10,flash:.55,smoke:2.15,fragments:2.85,contact:2.85});
export function comicBurstFrame244(age){
 const t=Math.max(0,Number.isFinite(age)?age:0);
 const flash=clamp((1-t/COMIC_BURST_ART244.flash)*2.7);
 const bloom=ease(t/.24),cloud=clamp((1-t/2.60)*1.8),scrap=clamp((3.1-t)/.55);
 return {flash,bloom,cloud,scrap,ring:clamp((.90-t)/.45),mark:clamp((3.04-t)/.86),light:Math.pow(clamp(1-t/.82),2.1)};
}
function irregularStar(T,seed,arms=14){
 const shape=new T.Shape();
 for(let i=0;i<arms*2;i++){
  const a=TAU*i/(arms*2),rad=i%2===0?(.76+.23*random(i+seed)):(.40+.16*random(i*7+seed));
  const x=Math.cos(a)*rad,y=Math.sin(a)*rad;
  i===0?shape.moveTo(x,y):shape.lineTo(x,y);
 }shape.closePath();return new T.ShapeGeometry(shape);
}
function polygon(T,points){const shape=new T.Shape();points.forEach(([x,y],i)=>i===0?shape.moveTo(x,y):shape.lineTo(x,y));shape.closePath();const g=new T.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:true,bevelThickness:.012,bevelSize:.018,bevelSegments:1,steps:1});g.translate(0,0,-.0275);return g;}
function contactMark(T){
 const g=new T.BufferGeometry(),p=[],uv=[],segments=36;
 for(let i=0;i<segments;i++){
  const a=TAU*i/segments,b=TAU*(i+1)/segments,r=.70+.23*random(i+83),s=.70+.23*random(i+84);
  p.push(0,0,0,Math.cos(a)*r,0,Math.sin(a)*r,Math.cos(b)*s,0,Math.sin(b)*s);
  uv.push(.5,.5,.5+Math.cos(a)*r*.5,.5+Math.sin(a)*r*.5,.5+Math.cos(b)*s*.5,.5+Math.sin(b)*s*.5);
 }g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
function comicMarkMaterial(T){return new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{opacity:{value:0}},
 vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 vUV;uniform float opacity;void main(){vec2 p=vUV-.5;float r=length(p)*2.;float textureInk=sin(p.x*86.)*sin(p.y*86.);float a=pow(max(0.,1.-r),.7)*(.72+.17*textureInk)*opacity;gl_FragColor=vec4(.19,.15,.19,a);#include <tonemapping_fragment>\n#include <colorspace_fragment>}`.replace(');#include',');\n#include')});}
export function createComicBurst244(T,scene,{mobile=false}={}){
 const active=[],pool=[],poolCap=mobile?3:5,count=mobile?20:34,cloudCount=mobile?8:13,confettiCount=mobile?16:24;
 const starOuter=irregularStar(T,17),starCore=irregularStar(T,47,12);
 const panel=polygon(T,[[-.56,-.26],[-.31,-.45],[.51,-.32],[.63,.16],[.22,.42],[-.45,.35]]);
 const sliver=polygon(T,[[-.58,-.12],[-.18,-.36],[.63,.22],[.25,.35]]);
 const wheel=new T.TorusGeometry(.39,.095,7,18),puff=new T.SphereGeometry(1,24,16),fleck=new T.BufferGeometry();
 // Soft, uneven illustrated cloud form, not a uniform polygon ball.
 const pp=puff.attributes.position;for(let i=0;i<pp.count;i++){const x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i),q=1+.065*Math.sin(x*8+y*4)*Math.cos(z*7-y*5)+.043*Math.cos(y*9+x*3+z*4);pp.setXYZ(i,x*q,y*q,z*q);}puff.computeVertexNormals();puff.computeBoundingSphere();
 fleck.setAttribute('position',new T.Float32BufferAttribute([-.6,0,0,.25,.13,0,.62,-.035,0],3));fleck.computeVertexNormals();
 const markGeometry=contactMark(T),ringGeometry=new T.RingGeometry(.965,1,54);
 const temp=new T.Object3D(),box=new T.Box3(),size=new T.Vector3(),center=new T.Vector3(),color=new T.Color();
 function make(){
  const group=new T.Group();group.name='Comic burst art · decorative';group.userData.cosmeticOnly=true;
  const flash=new T.Group();group.add(flash);flash.name='Illustrated impact flash';
  const layers=[[starOuter,0x391f2b,1.10,0],[starOuter,0xf65a35,.95,.02],[starOuter,0xffad44,.74,.035],[starCore,0xfff0ba,.48,.05]];
  const stars=layers.map(([geo,c,s,z])=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));m.scale.setScalar(s);m.position.z=z;flash.add(m);return m;});
  const decorMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.69,metalness:.05,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:0,flatShading:true});
  const chunks=[
   new T.InstancedMesh(panel,decorMat.clone(),count),
   new T.InstancedMesh(sliver,decorMat.clone(),count),
   new T.InstancedMesh(wheel,decorMat.clone(),4)
  ];
  for(const m of chunks){m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.name='Illustrated bodywork confetti';group.add(m);}
  const smokeMat=new T.MeshStandardMaterial({color:0x736b78,roughness:1,transparent:true,opacity:0,depthWrite:false,flatShading:false});
  // A painted cloud has a soft rim instead of the hard polygon boundary
  // of a transparent sphere. This purely illustrative surface treatment
  // is evaluated in model/view space and does not represent combustion.
  smokeMat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 comicPuffRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n comicPuffRest=position;');
   shader.fragmentShader='varying vec3 comicPuffRest;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    float facing244=abs(dot(normalize(normal),normalize(vViewPosition)));
    float stroke244=.5+.5*sin(comicPuffRest.x*11.+comicPuffRest.y*5.)*cos(comicPuffRest.z*9.+comicPuffRest.y*6.);
    diffuseColor.a*=smoothstep(.04,.72,facing244)*(.78+.22*stroke244);
    diffuseColor.rgb*=.72+.28*smoothstep(.15,.86,facing244)+.12*stroke244;
   `);
  };
  smokeMat.customProgramCacheKey=()=> 'comic244-painted-puff';
  const smoke=new T.InstancedMesh(puff,smokeMat,cloudCount);smoke.frustumCulled=false;smoke.instanceMatrix.setUsage(T.DynamicDrawUsage);smoke.name='Layered comic smoke puffs';group.add(smoke);
  const bloomMat=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffa343,emissiveIntensity:.27,roughness:.88,transparent:true,opacity:0,depthWrite:false});
  bloomMat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 bloomRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bloomRest=position;');
   shader.fragmentShader='varying vec3 bloomRest;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    float front244=abs(dot(normalize(normal),normalize(vViewPosition)));
    float bands244=.5+.5*cos(bloomRest.y*11.+bloomRest.x*4.+sin(bloomRest.z*6.)*.8);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.75,.30),.36*smoothstep(.20,.84,front244))*(.84+.16*bands244);
    diffuseColor.a*=smoothstep(.03,.60,front244);
   `);
  };bloomMat.customProgramCacheKey=()=> 'comic244-golden-cloud';
  const fireBloom=new T.InstancedMesh(puff,bloomMat,mobile?7:11);fireBloom.frustumCulled=false;fireBloom.instanceMatrix.setUsage(T.DynamicDrawUsage);fireBloom.name='Sculpted golden comic bloom';group.add(fireBloom);
  const sparks=new T.InstancedMesh(fleck,new T.MeshBasicMaterial({color:0xffce6d,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),confettiCount);sparks.frustumCulled=false;sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);sparks.name='Comic accent streaks';group.add(sparks);
  const ring=new T.Mesh(ringGeometry,new T.MeshBasicMaterial({color:0xffc978,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.name='Drawn impact ring';group.add(ring);
  const mark=new T.Mesh(markGeometry,comicMarkMaterial(T));mark.name='Temporary ink contact decal';group.add(mark);
  const light=new T.PointLight(0xffb15a,0,7);light.name='Transient comic warm lighting';group.add(light);
  return {group,flash,stars,chunks,smoke,fireBloom,sparks,ring,mark,light,age:0,scale:1,ground:0,seed:0,active:false};
 }
 let serial=0;
 function spawn(model){
  if(!model||!model.isObject3D)return null;
  model.updateWorldMatrix(true,true);box.setFromObject(model);
  if(box.isEmpty()){model.getWorldPosition(center);size.set(2,1,3);}else{box.getCenter(center);box.getSize(size);}
  const a=pool.pop()||make();if(active.length>=poolCap)remove(active[0]);
  a.age=0;a.active=true;a.seed=++serial*37;a.scale=clamp(Math.max(size.x,size.y,size.z)*.56,1,2.6);
  // This dimension is screen composition only, not any physical blast range.
  a.group.position.copy(center);a.ground=box.isEmpty()?0:box.min.y-center.y;
  a.ring.visible=a.mark.visible=(box.isEmpty()||box.min.y<1.25);a.ring.position.y=a.ground+.10;a.mark.position.y=a.ground+.09;
  a.group.visible=true;scene.add(a.group);active.push(a);
  const paint=model.userData?.paint?.color||model.material?.color||new T.Color(0x8c6358);a.paint=new T.Color().copy(paint);
  a.chunks.forEach(m=>m.count=0);
  return a;
 }
 function remove(a){const i=active.indexOf(a);if(i>=0)active.splice(i,1);a.group.removeFromParent();a.group.visible=false;a.active=false;a.light.intensity=0;pool.push(a);}
 function set(m,i,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(sx,sy,sz);temp.updateMatrix();m.setMatrixAt(i,temp.matrix);
 }
 function update(dt,camera){
  const delta=clamp(dt,0,.10);
  for(const a of [...active]){
   a.age+=delta;const f=comicBurstFrame244(a.age),s=a.scale,t=a.age,seed=a.seed;
   if(t>=COMIC_BURST_ART244.duration){remove(a);continue;}
   if(camera)a.flash.quaternion.copy(camera.quaternion);
   a.flash.scale.setScalar(s*(.28+.66*f.bloom));
   a.flash.rotation.z=seed*.026;
   a.stars.forEach((m,i)=>{m.visible=f.flash>.006;m.material.opacity=f.flash*(i===0?.75:.83);});
   a.light.intensity=5.5*f.light;a.light.distance=s*4+2;
   a.ring.scale.setScalar(s*(.75+2.15*ease(t/.85)));a.ring.material.opacity=.30*f.ring;
   a.mark.position.y=a.ground+.09;a.mark.scale.set(s*1.23,1,s*.87);a.mark.material.uniforms.opacity.value=.55*f.mark;
   const fill=[0,0,0];
   for(let j=0;j<count;j++){
    const k=j<4?2:j%3===0?1:0,m=a.chunks[k],i=fill[k]++;
    const ang=TAU*(j/count)+random(j+seed)*.9,progress=ease(t/1.35),swing=Math.sin(Math.PI*clamp(t/1.45));
    const spread=s*(.40+1.08*random(seed+j*5))*progress;
    const y=s*(.40+.64*random(seed+j*7))*swing+a.ground*progress*.67;
    const scale=s*(k===2?.24:.16+.19*random(j+seed+17));
    // Art-track translations/rotations only: no velocity, force or collisions.
    set(m,i,Math.cos(ang)*spread,y,Math.sin(ang)*spread,scale,scale*(.62+.42*random(j+seed+31)),scale,ang*.4+t*2.8,ang+t*1.8,random(j+seed)*TAU+t*2.2);
    color.copy(a.paint);
    if(k===2)color.setHex(0x25232b);else if(j%7===0)color.setHex(0x9ac1d1);else if(j%4===0)color.setHex(0x362a31);else color.lerp(new T.Color(0xffcd99),random(j+seed)*.30);
    m.setColorAt(i,color);
   }
   a.chunks.forEach((m,k)=>{m.count=fill[k];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.material.opacity=.93*f.scrap*ease((t-.10)/.22);});
   for(let i=0;i<cloudCount;i++){
    const ang=TAU*i/cloudCount+seed*.01,bloom=ease(t/1.05),r=s*(.22+.56*random(seed+i*3))*bloom;
    const y=s*(.19+.62*bloom+.29*random(seed+i*11))*bloom;
    const z=s*(.16+.24*bloom+.09*random(i+seed));
    set(a.smoke,i,Math.cos(ang)*r,y,Math.sin(ang)*r,z,z*.82,z,0,ang,t*.15);
   }
   a.smoke.instanceMatrix.needsUpdate=true;a.smoke.material.opacity=.58*f.cloud;
   // Rich layered gold/orange ink puffs give the short flash volume. They
   // are stage graphics only; their motion is a deliberately authored fade.
   const n=a.fireBloom.count,up=ease(t/.28),hot=clamp((.85-t)/.52);
   for(let i=0;i<n;i++){
    const ang=TAU*i/n+seed*.05,r=s*(.16+.30*random(seed+i))*up,z=s*(.32+.17*random(i+seed*2))*(.55+.58*up);
    set(a.fireBloom,i,Math.cos(ang)*r,s*(.03+.26*up+.16*random(seed+i*4)),Math.sin(ang)*r,z,z*.8,z,0,ang,ang);
    color.setHex(i%4===0?0xffefd3:i%3===0?0xffc965:i%2===0?0xfa7d38:0xe74e30);a.fireBloom.setColorAt(i,color);
   }
   a.fireBloom.instanceMatrix.needsUpdate=true;if(a.fireBloom.instanceColor)a.fireBloom.instanceColor.needsUpdate=true;a.fireBloom.material.opacity=.93*hot;
   for(let i=0;i<confettiCount;i++){
    const ang=TAU*i/confettiCount+.6*random(seed+i),p=ease(t/.62),r=s*(.5+1.35*random(i+seed*7))*p;
    set(a.sparks,i,Math.cos(ang)*r,s*(.22+.6*random(i+seed*3))*Math.sin(Math.PI*clamp(t/.88)),Math.sin(ang)*r,s*.20,s*.12,1,0,-ang,ang);
   }
   a.sparks.instanceMatrix.needsUpdate=true;a.sparks.material.opacity=.90*clamp((.95-t)/.55);
  }
 }
 function clear(){for(const a of [...active])remove(a);}
 function metrics(){return {active:active.length,pooled:pool.length,cosmeticOnly:true,stages:active.map(a=>({age:a.age,confetti:a.chunks.reduce((n,m)=>n+m.count,0),smoke:a.smoke.count,light:a.light.intensity,mark:a.mark.visible}))};}
 return {spawn,update,clear,metrics,latest:()=>active.at(-1)||null};
}
