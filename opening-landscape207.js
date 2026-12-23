// Original period rural-scene artwork inspired by Annual 17 pp. 2–6.
// Instanced cultivated rows and roadside vegetation, deliberately quiet
// atmospheric changes and optional observations. No gameplay hazards.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
export const STRANDED_NOTES=[
 {id:'milepost',x:5.3,z:-33,range:2.6,label:'Read the milepost',text:'The old county milepost reads three miles to King’s Crossing. Its arrow has weathered away, but the road is empty in both directions.',cue:'window'},
 {id:'fence',x:-12.9,z:-40.8,range:2.7,label:'Look along the fence',text:'Someone has repaired every panel with identical new wire. On this side, the grass moves. Beyond it, nothing moves at all.',cue:'cut'},
 {id:'drain',x:-20.75,z:-52,range:2.5,label:'Observe the drainage ditch',text:'A channel leads into the cultivated field. There are no footprints, weeds or insects anywhere along its edge. Only a faint mechanical hum.',cue:'water'}
];
export function createOpeningMood(){return {time:0,unease:0,noted:new Set(),stage:0,landmarks:0,truckDust:0};}
export function openingMoodStep(s,dt,{stage=0,truck=false,x=0,z=0}={}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.10);s.time+=dt;s.stage=stage;
 const inField=x<-18&&z<-35&&z>-69,nearFence=x<-10&&z<-35&&z>-66;
 const levels=[0,.02,.08,.13,.24,.40,.63,.84,.90];
 const target=clamp((levels[clamp(stage,0,8)]??.9)+(inField?.12:nearFence?.04:0)+Math.min(.08,s.noted.size*.022));
 s.unease+=(target-s.unease)*(1-Math.exp(-.8*dt));
 s.truckDust+=(Number(truck)-s.truckDust)*(1-Math.exp(-(truck?2.5:1.4)*dt));
 return s.unease;
}
export function nearbyStrandedNote(s,x,z,stage){
 if(stage<3)return null;
 return STRANDED_NOTES.find(q=>!s.noted.has(q.id)&&Math.hypot(x-q.x,z-q.z)<=q.range)??null;
}
export function recordStrandedNote(s,q){if(!q||s.noted.has(q.id))return null;s.noted.add(q.id);return q.text;}

