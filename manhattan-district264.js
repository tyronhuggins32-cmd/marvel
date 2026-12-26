// Original, 1980s-inspired neighborhood kit. Each building is composed of
// several real floor plates rather than a single mass with applied wallpaper.
// All playable collision is represented by axis-aligned solid sections.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const CITY_STREETS264=Object.freeze({
 avenues:Object.freeze([{x:-100,w:6},{x:-82,w:5.8},{x:-64,w:4},{x:-49.5,w:4.6},{x:-34.5,w:4.6},{x:0,w:21},{x:34.5,w:4.6},{x:49.5,w:4.6},{x:64,w:4}]),
 cross:Object.freeze([{z:-100,w:6},{z:-81,w:5.5},{z:-62,w:5.5},{z:-37.5,w:5.5},{z:-16.5,w:5.5},{z:6,w:6},{z:31,w:6.3},{z:61.5,w:5.5},{z:81,w:5.5},{z:100,w:6}])
});
export const CITY_ZONES264=Object.freeze([
 ['deco','loft','hotel','civic','modern'],
 ['factory','brownstone','hotel','loft','deco'],
 ['loft','brownstone','theater','julie','civic'],
 ['modern','baxter','theater','hotel','loft'],
 ['deco','hotel','brownstone','factory','modern'],
 ['civic','modern','deco','loft','hotel']
]);
const xs=[-57,-42,-24,24,42,57],zs=[-49,-26,-6,18,44];
// Route clearance is geometric, not simply lower buildings chosen at random.
function roofLimit(box,anchors){
 let maximum=53;
 const points=[anchors.spawn,...anchors.sky,anchors.exit];
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j];let lo=0,hi=1;
  for(const [p,q,c,w] of [[a.x,b.x,box.x,box.w],[a.z,b.z,box.z,box.d]]){
   const r=w/2+1.0,v=q-p;
   if(Math.abs(v)<1e-9){if(Math.abs(p-c)>r){lo=2;break;}continue;}
   const l=(c-r-p)/v,h=(c+r-p)/v;
   lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h));if(lo>hi)break;
  }
  if(lo<=hi&&lo<=1&&hi>=0){
   maximum=Math.min(maximum,a.y+(b.y-a.y)*lo-1.05,a.y+(b.y-a.y)*hi-1.05);
  }
 }
 return Math.max(3,maximum);
}
export function cityPlan264(anchors){
 const out=[];
 for(let col=0;col<xs.length;col++)for(let row=0;row<zs.length;row++){
  const kind=CITY_ZONES264[col][row];if(kind==='julie'||kind==='baxter')continue;
  const outer=col===0||col===5,mid=col===1||col===4;
  const x=xs[col],z=zs[row],key=col*5+row,sign=x<0?1:-1;
  const w=outer?9.1:mid?9.0:13.4, d=kind==='civic'?13.0:kind==='theater'?14.6:15.0;
  const p={x,z,w,d,key,kind,sign,sections:[]};
  const target=(baseY,hw,hd,ox,oz,desired,role)=>{
   const b={x:x+ox,z:z+oz,w:hw,d:hd,baseY,role};
   const top=Math.min(baseY+desired,roofLimit(b,anchors));
   if(top-baseY<1.05)return baseY;
   p.sections.push({...b,h:top-baseY,top});
   return top;
  };
  // The outer districts are taller, the central story avenue is carefully
  // stepped down wherever Johnny's existing landmark ring route passes.
  if(kind==='deco'){
   let y=target(0,w,d,.0,0,outer?12:10,'stone podium');
   y=target(y,w*.78,d*.77,-sign*.36,.16,outer?21:17,'fluted shaft');
   y=target(y,w*.58,d*.55,-sign*.18,-.50,outer?9:7,'stepped crown');
   target(y,w*.29,d*.31,-sign*.18,-.50,4.4,'lantern crown');
  }else if(kind==='modern'){
   let y=target(0,w,d,0,0,5.75,'recessed glass lobby');
   y=target(y,w*.68,d*.88,-sign*w*.11,.15,outer?33:27,'curtain wall');
   y=target(y,w*.51,d*.68,-sign*w*.13,.15,6.3,'mechanical mezzanine');
   target(y,w*.42,d*.46,-sign*w*.12,.15,3.6,'glass crown');
  }else if(kind==='hotel'){
   let y=target(0,w,d,0,0,6.0,'hotel entry');
   y=target(y,w*.93,d*.87,0,-.14,outer?19:mid?18:13,'guest floors');
   y=target(y,w*.70,d*.63,-sign*w*.07,-.40,7.0,'terraced penthouse');
   target(y,w*.38,d*.52,sign*w*.14,-.40,3.0,'roof pavilion');
  }else if(kind==='brownstone'){
   const base=target(0,w,d,0,0,3.4,'shared rowhouse plinth');
   for(let i=0;i<3;i++){
    const roomy=d/3-.12,offset=-d/2+(i+.5)*d/3;
    let y=target(base,w*(.86+(i%2)*.09),roomy,-sign*.1,offset,[7.8,10.6,8.7][i],'rowhouse '+(i+1));
    target(y,w*.46,roomy*.72,sign*w*.17,offset,.95+i*.27+.68,'rowhouse roof');
   }
  }else if(kind==='factory'){
   const y=target(0,w,d,0,0,8.4,'brick industrial hall');
   target(y,w*.43,d*.79,-sign*w*.22,.06,4.6,'loft machinery wing');
   target(y,w*.22,d*.22,sign*w*.25,-d*.30,6.5,'industrial stair tower');
  }else if(kind==='theater'){
   const y=target(0,w,d,0,0,6.6,'theater promenade');
   target(y,w*.76,d*.66,-sign*w*.06,-d*.09,7.1,'auditorium fly tower');
   target(y,w*.26,d*.24,sign*w*.25,d*.28,5.5,'theater marquee tower');
  }else if(kind==='civic'){
   const y=target(0,w,d,0,0,6.7,'civic portico base');
   const up=target(y,w*.82,d*.77,0,-.3,9.3,'limestone hall');
   target(up,w*.53,d*.55,0,-.3,4.6,'civic attic');
  }else{
   let y=target(0,w,d,0,0,6.9,'cast iron retail arcade');
   y=target(y,w*.89,d*.9,0,.1,outer?15.4:mid?13.1:9.8,'cast iron loft floors');
   target(y,w*.57,d*.45,-sign*w*.12,-d*.12,3.6,'loft studio pavilion');
  }
  if(!p.sections.length)throw Error('City lot blocked: '+key);
  out.push(p);
 }
 // The surrounding playable district continues the street grid; a second
 // row of varied towers and commercial blocks extends to the riverfront.
 const peripheral=[];
 for(const x of [-91,-73])for(const z of zs)peripheral.push([x,z]);
 for(const z of [-71.6,71.5])for(const x of xs)peripheral.push([x,z]);
 const kinds=['hotel','modern','loft','deco','factory','civic','brownstone','theater'];
 peripheral.forEach(([x,z],i)=>{
  const kind=kinds[(i*5+3)%kinds.length],sign=x<0?1:-1,w=x<-65?10.4:Math.abs(x)===24?13.4:9.0,d=13.2,key=30+i;
  const p={x,z,w,d,key,kind,sign,extra:true,sections:[]};
  const add=(baseY,ww,dd,ox,oz,h,role)=>{p.sections.push({x:x+ox,z:z+oz,w:ww,d:dd,baseY,h,top:baseY+h,role});return baseY+h;};
  let y=add(0,w,d,0,0,5.9,'street-level podium');
  y=add(y,w*(kind==='modern'?.68:.88),d*.82,-sign*w*.055,0,kind==='modern'?26:kind==='deco'?23:12+(i%4)*3,'district tower');
  y=add(y,w*.55,d*.54,-sign*w*.10,-d*.08,kind==='deco'?8.5:4.2,'upper setback');
  if(kind==='deco'||kind==='modern')add(y,w*.29,d*.29,-sign*w*.1,-d*.08,3.0,'crown');
  out.push(p);
 });
 return out;
}

