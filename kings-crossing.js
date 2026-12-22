// Annual 17, pp. 7–11. Original playable interpretation of the reference panels.
// No comic art embedded. Town streets and interiors use the same camera/rig as Stranded.
export function createKingsCrossing(T, scene, {player, mobile, onUpdate, onFinish, onResponse}) {
  const town = new T.Group(); scene.add(town);
  const mats = new Map(), solids = [], actors = [], landmarks = [];
  const m = (c, rough=.83) => {const k=c+':'+rough;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:rough}));return mats.get(k)};
  const boxGeo = new T.BoxGeometry(1,1,1), sphere = new T.SphereGeometry(1,12,8);
  function place(parent,geo,mat,x,y,z,sx=1,sy=1,sz=1){
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=!mobile;o.receiveShadow=true;parent.add(o);return o;
  }
  const box=(p,w,h,d,mat,x,y,z)=>place(p,boxGeo,mat,x,y,z,w,h,d);
  const ell=(p,x,y,z,rx,ry,rz,mat)=>place(p,sphere,mat,x,y,z,rx,ry,rz);
  function wall(w,h,d,mat,x,y,z){const o=box(town,w,h,d,mat,x,y,z);solids.push({x,z,w,d});return o;}
  function fits(x,z,r=.27){return !solids.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);}
  function pat(base,kind){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,128,128);let a=31;const r=()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296};for(let i=0;i<1300;i++){ctx.fillStyle=r()>.5?'#ffffff14':'#00000013';ctx.fillRect(r()*128,r()*128,1+r()*5,1+r()*3)}if(kind==='tile'){ctx.strokeStyle='#645c56';ctx.lineWidth=2;for(let x=0;x<=128;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,128);ctx.stroke();ctx.beginPath();ctx.moveTo(0,x);ctx.lineTo(128,x);ctx.stroke()}}if(kind==='brick'){ctx.strokeStyle='#665349';ctx.lineWidth=2;for(let y=0;y<128;y+=16){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(128,y);ctx.stroke();for(let x=(y%32)*2;x<128;x+=32){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+16);ctx.stroke()}}}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,3);tex.anisotropy=4;return new T.MeshStandardMaterial({map:tex,roughness:.94});}
  const asphalt=pat('#666764','asphalt'),walk=m(0xb8afa0),brick=pat('#a66d54','brick'),cream=m(0xd4b984),trim=m(0x384b53),glass=m(0x6c9caf,.35),wood=m(0x79503f),green=m(0x8c9a7d),floor=pat('#ae9f86','tile'),dark=m(0x252c37);
  box(town,110,.15,150,m(0x71834d),0,-.12,0);
  box(town,11,.08,132,asphalt,0,.01,0);
  for (const side of [-1,1]) {
    box(town,3.1,.16,126,walk,side*7,.025,0);
    box(town,.22,.22,126,m(0x89867d),side*5.5,.03,0);
    for(let z=-56;z<59;z+=3)box(town,3.04,.007,.035,m(0x89867d),side*7,.114,z);
  }
  for(let z=-58;z<60;z+=7)box(town,.09,.011,2.9,m(0xd6cda3),0,.065,z);
  function textSign(text,w,h,bg,fg,x,y,z,rotation=0){
    const c=document.createElement('canvas');c.width=512;c.height=128;
    const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);ctx.strokeStyle=fg;ctx.lineWidth=5;ctx.strokeRect(8,8,496,112);
    ctx.fillStyle=fg;ctx.font='bold 48px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64,482);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    const o=place(town,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),x,y,z);o.rotation.y=rotation;return o;
  }
  // Orient each facade toward Main Street. Ground-level entry has real collidable
  // jambs and a clear doorway; roofs and the street-facing wall lift inside.
  const interiors=[];
  function building({x,z,w=12,d=9,height=6,label,facade,interior,signColor='#55402d',frontSide=1}){
    const frontWalls=[];const f=frontSide, entrance=x-f*d/2, group=new T.Group();town.add(group);
    const B=(a,b,c,ma,X,Y,Z)=>box(group,a,b,c,ma,X,Y,Z);
    const A=(a,b,c,ma,X,Y,Z)=>wall(a,b,c,ma,X,Y,Z);
    const wallH=3.1,half=(w-2.1)/2;
    box(town,d,.13,w,floor,x,.04,z);
    A(.24,wallH,w,interior,x+f*d/2,wallH/2,z);
    for(const s of [-1,1]){A(d,wallH,.24,interior,x,wallH/2,z+s*w/2);frontWalls.push(A(.28,wallH,half,facade,entrance,wallH/2,z+s*(1.05+half/2)));}
    B(.31,1.0,w,facade,entrance,3.55,z);
    B(d,height-wallH,w,facade,x,(height+wallH)/2,z);
    B(d+.45,.24,w+.45,trim,x,height+.12,z);
    B(.35,.12,2.2,wood,entrance-f*.1,.12,z);
    for(const s of [-1,1]){
      for(let y=1;y<height-.6;y+=2.4){B(.035,1.12,1.7,glass,entrance-f*.17,y+.6,z+s*w*.32);B(.07,1.2,.09,trim,entrance-f*.19,y+.6,z+s*w*.32);B(.06,.08,1.8,trim,entrance-f*.19,y+.6,z+s*w*.32);}
    }
    for(let k=0;k<6;k++)for(const side of [-1,1])B(.05,.035,half-.1,wood,entrance-f*.17,.45+k*.48,z+side*(1.05+half/2));
    const sign=textSign(label,w*.77,.81,signColor,'#f7dfae',entrance-f*.2,3.43,z,-f*Math.PI/2);group.add(sign);
    // Interior view avoids camera clipping by hiding upper floor and facade accents.
    const roofGroup=group;
    interiors.push({x,z,d,w,roofGroup,frontWalls,entrance,f});
    return {x,z,d,w,entrance,front:f,insideX:x+f*1.7};
  }
  const police=building({x:-14,z:14,label:'CHIEF OF POLICE',facade:cream,interior:green,frontSide:-1});
  const hotel=building({x:14,z:14,label:"LORD'S HOTEL",facade:m(0x897c72),interior:m(0xc7b6a0),signColor:'#293f44',frontSide:1});
  const cafe=building({x:14,z:-7,w:12,label:'CAFÉ',facade:m(0xcaa58e),interior:green,signColor:'#713b35',frontSide:1});
  const garage=building({x:-15,z:-28,w:15,d:10,height:4.3,label:"STRZLTSKI'S GARAGE",facade:m(0x797d7d),interior:m(0x92938b),signColor:'#5e334c',frontSide:-1});
  for(const [x,z,label] of [[-14,-5,'GENERAL STORE'],[14,-29,'HARDWARE'],[-14,34,'POST OFFICE'],[14,34,'DRY GOODS']]){
    const side=Math.sign(x),b=building({x,z,label,facade:brick,interior:cream,w:12,frontSide:side});
    // Closed, decorative stores don't block the main campaign.
    wall(.30,2.5,2.06,wood,b.entrance,1.25,z);
  }
  // Police interview room, hotel desk and staircase, café seating, lift/workbench.
  function furniture(b,w,h,d,mat,dx,dz,solid=true){const x=b.x+dx,z=b.z+dz;box(town,w,h,d,mat,x,h/2+.1,z);if(solid)solids.push({x,z,w,d});}
  furniture(police,1.2,.95,3.4,m(0x783d32),-2.2,0);
  for(let i=0;i<3;i++)furniture(police,.9,1.6,1.0,m(0x8b9b9a),-3.7,-3+i*1.15);
  furniture(police,.65,.6,.65,wood,1,-2);
  for(const q of [-1,1])box(town,.035,.68,1.05,trim,police.x-1.58,.55,police.z+q);
  box(town,.37,.12,.53,dark,police.x-2.18,1.11,police.z-.9);
  box(town,.32,.025,.42,cream,police.x-2.18,1.12,police.z+.6);
  for(let i=0;i<3;i++)box(town,.9,.05,.65,trim,police.x-3.7,1.45-i*.43,police.z-3);
  furniture(hotel,1.05,1.12,3.2,wood,2.1,-.8);
  box(town,.42,.07,.72,m(0xeee3bb),hotel.x+2.1,1.27,hotel.z-.7);
  for(let i=0;i<8;i++)box(town,.035,.34,.24,wood,hotel.x+4.32,1.45+Math.floor(i/4)*.4,hotel.z-2+(i%4)*.37);
  for(let i=0;i<3;i++)box(town,.037,.73,.88,trim,hotel.x+1.56,.64,hotel.z-1.8+i*.88);
  for(let i=0;i<6;i++)box(town,1.05,.17,1.25,wood,hotel.x+2.7,.17+i*.17,hotel.z+2.7+i*.13);
  furniture(hotel,1.7,.64,.7,m(0x967578),-1.7,3.9);
  furniture(cafe,1.0,.99,5,wood,2.4,0);
  for(let i=0;i<5;i++){box(town,.035,.65,.75,trim,cafe.x+1.88,.6,cafe.z-2+i);box(town,.22,.23,.18,cream,cafe.x+2.05,1.12,cafe.z-2+i);}
  box(town,.55,.8,1.8,m(0xa7b7af),cafe.x+4.0,.65,cafe.z-2.8);
  for(let i=0;i<4;i++){
    const x=cafe.x+1.15,z=cafe.z-1.8+i*1.2;box(town,.50,.1,.5,m(0x8a4340),x,.74,z);box(town,.11,.7,.11,trim,x,.36,z);solids.push({x,z,w:.5,d:.5});
  }
  for(let z= -10;z<=-4;z+=3){box(town,1.1,.75,1.0,cream,cafe.x-2.6,.5,z);box(town,.9,.8,.6,m(0x914743),cafe.x-2.6,.42,z-1);solids.push({x:cafe.x-2.6,z,w:1.1,d:1});}
  furniture(garage,1.1,.95,4,wood,-3.7,-2);
  for(let k=0;k<3;k++){box(town,.8,.08,2.7,wood,garage.x-4.4,1.15+k*.52,garage.z+1);for(let n=0;n<4;n++)box(town,.20,.25,.28,m(n%2?0x8a4436:0x677a6b),garage.x-4.4,1.32+k*.52,garage.z+.1+n*.48);}
  for(let i=0;i<3;i++)box(town,.7,.22,1.4,dark,garage.x-3.5,.3+i*.23,garage.z+4);
  const pumpX=-8;for(const z of [-31,-27]){wall(.64,1.6,.6,m(0xc3a35b),pumpX,.8,z);box(town,.67,.37,.63,cream,pumpX,1.38,z);box(town,.69,.05,.65,dark,pumpX,1.59,z);}
  // Street lights, period parked vehicles and storefront details.
  const cyl=new T.CylinderGeometry(.05,.07,1,8);
  for(const side of [-1,1])for(let z=-51;z<=51;z+=17){place(town,cyl,trim,side*8.3,2.1,z,1,4.2,1);box(town,.43,.17,.43,cream,side*8.3,4.27,z);}
  function parked(x,z,color){
    const g=new T.Group();town.add(g);g.position.set(x,0,z);
    box(g,1.8,.45,3.8,m(color),0,.64,0);box(g,1.58,.58,1.9,glass,0,1,-.25);box(g,1.6,.095,1.62,m(color),0,1.32,-.25);
    for(const s of [-1,1])for(const k of [-1.2,1.2]){const o=place(g,new T.CylinderGeometry(.37,.37,.22,14),dark,s*.91,.39,k);o.rotation.z=Math.PI/2;}
    for(const k of [-1.9,1.9])box(g,1.8,.09,.1,trim,0,.52,k);solids.push({x,z,w:2,d:4});return g;
  }
  parked(3.7,24,0x637b90);parked(-3.8,-11,0x84495c);parked(garage.x,garage.z+3,0xd5b83d);
  function npc(name,x,z,shirt,skin=0xd5a18b,scale=1){
    const root=new T.Group();root.position.set(x,0,z);root.scale.setScalar(scale);town.add(root);
    const trunk=new T.Group();root.add(trunk);
    ell(trunk,0,1.14,0,.245,.38,.15,m(shirt));ell(trunk,0,1.65,0,.15,.21,.145,m(skin));ell(trunk,0,1.8,-.015,.155,.085,.14,m(0x39312e));
    const legs=[],arms=[];
    for(const s of [-1,1]){
      const leg=new T.Group();leg.position.set(s*.12,.82,0);root.add(leg);ell(leg,0,-.28,0,.092,.30,.10,dark);box(leg,.18,.13,.27,dark,0,-.74,.045);legs.push(leg);
      const arm=new T.Group();arm.position.set(s*.24,1.4,0);trunk.add(arm);ell(arm,0,-.21,0,.095,.23,.09,m(shirt));ell(arm,0,-.45,0,.074,.13,.075,m(skin));arms.push(arm);
    }
    const a={name,root,trunk,legs,arms,baseX:x,baseZ:z};actors.push(a);return a;
  }
  const chief=npc('Chief Rollins',police.x-3.1,police.z,0x35668e);
  const clerk=npc('Barney White',hotel.x+3,hotel.z-.8,0xb1b0b6);
  const cook=npc('Café cook',cafe.x+3.3,cafe.z,0xe2ded3);
  const mechanic=npc('Garage mechanic',garage.x-2.5,garage.z-1.9,0x5e7541);
  npc('Resident',-7.5,1,0x968064);npc('Resident',7.5,-18,0x627781);npc('Resident',-7.5,32,0x805a5e);
  const child=npc('Watching child',7.5,8,0xd8bf62,0xdbad91,.62);
  const dog=new T.Group();town.add(dog);dog.visible=false;
  ell(dog,0,.48,0,.22,.24,.53,m(0x9b774c));ell(dog,0,.61,-.51,.19,.21,.24,m(0x9b774c));ell(dog,0,.51,-.71,.13,.11,.17,m(0x6b5340));
  const dogLegs=[];for(const x of [-.15,.15])for(const z of [-.34,.34]){const l=new T.Group();l.position.set(x,.41,z);dog.add(l);ell(l,0,-.18,0,.085,.225,.075,m(0x9b774c));dogLegs.push(l);}
  for(const x of [-.13,.13])ell(dog,x,.61,-.5,.07,.16,.09,m(0x765537));
  const tail=ell(dog,0,.61,.56,.06,.065,.33,m(0x9b774c));tail.rotation.x=-.6;
  const dialog=document.createElement('section');dialog.id='townDialogue';dialog.hidden=true;dialog.style.cssText='position:fixed;z-index:30;left:50%;bottom:24%;transform:translateX(-50%);width:min(550px,90vw);background:#172537f5;color:#eee;border:2px solid #e9c88c;border-radius:10px;padding:14px;box-shadow:0 10px 30px #0008';document.body.append(dialog);
  let beat=0, responseOpen=false, selected=0, lastNav=0, lastConfirm=false, morph=-1, lastHint='', finish=false;
  const events=[
    {name:'Police station',page:'07–08',actor:chief,x:police.x-0.4,z:police.z,objective:'Meet Chief Rollins at the police station.',speech:'You crossed a private fence. Why are you in King’s Crossing?',choices:[['Explain the breakdown','Rollins offers to recover the roadster and sends you to the hotel.'],['Ask about the crop','Rollins changes the subject. He offers to recover your car and tells you to check into the hotel.']]},
    {name:'Hotel register',page:'09',actor:clerk,x:hotel.x+0.65,z:hotel.z-.8,objective:'Walk across the street to Lord’s Hotel and register.',speech:'A room is available. Sign the register and we can settle the bill later.',choices:[['Ask about food','The hotel kitchen is closed. He suggests the café down the road.'],['Read the register','The last guest signed in more than five years ago. The clerk directs you to the café.']]},
    {name:'The café',page:'10–11',actor:cook,x:cafe.x+.85,z:cafe.z+2.4,objective:'Visit the café. Someone is watching from the sidewalk.',speech:'We have eggs, toast and milk. The menu is out of date.',choices:[['Order eggs and water','No meat is available. The cook insists the town has plenty of milk.'],['Ask about the strange menu','The cook avoids the question and asks again if you want milk.']]},
    {name:'Garage',page:'11',actor:mechanic,x:garage.x-1.0,z:garage.z-1.9,objective:'Find your recovered roadster at the garage.',speech:'The fuel pump is broken. I can’t get the part today.',choices:[['Ask for a repair estimate','He tells you to come back tomorrow.'],['Ask for a way out of town','The mechanic repeats that the car will not be ready until tomorrow.']]},
    {name:'Return to the hotel',page:'11',actor:clerk,x:hotel.x+.65,z:hotel.z-.8,objective:'Return to the hotel. Find somewhere to rest.',speech:'Your room is ready.',choices:[['Check in for the night','You have a room, but the town’s behavior has left you uneasy.']]}
  ];
  const marker=new T.Group();town.add(marker);
  const ring=place(marker,new T.TorusGeometry(.65,.065,8,32),new T.MeshBasicMaterial({color:0xf4ca73}),0,.15,0);ring.rotation.x=-Math.PI/2;
  const markerGem=place(marker,new T.OctahedronGeometry(.18),new T.MeshBasicMaterial({color:0xffdf9e}),0,1.8,0);
  function objective(){const e=events[beat];marker.visible=!!e; if(e)marker.position.set(e.x,0,e.z);onUpdate(beat,events.length,e?.objective||'King’s Crossing remains open for exploration. Chapter 3 is the next planned story section.',e?.page||'11');}
  function choose(i){if(!responseOpen)return;const e=events[beat];const c=e.choices[i];if(!c)return;dialog.hidden=true;responseOpen=false;beat++;onResponse?.(c[1]);if(beat===2)morph=0;if(beat===events.length){finish=true;onFinish();}objective();}
  function open(){if(responseOpen||finish)return;const e=events[beat];responseOpen=true;selected=0;dialog.replaceChildren();const heading=document.createElement('strong'),p=document.createElement('p');heading.textContent=e.actor.name+' · PAGE '+e.page;p.textContent=e.speech;dialog.append(heading,p);e.choices.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c[0];b.style.cssText='display:block;width:100%;margin-top:8px;padding:10px';b.onclick=()=>choose(i);dialog.append(b)});dialog.hidden=false;drawChoice();}
  function drawChoice(){[...dialog.querySelectorAll('button')].forEach((b,i)=>{b.style.borderColor=i===selected?'#f6d287':'#ffffff60';b.style.background=i===selected?'#4b637b':'#253e58'});}
  function update(dt,t,interactEdge,pad,keys){
    for(const it of interiors){const inside=Math.abs(player.position.x-it.x)<it.d/2+.2&&Math.abs(player.position.z-it.z)<it.w/2;it.roofGroup.visible=!inside;it.frontWalls.forEach(w=>w.visible=!inside);}
    for(const a of actors){const delta=player.position.clone().sub(a.root.position);if(delta.length()<8)a.root.rotation.y=Math.atan2(delta.x,delta.z);a.trunk.rotation.z=Math.sin(t*.001+(a.baseX+a.baseZ))*.018;a.trunk.position.y=Math.sin(t*.002)*.007;}
    if(morph>=0){if(morph>0||Math.hypot(player.position.x-child.root.position.x,player.position.z-child.root.position.z)<11)morph+=dt;if(morph<1.1){child.root.scale.setScalar(.62*(1-.55*morph));child.root.rotation.x=morph*.55;}else if(!dog.visible){dog.position.copy(child.root.position);child.root.visible=false;dog.visible=true;}if(dog.visible){const d=player.position.clone().sub(dog.position);d.y=0;if(d.length()>3.5){const distance=d.length();dog.position.addScaledVector(d.normalize(),Math.min(2.25*dt,distance-3.5));dog.rotation.y=Math.atan2(-d.x,-d.z);}for(let i=0;i<dogLegs.length;i++)dogLegs[i].rotation.x=Math.sin(t*.008+i*Math.PI)*.35;tail.rotation.z=Math.sin(t*.006)*.2;}}
    markerGem.rotation.y+=dt;markerGem.position.y=1.65+Math.sin(t*.003)*.2;
    if(responseOpen){const nav=keys.has('ArrowDown')||pad?.buttons[13]?.pressed?1:keys.has('ArrowUp')||pad?.buttons[12]?.pressed?-1:0;if(nav&&!lastNav){selected=(selected+nav+events[beat].choices.length)%events[beat].choices.length;drawChoice();}lastNav=nav;if(interactEdge&&lastConfirm===false)choose(selected);lastConfirm=interactEdge;return '';}
    lastConfirm=false;const e=events[beat];if(!e)return '';const dist=Math.hypot(player.position.x-e.x,player.position.z-e.z);if(dist<2.15){if(interactEdge)open();return 'E / X · '+e.name;}return '';
  }
  player.position.set(-7.4,0,14);player.rotation.y=Math.PI/2;
  objective();
  return {fits,update,get talking(){return responseOpen},get beat(){return beat},get finished(){return finish},get target(){return events[beat]},town};
}
