// Reed Richards' non-combat Field Lab. Fictional comic science only.
// Annual 17's signal investigation (pp 21–22), unusual vegetation observation
// (pp 35–36), and eventual restoration (pp 37–38) inspire these original puzzles.
export const RESEARCH_CHANNELS = Object.freeze([
 Object.freeze({symbol:'◆', name:'Indigo', color:0x64aaff}),
 Object.freeze({symbol:'●', name:'Amber', color:0xffcc68}),
 Object.freeze({symbol:'▲', name:'Jade', color:0x7ee6ba}),
 Object.freeze({symbol:'■', name:'Violet', color:0xdcb4ff}),
]);
const EXPERIMENTS = Object.freeze([
 Object.freeze({title:'BAXTER SIGNAL TRACE', clue:'Decode the repeating signal.', sample:[0,2], height:1.18, padX:-2.7, terminalX:2.2, z:-2.7, lock:.62}),
 Object.freeze({title:'VEGETATION RESONANCE', clue:'Compare the unusual plant’s echo.', sample:[3,1,3], height:1.33, padX:-2.45, terminalX:2.55, z:0, lock:.68}),
 Object.freeze({title:'RESTORATION SYNTHESIS', clue:'Verify the fictional restoration signal.', sample:[2,0,1], height:1.49, padX:-2.7, terminalX:2.6, z:2.7, lock:.76}),
]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const distanceXZ=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function rotate(x,z,a){return {x:x*Math.cos(a)-z*Math.sin(a),z:x*Math.sin(a)+z*Math.cos(a)};}
export function reedLabLayout(site){
 return EXPERIMENTS.map((q,i)=>{
  const a=site.angle||0, p=rotate(q.padX,q.z,a), t=rotate(q.terminalX,q.z,a);
  return {...q,index:i,pad:{x:p.x+site.x,z:p.z+site.z,y:.045},terminal:{x:t.x+site.x,z:t.z+site.z,y:q.height},signature:q.sample.slice(),done:false};
 });
}
function locationClear(x,z,r,solids,bounds){
 return x-r>=bounds.minX&&x+r<=bounds.maxX&&z-r>=bounds.minZ&&z+r<=bounds.maxZ&&!solids.some(o=>o.h>.14&&Math.abs(x-o.x)<(o.w||0)/2+r&&Math.abs(z-o.z)<(o.d||0)/2+r);
}
export function findReedLabSite(solids,candidates,bounds={minX:-67,maxX:67,minZ:-67,maxZ:67}){
 for(const [x,z] of candidates) for(const angle of [0,Math.PI,Math.PI/2,-Math.PI/2]){
  const site={x,z,angle},nodes=reedLabLayout(site);
  const clear=nodes.every(n=>{
   if(!locationClear(n.pad.x,n.pad.z,1.28,solids,bounds)||!locationClear(n.terminal.x,n.terminal.z,.7,solids,bounds))return false;
   // Keep the actual reach and the path between stations out of solid scenery.
   for(let t=.1;t<.91;t+=.1)if(!locationClear(n.pad.x+(n.terminal.x-n.pad.x)*t,n.pad.z+(n.terminal.z-n.pad.z)*t,.36,solids,bounds))return false;
   return true;
  });
  if(clear && nodes.slice(1).every((n,i)=>[.2,.4,.6,.8].every(t=>locationClear(n.pad.x+(nodes[i].pad.x-n.pad.x)*t,n.pad.z+(nodes[i].pad.z-n.pad.z)*t,.68,solids,bounds))))return site;
 }
 return null;
}
export function createReedResearch(site){
 return {kind:'reed',site,nodes:reedLabLayout(site),index:0,step:0,stage:'scan',channel:0,scan:0,lock:0,errors:0,elapsed:0,started:false,complete:false,extension:0,extensionV:0,reachable:false,reaching:false,flash:'',flashAge:0,locked:false};
}
export function researchTune(s,delta){
 if(!s||s.complete||s.stage!=='tune')return;
 const d=Math.sign(delta||0);if(!d)return;
 s.channel=(s.channel+d+RESEARCH_CHANNELS.length)%RESEARCH_CHANNELS.length;s.lock=0;
}
export function researchLineClear(p,q,solids){
 const sx=p.x,sz=p.z,sy=(p.y||0)+1.46;
 for(let i=1;i<=16;i++){const t=i/16,x=sx+(q.x-sx)*t,z=sz+(q.z-sz)*t,y=sy+(q.y-sy)*t+.25*Math.sin(t*Math.PI);
  if(solids.some(o=>o.h>y-.085&&Math.abs(x-o.x)<(o.w||0)/2+.12&&Math.abs(z-o.z)<(o.d||0)/2+.12))return false;
 }
 return true;
}
function display(s,label){s.flash=label;s.flashAge=1.6;}
export function stepReedResearch(s,position,dt,{selected=true,grounded=true,speed=0,hold=false,clear=true,clockDt=dt}={}){
 dt=clamp(dt||0,0,.075);const real=clamp(clockDt||0,0,.18);if(!s)return;
 if(s.started&&!s.complete&&selected)s.elapsed+=real;
 s.flashAge=Math.max(0,s.flashAge-real);
 const q=s.nodes[s.index];
 s.reachable=!!q&&selected&&grounded&&position.y<.4&&distanceXZ(position,q.pad)<1.36&&distanceXZ(position,q.terminal)<6.9&&clear;
 s.reaching=s.reachable&&hold&&!s.complete;
 // A damped, bounded extension spring follows player input continuously.
 const target=s.reaching?1:0,span=Math.min(.14,Math.max(dt,real)),n=Math.max(1,Math.ceil(span/.025)),h=span/n;for(let i=0;i<n;i++){s.extensionV+=(target-s.extension)*88*h;s.extensionV*=Math.exp(-15*h);s.extension=clamp(s.extension+s.extensionV*h,0,1);}if(s.extension<.002&&!target){s.extension=0;s.extensionV=0;} 
 if(!selected||s.complete||!q){s.locked=false;return;}
 if(!hold||!s.reaching){s.locked=false;s.lock=Math.max(0,s.lock-real*.85);return;}
 if(s.extension<.85||speed>1.8)return; // Must stay near the observation pad while the remote probe settles.
 s.started=true;
 if(s.stage==='scan'){
  s.scan=clamp(s.scan+real/.65,0,1);
  if(s.scan>=1){s.stage='tune';s.locked=true;display(s,'SIGNATURE RECORDED · RELEASE AND TUNE');}
  return;
 }
 // No automatic sample selection or one-button checkpoint progression. A
 // player must purposely release and match each recorded symbol.
 if(s.locked)return;
 if(s.channel!==q.signature[s.step]){
  s.errors++;s.lock=0;s.locked=true;display(s,'NOT IN RESONANCE · TRY THE NEXT SYMBOL');return;
 }
 s.lock=clamp(s.lock+real/q.lock,0,1);
 if(s.lock<1)return;
 s.step++;s.lock=0;s.locked=true;display(s,'RESONANCE VERIFIED');
 if(s.step>=q.signature.length){
  q.done=true;s.index++;s.step=0;s.scan=0;s.channel=0;s.stage='scan';
  if(s.index>=s.nodes.length){s.complete=true;display(s,'FIELD RESEARCH COMPLETE');}
  else display(s,'STATION COMPLETE · MOVE TO THE NEXT PAD');
 }
}
export function researchState(s){
 if(!s)return null;return {kind:'reed',index:s.index,step:s.step,stage:s.stage,channel:s.channel,scan:s.scan,lock:s.lock,errors:s.errors,elapsed:s.elapsed,started:s.started,complete:s.complete,extension:s.extension,reachable:s.reachable,reaching:s.reaching,flash:s.flashAge>0?s.flash:'',nodes:s.nodes.map(n=>({index:n.index,title:n.title,pad:{...n.pad},terminal:{...n.terminal},signature:s.stage==='tune'||n.done?n.signature.slice():[],done:n.done}))};
}
export function researchProgress(s){
 if(s.complete)return 'RESEARCH COMPLETE · '+s.elapsed.toFixed(1)+' s';
 return 'MR. FANTASTIC · FIELD LAB '+s.index+'/'+s.nodes.length;
}
export function researchHint(s,p,selected){
 if(s.complete)return 'Recorded '+s.nodes.length+' fictional signals · '+s.errors+' mismatches · Replay from pause';
 if(!selected)return 'Switch to Mr. Fantastic to continue.';
 const q=s.nodes[s.index],distance=Math.round(distanceXZ(p,q.pad));
 if(!s.reachable)return q.title+' · Move to the glowing observation circle ('+distance+' m)';
 if(s.flashAge>0)return s.flash;
 if(s.stage==='scan')return q.clue+' Hold PROBE (G / Circle) · '+Math.floor(s.scan*100)+'% scan';
 return 'Match recorded glyph, release between confirmations · '+Math.floor(s.lock*100)+'% lock';
}

function createTag(T,text,{fg='#17243a',bg='#ffe9b2',scale=[2.7,.75]}={}){
 const c=document.createElement('canvas');c.width=400;c.height=100;const ctx=c.getContext('2d');
 ctx.fillStyle=bg;ctx.fillRect(5,5,390,90);ctx.strokeStyle='#1a2332';ctx.lineWidth=5;ctx.strokeRect(5,5,390,90);
 ctx.font='bold 35px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.fillText(text,200,51,370);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false,transparent:true}));sprite.scale.set(...scale,1);return sprite;
}
function circle(T,root,x,z,r,t,color,opacity=1){
 const m=new T.Mesh(new T.RingGeometry(r-t,r,48),new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:false,side:T.DoubleSide}));m.position.set(x,.062,z);m.rotation.x=-Math.PI/2;root.add(m);return m;
}
function dispose(root){root.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material]){m.map?.dispose();m.dispose?.();}}});root.removeFromParent();}
// A continuous, curved, variable-radius sleeve, with a pale glove at the end.
// The shoulder endpoint follows the actual Reed rig; no targets outside the
// scientific equipment can be selected or touched.
function createProbeArm(T,root){
 const rings=27,sides=12,positions=new Float32Array(rings*sides*3),colors=new Float32Array(positions.length),indices=[];
 const navy=new T.Color(0x234a88),cream=new T.Color(0xece8d7);
 for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){const c=i>=rings-5?cream:navy,k=(i*sides+j)*3;c.toArray(colors,k);if(i<rings-1){const a=i*sides+j,b=i*sides+(j+1)%sides;indices.push(a,a+sides,b,b,a+sides,b+sides)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(colors,3));g.setIndex(indices);g.computeBoundingSphere();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.75}));mesh.frustumCulled=false;root.add(mesh);mesh.visible=false;
 const wrist=new T.Group();const hand=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshStandardMaterial({color:0xece8d7,roughness:.68}));hand.scale.set(.085,.13,.043);wrist.add(hand);
 const thumb=new T.Mesh(new T.CapsuleGeometry(.028,.07,4,10),hand.material.clone());thumb.position.set(.08,.015,.018);thumb.rotation.z=-.7;wrist.add(thumb);root.add(wrist);wrist.visible=false;
 const up=new T.Vector3(0,1,0),p0=new T.Vector3(),p1=new T.Vector3(),p2=new T.Vector3(),p3=new T.Vector3(),point=new T.Vector3(),tangent=new T.Vector3(),right=new T.Vector3(),binormal=new T.Vector3(),ref=new T.Vector3(0,1,0);
 function update(start,end,fraction){
  mesh.visible=wrist.visible=fraction>.012;if(!mesh.visible)return;
  p0.copy(start);p3.copy(end);const length=p0.distanceTo(p3);const bump=.24+Math.min(.52,length*.11);
  p1.copy(p0).lerp(p3,.30).addScaledVector(up,bump);
  p2.copy(p0).lerp(p3,.72).addScaledVector(up,bump*.65);
  const curve=new T.CubicBezierCurve3(p0,p1,p2,p3);for(let i=0;i<rings;i++){const t=i/(rings-1);curve.getPoint(t,point);curve.getTangent(t,tangent).normalize();right.crossVectors(tangent,ref);if(right.lengthSq()<.001)right.crossVectors(tangent,new T.Vector3(0,0,1));right.normalize();binormal.crossVectors(tangent,right).normalize();
   const r=.081-(.035*Math.sin(t*Math.PI*.85))+.015*Math.exp(-Math.pow(t/.12,2));
   for(let j=0;j<sides;j++){const a=j/sides*Math.PI*2,k=(i*sides+j)*3;positions[k]=point.x+r*(right.x*Math.cos(a)+binormal.x*Math.sin(a));positions[k+1]=point.y+r*(right.y*Math.cos(a)+binormal.y*Math.sin(a));positions[k+2]=point.z+r*(right.z*Math.cos(a)+binormal.z*Math.sin(a));}}
  g.attributes.position.needsUpdate=true;g.computeVertexNormals();wrist.position.copy(end);wrist.quaternion.setFromUnitVectors(up,curve.getTangent(1).normalize());
 }
 return {update,mesh,wrist};
}
export function createReedLabArt(T,scene,state,actor){
 const root=new T.Group();root.name='Mr Fantastic field research equipment';scene.add(root);
 const visuals=state.nodes.map((q,i)=>{
  const g=new T.Group();g.position.set(q.terminal.x,0,q.terminal.z);root.add(g);
  const dark=new T.MeshStandardMaterial({color:0x263f60,roughness:.55,metalness:.27}),steel=new T.MeshStandardMaterial({color:0x8bb5d2,roughness:.4,metalness:.32}),gold=new T.MeshStandardMaterial({color:0xeac988,metalness:.30,roughness:.48});
  const mesh=(geo,ma,x,y,z)=>{const m=new T.Mesh(geo,ma);m.position.set(x,y,z);g.add(m);m.castShadow=true;m.receiveShadow=true;return m;};
  mesh(new T.CylinderGeometry(.49,.65,.16,32),dark,0,.08,0);
  mesh(new T.CylinderGeometry(.20,.34,q.height-.39,24),steel,0,(q.height-.39)/2+.15,0);
  mesh(new T.CylinderGeometry(.35,.19,.13,24),gold,0,q.height-.28,0);
  const gemMaterial=new T.MeshStandardMaterial({color:RESEARCH_CHANNELS[q.signature[0]].color,emissive:RESEARCH_CHANNELS[q.signature[0]].color,emissiveIntensity:.55,roughness:.22,metalness:.22});
  const crystal=mesh(new T.OctahedronGeometry(.28,0),gemMaterial,0,q.height,0);
  const hoop=mesh(new T.TorusGeometry(.40,.034,8,48),new T.MeshStandardMaterial({color:0xefd59d,emissive:0xffca61,emissiveIntensity:.25}),0,q.height,0);hoop.rotation.x=Math.PI/2;
  for(let k=0;k<3;k++){const h=mesh(new T.SphereGeometry(.07,10,8),gold,.32*Math.sin(k*2.094),q.height-.31,.32*Math.cos(k*2.094));}
  const title=createTag(T,['01 · SIGNAL TRACE','02 · VEGETATION','03 · RESTORATION'][i]);title.position.set(0,q.height+.75,0);g.add(title);
  const pad=circle(T,root,q.pad.x,q.pad.z,1.29,.10,0xe8c677,.86),inset=circle(T,root,q.pad.x,q.pad.z,1.08,.027,0xfbe4aa,.62);
  const marker=createTag(T,'OBSERVE HERE',{fg:'#fef0c4',bg:'#193654',scale:[1.9,.55]});marker.position.set(q.pad.x,.38,q.pad.z);root.add(marker);
  let link=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([q.pad.x,.10,q.pad.z,q.terminal.x,.10,q.terminal.z],3)),new T.LineBasicMaterial({color:0xdac082,transparent:true,opacity:.45}));root.add(link);
  return {g,pad,inset,marker,link,crystal,gemMaterial,hoop,title};
 });
 const probe=createProbeArm(T,root);const anchor=actor.walkRig?.arms?.[1];let savedVisibility=null,lastTime=0,previousIndex=0,lastEnd=null;
 function release(){if(anchor&&savedVisibility!==null){anchor.visible=savedVisibility;savedVisibility=null;}actor.clearProbeTarget?.();}
 function update(dt,selected){
  lastTime+=dt;const s=state;
  for(const [i,v] of visuals.entries()){
   const active=i===s.index&&!s.complete,done=s.nodes[i].done,channel=active&&s.stage==='tune'?s.channel:s.nodes[i].signature[0];
   const c=new T.Color(done?0x70e6af:RESEARCH_CHANNELS[channel].color);
   v.gemMaterial.color.copy(c);v.gemMaterial.emissive.copy(c);v.gemMaterial.emissiveIntensity=done?.34:active?.55+.24*Math.sin(lastTime*4):.08;
   v.crystal.rotation.set(.2+Math.sin(lastTime)*.14,lastTime*.72+i,.1);v.hoop.rotation.x=Math.PI/2+Math.sin(lastTime*1.2)*.15;
   v.pad.material.color.setHex(done?0x70e6af:active?0xffd06f:0x8094a2);v.pad.material.opacity=active?.83:.37;
   v.inset.visible=active;v.marker.visible=active;v.title.visible=active||done;v.link.visible=active;
  }
  const q=s.nodes[s.index]||s.nodes[Math.max(0,s.nodes.length-1)];
  if(!selected||!anchor||s.extension<=.012){release();probe.mesh.visible=probe.wrist.visible=false;return;}
  actor.g.updateWorldMatrix(true,true);
  const shoulder=anchor.getWorldPosition(new T.Vector3()),elbow=anchor.userData.elbow?.getWorldPosition(new T.Vector3())||shoulder.clone().add(new T.Vector3(0,-.32,0));
  const rest=elbow.clone().add(new T.Vector3(0,-.23,0).applyQuaternion(anchor.userData.elbow?.getWorldQuaternion(new T.Quaternion())||anchor.getWorldQuaternion(new T.Quaternion())));
  let target=new T.Vector3(q.terminal.x,q.terminal.y,q.terminal.z);
  if(previousIndex!==s.index&&lastEnd&&s.extension>.15&&!s.reaching)target.copy(lastEnd);else{previousIndex=s.index;lastEnd=target.clone();}
  const end=rest.clone().lerp(target,s.extension);
  if(actor.setProbeTarget){actor.setProbeTarget(target,s.extension);probe.mesh.visible=probe.wrist.visible=false;return;}
  if(savedVisibility===null)savedVisibility=anchor.visible;
  anchor.visible=false;
  probe.update(shoulder,end,s.extension);
 }
 return {root,update,dispose(){release();dispose(root);}};
}
export function createReedLabControls(root,onTune){
 const el=document.createElement('div');el.id='reedLabControls';el.style.cssText='margin-top:5px;pointer-events:auto;display:flex;flex-direction:column;gap:4px';
 const signature=document.createElement('div');signature.style.cssText='color:#fff0bf;font:800 12px Georgia,serif;white-space:normal';
 const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:5px;justify-content:space-between';
 const left=document.createElement('button'),right=document.createElement('button'),channel=document.createElement('div');
 for(const [b,txt,d] of [[left,'◀',-1],[right,'▶',1]]){b.textContent=txt;b.type='button';b.style.cssText='width:34px;height:25px;border-radius:3px;padding:0;background:#28415e;color:white;border:1px solid #e0bb78;touch-action:none';b.addEventListener('click',e=>{e.stopPropagation();onTune(d);});row.append(b);}
 row.insertBefore(channel,right);channel.style.cssText='font:700 12px system-ui;color:white';const meter=document.createElement('div');meter.style.cssText='height:4px;background:#101b2a;border:1px solid #7390a7';const fill=document.createElement('i');fill.style.cssText='height:100%;display:block;width:0%;background:#edc47b';meter.append(fill);el.append(signature,row,meter);root.append(el);
 return {update(s,selected){el.style.display=s.complete?'none':'flex';const q=s.nodes[s.index];
 if(!q)return;signature.textContent=s.stage==='scan'?'SCAN · hold PROBE to reveal signal':'RECORDED: '+q.signature.map((x,k)=>(k<s.step?'✓':RESEARCH_CHANNELS[x].symbol)).join('  ');
 channel.textContent=RESEARCH_CHANNELS[s.channel].symbol+' '+RESEARCH_CHANNELS[s.channel].name;
 left.disabled=right.disabled=!selected||s.stage!=='tune';row.style.display=s.stage==='tune'?'flex':'none';fill.style.width=100*(s.stage==='scan'?s.scan:s.lock)+'%';},
 dispose(){el.remove();}};
}
