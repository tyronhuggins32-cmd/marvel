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
export const FIRE_ART244=Object.freeze({
 prop:Object.freeze({name:'Apricot ink petals',layout:'compact',width:.77,height:.94,travel:.78,smoke:.63,tint:[0x913547,0xff8a34,0xffdb7b,0xfff9da],smokeTint:0x746275,style:0,counts:[.78,.68,.81,.75]}),
 vehicle:Object.freeze({name:'Orchid-gold folded flare',layout:'wide',width:1.10,height:.94,travel:.65,smoke:.93,tint:[0x9b3465,0xf36e33,0xffda65,0xfff7cc],smokeTint:0x605d79,style:1,counts:[1,.86,1,.8]}),
 tree:Object.freeze({name:'Scarlet corkscrew ribbons',layout:'vertical',width:.71,height:1.62,travel:.88,smoke:.68,tint:[0x952f3d,0xf94632,0xffb853,0xffefbe],smokeTint:0x696b64,style:2,counts:[.9,.72,.86,.6]}),
 timber:Object.freeze({name:'Honey brush tongues',layout:'surface',width:1.06,height:1.00,travel:.66,smoke:.66,tint:[0x9b431f,0xfa8b26,0xffe28b,0xfffae0],smokeTint:0x88705e,style:3,counts:[.89,.68,.83,.6]}),
 roof:Object.freeze({name:'Raspberry scroll crests',layout:'panoramic',width:1.19,height:.70,travel:.72,smoke:.87,tint:[0x7e294b,0xec4662,0xffa45a,0xffe2a9],smokeTint:0x706078,style:4,counts:[1,.80,.81,.8]}),
 relay:Object.freeze({name:'Prismatic energy fold',layout:'compact',width:.70,height:1.17,travel:.88,smoke:.36,tint:[0x503aa4,0xb275ed,0xaedcff,0xffffe0],smokeTint:0x86769e,style:5,counts:[.7,.38,.7,.7]}),
});
export const fireArtProfile244=kind=>FIRE_ART244[kind]||FIRE_ART244.prop;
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
// Art-directed folded sheets, rooted in world space instead of turning
// towards the camera. The folds ripple like illustrated ribbon strokes.
const sheetVertex=`
 attribute vec4 effectData;uniform float clock;
 varying vec2 vUV;varying vec4 vArt;varying float vFold;
 void main(){
  vUV=uv;vArt=effectData;
  float y=uv.y,x=(uv.x-.5)*2.,s=effectData.x,t=clock*3.3+s*17.7;
  vec3 p=position;
  p.x+=pow(y,1.3)*(.09*sin(t+y*6.4)+.065*sin(t*1.54+y*11.3+s*6.));
  p.z=(sin(x*3.14159+y*5.8+t*.9)*.09+sin(t*.72+y*7.)*.13)*pow(y,.9);
  vFold=.5+.5*sin(x*4.2+y*5.8+t*.82);
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
 }`;
