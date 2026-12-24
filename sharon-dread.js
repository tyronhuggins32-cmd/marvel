// Reference-led supernatural presentation, not a real-world threat simulation.
// All silhouettes and vegetation are original authored shapes; no scans or external assets.
export function dreadState({mood,beat=0,elapsed=0,nearest=Infinity,grace=0,talking=false}){
 const dream=mood==='dream',pursuit=mood==='pursuit',call=mood==='call',night=mood==='night';
 const exposure=pursuit?Math.max(0,Math.min(1,1-nearest/12)):0;
 return {dream,pursuit,call,night,veil:dream?.84:call?.73:pursuit?Math.max(.55,.85*exposure):night?.45:0,
  pressure:grace>0||talking?0:pursuit?exposure*.7:0,heartbeat:pursuit||dream?1:0,echo:beat>=9&&beat<=13};
}
export function createSharonDread(T,root,{mobile=false}={}){
 const group=new T.Group();group.name='Annual 17 nightmare apparitions';root.add(group);
 const ink=new T.MeshStandardMaterial({color:0x070b18,roughness:1,emissive:0x100e1e,emissiveIntensity:.24});
 const eyes=new T.MeshBasicMaterial({color:0xc3e2e4});const haze=new T.MeshBasicMaterial({color:0x565f8f,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
 const rim=new T.PointLight(0x749fc1,0,9,1.5);rim.position.set(19.5,2.35,7.5);group.add(rim);
 const figures=[];function ell(parent,mat,x,y,z,sx,sy,sz){
  const o=new T.Mesh(new T.SphereGeometry(1,12,9),mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;
 }
 function phantom(x,z,scale=1){
  const f=new T.Group();f.position.set(x,0,z);f.scale.setScalar(scale);group.add(f);f.visible=false;const core=ell(f,ink,0,1.23,0,.31,.78,.22),head=ell(f,ink,0,2.10,0,.24,.34,.21);
  for(const s of [-1,1]){const arm=ell(f,ink,s*.35,1.12,0,.10,.63,.09);arm.rotation.z=-s*.13;ell(f,ink,s*.12,.43,0,.12,.47,.14);ell(head,eyes,s*.34,.13,.88,.20,.11,.09);}
  const halo=ell(f,haze,0,1.2,0,.53,1.25,.38);halo.visible=false;figures.push({f,core,head,halo,x,z,scale});return f;
 }
 // Dream figures flank the bed. Road figures are supernatural afterimages at
 // hand-authored comic landmarks, never physical NPC obstacles.
 phantom(16.1,5.9,1.18);phantom(19.2,6.7,1.26);phantom(17.5,9.3,1.4);
 for(let i=0;i<(mobile?11:17);i++){const z=-9-i*2.64;phantom((i%2?1:-1)*(3.8+(i%3)*1.12),z,.94+(i%4)*.12);}
 for(let i=0;i<7;i++)phantom(-6+i*2.3,-49.2-(i%2)*1.5,1.03);
 const plant=new T.Group();group.add(plant);plant.position.set(7.7,0,-61.5);plant.visible=false;
 const vineMat=new T.MeshStandardMaterial({color:0x142f27,emissive:0x084a35,emissiveIntensity:.2,roughness:.78});
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const points=[0,1,2,3,4].map(k=>new T.Vector3(Math.sin(a+k*.67)*(.8-k*.08),k*.65,Math.cos(a+k*.8)*(.8-k*.08)));const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),18,.045,6,false),vineMat);plant.add(m);}
 let atmosphere={veil:0,pressure:0},age=0,lastMood='day';
 function update(dt,t,{mood,beat,p,grace=0,talking=false,roomApparitions=true}){
  if(mood!==lastMood){age=0;lastMood=mood;}age+=dt;rim.intensity=mood==='dream'?4.8:mood==='night'&&beat>=9?1.4:0;
  let nearest=Infinity;
  for(let i=0;i<figures.length;i++){const q=figures[i],dist=Math.hypot(p.x-q.x,p.z-q.z),dream=mood==='dream'&&i<3,road=mood==='pursuit'&&i>=3,echo=mood==='night'&&beat>=9&&i<3;
   const visible=dream&&roomApparitions||road&&dist<32||echo&&roomApparitions&&dist<8&&Math.sin(t*.00065+i*2)>-.12;
   q.f.visible=visible;if(!visible)continue;
   q.f.rotation.y=Math.atan2(p.x-q.x,p.z-q.z);q.f.scale.y=q.scale*(1+.07*Math.sin(t*.002+i*2.3));
   q.head.rotation.z=.10*Math.sin(t*.0016+i);q.core.rotation.z=.035*Math.sin(t*.003+i);
   if(road)nearest=Math.min(nearest,dist);
  }
  plant.visible=mood==='call';plant.scale.setScalar(Math.max(.02,Math.min(1.4,age*.35)));plant.rotation.y=Math.sin(t*.001)*.08;
  atmosphere=dreadState({mood,beat,elapsed:age,nearest,grace,talking});return atmosphere;
 }
 return {update,group,get state(){return atmosphere},get visibleFigures(){return figures.filter(q=>q.f.visible).length},get age(){return age}};
}
