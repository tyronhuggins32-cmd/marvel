// Original stylized comic presentation. Input is an already-confirmed visual
// event from the game; this module cannot choose actors, change contact rules,
// health, input, collisions, animation timing or simulate actions.
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,Number.isFinite(n)?n:0));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const palette=Object.freeze({
 ben:{core:0xfff2cb,edge:0xeab86d,ink:0x5d3d29},
 torch:{core:0xfff1a6,edge:0xfaa04c,ink:0x813e32},
 reed:{core:0xe9f6ff,edge:0x83c8f5,ink:0x314c73},
 sue:{core:0xffffff,edge:0xbea5ea,ink:0x544567}
});
export function contactEnvelope228(age,duration=.40,mode='full'){
 const t=clamp(age/duration),rise=smooth(t/.14),fall=1-smooth((t-.20)/.80),pulse=rise*fall;
 const low=mode==='low',off=mode==='off';
 return {t,opacity:off?0:pulse*(low?.56:.84),scale:.68+.92*smooth(t),streak:low?0:pulse*.68,ring:(1-t)*rise*(low?.26:.52),done:t>=1};
}
export function createContactSignal228(){return {age:1,serial:0,view:0,events:0};}
// Lens pulse is derived solely from an already rendered effect. No position,
// aim vector, world tick, controller input or actor movement is returned.
export function stepContactSignal228(s,dt,{event=false,mode='full',reduced=false,allowed=true}={}){
 dt=clamp(dt,0,.1);if(event){s.serial++;s.events++;s.age=0;}else s.age+=dt;
 const peak=mode==='full'&&allowed&&!reduced?Math.sin(Math.PI*clamp(s.age/.55)):0;
 s.view+=(peak-s.view)*(1-Math.exp(-dt*(peak>s.view?15:6)));
 if(mode!=='full'||reduced||!allowed)s.view=0;
 return {view:s.view,distance:-.46*s.view,lens:-2.4*s.view,arc:.15*s.view,serial:s.serial,events:s.events};
}
function makeTexture(T,kind){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=192;const c=canvas.getContext('2d');c.clearRect(0,0,192,192);c.translate(96,96);
 if(kind==='star'){
  c.beginPath();for(let i=0;i<26;i++){const a=i*Math.PI/13,r=i%2?32+(i%3)*2:66+(i%5)*3;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.strokeStyle='#201b24';c.lineWidth=8;c.lineJoin='round';c.stroke();c.fillStyle='#ffffff';c.fill();
  c.beginPath();for(let i=0;i<18;i++){const a=i*Math.PI/9,r=i%2?18:39;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fillStyle='#fffdf0';c.fill();
 }else if(kind==='rays'){
  for(let i=0;i<10;i++){const a=i*Math.PI/5+.15,inner=49+(i%3)*5,outer=84+(i%2)*7;
   c.beginPath();c.moveTo(Math.cos(a)*outer,Math.sin(a)*outer);for(const q of [-.041,.041])c.lineTo(Math.cos(a+q)*inner,Math.sin(a+q)*inner);c.closePath();c.fillStyle='#ffffff';c.fill();
  }
 }else if(kind==='halftone'){
  for(let k=0;k<16;k++){const a=k*Math.PI/8+.13,rx=66+(k%3)*4;for(let j=0;j<3;j++){const r=rx+j*7;c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,3.2-j*.65,0,Math.PI*2);c.fillStyle='#ffffff';c.fill();}}
 }else if(kind==='stone'){
  for(let k=0;k<9;k++){const a=k*Math.PI*2/9+.16,r=48+(k%3)*10,x=Math.cos(a)*r,y=Math.sin(a)*r;
   c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(-10,-4);c.lineTo(1,-8);c.lineTo(12,-2);c.lineTo(6,6);c.lineTo(-8,5);c.closePath();c.fillStyle='#ffffff';c.fill();c.lineWidth=2.8;c.strokeStyle='#35271d';c.stroke();c.restore();}
 }else {
  c.strokeStyle='#ffffff';c.lineWidth=5;c.beginPath();c.arc(0,0,63,.14,Math.PI*1.12);c.stroke();
  c.lineWidth=3;c.beginPath();c.arc(0,0,72,Math.PI*1.23,Math.PI*1.91);c.stroke();
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex;
}
export function createContactArt228(T,scene,{mobile=false,reduced=false}={}){
 const root=new T.Group();root.name='Comic contact accents (visual only)';scene.add(root);
 const shapes=[makeTexture(T,'star'),makeTexture(T,'rays'),makeTexture(T,'ring'),makeTexture(T,'halftone'),makeTexture(T,'stone')],slots=[];
 const limit=mobile?5:8;let mode='full',next=0,total=0,lastPosition=null;
 const signal=createContactSignal228(),viewOffset=new T.Vector3();
 function sprite(map){const s=new T.Sprite(new T.SpriteMaterial({map,color:0xffffff,opacity:0,transparent:true,depthTest:true,depthWrite:false}));s.visible=false;return s;}
 for(let i=0;i<limit;i++){
  const g=new T.Group();g.name='Pooled ink accent '+i;root.add(g);
  const core=sprite(shapes[0]),rays=sprite(shapes[1]),ring=sprite(shapes[2]),dots=sprite(shapes[3]),chips=sprite(shapes[4]);g.add(ring,dots,chips,rays,core);
  slots.push({g,core,rays,ring,dots,chips,age:1,hero:'ben',live:false,variant:0});
 }
 const setVisible=(q,v)=>{q.live=v;q.g.visible=v;q.core.visible=v;q.ring.visible=v;q.rays.visible=v&&mode==='full'&&!reduced;q.dots.visible=false;q.chips.visible=false;};
 for(const q of slots)setVisible(q,false);
 let fresh=false;
 function emit(point,hero='ben'){
  if(mode==='off'||!point||![point.x,point.y,point.z].every(Number.isFinite))return false;
  const q=slots[next++%limit],p=palette[hero]||palette.ben;setVisible(q,true);q.age=0;q.hero=hero;q.variant=next%4;q.g.position.copy(point);q.core.material.color.setHex(p.core);q.rays.material.color.setHex(p.edge);q.ring.material.color.setHex(p.edge);
  q.core.material.rotation=(next%6-2)*.14;q.rays.material.rotation=next*.33;q.ring.material.rotation=next*.27;q.dots.material.rotation=next*.43;q.chips.material.rotation=next*.59;q.dots.material.color.setHex(0xc47d42);q.chips.material.color.setHex(0xffd693);
  total++;fresh=true;lastPosition=point.toArray();return true;
 }
 function update(dt,{allowed=true,cameraAllowed=allowed,cameraPosition=null}={}){
  dt=clamp(dt,0,.1);root.visible=allowed&&mode!=='off';
  const view=stepContactSignal228(signal,dt,{event:fresh,mode,reduced,allowed:cameraAllowed});fresh=false;
  for(const q of slots){
   if(!q.live)continue;if(!root.visible){setVisible(q,false);continue;}q.age+=dt;
   const v=contactEnvelope228(q.age,reduced?.25:.42,mode);if(v.done){setVisible(q,false);continue;}
   const scale=reduced?.62:v.scale;const size=(mobile?.88:1)*(q.hero==='ben'?1.32:1);
   // Billboard artwork is brought slightly onto the camera-facing visible
   // side of its anchor, rather than getting swallowed by the opaque model.
   // The original group anchor and all simulation objects remain fixed.
   if(cameraPosition){viewOffset.copy(cameraPosition).sub(q.g.position);if(viewOffset.lengthSq()>.0001)viewOffset.normalize().multiplyScalar(.53);else viewOffset.set(0,0,0);}
   else viewOffset.set(0,0,0);
   q.core.position.copy(viewOffset);q.rays.position.copy(viewOffset);q.ring.position.copy(viewOffset);q.dots.position.copy(viewOffset);q.chips.position.copy(viewOffset);
   q.core.scale.setScalar(size*scale*.70);q.rays.scale.setScalar(size*(scale*.95+.42));q.ring.scale.setScalar(size*(scale*1.06+.11));
   q.core.material.opacity=v.opacity;q.rays.material.opacity=reduced?0:v.streak;q.ring.material.opacity=reduced?.14:v.ring;
   // Original Ben-specific screen-printed halftone + illustrated rock flecks.
   // Neither is blood or a physical fragment. No extra particle allocations.
   const decorative=q.hero==='ben'&&mode==='full'&&!reduced;
   q.dots.visible=decorative;q.chips.visible=decorative;
   q.dots.scale.setScalar(size*(1.4+v.t*.82+q.variant*.08));
   q.chips.scale.setScalar(size*(.85+v.t*1.62));
   q.dots.material.opacity=v.ring*.86;q.chips.material.opacity=v.streak*.78;
   if(decorative){q.core.scale.multiplyScalar(1+q.variant*.075);q.rays.scale.multiplyScalar(.94+q.variant*.1);}

   // The artwork stays fixed at the previously reported world point.
  }
  return view;
 }
 return {emit,update,setMode(v){mode=['full','low','off'].includes(v)?v:'full';if(mode==='off'){for(const q of slots)setVisible(q,false);fresh=false;}},metrics:()=>({mode,active:slots.filter(q=>q.live).length,allocated:slots.length,events:total,lastPosition,view:signal.view,visible:root.visible}),root};
}
