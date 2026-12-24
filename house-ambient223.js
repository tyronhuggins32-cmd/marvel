// Small, visual-only household cloth and hanging fixtures. No player physics,
// structural colliders or interactive damage state is modified.
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const lamps=[0xc5a878,0xa7b3ae,0xb99573,0xc3c5aa];
const cloths=[0xb6987c,0x94aaa3,0xb1b6a0,0xb79cab];
function phaseFor(home){return Math.abs(home.x*.27+home.z*.41)%6.28318530718;}
export function stepHousePendulum223(state,dt,{gustX=0,gustZ=0,gravity=9.8,length=.52,drag=2.4,maxAngle=.22}={}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.075);
 for(let t=dt;t>1e-6;){const h=Math.min(t,1/120);t-=h;
  for(const [a,v,gust] of [['x','vx',gustX],['z','vz',gustZ]]){
   state[v]+=(-gravity/length*Math.sin(state[a])-drag*state[v]+gust)*h;
   state[a]+=state[v]*h;
   if(Math.abs(state[a])>maxAngle){state[a]=clamp(state[a],-maxAngle,maxAngle);state[v]*=-.3;}
  }
 }
 return state;
}
function mesh(T,parent,geo,mat,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function makeCurtain(T,root,material,width,height,offset,side,seed){
 const group=new T.Group();group.position.x=offset;root.add(group);
 const columns=12,rows=8,count=(columns+1)*(rows+1);
 const verts=new Float32Array(count*3),uv=new Float32Array(count*2),index=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){const k=j*(columns+1)+i;uv[2*k]=i/columns;uv[2*k+1]=1-j/rows;
  if(j<rows&&i<columns){let a=k,b=k+1,c=k+columns+1,d=c+1;index.push(a,c,b,b,c,d);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(verts,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(index);
 const drape=mesh(T,group,geo,material);drape.frustumCulled=false;drape.name='Hanging pleated cloth';
 const state={x:0,z:0,vx:0,vz:0};
 function step(dt,time,wind){
  stepHousePendulum223(state,dt,{gustX:wind*(.66+.16*Math.sin(time*1.3+seed)),gustZ:Math.sin(time*1.9+seed)*.9,gravity:9.8,length:.78,drag:3.8,maxAngle:.16});
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
   const u=i/columns,v=j/rows,k=j*(columns+1)+i;
   const sway=state.x*height*v*v;
   const ripple=Math.sin(u*Math.PI*6)*.026*(.64+.36*v);
   const hem=.016*Math.sin(u*9.4+seed)*v*v;
   const inward=side*width*(.12*v+.06*Math.sin(v*Math.PI));
   verts[3*k]=(u-.5)*width*(.82+.18*v)+inward+state.z*.13*v;
   verts[3*k+1]=-v*height+hem+Math.abs(sway)*.13*v;
   verts[3*k+2]=ripple+sway+Math.sin(time*2.1+u*7+seed-v*3)*.038*v*v*wind;
  }
  geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
 }
 step(0,0,0);
 return {group,step,state,geometry:geo};
}
function makeWindow(T,parent,mat,rod,x,z,heading,seed,width=1.38,mountLength=.17){
 const group=new T.Group();group.position.set(x,2.48,z);group.rotation.y=heading;group.name='Pleated window drapery';parent.add(group);
 const bar=mesh(T,group,new T.CylinderGeometry(.025,.025,width+.20,10),rod,0,.025,0);bar.rotation.z=Math.PI/2;
 for(const side of [-1,1]){
  mesh(T,group,new T.SphereGeometry(.041,8,6),rod,side*(width+.16)/2,.025,0);
  const bracket=mesh(T,group,new T.CylinderGeometry(.022,.025,mountLength,8),rod,side*width*.46,.035,-mountLength/2);bracket.rotation.x=Math.PI/2;
  mesh(T,group,new T.BoxGeometry(.10,.085,.035),rod,side*width*.46,.035,-mountLength);
 }
 const left=makeCurtain(T,group,mat,.38,1.25,-width*.35,-1,seed),right=makeCurtain(T,group,mat,.38,1.25,width*.35,1,seed+.9);
 return [left,right];
}
function makePorch(T,parent,materials,{x,y,z,seed,style,mountX=x,mountZ=z}){
 const hanger=new T.Group();hanger.name='Damped hanging porch detail';hanger.position.set(x,y,z);parent.add(hanger);
 // Wall bracket reaches the fixed hinge so the hanging item is visibly
 // supported at the actual facade even on the short/flat canopy variants.
 const start=new T.Vector3(mountX-x,.095,mountZ-z),end=new T.Vector3(0,.035,0),arm=end.clone().sub(start);
 if(arm.length()>.001){
  const rod=mesh(T,hanger,new T.CylinderGeometry(.019,.024,arm.length(),8),materials.iron);
  rod.position.copy(start.clone().addScaledVector(arm,.5));rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),arm.normalize());
  const plate=mesh(T,hanger,new T.BoxGeometry(.065,.20,.15),materials.iron,start.x,start.y,start.z);
  if(Math.abs(start.z)>Math.abs(start.x))plate.rotation.y=Math.PI/2;
 }
 mesh(T,hanger,new T.CylinderGeometry(.071,.071,.065,10),materials.iron);
 const pivot=new T.Group();hanger.add(pivot);
 const length=style===1?.46:.47,state={x:0,z:0,vx:0,vz:0};
 if(style===1){
  // Wire-hung terracotta planter: independent fixed top, gravity-aligned bob.
  for(let k=0;k<3;k++){
   const a=k*Math.PI*2/3,start=new T.Vector3(0,-.038,0),end=new T.Vector3(Math.cos(a)*.14,-length,Math.sin(a)*.14);
   const d=end.clone().sub(start),m=mesh(T,pivot,new T.CylinderGeometry(.009,.009,d.length(),6),materials.iron);
   m.position.copy(start.addScaledVector(d,.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  }
  mesh(T,pivot,new T.CylinderGeometry(.17,.105,.23,14),materials.clay,0,-length-.10,0);
  mesh(T,pivot,new T.TorusGeometry(.161,.018,6,18),materials.rim,0,-length+.01,0).rotation.x=Math.PI/2;
  for(let k=0;k<5;k++){const a=k*2.39996,leaf=mesh(T,pivot,new T.IcosahedronGeometry(.095,1),materials.leaf[Math.floor(k/3)],Math.cos(a)*.12,-length+.07+(k%2)*.045,Math.sin(a)*.12);leaf.scale.set(.88,1.3,.82);leaf.rotation.z=Math.sin(a)*.7;}
 }else{
  mesh(T,pivot,new T.CylinderGeometry(.011,.011,.19,6),materials.iron,0,-.105,0);
  mesh(T,pivot,new T.CylinderGeometry(.115,.115,.043,12),materials.wood,0,-.215,0);
  for(let k=0;k<4;k++){
   const a=k*Math.PI/2+.4,xx=Math.cos(a)*.083,zz=Math.sin(a)*.083,ln=.24+k*.045;
   mesh(T,pivot,new T.CylinderGeometry(.005,.005,.09,5),materials.iron,xx,-.276,zz);
   mesh(T,pivot,new T.CylinderGeometry(.018,.018,ln,8),materials.brass,xx,-.32-ln/2,zz);
  }
  mesh(T,pivot,new T.CylinderGeometry(.008,.008,.40,6),materials.iron,0,-.43,0);
  const sail=mesh(T,pivot,new T.BoxGeometry(.12,.135,.024),materials.wood,0,-.66,0);sail.rotation.z=.11;
 }
 function step(dt,time,wind){
  const g1=1.8*wind+.9*Math.sin(time*1.4+seed),g2=1.1*Math.cos(time*1.35+seed)*wind+.35*Math.sin(time*.83+seed);
  stepHousePendulum223(state,dt,{gustX:g1,gustZ:g2,length,drag:2.3,maxAngle:.24});
  pivot.rotation.set(state.x,0,state.z);
 }
 return {hanger,pivot,state,step};
}
export function createHouseAmbient223(T,{coreHomes=[],outerHomes=[],outerRoot=null,mobile=false}={}){
 const makeMat=(color,roughness=.84)=>new T.MeshStandardMaterial({color,roughness});
 const materials={iron:makeMat(0x4f463c,.69),wood:makeMat(0x816344),brass:makeMat(0xbfa46b,.52),clay:makeMat(0xa56c4b),rim:makeMat(0xd48e64),leaf:[makeMat(0x6b9252),makeMat(0x426e4b)],rods:lamps.map(c=>makeMat(c,.64)),cloth:cloths.map(c=>new T.MeshStandardMaterial({color:c,roughness:1,side:T.DoubleSide}))};
 const cache=new Map();let time=0,steps=0;
 function create(home,core,i){
  const seed=phaseFor(home),style=Math.abs(Math.round(core?home.layout:home.style))%4;
  const exterior=new T.Group(),interior=new T.Group();exterior.name='Household hanging porch accents';interior.name='Responsive interior drapes';
  const old=[];
  if(core){
   home.decor.add(exterior);home.indoor.add(interior);
   // Hide only the old static decorative curtain strips while a newly
   // rigged drape is resident. Preserve all scenery during streaming.
   for(const m of home.indoor.children){
    if(!m.isMesh)continue;
    const {x,y,z}=m.position;
    if((Math.abs(x-home.side*3.025)<.002&&Math.abs(y-1.72)<.002&&Math.abs(Math.abs(z)-1.83)<.002)||
       (Math.abs(x+home.side*2.97)<.09&&Math.abs(y-1.75)<.002&&m.geometry?.type==='CylinderGeometry')){
     old.push([m,m.visible]);m.visible=false;
    }
   }
  }else{
   if(!outerRoot?.parent)return null;
   exterior.position.set(home.x,0,home.z);interior.position.copy(exterior.position);outerRoot.add(exterior,interior);
  }
  const curtains=[];
  if(core){
   for(const z of [-1.55,1.55])curtains.push(...makeWindow(T,interior,materials.cloth[style],materials.rods[style],-home.side*2.91,z,home.side*Math.PI/2,seed+z));
   for(const z of [-1.95,1.95])curtains.push(...makeWindow(T,interior,materials.cloth[style],materials.rods[style],home.side*2.91,z,-home.side*Math.PI/2,seed+z));
  }else if(style!==3){
   // The front wall is intentionally hidden by the streamed cutaway.
   // Keep window fixtures attached to its rear wall which remains visible.
   for(const x of [-home.w*.27,home.w*.27])curtains.push(...makeWindow(T,interior,materials.cloth[style],materials.rods[style],x,-home.d/2+.55,0,seed+x,1.38,.30));
  }
  const porch=core?makePorch(T,exterior,materials,{x:home.side*3.91,y:2.67,z:1.28,mountX:home.side*3.42,seed,style:i%2}):makePorch(T,exterior,materials,{x:style===3?2.28:1.28,y:style===3?3.27:2.87,z:home.d/2+.78,mountZ:home.d/2+.23,seed,style:style===3?0:i%2});
  return {key:home.id,core,home,exterior,interior,old,curtains,porch,seed};
 }
 function discard(r){
  for(const [m,v] of r.old)m.visible=v;
  for(const root of [r.exterior,r.interior]){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());}
  cache.delete(r.key);
 }
 function update(p,dt=.016){
  dt=clamp(Number.isFinite(dt)?dt:0,0,.075);time+=dt;
  if(!p)return;
  const x=p.x,z=p.z,y=p.y||0;
  const near=[...coreHomes.map((home,i)=>({home,core:true,i})),...outerHomes.map((home,i)=>({home,core:false,i}))].filter(({home,core})=>y<9&&!home.collapsed&&(core?home.decor?.parent&&home.indoor?.parent:outerRoot?.parent))
   .map(q=>({...q,d:Math.hypot(x-q.home.x,z-q.home.z)})).filter(q=>q.d<16).sort((a,b)=>a.d-b.d).slice(0,mobile?2:4);
  const active=new Set(near.map(q=>q.home.id));
  for(const r of [...cache.values()])if(!active.has(r.key))discard(r);
  for(const q of near){
   let r=cache.get(q.home.id);
   if(!r){r=create(q.home,q.core,q.i);if(!r)continue;cache.set(q.home.id,r);}
   const h=r.home,inside=Math.abs(x-h.x)<(h.w||6.6)/2-.12&&Math.abs(z-h.z)<(h.d||6)/2-.12&&y<3.5;
   r.exterior.visible=!inside;r.interior.visible=q.core||inside;
   const wind=(.58+.27*Math.sin(time*.8+r.seed)+.16*Math.sin(time*1.9+r.seed*.8))*(inside?.23:1);
   r.porch?.step(dt,time,wind);
   if(r.interior.visible)for(const c of r.curtains)c.step(dt,time,wind);
  }
  steps++;
 }
 function metrics(){return {active:cache.size,steps,records:[...cache.values()].map(r=>({id:r.key,core:r.core,curtains:r.curtains.length,porch:r.porch?{rotation:r.porch.pivot.rotation.toArray().slice(0,3),anchor:r.porch.hanger.position.toArray()}:null,cloth:r.curtains.map(c=>({sway:c.state.x,velocity:c.state.vx})),interior:r.interior.visible}))};}
 function clear(){for(const r of [...cache.values()])discard(r);}
 return {update,metrics,clear};
}
