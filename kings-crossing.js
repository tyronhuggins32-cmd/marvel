import {buildTrafficVehicle,buildSharonRoadster,PERIOD_TRAFFIC} from './vehicle-models.js?v=156';
import {steerBody,clearMotion} from './movement-physics.js?v=156';
import {createAdvancedNPCBehavior} from './advanced-npc-behavior.js?v=156';
// Annual 17, pp. 7–11. Original playable interpretation of the reference panels.
// No comic art embedded. Town streets and interiors use the same camera/rig as Stranded.
export function createKingsCrossing(T, scene, {player, mobile, onUpdate, onFinish, onResponse, onPart3, onMood}) {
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
    const garageCar=color===0xd5b83d,g=garageCar?buildSharonRoadster(T,color,{hoodOpen:false}):buildTrafficVehicle(T,PERIOD_TRAFFIC[color===0x84495c?2:1],color);
    town.add(g);g.position.set(x,0,z);g.scale.set(garageCar?.80:.82,.82,garageCar?.89:.79);solids.push({x,z,w:2,d:4});return g;
  }
  parked(3.7,24,0x637b90);parked(-3.8,-11,0x84495c);parked(garage.x,garage.z+3,0xd5b83d);
  // Continuous silhouette mesh for town civilians, with rigged limbs and different
  // hairstyles/uniform details drawn from Annual 17 pp.7–11.
  function profile(parent,rings,mat,segments=22){
    const v=[],idx=[];for(const [y,rx,rz,cx=0,cz=0] of rings)for(let i=0;i<segments;i++){const a=i/segments*Math.PI*2;v.push(cx+Math.cos(a)*rx,y,cz+Math.sin(a)*rz)}
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<segments;i++){const a=j*segments+i,b=j*segments+(i+1)%segments,c=a+segments,d=b+segments;idx.push(a,c,b,b,c,d);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();const o=new T.Mesh(geo,mat);o.castShadow=!mobile;o.receiveShadow=true;parent.add(o);return o;
  }
  function npc(name,x,z,shirt,skin=0xd5a18b,scale=1){
    const root=new T.Group();root.position.set(x,0,z);root.scale.setScalar(scale);town.add(root);
    const trunk=new T.Group();root.add(trunk);const cloth=m(shirt),sk=m(skin),hair=m(name==='Chief Rollins'?0x978377:0x302c29),slacks=m(name==='Chief Rollins'?0x2c536e:0x45464a);
    profile(trunk,[[.79,.14,.095],[.86,.18,.12],[1.0,.17,.12],[1.16,.21,.14],[1.31,.24,.137],[1.40,.22,.11],[1.49,.075,.075]],cloth,24);
    profile(trunk,[[1.42,.071,.069],[1.52,.065,.065]],sk,18);
    const head=new T.Group();head.position.y=1.65;trunk.add(head);
    profile(head,[[-.145,.047,.055,0,.025],[-.113,.077,.072,0,.015],[-.07,.10,.092],[.015,.112,.102],[.078,.105,.095],[.133,.076,.070],[.16,.005,.005]],sk,28);
    for(const side of [-1,1]){
      ell(head,side*.108,-.015,0,.017,.030,.022,sk);
      ell(head,side*.043,.023,.096,.021,.008,.006,cream);
      ell(head,side*.043,.022,.101,.007,.007,.003,dark);
      ell(head,side*.043,.047,.096,.024,.006,.003,hair);
    }
    ell(head,0,-.018,.104,.018,.028,.022,sk);ell(head,0,-.071,.086,.032,.006,.005,m(0x854f47));
    if(name==='Chief Rollins'){for(const side of [-1,1])ell(head,side*.096,.047,-.024,.025,.065,.079,hair);}
    else if(name==='Café cook'){profile(head,[[.118,.105,.09],[.152,.118,.108],[.23,.12,.103],[.25,.025,.025]],cream,24);}
    else {profile(head,[[.052,.113,.101,0,-.012],[.105,.117,.110,0,-.018],[.154,.093,.094,0,-.02],[.174,.041,.041,0,-.018],[.18,.002,.002]],hair,24);if(name==='Barney White')ell(head,.026,.113,.052,.09,.049,.053,m(0x45494b));}
    if(name==='Chief Rollins'){for(const side of [-1,1])box(trunk,.13,.026,.10,trim,side*.16,1.405,.008);box(trunk,.048,.055,.012,m(0xd7bf77),-.12,1.27,.145);}
    if(name==='Barney White'){box(trunk,.16,.42,.012,cream,0,1.26,.14);box(trunk,.045,.24,.014,dark,0,1.30,.154);}
    if(name==='Café cook')box(trunk,.31,.52,.025,cream,0,1.08,.142);
    if(name==='Garage mechanic'){for(const side of [-1,1])box(trunk,.14,.095,.017,m(0x40593b),side*.105,1.23,.146);}
    for(let j=0;j<3;j++)ell(trunk,0,1.10+j*.10,.145,.010,.010,.004,dark);
    const legs=[],arms=[];
    for(const side of [-1,1]){
      const leg=new T.Group();leg.position.set(side*.096,.83,0);root.add(leg);
      profile(leg,[[-.73,.057,.059],[-.64,.064,.068],[-.44,.071,.072],[-.30,.087,.09],[-.12,.10,.10],[.03,.10,.095]],slacks,20);
      profile(leg,[[-.83,.065,.105,0,.03],[-.79,.073,.113,0,.028],[-.73,.065,.066,0,0]],dark,20);legs.push(leg);
      const arm=new T.Group();arm.position.set(side*.222,1.36,0);trunk.add(arm);
      profile(arm,[[-.28,.055,.055],[-.14,.073,.074],[-.01,.081,.077],[.04,.054,.052]],cloth,20);
      profile(arm,[[-.51,.041,.044],[-.43,.049,.049],[-.29,.055,.059]],name==='Café cook'?sk:cloth,20);
      profile(arm,[[-.59,.037,.029],[-.55,.048,.035],[-.50,.041,.044]],sk,16);
      arm.rotation.z=side*.10;arms.push(arm);
    }
    const a={name,root,trunk,legs,arms,head,baseX:x,baseZ:z};actors.push(a);return a;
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
  // Part 3, pages 12–18: the hotel room is a separate interior reached by a brief
  // story transition; the street and its existing landmarks remain the same map.
  const room={x:33,z:13};
  box(town,8,.14,7,floor,room.x,.05,room.z);
  wall(8,2.9,.18,m(0x607b77),room.x,1.45,room.z-3.5);
  wall(.18,2.9,7,m(0x607b77),room.x-4,1.45,room.z);
  wall(.18,2.9,7,m(0x607b77),room.x+4,1.45,room.z);
  // A low cutaway front retains the player's collision boundary while allowing the camera through.
  wall(8,.35,.18,m(0x607b77),room.x,.18,room.z+3.5);
  const bedX=room.x-2.0,bedZ=room.z-.9;
  box(town,1.75,.32,2.9,wood,bedX,.23,bedZ);
  box(town,1.68,.26,2.78,m(0xc6d3cd),bedX,.52,bedZ);
  box(town,1.70,.13,1.85,m(0x486b58),bedX,.72,bedZ+.35);
  box(town,.70,.11,.47,cream,bedX,.73,bedZ-1);
  const bedside=box(town,.73,.72,.72,wood,room.x-3.0,.37,room.z+1.25);
  for(let j=0;j<2;j++)box(town,.75,.025,.04,trim,room.x-3.0,.29+j*.22,room.z+1.63);
  box(town,.10,.38,.1,trim,room.x-3,.91,room.z+1.25);
  place(town,new T.CylinderGeometry(.16,.31,.28,14),cream,room.x-3,1.16,room.z+1.25);
  const telephoneDesk=box(town,.65,.69,.74,wood,room.x+2.6,.36,room.z-.9);
  box(town,.41,.16,.29,dark,room.x+2.6,.80,room.z-.9);
  box(town,.43,.07,.09,m(0x334651),room.x+2.6,.92,room.z-.94);
  box(town,.03,1.55,1.3,glass,room.x+3.89,1.78,room.z+.5);
  solids.push({x:bedX,z:bedZ,w:1.75,d:2.9},{x:bedside.position.x,z:bedside.position.z,w:.73,d:.72},{x:telephoneDesk.position.x,z:telephoneDesk.position.z,w:.65,d:.74});
  const phoneX=7.7,phoneZ=-61.5,booth=new T.Group();town.add(booth);booth.position.set(phoneX,0,phoneZ);
  const glassTrans=new T.MeshStandardMaterial({color:0x9ad5e0,roughness:.22,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide});
  box(booth,1.55,.12,1.55,trim,0,.1,0);box(booth,1.62,.18,1.62,trim,0,2.47,0);
  for(const x of [-.73,.73])for(const z of [-.73,.73])box(booth,.08,2.4,.08,wood,x,1.25,z);
  for(const x of [-.72,.72]){box(booth,.02,1.7,1.4,glassTrans,x,1.42,0);for(const y of [.63,1.45,2.26])box(booth,.07,.07,1.5,wood,x,y,0);}
  box(booth,1.48,1.7,.02,glassTrans,0,1.42,-.72);box(booth,1.52,.1,.09,wood,0,1.45,-.72);
  box(booth,.46,.75,.18,dark,0,1.31,-.58);
  const dial=place(booth,new T.CylinderGeometry(.12,.12,.016,16),cream,0,1.36,-.47);dial.rotation.x=Math.PI/2;
  box(booth,.10,.42,.11,trim,-.28,1.36,-.47);
  textSign('TELEPHONE',1.42,.32,'#3b4851','#ffe4a2',phoneX,2.27,phoneZ+.78);
  // Animated surreal foliage is a fictional visual event, never a real-world hazard.
  const vines=new T.Group();booth.add(vines);vines.visible=false;
  const vineGreen=m(0x34664d),tips=m(0x52835d);
  for(let j=0;j<9;j++){
   const x=(j%3-1)*.6,z=.65-((j/3)|0)*.72;
   const curve=new T.CatmullRomCurve3([new T.Vector3(x,0,z),new T.Vector3(x+.3,.7,z-.1),new T.Vector3(x-.16,1.3,z+.18),new T.Vector3(x+.4,2.2,z)]);
   const strand=new T.Mesh(new T.TubeGeometry(curve,18,.026,7,false),vineGreen);vines.add(strand);
   for(let k=1;k<=4;k++){const at=curve.getPoint(k/5);ell(vines,at.x+.05,at.y,at.z,.065,.045,.11,tips);}
  }
  const crowd=[];for(let i=0;i<(mobile?6:10);i++){const person=npc('Silent resident',-5+(i%5)*2.3,43+Math.floor(i/5)*2.0,[0x786f63,0x546f70,0x6e6476,0x416577][i%4]);person.root.visible=false;crowd.push(person);}
  function moveTo(x,z,angle=0){player.position.set(x,0,z);player.rotation.y=angle;clearMotion(player);}
  const npcBehavior=createAdvancedNPCBehavior({actors,player,canOccupy:(x,z)=>fits(x,z,.24),onStateChange:(actor,from,to)=>{actor.root.userData.npcState=to;},onSignal:(type,x,z)=>{town.userData.lastNPCSignal={type,x,z,time:performance.now()};}});
  const dialog=document.createElement('section');dialog.id='townDialogue';dialog.hidden=true;dialog.style.cssText='position:fixed;z-index:30;left:50%;bottom:24%;transform:translateX(-50%);width:min(550px,90vw);background:#172537f5;color:#eee;border:2px solid #e9c88c;border-radius:10px;padding:14px;box-shadow:0 10px 30px #0008';document.body.append(dialog);
  let beat=0, responseOpen=false, selected=0, lastNav=0, lastConfirm=false, morph=-1, finish=false,night=false,part3=false;
  const events=[
    {name:'Police station',page:'07–08',actor:chief,x:police.x-0.4,z:police.z,objective:'Meet Chief Rollins at the police station.',speech:'You crossed a private fence. Why are you in King’s Crossing?',choices:[['Explain the breakdown','Rollins offers to recover the roadster and sends you to the hotel.'],['Ask about the crop','Rollins changes the subject. He offers to recover your car and tells you to check into the hotel.']]},
    {name:'Hotel register',page:'09',actor:clerk,x:hotel.x+0.65,z:hotel.z-.8,objective:'Walk across the street to Lord’s Hotel and register.',speech:'A room is available. Sign the register and we can settle the bill later.',choices:[['Ask about food','The hotel kitchen is closed. He suggests the café down the road.'],['Read the register','The last guest signed in more than five years ago. The clerk directs you to the café.']]},
    {name:'The café',page:'10–11',actor:cook,x:cafe.x+.85,z:cafe.z+2.4,objective:'Visit the café. Someone is watching from the sidewalk.',speech:'We have eggs, toast and milk. The menu is out of date.',choices:[['Order eggs and water','No meat is available. The cook insists the town has plenty of milk.'],['Ask about the strange menu','The cook avoids the question and asks again if you want milk.']]},
    {name:'Garage',page:'11',actor:mechanic,x:garage.x-1.0,z:garage.z-1.9,objective:'Find your recovered roadster at the garage.',speech:'The fuel pump is broken. I can’t get the part today.',choices:[['Ask for a repair estimate','He tells you to come back tomorrow.'],['Ask for a way out of town','The mechanic repeats that the car will not be ready until tomorrow.']]},
     {name:'Return to the hotel',page:'11',actor:clerk,x:hotel.x+.65,z:hotel.z-.8,objective:'Return to the hotel. Find somewhere to rest.',speech:'Your room is ready.',choices:[['Check in for the night','You have a room, but the town’s behavior has left you uneasy.']],after(){part3=true;night=true;onPart3?.();onMood?.('night');moveTo(room.x,room.z+1.2,0);}},
    {name:'Nightmare',page:'12',actor:{name:'Sharon'},x:room.x-.2,z:room.z-.2,objective:'Something is wrong. Approach the bed and try to rest.',speech:'An unsettling dream leaves Sharon feeling weak. The empty hotel is eerily quiet.',choices:[['Get up and look around','Morning eventually comes. You need to check on the car.']],after(){night=false;onMood?.('day');moveTo(7.3,14,Math.PI);}},
    {name:'Closed garage',page:'12–13',actor:{name:'Garage notice'},x:-8.0,z:-28.7,objective:'Return to the garage to collect the roadster.',speech:'A sign says the garage is closed. The street is almost empty.',choices:[['Read the sign','The mechanic will not return today. Ask Chief Rollins for help.']]},
    {name:'Police station',page:'13',actor:chief,x:police.x-.4,z:police.z,objective:'Ask Chief Rollins about leaving town.',speech:'The Chief claims his own vehicle is unavailable and tells you to stay patient.',choices:[['Ask him to arrange transport','The Chief offers no practical help. You need to call Julie.']],after(){onMood?.('night');night=true;moveTo(room.x,room.z+1.2,0);}},
    {name:'Hotel telephone',page:'14',actor:{name:'Julie Angel'},x:room.x+1.5,z:room.z-.9,objective:'Call Julie Angel from the hotel room.',speech:'Julie answers in New York. Sharon tries to explain the breakdown and the strange town, but the connection falters.',choices:[['Ask Julie for help','The line suddenly goes quiet. Sharon is alone again.']],after(){moveTo(7.4,hotel.z-1.5,0);crowd.forEach((a,i)=>{a.root.visible=true;a.root.position.set(-4+(i%5)*1.9,0,hotel.z+6+Math.floor(i/5)*2);});}},
    {name:'Empty main street',page:'15–16',actor:{name:'Sharon'},x:0,z:-42,objective:'Follow Main Street toward the outskirts. The silent townspeople are gathering.',speech:'The streets feel strangely still. Behind Sharon, the crowd advances in an unsettling, shared rhythm.',choices:[['Keep going toward the roadside','A light reveals a public telephone booth farther along the road.']]},
    {name:'Public telephone',page:'17–18',actor:{name:'Baxter Building operator'},x:phoneX,z:phoneZ+1.2,objective:'Reach the illuminated public telephone and contact the Fantastic Four.',speech:'The Baxter Building answers. Sharon describes the emergency as strange plants begin moving around the booth.',choices:[['Give the operator the town name','The operator promises to alert the Fantastic Four. The phone slips from Sharon’s hand as the line cuts out.']],after(){vines.visible=true;dog.visible=false;crowd.forEach(a=>a.root.visible=false);}}

  ];
  const marker=new T.Group();town.add(marker);
  const ring=place(marker,new T.TorusGeometry(.65,.065,8,32),new T.MeshBasicMaterial({color:0xf4ca73}),0,.15,0);ring.rotation.x=-Math.PI/2;
  const markerGem=place(marker,new T.OctahedronGeometry(.18),new T.MeshBasicMaterial({color:0xffdf9e}),0,1.8,0);
  function objective(){const e=events[beat],part=beat>=5?3:2,begin=part===3?5:0,total=part===3?events.length-5:5;marker.visible=!!e;if(e)marker.position.set(e.x,0,e.z);onUpdate(Math.min(total,beat-begin),total,e?.objective||'Chapter One · Part 3 complete. The Fantastic Four have received Sharon’s message.',e?.page||'18',part);}
  function choose(i){if(!responseOpen)return;const e=events[beat];const c=e.choices[i];if(!c)return;dialog.hidden=true;responseOpen=false;beat++;e.after?.();onResponse?.(c[1]);if(beat===2)morph=0;if(beat===events.length){finish=true;onFinish();}objective();}
  function open(){if(responseOpen||finish)return;const e=events[beat];responseOpen=true;selected=0;dialog.replaceChildren();const heading=document.createElement('strong'),p=document.createElement('p');heading.textContent=e.actor.name+' · PAGE '+e.page;p.textContent=e.speech;dialog.append(heading,p);e.choices.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c[0];b.style.cssText='display:block;width:100%;margin-top:8px;padding:10px';b.onclick=()=>choose(i);dialog.append(b)});dialog.hidden=false;drawChoice();}
  function drawChoice(){[...dialog.querySelectorAll('button')].forEach((b,i)=>{b.style.borderColor=i===selected?'#f6d287':'#ffffff60';b.style.background=i===selected?'#4b637b':'#253e58'});}
  function update(dt,t,interactEdge,pad,keys){
    npcBehavior.update(dt,t);
    for(const it of interiors){const inside=Math.abs(player.position.x-it.x)<it.d/2+.2&&Math.abs(player.position.z-it.z)<it.w/2;it.roofGroup.visible=!inside;it.frontWalls.forEach(w=>w.visible=!inside);}
    for(const a of actors){const delta=player.position.clone().sub(a.root.position);if(delta.length()<8)a.root.rotation.y=Math.atan2(delta.x,delta.z);a.trunk.rotation.z=Math.sin(t*.001+(a.baseX+a.baseZ))*.018;a.trunk.position.y=Math.sin(t*.002)*.007;}
    if(morph>=0){if(morph>0||Math.hypot(player.position.x-child.root.position.x,player.position.z-child.root.position.z)<11)morph+=dt;if(morph<1.1){child.root.scale.setScalar(.62*(1-.55*morph));child.root.rotation.x=morph*.55;}else if(!dog.visible){dog.position.copy(child.root.position);child.root.visible=false;dog.visible=true;}if(dog.visible){const d=player.position.clone().sub(dog.position);d.y=0;{steerBody(dog,dt,player.position.x,player.position.z,2.25,3.5,(x,z)=>fits(x,z,.16),{acceleration:6,braking:8,facingOffset:Math.PI});}for(let i=0;i<dogLegs.length;i++)dogLegs[i].rotation.x=Math.sin(t*.008+i*Math.PI)*.35;tail.rotation.z=Math.sin(t*.006)*.2;}}
    if(beat===9||beat===10){for(let i=0;i<crowd.length;i++){const a=crowd[i],motion=steerBody(a.root,dt,player.position.x,player.position.z,1.45+(i%3)*.1,5.5,(x,z)=>fits(x,z,.22),{acceleration:2.8,braking:5.4});a.phase=(a.phase||0)+motion.speed*dt*5.7;for(let j=0;j<2;j++){const phase=a.phase+j*Math.PI;a.legs[j].rotation.x=Math.sin(phase)*.28*Math.min(1,motion.speed);a.arms[j].rotation.x=-Math.sin(phase)*.18*Math.min(1,motion.speed);}}}
    if(vines.visible)vines.rotation.z=Math.sin(t*.002)*.042;
    markerGem.rotation.y+=dt;markerGem.position.y=1.65+Math.sin(t*.003)*.2;
    if(responseOpen){const nav=keys.has('ArrowDown')||pad?.buttons[13]?.pressed?1:keys.has('ArrowUp')||pad?.buttons[12]?.pressed?-1:0;if(nav&&!lastNav){selected=(selected+nav+events[beat].choices.length)%events[beat].choices.length;drawChoice();}lastNav=nav;if(interactEdge&&lastConfirm===false)choose(selected);lastConfirm=interactEdge;return '';}
    lastConfirm=false;const e=events[beat];if(!e)return '';const dist=Math.hypot(player.position.x-e.x,player.position.z-e.z);if(dist<2.15){if(interactEdge)open();return 'E / X · '+e.name;}return '';
  }
  // Static architecture is batched by material and nearby block, retaining UVs.
  // Do not batch facade cutaways, signage, cars or articulated actors.
  function batchArchitecture(){
    const excluded=new Set(interiors.flatMap(it=>it.frontWalls)),parts=new Map();
    for(const o of town.children){if(!o.isMesh||excluded.has(o)||!o.visible||Array.isArray(o.material)||o.material.transparent||o.material.isMeshBasicMaterial)continue;
      const key=o.material.uuid+':'+Math.floor(o.position.x/22)+':'+Math.floor(o.position.z/22);let list=parts.get(key);if(!list)parts.set(key,list=[]);list.push(o);
    }
    for(const list of parts.values()){
      if(list.length<3)continue;const pos=[],norm=[],uv=[];
      for(const o of list){o.updateMatrix();const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrix);if(!geo.attributes.normal)geo.computeVertexNormals();const p=geo.attributes.position.array,n=geo.attributes.normal.array,u=geo.attributes.uv?.array;for(let j=0;j<p.length;j++){pos.push(p[j]);norm.push(n[j]);}if(u){for(const value of u)uv.push(value)}else for(let j=0;j<p.length/3;j++)uv.push(0,0);geo.dispose();town.remove(o);}
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeBoundingSphere();const mesh=new T.Mesh(geo,list[0].material);mesh.castShadow=!mobile;mesh.receiveShadow=true;town.add(mesh);
    }
  }
  batchArchitecture();
  player.position.set(-7.4,0,14);player.rotation.y=Math.PI/2;
  objective();
  return {fits,update,npcBehavior,get talking(){return responseOpen},get beat(){return beat},get finished(){return finish},get part(){return beat>=5?3:2},get target(){return events[beat]},town};
}
