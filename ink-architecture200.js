// Original illustrated architecture for the fictional King's Crossing set.
// Visual assemblies only: existing movement, scene roots and collision records
// stay unchanged. No comic scans, operational machinery or real-world plans.
export function createInkArchitecture(T){
 const materials=new Map(),textures=new Map(),boxGeom=new Map();
 const colors={ink:0x263344,cream:0xeacb8d,gold:0xe5ad51,mint:0x75aca4,blue:0x537e9c,shadow:0x344656,berry:0x914f64};
 function paper(kind){
  if(textures.has(kind))return textures.get(kind);
  const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');
  q.fillStyle='#ffffff';q.fillRect(0,0,256,256);
  if(kind==='brick'){
   for(let y=0;y<256;y+=32){q.fillStyle='#35404c77';q.fillRect(0,y,256,2);for(let x=-64;x<256;x+=64){let p=x+(y%64?32:0);q.fillStyle='#35404c66';q.fillRect(p,y+2,2,30);q.fillStyle='#b3ad9977';q.fillRect(p+3,y+5,60,2);}}
  } else if(kind==='roof'){
   for(let y=0;y<256;y+=24){q.fillStyle='#36415b77';q.fillRect(0,y+21,256,3);for(let x=-32;x<256;x+=32){q.fillStyle='#3b455477';q.fillRect(x+(y%48?16:0),y,1.5,21);}}
  }else if(kind==='metal'){
   for(let x=0;x<256;x+=32){q.fillStyle='#57677a66';q.fillRect(x,0,2,256);q.fillStyle='#acb7bb55';q.fillRect(x+3,0,4,256);}
  }else if(kind==='clap'){
   for(let y=0;y<256;y+=24){q.fillStyle='#43506588';q.fillRect(0,y,256,2);q.fillStyle='#b2ac9166';q.fillRect(0,y+3,256,2);}
  }
  // Restrained printed dots and fine engraved strokes instead of photonoise.
  for(let y=3;y<256;y+=10)for(let x=3;x<256;x+=10){q.fillStyle='#41476625';q.fillRect(x+(y%20?3:0),y,1.5,1.5);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.set(kind,t);return t;
 }
 function mat(c,kind='',glow=false){
  const key=c+':'+kind+':'+glow;if(materials.has(key))return materials.get(key);
  const m=new T.MeshStandardMaterial({color:c,roughness:.88,...(kind?{map:paper(kind)}:{}),...(glow?{emissive:c,emissiveIntensity:.50}:{})});materials.set(key,m);return m;
 }
 function cub(p,w,h,d,c,x,y,z,kind='',glow=false){
  const key=[w,h,d].join(':');if(!boxGeom.has(key))boxGeom.set(key,new T.BoxGeometry(w,h,d));
  const mesh=new T.Mesh(boxGeom.get(key),mat(c,kind,glow));mesh.position.set(x,y,z);mesh.receiveShadow=true;p.add(mesh);return mesh;
 }
 function shape(p,points,depth,c,x,y,z,rot=0,kind=''){
  const s=new T.Shape();points.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});g.translate(0,0,-depth/2);
  const o=new T.Mesh(g,mat(c,kind));o.position.set(x,y,z);o.rotation.y=rot;o.receiveShadow=true;p.add(o);return o;
 }
 function sign(p,label,w,h,x,y,z,rot,bg='#29384a',fg='#f4d99d'){
  const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,512,128);q.strokeStyle=fg;q.lineWidth=7;q.strokeRect(8,8,496,112);q.strokeStyle='#182b3e';q.lineWidth=2;q.strokeRect(17,17,478,94);q.font='900 48px Georgia';q.textAlign='center';q.textBaseline='middle';q.fillStyle=fg;q.fillText(label,256,64,470);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));o.position.set(x,y,z);o.rotation.y=rot;p.add(o);return o;
 }
 function window(p,x,y,z,w,h,side,frame=colors.cream,glass=0x86bdc9,dark=colors.ink,lit=false,axis='x'){
  const B=(depth,H,W,c,Y,Z,off=0,glow=false)=>axis==='x'?cub(p,depth,H,W,c,x+side*off,y+Y,z+Z,'',glow):cub(p,W,H,depth,c,x+Z,y+Y,z+side*off,'',glow);
  B(.09,h+.20,w+.22,dark,0,0);B(.12,h+.10,w+.12,frame,0,0,.035);B(.15,h-.09,w-.09,glass,0,0,.065,lit);
  B(.18,.045,w, dark,h*.04,0,.10);B(.18,h,.045,dark,0,0,.10);
  B(.19,.045,w*.38,0xc3e2e1,h*.34,-w*.26,.12);B(.20,.12,w+.28,frame,-h*.5-.08,0,.11);
 }
 function roofProfile(p,points,length,c,kind='roof'){
  return shape(p,points,length,c,0,0,0,Math.PI/2,kind);
 }
 function house(home,i){
  const p=home.roof,s=home.side; const style=i%5;
  // Replace the repetitive roof slabs with a single authored cross-section.
  // Same eave and ridge envelope; no change to the existing roof support.
  p.clear();
  const hues=[0x795664,0x455d73,0x4c7890,0x9a6854,0x4a606a],wall=[0xd7b887,0xc27b6b,0xe3ca9c,0xbd9b74,0xa7b4ac][style],trim=[0xf0d8a3,0xdccba9,0xf1ddbb,0xead0a2,0xc9dfd4][style];
  const pts=style===3?[[-3.46,-.04],[-2.23,.97],[0,1.48],[2.23,.97],[3.46,-.04]]:[[-3.46,-.04],[0,1.48],[3.46,-.04]];
  roofProfile(p,[...pts,[3.46,-.21],[-3.46,-.21]],7.21,hues[style]);
  // End gables offset from roof shell, engraved cladding and contrasting coping.
  for(const k of [-1,1]){
   shape(p,style===3?[[-3.18,0],[-2.12,.83],[0,1.34],[2.12,.83],[3.18,0]]:[[-3.18,0],[0,1.34],[3.18,0]],.06,wall,k*3.64,0,0,k*Math.PI/2,style===1?'brick':'clap');
   cub(p,.14,.13,6.95,trim,k*3.65,.01,0);
   for(const f of [-1,1]){if(style===3){const bottom=cub(p,.16,.15,1.64,trim,k*3.66,.47,f*2.84);bottom.rotation.x=f*.68;const top=cub(p,.16,.14,2.29,trim,k*3.66,1.22,f*1.12);top.rotation.x=f*.24;}else{const bar=cub(p,.16,.16,3.79,trim,k*3.66,.72,f*1.72);bar.rotation.x=f*.415;}}
   if(style===4)window(p,k*3.69,.61,0,.68,.62,k,trim,0x6e8c9e);
   else {cub(p,.13,.49,.65,colors.ink,k*3.70,.64,0);for(let n=0;n<5;n++)cub(p,.16,.045,.52,trim,k*3.73,.45+n*.09,0);}
  }
  for(const k of [-1,1])cub(p,7.28,.13,.17,colors.ink,0,-.12,k*3.44);
  cub(p,7.30,.12,.20,hues[style],0,1.50,0);
  if(style===0||style===4){
   const rx=style===0?-1.14:1.16,rz=-1.76;
   cub(p,1.17,.65,.48,wall,rx,1.02,rz,'clap');
   window(p,rx,1.10,rz-.25,.67,.40,-1,trim,0x7aa1b6,colors.ink,false,'z');
   for(const k of [-1,1]){const sh=cub(p,.80,.12,.72,hues[style],rx+k*.34,1.48,rz,'roof');sh.rotation.z=-k*.38;}
   cub(p,1.52,.09,.15,trim,rx,1.39,rz-.39);
  }
  if(style!==2){cub(p,.61,1.08,.64,wall,1.73,1.36,-1.08,'brick');cub(p,.77,.13,.79,colors.ink,1.73,1.94,-1.08);}
  // Three distinct architectural signatures: bay pediment, colonial entry,
  // mid-century horizontal band. These sit on the owned house decorative root.
  const d=home.decor;
  for(const k of [-1,1]){
   cub(d,.12,.14,1.55,colors.ink,s*3.46,2.43,k*1.83);
   cub(d,.12,.10,1.48,trim,s*3.47,.96,k*1.83);
   if(style===1||style===4){for(let j=0;j<6;j++)cub(d,.075,.10,.36,trim,s*3.41,.55+j*.42,k*2.75);}
  }
  if(style===2){cub(d,.22,.13,5.7,colors.blue,s*3.40,2.98,0);cub(d,.20,.16,5.7,trim,s*3.43,3.13,0);}
  if(style===0||style===3){shape(d,[[-1.27,0],[0,.54],[1.27,0]],.09,trim,s*4.92,2.71,0,s*Math.PI/2);cub(d,.13,.10,2.64,colors.ink,s*4.94,2.70,0);}
  d.userData.inkArchitecture200=style;
 }
 function civic(b,kind,label){
  const {group:g,x,z,w,d,height:h,entrance:e,front:f}=b;const o=-f;
  g.userData.inkArchitecture200=kind;
  const pal={police:[0xb6914d,0xf1d591,0x557f94],hotel:[0x9f655f,0xe8c8a6,0x416e78],cafe:[0xe6b66a,0xf7d45f,0x8a5368],garage:[0x989e8a,0xe8c58b,0x435d70],retail:[0xb77a6c,0xe1bd86,0x597f95]};
  const [wall,trim,accent]=pal[kind]||pal.retail;
  // Purpose-built architectural crowns rather than a shared rectangular
  // cap. The roof silhouettes stay inside the existing parcel and previous
  // art-height envelopes; all pieces belong to the cutaway facade group.
  const halfW=w*.5,halfD=d*.5,roofY=h+.20;
  const roofDark=kind==='hotel'?0x485d62:kind==='cafe'?0x805263:kind==='garage'?0x5b6974:0x686f6e;
  cub(g,d+.34,.15,w+.33,colors.ink,x,roofY,z);
  const crownGroup=new T.Group();crownGroup.name='V266 '+kind+' architectural roof mass';g.add(crownGroup);
  if(kind==='hotel'){
   // Full mansard volume with four clipped-corner faces and inset dormers.
   const loW=w*.48,loD=d*.48,hiW=w*.34,hiD=d*.34,base=roofY+.08,top=roofY+1.45;
   const verts=[[-loD,base,-loW],[loD,base,-loW],[loD,base,loW],[-loD,base,loW],[-hiD,top,-hiW],[hiD,top,-hiW],[hiD,top,hiW],[-hiD,top,hiW]];
   const meshGeo=new T.BufferGeometry();const p=[],uv=[];
   for(const quad of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[3,2,1,0]])for(const j of [0,1,2,0,2,3]){p.push(...verts[quad[j]]);uv.push(j===1||j===2?1:0,j>=2?1:0);}
   meshGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));meshGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));meshGeo.computeVertexNormals();
   const shell=new T.Mesh(meshGeo,mat(roofDark,'roof'));shell.position.set(x,0,z);shell.material.side=T.DoubleSide;shell.receiveShadow=true;crownGroup.add(shell);
   cub(crownGroup,d*.69,.12,w*.69,trim,x,top,z);
   for(const sign of [-1,1])for(const j of [-1,0,1]){
    const pz=z+j*w*.235,px=x+sign*d*.43;
    cub(crownGroup,.84,.69,.83,wall,px,base+.48,pz,'brick');
    shape(crownGroup,[[-.49,0],[0,.31],[.49,0]],.87,trim,px,base+.81,pz,Math.PI/2);
    window(crownGroup,px+sign*.43,base+.47,pz,.49,.47,sign,trim,0x6f929b);
   }
  }else if(kind==='police'){
   // Classical hipped civic roof behind the broad courthouse pediment.
   shape(crownGroup,[[-halfW*.98,0],[-halfW*.52,1.25],[halfW*.52,1.25],[halfW*.98,0]],d*.87,roofDark,x,roofY+.08,z,Math.PI/2,'roof');
   shape(crownGroup,[[-w*.36,0],[-w*.36,.19],[0,1.30],[w*.36,.19],[w*.36,0]],.49,trim,e+o*.14,roofY+.08,z,o*Math.PI/2,'brick');
   shape(crownGroup,[[-w*.28,0],[0,.84],[w*.28,0]],.055,wall,e+o*.43,roofY+.34,z,o*Math.PI/2,'brick');
   cub(crownGroup,.55,.16,w*.76,colors.ink,e+o*.18,roofY+.08,z);
   const round=new T.Mesh(new T.CylinderGeometry(.38,.38,.09,24),mat(accent));round.rotation.z=Math.PI/2;round.position.set(e+o*.485,roofY+.67,z);crownGroup.add(round);
   for(const s of [-1,1]){const mould=cub(crownGroup,.33,.16,Math.hypot(w*.36,1.11),trim,e+o*.22,roofY+.825,z+s*w*.18);mould.rotation.x=s*Math.atan2(1.11,w*.36);}
  }else if(kind==='cafe'){
   // Curved Streamline Moderne band: real curved mass and rounded corners,
   // using a shallow extruded segment instead of a square crown.
   const arc=[];for(let i=0;i<=18;i++){const t=i/18;arc.push([-halfW*.98+t*w*.98,Math.sin(t*Math.PI)*.88+.22]);}
   shape(crownGroup,[[-halfW*.98,0],...arc,[halfW*.98,0]],d*.97,roofDark,x,roofY+.08,z,Math.PI/2,'metal');
   shape(crownGroup,[[-w*.42,0],[-w*.42,.52],[-w*.34,.70],[w*.34,.70],[w*.42,.52],[w*.42,0]],.32,trim,e+o*.22,roofY+.08,z,o*Math.PI/2,'metal');
   cub(crownGroup,.35,.11,w*.84,accent,e+o*.31,roofY+.18,z);
   cub(crownGroup,.35,.11,w*.84,accent,e+o*.31,roofY+.43,z);
  }else if(kind==='garage'){
   // Two low folded workshop ridges with an articulated translucent strip.
   for(const s of [-1,1]){
    const zz=z+s*w*.247,span=w*.49;
    shape(crownGroup,[[-span/2,0],[-span/2,.13],[span*.31,.49],[span/2,.49],[span/2,0]],d*.96,roofDark,x,roofY+.07,zz,Math.PI/2,'metal');
    cub(crownGroup,d*.95,.20,.055,accent,x,roofY+.39,zz-span*.48,'metal');
    for(let k=-3;k<=3;k++)cub(crownGroup,.065,.19,.09,trim,x+k*d*.135,roofY+.38,zz-span*.49);
   }
  }else{
   // Real recessed roof behind a label-specific street parapet, four
   // different raised outlines instead of cloned store blocks.
   cub(crownGroup,d*.94,.16,w*.94,roofDark,x,roofY+.14,z,'roof');
   const profile=label==='POST OFFICE'?[[-halfW,0],[-halfW,.30],[-w*.28,.30],[-w*.28,.74],[w*.28,.74],[w*.28,.30],[halfW,.30],[halfW,0]]
    :label==='HARDWARE'?[[-halfW,0],[-halfW,.67],[halfW,.67],[halfW,0]]
    :label==='GENERAL STORE'?[[-halfW,0],[-halfW,.35],[0,.74],[halfW,.35],[halfW,0]]
    :[[-halfW,0],[-halfW,.42],[-w*.38,.66],[w*.38,.66],[halfW,.42],[halfW,0]];
   shape(crownGroup,profile,.40,wall,e+o*.10,roofY+.06,z,o*Math.PI/2,'brick');
   for(const s of [-1,1]){cub(crownGroup,d*.98,.35,.27,wall,x,roofY+.22,z+s*(halfW-.06),'brick');cub(crownGroup,d*.99,.10,.34,trim,x,roofY+.44,z+s*(halfW-.06));}
   cub(crownGroup,.42,.33,w,wall,x+f*(halfD-.06),roofY+.22,z,'brick');
   const topCorners=profile.slice(1,-1);for(let j=1;j<topCorners.length;j++){const [u1,y1]=topCorners[j-1],[u2,y2]=topCorners[j];if(Math.abs(u1-u2)<.001)continue;const segment=cub(crownGroup,.46,.095,Math.hypot(u2-u1,y2-y1),trim,e+o*.13,roofY+.06+(y1+y2)/2,z+o*(u1+u2)/2);segment.rotation.x=-o*Math.atan2(y2-y1,u2-u1);}
  }
  for(const edge of [-1,1]){
   const zz=z+edge*(w/2-.17);cub(g,.33,h+.25,.35,trim,e+o*.18,h/2,zz,'brick');
   cub(g,.43,.22,.46,colors.ink,e+o*.20,h-.13,zz);
  }
  for(const y of [3.04,h-.31]){
   cub(g,.27,.19,w+.15,colors.ink,e+o*.30,y,z);
   for(const k of [-1,1])cub(g,d+.22,.15,.18,colors.ink,x,y,z+k*(w/2+.13));
  }
  for(const k of [-1,1]){cub(g,d+.18,.20,.18,trim,x,.28,z+k*(w/2+.12));cub(g,.23,h+.12,.23,trim,x+f*(d/2+.08),h*.5,z+k*w/2);}

  if(kind==='police'){
   // Four broad sandstone vertical volumes flank the front windows, all
   // outside the real centre entrance/doorway; no physical record changes.
   for(const s of [-1,1])for(const u of [w*.20,w*.43]){
    cub(g,.44,2.67,.47,trim,e+o*.23,1.58,z+s*u,'brick');
    cub(g,.55,.18,.61,trim,e+o*.24,.25,z+s*u);
    cub(g,.59,.19,.65,wall,e+o*.24,2.90,z+s*u);
   }
  }else if(kind==='hotel'){
   // Two shallow projecting bays articulate the guest rooms. Upper portions
   // only, leaving the existing ground-floor window exit and hotel route.
   for(const s of [-1,1]){
    const zz=z+s*w*.30;
    shape(g,[[-.99,0],[-.99,1.74],[-.68,1.95],[.68,1.95],[.99,1.74],[.99,0]],.36,wall,e+o*.25,3.67,zz,o*Math.PI/2,'brick');
    window(g,e+o*.48,4.70,zz,1.35,1.38,o,trim,0x78a4ab);
    cub(g,.64,.14,2.15,trim,e+o*.27,3.72,zz);
   }
  }else if(kind==='cafe'){
   // Rounded coloured fascia and continuous chrome window sill rather
   // than isolated decorative squares across the restaurant front.
   for(const s of [-1,1]){cub(g,.39,.19,w*.32,accent,e+o*.29,.82,z+s*w*.30);cub(g,.37,.08,w*.32,trim,e+o*.36,1.00,z+s*w*.30);}
  }else if(kind==='garage'){
   for(const u of [-w*.40,w*.40]){cub(g,.40,2.48,.52,accent,e+o*.20,1.50,z+u,'metal');cub(g,.48,.16,.64,trim,e+o*.21,2.73,z+u);}
  }
  if(kind!=='garage'){
   // Independently framed upper-story windows, reading as inked panels.
   for(let j=0;j<4;j++){const pos=z+(j-1.5)*w*.215;window(g,e+o*.34,4.62,pos,Math.min(1.18,w*.15),1.43,o,trim,kind==='cafe'?0x739eac:accent);}
  }else{
   for(const side of [-1,1])window(g,e+o*.32,3.40,z+side*w*.32,w*.22,.55,o,trim,0x9fc3ce);
  }
  const frontageY=kind==='cafe'?3.32:3.47;
  cub(g,.23,.83,w*.78,colors.ink,e+o*.43,frontageY,z);
  sign(g,label,w*.76,.68,e+o*.57,frontageY,z,o*Math.PI/2,kind==='cafe'?'#eaca5a':'#34495b',kind==='cafe'?'#653f55':'#f5dfa6');
  if(kind==='hotel'){
   const badge=document.createElement('canvas');badge.width=128;badge.height=512;const q=badge.getContext('2d');
   q.fillStyle='#346579';q.fillRect(0,0,128,512);q.strokeStyle='#e9d2a2';q.lineWidth=7;q.strokeRect(8,8,112,496);q.font='bold 76px Georgia';q.fillStyle='#f5d498';q.textAlign='center';q.textBaseline='middle';
   [...'HOTEL'].forEach((ch,i)=>q.fillText(ch,64,66+i*95));const tex=new T.CanvasTexture(badge);tex.colorSpace=T.SRGBColorSpace;
   const plate=new T.Mesh(new T.PlaneGeometry(.54,2.05),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));plate.position.set(e+o*.67,4.81,z+w*.40);plate.rotation.y=o*Math.PI/2;g.add(plate);
  }
  if(kind==='garage'){
   // Wide, painted vintage frontage and prominent banded decorative canopy.
   cub(g,1.20,.12,w*.80,accent,e+o*.61,2.96,z,'metal');cub(g,.19,.18,w*.84,trim,e+o*1.19,2.91,z);
  }
 }
 function shop(p,x,z,w,d,label){
  const s=Math.sign(x),o=-s,e=x-s*w/2;
  const palette={BAKERY:[0xb96f58,0xf0d29c],MARKET:[0x4c8791,0xe8d8b7],BOOKSHOP:[0x705d84,0xefd5a6],CAFE:[0xbd8158,0xf5cb6e]};
  const [a,t]=palette[label]||[0x7c8fa0,0xe7c99c];
  cub(p,w+.34,.12,d+.35,colors.ink,x,3.81,z);
  const small=new T.Group();small.name='V266 '+label+' roof mass';p.add(small);
  const outline=label==='BAKERY'?[[-d*.50,0],[-d*.50,.24],[0,.58],[d*.50,.24],[d*.50,0]]
    :label==='MARKET'?[[-d*.50,0],[-d*.50,.36],[-d*.31,.48],[d*.31,.48],[d*.50,.36],[d*.50,0]]
    :label==='BOOKSHOP'?[[-d*.50,0],[-d*.50,.21],[-d*.27,.21],[-d*.27,.56],[d*.27,.56],[d*.27,.21],[d*.50,.21],[d*.50,0]]
    :[[-d*.50,0],[-d*.50,.39],[d*.50,.39],[d*.50,0]];
  shape(small,outline,w*.98,a,x,3.88,z,Math.PI/2,'roof');
  for(const k of [-1,1])cub(small,w+.28,.08,.10,t,x,4.00,z+k*d*.50);
  cub(small,.24,.10,d*.92,t,e+o*.22,4.10,z);
  cub(p,.28,.49,d*.91,a,e+o*.23,3.33,z);sign(p,label,d*.83,.41,e+o*.39,3.33,z,o*Math.PI/2);
  for(const k of [-1,1]){cub(p,.25,3.25,.19,t,e+o*.15,1.64,z+k*(d/2-.10));cub(p,.23,.17,d*.30,colors.ink,e+o*.30,.78,z+k*d*.30);}
 }
 function factoryWing(wing,signSide){
  const p=wing.roof,x=wing.x; p.clear();
  // Two exaggerated sawtooth roof silhouettes echo the black skyline and
  // brilliantly lit clerestories in Annual 17 pages 25 and 32.
  const roofColor=0x344452,ink=0x222d42,gold=0xd6b776,lit=0xffe3a7;
  for(const center of [-3.17,3.17]){
   shape(p,[[-3.45,0],[3.45,0],[3.45,1.95],[-3.45,.34]],6.29,roofColor,0,0,center,0,'metal');
   // Long luminous window band across each roof section, inset deep in ink.
   for(let j=0;j<5;j++)window(p,3.49,1.02,center+(j-2)*1.20,1.02,1.20,1,gold,lit,ink,true);
   cub(p,.19,.19,6.45,ink,3.48,2.02,center);cub(p,7.1,.15,.16,gold,0,.14,center+3.14);
  }
  for(const side of [-1,1])cub(p,.21,.18,13.0,ink,side*3.52,.04,0);
  // Front parapet reads as a tall, stepped, monolithic comic silhouette.
  shape(p,[[-3.53,0],[-3.53,.72],[-2.75,.72],[-2.75,1.18],[2.75,1.18],[2.75,.72],[3.53,.72],[3.53,0]],.32,ink,0,-.02,6.44);
  cub(p,5.6,.12,.35,gold,0,1.18,6.50);
  sign(p,signSide<0?'OLD DAIRY':'PROCESSING HALL',5.35,.55,0,.56,6.64,0,'#252d3d','#f5d998');
  wing.roof.userData.inkArchitecture200='sawtooth';
 }
 return {mat,cub,shape,sign,window,house,civic,shop,factoryWing};
}
