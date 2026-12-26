import {createSceneryVFX260} from './scenery-vfx260.js?v=260';
// Annual #18 pp. 2–12: playable lunar memory. Original reconstruction of
// Bel-Dann, Raksor and the Watcher; no changes to later campaign mechanics.
import {createLunarCharacter259} from './lunar-character259.js?v=267';
import {createLunarEnvironment259} from './lunar-environment259.js?v=259';
import {lunarActivity259,moveLunarChoice259,confirmLunarActivity259,visualLunarActivity259,createLunarActivityPanel259} from './lunar-activities259.js?v=259';
export const LUNAR_MEMORIES=Object.freeze([
 {id:'kree',x:-7,z:5,name:'Kree record',color:0x7dd6ff,story:'Bel-Dann’s record: what initially looked like a familiar Earth hero was part of a much older Kree–Skrull rivalry. His identity is restored.',glyph:'◆'},
 {id:'skrull',x:7,z:0,name:'Skrull record',color:0xd88cf2,story:'Raksor’s record: the Skrull identity stands revealed. The quarrel has outlasted generations, even here on the Moon.',glyph:'▲'},
 {id:'watcher',x:0,z:-8,name:'Neutral witness',color:0xf5d17a,story:'Uatu’s record: the Watcher received both rivals in his sanctuary. The meeting established a new agreement witnessed by neither empire alone.',glyph:'●'}
]);
export function createLunarRecord(){return {seen:new Set(),phase:'explore',sequence:[],completed:false,wrong:0};}
export function recordMemory(s,id){if(s.phase!=='explore'||s.seen.has(id)||!LUNAR_MEMORIES.some(m=>m.id===id))return false;s.seen.add(id);if(s.seen.size===3)s.phase='accord';return true;}
export function selectAccord(s,id){if(s.phase!=='accord')return false;const next=['kree','skrull','watcher'][s.sequence.length];if(id!==next){s.wrong++;s.sequence.length=0;return false;}s.sequence.push(id);if(s.sequence.length===3){s.phase='resolved';s.completed=true;}return true;}
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
export function createLunarPrologue(T,{mobile=false,onComplete=()=>{}}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x080f24);scene.fog=new T.Fog(0x17223c,37,125);
 const camera=new T.PerspectiveCamera(56,1,.1,220);camera.position.set(2.4,4.7,21.2);
 const ambient=new T.HemisphereLight(0xbfdcff,0x515c91,1.9);scene.add(ambient);const key=new T.DirectionalLight(0xffe6bd,2.8);key.position.set(-10,24,12);scene.add(key);const blue=new T.DirectionalLight(0x75a8d4,.85);blue.position.set(8,8,-14);scene.add(blue);
 const stage=createLunarEnvironment259(T,scene,{mobile}),root=stage.root;const ownedEnvironment=[];scene.traverse(o=>{if(o.isMesh||o.isPoints)ownedEnvironment.push(o)});const lunarFX260=createSceneryVFX260(T,scene,{mobile}),lunarLamps260=stage.stations.map(s=>({x:s.x,y:2.79,z:s.z-.7}));
 // The protagonist is Uatu, the neutral archive witness, not a geometric pawn.
 const witness=createLunarCharacter259(T,root,'watcher',{mobile});witness.root.position.set(0,0,13);
 const kree=createLunarCharacter259(T,root,'kree',{mobile});kree.root.position.set(-9.6,0,2.9);kree.root.rotation.y=.37;
 const skrull=createLunarCharacter259(T,root,'skrull',{mobile});skrull.root.position.set(9.45,0,-2.0);skrull.root.rotation.y=-.38;
 const cameo=createLunarCharacter259(T,root,'wolverine',{mobile});cameo.root.position.set(-10.6,0,7.2);cameo.root.rotation.y=.52;cameo.root.visible=false;
 // Contact shadows are scenery-only and stay attached to each actual model.
 const shadows=[witness,kree,skrull,cameo].map((a,i)=>{const o=new T.Mesh(new T.CircleGeometry(i===0?.52:.43,32),new T.MeshBasicMaterial({color:0x080e1c,transparent:true,opacity:.22,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.set(a.root.position.x,.037,a.root.position.z);root.add(o);return {o,a};});
 const state=createLunarRecord(),vel=new T.Vector3();let time=0,angle=0,orbit=0,confirmLatch=false,navLatch=false,selected=0,finished=false,intro=0,active=null,focus=null,focusAt=null,completedActivityCount=0,lastMessage='Explore the broken lunar outpost. Recover three memories in any order.',messageUntil=3.0,observed=new Set(),observationDwell=0,observationFocus=null;
 const panel=document.createElement('section');panel.id='lunarPanel';panel.style.cssText='position:fixed;z-index:19;left:12px;top:12px;max-width:min(325px,52vw);padding:10px;background:#101d32e9;border:1px solid #d3bd92;border-radius:8px;color:#fff;font:600 12px system-ui;pointer-events:auto;box-shadow:0 6px 20px #0007';
 panel.innerHTML='<strong style="font:900 italic 18px Georgia;color:#ffe5b3">TEN LUNAR ORBITS AGO</strong><small style="display:block;color:#a9c8ed;letter-spacing:.06em">ANNUAL 18 · LUNAR CONSPIRACY</small><p data-lunar="text" style="margin:7px 0;line-height:1.4"></p><div data-lunar="count"></div><div data-lunar="options" style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px"></div>';
 const readout=panel.querySelector('[data-lunar="text"]'),count=panel.querySelector('[data-lunar="count"]'),options=panel.querySelector('[data-lunar="options"]');document.body.append(panel);
 const hud=document.getElementById('lift');if(hud)hud.textContent='EXAMINE';
 const hint=document.createElement('div');hint.id='lunarHint259';hint.style.cssText='position:fixed;z-index:18;bottom:18px;left:50%;transform:translateX(-50%);padding:7px 11px;border-radius:6px;background:#101b30dd;color:#e4efff;border:1px solid #7588a6;font:12px system-ui;pointer-events:none';hint.hidden=true;document.body.append(hint);
 const activityUI=createLunarActivityPanel259(document,{turn(delta){if(active){moveLunarChoice259(active,delta);activityUI.render(active);}},confirm:confirmActivity,cancel(){active=null;focusAt=null;lastMessage='Explore the lunar outpost. Your completed memories remain recorded.';activityUI.render(null);refresh();}});
 function complete(){if(finished)return;finished=true;panel.remove();hint.remove();activityUI.dispose();if(hud)hud.textContent='LIFT';onComplete();}
 function confirmActivity(index=null){if(!active)return;const r=confirmLunarActivity259(active,index);if(r.done){const id=active.id, memory=LUNAR_MEMORIES.find(m=>m.id===id);recordMemory(state,id);completedActivityCount++;active=null;focusAt=null;lastMessage=memory.story+(state.phase==='accord'?' Reassemble the accord.':'');messageUntil=time+6;activityUI.render(null);selected=0;refresh();}else activityUI.render(active);}
 function drawAccord(){options.replaceChildren();for(const [i,m] of LUNAR_MEMORIES.entries()){const b=document.createElement('button');b.textContent=m.glyph+' '+m.id.toUpperCase();b.style.cssText='height:34px;width:auto;padding:5px 8px;border-radius:6px;font-size:11px;background:#314a67;color:#f7e8d2;border:1px solid #bdc5d3';b.onclick=()=>{if(selectAccord(state,m.id))lastMessage=state.completed?'The Watcher’s accord is restored. The present-day story begins.':'This memory fits the accord. Continue.';else lastMessage='Recall the record: Kree first, Skrull second, then the neutral witness. Try again.';refresh();};options.append(b);} }
 function refresh(){const closest=LUNAR_MEMORIES.filter(m=>!state.seen.has(m.id)).sort((a,b)=>Math.hypot(a.x-witness.root.position.x,a.z-witness.root.position.z)-Math.hypot(b.x-witness.root.position.x,b.z-witness.root.position.z))[0];const next=closest?Math.round(Math.hypot(closest.x-witness.root.position.x,closest.z-witness.root.position.z)):0;
  count.textContent='Memories '+state.seen.size+'/3 · Discoveries '+observed.size+'/3'+(state.phase==='accord'?' · Accord '+state.sequence.length+'/3':state.phase==='explore'&&!active?' · Closest archive '+next+' m':'');readout.textContent=lastMessage;panel.style.opacity=active?'0.65':'1';readout.style.display=active?'none':'block';
  if(state.phase==='accord'&&options.children.length===0)drawAccord();if(state.phase==='resolved'&&!options.querySelector('[data-final]')){options.replaceChildren();const b=document.createElement('button');b.dataset.final='true';b.textContent='CONTINUE TO THE BAXTER BUILDING';b.style.cssText='width:auto;height:38px;border-radius:6px;font-size:11px;padding:6px 9px;background:#365a70;color:white';b.onclick=complete;options.append(b);}
  for(let i=0;i<options.children.length;i++)options.children[i].style.borderColor=i===selected?'#ffe4a3':'#9d9fba';hint.hidden=!!active||state.phase!=='explore';hint.textContent=focus?'EXAMINE '+focus.name.toUpperCase()+' · G / ○':'Explore · left stick / WASD   |   Camera · right stick';
 }
 refresh();
 function clear(x,z){return Math.abs(x)<14.7&&Math.abs(z)<18.8&&!stage.solids.some(o=>Math.abs(x-o.x)<o.w/2+.34&&Math.abs(z-o.z)<o.d/2+.34);}
 function update(dt,{rawDt=dt,keys={},pad=null,joy={x:0,y:0},interact=false,aspect=1,quality='balanced'}={}){
  if(finished)return;dt=clamp(dt,0,.06);time+=dt;intro+=Math.min(.12,rawDt);camera.aspect=aspect;camera.updateProjectionMatrix();
  const px=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+(joy.x||0)+(Math.abs(pad?.axes[0]||0)>.18?pad.axes[0]:0),pz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+(joy.y||0)+(Math.abs(pad?.axes[1]||0)>.18?pad.axes[1]:0);
  const cameraInput=(keys.KeyL?1:0)-(keys.KeyJ?1:0)+(Math.abs(pad?.axes[2]||0)>.18?pad.axes[2]:0);if(!active)orbit+=dt*cameraInput*1.65;
  if(state.phase==='explore'&&!active){const d=new T.Vector3(px,0,pz);if(d.length()>1)d.normalize();d.applyAxisAngle(new T.Vector3(0,1,0),orbit);d.multiplyScalar(keys.ShiftLeft||pad?.buttons[10]?.pressed?5.2:3.8);vel.lerp(d,1-Math.exp(-dt*(d.length()>.1?5.5:8.8)));let n=Math.max(1,Math.ceil(vel.length()*dt/.07));for(let i=0;i<n;i++){const dx=vel.x*dt/n,dz=vel.z*dt/n;if(clear(witness.root.position.x+dx,witness.root.position.z))witness.root.position.x+=dx;else vel.x=0;if(clear(witness.root.position.x,witness.root.position.z+dz))witness.root.position.z+=dz;else vel.z=0;}}
  else vel.multiplyScalar(Math.exp(-dt*9));
  if(vel.length()>.15){let desired=Math.atan2(vel.x,vel.z);angle+=Math.atan2(Math.sin(desired-angle),Math.cos(desired-angle))*(1-Math.exp(-dt*7));witness.root.rotation.y=angle;}
  if(active&&focusAt){const desired=Math.atan2(focusAt.x-witness.root.position.x,focusAt.z-.65-witness.root.position.z);angle+=Math.atan2(Math.sin(desired-angle),Math.cos(desired-angle))*(1-Math.exp(-dt*5));witness.root.rotation.y=angle;}
  witness.update(dt,{speed:vel.length(),mood:active?'inspect':'idle',look:0,gesture:active?.45:0});
  kree.update(dt,{mood:active?.id==='kree'?'speak':'idle',gesture:active?.id==='kree'?.7:0,look:.12});skrull.update(dt,{mood:active?.id==='skrull'?'speak':'idle',gesture:active?.id==='skrull'?.6:0,look:-.12});
  cameo.root.visible=active?.id==='kree'&&active.step<2;if(cameo.root.visible)cameo.update(dt,{mood:'idle',look:.16,gesture:.2});
  for(const {o,a} of shadows){o.visible=a.root.visible;o.position.x=a.root.position.x;o.position.z=a.root.position.z;}
  stage.update(dt,time,state,active);
  // Optional genuine walk-by discoveries, never required to finish the arc.
  if(!active&&state.phase==='explore'){
   const o=stage.discoveries.find(d=>!observed.has(d.id)&&Math.hypot(witness.root.position.x-d.x,witness.root.position.z-d.z)<1.75&&vel.length()<1.35);
   if(o){if(observationFocus!==o.id){observationFocus=o.id;observationDwell=0;}observationDwell+=dt;if(observationDwell>.8){observed.add(o.id);o.shimmer.visible=false;lastMessage=o.note;messageUntil=time+5;observationFocus=null;observationDwell=0;}}
   else{observationFocus=null;observationDwell=0;}
  }
  const pressed=interact||!!keys.KeyG||!!keys.Enter||!!pad?.buttons[1]?.pressed||!!pad?.buttons[0]?.pressed;const edge=interact||pressed&&!confirmLatch;
  const nav=(pad?.buttons[15]?.pressed||pad?.buttons[13]?.pressed||keys.ArrowRight||keys.ArrowDown)?1:(pad?.buttons[14]?.pressed||pad?.buttons[12]?.pressed||keys.ArrowLeft||keys.ArrowUp)?-1:0;
  if(active){if(nav&&!navLatch){moveLunarChoice259(active,nav);activityUI.render(active);}navLatch=!!nav;if(edge)confirmActivity();}
  else if(state.phase==='explore'){const before=focus?.id;focus=LUNAR_MEMORIES.find(m=>!state.seen.has(m.id)&&Math.hypot(m.x-witness.root.position.x,m.z-witness.root.position.z)<2.65);if(focus){if(before!==focus.id&&time>=messageUntil)lastMessage='Examine '+focus.name+' · Restore its fractured memory.';if(edge){active=lunarActivity259(focus.id);focusAt=focus;vel.set(0,0,0);activityUI.render(active);lastMessage=active.spec.intro;}}else if(before&&time>=messageUntil)lastMessage='Explore the lunar outpost and find the remaining archives.';}
  else if(state.phase==='accord'){if(nav&&!navLatch){selected=(selected+nav+3)%3;refresh();}navLatch=!!nav;if(edge)options.children[selected]?.click();}
  else if(edge)complete();
  confirmLatch=pressed;refresh();
  const radius=active?4.9:5.3, camYaw=orbit+(active?.57:.17),target=new T.Vector3(witness.root.position.x+Math.sin(camYaw)*radius,active?2.95:3.15,witness.root.position.z+Math.cos(camYaw)*radius);camera.position.lerp(target,1-Math.exp(-dt*5));const at=witness.root.position.clone().add(new T.Vector3(0,active?1.25:1.25,-.6));if(focusAt)at.lerp(new T.Vector3(focusAt.x,1.5,focusAt.z-.35),.35);camera.lookAt(at);lunarFX260.update(dt,{zone:'lunar',position:witness.root.position,camera,quality,anchors:{lamps:lunarLamps260,obstacles:stage.solids},motion:{grounded:true,speed:vel.length(),vx:vel.x,vz:vel.z,weight:.95}});
 }
 return {scene,camera,state,update,position:()=>witness.root.position.toArray(),activityState:()=>visualLunarActivity259(active),metrics:()=>({restored:completedActivityCount,scenery:lunarFX260.metrics(),discoveries:[...observed],cast:[witness,kree,skrull,cameo].map(a=>a.metrics()),phase:state.phase}),placeForQA(x,z){if(clear(x,z)){witness.root.position.set(x,0,z);vel.set(0,0,0);}return witness.root.position.toArray();},dispose(){panel.remove();hint.remove();activityUI.dispose();lunarFX260.dispose();const geometries=new Set(),materials=new Set(),textures=new Set();for(const o of ownedEnvironment){if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m){materials.add(m);if(m.map)textures.add(m.map);}}}geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());scene.clear();},get finished(){return finished;}};
}
