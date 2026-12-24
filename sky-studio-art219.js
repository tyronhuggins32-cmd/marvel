// Lightweight comic-book scene dressing and a mobile-readable progress panel.
function sign(T,label,color){
 const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');
 x.fillStyle='#142237';x.fillRect(0,0,512,96);x.strokeStyle='#'+color.toString(16).padStart(6,'0');x.lineWidth=7;x.strokeRect(5,5,502,86);x.fillStyle='#ffefce';x.font='bold 39px Georgia';x.textAlign='center';x.textBaseline='middle';x.fillText(label,256,49,474);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthWrite:false,transparent:true}));sprite.scale.set(7,1.3,1);return sprite;
}
export function makeSkyStudioArt219(T,state){
 const root=new T.Group(),markers=new Map(),materials=[], geometries=[];
 const mats=(color,opacity=.85)=>{const m=new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:false,side:T.DoubleSide});materials.push(m);return m;};
 function mesh(g,geom,mat,x=0,y=0,z=0){geometries.push(geom);const o=new T.Mesh(geom,mat);o.position.set(x,y,z);g.add(o);return o;}
 for(const n of state.nodes){
  const g=new T.Group();g.position.set(n.x,n.y,n.z);root.add(g);const tint=mats(n.color,.9),faint=mats(n.color,.13);
  const label=sign(T,n.short,n.color);label.position.y=n.kind==='hover'?5:n.kind==='draw'?9:Math.max(4,n.high-n.y+2);g.add(label);
  const caps=[];
  if(n.kind==='hover'){
   // A floating comic camera viewfinder, not a gate; hold between the corners.
   const frame=new T.Group();g.add(frame);
   for(const [x,z] of [[-5,-5],[-5,5],[5,-5],[5,5]]){
    mesh(frame,new T.BoxGeometry(.16,5,.16),tint,x,0,z);
    mesh(frame,new T.BoxGeometry(2.2,.16,.16),tint,x+(x>0?-1:1),2.5,z);
    mesh(frame,new T.BoxGeometry(2.2,.16,.16),tint,x+(x>0?-1:1),-2.5,z);
   }
   const base=mesh(frame,new T.RingGeometry(1.9,6.7,32),faint,0,-2.8,0);base.rotation.x=-Math.PI/2;
   const card=mesh(frame,new T.OctahedronGeometry(1.2,0),tint,0,0,0);caps.push(card);
  }else if(n.kind==='rise'||n.kind==='sink'){
   const bottom=n.low-n.y,top=n.high-n.y;
   const geom=new T.CylinderGeometry(n.r,n.r,top-bottom,28,1,true);mesh(g,geom,faint,0,(top+bottom)/2,0);
   for(let i=0;i<6;i++){
    const f=i/5,h=bottom+(top-bottom)*f,a=i*2.399;
    const ring=mesh(g,new T.RingGeometry(n.r-.16,n.r,32),tint,0,h,0);ring.rotation.x=-Math.PI/2;
    const lamp=mesh(g,new T.OctahedronGeometry(.75),tint,Math.cos(a)*n.r*.72,h,Math.sin(a)*n.r*.72);caps.push(lamp);lamp.userData.homeY=h;
   }
   const arrow=mesh(g,new T.ConeGeometry(1.25,2.8,12),tint,0,n.kind==='rise'?top-1:bottom+1,0);if(n.kind==='sink')arrow.rotation.z=Math.PI;
  }else{
   const ring=mesh(g,new T.TorusGeometry(n.r,.11,5,55),faint);ring.rotation.x=Math.PI/2;ring.position.y=-5;
   // Sparse floating lantern corners make the broad play area readable.
   for(let i=0;i<8;i++){const a=i*Math.PI/4;const q=mesh(g,new T.OctahedronGeometry(.7),tint,Math.cos(a)*n.r*.88,0,Math.sin(a)*n.r*.88);caps.push(q);}
   const icon=mesh(g,new T.TorusKnotGeometry(2,.25,48,6),tint);caps.push(icon);
  }
  markers.set(n.id,{g,label,caps,tint});
 }
 const bonus=state.bonus.map(b=>{const q=new T.Group();q.position.set(b.x,b.y,b.z);root.add(q);const t=mats(0xffeb9a);mesh(q,new T.OctahedronGeometry(1.3),t);const halo=mesh(q,new T.TorusGeometry(1.85,.1,6,28),t);halo.rotation.y=Math.PI/3;return q;});
 const trailGeo=new T.BufferGeometry(), buf=new Float32Array(130*3);trailGeo.setAttribute('position',new T.BufferAttribute(buf,3));trailGeo.setDrawRange(0,0);geometries.push(trailGeo);
 const trailMat=new T.LineBasicMaterial({color:0xd7a4fd,transparent:true,opacity:.95,depthWrite:false});materials.push(trailMat);const trail=new T.Line(trailGeo,trailMat);trail.frustumCulled=false;root.add(trail);
 const ribbonGeo=new T.SphereGeometry(.17,6,5);geometries.push(ribbonGeo);const ribbon=new T.InstancedMesh(ribbonGeo,mats(0xe7c1ff,.9),130);ribbon.frustumCulled=false;root.add(ribbon);const stamp=new T.Object3D();
 function update(t,selected){
  root.visible=!!selected;
  for(const n of state.nodes){const m=markers.get(n.id);m.g.visible=!n.done;if(n.done)continue;
   m.tint.opacity=state.active===n.id?1:.8;
   m.label.scale.setScalar(state.active===n.id?1.1:1);m.label.scale.x*=7;m.label.scale.y*=1.3;
   for(let i=0;i<m.caps.length;i++){const c=m.caps[i];c.rotation.y=t*.85+i*.3;if(c.userData.homeY!==undefined)c.position.y=c.userData.homeY+Math.sin(t*2+i)*.35;}
  }
  for(let i=0;i<bonus.length;i++){bonus[i].visible=!state.bonus[i].found;bonus[i].rotation.y=t;}
  const p=state.trail;for(let i=0;i<p.length;i++){buf[i*3]=p[i].x;buf[i*3+1]=p[i].y+.15;buf[i*3+2]=p[i].z;}trailGeo.attributes.position.needsUpdate=true;trailGeo.setDrawRange(0,p.length);for(let i=0;i<p.length;i++){stamp.position.set(p[i].x,p[i].y+.15,p[i].z);stamp.scale.setScalar(.75+.25*Math.sin(i*.35));stamp.updateMatrix();ribbon.setMatrixAt(i,stamp.matrix);}ribbon.count=p.length;ribbon.instanceMatrix.needsUpdate=true;
 }
 function dispose(){root.removeFromParent();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();root.traverse(q=>{if(q.isSprite){q.material.map?.dispose();q.material.dispose();}});}
 return {root,update,dispose};
}
export function makeSkyStudioHUD219(parent){
 const el=document.createElement('div');el.id='skyStudio219';el.style.cssText='margin-top:6px;border-top:1px solid #cba97266;padding-top:5px;font:700 9px system-ui;letter-spacing:.16px';
 const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:3px 5px';el.append(grid);
 const cells=Array.from({length:4},()=>{const cell=document.createElement('div');cell.style.cssText='white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:1px solid #e5c07155;padding:2px 4px;background:#142237';grid.append(cell);return cell;});
 const meter=document.createElement('div');meter.style.cssText='height:5px;margin:5px 0;background:#21364c;overflow:hidden';const bar=document.createElement('div');bar.style.cssText='height:100%;width:0%;background:#f4c460;transition:width 80ms linear';meter.append(bar);el.append(meter);
 const note=document.createElement('div');note.style.cssText='color:#ffd994;min-height:12px;font-size:9px';el.append(note);parent.append(el);
 return {update(v){for(let i=0;i<cells.length;i++){const n=v.nodes[i],c=cells[i];c.textContent=(n.done?'✓ ':n.id===v.active?'● ':'○ ')+n.short;c.style.color='#'+n.color.toString(16).padStart(6,'0');c.style.background=n.done?'#264b47':n.id===v.active?'#382b35':'#142237';}
 bar.style.width=Math.round(Math.max(0,Math.min(v.progress,1))*100)+'%';note.textContent=v.notice||('Souvenirs '+v.found+'/3 · Fly freely');},dispose(){el.remove();}};
}
