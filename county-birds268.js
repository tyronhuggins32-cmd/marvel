// Articulated local pigeon flock. Render skeleton and energy records are
// separate from the velocity/contact movement module; no pathfinding.
import {stepBody,stepHeight} from './movement-physics.js?v=156';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const states=['flap','glide','bank-left','bank-right','climb','descend','brake','cruise'];
export function createCountyBird268(T,parent,i=0){
 const g=new T.Group();g.name='County pigeon '+i;parent.add(g);
 const bones=[];function bone(name,par,x,y,z){const b=new T.Bone();b.name=name;b.position.set(x,y,z);par.add(b);bones.push(b);return b}
 const body=bone('bird body',g,0,0,0),head=bone('bird neck',body,0,.09,.17),tail=bone('bird tail',body,0,-.02,-.15);
 const joints=[-1,1].map(s=>{const upper=bone('wing shoulder',body,s*.074,.014,.035),lower=bone('wing elbow',upper,s*.15,0,-.018),tip=bone('wing wrist',lower,s*.13,-.006,-.05);return {s,upper,lower,tip}});
 const mat=new T.MeshStandardMaterial({color:i%3===0?0x5d7177:0x7b858a,roughness:.86});
 function egg(par,xyz,scale,color){const m=new T.Mesh(new T.SphereGeometry(1,18,12),color?new T.MeshStandardMaterial({color,roughness:.72}):mat);m.position.set(...xyz);m.scale.set(...scale);par.add(m);return m}
 egg(body,[0,0,0],[.094,.105,.213]);egg(head,[0,.015,-.013],[.065,.073,.093],0x61747e);egg(head,[0,-.040,-.065],[.060,.077,.091],0x647c76);
 for(const s of [-1,1]){egg(head,[s*.051,.036,.045],[.013,.014,.009],0xd5a764);egg(head,[s*.057,.036,.048],[.007,.008,.006],0x151b20)}
 const beak=new T.Mesh(new T.ConeGeometry(.022,.065,9),new T.MeshStandardMaterial({color:0xb6a7a1,roughness:.8}));beak.rotation.x=Math.PI/2;beak.position.set(0,.012,.096);head.add(beak);
 const featherMaterials=[0x53636c,0x677983,0x839097,0x485862].map(color=>new T.MeshStandardMaterial({color,roughness:.9,side:T.DoubleSide}));
 function feather(par,x,z,len,width,y,angle,mi){
  const p=[],indices=[];
  // Continuous rounded flight-feather profile; ridged central quill with
  // smoothly narrowing tip, rather than a sharp polygonal spike.
  for(let k=0;k<=8;k++){
   const t=k/8,w=width*(.12+.38*Math.sin(Math.PI*t)**.65);
   p.push(-w,.001,-len*t,0,.006*Math.sin(t*Math.PI),-len*t,w,.001,-len*t);
   if(k<8){const a=k*3;indices.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(indices);geo.computeVertexNormals();
  const f=new T.Mesh(geo,featherMaterials[mi%4]);f.position.set(x,y,z);f.rotation.y=angle;par.add(f);
 }
 for(const {s,upper,lower,tip} of joints){
  egg(upper,[s*.067,0,-.016],[.118,.024,.079],0x667680);egg(lower,[s*.051,-.004,-.035],[.104,.018,.058],0x77848b);egg(tip,[s*.016,0,-.038],[.059,.013,.067],0x667680);
  for(let k=0;k<5;k++)feather(upper,s*(.014+k*.024),-.006,.115+k*.007,.036,.007,s*(.12+k*.045),k);
  for(let k=0;k<5;k++)feather(lower,s*(.01+k*.02),-.01,.13+k*.011,.036,.003,s*(.18+k*.065),k+1);
  for(let k=0;k<6;k++)feather(tip,s*(-.012+k*.011),.014,.15+k*.009,.034,.001,s*(.47+k*.07),k+2);
 }
 for(let n=0;n<5;n++)feather(tail,(n-2)*.021,0,.172,.047,0,(n-2)*.13,n);
 // Attached weighted breast skin participates in head/neck articulation.
 const geo=new T.SphereGeometry(1,20,14);geo.scale(.092,.102,.202);const p=geo.attributes.position,si=[],sw=[];
 for(let n=0;n<p.count;n++){const h=clamp((p.getZ(n)-.075)/.14,0,.65);si.push(0,1,0,0);sw.push(1-h,h,0,0)}
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));const skin=new T.SkinnedMesh(geo,mat);g.add(skin);
 // The breast uses the continuous weighted skin rather than duplicated torso.
 body.children.find(o=>o.isMesh)?.removeFromParent();g.updateMatrixWorld(true);skin.bind(new T.Skeleton(bones));skin.frustumCulled=false;
 // Merge bone-local rigid attachments into a single vertex-colored mesh per
 // bone. All feather and facial detail stays articulated with nine draws.
 const mergedMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide});
 for(const b of bones){
  const meshes=b.children.filter(o=>o.isMesh);if(!meshes.length)continue;
  const pos=[],norm=[],colors=[],ids=[];
  for(const m of meshes){
   m.updateMatrix();const geo=m.geometry,pp=geo.attributes.position,nn=geo.attributes.normal,offset=pos.length/3,normalMatrix=new T.Matrix3().getNormalMatrix(m.matrix),color=m.material.color;
   for(let k=0;k<pp.count;k++){const v=new T.Vector3().fromBufferAttribute(pp,k).applyMatrix4(m.matrix),n=new T.Vector3().fromBufferAttribute(nn,k).applyMatrix3(normalMatrix).normalize();pos.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z);colors.push(color.r,color.g,color.b);}
   if(geo.index)for(const n of geo.index.array)ids.push(n+offset);else for(let n=0;n<pp.count;n++)ids.push(n+offset);
   m.removeFromParent();m.geometry.dispose();
  }
  const combined=new T.BufferGeometry();combined.setAttribute('position',new T.Float32BufferAttribute(pos,3));combined.setAttribute('normal',new T.Float32BufferAttribute(norm,3));combined.setAttribute('color',new T.Float32BufferAttribute(colors,3));combined.setIndex(ids);b.add(new T.Mesh(combined,mergedMat));
 }
 const record={g,bones,head,tail,joints,skin,i,health:20,maxHealth:20,stamina:100,time:i*.41,animation:'flap',speed:0,heading:0};
 g.userData.vitals={health:20,maxHealth:20,stamina:100};return record;
}
export function poseCountyBird268(T,b,dt,{speed=4,bank=0,vertical=0}={}){
 b.time+=dt;let state=vertical>.32?'climb':vertical<-.32?'descend':bank>.18?'bank-right':bank<-.18?'bank-left':speed<1?'brake':Math.sin(b.time*.88+b.i)>.45?'glide':speed>3?'cruise':'flap';
 b.animation=state;const flap=state==='glide'||state==='descend'?.12:state==='climb'?.80:state==='brake'?.65:.54;
 const f=Math.sin(b.time*(state==='climb'?11.5:9.1)),d=(x,y,s=9)=>T.MathUtils.damp(x,y,s,dt);
 for(const {s,upper,lower,tip} of b.joints){
  upper.rotation.z=d(upper.rotation.z,s*(f*flap+.1));
  lower.rotation.z=d(lower.rotation.z,s*(-.32*f*flap-.08));
  lower.rotation.y=d(lower.rotation.y,s*(state==='brake'?.38:.06));
  tip.rotation.z=d(tip.rotation.z,s*(-.18*f*flap+.09));
 }
 b.bones[0].rotation.z=d(b.bones[0].rotation.z,-bank*.68);
 b.bones[0].rotation.x=d(b.bones[0].rotation.x,-vertical*.17+.035*f*flap);
 b.tail.rotation.x=d(b.tail.rotation.x,state==='brake'?-.27:vertical*.13);
 b.head.rotation.x=d(b.head.rotation.x,vertical*.09);
 b.head.rotation.y=d(b.head.rotation.y,bank*.22);return state;
}
export function stepCountyBird268(T,b,dt,townClock,canOccupy=()=>true){
 const a=townClock*.12+b.i*.22,tx=Math.cos(a)*24+b.i*.7,tz=Math.sin(a)*20-8,p=b.g.position,dx=tx-p.x,dz=tz-p.z,dist=Math.hypot(dx,dz),v=stepBody(b.g,dt,dx/Math.max(1,dist)*4,dz/Math.max(1,dist)*4,(x,z)=>canOccupy(x,z,p.y),{acceleration:2.8,braking:3.2,maxSpeed:4.5,turnRate:2.4});
 const oldY=p.y;stepHeight(b.g,dt,10+Math.sin(a*2+b.i)*1.4,3,2.3);
 const turn=Math.atan2(Math.sin(b.g.rotation.y-b.heading),Math.cos(b.g.rotation.y-b.heading));b.heading=b.g.rotation.y;b.speed=v.speed;
 b.stamina=clamp(b.stamina+dt*(b.animation==='glide'?3:-.28),0,100);b.health=clamp(b.health+dt*.08,0,b.maxHealth);
 poseCountyBird268(T,b,dt,{speed:v.speed,bank:clamp(turn/Math.max(.01,dt),-.8,.8),vertical:(p.y-oldY)/Math.max(.01,dt)});
 b.g.userData.vitals={health:b.health,maxHealth:b.maxHealth,stamina:b.stamina};
}
export const birdAnimationStates268=states;
