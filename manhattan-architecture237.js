// Original Midtown art pass. Geometry uses the existing immutable building
// footprints. Cornices, piers, glazed sash and storefront relief are instanced
// by the zone renderer; surface maps are hand-authored, shared and tiled.
export function createManhattanArchitecture237(T,{mobile=false,panel,mat}){
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 let s=198417;const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 function tex(w,h,paint,repeat=1){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(!ctx)return null;
  paint(ctx,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=mobile?2:4;return t;
 }
 const fill=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function grain(c,W,H,n,a=.10){for(let i=0;i<n;i++){const v=Math.floor(50+rnd()*180);fill(c,rnd()*W,rnd()*H,1+rnd()*3,1+rnd()*2,'rgba('+v+','+v+','+v+','+a+')');}}
 function shade(c,x,y,w,h,a,b){const g=c.createLinearGradient(x,y,x+w*.2,y+h);g.addColorStop(0,a);g.addColorStop(1,b);fill(c,x,y,w,h,g);}
 const brickTex=tex(512,512,(c,W,H)=>{
  fill(c,0,0,W,H,'#817f76');
  const rows=36,cols=14,cw=W/cols,ch=H/rows;
  for(let row=0;row<rows;row++)for(let col=-1;col<=cols;col++){
   const x=col*cw+(row%2?cw/2:0),y=row*ch,v=Math.floor(169+rnd()*48);
   fill(c,x+.75,y+.65,cw-1.5,ch-1.3,'rgb('+v+','+Math.round(v*.97)+','+Math.round(v*.93)+')');
   fill(c,x+1.6,y+.7,cw-2.8,.75,'rgba(255,255,255,.20)');fill(c,x+1.2,y+ch-1.8,cw-2.3,.75,'rgba(26,24,22,.19)');
  }
  for(let j=0;j<22;j++){const x=rnd()*W;fill(c,x,rnd()*H,1+rnd()*3,12+rnd()*46,'rgba(56,49,41,.035)');}
  grain(c,W,H,6000,.10);
 });
 const stoneTex=tex(512,512,(c,W,H)=>{
  fill(c,0,0,W,H,'#cec8bb');for(let row=0;row<8;row++)for(let col=-1;col<5;col++){
   let v=Math.floor(185+rnd()*39),x=col*128+(row%2?64:0),y=row*64;fill(c,x+1,y+1,126,62,'rgb('+v+','+Math.round(v*.98)+','+Math.round(v*.93)+')');
   fill(c,x,y,128,1.6,'rgba(60,57,50,.35)');fill(c,x,y+2,128,1,'rgba(255,255,255,.35)');
  }grain(c,W,H,5500,.10);
 });
 const stuccoTex=tex(256,256,(c,W,H)=>{fill(c,0,0,W,H,'#d6cfc2');for(let y=0;y<H;y+=64)fill(c,0,y,W,1.7,'#aaa497');grain(c,W,H,6000,.13);});
 const roadTex=tex(512,512,(c,W,H)=>{
  fill(c,0,0,W,H,'#777c80');grain(c,W,H,18000,.17);
  for(let k=0;k<13;k++){let x=rnd()*W,y=rnd()*H,len=15+rnd()*55;c.beginPath();c.moveTo(x,y);for(let j=0;j<5;j++){x+=(rnd()-.5)*10;y+=len/5;c.lineTo(x,y);}c.strokeStyle='rgba(35,38,44,.20)';c.lineWidth=.8;c.stroke();}
 },22);
 const sidewalkTex=tex(512,512,(c,W,H)=>{fill(c,0,0,W,H,'#c4c0b6');for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const x=i*128,y=j*128,v=Math.floor(198+rnd()*8);fill(c,x+2,y+2,124,124,'rgb('+v+','+(v-3)+','+(v-9)+')');
  fill(c,x,y,128,1.8,'rgba(90,86,79,.24)');fill(c,x,y,1.8,128,'rgba(90,86,79,.23)');fill(c,x+3,y+3,122,1,'rgba(255,255,255,.35)');
 }grain(c,W,H,8500,.12);});
 const roofTex=tex(512,512,(c,W,H)=>{fill(c,0,0,W,H,'#a19f98');for(let y=0;y<H;y+=80)for(let x=0;x<W;x+=130){
  let v=Math.floor(130+rnd()*22);fill(c,x+1,y+1,128,78,'rgb('+v+','+(v-2)+','+(v-5)+')');fill(c,x,y,130,2,'#666966');fill(c,x+1,y+3,128,1,'rgba(236,237,230,.22)');
 }grain(c,W,H,10000,.12);},3);
 function M(color,map,rough=.82,metal=0){return map?new T.MeshStandardMaterial({color,map,roughness:rough,metalness:metal}):mat(color,rough,metal);}
 const materials=new Map();
 function surf(kind,color,rough=.91,repeatX=1,repeatY=1){
  const key=[kind,color,rough,repeatX,repeatY].join(':');if(materials.has(key))return materials.get(key);
  const source=kind==='brick'?brickTex:kind==='stone'?stoneTex:kind==='stucco'?stuccoTex:kind==='sidewalk'?sidewalkTex:null;
  const map=source?.clone();if(map){map.repeat.set(repeatX,repeatY);map.needsUpdate=true;}
  const m=M(color,map,rough);if(map&&(kind==='brick'||kind==='stone')&&!mobile){m.bumpMap=map;m.bumpScale=kind==='brick'?.004:.0045;m.needsUpdate=true;}materials.set(key,m);return m;
 }
 // Individually tinted window panes are shared across hundreds of sashes.
 // Lower reflections and interior blinds are rendered as material detail;
 // the surrounding frame, cavity and projecting sill remain true geometry.
 // Six architectural window types, each painted with its own original
 // glass reflection, sash, interior shade and subtle weathering. The bright
 // blue diagonal wedge from the earlier build is deliberately gone.
 const glassColors=[['#9eb2b7','#273941'],['#adc3c5','#354a55'],['#7a969e','#1e3037'],['#a2aea9','#41433f'],['#c2b9a5','#5a4c40'],['#88a2aa','#283a42'],['#a8bdc7','#304451'],['#94a3a2','#263238']];
 const windowMats=glassColors.map(([a,b],i)=>M(0xffffff,tex(192,256,(c,W,H)=>{
  shade(c,0,0,W,H,a,b);
  // Small reflected building silhouettes and a sky-to-street gradient.
  for(let n=0;n<6;n++){const x=n*34-6,top=H*(.32+.17*Math.sin((n+i*2)*1.4)),ww=25+4*((i+n)%3);fill(c,x,top,ww,H-top,'rgba(31,46,52,.22)');for(let yy=top+13;yy<H-12;yy+=14)fill(c,x+4,yy,ww-8,3,'rgba(187,205,208,.10)');}
  fill(c,0,H*.82,W,H*.18,'rgba(17,28,33,.25)');
  if(i===2||i===4){fill(c,8,7,W-16,88,'rgba(220,211,189,.38)');for(let y=11;y<90;y+=7)fill(c,8,y,W-16,1.5,'rgba(35,40,40,.22)');}
  if(i===3||i===5){for(let n=0;n<4;n++){fill(c,4+n*8,3,5,H-6,'rgba(214,202,180,.37)');fill(c,W-9-n*8,3,5,H-6,'rgba(214,202,180,.37)');}}
  fill(c,3,3,W-6,3,'rgba(239,244,235,.37)');fill(c,0,H-4,W,4,'rgba(13,21,27,.72)');
  fill(c,0,0,4,H,'rgba(23,33,36,.72)');fill(c,W-4,0,4,H,'rgba(23,33,36,.72)');
  fill(c,W*.5-2,5,4,H-10,'rgba(39,43,43,.78)');fill(c,5,H*.48,W-10,4,'rgba(43,48,49,.74)');
  grain(c,W,H,620,.045);
 }),.34,.12));
 const storefrontGlass=M(0xffffff,tex(384,256,(c,W,H)=>{
  shade(c,0,0,W,H,'#a9b9b3','#344950');
  fill(c,0,H*.70,W,H*.30,'#383c37');fill(c,5,16,W-10,4,'rgba(231,219,176,.45)');
  for(let i=0;i<10;i++){const x=10+i*36,h=20+rnd()*38;fill(c,x,H*.64-h,19,h,['#a99067','#7e6553','#b9aa87','#607772'][i%4]);fill(c,x,H*.64-h,19,4,'rgba(233,224,181,.6)');}
  fill(c,6,H*.65,W-12,7,'#7c6856');
  for(let i=1;i<5;i++)fill(c,i*W/5,4,3,H-8,'rgba(30,39,41,.48)');
  fill(c,0,0,4,H,'rgba(28,37,41,.6)');fill(c,W-4,0,4,H,'rgba(28,37,41,.6)');
  grain(c,W,H,850,.05);
 }),.38,.10);
 const frame=mat(0x555b59,.65,.15),cavity=mat(0x292f33,.91), iron=mat(0x4d5050,.73,.15),bronze=mat(0x716354,.55,.24), wood=mat(0x514538,.88),ivory=mat(0xd5c9b1,.77),roofDark=mat(0x686963,.94);
 const designs=[
 {kind:'brownstone',wall:0xa57a65,stone:0xc1a690,base:0x8e7768,surface:'brick',bays:2.0,shops:['48','50','52']},
 {kind:'loft',wall:0xaf8970,stone:0xc7b49a,base:0x817269,surface:'brick',bays:2.5,shops:['TAILOR','NEWS','COFFEE']},
 {kind:'deco',wall:0xc2b99f,stone:0xd4c9b1,base:0x848480,surface:'stone',bays:1.85,shops:['METROPOLITAN','OFFICES','STATIONERY']},
 {kind:'market',wall:0x976b55,stone:0xc0a68b,base:0x8c7667,surface:'brick',bays:2.35,shops:['DELICATESSEN','MARKET','CAFE']},
 {kind:'apartment',wall:0xad8a6d,stone:0xcab49b,base:0x806d61,surface:'brick',bays:2.02,shops:['APARTMENTS','FLOWERS','LAUNDRY']},
 {kind:'classical',wall:0xc4b6a3,stone:0xd7c9b6,base:0x968a7c,surface:'stone',bays:2.25,shops:['REGENCY','GIFTS','OFFICES']},
 {kind:'office',wall:0x79898b,stone:0xacb6b2,base:0x52646a,surface:'stucco',bays:2.65,shops:['PARK AVENUE','PRESS','OFFICES']},
 {kind:'warehouse',wall:0x8b7c6e,stone:0xb1a394,base:0x6c625a,surface:'brick',bays:2.7,shops:['DELIVERIES','WEST END','SUPPLIES']},
 {kind:'terracotta',wall:0xb4866d,stone:0xd0b698,base:0x8c7361,surface:'brick',bays:2.20,shops:['PHARMACY','DINER','BAKERY']},
 ];
 const signCache=new Map();
 function sign(label,bg='#283e4e',ink='#f1e5ce'){
  const key=label+bg+ink;if(signCache.has(key))return signCache.get(key);
  const t=tex(512,112,(c,W,H)=>{
   fill(c,0,0,W,H,bg);c.strokeStyle=ink;c.lineWidth=2.5;c.strokeRect(8,8,W-16,H-16);
   c.fillStyle=ink;c.font='600 49px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillText(label,W/2,H/2+2,W-45);
   grain(c,W,H,160,.10);
  });
  const m=t?M(0xffffff,t,.83):mat(parseInt(bg.slice(1),16));signCache.set(key,m);return m;
 }
 let facadeCount=0,windows=0,shops=0,reliefCount=0,arches=0,residentialEntrances=0;
 const dark=mat(0x343637,.86),doorWood=mat(0x3e352c,.72),zinc=mat(0x656867,.70,.25),gold=mat(0x927a52,.66,.23);
 const plaster=mat(0xddd1b8,.83);
 function facade(b,style){
  facadeCount++;
  const design=designs[style%designs.length],{x,z,w,h,d}=b,kind=design.kind;
  const brown=kind==='brownstone',apart=kind==='apartment',office=kind==='office',deco=kind==='deco',classical=kind==='classical',industrial=kind==='loft'||kind==='warehouse',retail=kind==='market'||kind==='terracotta'||kind==='loft';
  const ground=Math.min(brown?2.75:industrial?3.65:office?3.5:3.15,h*.39),floors=Math.max(1,Math.round((h-ground)/2.83)),step=(h-ground)/floors;
  const trim=mat(design.stone,.86),base=mat(design.base,.89),spandrel=mat(kind==='office'?0x63777a:kind==='deco'?0xa69b82:0x8d7968,.82),windowFrame=office?frame:industrial?iron:brown?mat(0x625343,.80):classical?mat(0x665f52,.74):mat(0x545753,.74);
  const keyFace=x<0?2:3;
  for(let side=0;side<4;side++){
   const front=side<2,sg=side%2===0?1:-1,a=front?(sg>0?0:Math.PI):(sg>0?Math.PI/2:-Math.PI/2),span=front?w:d,depth=front?d:w;
   const main=side===keyFace,street=main||front;
   const cx=front?x:x+sg*depth/2,cz=front?z+sg*depth/2:z,tx=Math.cos(a),tz=-Math.sin(a),nx=Math.sin(a),nz=Math.cos(a);
   const part=(W,H,D,M,u,y,o=.015,shape='box')=>{panel(W,H,D,M,cx+tx*u+nx*o,y,cz+tz*u+nz*o,a,shape);reliefCount++;};
   const wallMat=surf(design.surface,design.wall,.93,Math.max(1,Math.round(span/2.5)),Math.max(1,Math.round(h/2.8)));
   part(span-.012,h-.024,.020,wallMat,0,h/2,.014,'plane');
   // A row of narrow brownstones reads as distinct houses, not one generic
   // slab. Building party lines, alternating brick tones and entry heights.
   const lots=brown&&street?Math.max(2,Math.round(span/4.25)):1;
   const lotW=span/lots;
   if(lots>1)for(let l=0;l<lots;l++){
    const u=-span/2+(l+.5)*lotW,color=[0xa16f59,0xa89579,0x9a6752][(l+style+Math.abs(Math.round(z)))%3];
    part(lotW-.035,h-.06,.023,surf('brick',color,.94,Math.max(1,Math.round(lotW/2.5)),Math.max(1,Math.round(h/2.8))),u,h/2,.031,'plane');
    if(l<lots-1)part(.125,h-.17,.19,base,u+lotW/2,h/2,.09);
   }
   const bayN=brown&&street?lots*2:clamp(Math.round(span/design.bays),street?3:2,office?6:5),bayW=span/bayN;
   // Load-bearing facade piers read differently on the nine building families.
   const edges=[-span/2+.13,span/2-.13];
   for(const u of edges)part(deco?.28:.25,h-.12,deco?.30:.20,trim,u,h/2,.078);
   if(deco||office||industrial){
    for(let k=1;k<bayN;k++){
     const u=-span/2+k*bayW;
     part(deco?.24:office?.14:.17,h-ground-.20,deco?.32:.21,deco?trim:office?zinc:base,u,ground+(h-ground)/2,.093);
     if(deco&&main)part(.105,h-ground-.34,.12,spandrel,u,ground+(h-ground)/2,.255);
    }
   }
   const plinth=brown?.39:classical?.55:.29;
   part(span-.025,plinth,.24,base,0,plinth/2,.082);
   part(span+.03,.12,.27,trim,0,plinth,.13);
   // Ground-to-upper-floor frieze; depth, profile and color vary per family.
   part(span+.04,classical?.26:.16,deco?.29:.25,trim,0,ground-.06,.11);
   if(classical||brown||industrial)part(span+.13,.073,.37,base,0,ground+.065,.15);
   // Real cornice profile with shadow lip. Deco has a vertical crown, row
   // houses/classical masonry a heavy projecting entablature.
   if(deco){
    part(span+.13,.19,.26,trim,0,h-.45,.13);
    for(let k=0;k<bayN;k++){const u=-span/2+(k+.5)*bayW;part(bayW*.78,.43,.19,spandrel,u,h-.25,.08);if(!mobile)part(.11,.46,.28,trim,u,h-.23,.18);}
    part(span+.12,.12,.31,trim,0,h-.07,.12);
   }else{
    const heavy=brown||classical||kind==='terracotta';
    part(span+.10,heavy?.27:.16,heavy?.34:.23,trim,0,h-.20,.10);
    part(span+.20,.085,heavy?.46:.33,base,0,h-.075,.14);
    if(heavy&&street&&!mobile)for(let k=0;k<bayN*2;k++){const u=-span/2+(k+.5)*span/(bayN*2);part(.092,.135,.16,trim,u,h-.34,.14);}
   }
   // Upper floors: window sizes, jamb shapes and spandrels vary instead of
   // identical 2x2 grids. All glazing sits in a dark reveal with a surround
   // projecting past it. A real arched mesh is used on masonry families.
   for(let floor=0;floor<floors;floor++){
    const y=ground+(floor+.5)*step,topFloor=floor===floors-1;
    if(office){part(span-.08,.32,.11,spandrel,0,ground+floor*step+.22,.067);}
    else if(classical||industrial||deco&&floor%2===0)part(span-.05,.085,.20,trim,0,ground+floor*step+.05,.095);
    for(let k=0;k<bayN;k++){
     const u=-span/2+(k+.5)*bayW;const occupied=street||((k+floor+style)%7!==0);
     if(!occupied){if(industrial)part(bayW*.51,step*.58,.032,base,u,y,.029,'plane');continue;}
     const W=bayW*(brown?.49:apart?.59:office?.88:industrial?.77:deco?.63:classical?.58:.66);
     const H=step*(brown?(floor===0?.76:.68):apart?.66:office?.72:industrial?.76:deco?.72:classical?.67:.62);
     const arch=street&&(classical&&floor===0||brown&&floor===0||kind==='terracotta'&&topFloor);
     const surround=arch?'archframe':'frame',pane=arch?'archplane':'plane';
     // Deep black reveal and a smaller reflective glass pane. No oversized
     // pale frame around every opening: thin casing and shadow read as mass.
     part(W+.075,H+.075,.016,dark,u,y,.048,pane);
     part(W-.055,H-.055,.022,windowMats[(floor*3+k+side+style)%windowMats.length],u,y,.058,pane);
     part(W+.115,H+.10,arch?.18:.115,brown||classical||deco?trim:industrial?windowFrame:base,u,y,.12,surround);
     if(!office){
      part(W+.17,.090,.25,trim,u,y-H/2-.085,.115);
      if(classical||brown||kind==='terracotta'){
       part(W+.16,.08,.18,trim,u,y+H/2+.09,.095);
       if(arch){part(.13,.17,.22,trim,u,y+H/2+.02,.14);arches++;}
      }
     }
     if(industrial&&!mobile){part(.042,H-.06,.045,iron,u,y,.11);if(kind==='loft')part(W-.08,.045,.045,iron,u,y-H*.17,.11);}
     if(office&&!mobile)part(.045,H-.02,.045,zinc,u,y,.10);
     if(apart&&main&&floor%2===1&&(k+style)%3===0){
      // Narrow French balcony, not a traversable ledge. All relief remains
      // within the facade's shallow decorative envelope.
      part(W+.20,.10,.36,zinc,u,y-H/2-.10,.18);
      part(W+.20,.04,.06,iron,u,y-H/2+.45,.32);
      for(let j=-2;j<=2;j++)part(.034,.48,.04,iron,u+j*W*.23,y-H/2+.20,.32);
     }
     windows++;
    }
   }
   // Distinct residential front doors, classical portal or working shops.
   // Recessed glass transoms and solid timber lower doors are true layers.
   if(brown&&street){
    for(let l=0;l<lots;l++){
     const u=-span/2+(l+.5)*lotW,entry=u-lotW*.22,W=Math.min(.90,lotW*.28),H=ground-plinth-.32,py=plinth+H*.5;
     part(W+.20,H+.16,.055,dark,entry,py,.045,'archplane');
     part(W+.25,H+.18,.21,trim,entry,py,.115,'archframe');
     part(W-.08,H-.07,.035,doorWood,entry,py,.074,'archplane');
     part(W*.70,.62,.022,windowMats[(l+style)%windowMats.length],entry,py+H*.25,.109,'archplane');
     part(W*.67,.47,.03,wood,entry,py-H*.26,.103);
     part(.08,.12,.08,gold,entry+W*.31,py-.1,.14);
     part(W+.44,.13,.40,base,entry,.075,.17);
     part(W+.25,.11,.34,trim,entry,plinth-.04,.14);
     part(.37,.18,.025,sign(design.shops[l%3],'#51483b'),entry,ground-.23,.124,'plane');
     const wu=u+lotW*.26,ww=Math.min(1.26,lotW*.36),wh=Math.min(1.55,ground*.56);
     part(ww+.14,wh+.12,.12,trim,wu,plinth+.25+wh*.5,.105,'frame');part(ww-.05,wh-.05,.015,windowMats[(l+3)%8],wu,plinth+.25+wh*.5,.061,'plane');
     part(ww+.20,.09,.26,trim,wu,plinth+.18,.115);arches++;residentialEntrances++;
    }
   }else if(apart||classical||kind==='warehouse'){
    // Residential masonry should not have giant retail glass at its base.
    // Model an entrance vestibule with flanking raised basement windows.
    const n=street?Math.max(3,Math.round(span/2.75)):Math.max(2,Math.round(span/3.2)),gw=span/n;
    for(let k=0;k<n;k++){
     const u=-span/2+(k+.5)*gw,entry=main&&k===Math.floor(n/2),service=kind==='warehouse'&&entry;
     if(entry){
      const W=Math.min(service?2.1:1.48,gw*.83),H=ground-plinth-.28,cy=plinth+H*.5,arch=classical;
      part(W+.17,H+.16,.02,dark,u,cy,.046,arch?'archplane':'plane');
      part(W+.24,H+.20,.22,trim,u,cy,.13,arch?'archframe':'frame');
      part(W-.08,H-.05,.035,service?iron:doorWood,u,cy,.085,arch?'archplane':'plane');
      if(!service){part(W*.76,H*.62,.02,windowMats[(k+style)%8],u,cy+H*.12,.119,arch?'archplane':'plane');part(.085,H-.08,.055,wood,u,cy,.144);part(.16,.41,.045,gold,u+W*.23,cy-.09,.145);}
      else for(let j=1;j<7;j++)part(W-.08,.045,.04,zinc,u,plinth+j*H/7,.13);
      part(W+.34,.13,.36,base,u,plinth-.035,.13);
      part(W+.43,.16,.31,trim,u,ground-.20,.17);
      if(classical){part(.15,.19,.21,trim,u,cy+H*.49,.17);arches++;}
      else if(apart){part(.95,.18,.03,sign('RESIDENCE','#4b5550'),u,ground-.38,.155,'plane');}
      residentialEntrances++;
     }else{
      const W=gw*(kind==='warehouse'?.65:.57),H=Math.min(1.42,ground*.52),y=plinth+.38+H*.5;
      part(W+.08,H+.085,.025,dark,u,y,.047,'plane');
      part(W+.15,H+.13,.135,trim,u,y,.105,'frame');
      part(W-.06,H-.06,.022,windowMats[(k+style+side)%8],u,y,.065,'plane');
      part(W+.19,.10,.255,trim,u,y-H*.5-.08,.12);
      if(kind==='warehouse'&&!mobile)for(let j=-1;j<=1;j++)part(.038,H-.03,.04,iron,u+j*W*.26,y,.12);
     }
    }
   }else{
    const n=street?(retail?Math.max(2,Math.round(span/3.7)):3):2,gw=span/n;
    for(let k=0;k<n;k++){
     const u=-span/2+(k+.5)*gw,entry=(k===Math.floor(n/2)),W=gw*(entry&&!retail?.57:.78),H=ground-plinth-(retail?.74:.32),py=plinth+H*.5;
     const isShop=street&&retail&&!entry,arch=classical&&entry;
     part(W+.10,H+.10,.022,dark,u,py,.047,arch?'archplane':'plane');
     part(W-.05,H-.05,.025,isShop?storefrontGlass:entry?windowMats[2]:windowMats[(k+side+style)%8],u,py,.062,arch?'archplane':'plane');
     part(W+.15,H+.14,.18,office?zinc:trim,u,py,.128,arch?'archframe':'frame');
     part(W-.05,.070,.05,windowFrame,u,py+H*.30,.107);part(.068,H-.05,.055,windowFrame,u,py,.111);
     if(entry){part(.12,.42,.07,gold,u+W*.22,py-.13,.14);part(W+.16,.13,.29,base,u,plinth-.04,.117);if(!retail)residentialEntrances++;}
     if(isShop){
      const bg=['#40514c','#744b3d','#405563','#63564a'][(k+style)%4];
      part(W+.18,.30,.08,sign(design.shops[k%3],bg),u,ground-.45,.13);
      if(main&&(kind==='market'||kind==='terracotta')){
       const awn=mat([0x8d6c58,0x64766b,0x7a6260][(k+style)%3],.96);
       part(W+.20,.24,.46,awn,u,ground-.82,.28,'awning');part(W+.20,.095,.045,ivory,u,ground-.96,.49);
      }
      shops++;
     }else if(street&&entry&&main){
      part(W+.20,.23,.26,trim,u,ground-.26,.14);
      if(arch)arches++;
     }
     if(k<n-1)part(.21,ground-plinth-.22,.22,base,u+gw/2,plinth+(ground-plinth-.22)/2,.11);
    }
   }
  }
 }
 // Additional upper story tiers on outer skyline towers. These sit on
 // actual physical volumes in part4-manhattan, so their shapes do not
 // become invisible collision boxes. Each tier has a narrower floorplate.
 function towerTier({x,z,w,d,h,baseY},style){
  const design=designs[style%designs.length],deco=design.kind==='deco',trim=mat(design.stone,.83),wall=surf(design.surface,design.wall,.92,Math.max(1,Math.round(w/2.5)),Math.max(1,Math.round(h/2.8)));
  const floors=Math.max(1,Math.round(h/2.8)),step=h/floors;
  for(const side of [-1,1])for(const front of [true,false]){
   const span=front?w:d,depth=front?d:w,a=front?(side>0?0:Math.PI):(side>0?Math.PI/2:-Math.PI/2),cx=front?x:x+side*depth/2,cz=front?z+side*depth/2:z,tx=Math.cos(a),tz=-Math.sin(a),nx=Math.sin(a),nz=Math.cos(a);
   const p=(W,H,D,M,u,y,o,shape='box')=>panel(W,H,D,M,cx+tx*u+nx*o,y,cz+tz*u+nz*o,a,shape);
   p(span-.015,h-.035,.023,wall,0,baseY+h/2,.016,'plane');
   const n=Math.max(2,Math.round(span/1.9)),bw=span/n;
   for(let k=0;k<n;k++){
    const u=-span/2+(k+.5)*bw;
    if(deco)p(.13,h-.12,.20,trim,u-bw*.48,baseY+h/2,.11);
    for(let j=0;j<floors;j++){const y=baseY+(j+.5)*step,W=bw*.65,H=step*.69;p(W+.10,H+.10,.12,trim,u,y,.10,'frame');p(W-.035,H-.04,.020,windowMats[(style+j+k)%8],u,y,.058,'plane');}
   }
   p(span+.09,.14,.30,trim,0,baseY+h-.09,.10);
  }
 }
 // Sky rows share compact faded window patterns; their physical silhouettes
 // vary by height, setbacks and roof machinery. They remain non-playing art.
 const farMaterials=['#778c9b','#9b8b7c','#91a5af','#acaba1'].map((color,i)=>M(0xffffff,tex(256,512,(c,W,H)=>{
  fill(c,0,0,W,H,color);
  const step=i===2?28:35;for(let y=12;y<H-12;y+=step){
   fill(c,0,y+step-4,W,3,'rgba(232,229,216,.18)');
   for(let x=14;x<W-10;x+=i===2?26:37){
    fill(c,x,y,i===2?17:19,step-13,'rgba(28,45,60,.36)');fill(c,x+1,y+1,4,step-15,'rgba(208,223,225,.18)');
   }
  }fill(c,0,0,W,7,'rgba(230,227,213,.30)');
 }),.88));
 const towerPane=M(0xffffff,windowMats[1]?.map||null,.32,.14);
 const roofDeck=M(0xffffff,roofTex,.98);
 return {facade,towerTier,sign,roofDeck,farMaterials,towerPane,roadTex,sidewalkTex,roofTex,
  stats:()=>({facadeCount,windows,shops,reliefCount,arches,residentialEntrances})};
}