export function createCityKit264(T,{mobile=false,mat,panel,primitive,architecture,root,solid,section,withLot=(_p,f)=>f(),registerShell=()=>{}}){
 const counters={facadeCount:0,windows:0,shops:0,reliefCount:0,arches:0,residentialEntrances:0,sections:0,streets:0,plazas:0,roofStructures:0};
 const designs={
  deco:{stone:0xd0bda1,wall:0x9c967d,trim:0xe8d4b5,metal:0x74634e,glass:'#314e5c',warm:'#beae86',type:0,label:'CENTURY'},
  modern:{stone:0x758c8c,wall:0x465e68,trim:0xa9c4c5,metal:0x4a5964,glass:'#286073',warm:'#a6c8c3',type:1,label:'PARK AVENUE'},
  hotel:{stone:0xb7a68c,wall:0x9f8372,trim:0xd9c6a7,metal:0x6d5547,glass:'#485665',warm:'#c9b78d',type:2,label:'HOTEL MERIDIAN'},
  brownstone:{stone:0x8f694f,wall:0xb07655,trim:0xb6a58d,metal:0x4d4945,glass:'#3d4b53',warm:'#9e8466',type:3,label:'RESIDENCES'},
  factory:{stone:0x8a6956,wall:0x77524a,trim:0x9f9382,metal:0x48575b,glass:'#364f53',warm:'#99906d',type:4,label:'GARMENT WORKS'},
  theater:{stone:0xaf8568,wall:0x9b6b56,trim:0xd6b795,metal:0x654a40,glass:'#333d50',warm:'#d1aa87',type:5,label:'THE MARQUEE'},
  civic:{stone:0xb7b2a1,wall:0xd0c3a9,trim:0xe0d6c2,metal:0x797068,glass:'#55656e',warm:'#b5a58b',type:6,label:'MIDTOWN HALL'},
  loft:{stone:0x9b6958,wall:0x926454,trim:0xc6ad93,metal:0x495e5c,glass:'#3c5358',warm:'#b0a182',type:7,label:'MARKET ARCADE'}
 };
 const dark=mat(0x242c31,.91),iron=mat(0x3a4448,.72,.18),gold=mat(0x92714b,.56,.2),roof=mat(0x5e615e,.96),coping=mat(0xaaa195,.95),shade=mat(0x344047,.87);
 const painted=new Map(),signs=['BOOKS','CAFE','PHARMACY','NEWS','RECORDS','TAILOR','DELI','FLORIST'];
 const tint=([r,g,b])=>((r<<16)|(g<<8)|b);
 let seed=26418;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const canvasMaterial=(key,w,h,draw,fallback,repeat=[1,1])=>{
  if(painted.has(key))return painted.get(key);
  let m;
  if(typeof document==='undefined')m=mat(fallback);
  else{
   const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');draw(ctx,w,h);
   const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(...repeat);tx.anisotropy=mobile?2:8;
   m=new T.MeshStandardMaterial({color:0xffffff,map:tx,roughness:.83,metalness:.04});
  }
  painted.set(key,m);return m;
 };
 const colorHex=h=>'#'+h.toString(16).padStart(6,'0');
 function wallMaterial(d){
  return canvasMaterial('stone-'+d.type,256,256,(c,W,H)=>{
   c.fillStyle=colorHex(d.wall);c.fillRect(0,0,W,H);
   const brick=d.type===3||d.type===4||d.type===7||d.type===5,rows=brick?20:7,cols=brick?6:3,bw=W/cols,bh=H/rows;
   for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
    const x=i*bw+(j%2?bw*.5:0),y=j*bh;
    c.fillStyle='rgba(25,23,20,'+(.06+rnd()*.12)+')';c.fillRect(x,y,bw,bh);
    c.fillStyle='rgba(238,223,191,'+(.05+rnd()*.20)+')';c.fillRect(x+1,y+1,bw-2,bh-2);
    c.fillStyle='rgba(255,245,211,.12)';c.fillRect(x+1,y+1,bw-2,1.3);
   }
   for(let i=0;i<5500;i++){c.fillStyle=i%2?'rgba(255,250,233,.055)':'rgba(12,20,20,.06)';c.fillRect(rnd()*W,rnd()*H,1,1);}
  },d.wall);
 }
 function glazing(d,variant){
  const key='window-'+d.type+'-'+variant;
  return canvasMaterial(key,128,192,(c,W,H)=>{
   const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,variant===3?d.warm:'#97b6c3');g.addColorStop(.48,d.glass);g.addColorStop(1,'#172b38');c.fillStyle=g;c.fillRect(0,0,W,H);
   // Reflected building silhouettes, partial blinds, curtains and lit rooms.
   for(let j=0;j<4;j++){const x=j*34-8,top=H*(.35+.15*Math.sin(j*2.3+variant));c.fillStyle='rgba(16,32,41,.27)';c.fillRect(x,top,31,H-top);for(let y=top+10;y<H;y+=16){c.fillStyle='rgba(187,199,194,.12)';c.fillRect(x+4,y,23,4);}}
   if(variant===1){c.fillStyle='rgba(234,222,191,.54)';c.fillRect(0,0,W,73);for(let y=4;y<73;y+=7){c.fillStyle='rgba(29,34,37,.29)';c.fillRect(0,y,W,1);}}
   if(variant===2){for(let j=0;j<3;j++){c.fillStyle='rgba(202,177,139,.44)';c.fillRect(j*9,0,5,H);c.fillRect(W-5-j*9,0,5,H);}}
   if(variant===3){c.fillStyle='rgba(235,189,116,.48)';c.fillRect(10,20,W-20,H-35);}
   const strip=d.type===1?2.6:5;c.fillStyle='rgba(22,30,36,.80)';c.fillRect(W/2-strip/2,0,strip,H);if(d.type!==1)c.fillRect(0,H*.57,W,4);
   c.fillStyle='rgba(229,236,218,.44)';c.fillRect(3,3,W-6,2);c.fillStyle='rgba(18,22,27,.7)';c.fillRect(0,H-5,W,5);
  },d.wall);
 }
 function farShell(d,b,base){
  const key='far-tile-'+d.type+'-'+Number(base);
  const source=canvasMaterial(key,128,128,(c,W,H)=>{
   c.fillStyle=colorHex(d.wall);c.fillRect(0,0,W,H);
   const brick=[3,4,5,7].includes(d.type);
   if(brick){c.fillStyle='rgba(20,18,16,.12)';for(let y=0;y<H;y+=9)c.fillRect(0,y,W,1);}
   const margin=d.type===1?7:base?18:23,top=base?18:13,bottom=base?10:22;
   c.fillStyle=colorHex(d.trim);c.fillRect(margin-4,top-4,W-2*margin+8,H-top-bottom+8);
   c.fillStyle='#26333c';c.fillRect(margin,top,W-2*margin,H-top-bottom);
   const g=c.createLinearGradient(0,top,0,H-bottom);g.addColorStop(0,'#859eae');g.addColorStop(.50,d.glass);g.addColorStop(1,'#243640');
   c.fillStyle=g;c.fillRect(margin+2,top+2,W-2*margin-4,H-top-bottom-4);
   c.fillStyle='rgba(25,35,39,.70)';c.fillRect(W/2-2,top+2,4,H-top-bottom-4);
   if(d.type!==1)c.fillRect(margin+2,62,W-2*margin-4,3);
   c.fillStyle=colorHex(d.stone);c.fillRect(margin-5,H-bottom+3,W-2*margin+10,4);
   if(d.type===0||d.type===1){c.fillStyle=colorHex(d.trim);c.fillRect(2,0,3,H);c.fillRect(W-5,0,3,H);}
  },d.wall);
  if(!source.map){source.__districtShellSource=source;source.__districtShellRepeat=[1,1];return source;}
  const bays=Math.max(1,Math.round((b.w+b.d)*.5/(base?3.3:[1.5,2.1,2.25,2.0,3.1,2.9,2.35,2.75][d.type]))),floors=Math.max(1,Math.round(b.h/(base?3.3:2.65))),k=key+':'+bays+':'+floors;
  if(painted.has(k))return painted.get(k);
  const m=source.clone();m.map=source.map.clone();m.map.repeat.set(bays,floors);m.map.needsUpdate=true;m.__districtShellSource=source;m.__districtShellRepeat=[bays,floors];painted.set(k,m);return m;
 }
 function retailGlass(d){
  return canvasMaterial('retail-'+d.type,256,160,(c,W,H)=>{
   const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#c8d5c4');g.addColorStop(.52,d.glass);g.addColorStop(1,'#323a37');c.fillStyle=g;c.fillRect(0,0,W,H);
   for(let i=0;i<6;i++){const x=11+i*40,h=20+(i*11)%38;c.fillStyle=['#b59e6d','#526667','#c7ad82','#967964'][i%4];c.fillRect(x,H*.69-h,25,h);c.fillStyle='#e1ca9d';c.fillRect(x,H*.69-h,25,3);}
   c.fillStyle='#625644';c.fillRect(4,H*.69,W-8,5);c.fillStyle='rgba(20,31,39,.6)';for(const x of [0,W/3,W*2/3,W-3])c.fillRect(x,0,3,H);
  },0x4d6372);
 }
 // Faces from the four orientations. u is signed along the frontage and
 // o is true outward depth, so cornices and piers cast real silhouettes.
 function face(b,side){
  const front=side<2,sg=side%2===0?1:-1,a=front?(sg>0?0:Math.PI):(sg>0?Math.PI/2:-Math.PI/2);
  const span=front?b.w:b.d,depth=front?b.d:b.w;
  const cx=front?b.x:b.x+sg*depth/2,cz=front?b.z+sg*depth/2:b.z;
  const nx=Math.sin(a),nz=Math.cos(a),tx=Math.cos(a),tz=-Math.sin(a);
  return {span,side,a,part:(w,h,d,m,u,y,o=.02,shape='box')=>{panel(w,h,d,m,cx+tx*u+nx*o,y,cz+tz*u+nz*o,a,shape);counters.reliefCount++;}};
 }
 function layeredBay(part,u,y,W,H,d,variant,arch=false){
  // Genuine depth: reveal, recessed pane, hollow frame, sill and top lip.
  part(W+.12,H+.10,.039,dark,u,y,.052,arch?'archplane':'plane');
  part(W-.055,H-.06,.025,glazing(d,variant),u,y,.075,arch?'archplane':'plane');
  const rim=mat(d.type===1?d.metal:d.trim,.72,d.type===1?.20:.03);
  part(W+.16,H+.14,.17,rim,u,y,.142,arch?'archframe':'frame');
  if(d.type!==1){part(W+.25,.13,.29,rim,u,y-H/2-.065,.15);if(d.type===0||d.type===6)part(W+.25,.09,.20,rim,u,y+H/2+.09,.12);}
  if(arch){part(.19,.15,.25,rim,u,y+H/2+.08,.17);counters.arches++;}
  counters.windows++;
 }
 function cover(b,d,{base=false,role='',key=0}={}){
  const y0=b.baseY||0,top=y0+b.h,trim=mat(d.trim,.81),stone=mat(d.stone,.89),metal=mat(d.metal,.64,.18);
  const baseHeight=base?Math.min(b.h,Math.min(d.type===4?3.5:3.2,b.h*.82)):0;
  const upper=b.h-baseHeight,floors=Math.max(1,Math.round(upper/(d.type===1?2.8:2.65))),floorH=upper/floors;
  for(let f=0;f<4;f++){
   const {span,part}=face(b,f),main=(b.x<0?f===2:f===3);
   part(span-.02,b.h-.025,.02,wallMaterial(d),0,y0+b.h/2,.027,'plane');
   const columns=clamp(Math.round(span/[1.50,2.1,2.25,2.0,3.1,2.9,2.35,2.75][d.type]),2,9),bay=span/columns;
   // Strong vertical supports and additional architectural relief define
   // each type well before individual windows become visible.
   for(let n=0;n<=columns;n++){
    const u=-span/2+n*bay;
    if(d.type===0||d.type===1||d.type===4||d.type===7||n===0||n===columns){
     const w=d.type===0?.22:d.type===1?.075:d.type===4?.20:.17,h=b.h-.19;
     part(w,h,.25,d.type===1?metal:trim,u,y0+b.h/2,.13);
     if(d.type===0&&n>0&&n<columns)part(.067,h-.24,.17,stone,u+.14,y0+b.h/2,.28);
    }
   }
   if(base){
    part(span+.13,.23,.37,stone,0,y0+.15,.18);
    part(span+.10,.16,.33,trim,0,y0+baseHeight-.12,.16);
    if(d.type===3){part(span+.08,.33,.27,stone,0,y0+1.05,.12);}
    const stores=d.type===2||d.type===5||d.type===7||d.type===4;
    const ent=main?Math.max(2,Math.round(span/3.7)):Math.max(2,Math.round(span/4.5)),pitch=span/ent;
    for(let k=0;k<ent;k++){
     const u=-span/2+(k+.5)*pitch,W=pitch*(stores?.83:.64),H=baseHeight*(stores?.70:.72),py=y0+H/2+.15;
     const entry=k===Math.floor(ent/2)||d.type===3,arch=(d.type===6||d.type===3||d.type===0)&&entry;
     part(W+.11,H+.10,.04,dark,u,py,.054,arch?'archplane':'plane');
     part(W-.06,H-.05,.025,stores&&!entry?retailGlass(d):glazing(d,(key+k+f)%4),u,py,.075,arch?'archplane':'plane');
     part(W+.16,H+.15,.23,trim,u,py,.155,arch?'archframe':'frame');
     if(entry){part(W*.72,.72,.055,metal,u,py-H*.30,.22);part(.045,.34,.08,gold,u+W*.19,py,.23);counters.residentialEntrances++;if(arch)counters.arches++;}
     if(main&&stores){
      const name=d.type===2?'LOBBY':d.type===5?'CINEMA':signs[(key+k)%signs.length];
      part(W+.1,.34,.10,architecture.sign(name,d.type===5?'#703731':'#263f48','#f0d7a6'),u,y0+baseHeight-.40,.22);
      if(d.type!==4){part(W+.18,.29,.76,mat([0x8a4e42,0x476c62,0x545f76,0x8d7244][(key+k)%4]),u,y0+baseHeight-.78,.42,'awning');}
      counters.shops++;
     }
    }
   }
   if(floorH>.75)for(let j=0;j<floors;j++){
    const y=y0+baseHeight+(j+.5)*floorH;
    if(d.type===1){part(span-.06,.30,.15,metal,0,y-floorH/2+.16,.095);}
    else if(d.type===2||d.type===6||j%2===0)part(span+.10,.12,.27,stone,0,y-floorH/2+.08,.15);
    for(let k=0;k<columns;k++){
     const u=-span/2+(k+.5)*bay;
     const W=bay*[.59,.90,.65,.58,.81,.68,.69,.79][d.type],H=floorH*[.80,.84,.72,.73,.76,.68,.74,.78][d.type];
     if(d.type===1){
      part(W,H,.03,glazing(d,(key+j+k+f)%4),u,y,.07,'plane');
      part(.065,H,.12,metal,u-W/2,y,.118);part(.065,H,.12,metal,u+W/2,y,.118);
      counters.windows++;
     }else layeredBay(part,u,y,W,H,d,(key+j*3+k+f)%4,(d.type===6&&j===0)||(d.type===7&&j===floors-1)||(d.type===0&&j===floors-1));
     if(d.type===2&&main&&j%2===1){
      part(W+.40,.14,.64,stone,u,y-H/2-.13,.33);part(W+.40,.11,.09,iron,u,y-H/2+.44,.61);
      for(const a of [-.39,0,.39])part(.05,.54,.05,iron,u+a*W,y-H/2+.19,.61);
     }
    }
   }
   part(span+.19,.19,.39,trim,0,top-.15,.16);
   part(span+.23,.095,.43,stone,0,top-.01,.18);
   if(d.type===6||d.type===0)for(let i=0;i<columns;i++)part(.18,.50,.21,trim,-span/2+(i+.5)*bay,top-.39,.14);
   if(d.type===3||d.type===4||d.type===7){part(span-.05,.11,.14,metal,0,top+.09,.06);}
  }
  counters.facadeCount++;
 }
 function topDetails(p,b){
  const d=designs[p.kind],y=b.top,stone=mat(d.stone),metal=mat(d.metal,.55,.2);
  // Crop details to true highest platform, never floating on unrelated roofs.
  const topType=p.kind;
  if(topType==='deco'){
   for(const o of [-1,1])for(const q of [-1,1])panel(.28,Math.min(1.85,b.h*.45),.28,mat(d.trim),b.x+o*(b.w*.5-.23),y-.36,b.z+q*(b.d*.5-.23));
   panel(b.w+.18,.20,b.d+.18,metal,b.x,y+.10,b.z);
   primitive('taper',metal,b.x,y+.36,b.z,.44,.49,.44);
   panel(.11,1.2,.11,gold,b.x,y+.77,b.z);counters.roofStructures++;
  }else if(topType==='warehouse'||topType==='factory'){
   for(let k=-1;k<=1;k++){panel(b.w*.37,.09,.56,iron,b.x+b.w*.18,y+.06,b.z+k*b.d*.22);panel(b.w*.37,.22,.13,shade,b.x+b.w*.18,y+.18,b.z+k*b.d*.22+.20);}
   counters.roofStructures++;
  }else if(topType==='modern'){
   panel(b.w*.75,.17,b.d*.73,metal,b.x,y+.11,b.z);for(let k=-1;k<=1;k++)panel(b.w*.18,.13,b.d*.46,shade,b.x+k*b.w*.23,y+.27,b.z);
   counters.roofStructures++;
  }else{
   const r=Math.min(.63,b.w*.16,b.d*.16);
   primitive('cylinder',stone,b.x,y+.5,b.z,r,.86,r);
   primitive('cone',metal,b.x,y+1.035,b.z,r*1.13,.25,r*1.13);
   for(let k=0;k<3;k++)primitive('cylinder',metal,b.x,y+.16+k*.31,b.z,r*1.04,.05,r*1.04);
   counters.roofStructures++;
  }
 }
 function decorateGround(p,b){
  const d=designs[p.kind],f=face(b,p.x<0?2:3),stone=mat(d.stone),trim=mat(d.trim),metal=mat(d.metal,.74,.12);
  // Unique entry silhouettes. Deep parts extend only toward the private
  // forecourt, not across the public lane or mission paths.
  if(p.kind==='civic'){
   for(let k=-2;k<=2;k++){
    const u=k*f.span*.18;f.part(.30,2.9,.49,trim,u,1.62,.43);
    f.part(.40,.16,.54,stone,u,.18,.43);f.part(.41,.15,.54,trim,u,3.12,.43);
   }
   f.part(f.span*.90,.34,.89,trim,0,3.29,.47);
   for(let i=0;i<4;i++)f.part(f.span*.75*(1-i*.16),.18,.59,stone,0,3.60+i*.18,.43);
  }else if(p.kind==='theater'){
   f.part(f.span*.67,.23,1.13,metal,0,2.95,.68);
   f.part(f.span*.65,.73,.12,architecture.sign('THE MARQUEE','#702d2e','#f8d68c'),0,3.37,1.27);
   for(let u=-f.span*.28;u<=f.span*.29;u+=.35)f.part(.12,.08,.10,mat(0xf9db9c,.56,0,0x98722b),u,2.87,1.23);
   f.part(.52,3.6,.20,architecture.sign('CINEMA','#612f35','#f5dcae'),f.span*.33,5.03,.26);
  }else if(p.kind==='hotel'){
   f.part(f.span*.57,.21,1.02,metal,0,2.85,.61);
   f.part(f.span*.55,.42,.10,architecture.sign(d.label,'#344e4b','#e2c59b'),0,3.13,1.0);
   for(const u of [-f.span*.25,f.span*.25])f.part(.14,2.72,.14,gold,u,1.36,.89);
  }else if(p.kind==='brownstone'){
   for(let k=0;k<3;k++){
    const u=(-1+k)*f.span/3;
    for(let i=0;i<3;i++)f.part(f.span*.18,.13+.11*i,.34,stone,u,.065+i*.055,.20+i*.25);
    f.part(.075,.61,.08,metal,u-f.span*.09,.42,.78);f.part(.075,.61,.08,metal,u+f.span*.09,.42,.78);
   }
  }else if(p.kind==='factory'){
   f.part(f.span*.48,2.50,.09,metal,0,1.25,.24);for(let i=0;i<12;i++)f.part(f.span*.48,.055,.04,stone,0,.12+i*.20,.30);
   f.part(f.span*.54,.35,.13,architecture.sign(d.label,'#454b48','#d8cbb3'),0,2.82,.31);
  }else{
   f.part(Math.min(f.span*.55,5.5),.39,.10,architecture.sign(d.label,'#384753','#e9d4a9'),0,3.45,.25);
  }
 }
 function build(plan){
  for(const p of plan){
   const d=designs[p.kind];
   p.sections.forEach((s,i)=>{
    const name=i===0?p.kind+' · '+d.label.toLowerCase():s.role;
    const far=farShell(d,s,i===0);
    const shell=i===0?solid(s.x,s.z,s.w,s.h,s.d,far,{name}):section(s,far,name);
    registerShell(shell);
    panel(s.w-.10,.045,s.d-.10,architecture.roofDeck,s.x,s.top+.022,s.z);
    withLot(p,()=>cover(s,d,{base:i===0,role:s.role,key:p.key+i}));
    counters.sections++;
   });
   withLot(p,()=>decorateGround(p,p.sections[0]));
   const top=p.sections.reduce((a,b)=>a.top>b.top?a:b);topDetails(p,top);
  }
 }
 return {build,cover,stats:()=>({...counters}),counter:counters};
}
