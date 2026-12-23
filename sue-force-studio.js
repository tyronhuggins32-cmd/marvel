// Optional noncombat force-sculpting exercises. The fictional constructs are
// light sculptures, not world collision surfaces or combat abilities.
export const STUDIO_SHAPES=['DOME','SCREEN','PLATFORM'];
const stations=[
 {title:'LANTERN GARDEN',shape:0,x:1,z:-1,size:1.8,lights:[[-1.1,0],[.6,-.7],[.4,.8]]},
 {title:'PALACE MOSAIC',shape:1,x:-1.5,z:.5,size:2.4,lights:[[-1.85,0],[0,.1],[1.85,-.1]]},
 {title:'FLOATING ORRERY',shape:2,x:.5,z:1.5,size:2.1,lights:[[-1.5,-.8],[1.4,.7],[.1,1.1]]},
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function findSueSite(solids,candidates,b={minX:-65,maxX:65,minZ:-65,maxZ:65}){
 for(const [x,z] of candidates){
  if(x-4.9<b.minX||x+4.9>b.maxX||z-5.9<b.minZ||z+4.9>b.maxZ)continue;
  if(!solids.some(o=>o.h>.12&&Math.abs(x-o.x)<(o.w||0)/2+4.9&&Math.abs(z-.5-o.z)<(o.d||0)/2+5.4))return {x,z};
 }return null;
}
export function createSueStudio(site){
 return {kind:'sue',site,pad:{x:site.x,z:site.z-4.15},index:0,shape:0,x:0,z:0,size:1.2,lock:0,reachable:false,complete:false,elapsed:0,started:false,held:false,visual:{x:0,z:0,size:1.2},stations:stations.map(q=>({...q,lights:q.lights.map(l=>[q.x+l[0],q.z+l[1]]),done:false}))};
}
export function tuneSue(s,action){
 if(!s||s.complete)return;
 switch(action){case 'shape':s.shape=(s.shape+1)%3;break;case 'left':s.x=clamp(s.x-.5,-2.5,2.5);break;case 'right':s.x=clamp(s.x+.5,-2.5,2.5);break;case 'up':s.z=clamp(s.z-.5,-2.5,2.5);break;case 'down':s.z=clamp(s.z+.5,-2.5,2.5);break;case 'small':s.size=clamp(Math.round((s.size-.3)*10)/10,.9,3);break;case 'large':s.size=clamp(Math.round((s.size+.3)*10)/10,.9,3);break;default:return;}
 s.lock=0;
}
export function sueFit(s){
 const q=s?.stations[s.index];if(!q)return {shape:false,lights:0,total:0,fit:false};
 const count=q.lights.filter(([x,z])=>{const a=Math.abs(x-s.x),b=Math.abs(z-s.z);return s.shape===0?Math.hypot(a,b)<s.size-.08:s.shape===1?a<s.size&&b<.29:a<s.size&&b<s.size*.66}).length;
 const fit=s.shape===q.shape&&count===q.lights.length&&Math.abs(s.x-q.x)<.6&&Math.abs(s.z-q.z)<.6&&Math.abs(s.size-q.size)<.31;
 return {shape:s.shape===q.shape,lights:count,total:q.lights.length,fit};
}
export function stepSueStudio(s,p,dt,{selected=true,grounded=true,speed=0,hold=false}={}){
 if(!s)return;
 dt=clamp(dt||0,0,.1);let k=1-Math.exp(-dt*8);
 for(const key of ['x','z','size'])s.visual[key]+=(s[key]-s.visual[key])*k;
 s.reachable=selected&&grounded&&(p.y||0)<.5&&near(p,s.pad)<1.5;
 if(s.complete)return;
 if(s.started&&selected)s.elapsed+=dt;
 const fit=sueFit(s);s.held=!!hold;
 if(!s.reachable||!hold||!fit.fit||speed>1.6){s.lock=Math.max(0,s.lock-dt*.8);return;}
 s.started=true;s.lock+=dt;
 if(s.lock<1.0)return;
 s.stations[s.index].done=true;s.index++;s.lock=0;s.shape=0;s.x=0;s.z=0;s.size=1.2;
 if(s.index===s.stations.length)s.complete=true;
}
export function studioTitle(s){return s.complete?'FORCE STUDIO COMPLETE':'INVISIBLE WOMAN · FORCE STUDIO '+s.index+'/3';}
export function studioHint(s,p){
 if(s.complete)return 'All three luminous sculptures restored · Replay from pause';
 if(!s.reachable)return 'Move to the blue observation circle · '+Math.round(near(p,s.pad))+' m';
 const q=s.stations[s.index],f=sueFit(s);
 return q.title+' · Match the ghost silhouette: '+STUDIO_SHAPES[q.shape]+' · '+f.lights+'/'+f.total+' lights'+(f.fit?' · Hold STABILIZE (G / Circle) '+Math.floor(s.lock*100)+'%':' · Adjust position and size');
}
export function createSueArt(T,scene,s){
 const group=new T.Group();group.position.set(s.site.x,0,s.site.z);scene.add(group);
 const ring=(r,color,opacity=1)=>{const a=new T.Mesh(new T.RingGeometry(r-.055,r,64),new T.MeshBasicMaterial({color,opacity,transparent:true,side:T.DoubleSide,depthWrite:false}));a.rotation.x=-Math.PI/2;return a};
 const pad=ring(1.25,0x80dcff);pad.position.set(0,.07,-4.15);group.add(pad);
 const locator=new T.Mesh(new T.CylinderGeometry(.025,.21,3.2,16,1,true),new T.MeshBasicMaterial({color:0x80dcff,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false}));locator.position.set(0,1.6,-4.15);group.add(locator);
 const flag=new T.Mesh(new T.OctahedronGeometry(.22),new T.MeshBasicMaterial({color:0x80dcff}));flag.position.set(0,3.35,-4.15);group.add(flag);
 const stage=new T.Group();group.add(stage);
 const grid=new T.GridHelper(7,14,0x6079b7,0x415064);grid.position.y=.055;stage.add(grid);
 const shapes=[new T.SphereGeometry(1,32,24,0,Math.PI*2,0,Math.PI/2),new T.BoxGeometry(2,1.3,.09),new T.BoxGeometry(2,.09,1.32)];
 function shapeSet(color,opacity,wireframe){return shapes.map((geo,i)=>{const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,wireframe,side:T.DoubleSide,depthWrite:false}));mesh.visible=false;stage.add(mesh);return mesh;});}
 const real=shapeSet(0x6ad9ff,.25,false),outline=shapeSet(0x9deaff,.36,true),ghost=shapeSet(0xffdc91,.23,true);
 const lights=Array.from({length:3},()=>{const mesh=new T.Mesh(new T.OctahedronGeometry(.18),new T.MeshBasicMaterial({color:0xffd986}));stage.add(mesh);return mesh;});
 function pose(mesh,i,x,z,r){mesh.position.set(x,i===0?.06:i===1?.8:.72,z);mesh.scale.set(r,i===0?r:1,r);}
 let age=0;function update(dt){age+=dt;stage.visible=!s.complete;locator.visible=flag.visible=!s.complete&&!s.reachable;flag.rotation.y=age;flag.position.y=3.35+.15*Math.sin(age*2);pad.material.color.setHex(s.reachable?0x96ffcc:0x80dcff);if(s.complete)return;
 const q=s.stations[s.index],f=sueFit(s);for(let i=0;i<3;i++){real[i].visible=outline[i].visible=i===s.shape;ghost[i].visible=i===q.shape;pose(real[i],i,s.visual.x,s.visual.z,s.visual.size);pose(outline[i],i,s.visual.x,s.visual.z,s.visual.size);pose(ghost[i],i,q.x,q.z,q.size);real[i].material.color.setHex(f.fit?0x80ffd2:0x6ad9ff);}
 for(let i=0;i<lights.length;i++){const [x,z]=q.lights[i];lights[i].position.set(x,q.shape===2?.92:.55+.08*Math.sin(age*3+i),z);lights[i].rotation.y=age+i;lights[i].material.color.setHex(f.fit?0xa6ffcc:0xffd986);}
 }
 return {update,dispose(){group.removeFromParent();group.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose();});}};
}
export function createSueControls(container,action,hold,cancel){
 const el=document.createElement('div');el.id='sueStudioControls';el.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;pointer-events:auto;max-width:320px';
 const info=document.createElement('span');info.style.cssText='width:100%;font-weight:700';el.append(info);
 for(const [label,key] of [['SHAPE','shape'],['←','left'],['↑','up'],['↓','down'],['→','right'],['−','small'],['+','large'],['STABILIZE','hold'],['CLOSE','cancel']]){
 const btn=document.createElement('button');btn.textContent=label;btn.dataset.sueAction=key;btn.style.cssText='min-height:30px;flex:1 0 auto;background:#314c69;color:white;border:1px solid #a1d9ff;border-radius:4px;font-size:11px;touch-action:none';
 if(key==='hold'){btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);hold(true);};for(const evt of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(evt,()=>hold(false));}
 else btn.onclick=()=>key==='cancel'?cancel():action(key);el.append(btn);
 }container.append(el);
 return {update(s){info.textContent=STUDIO_SHAPES[s.shape]+' · '+s.size.toFixed(1)+' · Move I/J/K/L or D-pad · size [ ] or L1/R1';},dispose(){hold(false);el.remove();}};
}
