// Original Midtown art pass. Geometry uses the existing immutable building
// footprints. Cornices, piers, glazed sash and storefront relief are instanced
// by the zone renderer; surface maps are hand-authored, shared and tiled.
export function createManhattanArchitecture233(T,{mobile=false,panel,mat}){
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
  fill(c,0,0,W,H,'#928b83');
  for(let row=0;row<24;row++)for(let col=-1;col<9;col++){
   const x=col*64+(row%2?32:0),y=row*H/24,v=Math.floor(172+rnd()*54);fill(c,x+1,y+1,62,H/24-2,'rgb('+v+','+Math.round(v*.96)+','+Math.round(v*.90)+')');
   fill(c,x+2,y+1,61,1.2,'rgba(255,255,255,.26)');fill(c,x+2,y+H/24-3,61,1.3,'rgba(30,24,20,.23)');
  }grain(c,W,H,4200,.12);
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
  const m=M(color,map,rough);materials.set(key,m);return m;
 }
 // Individually tinted window panes are shared across hundreds of sashes.
 // Lower reflections and interior blinds are rendered as material detail;
 // the surrounding frame, cavity and projecting sill remain true geometry.
 const glassColors=[['#8caeba','#304556'],['#a8c3c8','#4c606a'],['#738f9a','#263945'],['#8796a1','#384651'],['#cab99b','#5b5550'],['#83999d','#40545e'],['#86a4b5','#374d67']];
 const windowMats=glassColors.map(([a,b],i)=>M(0xffffff,tex(128,256,(c,W,H)=>{
  shade(c,0,0,W,H,a,b);c.fillStyle='rgba(220,239,244,.25)';c.beginPath();c.moveTo(0,0);c.lineTo(W*.84,0);c.lineTo(0,H*.72);c.closePath();c.fill();
  fill(c,0,H*.84,W,H*.16,'rgba(22,30,37,.27)');
  if(i===2||i===4){for(let y=12;y<H*.65;y+=11){fill(c,3,y,W-6,4,'rgba(228,218,189,.22)');}}
  if(i===3||i===5){fill(c,3,5,W*.23,H-10,'rgba(194,184,167,.38)');fill(c,W*.79,3,W*.2,H-8,'rgba(196,188,167,.36)');}
  // Fine inset sash lines in pane art; the casing and projecting sill
  // are modeled separately.
  fill(c,0,0,3,H,'rgba(33,42,47,.55)');fill(c,W-3,0,3,H,'rgba(33,42,47,.55)');
  fill(c,0,0,W,3,'rgba(33,42,47,.62)');fill(c,0,H-3,W,3,'rgba(33,42,47,.62)');
  fill(c,W*.5-1.2,3,2.4,H-6,'rgba(48,56,58,.66)');fill(c,3,H*.54,W-6,2,'rgba(50,58,61,.62)');
  grain(c,W,H,250,.07);
 }),.33,.11));
 const storefrontGlass=M(0xffffff,tex(256,256,(c,W,H)=>{
  shade(c,0,0,W,H,'#98b5ba','#344c54');
  fill(c,0,H*.69,W,H*.31,'#3f4142');fill(c,6,16,W-12,7,'rgba(229,230,200,.32)');
  for(let i=0;i<9;i++){const x=5+i*27;fill(c,x+rnd()*4,H*.46+rnd()*40,12+rnd()*10,28+rnd()*25,['#a38966','#65504b','#d4cf97','#67816b'][i%4]);}
  c.fillStyle='rgba(219,239,239,.22)';c.beginPath();c.moveTo(0,10);c.lineTo(W*.75,10);c.lineTo(0,H*.65);c.closePath();c.fill();
 }),.32,.08);
 const frame=mat(0x555b59,.65,.15),cavity=mat(0x292f33,.91), iron=mat(0x4d5050,.73,.15),bronze=mat(0x716354,.55,.24), wood=mat(0x514538,.88),ivory=mat(0xd5c9b1,.77),roofDark=mat(0x686963,.94);
 const designs=[
 {kind:'row',wall:0xb17b62,stone:0xcbab8c,base:0x8f7968,surface:'brick',bays:2.2,shops:['GROCERY','SHOE REPAIR','BOOKS']},
 {kind:'loft',wall:0xb09d8a,stone:0xcebd9c,base:0x86776a,surface:'brick',bays:2.7,shops:['TAILOR','NEWS','COFFEE']},
 {kind:'deco',wall:0xd2c5a8,stone:0xdacdb4,base:0x8a8980,surface:'stone',bays:1.90,shops:['METROPOLITAN','OFFICES','STATIONERY']},
 {kind:'market',wall:0xa66e58,stone:0xcaa589,base:0x9c806d,surface:'brick',bays:2.2,shops:['DELICATESSEN','MARKET','CAFE']},
 {kind:'row',wall:0xba9872,stone:0xd8c39e,base:0x8d7e6e,surface:'brick',bays:2.2,shops:['APARTMENTS','FLOWERS','LAUNDRY']},
 {kind:'deco',wall:0xc6b59a,stone:0xe1d7bb,base:0x8d8370,surface:'stone',bays:2.15,shops:['REGENCY','GIFTS','OFFICES']},
 {kind:'office',wall:0x9aa3a3,stone:0xb9c0b9,base:0x656f70,surface:'stucco',bays:2.5,shops:['PARK AVENUE','PRESS','OFFICES']},
 {kind:'warehouse',wall:0xa09283,stone:0xb9afa0,base:0x786d63,surface:'brick',bays:2.8,shops:['DELIVERIES','WEST END','SUPPLIES']},
 {kind:'market',wall:0xc19374,stone:0xddbb91,base:0x8d6e5d,surface:'brick',bays:2.20,shops:['PHARMACY','DINER','BAKERY']},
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
 let facadeCount=0,windows=0,shops=0,reliefCount=0;
 function facade(b,style){
  facadeCount++;
  const design=designs[style%designs.length],{x,z,w,h,d}=b;
  const kind=design.kind,ground=Math.min(3.05,h*.40),count=Math.max(1,Math.round((h-ground)/2.70)),step=(h-ground)/count;
  const trim=mat(design.stone,.87),base=mat(design.base,.85),accent=mat(0x626269,.91);
  const wallMat=surf(design.surface,design.wall,.95,Math.max(1,Math.round(w/2.3)),Math.max(1,Math.round(h/2.7)));
  // Each side has its own actual masonry coursing; geometry is kept within
  // a narrow relief envelope relative to the immutable physical footprint.
  for(let side=0;side<4;side++){
   const front=side<2,sg=side%2===0?1:-1,a=front?(sg>0?0:Math.PI):(sg>0?Math.PI/2:-Math.PI/2),span=front?w:d,depth=front?d:w;
   const cx=front?x:x+sg*depth/2,cz=front?z+sg*depth/2:z,tx=Math.cos(a),tz=-Math.sin(a),nx=Math.sin(a),nz=Math.cos(a);
   const part=(W,H,D,M,u,y,o=.015,shape='box')=>{panel(W,H,D,M,cx+tx*u+nx*o,y,cz+tz*u+nz*o,a,shape);reliefCount++;};
   // Surface panels use unique tile scale, not stretched window and brick images.
   part(span-.018,h-.05,.023,front?wallMat:surf(design.surface,design.wall,.95,Math.max(1,Math.round(d/2.3)),Math.max(1,Math.round(h/2.7))),0,h/2,.018,'plane');
   const bayN=clamp(Math.round(span/design.bays),3,7),bayW=span/bayN;
   // Art deco and older lofts have deeply legible structural pilasters.
   if(kind==='deco'||kind==='office'||kind==='loft'){
    for(let k=0;k<=bayN;k++){const u=-span/2+.10+k*(span-.2)/bayN;part(kind==='deco'?.20:.13,h-.34,.17,trim,u,h/2,.072);}
   }else{
    for(let u of [-span/2+.18,span/2-.18])part(.30,h-.20,.24,trim,u,h/2,.10);
   }
   // Stone entrance plinth and continuous cornices, roof silhouette layers.
   part(span+.03,.20,.21,base,0,.12,.078);
   part(span+.12,.17,.30,trim,0,ground-.10,.10);
   part(span+.08,.07,.34,base,0,ground-.20,.12);
   part(span+.21,.16,.31,trim,0,h-.17,.11);
   part(span+.25,.10,.39,base,0,h-.055,.13);
   if(kind==='deco'){part(span+.11,.12,.24,trim,0,h-.54,.092);}
   // Upper floors. The frame casts a physically modeled reveal around a
   // smaller pane; sill/cap are separate narrow projecting stonework.
   for(let floor=0;floor<count;floor++){
    const y=ground+(floor+.5)*step;
    if((kind==='deco'||kind==='loft'||kind==='office')&&floor%2===0)part(span-.05,.080,.19,trim,0,ground+floor*step+.08,.085);
    for(let k=0;k<bayN;k++){
     const u=-span/2+(k+.5)*bayW,W=bayW*(kind==='deco'?.54:kind==='office'?.80:kind==='warehouse'?.78:kind==='loft'?.71:.60),H=step*(kind==='office'?.72:.62);
     const F=kind==='deco'?trim:kind==='office'?frame:trim,shape=(floor+k+side+style)%11,glass=windowMats[(shape===0?4:shape%6)];
     // Offset shadow casing beneath the pane is a real recessed-looking surround.
     part(W+.19,H+.19,.14,F,u,y,.104,'frame');

     part(W-.025,H-.025,.022,glass,u,y,.059,'plane');
     if(kind==='office'){
      part(W+.14,.24,.12,base,u,y-H/2-.14,.073);
     }else{
      part(W+.25,.10,.28,trim,u,y-H/2-.095,.12);
      if(!mobile||kind==='deco')part(W+.21,.084,.21,trim,u,y+H/2+.094,.095);
     }
     if(!mobile){
      part(.052,H-.12,.028,kind==='deco'?bronze:frame,u,y,.086);
      if(kind!=='office'&&kind!=='deco')part(W-.10,.046,.028,frame,u,y-.08,.086);
     }
     if(kind==='row'&&floor===count-1&&!mobile){
      part(.12,.16,.19,trim,u,y+H/2+.15,.10);
     }
     windows++;
    }
   }
   // Every block has three street bays, with plausible front doors, display
   // glazing, deep sign fascias, transoms and masonry piers. Side faces use
   // service glazing instead of repeating storefront branding everywhere.
   const n=3,gw=span/n;
   for(let k=0;k<n;k++){
    const u=-span/2+(k+.5)*gw,ww=gw*.80,hh=ground*.68,py=.14+hh*.5,frontShop=front&&(kind==='market'||kind==='row'||kind==='loft'||kind==='warehouse'),isDoor=k===1;
    part(ww+.19,hh+.17,.17,trim,u,py,.12,'frame');

    part(ww-.06,hh-.05,.026,isDoor?windowMats[2]:storefrontGlass,u,py,.075,'plane');
    if(isDoor){part(.085,hh-.08,.055,kind==='deco'?bronze:wood,u,py,.12);part(.13,.45,.08,bronze,u+.22,py-.10,.15);}
    else part(.075,hh-.12,.045,frame,u,py,.12);
    part(ww-.11,.075,.045,frame,u,py+hh*.31,.12);
    // Sign board face slightly raised; not an entire painted low-rise wall.
    if(frontShop){
     const bg=['#4e4b39','#8c5149','#355b60'][style%3];
     part(ww+.12,Math.min(.44,ground*.16),.13,sign(design.shops[k],bg),u,ground*.82,.153);
     shops++;
     if(kind==='market'&&!isDoor){
      // Little real awning valance; shallow and inside facade relief envelope.
      const awn=mat(style%2===0?0x876555:0x7a876b,.94);
      part(ww+.12,.11,.34,awn,u,ground*.71,.22);
      part(ww+.12,.10,.06,ivory,u,ground*.655,.38);
     }
    }else {
      part(ww+.04,.125,.16,base,u,ground*.83,.145);
    }
    if(k<2)part(.23,ground-.26,.24,trim,u+gw/2,ground*.5,.087);
   }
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
 return {facade,sign,roofDeck,farMaterials,towerPane,roadTex,sidewalkTex,roofTex,
  stats:()=>({facadeCount,windows,shops,reliefCount})};
}
