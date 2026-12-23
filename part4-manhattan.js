// Original playable Manhattan scenery for Annual 17, pp. 19–22.
// Palette, masonry rooftops, water tanks and angular blue Baxter architecture
// are informed by the comic; all geometry and textures here are newly authored.
// This module constructs only virtual scenery, landmarks and static collision.
import {buildTrafficVehicle,PERIOD_TRAFFIC} from './vehicle-models.js?v=156';
export const PART4_MANHATTAN_ANCHORS=Object.freeze({
 spawn:Object.freeze({x:0,y:22,z:44}),
 sky:Object.freeze([
  Object.freeze({x:0,y:19,z:34,label:'Midtown avenue'}),
  Object.freeze({x:20,y:34,z:30,label:'South skyline overlook'}),
  Object.freeze({x:-7,y:28,z:25,label:'Masonry cornices'}),
  Object.freeze({x:-8,y:19,z:18,label:'West-side rooftops'}),
  Object.freeze({x:0,y:10,z:6,label:'Cross-street promenade'}),
  Object.freeze({x:-22,y:36,z:3,label:'Rooftop panorama'}),
  Object.freeze({x:4,y:24,z:-2,label:'Blue-glass skyline'}),
  Object.freeze({x:18,y:37,z:-15,label:'Baxter skyline overlook'}),
  Object.freeze({x:8,y:29,z:-25,label:'Baxter airspace'}),
  Object.freeze({x:-7,y:22,z:-38,label:'Northern terraces'}),
  Object.freeze({x:0,y:32,z:-47,label:'Midtown horizon'}),
 ]),
 julie:Object.freeze({x:-25,y:9.6,z:18}),
 baxter:Object.freeze({x:24,y:28,z:-26}),
 exit:Object.freeze({x:0,y:18,z:-48})
});

