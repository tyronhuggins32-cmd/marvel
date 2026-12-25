// Annual 17 pp. 7–11: actual playable town encounters. All prompts are
// paraphrased; original props are authored game geometry, not extracted panels.
// No new threat, damage, navigation, tracking or attack behavior.
export function createCrossingPlans225(L,fits){
 const point=(id,role,name,note,object,candidates,mode='observe')=>{
  const xy=candidates.find(([x,z])=>fits(x,z,.31,0));
  if(!xy)throw new Error('Crossing site lacks a walkable standing point: '+id);
  return Object.freeze({id,role,name,note,x:xy[0],z:xy[1],object,mode});
 };
 const {police:p,hotel:h,cafe:c,garage:g}=L;
 return Object.freeze({
  0:Object.freeze([point('police-slip','police','Look at the desk','Rollins has written down the description of the roadster. He seems much more interested in where Sharon came from than in the breakdown.',[p.x-2.18,1.15,p.z+.6],[[p.x-1.05,p.z+.60],[p.x-.4,p.z]],'observe')]),
  1:Object.freeze([
   point('guestbook','hotel','Read and sign the guest register','The guest book contains a gap of five years. Sharon signs the first new line.',[h.x-2.2,1.28,h.z-1],[[h.x-3.10,h.z-.75],[h.x-3.45,h.z-1.2]],'sign'),
   point('room-key','hotel','Collect the room key','Barney gives Sharon a room key. Payment can wait until she leaves.',[h.x-2.2,1.27,h.z-2.05],[[h.x-3.35,h.z-2.0],[h.x-3.45,h.z-1.2]],'collect')
  ]),
  2:Object.freeze([
   point('counter-menu','cafe','Look at the old menu','The menu advertises things the café no longer serves. The same pale drink is offered with every meal.',[c.x+2.38,1.18,c.z+1.7],[[c.x+.35,c.z+1.8],[c.x+.65,c.z+2.5],[c.x+.85,c.z+2.4]],'observe'),
   point('meal','cafe','Pick up the eggs, toast and water','The cook finally serves eggs and toast with water. Sharon leaves the glass of milk untouched.',[c.x+2.37,1.18,c.z-1.65],[[c.x+.3,c.z-1.65],[c.x+.35,c.z-.25],[c.x+.85,c.z+2.4]],'collect')
  ]),
  3:Object.freeze([
   point('roadster','garage','Inspect the recovered roadster','The familiar yellow car is here, but the mechanic says a part is missing.',[g.x,1.30,g.z+3],[[g.x+1.65,g.z+2.4],[g.x+1.8,g.z+3.15],[g.x+1.45,g.z+.1]],'observe'),
   point('service-note','garage','Read the service slip','The repair slip has been marked for tomorrow. Sharon cannot get a definite answer about leaving town.',[g.x-3.65,1.08,g.z-2],[[g.x-2.65,g.z-1.10],[g.x-2.50,g.z-2.7],[g.x-1,g.z-1.9]],'observe')
  ])
 });
}
export function createCrossingSite225(){return {beat:null,index:0,steps:[],dwell:0,settled:false,completed:[],active:false};}
export function beginCrossingSite225(s,beat,plans){
 const steps=plans[beat];if(!steps?.length)return false;
 s.beat=beat;s.index=0;s.steps=steps;s.dwell=0;s.settled=false;s.active=true;return true;
}
export function currentCrossingPoint225(s){return s.active?s.steps[s.index]||null:null;}
export function stepCrossingSite225(s,dt,{x,z,speed=0,interact=false,paused=false,radius=1.02,maxSpeed=1.25}={}){
 const q=currentCrossingPoint225(s);if(!q)return {active:false,complete:false};
 const distance=Math.hypot(x-q.x,z-q.z),near=distance<radius&&speed<maxSpeed&&!paused;
 if(!near){s.dwell=0;s.settled=false;return {active:true,point:q,near:false,progress:0};}
 s.dwell=Math.min(.48,s.dwell+Math.max(0,Math.min(.06,dt)));s.settled=s.dwell>=.30;
 const done=q.mode==='observe'?s.dwell>=.48:interact;
 if(!done)return {active:true,point:q,near:true,progress:s.dwell/.48};
 s.completed.push(q.id);s.index++;s.dwell=0;s.settled=false;
 if(s.index>=s.steps.length){s.active=false;return {active:false,complete:true,recorded:q};}
 return {active:true,point:currentCrossingPoint225(s),near:false,recorded:q,progress:0};
}
export function cancelCrossingSite225(s){s.active=false;s.dwell=0;s.settled=false;}
export function crossingSiteState225(s){return {active:s.active,beat:s.beat,index:s.index,point:currentCrossingPoint225(s),completed:[...s.completed],dwell:s.dwell};}
export function uneasyIdle225(time,seed=0,beat=0){
 const a=Math.sin(time*.8+seed*.37),b=Math.cos(time*.48+seed*.62),pause=Math.pow(Math.max(0,Math.sin(time*.36+seed*.11)),5);
 const intensity=.35+Math.min(4,beat)*.115;
 return {headYaw:(a*.045+b*.035)*intensity,headPitch:(.035*b-.040*pause)*intensity,headRoll:.025*a*intensity,torsoRoll:.008*a,hold:pause};
}
export function crossingMorph225(value){
 const t=Math.max(0,Math.min(1,value/1.65)),s=t*t*(3-2*t);
 const mix=Math.max(0,Math.min(1,(t-.39)/.43)),fade=mix*mix*(3-2*mix);return {t,childVisible:fade<.999,dogVisible:fade>.001,childAlpha:1-fade,dogAlpha:fade,childScale:.62*(1-.32*s),childPitch:.62*s,childCrouch:.77*s,dogScale:.72+.28*fade,complete:t>=1};
}
export function createCrossingMorphArt225(child,dog){
 const fadeGroup=root=>{const mats=new Map();root.traverse(o=>{if(!o.isMesh)return;
  const clone=m=>{if(!mats.has(m)){const n=m.clone();n.onBeforeCompile=m.onBeforeCompile;n.customProgramCacheKey=m.customProgramCacheKey;n.transparent=true;n.depthWrite=true;n.needsUpdate=true;mats.set(m,n);}return mats.get(m);};o.material=Array.isArray(o.material)?o.material.map(clone):clone(o.material);
 });return alpha=>{for(const m of mats.values()){m.opacity=alpha;m.depthWrite=alpha>.98;}};};
 const childFade=fadeGroup(child),dogFade=fadeGroup(dog);return q=>{childFade(q.childAlpha);dogFade(q.dogAlpha);};
}
export function createCrossingSiteArt225(T,parent,plans,L=null){
 const root=new T.Group();root.name='Story-only King’s Crossing encounter details';parent.add(root);
 const material=(color,roughness=.84)=>new T.MeshStandardMaterial({color,roughness});
 const wood=material(0x79533d),metal=material(0xacaea5,.32),paper=material(0xe6cf9c),ink=material(0x30434c),cloth=material(0xc78d57),white=material(0xeee2bf),water=material(0x8bbcc2,.20),milk=material(0xffe5b8),brass=material(0xc49b4a,.38);
 const art=new Map();
 function box(p,x,y,z,w,h,d,m){const a=new T.Mesh(new T.BoxGeometry(w,h,d),m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;p.add(a);return a;}
 function cyl(p,x,y,z,r1,r2,h,m){const a=new T.Mesh(new T.CylinderGeometry(r1,r2,h,14),m);a.position.set(x,y,z);p.add(a);a.receiveShadow=true;return a;}
 function panel(p,lines,{w=.48,d=.34,x=0,y=.018,z=0,title=''}={}){
  const c=document.createElement('canvas');c.width=512;c.height=384;const ctx=c.getContext('2d');ctx.fillStyle='#f0deb2';ctx.fillRect(0,0,512,384);
  ctx.strokeStyle='#a18c66';ctx.lineWidth=8;ctx.strokeRect(10,10,492,364);ctx.fillStyle='#30434c';ctx.font='bold 31px Georgia';ctx.textAlign='center';ctx.fillText(title,256,54);
  ctx.strokeStyle='#978b71';ctx.lineWidth=2;for(let j=0;j<6;j++){let yy=78+j*47;ctx.beginPath();ctx.moveTo(24,yy);ctx.lineTo(488,yy);ctx.stroke();}
  ctx.font='23px Georgia';ctx.textAlign='left';lines.forEach((l,i)=>ctx.fillText(l,30,115+i*47));
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const a=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));a.rotation.x=-Math.PI/2;a.position.set(x,y,z);p.add(a);return a;
 }
 for(const list of Object.values(plans))for(const q of list){
  if(q.id==='roadster')continue;
  const a=new T.Group();a.name='Story detail · '+q.id;a.position.set(...q.object);root.add(a);art.set(q.id,a);
  if(q.id==='police-slip'){box(a,0,0,0,.46,.031,.36,paper);panel(a,['Vehicle: yellow roadster','Report: service road','Guest referred to hotel'],{w:.45,d:.35,title:'DESK RECORD'});}
  if(q.id==='guestbook'){box(a,0,-.008,0,.58,.055,.46,wood);box(a,0,.024,0,.54,.045,.43,paper);panel(a,['A. Bell — 5 years ago','E. Moore — 5 years ago','New guest: __________'],{w:.535,d:.42,y:.049,title:'LORD’S HOTEL'});box(a,.28,.038,.04,.02,.02,.26,ink);}
  if(q.id==='room-key'){const ring=new T.Mesh(new T.TorusGeometry(.045,.009,8,18),brass);ring.rotation.x=-Math.PI/2;ring.position.x=-.07;a.add(ring);box(a,.035,.012,0,.15,.017,.026,brass);box(a,.098,.012,.025,.034,.017,.055,brass);box(a,-.105,.012,.034,.07,.021,.06,wood);}
  if(q.id==='counter-menu'){box(a,0,.008,0,.43,.034,.54,wood);panel(a,['Eggs • toast','Milk • water','Other items unavailable'],{w:.41,d:.52,y:.028,title:'CAFÉ MENU'});}
  if(q.id==='meal'){cyl(a,0,.025,0,.24,.20,.032,white);for(const x of [-.09,.08]){cyl(a,x,.045,.025,.071,.060,.018,white);cyl(a,x,.058,.025,.029,.027,.015,material(0xe2b64a));}box(a,0,.060,-.12,.18,.034,.09,cloth);cyl(a,.28,.10,.0,.055,.048,.19,water);cyl(a,-.31,.11,0,.068,.063,.20,milk);cyl(a,-.31,.22,0,.071,.071,.025,white);a.visible=false;}
  if(q.id==='service-note'){box(a,0,.004,0,.40,.027,.38,paper);panel(a,['Yellow roadster','Awaiting spare part','Estimated: tomorrow'],{w:.39,d:.37,y:.020,title:'SERVICE SLIP'});}
 }
 if(L){
  const {police:p,hotel:h,cafe:c,garage:g}=L;
  // Period-specific dressing from pp8–11: scarlet desk and filing drawers,
  // black telephone, brass room keys, café table fittings and garage shelf.
  const deskDark=material(0x222d31,.48),red=material(0x88433b),pale=material(0xd8c7a4),green=material(0x64796b);
  const phone=new T.Group();phone.position.set(p.x-2.18,1.14,p.z-.91);root.add(phone);
  box(phone,0,.034,0,.38,.068,.48,deskDark);cyl(phone,0,.083,.018,.087,.087,.033,metal);cyl(phone,0,.103,.018,.051,.051,.016,deskDark);
  box(phone,0,.135,-.11,.35,.062,.13,deskDark);for(const side of [-1,1])box(phone,side*.15,.13,-.10,.094,.105,.16,deskDark);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const z=p.z-3+i*1.15,y=.32+j*.48;box(root,p.x-3.23,y,z,.035,.42,.88,metal);box(root,p.x-3.19,y+.07,z,.055,.055,.27,deskDark);box(root,p.x-3.19,y+.145,z-.25,.045,.067,.15,pale);
  }
  // Lobby key rail and old brass tags above the existing register.
  box(root,h.x-.34,1.96,h.z-1.45,.065,.90,1.68,wood);
  for(let k=0;k<6;k++){const z=h.z-2.08+k*.25;box(root,h.x-.41,2.15,z,.13,.04,.045,brass);box(root,h.x-.46,1.99,z,.035,.19,.045,brass);box(root,h.x-.48,1.90,z,.045,.075,.09,pale);}
  // Low, textured red booth backs at café tables and chrome edge details.
  for(const z of [-10,-7,-4]){box(root,c.x-2.60,.98,z-1,.91,.18,.65,red);box(root,c.x-2.6,1.18,z-1,.86,.24,.22,red);box(root,c.x-2.60,.90,z,1.12,.045,1.02,metal);cyl(root,c.x-2.4,.99,z-.14,.045,.05,.13,white);box(root,c.x-2.80,.98,z+.12,.16,.14,.15,green);}
  box(root,g.x-4.1,1.16,g.z-2,.78,.16,.40,red);for(let j=0;j<3;j++)box(root,g.x-4.1,1.27,g.z-2+(j-1)*.12,.48,.055,.045,metal);
 }
 return {root,showMeal(){const q=art.get('meal');if(q)q.visible=true;},record(q){if(q.id==='room-key'){art.get(q.id).visible=false;}if(q.id==='meal'){art.get(q.id).visible=false;}if(q.id==='guestbook'){const a=art.get(q.id);const name=box(a,0,.052,.125,.17,.009,.018,ink);name.rotation.y=.04;}},metrics:()=>({props:art.size,keyVisible:art.get('room-key')?.visible,mealVisible:art.get('meal')?.visible})};
}
