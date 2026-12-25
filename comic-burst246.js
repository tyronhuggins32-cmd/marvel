// Lightweight original comic-book screen art for an existing fictional
// event. No physical blast/debris simulation, dynamic lights, damage,
// ignition, forces, collision, or game timing changes.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
const ease=t=>1-Math.pow(1-clamp(t),3),TAU=Math.PI*2;
const random=i=>((Math.sin(i*127.1+311.7)*43758.5453)%1+1)%1;
export const BURST_PRESENTATION246=Object.freeze({duration:2.9,visualOnly:true});
export function burstFrame246(t){
 t=Math.max(0,Number.isFinite(t)?t:0);
 return {flash:Math.pow(clamp(1-t/.70),1.15),bloom:ease(t/.30),mist:clamp((2.55-t)/1.22),pieces:clamp((2.9-t)/.48),mark:clamp((2.8-t)/.90)};
}
const artVertex=`
 attribute vec4 artData;
 varying vec2 vUV;varying vec4 vArt;
 void main(){
  vUV=uv;vArt=artData;
  // Expired transparent quads never reach the fragment shader.
  if(artData.w<.004){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  vec2 q=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
  float cs=cos(artData.z),sn=sin(artData.z);
  q=mat2(cs,-sn,sn,cs)*q;
  gl_Position=projectionMatrix*(center+vec4(q,0.,0.));
 }`;