export function createOpeningLandscape(T,scene,{mobile=false}={}){
 const root=new T.Group();root.name='Annual 17 · county roadside scenic detail';scene.add(root);
 const time={value:0},unease={value:0},playerXZ={value:new T.Vector2(0,0)},cameraXZ={value:new T.Vector2(0,4)},state=createOpeningMood();
 let seed=20719;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const material=(color,roughness=.92)=>new T.MeshStandardMaterial({color,roughness});
 const obj=new T.Object3D(),col=new T.Color();
 const batch=(geo,mat,items,name,wind=false)=>{
  if(wind){
    mat.onBeforeCompile=s=>{
      const crop=name!=='Layered roadside grasses';
      s.uniforms.oTime=time;s.uniforms.oUnease=unease;
      if(crop){s.uniforms.oPlayerXZ=playerXZ;s.uniforms.oCameraXZ=cameraXZ;
       s.fragmentShader='varying vec2 oCropXZ; uniform vec2 oPlayerXZ; uniform vec2 oCameraXZ;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 corridor=oCameraXZ-oPlayerXZ;
        float along=clamp(dot(oCropXZ-oPlayerXZ,corridor)/max(.01,dot(corridor,corridor)),0.,1.);
        float separation=length(oCropXZ-(oPlayerXZ+corridor*along));
        float cropVisible=smoothstep(.36,.96,separation);
        float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
        if(grain>cropVisible)discard;`);
      }
      s.vertexShader='uniform float oTime; uniform float oUnease;\n'+(crop?'varying vec2 oCropXZ;\n':'')+s.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.0);
#ifdef USE_INSTANCING
 mvPosition=instanceMatrix*mvPosition;
 float bend=pow(max(0.,mvPosition.y),1.45);
 float phase=instanceMatrix[3].x*.65+instanceMatrix[3].z*.22;
 float swayA=sin(oTime*1.2+phase)*(.019*(1.-oUnease));
 float wrong=sin(oTime*2.1+instanceMatrix[3].x*.3)*.031*smoothstep(.52,.83,oUnease);
 mvPosition.x+=bend*(swayA+wrong);
 mvPosition.z+=bend*(swayA*.40+wrong*.35);
#endif
 ${crop?'oCropXZ=mvPosition.xz;':''}
 mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
    };mat.customProgramCacheKey=()=>name;
  }
  const m=new T.InstancedMesh(geo,mat,items.length);m.name=name;m.receiveShadow=true;m.castShadow=!mobile && items.length<400;
  for(let i=0;i<items.length;i++){
   const a=items[i];obj.position.set(a.x,a.y,a.z);obj.rotation.set(a.rx||0,a.ry||0,a.rz||0);obj.scale.set(a.sx??1,a.sy??1,a.sz??1);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);
   if(a.c){col.set(a.c);m.setColorAt(i,col);}
  }
  m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();root.add(m);return m;
 };
 // Folded blade with actual camber. Narrow at its tip, veined central ridge;
 // proportions follow the tall green leaves around Sharon in p. 5.
 function bladeGeometry(){
  const p=[],idx=[];for(let j=0;j<=10;j++){const t=j/10,w=.138*Math.pow(Math.sin(Math.PI*t),.85)+.002,y=t*1.35,z=t*t*.61;for(let i=-1;i<=1;i++)p.push(i*w,y,z+(i===0?.032*Math.sin(Math.PI*t):0));}
  for(let j=0;j<10;j++)for(let i=0;i<2;i++){const a=j*3+i,b=a+1;idx.push(a,b,a+3,b,b+3,a+3);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 const blade=bladeGeometry(),stems=[],leaves=[],veins=[],buds=[],spikes=[],rows=[];
 for(let r=0;r<7;r++){
  const cx=-39+r*3.25; rows.push({x:cx,y:.053,z:-52,sx:.46,sy:30.7,sz:.087,rx:Math.PI/2,c:r%2?0x8f795d:0x988064});
  for(let j=0;j<10;j++){
   const cz=-66+j*3.05,h=2.55+(r+j)%3*.025;
   stems.push({x:cx,y:h*.37,z:cz,sx:1,sy:h*.74,sz:1,c:0xa4b557});
   for(let k=0;k<11;k++){
    const a=k*2.399+r*.51+j*.13;const height=.035+k*.105;
    leaves.push({x:cx,y:height,z:cz,ry:a,rz:.06*Math.sin(a),sx:.87,sy:1.32- k*.031,sz:1.16,c:k%2?0x87a34d:0xadc36b});
   }
   for(let k=0;k<5;k++){const a=k*2.399+j*.27;leaves.push({x:cx+Math.cos(a)*.22,y:.04,z:cz+Math.sin(a)*.48,ry:a,sx:.62,sy:1.35,sz:.57,c:k%2?0x8c9d4e:0xa8b95f});}
   // Violet clustered seeds form a tall tapered head, rather than geometric cones.
   for(let ring=0;ring<7;ring++){
    const y=1.43+ring*.15,w=.22*(1-.07*ring);
    for(let a=0;a<3;a++){
     const az=a*Math.PI*2/3+ring*.87;
     buds.push({x:cx+Math.cos(az)*w*.68,y,z:cz+Math.sin(az)*w*.68,sx:w*.74,sy:.195,sz:w*.71,ry:az,c:ring%3===0?0xad618d:ring%3===1?0x834068:0xc07498});
    }
   }
   spikes.push({x:cx,y:2.52,z:cz,sx:.105,sy:.24,sz:.11,c:0x8f477e});
  }
 }
 const leafMat=material(0xe8e9cd);leafMat.side=T.DoubleSide;
 batch(new T.CylinderGeometry(1,1,1,12),material(0xb6a487),rows,'Raised rounded cultivated soil ridges');
 batch(new T.CylinderGeometry(.044,.071,1,7),material(0xd9deb8),stems,'Seventy living stalks',true);
 batch(blade,leafMat,leaves,'Cambered leaf canopy',true);
 batch(new T.SphereGeometry(1,8,6),material(0xf4dfee,.82),buds,'Clustered violet botanical crowns',true);
 batch(new T.SphereGeometry(1,8,6),material(0xe6cee0),spikes,'Tapered violet upper heads',true);
 // Country-side shoulder detail: variegated grasses, clover and stones.
 const grasses=[],grassFlowers=[],stones=[];
 for(let i=0;i<(mobile?450:760);i++){
  const side=i%2?1:-1,z=-67+rand()*166,x=side*(5.45+rand()*4.25);
  if(Math.abs(x-7.4)<1.1&&Math.abs(z+18)<2.8)continue;
  if(side<0&&z>-50&&z<-35)continue;
  for(let k=0;k<2;k++)grasses.push({x:x+(rand()-.5)*.24,y:.012,z:z+(rand()-.5)*.23,ry:rand()*6.28,sx:.31+rand()*.35,sy:.30+rand()*.48,sz:.39+rand()*.45,c:[0x7b923c,0x9eaa52,0x687f40][i%3]});
  if(i%8===0)grassFlowers.push({x,y:.14+rand()*.20,z,sx:.055,sy:.07,sz:.055,c:i%16?0xe4d5a7:0xc9ae65});
  if(i%4===0)stones.push({x:side*(4.07+rand()*1.1),y:.059,z,sx:.06+rand()*.10,sy:.025+rand()*.038,sz:.045+rand()*.125,ry:rand()*Math.PI,c:0xa89b7e});
 }
 const grassMat=material(0xdce4c1);grassMat.side=T.DoubleSide;
 batch(blade,grassMat,grasses,'Layered roadside grasses',true);
 batch(new T.IcosahedronGeometry(1,0),material(0xead8a1),grassFlowers,'Roadside wildflowers');
 batch(new T.DodecahedronGeometry(1,0),material(0xc1b199),stones,'Gravel shoulder stones');
 // Faint tar repairs, worn wheel tracks and narrow branching cracks on the
 // road surface make the country lane feel used rather than painted flat.
 const patches=[],crackPositions=[];
 for(let i=0;i<105;i++){
  const x=(i%2?1:-1)*(1.08+rand()*1.9),z=-67+rand()*163,theta=rand()*6.28,len=.52+rand()*.72;
  patches.push({x,y:.0681,z,sx:.16+rand()*.21,sy:.001,sz:len,ry:(rand()-.5)*.30,c:0x62645e});
  const a=new T.Vector3(x,.069,z);for(let j=0;j<3;j++){const b=new T.Vector3(a.x+Math.cos(theta+j*.21)*len/3,.069,a.z+Math.sin(theta+j*.21)*len/3);if(Math.abs(b.x)<3.65)crackPositions.push(a.x,a.y,a.z,b.x,b.y,b.z);a.copy(b);}
 }
 batch(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0x5d5c55,opacity:.15,transparent:true,depthWrite:false}),patches,'Weathered road tar repairs');
 const crackGeo=new T.BufferGeometry();crackGeo.setAttribute('position',new T.Float32BufferAttribute(crackPositions,3));const cracks=new T.LineSegments(crackGeo,new T.LineBasicMaterial({color:0x514f48,transparent:true,opacity:.31,depthWrite:false}));root.add(cracks);
 // Low rolling county horizon beyond the walkable world. No terrain overlap
 // with the roadway or story-critical route.
 const hills=[],hillMats=[0x758658,0x626f50,0x8a9764,0x687c51];
 for(let i=0;i<12;i++){const side=i%2?1:-1;hills.push({x:side*(72+rand()*42),y:-2.3,z:-66+rand()*170,sx:32+rand()*28,sy:6+rand()*7,sz:24+rand()*30,c:hillMats[i%4]});}
 batch(new T.SphereGeometry(1,24,12),material(0x9aa578),hills,'Distant rolling farmland');
 // Catenary overhead lines are actual curved world geometry.
 const wireMat=material(0x373b3f,.86);
 for(const side of [-1,1])for(let i=0;i<6;i++)for(const dx of [-.8,.8]){
  const z=-66+i*22;const pts=[];for(let k=0;k<=10;k++){const t=k/10;pts.push(new T.Vector3(side*8.9+dx,7.27-.82*4*t*(1-t),z+t*22));}
  const wire=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),11,.018,4,false),wireMat);wire.name='Sagging county power line';root.add(wire);
 }
 // Weathered milepost, farm notice and raised drainage edge. Notice art is
 // original text drawn locally, not a scan. Objects are safely off the route.
 function plaque(name,x,z,text,rot=0){
  const g=new T.Group();g.name=name;g.position.set(x,0,z);g.rotation.y=rot;root.add(g);
  const wood=material(0x685c48),metal=material(0x65766b);
  const pole=new T.Mesh(new T.BoxGeometry(.13,1.62,.15),wood);pole.position.y=.81;g.add(pole);
  const frame=new T.Mesh(new T.BoxGeometry(.92,.47,.07),metal);frame.position.y=1.37;g.add(frame);
  const c=document.createElement('canvas');c.width=320;c.height=150;const a=c.getContext('2d');a.fillStyle='#d5ca9e';a.fillRect(0,0,320,150);a.strokeStyle='#5f654c';a.lineWidth=7;a.strokeRect(5,5,310,140);a.textAlign='center';a.fillStyle='#293b31';a.font='bold 28px Georgia';text.split('|').forEach((line,i)=>a.fillText(line,160,57+i*42));
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const board=new T.Mesh(new T.PlaneGeometry(.85,.40),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));board.position.set(0,1.37,.04);g.add(board);
  return g;
 }
 plaque('Original county road milepost',5.4,-33,'KING’S CROSSING|3 MILES',-.28);
 plaque('Farm fence warning',-17.9,-40.7,'PRIVATE FIELD|COUNTY FARMS',Math.PI/2);
 const ditch=new T.Mesh(new T.BoxGeometry(.43,.035,9.4),material(0x595950));ditch.position.set(-20.8,.058,-53.2);root.add(ditch);
 const ditchEdge=material(0x847c5c);for(const side of [-1,1]){const o=new T.Mesh(new T.BoxGeometry(.13,.085,9.4),ditchEdge);o.position.set(-20.8+side*.25,.082,-53.2);root.add(o);}
 // Ambient dust hangs briefly behind the truck without obstructing gameplay.
 const cc=document.createElement('canvas');cc.width=128;cc.height=128;const cx=cc.getContext('2d'),grad=cx.createRadialGradient(64,64,0,64,64,61);grad.addColorStop(0,'rgba(231,221,185,.65)');grad.addColorStop(.5,'rgba(201,190,152,.28)');grad.addColorStop(1,'rgba(190,185,165,0)');cx.fillStyle=grad;cx.fillRect(0,0,128,128);const dustTexture=new T.CanvasTexture(cc);
 const dust=[];for(let i=0;i<8;i++){const m=new T.SpriteMaterial({map:dustTexture,opacity:0,transparent:true,depthWrite:false});const q=new T.Sprite(m);q.scale.set(2.1,1.05,1);root.add(q);dust.push(q);}
 const shadeTexture=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const a=c.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(26,32,36,.56)');g.addColorStop(.45,'rgba(22,28,36,.28)');g.addColorStop(1,'rgba(22,28,36,0)');a.fillStyle=g;a.fillRect(0,0,128,128);return new T.CanvasTexture(c);})();
 // Low drifting bands outside the cultivated paths move as the sky turns.
 const fieldHaze=[];for(let i=0;i<8;i++){const q=new T.Sprite(new T.SpriteMaterial({map:dustTexture,color:0x8796ae,opacity:0,transparent:true,depthWrite:false}));q.position.set(-39+i*2.5,.52,-64+(i%4)*5.7);q.scale.set(6.2,1.4,1);root.add(q);fieldHaze.push(q);}
 const drifts=[];for(let i=0;i<7;i++){const p=new T.Mesh(new T.PlaneGeometry(17,4.5),new T.MeshBasicMaterial({map:shadeTexture,transparent:true,opacity:0,depthWrite:false,color:0xffffff}));p.rotation.x=-Math.PI/2;p.position.set(-29,.131,-66+i*4.4);root.add(p);drifts.push(p);}
 function update(dt,params={}){
  openingMoodStep(state,dt,params);time.value=state.time;unease.value=state.unease;playerXZ.value.set(params.x??0,params.z??0);cameraXZ.value.set(params.cameraX??0,params.cameraZ??4);
  for(let i=0;i<dust.length;i++){
   const p=dust[i],t=i/8;p.visible=state.truckDust>.02;
   p.material.opacity=state.truckDust*(1-t)*.56;p.position.set((params.truckX??1)+(i%2?-.6:.7)+Math.sin(state.time*2+i)*.23,.4+t*.5,(params.truckZ??-53)-2.3-t*8.6);
   p.scale.set(2+t*3.4,.8+t*.8,1);
  }
  for(let i=0;i<fieldHaze.length;i++){const p=fieldHaze[i];p.material.opacity=smooth(.39,.86,state.unease)*(.19+.07*Math.sin(state.time*.33+i));p.position.z=-64+(i%4)*5.7+Math.sin(state.time*.23+i)*1.3;}
  for(let i=0;i<drifts.length;i++){const p=drifts[i];p.material.opacity=smooth(.45,.82,state.unease)*.46;p.position.x=-30.2+Math.sin(state.time*.4+i)*2.4;}
  return state.unease;
 }
 function clear(){for(const q of dust)q.visible=false;for(const q of [...drifts,...fieldHaze])q.material.opacity=0;unease.value=0;state.unease=0;}
 return {root,state,update,clear,metrics:()=>({unease:+state.unease.toFixed(3),notes:[...state.noted],stage:state.stage,crops:70,leafInstances:leaves.length,budInstances:buds.length,grassInstances:grasses.length,scenicDrawables:root.children.length,truckDust:+state.truckDust.toFixed(3)})};
}
