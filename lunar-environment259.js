// Original lunar sanctum & archive, inspired by Annual 18 pp2–12: blue
// broken structures, broad lunar sky and the Watcher's gilded chamber.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function createLunarEnvironment259(T,scene,{mobile=false}={}){
 const root=new T.Group();root.name='The lunar record · connected outpost';scene.add(root);const solids=[];
 let seed=918237;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const makeTex=(base,seam,kind)=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');c.fillStyle=base;c.fillRect(0,0,256,256);for(let i=0;i<1500;i++){c.fillStyle=i%2?'#ffffff10':'#00000019';c.fillRect(rand()*256,rand()*256,1+rand()*4,1+rand()*3);}if(kind==='metal'){c.strokeStyle=seam;c.lineWidth=2;for(let x=0;x<256;x+=64){c.strokeRect(x+2,2,60,60);c.strokeRect(x+2,66,60,60);c.strokeRect(x+2,130,60,60);c.strokeRect(x+2,194,60,60);}c.fillStyle='#cfdfef30';for(let x=10;x<256;x+=64)for(let y=10;y<256;y+=64){c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fill();}}else {for(let i=0;i<72;i++){const x=rand()*256,y=rand()*256,r=3+rand()*17;let g=c.createRadialGradient(x,y,r*.15,x,y,r);g.addColorStop(0,'#11183240');g.addColorStop(.8,'#11172910');g.addColorStop(1,'#b8c7dd22');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}}const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;};
 const tex=makeTex('#77829d','#3e506d','metal'),moon=makeTex('#8790a7','#525d79','stone');tex.repeat.set(12,14);moon.repeat.set(16,16);
 const mat=(c,r=.72,metalness=.06,map=null)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness,map});
 const metal=mat(0x668bb2,.48,.38),dark=mat(0x28394f,.65,.16),light=mat(0xb8d3df,.42,.3),gold=mat(0xc6a86c,.45,.43),stone=mat(0xa3acc4,.94,.02,moon);
 const floor=mat(0x94a7c4,.67,.16,tex),violet=mat(0x6d638a,.76,.11);
 const glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const blueGlow=glow(0x78c8ee),goldGlow=glow(0xf3d99c),violetGlow=glow(0xd89ff4);
 const mesh=(g,m,x,y,z,p=root)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o;};
 const box=(w,h,d,m,x,y,z,p=root,solid=false)=>{const o=mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);if(solid)solids.push({x,z,w,d,h});return o;};
 const tube=(r,t,m,x,y,z,p=root,seg=48)=>mesh(new T.TorusGeometry(r,t,10,seg),m,x,y,z,p);
 // Soft, continuous sculpted lunar terrain outside the level platform.
 const terrain=new T.PlaneGeometry(110,110,50,50);terrain.rotateX(-Math.PI/2);const a=terrain.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),dist=Math.max(Math.abs(x)-15,Math.abs(z)-19,0);a.setY(i,-.27+clamp(dist/7)*(.65*Math.sin(x*.19)*Math.cos(z*.23)+.24*Math.sin(x*.72+z*.51)-.35));}terrain.computeVertexNormals();mesh(terrain,stone,0,-.18,0);
 box(34,.35,42,dark,0,-.19,0);box(30,.025,38,floor,0,0,0);
 // Architecture believably thick: perimeter raised paneling, pilasters,
 // layered floor edges, patterned brass/blue accent strips.
 for(const s of [-1,1]){box(.52,1.67,38,dark,s*15.3,.84,0,root,true);box(.76,.17,38,metal,s*15.3,1.72,0);box(.05,.035,38,blueGlow,s*14.99,1.61,0);
  for(let i=0;i<7;i++){const z=-16+i*5.35,x=s*13.0;box(1.55,.24,1.5,metal,x,.13,z,root,true);box(.63,3.5,.73,dark,x,1.95,z);box(.85,.21,.9,light,x,3.84,z);box(.89,.10,.91,blueGlow,x,3.95,z);for(const d of [-1,1])box(.025,2.7,.065,blueGlow,x+d*.33,1.95,z+.33);}}
 for(const z of [18.25,-18.25]){box(27,.14,.55,metal,0,.07,z);box(25,.05,.08,goldGlow,0,.17,z);}
 // Decorative floor inlays and low maintenance cabinet sets vary the huge slab.
 for(const [x,z,col] of [[-7,5,blueGlow],[7,0,violetGlow],[0,-8,goldGlow]]){
   box(5.5,.022,4.4,metal,x,.026,z);box(5.15,.024,4.06,dark,x,.039,z);
   for(const s of [-1,1]){box(.08,.033,4.2,col,x+s*2.6,.061,z);box(5.25,.033,.08,col,x,.061,z+s*2.1);}
   for(let j=0;j<3;j++){box(.32,.018,.20,light,x-2.1+j*.41,.064,z+1.82);}
 }
 for(const side of [-1,1])for(let i=0;i<3;i++){const x=side*(14.0-0.35*i),z=-12.6+i*9.2;box(.8,1.2,1.26,metal,x,.61,z,root,true);box(.82,.07,1.30,light,x,1.23,z);box(.04,.55,.94,dark,x-side*.41,.68,z);for(let j=0;j<5;j++)box(.055,.043,.91,blueGlow,x-side*.44,.46+j*.085,z);}
 // Instanced fractured stone outside the playable area, irregular not spheres.
 const rockGeo=new T.IcosahedronGeometry(1,1),v=rockGeo.attributes.position;for(let i=0;i<v.count;i++){const x=v.getX(i),y=v.getY(i),z=v.getZ(i),k=1+.14*Math.sin(x*13+y*9+z*7);v.setXYZ(i,x*k,y*k,z*k);}rockGeo.computeVertexNormals();
 const rocks=new T.InstancedMesh(rockGeo,stone,mobile?42:86),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),scale=new T.Vector3();for(let i=0;i<rocks.count;i++){p.set((i%2?1:-1)*(18+rand()*18),-.25+rand()*.9,-27+rand()*54);e.set(rand()*2,rand()*3,rand()*2);q.setFromEuler(e);scale.set(1+rand()*3,.45+rand()*1.7,1+rand()*2);m.compose(p,q,scale);rocks.setMatrixAt(i,m);}root.add(rocks);
 // Broken panels and inclined fragments form a lunar ruin silhouette.
 for(let i=0;i<13;i++){const side=i%2?1:-1,x=side*(16.4+rand()*5),z=-20+i*3.1;const h=2.1+rand()*3.5,b=box(.6,h,2+rand()*1.7,metal,x,h*.43,z);b.rotation.set(rand()*.22-.11,rand()*.8,side*(.16+rand()*.3));const trim=box(.1,h*.85,.1,light,0,0,.45,b);trim.rotation.z=.05;}
 // Vast star field, small procedural blue planet with continent texture.
 const verts=[];for(let i=0;i<(mobile?500:1000);i++){const a=rand()*Math.PI*2,b=.04+rand()*1.49,r=92;verts.push(Math.cos(a)*r*Math.cos(b),r*Math.sin(b),Math.sin(a)*r*Math.cos(b));}const stars=new T.BufferGeometry();stars.setAttribute('position',new T.Float32BufferAttribute(verts,3));scene.add(new T.Points(stars,new T.PointsMaterial({color:0xf4ebd2,size:.17})));
 const earthCV=document.createElement('canvas');earthCV.width=512;earthCV.height=256;const ec=earthCV.getContext('2d');ec.fillStyle='#315f93';ec.fillRect(0,0,512,256);for(let n=0;n<160;n++){const x=rand()*512,y=rand()*256;if(Math.sin(x*.015)+Math.cos(y*.024)+Math.sin((x+y)*.051)<.40)continue;ec.fillStyle=n%4?'#90a78c':'#b1b8a5';ec.beginPath();ec.ellipse(x,y,5+rand()*29,4+rand()*14,rand()*3,0,Math.PI*2);ec.fill();}for(let n=0;n<44;n++){ec.fillStyle='#eef2fa3b';ec.beginPath();ec.ellipse(rand()*512,rand()*256,12+rand()*45,2+rand()*7,rand()*.4,0,Math.PI*2);ec.fill();}const et=new T.CanvasTexture(earthCV);et.colorSpace=T.SRGBColorSpace;const earth=mesh(new T.SphereGeometry(6.8,48,32),new T.MeshBasicMaterial({map:et}),-20,19,-53);earth.rotation.z=.27;const halo=mesh(new T.SphereGeometry(7.04,40,28),new T.MeshBasicMaterial({color:0x7eacdb,transparent:true,opacity:.10,side:T.BackSide,depthWrite:false}),-20,19,-53);
 // Golden rings and ribbed alcoves in the neutral witness chamber.
 const sanctum=new T.Group();sanctum.position.set(0,0,-14.7);root.add(sanctum);
 const dais=mesh(new T.CylinderGeometry(4.2,4.5,.14,64),gold,0,.072,0,sanctum);dais.receiveShadow=true;
 for(let i=0;i<16;i++){const a=i*Math.PI/8;const strip=box(.18,.022,3.5,dark,Math.sin(a)*2,.154,Math.cos(a)*2,sanctum);strip.rotation.y=a;}
 for(let i=0;i<5;i++){const r=tube(2.5+i*.53,.13,i%2?light:gold,0,3.6,-1.6-i*.36,sanctum,64);const luminous=tube(2.5+i*.53,.023,blueGlow,0,3.6,-1.49-i*.36,sanctum,64);}
 for(const s of [-1,1]){for(let i=0;i<4;i++){const x=s*(5.4+i*.5),z=-12.9-i*.8;box(.78,4.25,.67,dark,x,2.13,z,root,true);box(.08,3.7,.70,metal,x-s*.39,2.1,z);box(.02,3.3,.04,goldGlow,x-s*.45,2.1,z+.29);}}
 // Three walkable memory stations. Holographic machinery has an authored
 // physical support and illuminated panels, not primitive avatars.
 const specs=[{id:'kree',x:-7,z:5,color:0x78c8ee},{id:'skrull',x:7,z:0,color:0xd89ff4},{id:'watcher',x:0,z:-8,color:0xf3d99c}];
 const stations=specs.map((s,i)=>{
  const group=new T.Group();group.position.set(s.x,0,s.z);root.add(group);const glowmat=glow(s.color);
  const base=mesh(new T.CylinderGeometry(1.78,1.93,.13,48),dark,0,.065,0,group);
  const edge=tube(1.53,.035,glowmat,0,.14,0,group);edge.rotation.x=Math.PI/2;
  const console=box(1.50,.88,.63,metal,0,.56,-.88,group);solids.push({x:s.x,z:s.z-.88,w:1.50,d:.64,h:1.1});box(1.49,.07,.68,light,0,1.035,-.62,group);for(let j=0;j<8;j++)box(.10,.03,.025,j%3?dark:glowmat,-.57+j*.16,1.08,-.37,group);
  const spine=box(1.56,1.75,.18,dark,0,1.96,-.91,group);box(1.47,1.57,.03,metal,0,1.96,-.80,group);
  const projection=new T.Group();projection.position.set(0,1.92,-.70);group.add(projection);
  const glass=new T.MeshBasicMaterial({color:s.color,transparent:true,opacity:.12,side:T.DoubleSide,depthWrite:false});
  const screen=mesh(new T.PlaneGeometry(1.33,1.37),glass,0,0,.01,projection);
  const rings=[];for(let j=0;j<3;j++){const r=tube(.27+j*.17,.024,j===1?light:glowmat,0,0,.07+j*.022,projection,36);rings.push(r);const hand=box(.031,.25,.025,glowmat,0,.18+j*.08,.045,r);r.userData.indicator=hand;}
  const lightbar=box(1.43,.055,.065,glowmat,0,2.79,-.70,group);
  const panel=new T.Group();panel.position.set(0,.17,.71);group.add(panel);for(let j=0;j<3;j++){box(.23,.035,.23,dark,(j-1)*.32,0,0,panel);box(.16,.037,.16,glowmat,(j-1)*.32,.021,0,panel).name='memory indicator '+j;}
  return {...s,group,base,edge,projection,rings,screen,glowmat,lightbar,panel};
 });
 // A few legible path markings, with no forced route through the archives.
 for(const p of [[-7,5],[7,0],[0,-8]]){const a=Math.atan2(p[0],p[1]-13),len=Math.hypot(p[0],p[1]-13);for(let n=1;n<len-2;n+=2.4){const line=box(.07,.016,.64,blueGlow,Math.sin(a)*n,.037,13+Math.cos(a)*n);line.rotation.y=a;}}
 const discoveries=[
  {id:'fracture',x:-10.8,z:12.0,note:'The damaged blue architecture preserves a much older lunar event.'},
  {id:'identity',x:10.8,z:7.2,note:'Two different emblems overlap on the same archival plate.'},
  {id:'sanctuary',x:4.7,z:-13.1,note:'The concentric sanctuary marks the Watcher’s neutral record.'}
 ].map((d,i)=>{const plate=new T.Group();plate.position.set(d.x,.13,d.z);root.add(plate);const base=box(.66,.10,.48,dark,0,0,0,plate);const sheet=box(.59,.035,.41,metal,0,.071,0,plate);for(let k=0;k<3;k++)box(.37-k*.055,.012,.026,i===1?violetGlow:i===2?goldGlow:blueGlow,0,.098,(k-1)*.105,plate);const shimmer=box(.64,.008,.47,i===1?violetGlow:i===2?goldGlow:blueGlow,0,.13,0,plate);shimmer.material=shimmer.material.clone();shimmer.material.transparent=true;shimmer.material.opacity=.16;return {...d,plate,shimmer};});
 function update(dt,time,state,active){earth.rotation.y+=dt*.018;for(const s of stations){const seen=state.seen.has(s.id),open=active?.id===s.id;const turns=open?active.turns:[];const phase=open?active.step:0;s.screen.material.opacity=open?.24:seen?.07:.13;s.edge.material.color.setHex(seen?0x8bbeb1:s.color);
   for(let i=0;i<s.rings.length;i++){const r=s.rings[i],desired=open&&turns?.length?(turns[i]||0)*Math.PI/(active.spec.kind==='align'?4:2):time*(seen?.06:.15)*(i%2?-1:1);r.rotation.z+=Math.atan2(Math.sin(desired-r.rotation.z),Math.cos(desired-r.rotation.z))*(1-Math.exp(-dt*7));r.scale.setScalar(open&&i===phase?1.05:1);}
   for(const o of s.panel.children){if(o.name.startsWith('memory indicator')){const idx=Number(o.name.slice(-1));o.visible=seen||!open||idx<phase;}}
  }}
 return {root,solids,stations,sanctum,discoveries,update};
}