const flameFragment=`
 varying vec2 vUV;varying vec4 vArt;varying float vFold;
 uniform float clock,artStyle;uniform vec3 outerColor,midColor,goldColor,hotColor;
 void main(){
  float y=vUV.y,x=(vUV.x-.5)*2.,seed=vArt.x,t=clock*4.+seed*17.7;
  float center=.14*sin(y*7.+t*.81)*y+.09*sin(y*18.-t*.93)*y*y;
  float wave=.14*sin(y*17.+seed*7.+t*.94)+.09*sin(y*28.-t*1.22);
  float width=(.81+.105*sin(seed*13.))*pow(max(0.,1.-y),.69);
  width*=.84+wave;
  width+=.07*sin(y*10.+t)*y*(1.-y);
  // Six intentionally illustrative shapes, not material or combustion simulation.
  if(artStyle<.5){width*=.92+.16*sin(y*10.+seed*5.);center*=.50;}
  else if(artStyle<1.5){center+=.19*y*sin(y*4.+seed*15.);width*=.85+.22*sin(y*14.+seed*2.);}
  else if(artStyle<2.5){center+=.24*y*sin(y*9.+t*.7+seed*7.);width*=.73+.18*cos(y*19.+t);}
  else if(artStyle<3.5){center+=.13*y*sin(seed*22.);width*=1.12-.28*abs(sin(y*15.+seed*5.));}
  else if(artStyle<4.5){center+=.34*y*sin(seed*15.+t*.5);width*=1.08+.22*cos(y*7.+t);}
  else {center+=.22*y*sin(y*13.+t);width*=.66+.15*sin(y*17.-t);}
  float d=width-abs(x-center);
  float foot=smoothstep(0.,.045,y);
  float tip=1.-smoothstep(.94,.995,y);
  float mask=smoothstep(-.025,.025,d)*foot*tip;
  float ink=smoothstep(.035,.10,d);
  vec3 wine=mix(vec3(.10,.018,.040),outerColor,.63);
  vec3 col=mix(wine,midColor,ink);
  float fold=smoothstep(.30,.64,vFold);
  float band=smoothstep(.14,.29,d)*(.83+.17*fold);
  col=mix(col,goldColor,band*(1.-smoothstep(.72,.97,y)*.46));
  float streak=smoothstep(.065,.22,d)*(1.-smoothstep(.22,.74,y))*(.6+.40*fold);
  float core=streak*(1.-smoothstep(.20,.52,abs(x-center+.10*sin(y*15.+t))));
  col=mix(col,hotColor,core);
  // A narrow asymmetrical graphic highlight travels through the center,
  // suggesting a hand-inked flickering fold rather than homogeneous noise.
  float inkCrease=(1.-smoothstep(.03,.10,abs(x-center-.22*sin(y*10.-t))))*smoothstep(.34,.48,y)*(1.-smoothstep(.61,.77,y))*.36;
  col=mix(col,midColor,inkCrease*ink);
  float alpha=mask*(.79+.18*ink)*vArt.w;
  if(alpha<.012)discard;
  gl_FragColor=vec4(col,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
// Physically modeled, rounded graphic smoke puffs use softly outlined,
// cel-painted faces. These are decorative meshes with no physics bodies.
const puffVertex=`
 attribute vec4 effectData;uniform float clock;
 varying vec2 vUV;varying vec4 vArt;varying vec3 vN,vP;
 void main(){
  vUV=uv;vArt=effectData;
  vec3 p=position;
  float s=effectData.x,t=clock*.45+s*19.;
  float lobe=1.+.10*sin(p.x*10.+p.y*6.+s*19.+t)+.07*cos(p.z*11.-p.y*7.+t*.7);
  p*=lobe;
  vec4 mv=modelViewMatrix*instanceMatrix*vec4(p,1.);
  vN=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);
  vP=p;
  gl_Position=projectionMatrix*mv;
 }`;
const smokeFragment=`
 varying vec2 vUV;varying vec4 vArt;varying vec3 vN,vP;
 uniform float clock;uniform vec3 smokeColor;
 void main(){
  float face=abs(normalize(vN).z),age=vArt.y;
  float brush=.5+.5*sin(vP.x*24.+sin(vP.y*17.)*2.+vP.z*13.);
  float shade=.65+.35*normalize(vN).y;
  vec3 shadow=smokeColor*.44,lit=mix(smokeColor,vec3(.49,.45,.45),age*.32);
  float pass=smoothstep(.11,.51,shade*face+.055*brush);
  vec3 col=mix(shadow,lit,pass);
  float rim=1.-smoothstep(.12,.40,face);
  col=mix(col,shadow*.89,rim*.44);
  float dots=step(.66,fract(vP.x*20.+vP.z*13.))*step(.64,fract(vP.y*22.));
  col*=1.-dots*.15*(1.-pass);
  float shape=smoothstep(.04,.46,face);
  float alpha=vArt.w*shape*(.70+.24*smoothstep(.40,.83,face));
  if(alpha<.008)discard;
  gl_FragColor=vec4(col,alpha);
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
export function artAnchor244(layout,i,bounds){
 const {x,y,z}=bounds,k=hash(i*31.127+7),j=hash(i*5.73+11.2),ang=i*2.399963;
 if(layout==='panoramic')return {x:(k-.5)*x*.82,y:y*.79,z:(j-.5)*z*.82};
 if(layout==='wide')return {x:(k-.5)*x*.82,y:y*(.13+.16*j),z:(j-.5)*z*.72};
 if(layout==='vertical')return {x:Math.cos(ang)*x*.34,y:y*(.12+.62*j),z:Math.sin(ang)*z*.34};
 if(layout==='surface')return {x:(k-.5)*x*.77,y:y*(.16+.35*j),z:(j-.5)*z*.74};
 return {x:Math.cos(ang)*x*.34,y:y*(.10+.30*j),z:Math.sin(ang)*z*.34};
}
export function createEnvironmentalFireVFX244(T,scene,{mobile=false}={}){
 const maxFires=mobile?16:28,counts={flames:mobile?18:28,smoke:mobile?8:14,embers:mobile?14:24,halo:mobile?6:10};
 const effects=new Set(),active=new Set(),pool=[];let clock=0,allocations=0;
 const light=new T.PointLight(0xff963e,0,7,2);light.name='Environment fire art highlight';scene.add(light);
 const lightOffset=new T.Vector3(),dummy=new T.Object3D(),box=new T.Box3(),size=new T.Vector3(),center=new T.Vector3(),sampleRay=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
 const makeLayer=(name,count,fragment,blending=T.NormalBlending,renderOrder=0,style="card")=>{
  const geo=style==="sheet"?new T.PlaneGeometry(1,1,4,10):style==="puff"?new T.SphereGeometry(.5,mobile?16:20,mobile?12:14):new T.PlaneGeometry(1,1),attr=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('effectData',attr);
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:style==="puff"?T.FrontSide:T.DoubleSide,blending,
   uniforms:{clock:{value:0},artStyle:{value:0},outerColor:{value:new T.Color()},midColor:{value:new T.Color()},goldColor:{value:new T.Color()},hotColor:{value:new T.Color()},smokeColor:{value:new T.Color()}},
   vertexShader:style==="sheet"?sheetVertex:style==="puff"?puffVertex:vertex,fragmentShader:fragment});
  const m=new T.InstancedMesh(geo,mat,count);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.renderOrder=renderOrder;m.name=name;
  return m;
 };
 function allocate(){
  const root=new T.Group();root.name='Layered environmental fire VFX';root.visible=true;
  const flames=makeLayer('World-space illustrated flame folds',counts.flames,flameFragment,T.NormalBlending,17,'sheet');
  const smoke=makeLayer('Cel-painted smoke sculptures',counts.smoke,smokeFragment,T.NormalBlending,16,'puff');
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
  const art=pool.pop()||allocate(),profile=fireArtProfile244(target.kind);
  art.root.visible=true;art.root.name='Environmental VFX: '+profile.name;art.profile=profile;
  art.phase=hash(++make.serial)*TAU;art.age=0;art.sockets=null;art.socketWorld=[];art.sideSocket=[];art.socketNormals=[];art.socketNormalWorld=[];art.surfaceY=0;
  const [outer,mid,gold,hot]=profile.tint;
  for(const m of [art.flames,art.smoke,art.embers,art.halo]){
   const u=m.material.uniforms;u.outerColor.value.setHex(outer);u.midColor.value.setHex(mid);u.goldColor.value.setHex(gold);u.hotColor.value.setHex(hot);u.smokeColor.value.setHex(profile.smokeTint);u.artStyle.value=profile.style;m.visible=true;
  }
  for(let i=0;i<4;i++){const key=['flames','smoke','embers','halo'][i];art[key].count=Math.max(3,Math.round(counts[key]*profile.counts[i]));}
  art.glow.material.uniforms.strength.value=0;art.scorch.material.uniforms.strength.value=0;
  art.glow.material.uniforms.tint.value.setHex(gold);scene.add(art.root);target.fx=art.root;target.fireArt=art;effects.add(target);return art.root;
 }
 make.serial=0;
 function remove(target){
  if(!target?.fireArt){if(target)target.fx=null;return;}
  const a=target.fireArt;a.root.removeFromParent();a.root.visible=false;a.glow.material.uniforms.strength.value=0;a.scorch.material.uniforms.strength.value=0;
  target.fx=null;target.fireArt=null;effects.delete(target);pool.push(a);
 }
 function instance(m,i,x,y,z,w,h,seed,age,angle,opacity,orientation=0,depth=1){
  dummy.position.set(x,y,z);dummy.rotation.set(0,orientation,0);dummy.scale.set(Math.max(.001,w),Math.max(.001,h),Math.max(.001,depth));dummy.updateMatrix();
  m.setMatrixAt(i,dummy.matrix);m.geometry.attributes.effectData.setXYZW(i,seed,age,angle,clamp(opacity));
 }
 function finish(m){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.effectData.needsUpdate=true;m.material.uniforms.clock.value=clock;}
 // Art sockets are sampled from the already-visible mesh solely to
 // attach illustrated fold bases to rendered surfaces. They have no effect on
 // gameplay contact, activation or the object's state.
 function updateSockets(a,target,b,c){
  const m=target.m,visual={x:clamp(b.x,.35,8),y:clamp(b.y,.35,7),z:clamp(b.z,.35,8)};
  if(!a.sockets){
   a.sockets=[];m.updateWorldMatrix(true,true);
   const n=a.profile.layout==='vertical'?(mobile?9:13):(mobile?7:11);
   for(let i=0;i<n;i++){
    const fallback=artAnchor244(a.profile.layout,i+Math.floor(a.phase*10),visual);
    let hit=null,sideHit=false;
    const lateral=a.profile.layout==='vertical'?i%2===1:a.profile.layout==='panoramic'?false:a.profile.layout==='surface'?i%4!==3:i%3===0;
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
    const normal=hit?.face?hit.face.normal.clone().transformDirection(hit.object.matrixWorld):new T.Vector3(0,1,0);
    if(hit?.face)point.addScaledVector(normal,sideHit?.075:.012);
    point.y+=.012;a.sockets.push(m.worldToLocal(point));a.socketWorld.push(new T.Vector3());a.sideSocket.push(sideHit);
    a.socketNormals.push(normal.transformDirection(new T.Matrix4().copy(m.matrixWorld).invert()));a.socketNormalWorld.push(new T.Vector3());
   }
  }
  a.surfaceY=0;
  m.updateWorldMatrix(true,false);
  a.sockets.forEach((v,i)=>{const world=a.socketWorld[i];world.copy(v);m.localToWorld(world);world.sub(a.root.position);a.socketNormalWorld[i].copy(a.socketNormals[i]).transformDirection(m.matrixWorld);a.surfaceY+=world.y/a.sockets.length;});
 }
 function draw(a,b){
  const p=a.profile,visualSize={x:clamp(b.x,.35,8),y:clamp(b.y,.35,7),z:clamp(b.z,.35,8)};
  const extent=Math.max(visualSize.x,visualSize.z),near=Math.min(visualSize.x,visualSize.z);
  // Art scales only; normalized screen composition instead of a thermal model.
  const w=clamp(Math.sqrt(Math.max(.20,near*extent))*.43,.43,1.65)*p.width;
  const h=clamp(.58+visualSize.y*.17+extent*.16,.78,2.20)*p.height;
  const intro=clamp(a.age*4),flow=clock+a.phase;
  for(let i=0;i<a.flames.count;i++){
   // Several differently oriented folds share visual sockets. They form
   // a dimensional wreath from all angles, with visible animated tips.
   const seed=hash(i*2.37+a.phase),slot=i%a.socketWorld.length,anchor=a.socketWorld[slot],side=a.sideSocket[slot];
   const age=wrap(a.age*(.83+.34*seed)+hash(i*7.3+a.phase)),grounded=i%5!==4;
   const rise=grounded?0:age*h*.40,tall=i%5===0,pulse=.81+.19*Math.sin(age*Math.PI);
   const W=w*(tall?.73:1.16)*(.78+.42*seed)*pulse*(side?.79:1);
   const H=h*(tall?1.39:grounded?1.0:.84)*(.75+.30*hash(i+17.6))*pulse*(side?.82:1);
   const normal=a.socketNormalWorld[slot],surface=side&&Math.abs(normal.y)<.7;
   const angle=surface?Math.atan2(normal.x,normal.z)+(Math.floor(i/a.socketWorld.length)-.5)*.25:slot*2.399963+(Math.floor(i/a.socketWorld.length)%3)*1.570796+a.phase;
   const fade=(grounded?.83+.13*Math.sin(age*Math.PI):clamp(Math.sin(age*Math.PI)*2.4))*(.86+.14*seed)*intro;
   const shift=(surface?.055:0)+(grounded?w*.032:age*w*.18);
   instance(a.flames,i,anchor.x+Math.sin(angle)*shift,anchor.y+H*.49+rise,anchor.z+Math.cos(angle)*shift,W,H,seed,age,0,fade,angle,W);
  }
  for(let i=0;i<a.smoke.count;i++){
   const seed=hash(i*7.37+a.phase),anchor=a.socketWorld[(i*5+7)%a.socketWorld.length];
   const age=wrap(a.age*(.29+.09*seed)+hash(i*9.71+a.phase)),lift=h*(.65+age*2.25);
   const W=w*(.53+age*.95)*(1+.20*seed),H=W*(.92+.20*seed),fade=clamp(Math.sin(age*Math.PI)*1.62)*(.82-.31*age)*p.smoke*intro;
   const drift=age*age*w*.94;
   instance(a.smoke,i,anchor.x*.80+Math.sin(flow*.34+i)*drift,anchor.y+lift,anchor.z*.80+Math.cos(flow*.29+i)*drift,W,H,seed,age,0,fade,flow*.23+i*.77,W*(.81+.19*seed));
  }
  for(let i=0;i<a.embers.count;i++){
   const seed=hash(i*11.1+a.phase),anchor=a.socketWorld[(i*3+5)%a.socketWorld.length];
   const age=wrap(a.age*(.50+.79*seed)+hash(i*2.78+a.phase)),angle=i*2.399963+flow*.28,spread=w*(.12+.66*age);
   const width=.020+.038*seed;
   const opacity=clamp(Math.sin(age*Math.PI)*2.4)*intro*.82;
   instance(a.embers,i,anchor.x+Math.cos(angle)*spread,anchor.y+h*(.23+1.61*age),anchor.z+Math.sin(angle)*spread,width,width*(1.25+seed*1.05),seed,age,-Math.sin(angle)*.54,opacity);
  }
  for(let i=0;i<a.halo.count;i++){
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
  active.clear();for(const target of targets)active.add(target);const camera=scene.userData.fireCamera;let closest=null,dist=Infinity;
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
  if(closest){light.position.copy(closest.root.position).add(lightOffset.set(0,closest.surfaceY+.50,0));light.intensity=(mobile?.82:1.32)*(.91+.09*Math.sin(clock*8));}else light.intensity=0;
 }
 function clear(){for(const t of [...effects])remove(t);light.intensity=0;}
 return {make,remove,update,clear,metrics:()=>({burning:effects.size,limit:maxFires,physics:'art-directed-graphic-vfx244',presentation:'folded-ink-sheets-and-sculpted-smoke',activeParticles:[...effects].reduce((n,t)=>{let a=t.fireArt;return n+a.flames.count+a.smoke.count+a.embers.count+a.halo.count},0),simulatedPlumes:[...effects].reduce((n,t)=>n+t.fireArt.flames.count+t.fireArt.smoke.count,0),pooled:pool.length,allocations,profiles:[...effects].map(t=>t.fireArt?.profile?.name)})};
}