export function createPart4Manhattan(T,scene,{mobile=false}={}){
 const root=new T.Group();root.name='Campaign zone: midtown Manhattan';root.visible=false;scene.add(root);
 const colliders=[],materials=new Map(),geometries=new Map(),batches=new Map(),buildings=[];
 const anchors=PART4_MANHATTAN_ANCHORS;
 const zone={name:'manhattan',root,colliders,anchors,background:0x9bb0bf,fog:{color:0xb4a8bd,near:36,far:155},floorBounds:{minX:-66,maxX:66,minZ:-66,maxZ:66}};
 let seed=174021;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function mat(c,rough=.84,metal=0,glow=0){const k=[c,rough,metal,glow].join(':');if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,emissive:glow,emissiveIntensity:glow?.26:0}));return materials.get(k);}
 function geom(w,h,d){const k=[w,h,d].join(':');if(!geometries.has(k))geometries.set(k,new T.BoxGeometry(w,h,d));return geometries.get(k);}
 function mesh(g,m,x,y,z,p=root){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=!mobile;p.add(o);return o;}
 function box(w,h,d,m,x,y,z,p=root){return mesh(geom(w,h,d),m,x,y,z,p);}
 const unit=new T.BoxGeometry(1,1,1), dummy=new T.Object3D();
 function panel(w,h,d,m,x,y,z,rot=0){
  const block=mobile?55:28;let k=m.uuid+':'+Math.floor(x/block)+':'+Math.floor(z/block);if(!batches.has(k))batches.set(k,{m,entries:[]});
  dummy.position.set(x,y,z);dummy.rotation.set(0,rot,0);dummy.scale.set(w,h,d);dummy.updateMatrix();batches.get(k).entries.push(dummy.matrix.clone());
 }
 function solid(x,z,w,h,d,m,{name='building',building=true}={}){
  const o=box(w,h,d,m,x,h/2,z);o.name=name;o.userData.zoneCollider='manhattan';
  colliders.push({x,z,w,d,h,mesh:o,fixed:true,zone:'manhattan',role:name});
  if(building)buildings.push({x,z,w,h,d,name,mesh:o});
  return o;
 }
 function rooftopObstacle(x,z,w,d,top,name){const m=solid(x,z,w,top,d,mat(0x748595),{building:false,name});m.visible=false;return m;}
 function ring(r,t,m,x,y,z,p=root){const o=mesh(new T.TorusGeometry(r,t,8,mobile?28:48),m,x,y,z,p);o.rotation.x=-Math.PI/2;return o}
 function cylinder(a,b,h,m,x,y,z,p=root){return mesh(new T.CylinderGeometry(a,b,h,mobile?14:24),m,x,y,z,p)}
 function ball(m,x,y,z,sx,sy,sz,p=root){const o=mesh(new T.SphereGeometry(1,mobile?16:22,mobile?10:15),m,x,y,z,p);o.scale.set(sx,sy,sz);return o}
 const asphalt=mat(0x6d6975,.93),sidewalk=mat(0xb5a59c,.96),roadmark=mat(0xd3c194),white=mat(0xd9d5c9),steel=mat(0x434d54,.76,.18),black=mat(0x3c3742),glass=mat(0x425c78,.48,.12),glassLite=mat(0x759bad,.50,.10),warmLite=mat(0xd1b787,.75,0,0xa48151);
 const animated=[],roofGray=mat(0x807c82),roofStone=mat(0xa99b91),waterGreen=mat(0x627b65,.82),waterRim=mat(0x475a4f,.81),door=mat(0x594a50);
 // Broad avenue, east/west streets and continuous sidewalks. The curb is a
 // flush visual surface so collision never catches a player crossing streets.
 box(136,.14,136,asphalt,0,-.07,0).castShadow=false;
 for(const x of [-58,-38,-19,19,38,58]){
  box(15,.035,130,sidewalk,x,-.013,0).castShadow=false;
  for(const side of [-1,1])panel(.16,.035,130,roofStone,x+side*7.42,0,0);
 }
 // Break sidewalk strips at cross-streets, preserving a rectangular grid.
 for(const z of [-58,-37,-17,6,30,58]){
  box(132,.05,5.5,asphalt,0,.027,z).castShadow=false;
  for(let x=-62;x<=62;x+=5)panel(2.1,.022,.09,roadmark,x,.062,z);
  for(const x of [-10,10])for(let k=0;k<7;k++)panel(.42,.022,3.3,white,x+(k-3)*.72,.067,z);
 }
 for(let z=-62;z<=62;z+=5){panel(.13,.018,2.6,roadmark,0,.018,z);for(const x of [-12.8,12.8])panel(.1,.018,1.2,white,x,.018,z);}
 for(const x of [-9.2,9.2])for(const z of [-37,-17,6,30,58]){
  cylinder(.07,.10,3.8,steel,x,1.9,z+4);const orm=box(.08,.08,.7,steel,x,3.82,z+3.68);orm.rotation.y=0;
  box(.32,.13,.46,warmLite,x,3.75,z+3.42);
 }
 // Hand-built setback towers and varied masonry slabs. Each building core
 // has a real collider with the same footprint and top height as the render.
 // Original subtle mortar, tar and concrete surface illustrations; never
 // use scanned comic panels as textures. Browser-only, optional in Node QA.
 function surfaceTexture(type){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');
  const r2=()=>{texSeed=(Math.imul(texSeed,1664525)+1013904223)>>>0;return texSeed/4294967296};let texSeed=576021;
  ctx.fillStyle='#bdbdbd';ctx.fillRect(0,0,512,512);
  if(type==='brick'){
   ctx.fillStyle='#929292';ctx.fillRect(0,0,512,512);
   for(let row=0;row<19;row++)for(let col=-1;col<14;col++){const x=col*40+(row%2?20:0),y=row*27;const t=169+Math.floor(r2()*24);ctx.fillStyle='rgb('+t+','+t+','+t+')';ctx.fillRect(x+1,y+1,38,25);ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(x+1,y+2,38,1);}
  }else if(type==='paver'){
   ctx.strokeStyle='#a3a3a3';ctx.lineWidth=2;for(let n=0;n<=512;n+=85){ctx.beginPath();ctx.moveTo(n,0);ctx.lineTo(n,512);ctx.moveTo(0,n);ctx.lineTo(512,n);ctx.stroke();}
  }
  for(let k=0;k<6500;k++){const t=100+Math.floor(r2()*100);ctx.fillStyle='rgba('+t+','+t+','+t+','+(type==='tar'?.07:.05)+')';ctx.fillRect(r2()*512,r2()*512,1+r2()*2,1+r2()*2);}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(type==='brick'?1.4:5,type==='brick'?2.2:5);return tex;
 }
 const brick=surfaceTexture('brick'),tar=surfaceTexture('tar'),paver=surfaceTexture('paver');
 if(tar){asphalt.map=tar;asphalt.needsUpdate=true;roofGray.map=tar;roofGray.needsUpdate=true;}
 if(paver){sidewalk.map=paver;sidewalk.needsUpdate=true;}
 const palette=[0xaa867f,0x97808d,0xb09991,0xa6918a,0xb6a18a,0x8f879b,0x967a75,0xa8a2a2,0xc4b3a3].map(c=>mat(c));
 if(brick)for(const m of palette){m.map=brick;m.needsUpdate=true;}
 const bands=[mat(0xd2b7a6),mat(0x80737e),mat(0xb9b2ae),mat(0xc4b3a5)];
 function facade(b,style){
  const {x,z,w,h,d}=b,orn=bands[style%bands.length],floors=Math.max(2,Math.floor(h/2.35)),dy=h/floors;
  for(const side of [-1,1]){
   const nz=Math.max(2,Math.floor(w/2.2)),nx=Math.max(2,Math.floor(d/2.28));
   for(let j=1;j<floors;j++){
    let y=(j+.32)*dy;
    for(let k=0;k<nz;k++){
     const xx=x+(k-(nz-1)/2)*w/nz,zz=z+side*(d/2+.028),g=(j+k+style)%12===0?warmLite:(j+k)%3===0?glassLite:glass;
     panel(w/nz*.64,dy*.61,.09,black,xx,y,zz);panel(w/nz*.52,dy*.52,.103,g,xx,y,zz+side*.043);
     if(style%3!==1){panel(.07,dy*.54,.105,orn,xx,y,zz+side*.064);panel(w/nz*.64,.09,.19,orn,xx,y-dy*.34,zz+side*.05);}
    }
    for(let k=0;k<nx;k++){
     let zz=z+(k-(nx-1)/2)*d/nx,xx=x+side*(w/2+.03),g=(j+k+style)%11===0?warmLite:(k+style)%3===0?glassLite:glass;
     panel(d/nx*.63,dy*.60,.09,black,xx,y,zz,Math.PI/2);panel(d/nx*.51,dy*.51,.105,g,xx+side*.043,y,zz,Math.PI/2);
     if(style%3!==1)panel(d/nx*.65,.09,.20,orn,xx+side*.06,y-dy*.33,zz,Math.PI/2);
    }
    if(j%3===0&&style%3!==1){
      panel(w+.18,.12,.23,orn,x,j*dy,z+side*d/2);panel(d+.18,.12,.23,orn,x+side*w/2,j*dy,z,Math.PI/2);
    }
   }
   panel(w+.26,.18,.22,orn,x,h-.10,z+side*d/2);panel(d+.26,.18,.22,orn,x+side*w/2,h-.10,z,Math.PI/2);
   // Recessed storefront bays, doorway, and bottom architectural base.
   for(let k=-1;k<=1;k++){const xx=x+k*w*.24;panel(w*.20,1.6,.14,k===0?door:glass,xx,.9,z+side*(d/2+.04));panel(w*.205,.16,.20,orn,xx,1.79,z+side*(d/2+.05));}
   if(style%4===1){for(const off of [-.43,.43])panel(.18,h,.18,orn,x+w*off,h/2,z+side*(d/2+.08));}
  }
  // Roof scuppers, stepped cornices, skylight panels and lower facade details.
  for(const side of [-1,1]){
   panel(w+.42,.13,.32,orn,x,h-.32,z+side*d/2);
   panel(d+.42,.13,.32,orn,x+side*w/2,h-.32,z,Math.PI/2);
   if(style%3===0){for(let k=-2;k<=2;k++){panel(.16,.38,.12,orn,x+k*w*.16,h-.62,z+side*(d/2+.12));panel(.16,.38,.12,orn,x+side*(w/2+.12),h-.62,z+k*d*.16,Math.PI/2);}}
   if(style%2===0){panel(w*.62,.24,.45,orn,x,2.05,z+side*(d/2+.10));for(let k=-1;k<=1;k++)panel(.12,1.9,.16,orn,x+k*w*.22,1.03,z+side*(d/2+.14));}
  }
  panel(w-.2,.035,d-.2,roofGray,x,h+.022,z);
  for(let k=-1;k<=1;k++)panel(w*.90,.045,.055,roofStone,x,h+.05,z+k*d*.26);
  panel(w*.33,.18,d*.24,steel,x,h+.11,z+d*.23);
  for(let k=-1;k<=1;k++)panel(w*.095,.1,d*.19,glassLite,x+k*w*.105,h+.23,z+d*.23);

 }
 function rooftopTank(x,z,y,r=1.4,h=2.8){
  cylinder(r*.9,r,1.1,waterRim,x,y+.55,z);cylinder(r,r,h,waterGreen,x,y+1.1+h/2,z);
  for(let j=0;j<3;j++){const rim=ring(r+.02,.065,waterRim,x,y+1.24+j*(h-.22)/2,z);rim.userData.rooftopDecor=true;}
  cylinder(.09,r*1.08,.65,waterRim,x,y+1.1+h+.325,z);
  for(const side of [-1,1])for(const end of [-1,1])panel(.13,1.0,.13,steel,x+side*r*.63,y+.50,z+end*r*.63);
  rooftopObstacle(x,z,2*r,2*r,y+1.1+h+.65,'roof water tank');
  return {x,z,y};
 }
 function fireEscape(b){
  const {x,z,w,h,d}=b;const xx=x-w*.32,zz=z+d/2+.3;
  for(let y=2.8;y<h-.4;y+=2.8){panel(2.2,.09,.68,steel,xx,y,zz);panel(2.2,.07,.07,steel,xx,y+.78,zz+.3);
   for(let k=-1;k<=1;k++)panel(.055,.76,.055,steel,xx+k*.86,y+.4,zz+.3);
  }
  if(h>7)for(let y=.5;y<h-.1;y+=.42)panel(.55,.06,.06,steel,xx+.76,y,zz+.25);
 }
 const xs=[-54,-39,-25,24,39,54],zs=[-49,-26,-6,18,44];
 for(let i=0;i<xs.length;i++)for(let j=0;j<zs.length;j++){
  const x=xs[i],z=zs[j];
  if((x===-25&&z===18)||(x===24&&z===-26))continue;
  const style=(i*7+j*11)%9,wide=10.5+rnd()*2,deep=10.5+rnd()*3,h=7.5+Math.floor(rnd()*8)*2.45+(style%3===0?4:0);
  const name=['brownstone','masonry loft','art deco offices','mercantile block','brick apartment','cream limestone','pre-war offices','warehouse','terra-cotta loft'][style];
  solid(x,z,wide,h,deep,palette[style],{name});const b=buildings.at(-1);facade(b,style);
  if((i+j)%3===0)rooftopTank(x-wide*.26,z-deep*.24,h,.92+rnd()*.3,2.0);
  else if(style%3===2){
   const hw=wide*.52,hd=deep*.54,hh=3.1;box(hw,hh,hd,bands[style%4],x,h+hh/2,z-deep*.10);
   panel(hw+.25,.17,hd+.25,roofGray,x,h+hh+.08,z-deep*.10);
   // Ground-based volume models upper setback in actual virtual collision.
   const m=box(hw,h+hh,hd,mat(0x748595),x,(h+hh)/2,z-deep*.10);m.visible=false;m.userData.zoneCollider='manhattan';
   colliders.push({x,z:z-deep*.10,w:hw,h:h+hh,d:hd,mesh:m,fixed:true,zone:'manhattan',role:'setback'});
  }else{
   panel(2.2,.65,1.5,roofStone,x+wide*.27,h+.32,z-deep*.24);
   panel(2.3,.10,1.6,black,x+wide*.27,h+.68,z-deep*.24);
   rooftopObstacle(x+wide*.27,z-deep*.24,2.3,1.6,h+.73,'roof ventilation');
  }
  if(j%2===1)fireEscape(b)
  if((i*4+j)%8===0){
    const ax=x+wide*.31,az=z+deep*.30,g=new T.Group();g.position.set(ax,h+2.1,az);root.add(g);
    panel(.08,2.1,.08,steel,ax,h+1.05,az);
    box(1.13,.08,.08,steel,0,0,0,g);box(.07,.13,.65,steel,.4,0,0,g);box(.075,.13,.5,steel,-.4,0,0,g);
    g.userData={baseYaw:(i+j)*.6,rate:.48+.06*j,swing:.25};animated.push(g);
  }
 }
 // Julie Angel's apartment. P19–20: traditional tan masonry, apartment
 // window, a green roof tank, and a small terrace with a clear landing area.
 const julieM=mat(0xb8a18a);if(brick){julieM.map=brick;julieM.needsUpdate=true;}const julieBuilding=solid(-25,18,14,9.4,14,julieM,{name:'Julie Angel apartment'}),jb=buildings.at(-1);facade(jb,4);
 panel(14.2,.14,14.2,roofStone,-25,9.39,18);
 // Corner water tank sits outside the designated landing/visit space.
 rooftopTank(-29.5,13.2,9.4,1.35,2.6);
 for(const side of [-1,1]){
  panel(14,.43,.15,mat(0x91817b),-25,9.615,18+side*6.94);panel(.15,.43,14,mat(0x91817b),-25+side*6.94,9.615,18);
  panel(14,.08,.18,roofStone,-25,9.86,18+side*6.94);panel(.18,.08,14,roofStone,-25+side*6.94,9.86,18);
 }
 // Terrace access and rear apartment-style high window with curtain colors.
 box(3,2.45,2.4,mat(0x9e887e),-20.2,10.62,13.0);
 box(3.25,.14,2.65,roofStone,-20.2,11.90,13);
 box(1.15,1.93,.09,mat(0x52454e),-20.2,10.45,14.25);
 box(.54,1.13,.10,glassLite,-21.17,10.62,14.24);
 const curtain=mat(0x6aa8b0);panel(.11,1.13,.14,curtain,-21.37,10.62,14.29);panel(.11,1.13,.14,curtain,-20.97,10.62,14.29);
 rooftopObstacle(-20.2,13.0,3.25,2.65,11.97,'Julie terrace access');
 const terra=mat(0xaa6b58),foliage=mat(0x62815b),gardenLight=mat(0xd4b88a),awning=mat(0xb26f70);
 // Original apartment rooftop dressing, with a clear landing and walkway.
 for(const x of [-29.9,-28.1,-21.3,-20.0]){
  cylinder(.40,.31,.48,terra,x,9.67,23.45);
  ball(foliage,x,10.15,23.45,.49,.48,.46);
  for(let j=0;j<3;j++)ball(gardenLight,x+.22*Math.cos(j*2.1),10.3+.05*j,23.45+.2*Math.sin(j*2.1),.12,.10,.12);
  rooftopObstacle(x,23.45,.8,.8,10.55,'terrace planter');
 }
 panel(2.7,.14,.65,roofStone,-25,9.80,23.6);for(const x of [-26,-24])panel(.14,.40,.5,steel,x,9.6,23.6);
 panel(2.7,.42,.12,roofStone,-25,10.04,23.90);
 panel(2.75,.06,.12,steel,-25,10.30,23.93);
 rooftopObstacle(-25,23.65,2.8,.8,10.34,'terrace bench');
 box(1.9,.09,1.25,awning,-20.2,11.62,14.93);
 for(const x of [-21.07,-19.33])panel(.055,.93,.055,steel,x,11.2,15.45);
 // A tucked-away breakfast nook and painted metal roof hatch.
 const cafeTable=mat(0x8d604b);cylinder(.60,.60,.1,cafeTable,-29.4,10.10,20.7);cylinder(.075,.10,.65,steel,-29.4,9.76,20.7);
 for(const z of [19.95,21.5]){panel(.53,.09,.53,roofStone,-29.4,9.85,z);panel(.53,.45,.06,roofStone,-29.4,10.08,z+(z<20?-.25:.25));for(const x of [-29.63,-29.17])for(const zz of [-.23,.23])panel(.05,.45,.05,steel,x,9.64,z+zz);}
 rooftopObstacle(-29.4,20.7,1.3,2.1,10.3,'terrace dining nook');
 fireEscape(jb);
 // Small visit ring and friendly character marker. It has no physical
 // weapon or action mechanics; chapter code owns all interaction.
 const visitRim=mat(0xdfbd62,.47,.05,0x9b7836);
 const julieMarker=ring(1.35,.060,visitRim,-25,9.47,18);
 const julieActor=new T.Group();julieActor.name='Julie Angel — rooftop visit';julieActor.position.set(-26.8,9.42,19.6);root.add(julieActor);julieActor.rotation.y=.9;
 const skin=mat(0xdba884,.86),shirt=mat(0xe8e2d4,.9),shorts=mat(0xb74746,.85),hair=mat(0x27242e,.95),shoe=mat(0x3d4960,.72);
 const lip=mat(0xa96764),pupil=mat(0x302c35),eyeWhite=mat(0xede8d8);
 function actorGroup(p,x,y,z){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
 // Continuous contoured torso, tapered arms/legs and a layered dark curl silhouette.
 function loft(rows,m,p){const pos=[],uv=[],ix=[],n=mobile?12:20;
  for(let j=0;j<rows.length;j++){const [y,rx,rz,cz=0]=rows[j];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pos.push(Math.cos(a)*rx,y,cz+Math.sin(a)*rz);uv.push(i/n,j/(rows.length-1));}}
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=b+n,d=a+n;ix.push(a,d,b,b,d,c);}
  for(let i=1;i<n-1;i++){ix.push(0,i,i+1);const a=(rows.length-1)*n;ix.push(a,a+i+1,a+i);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return mesh(geo,m,0,0,0,p);
 }
 const body=actorGroup(julieActor,0,0,0);
 loft([[.76,.19,.13],[.91,.185,.13],[1.03,.155,.12],[1.14,.195,.145,.016],[1.27,.215,.12],[1.35,.145,.10]],shirt,body);
 loft([[.72,.194,.13],[.78,.222,.15],[.90,.205,.143],[.94,.175,.12]],shorts,body);
 ball(skin,0,1.365,.005,.072,.12,.067,body);
 for(const s of [-1,1]){const collar=box(.105,.017,.11,mat(0xf4eee3),s*.056,1.33,.094,body);collar.rotation.z=s*.35;}
 const head=actorGroup(body,0,1.53,.015);
 loft([[-.19,.055,.065,.045],[-.145,.11,.115,.017],[-.075,.146,.129],[.06,.153,.132],[.145,.120,.114],[.19,.04,.055]],skin,head);
 ball(hair,0,.105,-.035,.16,.139,.145,head);ball(hair,0,-.035,-.095,.17,.17,.088,head);
 for(let j=0;j<24;j++){const a=j*2.39996,rr=.136+.024*Math.sin(j*1.7),yy=.11+.091*Math.sin(j*.89);if(Math.sin(a)>.45&&yy<.1)continue;ball(hair,Math.cos(a)*rr,yy,Math.sin(a)*rr-.024,.073,.079,.069,head);}
 ball(skin,0,-.035,.132,.03,.046,.048,head);ball(lip,0,-.103,.133,.05,.013,.01,head);
 const arms=[],legs=[];
 for(const s of [-1,1]){
  ball(skin,s*.148,-.023,-.005,.029,.052,.027,head);
  ball(eyeWhite,s*.060,.015,.123,.039,.019,.012,head);ball(pupil,s*.061,.012,.135,.013,.015,.008,head);
  const brow=box(.068,.012,.012,hair,s*.06,.054,.125,head);brow.rotation.z=s*.10;
  const arm=actorGroup(body,s*.19,1.275,0);ball(shirt,s*.018,-.073,0,.088,.105,.087,arm);
  loft([[-.245,.05,.045],[-.17,.059,.056],[-.084,.073,.071]],skin,arm);
  const fore=actorGroup(arm,0,-.235,0);loft([[-.24,.035,.034],[-.14,.044,.041],[-.025,.05,.046]],skin,fore);ball(skin,0,-.26,.016,.045,.067,.035,fore);arm.rotation.z=s*.12;arms.push({arm,fore,s});
  const leg=actorGroup(body,s*.105,.82,0);
  loft([[-.12,.084,.082],[-.03,.107,.113],[.06,.097,.09]],shorts,leg);
  loft([[-.36,.056,.052],[-.20,.073,.070],[-.11,.084,.08]],skin,leg);
  const knee=actorGroup(leg,0,-.35,0);loft([[-.38,.035,.035],[-.20,.056,.053],[-.05,.055,.05]],skin,knee);
  ball(shoe,0,-.39,.045,.061,.045,.123,knee);box(.112,.027,.20,black,0,-.425,.045,knee);legs.push({leg,knee,s});
 }
 let animTime=0,poseBlend=0;
 function updateScenery(dt,{phase='',flying=false,playerPosition=null}={}){
  dt=Math.max(0,Math.min(.1,Number(dt)||0));animTime+=dt;
  const carry=julieActor.parent!==root, blend=1-Math.exp(-dt*6);poseBlend+=(Number(carry)-poseBlend)*blend;
  body.position.y=.016*Math.sin(animTime*2.05)*(1-poseBlend);
  head.rotation.y=.13*Math.sin(animTime*.64);head.rotation.x=.045*Math.sin(animTime*1.1);
  for(const {arm,fore,s} of arms){arm.rotation.x=-.43*poseBlend+Math.sin(animTime*1.7+s)*.04;arm.rotation.z=s*(.12+.23*poseBlend);fore.rotation.x=-.17-.57*poseBlend;}
  for(const {leg,knee,s} of legs){leg.rotation.x=-.31*poseBlend+s*.025*Math.sin(animTime*1.4);knee.rotation.x=.65*poseBlend;}
  for(const item of animated)item.rotation.y=item.userData.baseYaw+Math.sin(animTime*item.userData.rate)*item.userData.swing;
  if(julieMarker){julieMarker.scale.setScalar(1+.05*Math.sin(animTime*2));}
  if(baxterMarker){baxterMarker.scale.setScalar(1+.04*Math.sin(animTime*2+.8));}
 }
 // Angular blue-glass Baxter silhouette, with raised teal glass wing and
 // alternating white structural strips, and a clearly open rooftop apron.
 const baxterM=mat(0x628da4,.44,.15),baxterDark=mat(0x344e70,.58,.17),baxterBright=mat(0xa6cad1,.32,.13),baxterSteel=mat(0xb2bec4,.52,.16);
 solid(24,-26,16.4,27.8,16.4,baxterM,{name:'Baxter Building'});const bb=buildings.at(-1);
 for(const side of [-1,1]){
  for(let y=1.35;y<27.5;y+=1.35){
   panel(16.38,.98,.11,y%4.05<1.36?baxterBright:baxterDark,24,y,-26+side*8.24);
   panel(16.38,.98,.11,baxterDark,24+side*8.24,y,-26,Math.PI/2);
   panel(16.55,.11,.18,baxterSteel,24,y-.56,-26+side*8.27);
   panel(16.55,.11,.18,baxterSteel,24+side*8.27,y-.56,-26,Math.PI/2);
  }
  for(let k=-3;k<=3;k++){panel(.10,26.8,.14,baxterBright,24+k*2.30,13.85,-26+side*8.29);panel(.10,26.8,.14,baxterSteel,24+side*8.29,13.85,-26+k*2.30,Math.PI/2);}
 }
 panel(16.65,.13,16.65,baxterSteel,24,27.84,-26);panel(9.5,.028,9.5,baxterDark,24,27.92,-26);
 const baxterMarker=ring(2.6,.09,visitRim,24,27.96,-26);
 for(const x of [-1,1])for(const z of [-1,1])panel(.45,.06,.45,baxterBright,24+x*3.45,27.97,-26+z*3.45);
 // The stepped lift/control housing sits rear-right of the clear apron.
 box(3.0,2.7,3.0,baxterDark,29.8,29.15,-31.6);
 box(3.25,.22,3.25,baxterSteel,29.8,30.55,-31.6);box(1.15,1.92,.10,baxterBright,29.8,28.84,-30.02);
 rooftopObstacle(29.8,-31.6,3.25,3.25,30.66,'Baxter lift housing');
 // Open-sided research annex. The science and narrative prompts remain at
 // their original coordinates, unobstructed by the new perimeter props.
 const labWarm=mat(0x96dadd,.56,0,0x507d84),labConsole=mat(0x424c55),labPanel=mat(0xd4d3cb);
 for(const x of [17.2,20.6])panel(.16,2.6,.16,baxterSteel,x,29.22,-32.6);
 panel(3.8,.20,1.9,baxterSteel,18.9,30.57,-32.35);
 panel(3.58,.95,.11,baxterDark,18.9,29.58,-33);
 for(const x of [17.5,18.9,20.3]){panel(1.1,.74,.10,labWarm,x,29.57,-32.92);panel(.92,.06,.11,labPanel,x,29.4,-32.85);}
 panel(3.5,.16,1.16,labConsole,18.9,28.83,-32.33);for(const x of [17.5,20.2])panel(.24,.91,.65,baxterSteel,x,28.30,-32.32);
 for(let i=0;i<9;i++)panel(.11,.045,.11,i%3===0?labWarm:labPanel,17.45+i*.35,28.94,-32.25);
 rooftopObstacle(18.9,-32.5,3.85,1.8,30.67,'Baxter perimeter research annex');
 // Edge panels and apron lighting reinforce the characteristic tower scale.
 for(const side of [-1,1]){
  for(let k=-3;k<=3;k++){panel(.12,.65,.12,baxterSteel,24+k*2.25,28.19,-26+side*8.1);panel(.12,.65,.12,baxterSteel,24+side*8.1,28.19,-26+k*2.25);}
  panel(16.2,.09,.09,baxterSteel,24,28.51,-26+side*8.1);panel(.09,.09,16.2,baxterSteel,24+side*8.1,28.51,-26);
 }
 for(let k=-3;k<=3;k++){panel(.20,.12,.36,labWarm,24+k*1.1,27.98,-18.9);panel(.20,.12,.36,labWarm,24+k*1.1,27.98,-33.1);}
 // Old-style top-mounted numerical four, built as an original sign.
 const mark4=mat(0xe6e0c6,.67);panel(.15,1.1,.11,mark4,29.8,29.85,-30.00);panel(.62,.13,.10,mark4,29.55,29.75,-30.0);
 const sign4=box(.13,.58,.10,mark4,29.33,29.99,-30.0);sign4.rotation.z=-.28;
 // Bold comic-style signature insignia and beacon, above rear housing.
 const signalM=mat(0xeee9d6,.54,.05,0xc0bda9);
 const sign=new T.Group();sign.position.set(29.8,32.0,-31.6);root.add(sign);
 const badge=mesh(new T.CylinderGeometry(1.28,1.28,.12,32),baxterDark,0,0,0,sign);badge.rotation.x=Math.PI/2;
 const rim=mesh(new T.TorusGeometry(1.05,.07,8,40),signalM,0,0,.075,sign);
 box(.17,1.30,.08,signalM,.32,0,.1,sign);box(.92,.15,.08,signalM,-.05,-.08,.1,sign);
 const diagonal=box(.16,.91,.08,signalM,-.44,.27,.1,sign);diagonal.rotation.z=-.45;
 sign.rotation.y=-.45;
 rooftopObstacle(29.8,-31.6,2.65,1.35,33.28,'Baxter rooftop insignia');
 // The outer cityscape is original, far from the playable footprint and
 // rendered in faded mauve with many varied silhouettes for real depth.
 for(let side of [-1,1])for(let i=0;i<14;i++){
  const k=i-6.5,x=side*81,z=k*11.5+5*Math.sin(i*2.4),w=6+rnd()*7,d=8+rnd()*3,h=13+rnd()*28,m=mat([0x807f94,0x93839a,0xa08ca2,0x8b94a4][i%4]);panel(w,h,d,m,x,h/2,z);
  if(i%3===0){panel(w*.55,4.5,d*.65,m,x,h+2.25,z);panel(w*.29,3.0,d*.31,m,x,h+6,z);panel(.24,4.2,.24,m,x,h+9.5,z);}
  for(let j=2;j<h-1;j+=3.3){panel(.10,.8,d*.72,black,x-side*w*.501,j,z);panel(w*.72,.8,.10,glass,x,j,z+d*.501);}

 }
 for(let side of [-1,1])for(let i=0;i<10;i++){const x=(i-4.5)*18,z=side*82,w=9+rnd()*9,d=9+rnd()*3,h=9+rnd()*34;panel(w,h,d,mat([0x9a8599,0x8996a7,0xa09ca7][i%3]),x,h/2,z);}
 // Parked period traffic uses the project's detailed reference-led
 // vehicle assets, not cuboid cars. All are fixed scenery, safely off the
 // main pedestrian/mission path and separate from any town traffic logic.
 const carSites=[[-11.7,46,1,0xb34d4e],[-11.7,13,2,0x9e9eaa],[11.7,-10,0,0xd3ae54],[11.7,-46,3,0x52697b]];
 for(const [x,z,kind,c] of carSites){
  const spec=PERIOD_TRAFFIC[kind],car=buildTrafficVehicle(T,kind,c);car.position.set(x,0,z);car.rotation.y=x<0?0:Math.PI;root.add(car);
  car.userData.zoneCollider='manhattan';colliders.push({x,z,w:spec.width,h:spec.height,d:spec.length,mesh:car,fixed:true,zone:'manhattan',role:'parked period car'});
 }
 // Newspaper kiosks and rows of sidewalk trees make street-level detail
 // visibly different from the open rooftops without creating route blockers.
 const kiosk=mat(0x697f7c),plant=mat(0x5c7959),plantDark=mat(0x476555),trunk=mat(0x7b6155);
 for(const side of [-1,1])for(const z of [-49,-27,-5,18,44]){
  const x=side*16.1;panel(1.15,.16,1.15,roofStone,x,.09,z);
  cylinder(.14,.19,2.5,trunk,x,1.25,z);
  ball(plant,x,2.6,z,.70,.95,.66);ball(plantDark,x-.38,2.35,z+.19,.54,.68,.50);
  panel(.52,.60,.48,kiosk,side*14.6,.30,z+3);
  panel(.59,.13,.53,steel,side*14.6,.66,z+3);
 }
  // Actual immutable instance batches preserve depth/material separation
 // but keep mobile rendering inexpensive, even from rooftop viewpoints.
 for(const b of batches.values()){const inst=new T.InstancedMesh(unit,b.m,b.entries.length);for(let i=0;i<b.entries.length;i++)inst.setMatrixAt(i,b.entries[i]);inst.receiveShadow=true;inst.castShadow=false;inst.instanceMatrix.needsUpdate=true;root.add(inst);}
 return {...zone,buildings,julieActor,julieMarker,baxterMarker,updateScenery};
}
