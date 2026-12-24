import {skyPhotoTarget240,lanternReceiver240,cloudPoint240,guidePoints240} from './sky-studio240.js?v=240';
// Original visual props, photo composition, luminous ink and moving cloud
// wave. No collision bodies, world ignition or damage registration.
export function makeSkyStudioArt240(T,state){
 const root=new T.Group(),geo=[],mats=[],textures=[],markers=new Map();root.name='Interactive Sky Studio';root.userData.noScorch=true;
 const mat=(color,opacity=1,extra={})=>{const m=new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,...extra});mats.push(m);return m;};
 const mesh=(parent,g,m,x=0,y=0,z=0)=>{geo.push(g);const o=new T.Mesh(g,m);o.position.set(x,y,z);o.userData.noScorch=true;parent.add(o);return o;};
 const group=(parent=root)=>{const g=new T.Group();parent.add(g);return g;};
 const sphere=(p,m,x,y,z,a,b=a,c=a)=>{const o=mesh(p,new T.SphereGeometry(1,16,12),m,x,y,z);o.scale.set(a,b,c);return o;};
 const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 const cylinder=(p,m,x,y,z,rt,rb,h)=>mesh(p,new T.CylinderGeometry(rt,rb,h,16),m,x,y,z);
 function sign(parent,label,color){
  const c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d');ctx.fillStyle='#122439';ctx.fillRect(0,0,512,112);ctx.strokeStyle='#'+color.toString(16).padStart(6,'0');ctx.lineWidth=7;ctx.strokeRect(4,4,504,104);ctx.fillStyle='#fff2cc';ctx.font='bold 35px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,56,482);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);const m=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false});mats.push(m);const o=new T.Sprite(m);o.scale.set(8,1.75,1);o.userData.noScorch=true;parent.add(o);return o;
 }
 const gold=mat(0xffba51),cream=mat(0xfff1c2),warm=mat(0xf57336),blue=mat(0x4ba6d6),dark=mat(0x25384b),pale=mat(0xc3eef5),red=mat(0xd94e49);
 for(const n of state.nodes){
  const g=group();g.position.set(n.x,n.y,n.z);const label=sign(g,n.short,n.color);label.position.y=n.kind==='cloud'?9:8;markers.set(n.id,{g,label});
 }
 // Photo subjects: three actual animated, independently modeled sky props.
 const photoRoot=group(),subjects=[];
 {
  const g=group(photoRoot);subjects.push(g);
  const colors=[gold,warm,cream,red,gold,warm,cream,red];
  for(let k=0;k<8;k++)mesh(g,new T.SphereGeometry(2.25,4,15,k*Math.PI/4,Math.PI/4),colors[k]).scale.y=1.18;
  const rim=cylinder(g,dark,0,-2.45,0,.55,.52,.25);
  box(g,gold,0,-3.25,0,1.05,.82,.86);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;const rope=cylinder(g,dark,.49*Math.cos(a),-2.75,.49*Math.sin(a),.028,.028,.8);}
  sphere(g,cream,-.8,.9,1.65,.21,.32,.10);
 }
 {
  const g=group(photoRoot);subjects.push(g);sphere(g,pale,0,0,0,3.5,1.32,1.35);sphere(g,blue,0,0,0,3.2,1.37,1.2);sphere(g,cream,-.8,.30,1.02,1.55,.37,.11);
  box(g,dark,.1,-1.42,0,1.55,.48,.66);box(g,gold,.12,-1.4,.35,1.15,.27,.08);
  box(g,red,2.55,.62,0,.62,1.45,.12);box(g,red,2.55,0,.62,.64,.12,1.2);box(g,red,2.55,0,-.62,.64,.12,1.2);
  const prop=group(g);prop.position.set(3.6,0,0);box(prop,dark,0,0,0,.16,1.25,.14);box(prop,dark,0,0,0,.16,.14,1.25);g.userData.prop=prop;
 }
 {
  const g=group(photoRoot);subjects.push(g);const body=sphere(g,blue,0,0,0,.42,.28,1.85);sphere(g,pale,0,.12,-.4,.30,.20,.72);
  const wing=(side)=>{const w=group(g);const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(side*2.8,-.9);sh.lineTo(side*2.45,.85);sh.lineTo(0,.65);sh.closePath();const m=mesh(w,new T.ShapeGeometry(sh),blue);m.rotation.x=-Math.PI/2;m.material.side=T.DoubleSide;box(w,gold,side*1.4,.025,.05,2.7,.035,.12);w.userData.side=side;return w;};
  g.userData.wings=[wing(-1),wing(1)];box(g,dark,0,.43,1.28,.11,.84,.52);box(g,gold,0,.09,1.34,1.18,.10,.32);
 }
 // Festival recovery canopy and drifting paper lantern, entirely decorative.
 const lanternRoot=group(),lantern=group(lanternRoot),receiver=group(lanternRoot);
 sphere(lantern,warm,0,0,0,.95,1.26,.95);sphere(lantern,gold,0,.12,0,.87,1.15,.87);
 for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const rib=mesh(lantern,new T.TorusGeometry(.9,.035,5,22),dark);rib.rotation.y=a;rib.scale.y=1.28;}
 cylinder(lantern,cream,0,1.16,0,.35,.4,.17);cylinder(lantern,dark,0,-1.17,0,.39,.35,.17);
 const lanternGlow=sphere(lantern,mat(0xffa64c,.13,{depthWrite:false}),0,0,0,1.24,1.56,1.24);
 const ring=mesh(receiver,new T.TorusGeometry(4.1,.16,10,40),gold);ring.rotation.x=Math.PI/2;
 const fill=mesh(receiver,new T.RingGeometry(2.9,4.15,36),mat(0xffbc52,.16,{side:T.DoubleSide,depthWrite:false}));fill.rotation.x=-Math.PI/2;
 for(let i=0;i<4;i++){const a=i*Math.PI/2;sphere(receiver,i%2?warm:cream,Math.cos(a)*3.9,1.45,Math.sin(a)*3.9,.7,1.0,.7);}
 const collectSign=sign(receiver,'FESTIVAL CANOPY',0xffba51);collectSign.position.y=3.5;
 // A continuously animated broad cloud surface. A playful moving ribbon
 // rather than stationary rings/checklist. Bright crests are timed carve cues.
 const cloudRoot=group(),cloudGeo=new T.SphereGeometry(1,13,9);geo.push(cloudGeo);
 const cloudColor=mat(0xbce9f7,.30,{depthWrite:false}),cloudEdge=mat(0xeffaff,.39,{depthWrite:false});
 const cloudBase=new T.InstancedMesh(cloudGeo,cloudColor,56),cloudLit=new T.InstancedMesh(cloudGeo,cloudEdge,56);cloudBase.frustumCulled=cloudLit.frustumCulled=false;cloudRoot.add(cloudBase,cloudLit);
 const crests=[.25,.53,.80].map(t=>{const g=group(cloudRoot),o=mesh(g,new T.TorusGeometry(2.5,.10,7,28),mat(0x76d9ff,.82));o.rotation.x=Math.PI/2;const spark=mesh(g,new T.OctahedronGeometry(.44),cream,0,.96,0);return {g,o,spark,t};});
 const start=group(cloudRoot),end=group(cloudRoot);const ss=sign(start,'START SURF',0x8de8ff);ss.position.y=3;const es=sign(end,'FINISH WAVE',0x8de8ff);es.position.y=3;
 for(const g of [start,end]){const o=mesh(g,new T.TorusGeometry(3.2,.12,7,26),pale);o.rotation.y=Math.PI/2;}
 // Flame ink is a flight-position-driven actual volumetric stroke: a warm
 // bright core and soft glowing halo, persisted after user submission.
 const artRoot=group(),strokeGeo=new T.CylinderGeometry(1,1,1,8,1);geo.push(strokeGeo);
 const outer=new T.InstancedMesh(strokeGeo,mat(0xff6527,.34,{depthWrite:false,blending:T.AdditiveBlending}),260);
 const inner=new T.InstancedMesh(strokeGeo,mat(0xffeb83,.96),260);outer.frustumCulled=inner.frustumCulled=false;artRoot.add(outer,inner);
 const guideline=new T.InstancedMesh(cloudGeo,mat(0xc8a7ee,.58,{depthWrite:false}),82);guideline.frustumCulled=false;artRoot.add(guideline);
 const guidePlane=mesh(artRoot,new T.RingGeometry(25.8,26,52),mat(0xffd2a0,.24,{side:T.DoubleSide,depthWrite:false}));guidePlane.rotation.x=-Math.PI/2;guidePlane.position.set(state.nodes[3].x,state.nodes[3].y-.5,state.nodes[3].z);
 const bonus=state.bonus.map(b=>{const g=group();g.position.set(b.x,b.y,b.z);mesh(g,new T.OctahedronGeometry(.68),gold);mesh(g,new T.TorusGeometry(1.25,.08,7,20),gold);return g;});
 const stamp=new T.Object3D(),axis=new T.Vector3(0,1,0),delta=new T.Vector3(),mid=new T.Vector3(),projectionPoint=new T.Vector3(),right=new T.Vector3(),camPos=new T.Vector3(),camDir=new T.Vector3();
 function stampAt(m,i,x,y,z,sx,sy,sz){stamp.position.set(x,y,z);stamp.quaternion.identity();stamp.scale.set(sx,sy,sz);stamp.updateMatrix();m.setMatrixAt(i,stamp.matrix);}
 let lastStroke=0,lastGuide='';
 function update(t,selected){
  root.visible=!!selected;
  for(const n of state.nodes){const m=markers.get(n.id);m.g.visible=!n.done;}
  const photo=state.nodes[0],target=state.photoCapture?.target||skyPhotoTarget240(state,photo);photoRoot.position.set(target.x,target.y,target.z);photoRoot.rotation.y=t*.32+target.i*.8;photoRoot.visible=!photo.done||!!state.photoCapture;
  subjects.forEach((g,i)=>{g.visible=i===target.i;if(g.userData.prop)g.userData.prop.rotation.x=t*6;if(g.userData.wings)for(const w of g.userData.wings)w.rotation.z=w.userData.side*Math.sin(t*3.8)*.22;});
  const n=state.nodes[1],receiverPos=lanternReceiver240(state,n),l=n.lantern||{x:n.x+8,y:n.y-5,z:n.z};
  lanternRoot.visible=!n.done;lantern.position.set(l.x,l.y,l.z);lantern.scale.setScalar(n.carrying?.63:.88);lantern.rotation.z=Math.sin(t*1.7)*.12;lantern.rotation.y=t*.45;lanternGlow.scale.setScalar(1.1+.08*Math.sin(t*4));
  receiver.position.set(receiverPos.x,receiverPos.y,receiverPos.z);receiver.rotation.y=t*.26;
  const cloud=state.nodes[2];cloudRoot.visible=!cloud.done;for(let i=0;i<56;i++){const j=Math.floor(i/2),q=cloudPoint240(state,j/27,cloud),side=i%2?1:-1,bob=Math.sin(t*1.3+i*.83)*.22;// The ride surface sits underneath the hero, never across the
   // torso/face. Pale elongated wisps expose the dynamic flight silhouette.
   stampAt(cloudBase,i,q.x,q.y+bob-1.42,q.z+side*1.5,2.65,.72,2.5);stampAt(cloudLit,i,q.x+.32,q.y+bob-.83,q.z+side*1.4,1.82,.41,1.85);}
  cloudBase.instanceMatrix.needsUpdate=cloudLit.instanceMatrix.needsUpdate=true;
  for(const crest of crests){const q=cloudPoint240(state,crest.t,cloud);crest.g.position.set(q.x,q.y-.43,q.z);crest.g.visible=!cloud.crestHits.includes(crests.indexOf(crest));crest.spark.rotation.y=t*2;crest.o.scale.setScalar(1+.07*Math.sin(t*3));}
  for(const [g,u] of [[start,0],[end,1]]){const q=cloudPoint240(state,u,cloud);g.position.set(q.x,q.y,q.z);}
  const art=state.nodes[3];artRoot.visible=state.active==='ribbon'||art.done||state.trail.length>0;guidePlane.visible=!art.done;
  const guide=guidePoints240(art);if(lastGuide!==art.guide){lastGuide=art.guide;for(let i=0;i<guide.length;i++){const q=guide[i];stampAt(guideline,i,q.x,q.y,q.z,.23,.23,.23);}guideline.count=guide.length;guideline.instanceMatrix.needsUpdate=true;}
  guideline.visible=!art.done;
  const points=art.done?state.artSaved:state.trail;
  // Update the persistent stroke only when points are appended or cleared.
  if(lastStroke!==points.length){lastStroke=points.length;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];delta.set(b.x-a.x,b.y-a.y,b.z-a.z);const len=delta.length();if(len<.001)continue;mid.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);stamp.position.copy(mid);stamp.quaternion.setFromUnitVectors(axis,delta.normalize());stamp.scale.set(.31,len+.10,.31);stamp.updateMatrix();outer.setMatrixAt(i-1,stamp.matrix);stamp.scale.set(.12,len+.05,.12);stamp.updateMatrix();inner.setMatrixAt(i-1,stamp.matrix);}outer.count=inner.count=Math.max(0,points.length-1);outer.instanceMatrix.needsUpdate=inner.instanceMatrix.needsUpdate=true;}
  bonus.forEach((g,i)=>{g.visible=!state.bonus[i].found;g.rotation.y=t;});
 }
 function projection(camera){
  const target=skyPhotoTarget240(state),v=projectionPoint.set(target.x,target.y,target.z);camera.updateMatrixWorld(true);camera.getWorldPosition(camPos);camera.getWorldDirection(camDir);
  const inFront=v.clone().sub(camPos).dot(camDir)>0;
  const local=v.clone().applyMatrix4(camera.matrixWorldInverse);
  const bearing=Math.atan2(local.x,-local.z),elevation=Math.atan2(local.y,Math.hypot(local.x,local.z));
  const projected=v.clone().project(camera);right.setFromMatrixColumn(camera.matrixWorld,0).normalize().multiplyScalar(target.r);const edge=v.clone().add(right).project(camera),size=Math.abs(edge.x-projected.x);
  return {visible:inFront&&projected.z<1&&projected.z>-1&&Math.abs(projected.x)<1.25&&Math.abs(projected.y)<1.25,x:projected.x,y:projected.y,size,bearing,elevation};
 }
 function dispose(){root.removeFromParent();for(const m of mats)m.dispose();for(const g of geo)g.dispose();for(const q of textures)q.dispose();}
 return {root,update,projection,dispose};
}
export function makeSkyStudioHUD240(parent,{action=()=>{},guide=()=>{}}={}){
 const el=document.createElement('div');el.id='skyStudio240';el.style.cssText='margin-top:5px;border-top:1px solid #cba97266;padding-top:5px;font:700 10px system-ui;letter-spacing:.12px';
 // Dedicated photo composition presentation: remove unrelated HUD clutter
 // only while the actual lens is open, with a compact shutter strip outside
 // the viewfinder. Other activity and game controls are restored on exit.
 const style=document.createElement('style');style.textContent=
 'body.skyPhoto240 #hud,body.skyPhoto240 #teamVitals213,body.skyPhoto240 #mission,body.skyPhoto240 #dialogue,body.skyPhoto240 #objectiveLabel,body.skyPhoto240 #flowRibbon{visibility:hidden!important}'+
 'body.skyPhoto240 #heroChallengeHUD{top:auto!important;bottom:max(8px,env(safe-area-inset-bottom));left:50%!important;right:auto!important;transform:translateX(-50%);max-width:min(380px,90vw);width:max-content;padding:4px 7px;font-size:10px;background:#16293ce8}'+
 'body.skyPhoto240 #heroChallengeTitle,body.skyPhoto240 #heroChallengeHint{display:none!important}'+
 'body.skyPhoto240 #skyStudio240{margin:0;padding:0;border:0;display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px}'+
 'body.skyPhoto240 #skyStudio240 span{margin:0}body.skyPhoto240 #skyStudio240 img{width:45px!important;height:28px!important}'+
 '@media(max-aspect-ratio:3/4){body.skyPhoto240 #heroChallengeHUD{bottom:max(90px,calc(env(safe-area-inset-bottom) + 50px));max-width:88vw}}';
 document.head.append(style);
 const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:3px';el.append(grid);
 const cells=Array.from({length:4},()=>{const c=document.createElement('div');c.style.cssText='white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:1px solid #e5c07144;padding:3px;background:#142237';grid.append(c);return c;});
 const meter=document.createElement('div');meter.style.cssText='height:6px;margin:5px 0;background:#21364c;border-radius:2px;overflow:hidden';const bar=document.createElement('div');bar.style.cssText='height:100%;width:0%;background:#f4c460;transition:width 80ms linear';meter.append(bar);el.append(meter);
 const row=document.createElement('div');row.style.cssText='display:flex;gap:4px;align-items:center;flex-wrap:wrap';el.append(row);const button=document.createElement('button');button.type='button';button.id='skyStudioAction240';button.style.cssText='pointer-events:auto;touch-action:manipulation;width:auto;height:29px;min-height:29px;min-width:78px;border-radius:4px;padding:4px 8px;background:#ffdb8a;border:1px solid #81582d;color:#182537;font:bold 11px system-ui;cursor:pointer';button.onclick=e=>{e.preventDefault();e.stopPropagation();action();};row.append(button);
 const hint=document.createElement('span');hint.textContent='△ / G';hint.style.cssText='font-size:10px;color:#ffdc97';row.append(hint);
 const guideRow=document.createElement('div');guideRow.style.cssText='display:flex;flex-wrap:wrap;gap:3px;padding:3px 0';el.append(guideRow);const guideButtons=Object.fromEntries(['free','loop','heart','four'].map(k=>{const b=document.createElement('button');b.type='button';b.textContent=k.toUpperCase();b.style.cssText='pointer-events:auto;touch-action:manipulation;background:#26394c;color:#ffdc97;border:1px solid #d0a969;padding:3px 4px;font:bold 9px system-ui';b.onclick=e=>{e.preventDefault();e.stopPropagation();guide(k);};guideRow.append(b);return [k,b];}));
 const detail=document.createElement('div');detail.style.cssText='color:#ffdf99;padding-top:3px';el.append(detail);
 const notice=document.createElement('div');notice.style.cssText='color:#e9f4ff;font-size:10px;padding-top:2px';el.append(notice);
 const gallery=document.createElement('div');gallery.style.cssText='display:flex;gap:4px;flex-wrap:wrap;padding-top:3px';el.append(gallery);parent.append(el);
 const frame=document.createElement('div');frame.id='skyPhotoFrame240';frame.style.cssText='position:fixed;z-index:5;inset:21% 24% 22% 24%;pointer-events:none;border:2px dashed #fce6a9;border-radius:5px;box-shadow:0 0 0 2px #111a2f55;display:none';document.body.append(frame);
 const center=document.createElement('div');center.style.cssText='position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:28px;height:28px;border:1px solid #fbe2a6;border-radius:50%;box-shadow:0 0 8px #07101d';frame.append(center);
 const target=document.createElement('div');target.style.cssText='position:absolute;width:12px;height:12px;border-radius:50%;background:#ffe1a0;border:1px solid #142237;box-shadow:0 0 5px white;transform:translate(-50%,-50%)';frame.append(target);
 const frameTitle=document.createElement('div');frameTitle.style.cssText='position:absolute;top:-20px;left:0;right:0;text-align:center;color:#fff0c2;text-shadow:1px 2px #101827;font:bold 12px system-ui';frame.append(frameTitle);
 const flash=document.createElement('div');flash.style.cssText='position:fixed;pointer-events:none;inset:0;background:#fff;opacity:0;z-index:8;transition:opacity .2s linear';document.body.append(flash);
 let serial=0,preview=null,galleryPreviewUntil=0;
 function capture(shot,canvas){
  if(!shot||shot.serial<=serial)return;serial=shot.serial;
  try{const c=document.createElement('canvas');c.width=320;c.height=180;const ctx=c.getContext('2d');const w=canvas.width,h=canvas.height,aspect=16/9,sw=Math.min(w,h*aspect),sh=sw/aspect;ctx.drawImage(canvas,(w-sw)/2,(h-sh)/2,sw,sh,0,0,320,180);const uri=c.toDataURL('image/jpeg',.78);const img=document.createElement('img');img.src=uri;img.alt=shot.name+' photo '+Math.round(shot.quality*100)+'%';img.title=img.alt;img.style.cssText='width:72px;height:43px;object-fit:cover;border:1px solid #ead190;cursor:zoom-in;pointer-events:auto';img.onclick=()=>{preview?.remove();preview=document.createElement('div');preview.style.cssText='position:fixed;inset:0;z-index:21;background:#101729e8;display:grid;place-items:center;pointer-events:auto';const large=document.createElement('img');large.src=uri;large.style.cssText='width:min(82vw,640px);border:3px solid #f7d89a';preview.append(large);preview.onclick=()=>{preview?.remove();preview=null;};document.body.append(preview);};gallery.append(img);galleryPreviewUntil=performance.now()+1600;flash.style.opacity='.75';setTimeout(()=>flash.style.opacity='0',55);}catch{}
 }
 function update(v){
  cells.forEach((c,i)=>{const n=v.nodes[i];c.textContent=(n.done?'✓ ':n.id===v.active?'● ':'○ ')+n.short;c.style.color='#'+n.color.toString(16).padStart(6,'0');c.style.background=n.done?'#274b46':n.id===v.active?'#49392c':'#142237';});
  bar.style.width=Math.round(v.progress*100)+'%';button.textContent=v.action||'ACTION';row.style.display=v.action?'flex':'none';guideRow.style.display=v.active==='ribbon'&&!v.drawing?'flex':'none';
  for(const [k,b] of Object.entries(guideButtons)){b.style.background=k===v.guide?'#ffda85':'#26394c';b.style.color=k===v.guide?'#152334':'#ffda85';}
  const photo=v.active==='portrait';document.body.classList.toggle('skyPhoto240',photo);grid.style.display=photo?'none':'grid';meter.style.display=photo?'none':'block';
  detail.textContent=v.detail;notice.textContent=photo?(v.notice||''):(v.notice||('Souvenirs '+v.found+'/3 · '+v.photos.length+' photos'));
  const previewing=photo&&performance.now()<galleryPreviewUntil;
  gallery.style.display=(previewing||v.title.includes('SKY ALBUM'))?'flex':'none';[...gallery.children].forEach((img,i)=>img.style.display=previewing&&i!==gallery.children.length-1?'none':'block');
  frame.style.display=photo?'block':'none';
  if(v.photo){center.style.borderColor=v.photo.ok?'#a8ffcc':'#ffcf83';frame.style.borderColor=v.photo.ok?'#9cffc7':'#fce6a9';frameTitle.textContent=v.photo.subject+' · '+(v.photo.ready?Math.round(v.photo.q*100)+'% focus':'LENS OPENING');
   target.style.display='block';// Offscreen bearing arrow guides manual framing, without steering the camera.
   if(!v.photo.visible){const yaw=v.photo.bearing||0,up=v.photo.elevation||0;target.style.borderRadius='2px';target.style.background='#ffbc68';target.style.transform='translate(-50%,-50%) rotate(45deg)';
    target.style.left=Math.max(6,Math.min(94,50+yaw*60))+'%';target.style.top=Math.max(8,Math.min(92,50-up*75))+'%';
    frameTitle.textContent=v.photo.subject+' · '+(Math.abs(yaw)>.12?(yaw>0?'TURN RIGHT':'TURN LEFT'):'')+(Math.abs(up)>.12?(up>0?' · LOOK UP':' · LOOK DOWN'):'');
   }else{target.style.borderRadius='50%';target.style.background='#ffe1a0';target.style.transform='translate(-50%,-50%)';target.style.left=Math.max(0,Math.min(100,50+v.photo.x*95))+'%';target.style.top=Math.max(0,Math.min(100,50-v.photo.y*91))+'%';}}
 }
 return {update,capture,dispose(){document.body.classList.remove('skyPhoto240');preview?.remove();frame.remove();flash.remove();el.remove();style.remove();}};
}
