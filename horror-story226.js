// Annual 17 pp.12–18. Original visual storytelling and walkable observations;
// no changes to harm, crowd behavior, character movement, or map collision.
export function createHorrorPlans226(L,fits){
 const {hotel:h,garage:g,police:p,cafe:c,culvert:d,phone:b}=L;
 const point=(id,name,note,object,candidates,mode='observe')=>{
  const xy=candidates.find(([x,z])=>fits(x,z,.31,0));
  if(!xy)throw Error('Unreachable story observation: '+id);
  return Object.freeze({id,name,note,object,x:xy[0],z:xy[1],mode});
 };
 return Object.freeze({
  5:Object.freeze([
   point('night-lamp','Examine the bedside light','The lamp is still lit, but the shadows stretch against it.',[19.95,1.16,4.8],[[17.48,5.1],[17.45,6.45]]),
   point('night-mirror','Look into the washroom mirror','The reflection seems to lag behind. The hotel is completely silent.',[15.1,1.85,7.18],[[15.65,7.18],[16.1,7.18]]),
   point('night-wake','Return to the bed','The room comes back into focus. Morning has arrived.',[18.9,.75,6.2],[[17.45,6.45],[17.35,6.3]],'interact')]),
  6:Object.freeze([point('closed-board','Read the garage sign','The garage is closed unexpectedly. The yellow roadster is still waiting inside.',[g.x+g.d/2+.20,1.55,g.z],[[g.x+g.d/2+1.15,g.z-.55],[g.x+g.d/2+1.0,g.z+.75]])]),
  7:Object.freeze([point('chief-keys','Look at the keys on the desk','The chief claims his transport is unavailable, yet his keys are still on the desk.',[p.x-2.2,1.15,p.z-.05],[[p.x-1.05,p.z+.1],[p.x-.4,p.z]])]),
  8:Object.freeze([point('repeated-meal','Inspect the untouched place setting','The same eggs, the same toast, the same glass of milk. The day has barely changed.',[c.x+2.37,1.18,c.z-1.65],[[c.x+.3,c.z-1.65],[c.x+.35,c.z-.25]])]),
  9:Object.freeze([
   point('second-mirror','Look at the mirror again','Another nightmare. The room seems to bend before settling back into place.',[15.1,1.85,7.18],[[15.65,7.18],[16.1,7.18]]),
   point('julie-phone','Lift the hotel telephone','Julie’s voice comes through faintly; the connection drops before Sharon can finish.',[19.65,.92,8.25],[[18.55,8.25],[18.48,8.05]],'interact')]),
  10:Object.freeze([point('night-window','Look through the hotel window','The street is deserted. The only movement is her own reflection in the glass.',[20.65,1.61,9.7],[[19.45,9.70],[19.25,9.4]],'interact')]),
  12:Object.freeze([point('cold-water','Examine the water by the culvert','The reflection of a distant telephone sign flickers in the cold water.',[d.x,.02,d.z],[[d.x,d.z+1.8],[d.x-.7,d.z+1.8]])]),
  13:Object.freeze([point('baxter-receiver','Lift the public telephone','The operator answers from New York. Sharon gives the name of King’s Crossing.',[b.x,1.36,b.z-.47],[[b.x,b.z+.32],[b.x,b.z+.55]],'interact')])
 });
}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function dreamArtState226(mood,age,beat,callAge=0){
 const dream=mood==='dream',call=mood==='call',curve=clamp(age/.9)*clamp(1+Math.sin(age*.8)*.12);
 return {dream,call,dreamAlpha:dream?.32+.23*curve:0,shadowShift:dream?Math.sin(age*.7)*.12:0,
  glassAlpha:dream?.46+.12*Math.sin(age*1.3):.20,drift:dream?Math.sin(age*.9)*.075:0,
  telephoneDrop:call?clamp((callAge-2.0)/1.6):0,verge:call?clamp(callAge/4.8):0,second:beat>=9};
}
export function createHorrorArt226(T,parent,L,{mobile=false}={}){
 const root=new T.Group();root.name='Annual 17 room and telephone visual storytelling';parent.add(root);
 const mat=(c,r=.8)=>new T.MeshStandardMaterial({color:c,roughness:r});
 const brass=mat(0xa69c6b,.35),green=mat(0x527464),wood=mat(0x704f3f),cream=mat(0xd4d9cb),blue=mat(0x24445b),black=mat(0x171e24,.48),metal=mat(0x9cadb0,.36),quilt=mat(0x375a47);
 const mesh=(p,g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o;};
 const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 const sphere=(p,m,x,y,z,w,h,d)=>{const o=mesh(p,new T.SphereGeometry(1,12,8),m,x,y,z);o.scale.set(w,h,d);return o;};
 const line=(p,m,points,r=.015)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),Math.max(12,points.length*5),r,6,false),m,0,0,0);
 const room=new T.Group();room.name='Blue and green guest room';root.add(room);
 // Curved green iron headboard and quilt detail; all decoration stays on existing bed.
 for(let i=0;i<6;i++){const x=18.18+i*.288;line(room,green,[[x,.66,3.96],[x,1.05,3.96],[x,1.18,4.04]],.026);}
 line(room,green,[[18.12,.75,3.96],[18.12,1.14,3.96],[18.9,1.37,3.96],[19.68,1.14,3.96],[19.68,.75,3.96]],.036);
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
  const x=18.23+i*.335,z=4.89+j*.37;
  const tile=box(room,quilt,x,.793,z,.255,.009,.29);tile.rotation.y=Math.PI/4;
  const stitch=box(room,brass,x,.813,z,.012,.006,.15);stitch.rotation.y=.76;
 }
 // A wall-mounted washstand and old mirror. No walkable obstacle is introduced.
 const mirror=new T.Group();mirror.position.set(15.06,1.75,7.20);room.add(mirror);
 box(mirror,wood,0,0,0,.10,.78,.66);const glassMat=new T.MeshStandardMaterial({color:0x7fadb6,metalness:.30,roughness:.28,emissive:0x384c63,emissiveIntensity:.14});
 const glass=box(mirror,glassMat,.065,0,0,.035,.67,.55);
 const basin=box(room,cream,15.14,.83,7.20,.15,.10,.49);
 box(room,metal,15.14,.96,7.20,.055,.19,.055);
 const darkGlass=new T.MeshBasicMaterial({color:0x182d4c,transparent:true,opacity:0,depthWrite:false});
 const reflection=new T.Group();reflection.position.set(15.16,1.75,7.2);room.add(reflection);
 const mirrorSmear=mesh(reflection,new T.PlaneGeometry(.51,.64),darkGlass,0,0,0);mirrorSmear.rotation.y=Math.PI/2;
 // Real rotary desk telephone: receiver is visually separate from base.
 function telephone(x,y,z,wall=false){
  const g=new T.Group();g.position.set(x,y,z);root.add(g);
  box(g,black,0,0,0,.39,.13,.31);const disc=mesh(g,new T.CylinderGeometry(.112,.112,.026,20),metal,0,.08,.038);if(wall)disc.rotation.x=Math.PI/2;
  const receiver=new T.Group();receiver.position.set(0,.14,-.065);g.add(receiver);
  box(receiver,blue,0,0,0,.37,.063,.085);
  for(const s of [-1,1])sphere(receiver,blue,s*.158,-.012,0,.061,.065,.075);
  return {g,receiver};
 }
 const hotelPhone=telephone(19.65,.84,8.25);
 // Page 12: nightmare artwork stays in the same furnished room. Ink-like
 // hairline shadows creep across the wallpaper, then disappear on waking.
 const crackGroup=new T.Group();crackGroup.name='Nightmare wallpaper ink fractures';root.add(crackGroup);crackGroup.visible=false;
 const fissure=new T.MeshBasicMaterial({color:0x0d1628,transparent:true,opacity:0,depthWrite:false});
 const crackPaths=[[[15.021,2.66,4.55],[15.021,2.44,4.77],[15.021,2.17,4.64],[15.021,1.93,4.91],[15.021,1.77,4.76]],[[15.023,2.17,4.64],[15.023,2.02,4.34],[15.023,1.83,4.26]],[[15.021,2.81,8.50],[15.021,2.52,8.25],[15.021,2.39,8.41],[15.021,2.07,8.16],[15.021,1.89,8.22]],[[15.023,2.39,8.41],[15.023,2.18,8.80],[15.023,2.04,8.89]]];
 for(const pts of crackPaths)line(crackGroup,fissure,pts,.012);
 const curtainMat=mat(0x536981,.94),curtains=[];
 for(const side of [-1,1]){
  const pivot=new T.Group();pivot.position.set(L.hotel.x+L.hotel.d/2-.25,2.49,L.hotel.z+2.7+side*.88);room.add(pivot);
  const geo=new T.PlaneGeometry(.39,1.64,12,22);geo.rotateY(Math.PI/2);geo.translate(0,-.82,0);
  const arr=geo.attributes.position;for(let i=0;i<arr.count;i++){const z=arr.getZ(i),y=arr.getY(i);arr.setX(i,Math.sin(z*52)*.034+Math.sin(y*5+z*22)*.015);}
  geo.computeVertexNormals();const m=curtainMat.clone();m.side=T.DoubleSide;const cloth=mesh(pivot,geo,m,0,0,0);curtains.push({pivot,cloth,base:arr.array.slice(),side});
 }
 // A period alarm clock with stepped hands; the second hand holds in the
 // dream and resumes when the room wakes.
 const clock=new T.Group();clock.position.set(19.55,1.19,4.8);room.add(clock);
 const clockBody=mesh(clock,new T.CylinderGeometry(.123,.133,.068,32),black,0,0,0);clockBody.rotation.z=Math.PI/2;
 const clockFace=mesh(clock,new T.CircleGeometry(.116,32),cream,-.036,0,0);clockFace.rotation.y=-Math.PI/2;
 const clockHand=box(clock,blue,-.040,.038,0,.008,.083,.012);const clockHub=mesh(clock,new T.SphereGeometry(.013,10,6),brass,-.045,0,0);

 const booth=new T.Group();booth.position.set(L.phone.x,0,L.phone.z);root.add(booth);
 const receiver=new T.Group();receiver.position.set(-.25,1.48,-.43);booth.add(receiver);
 box(receiver,blue,0,0,0,.075,.36,.08);for(const s of [-1,1])sphere(receiver,blue,0,s*.145,0,.081,.06,.075);
 const cord=mesh(booth,new T.BufferGeometry(),black,0,0,0);
 // Understated mirror shimmer and wall shadow remain strictly theatrical.
 // The detailed civilian apparition rigs in sharon-dread supply the figures.
 const dream=new T.Group();dream.name='Nightmare light across the wallpaper';root.add(dream);dream.visible=false;
 const shadowMat=new T.MeshBasicMaterial({color:0x14253a,side:T.DoubleSide,transparent:true,opacity:.0,depthWrite:false});
 const shadow=mesh(dream,new T.PlaneGeometry(1.6,2.12),shadowMat,15.017,1.61,6.0);shadow.rotation.y=Math.PI/2;
 const ripple=new T.MeshBasicMaterial({color:0x8095ba,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
 // Surreal botanical framing from p18. Leave entrance and colliders unchanged.
 const growth=new T.Group();growth.position.copy(booth.position);root.add(growth);growth.visible=false;
 const vine=mat(0x1e553b),leaf=mat(0x60966b),rim=new T.MeshBasicMaterial({color:0x609db0});
 for(let i=0;i<(mobile?9:14);i++){const a=i*2.39996,rad=.95+(i%4)*.21,pts=[];
  for(let j=0;j<=7;j++){const f=j/7;pts.push([Math.cos(a+f*2.9)*rad*(1-f*.41),f*(1.9+(i%3)*.35),Math.sin(a+f*2.9)*rad*(1-f*.32)]);}
  line(growth,vine,pts,.037+(i%3)*.008);for(let j=1;j<pts.length;j+=2){const q=pts[j],l=sphere(growth,leaf,q[0],q[1],q[2],.095,.025,.19);l.rotation.set(.4,a+j*.7,.52);}
 }
 // Keys on the existing desk, an environmental clue, not a new vehicle.
 const keyGroup=new T.Group();keyGroup.position.set(L.police.x-2.2,1.16,L.police.z-.05);root.add(keyGroup);
 for(const s of [-1,1]){const k=mesh(keyGroup,new T.TorusGeometry(.042,.009,8,16),brass,s*.05,.01,0);k.rotation.x=-Math.PI/2;box(keyGroup,brass,s*.05,.015,.075,.025,.02,.11);}
 let lastDrop=-1,age=0,lastMood='day';
 function update(dt,mood,beat,callAge){
  if(mood!==lastMood){age=0;lastMood=mood;}age+=Math.max(0,dt);
  const q=dreamArtState226(mood,age,beat,callAge);
  dream.visible=q.dream;reflection.visible=q.dream;darkGlass.opacity=q.dreamAlpha*.38;reflection.position.z=7.2+q.drift;shadowMat.opacity=q.dreamAlpha*.12;dream.position.z=q.shadowShift;ripple.opacity=0;
  crackGroup.visible=q.dream;fissure.opacity=q.dream?Math.min(.75,Math.max(0,(age-.4)*.16)):0;
  const sweep=q.dream?.9:Math.sin(age*.7)*.08;
  if(q.dream||mood==='night')for(const c of curtains){const a=c.cloth.geometry.attributes.position,base=c.base;for(let i=0;i<a.count;i++){const y=base[i*3+1],z=base[i*3+2],drop=Math.min(1,-y/1.64);a.setX(i,base[i*3]+drop*drop*(.025*Math.sin(age*1.8+z*8)+.012*sweep));}a.needsUpdate=true;c.pivot.rotation.x=Math.sin(age*.65+c.side)*.026*(q.dream?2:1);}
  clockHand.rotation.x=q.dream?.67:Math.floor(age)*Math.PI/30;
  glassMat.emissiveIntensity=q.glassAlpha;hotelPhone.receiver.rotation.z=(beat===9&&mood==='dream')?.08:0;
  growth.visible=q.call;growth.scale.set(.72+q.verge*.45,.10+q.verge*.90,.72+q.verge*.45);
  receiver.position.y=1.48-q.telephoneDrop*.48;receiver.rotation.z=q.telephoneDrop*(.55+Math.sin(callAge*2)*.13);
  if(Math.abs(lastDrop-q.telephoneDrop)>.025){lastDrop=q.telephoneDrop;cord.geometry.dispose();const path=new T.CatmullRomCurve3([new T.Vector3(-.25,1.14,-.45),new T.Vector3(-.39,.83,-.43),new T.Vector3(-.36,.86-q.telephoneDrop*.26,-.35),new T.Vector3(-.25,receiver.position.y-.17,-.43)]);cord.geometry=new T.TubeGeometry(path,14,.013,6,false);}
  return q;
 }
 return {root,update,metrics:()=>({dream:dream.visible,reflection:reflection.visible,growth:growth.visible,receiverY:receiver.position.y,cracks:crackGroup.visible,curtains:curtains.length})};
}