const artFragment=`
 varying vec2 vUV;varying vec4 vArt;
 void main(){
  vec2 p=(vUV-.5)*2.;float r=length(p),a=atan(p.y,p.x),k=vArt.x,seed=vArt.y;
  // Hand-painted-looking scalloped contours using cheap periodic texture.
  float lobes=.81+.09*sin(a*5.+seed)+.055*sin(a*9.-seed*1.9);
  float d=lobes-r;
  float glow=1.-smoothstep(.12,1.,r);
  vec3 color;
  float alpha;
  if(k<.5){
   float core=smoothstep(.01,.42,d),inner=smoothstep(.21,.57,d);
   color=mix(vec3(.83,.19,.10),vec3(1.,.62,.20),core);
   color=mix(color,vec3(1.,.93,.68),inner);
   float edge=smoothstep(-.10,.09,d);
   alpha=edge*vArt.w*(.92+.08*sin(seed+p.x*9.));
  }else if(k<1.5){
   float soft=smoothstep(-.16,.24,d);
   float shade=.52+.29*smoothstep(-.1,.65,d)+.13*sin(p.y*7.+p.x*3.+seed)*sin(a*4.);
   color=mix(vec3(.105,.091,.135),vec3(.35,.30,.365),shade);
   alpha=soft*vArt.w;
  }else{
   float edge=smoothstep(.04,.22,1.-length(p*vec2(.72,1.6)));
   color=mix(vec3(1.,.28,.12),vec3(1.,.88,.48),glow);
   alpha=edge*vArt.w;
  }
  if(alpha<.004)discard;
  gl_FragColor=vec4(color,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
function panel(T){const s=new T.Shape();s.moveTo(-.52,-.30);s.lineTo(.42,-.43);s.quadraticCurveTo(.66,-.10,.47,.30);s.lineTo(-.35,.41);s.lineTo(-.58,.11);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelSize:.012,bevelThickness:.008,bevelSegments:1,steps:1,curveSegments:4});g.translate(0,0,-.02);return g;}
function markMaterial(T){return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,uniforms:{opacity:{value:0}},
 vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 vUV;uniform float opacity;
 void main(){vec2 p=(vUV-.5)*2.;float r=length(p);float edge=.81+.06*cos(atan(p.y,p.x)*7.);float a=smoothstep(0.,.28,edge-r)*opacity*.32;gl_FragColor=vec4(.20,.16,.19,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});}
export function createComicBurst246(T,scene,{mobile=false}={}){
 const maxActive=mobile?2:3,glowCount=mobile?5:8,smokeCount=mobile?5:8,streakCount=mobile?6:10,artCount=glowCount+smokeCount+streakCount;
 const panelCount=mobile?10:16,wheelCount=mobile?2:4;
 const active=[],pool=[],prepared=[];let serial=0,allocations=0,warmStatus='not-started';
 const panelGeo=panel(T),wheelGeo=new T.TorusGeometry(.37,.089,5,12),markGeo=new T.PlaneGeometry(2,2),box=new T.Box3(),center=new T.Vector3(),size=new T.Vector3(),dummy=new T.Object3D(),col=new T.Color(),warmCol=new T.Color(0xe8cbab);
 const artMat=new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,vertexShader:artVertex,fragmentShader:artFragment});
 const panelMat=new T.MeshBasicMaterial({color:0xffffff,side:T.FrontSide,transparent:true,opacity:0,depthWrite:false});
 const darkMat=new T.MeshBasicMaterial({color:0x302a33,side:T.FrontSide,transparent:true,opacity:0,depthWrite:false});
 function allocate(){
  const group=new T.Group();group.name='Comic burst · compact graphic layers';group.userData.cosmeticOnly=true;
  const g=new T.PlaneGeometry(1,1);g.setAttribute('artData',new T.InstancedBufferAttribute(new Float32Array(artCount*4),4).setUsage(T.DynamicDrawUsage));
  const art=new T.InstancedMesh(g,artMat,artCount);art.name='One compact illustrative effect layer';art.frustumCulled=false;art.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const panels=new T.InstancedMesh(panelGeo,panelMat.clone(),panelCount);panels.name='Decorative painted panel confetti';panels.frustumCulled=false;
  const wheels=new T.InstancedMesh(wheelGeo,darkMat.clone(),wheelCount);wheels.name='Decorative wheel silhouettes';wheels.frustumCulled=false;
  for(const m of [panels,wheels])m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // Allocate instanceColor up front, so the first effect never changes the
  // material program feature set. No dynamic PointLight changes.
  for(let i=0;i<panelCount;i++)panels.setColorAt(i,new T.Color(0xffffff));
  panels.instanceColor.setUsage(T.DynamicDrawUsage);
  const mark=new T.Mesh(markGeo,markMaterial(T));mark.rotation.x=-Math.PI/2;mark.name='Subtle illustrated ground tone';
  group.add(art,panels,wheels,mark);allocations++;
  return {group,art,panels,wheels,mark,age:0,scale:1,seed:0,ground:0,active:false,paint:new T.Color()};
 }
 // Preallocate every permitted active art group once; no first-trigger
 // geometry, material, texture or PointLight creation.
 for(let i=0;i<maxActive;i++)pool.push(allocate());
 function warm(renderer,camera){
  if(warmStatus!=='not-started'||!renderer||!camera)return;
  warmStatus='queued';
  const work=()=>{
   if(warmStatus!=='queued')return;
   const a=pool[0];if(!a){warmStatus='deferred';return;}
   const temp=new T.Scene(),target=new T.WebGLRenderTarget(8,8,{depthBuffer:false});
   const oldTarget=renderer.getRenderTarget(),oldShadow=renderer.shadowMap.enabled;
   const view=new T.PerspectiveCamera(50,1,.1,12);view.position.set(0,0,4);view.lookAt(0,0,0);
   try{
    renderer.shadowMap.enabled=false;renderer.setRenderTarget(target);
    for(const entry of pool){
     temp.add(entry.group);entry.group.visible=true;entry.mark.visible=true;
     for(const m of [entry.art,entry.panels,entry.wheels]){for(let i=0;i<m.count;i++)m.setMatrixAt(i,new T.Matrix4());m.instanceMatrix.needsUpdate=true;}
     const attrs=entry.art.geometry.attributes.artData;attrs.setXYZW(0,0,1,0,.01);attrs.needsUpdate=true;
     entry.panels.material.opacity=entry.wheels.material.opacity=.01;
     renderer.render(temp,view);
     temp.remove(entry.group);entry.group.visible=false;entry.panels.material.opacity=entry.wheels.material.opacity=0;
    }
    warmStatus='ready';
   }catch{warmStatus='deferred';}
   finally{for(const entry of pool){if(entry.group.parent===temp)temp.remove(entry.group);entry.group.visible=false;}renderer.setRenderTarget(oldTarget);renderer.shadowMap.enabled=oldShadow;renderer.shadowMap.needsUpdate=true;target.dispose();}

  };
  if(typeof requestIdleCallback==='function')requestIdleCallback(work,{timeout:1800});else if(typeof setTimeout==='function')setTimeout(work,100);
 }
 function remove(a){const i=active.indexOf(a);if(i>=0)active.splice(i,1);a.group.removeFromParent();a.group.visible=false;a.active=false;a.panels.material.opacity=0;a.wheels.material.opacity=0;a.mark.material.uniforms.opacity.value=0;pool.push(a);}
 function spawn(model){
  if(!model?.isObject3D)return null;
  if(active.length>=maxActive)remove(active[0]);
  const a=pool.pop();if(!a)return null;
  model.updateWorldMatrix(true,true);box.setFromObject(model);
  if(box.isEmpty()){model.getWorldPosition(center);size.set(2,1,3);}else{box.getCenter(center);box.getSize(size);}
  a.group.position.copy(center);a.group.visible=true;a.panels.visible=a.wheels.visible=true;a.age=0;a.active=true;a.seed=++serial*31;a.scale=clamp(Math.max(size.x,size.y,size.z)*.53,1,2.4);
  a.ground=box.isEmpty()?0:box.min.y-center.y;a.mark.visible=box.isEmpty()||box.min.y<1.25;a.mark.position.y=a.ground+.09;
  const paint=model.userData?.paint?.color||model.material?.color;a.paint.copy(paint?.isColor?paint:new T.Color(0x8c6358));
  for(let i=0;i<panelCount;i++){col.copy(a.paint);if(i%5===0)col.setHex(0x9cbac7);else if(i%4===0)col.setHex(0x3b333c);else col.lerp(warmCol,random(i+a.seed)*.27);a.panels.setColorAt(i,col);}
  a.panels.instanceColor.needsUpdate=true;scene.add(a.group);active.push(a);return a;
 }
 function set(mesh,i,x,y,z,sx,sy,sz=1,rx=0,ry=0,rz=0){
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
 }
 function update(dt,_camera){
  const delta=clamp(dt,0,.10);
  for(const a of [...active]){
   a.age+=delta;if(a.age>=BURST_PRESENTATION246.duration){remove(a);continue;}
   const t=a.age,f=burstFrame246(t),s=a.scale,seed=a.seed,attr=a.art.geometry.attributes.artData;
   let j=0;
   // Three tiny art populations share one instanced draw. Placement is
   // authored relative illustration composition, not physical dynamics.
   for(let i=0;i<glowCount;i++,j++){
    const angle=TAU*i/glowCount+seed*.02,r=s*(.20+.47*random(i+seed))*f.bloom,z=s*(.68+.40*random(i+seed*3))*(.43+.70*f.bloom);
    set(a.art,j,Math.cos(angle)*r,s*(.09+.27*f.bloom+.18*random(i+seed*5)),Math.sin(angle)*r,z*1.26,z);
    attr.setXYZW(j,0,random(i+seed)*TAU,angle*.3,f.flash*(.75+.25*random(i+seed+9)));
   }
   for(let i=0;i<smokeCount;i++,j++){
    const angle=TAU*i/smokeCount+seed*.01,stage=ease(t/1.1),r=s*(.17+.48*random(seed+i*2))*stage,z=s*(.36+.34*stage+.10*random(i+seed));
    set(a.art,j,Math.cos(angle)*r,s*(.16+.46*stage+.36*random(i+seed*7)),Math.sin(angle)*r,z*1.13,z);
    attr.setXYZW(j,1,random(i+seed*2)*TAU,angle*.2,.78*f.mist*clamp(t/.20));
   }
   for(let i=0;i<streakCount;i++,j++){
    const angle=TAU*i/streakCount+seed*.03,q=ease(t/.64),r=s*(.30+.88*random(i+seed*4))*q;
    set(a.art,j,Math.cos(angle)*r,s*(.19+.37*random(i+seed))*Math.sin(Math.PI*clamp(t/.8)),Math.sin(angle)*r,s*.12,s*.28);
    attr.setXYZW(j,2,0,angle,.86*clamp((.82-t)/.46));
   }
   a.art.instanceMatrix.needsUpdate=true;attr.needsUpdate=true;
   const p=ease(t/1.35),wave=Math.sin(Math.PI*clamp(t/1.4)),op=.90*f.pieces*ease((t-.08)/.20);
   for(let i=0;i<panelCount;i++){
    const angle=TAU*i/panelCount+random(seed+i)*.64,r=s*(.48+.91*random(seed+i*7))*p,h=s*(.35+.5*random(seed+i*3))*wave+a.ground*p*.67,k=s*(.18+.20*random(seed+i+6));
    set(a.panels,i,Math.cos(angle)*r,h,Math.sin(angle)*r,k,k*.80,k,angle*.4+t*1.8,angle+t*1.3,random(seed+i)*TAU+t*2.1);
   }
   for(let i=0;i<wheelCount;i++){
    const angle=TAU*i/wheelCount+seed*.02,r=s*(.67+.36*random(seed+i))*p,h=s*.63*wave+a.ground*p*.65,k=s*.20;
    set(a.wheels,i,Math.cos(angle)*r,h,Math.sin(angle)*r,k,k,k,angle+t*1.7,angle,t*2.0);
   }
   a.panels.instanceMatrix.needsUpdate=true;a.wheels.instanceMatrix.needsUpdate=true;
   a.panels.material.opacity=op;a.wheels.material.opacity=op;a.panels.visible=a.wheels.visible=op>.006;
   a.mark.scale.set(s*1.14,s*.82,1);a.mark.material.uniforms.opacity.value=.75*f.mark;
  }
 }
 function clear(){for(const a of [...active])remove(a);}
 function metrics(){return {active:active.length,pooled:pool.length,cosmeticOnly:true,allocations,warmStatus,maxDrawCallsPerEffect:4,dynamicLights:0,stages:active.map(a=>({age:a.age,confetti:panelCount+wheelCount,smoke:smokeCount,light:0,mark:a.mark.visible}))};}
 return {spawn,update,clear,warm,metrics,latest:()=>active.at(-1)||null};
}
