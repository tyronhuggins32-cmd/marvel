// Interactive lunar record, based on Annual 18 pp. 2–12. Original fictional
// reconstruction of the Kree/Skrull rivalry and the Watcher's intervention.
export const LUNAR_MEMORIES=Object.freeze([
 {id:'kree',x:-7,z:5,name:'Kree record',color:0x7dd6ff,story:'Colonel Bel-Dann represents the Kree. An old rivalry reaches the Moon.',glyph:'◆'},
 {id:'skrull',x:7,z:0,name:'Skrull record',color:0xd88cf2,story:'Raksor represents the Skrulls. The rivalry has lasted for generations.',glyph:'▲'},
 {id:'watcher',x:0,z:-8,name:'Neutral witness',color:0xf5d17a,story:'The Watcher receives the two rivals and witnesses a new agreement.',glyph:'●'}
]);
export function createLunarRecord(){return {seen:new Set(),phase:'explore',sequence:[],completed:false,wrong:0};}
export function recordMemory(s,id){if(s.phase!=='explore'||s.seen.has(id)||!LUNAR_MEMORIES.some(m=>m.id===id))return false;s.seen.add(id);if(s.seen.size===3)s.phase='accord';return true;}
export function selectAccord(s,id){if(s.phase!=='accord')return false;const next=['kree','skrull','watcher'][s.sequence.length];if(id!==next){s.wrong++;s.sequence.length=0;return false;}s.sequence.push(id);if(s.sequence.length===3){s.phase='resolved';s.completed=true;}return true;}
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
export function createLunarPrologue(T,{mobile=false,onComplete=()=>{}}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x151935);scene.fog=new T.Fog(0x252742,25,100);
 const camera=new T.PerspectiveCamera(64,1,.1,200),root=new T.Group();scene.add(root);camera.position.set(2.4,4.7,20.2);
 const ambient=new T.HemisphereLight(0xbedbff,0x615987,2.0);scene.add(ambient);const key=new T.DirectionalLight(0xf6e2bb,2.6);key.position.set(-8,24,12);scene.add(key);
 const mat=(c,rough=.72,metal=.04)=>new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
 const slate=mat(0x535e82),purple=mat(0x82759b),metal=mat(0x88b6d3,.43,.22),cream=mat(0xf5d08e,.48,.18),dark=mat(0x29314e),pale=mat(0xceddf1),solids=[];
 function mesh(geo,m,x,y,z,parent=root){const o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o;}
 function box(w,h,d,m,x,y,z,parent=root,solid=false){const q=mesh(new T.BoxGeometry(w,h,d),m,x,y,z,parent);if(solid)solids.push({x,z,w,d,h});return q;}
 box(38,.25,44,slate,0,-.14,0);box(30,.025,36,purple,0,0,0);
 // Tiled observatory floor, outer rocky lunar horizon, and distant Earth.
 for(let x=-15;x<=15;x+=3)box(.032,.01,36,dark,x,.026,0);
 for(let z=-18;z<=18;z+=3)box(30,.01,.032,dark,0,.026,z);
 const skyGeo=new T.BufferGeometry(),verts=[];let seed=7231,rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<(mobile?300:700);i++){const a=rand()*Math.PI*2,b=.05+rand()*1.46,r=82;verts.push(Math.cos(a)*r*Math.cos(b),r*Math.sin(b),Math.sin(a)*r*Math.cos(b));}skyGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));scene.add(new T.Points(skyGeo,new T.PointsMaterial({color:0xf9ebd8,size:.18})));
 const earth=mesh(new T.SphereGeometry(6,32,20),new T.MeshBasicMaterial({color:0x629bc5}),-28,25,-55);for(let i=0;i<10;i++){const q=mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0xa8be95}),-28+Math.cos(i*2.4)*4.7,25+Math.sin(i*1.3)*3,-52+Math.cos(i*1.7)*1.3);q.scale.set(1.3,.65,.37);}
 const rockGeo=new T.DodecahedronGeometry(1,0);
 for(let i=0;i<56;i++){const x=(i%2?1:-1)*(17+rand()*7),z=-21+rand()*42,o=mesh(rockGeo,slate,x,.5+rand()*1.5,z);o.scale.set(1.1+rand()*2,1+rand()*2.1,1+rand());o.rotation.set(rand()*2,rand()*3,rand());}
 for(const side of [-1,1]){box(.55,2.6,38,purple,side*15.3,1.3,0,root,true);for(let i=0;i<7;i++){const z=-16+i*5.4,x=side*12.7;box(1.5,.25,1.5,dark,x,.12,z,root,true);mesh(new T.CylinderGeometry(.42,.66,3.8,12),metal,x,2,z);mesh(new T.SphereGeometry(.3,12,8),new T.MeshBasicMaterial({color:0xe8d595}),x,4,z);}}
 // Uatu's circular sanctuary, inspired by the concentric rings and golden floor.
 const sanctuary=new T.Group();sanctuary.position.set(0,0,-15);root.add(sanctuary);
 for(let i=0;i<5;i++){const ring=mesh(new T.TorusGeometry(2.2+i*.50,.095,8,48),i%2?pale:metal,0,3.1,-1.6-i*.35,sanctuary);ring.rotation.y=0;}
 const dais=mesh(new T.CylinderGeometry(3.65,3.8,.09,40),cream,0,.045,0,sanctuary);dais.receiveShadow=true;
 for(let i=0;i<16;i++){const stripe=box(.22,.025,3.1,dark,0,.1,0,sanctuary);stripe.rotation.y=i*Math.PI/8;stripe.position.x=Math.sin(i*Math.PI/8)*1.7;stripe.position.z=Math.cos(i*Math.PI/8)*1.7;}
 // Holographic records are visual memories, not targets or enemies.
 const markers=LUNAR_MEMORIES.map((m,i)=>{
  const stand=new T.Group();stand.position.set(m.x,0,m.z);root.add(stand);mesh(new T.CylinderGeometry(.95,1.13,.16,28),dark,0,.08,0,stand);mesh(new T.CylinderGeometry(.38,.52,.8,16),metal,0,.54,0,stand);
  const ring=mesh(new T.TorusGeometry(.92,.04,8,48),new T.MeshBasicMaterial({color:m.color}),0,.13,0,stand);ring.rotation.x=-Math.PI/2;
  const core=mesh(i===0?new T.OctahedronGeometry(.37):i===1?new T.TetrahedronGeometry(.46):new T.SphereGeometry(.35,16,12),new T.MeshStandardMaterial({color:m.color,emissive:m.color,emissiveIntensity:.45,metalness:.24,roughness:.36}),0,1.35,0,stand);
  const halo=mesh(new T.TorusGeometry(.6,.022,8,36),new T.MeshBasicMaterial({color:m.color,transparent:true,opacity:.6}),0,1.35,0,stand);halo.rotation.x=Math.PI/2;return{...m,stand,core,halo,ring};
 });
 // Neutral witness avatar: a luminous, robed archive projection, independent of FF rigs.
 const witness=new T.Group();root.add(witness);witness.position.set(0,0,13);
 const robe=mesh(new T.LatheGeometry([new T.Vector2(.07,.2),new T.Vector2(.35,.25),new T.Vector2(.36,.55),new T.Vector2(.24,1.12),new T.Vector2(.16,1.34)],24),mat(0x3c85bb),0,0,0,witness);
 const head=mesh(new T.SphereGeometry(.255,24,16),mat(0xe6c4a1),0,1.57,0,witness);head.scale.set(.92,1.14,.91);
 const shoulder=mesh(new T.SphereGeometry(.25,20,12),pale,0,1.22,-.025,witness);shoulder.scale.set(1.45,.48,.87);
 const sash=box(.24,.69,.08,pale,0,1.02,-.25,witness);sash.rotation.z=.35;
 const arms=[];for(const side of [-1,1]){const g=new T.Group();g.position.set(side*.28,1.19,0);witness.add(g);mesh(new T.CapsuleGeometry(.063,.33,5,12),mat(0xe6c4a1),0,-.21,0,g);arms.push(g);}
 const shadow=mesh(new T.CircleGeometry(.44,32),new T.MeshBasicMaterial({color:0x181b32,transparent:true,opacity:.3,depthWrite:false}),0,.04,13);shadow.rotation.x=-Math.PI/2;
 const state=createLunarRecord(),vel=new T.Vector3();let time=0,angle=0,confirmLatch=false,navLatch=false,selected=0,finished=false,intro=0;
 const panel=document.createElement('section');panel.id='lunarPanel';panel.style.cssText='position:fixed;z-index:19;left:12px;top:12px;max-width:min(310px,43vw);padding:9px;background:#1c233ce9;border:2px solid #efd399;color:#fff;font:700 12px system-ui;pointer-events:auto;box-shadow:3px 3px #17152b';
 panel.innerHTML='<strong style="font:900 italic 17px Georgia;color:#ffe5b3">TEN LUNAR ORBITS AGO</strong><small style="display:block;color:#b8d9ff">ANNUAL 18 · PROLOGUE</small><p data-lunar="text" style="margin:5px 0"></p><div data-lunar="count"></div><div data-lunar="options" style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px"></div>';
 const readout=panel.querySelector('[data-lunar="text"]'),count=panel.querySelector('[data-lunar="count"]'),options=panel.querySelector('[data-lunar="options"]');document.body.append(panel);let focus=null,lastMessage='Walk through the Watcher’s lunar memory. Recover three records in any order.';
 const hud=document.getElementById('lift');if(hud)hud.textContent='READ';
 function complete(){if(finished)return;finished=true;panel.remove();if(hud)hud.textContent='LIFT';onComplete();}
 function drawAccord(){options.replaceChildren();for(const [i,m] of LUNAR_MEMORIES.entries()){const b=document.createElement('button');b.textContent=m.glyph+' '+m.id.toUpperCase();b.style.cssText='height:30px;width:auto;padding:4px 7px;border-radius:4px;font-size:10px;background:#394965;border:1px solid #d8c68c';b.onclick=()=>{if(selectAccord(state,m.id))lastMessage=state.completed?'The Watcher’s agreement is recorded. The story continues…':'The symbol fits. Continue the record.';else lastMessage='The witness comes after the two rival empires. Try the order again.';refresh();};options.append(b);} }
 function refresh(){count.textContent='Records '+state.seen.size+'/3'+(state.phase==='accord'?' · Accord '+state.sequence.length+'/3':'');readout.textContent=lastMessage;if(state.phase==='accord'&&options.children.length===0)drawAccord();if(state.phase==='resolved'&&!options.querySelector('[data-final]')){options.replaceChildren();const b=document.createElement('button');b.dataset.final='true';b.textContent='CONTINUE TO THE BAXTER BUILDING';b.style.cssText='width:auto;height:35px;border-radius:4px;font-size:10px;padding:4px 7px';b.onclick=complete;options.append(b);}for(let i=0;i<options.children.length;i++)options.children[i].style.borderColor=i===selected?'#ffe4a3':'#9d9fba';}
 refresh();
 function clear(x,z){return Math.abs(x)<14.7&&Math.abs(z)<19&&!solids.some(o=>Math.abs(x-o.x)<o.w/2+.32&&Math.abs(z-o.z)<o.d/2+.32);}
 function update(dt,{rawDt=dt,keys={},pad=null,joy={x:0,y:0},interact=false,aspect=1}={}){
  if(finished)return;dt=clamp(dt,0,.06);time+=dt;intro+=Math.min(.12,rawDt);camera.aspect=aspect;camera.updateProjectionMatrix();
  const px=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+(joy.x||0)+(Math.abs(pad?.axes[0]||0)>.18?pad.axes[0]:0),pz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+(joy.y||0)+(Math.abs(pad?.axes[1]||0)>.18?pad.axes[1]:0);
  if(state.phase==='explore'){let d=new T.Vector3(px,0,pz);if(d.length()>1)d.normalize();d.multiplyScalar(3.7);vel.lerp(d,1-Math.exp(-dt*(d.length()>.1?5:8)));let n=Math.max(1,Math.ceil(vel.length()*dt/.07));for(let i=0;i<n;i++){const dx=vel.x*dt/n,dz=vel.z*dt/n;if(clear(witness.position.x+dx,witness.position.z))witness.position.x+=dx;else vel.x=0;if(clear(witness.position.x,witness.position.z+dz))witness.position.z+=dz;else vel.z=0;}}
  else vel.multiplyScalar(Math.exp(-dt*9));
  if(vel.length()>.15){let desired=Math.atan2(vel.x,vel.z);angle+=Math.atan2(Math.sin(desired-angle),Math.cos(desired-angle))*(1-Math.exp(-dt*6));witness.rotation.y=angle;}
  robe.position.y=.018*Math.sin(time*7)*Math.min(1,vel.length()/3);head.position.y=1.57+.016*Math.sin(time*7)*Math.min(1,vel.length()/3);arms.forEach((a,i)=>a.rotation.x=Math.sin(time*7+i*Math.PI)*.24*Math.min(1,vel.length()/3));shadow.position.x=witness.position.x;shadow.position.z=witness.position.z;
  for(const m of markers){m.core.rotation.y+=dt*.8;m.core.position.y=1.35+Math.sin(time*2+m.x)*.12;m.halo.rotation.z+=dt*.35;m.core.material.emissiveIntensity=state.seen.has(m.id)?.15:.6;}
  const pressed=interact||!!keys.KeyG||!!keys.Enter||!!pad?.buttons[1]?.pressed||!!pad?.buttons[0]?.pressed;const edge=interact||pressed&&!confirmLatch;
  if(state.phase==='explore'){focus=markers.find(m=>!state.seen.has(m.id)&&Math.hypot(m.x-witness.position.x,m.z-witness.position.z)<2.0);if(focus){lastMessage='Read '+focus.name+' · G / Circle';if(edge){recordMemory(state,focus.id);lastMessage=focus.story;if(state.phase==='accord')lastMessage+=' Match the two rivals, then the neutral witness.';refresh();}}}
  else if(state.phase==='accord'){const nav=(pad?.buttons[15]?.pressed||keys.ArrowRight)?1:(pad?.buttons[14]?.pressed||keys.ArrowLeft)?-1:0;if(nav&&!navLatch){selected=(selected+nav+3)%3;refresh();}navLatch=!!nav;if(edge)options.children[selected]?.click();}
  else if(edge)complete();
  confirmLatch=pressed;refresh();
  const target=new T.Vector3(witness.position.x+2.4,4.7,witness.position.z+7.2);camera.position.lerp(target,1-Math.exp(-dt*5));camera.lookAt(witness.position.x,.9,witness.position.z-1.2);
 }
 return{scene,camera,state,update,position:()=>witness.position.toArray(),placeForQA(x,z){if(clear(x,z)){witness.position.set(x,0,z);vel.set(0,0,0);}return witness.position.toArray();},dispose(){panel.remove();scene.traverse(o=>{o.geometry?.dispose();if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose?.();});},get finished(){return finished;}};
}
