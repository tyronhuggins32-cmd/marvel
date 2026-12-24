// Original painted comic architecture: window recesses, masonry courses,
// carved surrounds, shop bays and roof bands. No scanned assets or mission logic.
export function createManhattanArchitecture221(T,{mobile=false,panel,mat}){
 const designs=[
  {wall:'#aa7867',base:'#75534c',trim:'#d5b191',ink:'#4e3b3d',window:'#4a6578',kind:'row',shops:['BROWNSTONE','MORNING PAPER','BOOKS']},
  {wall:'#ae9890',base:'#81717a',trim:'#dfc8b0',ink:'#554c55',window:'#526d80',kind:'loft',shops:['TAILOR','FIFTH AVE','CAFE']},
  {wall:'#bdb2a1',base:'#807c75',trim:'#ece0c6',ink:'#595c62',window:'#4e718b',kind:'deco',shops:['METROPOLITAN','TICKETS','NEWS']},
  {wall:'#9c7469',base:'#694b48',trim:'#d8b69b',ink:'#503d43',window:'#526b7b',kind:'market',shops:['DELICATESSEN','MARKET','COFFEE']},
  {wall:'#b99b7e',base:'#82654f',trim:'#e4cbaa',ink:'#6c5046',window:'#43677b',kind:'row',shops:['APARTMENTS','FLOWERS','LAUNDRY']},
  {wall:'#d0b99c',base:'#9b8675',trim:'#eee0c2',ink:'#706459',window:'#5a7483',kind:'deco',shops:['REGENCY','GIFTS','STATIONERY']},
  {wall:'#a08378',base:'#78635b',trim:'#d6b59c',ink:'#54494a',window:'#496b80',kind:'loft',shops:['PRESS','MIDTOWN','CLEANERS']},
  {wall:'#8d8290',base:'#686271',trim:'#bcb2b2',ink:'#443f50',window:'#54758c',kind:'warehouse',shops:['DELIVERIES','WEST END','SUPPLIES']},
  {wall:'#b58e78',base:'#8e6c60',trim:'#e2ba95',ink:'#674c47',window:'#456475',kind:'market',shops:['GROCERY','DINER','PHARMACY']},
 ];
 const labelCache=new Map();
 const gradient=(ctx,x,y,w,h,a,b)=>{const g=ctx.createLinearGradient(x,y,x+w*.17,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 function canvasTexture(w,h,paint){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(!ctx)return null;
  paint(ctx,w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
 }
 function imageMaterial(texture,color=0xffffff){return new T.MeshStandardMaterial({map:texture,color,roughness:.84,metalness:.02});}
 // Panels are painted in world-aligned proportions, with bounded architectural
 // detail resolution. Repeated brick courses follow building dimensions,
 // instead of stretching a single huge brick texture over a skyscraper.
 function facadeTexture(design,floors,bays,seed,hasShop){
  return canvasTexture(512,mobile?768:1024,(c,W,H)=>{
   let s=seed>>>0;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
   const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
   const line=(x,y,X,Y,col,width=2)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
   const floor=H/floors,bay=W/bays,top=12;
   box(0,0,W,H,gradient(c,0,0,W,H,design.wall,design.base));
   // Engraved masonry: actual architectural courses and offset joints.
   const rows=design.kind==='deco'?floors*3:floors*11,step=H/rows,brickW=design.kind==='deco'?87:33;
   for(let j=0;j<rows;j++){
    const yy=j*step;
    for(let x=-(j%2)*brickW*.5;x<W;x+=brickW){box(x+1,yy+1,brickW-2,step-2,r()<.5?'rgba(255,244,222,.045)':'rgba(45,35,46,.045)');line(x,yy,x,yy+step,'rgba(51,42,47,.24)',1);}
    line(0,yy,W,yy,'rgba(58,47,50,.27)',1);
    line(0,yy+1.7,W,yy+1.7,'rgba(255,237,210,.16)',1);
   }
   // Hand-inked upper stories: different frame profiles and depth shading,
   // lit rooms, draperies and real divided-light mullions.
   for(let j=0;j<floors-1;j++){
    let y=j*floor+floor*.20, h=floor*.60;
    for(let k=0;k<bays;k++){
     let width=bay*(design.kind==='warehouse'?.78:design.kind==='loft'?.69:design.kind==='deco'?.49:.59);
     let x=(k+.5)*bay-width*.5, surround=design.kind==='deco'?5:4;
     box(x-surround,y-surround,width+surround*2,h+surround*2,design.ink);
     box(x-surround+2,y-surround+1,width+surround-1,h+surround*2-3,design.trim);
     box(x,y,width,h,'#293747');
     const warm=r()<.12,light=warm?'#e6d3a1':r()<.24?'#a3bbc3':design.window;
     box(x+3,y+3,width-6,h-6,gradient(c,x,y,width,h,light,warm?'#76694e':'#263c50'));
     // Diagonal reflected sky and interior curtain on selected rooms.
     c.fillStyle=warm?'rgba(247,220,174,.24)':'rgba(215,235,240,.20)';c.beginPath();c.moveTo(x+5,y+4);c.lineTo(x+width*.60,y+4);c.lineTo(x+5,y+h*.69);c.closePath();c.fill();
     if(r()<.27){box(x+3,y+3,width*.18,h-6,'rgba(213,174,153,.75)');line(x+width*.15,y+3,x+width*.15,y+h-4,'rgba(95,64,71,.45)',2);}
     box(x+width*.49,y+3,2.5,h-6,design.trim);
     if(design.kind!=='deco')box(x+3,y+h*.53,width-6,2.3,design.trim);
     if(design.kind==='warehouse')for(let m=1;m<=3;m++)line(x+3,y+h*m/4,x+width-3,y+h*m/4,'#a6b0ad',1.5);
     // Stone lintels and cast sill shadow.
     box(x-4,y+h+2,width+8,3,design.trim);box(x-3,y+h+5,width+6,2,design.ink);
     if(design.kind==='row'){
      c.strokeStyle=design.trim;c.lineWidth=4;c.beginPath();c.moveTo(x-4,y);c.quadraticCurveTo(x+width/2,y-floor*.14,x+width+4,y);c.stroke();
     }else if(design.kind==='deco'){box(x+width*.25,y-5,width*.50,3,design.trim);}
     else{box(x-5,y-4,width+10,4,design.trim);}
    }
    if(j%3===2||design.kind==='row')box(0,(j+1)*floor-4,W,4,design.trim);
   }
   // Street base with framed plate glass, transoms, entrance and striped
   // canvas on the mercantile blocks. Legible painted period signage.
   let sy=H-floor;
   box(0,sy,W,floor,design.base);
   box(0,sy,W,5,design.ink);box(0,sy+5,W,6,design.trim);
   for(let k=0;k<3;k++){
    const x=k*W/3+8,w=W/3-16,yy=sy+floor*.39,hh=floor*.53;
    box(x-4,yy-4,w+8,hh+8,design.trim);box(x,yy,w,hh,'#303c43');
    box(x+4,yy+4,w-8,hh-8,gradient(c,x,yy,w,hh,'#91b4bb','#405968'));
    box(x+w*.47,yy+4,5,hh-7,design.trim);
    box(x+4,yy+hh*.25,w-8,3,design.trim);
    if(k===1){box(x+w*.56,yy+hh*.56,5,2,design.trim);}
    else{for(let m=0;m<4;m++)box(x+8+m*(w-12)/4,yy+hh*.69,9,hh*.22,m%2?'#b89475':'#e0b16c');}
    if(hasShop){
     box(x,sy+floor*.11,w,floor*.23,design.ink);
     c.font='bold '+Math.max(11,Math.min(18,floor*.12))+'px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=design.trim;c.fillText(design.shops[k],x+w/2,sy+floor*.23,w-8);
    }
    if(design.kind==='market'&&k!==1){
     let n=10,l=w/n;for(let q=0;q<n;q++)box(x+q*l,yy,l+1,floor*.12,q%2?design.trim:'#894a4d');
    }
   }
   box(0,H-7,W,7,design.trim);box(0,0,W,top,design.trim);line(0,top,W,top,design.ink,3);
   for(const x of [2,W-9]){box(x,0,7,H,'rgba(255,231,197,.30)');line(x+7,0,x+7,H,'rgba(72,42,46,.30)',2);}
   // Restrained cross-hatching keeps it graphic without noisy repeating dots.
   for(let k=0;k<450;k++){let x=r()*W,y=r()*H;box(x,y,1+r()*2,1,'rgba(68,50,55,.10)');}
  });
 }
 function facade(b,style){
  const {x,z,w,h,d}=b,design=designs[style%designs.length],floors=Math.max(3,Math.round(h/2.5)),bays=Math.max(3,Math.round(w/2.25));
  const tex=facadeTexture(design,floors,bays,Math.round(x*1231+z*2311+h*123),style%3!==1);
  const baked=tex?imageMaterial(tex):mat(parseInt(design.wall.slice(1),16));
  const trim=mat(parseInt(design.trim.slice(1),16)),shadow=mat(parseInt(design.ink.slice(1),16)),base=mat(parseInt(design.base.slice(1),16));
  for(const side of [-1,1]){
   panel(w,h-.045,.022,baked,x,h/2,z+side*(d/2+.018),side<0?Math.PI:0);
   panel(d,h-.045,.022,baked,x+side*(w/2+.018),h/2,z,side>0?Math.PI/2:-Math.PI/2);
   // Three-dimensional continuous cornices and banded bases deliberately
   // replace hundreds of thin, identical window-box instances.
   for(const [y,w2,depth,c] of [[h-.08,.26,.27,trim],[h-.23,.12,.18,shadow],[h-.40,.19,.24,trim],[.10,.16,.24,base],[h/floors+.04,.10,.13,trim]]){
    panel(w+.26,w2,depth,c,x,y,z+side*d/2);panel(d+.26,w2,depth,c,x+side*w/2,y,z,Math.PI/2);
   }
   if(design.kind==='deco'||design.kind==='loft'){
    for(let k=1;k<bays;k++){
     panel(.13,h-.7,.11,trim,x-w/2+k*w/bays,h/2,z+side*(d/2+.06));panel(.13,h-.7,.11,trim,x+side*(w/2+.06),h/2,z-d/2+k*d/bays,Math.PI/2);
    }
   }
   if(design.kind==='row'||design.kind==='market'){
    for(let k=0;k<bays;k++){
     panel(w/bays*.55,.10,.24,trim,x-w/2+(k+.5)*w/bays,h-.56,z+side*(d/2+.07));
     panel(d/bays*.55,.10,.24,trim,x+side*(w/2+.07),h-.56,z-d/2+(k+.5)*d/bays,Math.PI/2);
    }
   }
  }
 }
 function sign(label,background='#283e4e',ink='#efe4c9'){
  const key=label+background+ink;if(labelCache.has(key))return labelCache.get(key);
  const tex=canvasTexture(512,96,(c,W,H)=>{
   c.fillStyle=background;c.fillRect(0,0,W,H);c.strokeStyle=ink;c.lineWidth=5;c.strokeRect(7,7,W-14,H-14);
   c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold 44px Georgia, serif';c.fillText(label,W/2,H/2+1,W-40);
  });
  const m=tex?imageMaterial(tex):mat(parseInt(background.slice(1),16));labelCache.set(key,m);return m;
 }
 const towerGlass=canvasTexture(256,320,(c,W,H)=>{
  c.fillStyle=gradient(c,0,0,W,H,'#8dbac9','#304c69');c.fillRect(0,0,W,H);
  c.fillStyle='rgba(210,235,239,.40)';c.beginPath();c.moveTo(0,0);c.lineTo(W*.75,0);c.lineTo(0,H*.82);c.closePath();c.fill();
  c.fillStyle='rgba(229,238,225,.15)';c.fillRect(0,12,W,10);c.fillRect(0,H-16,W,5);
  c.strokeStyle='#28394c';c.lineWidth=10;c.strokeRect(5,5,W-10,H-10);
 });
 const farMaterials=['#8589a1','#93879f','#a39aab','#9ba7b7'].map(color=>{
  const tex=canvasTexture(256,512,(c,W,H)=>{
   c.fillStyle=color;c.fillRect(0,0,W,H);
   for(let y=19;y<H-19;y+=37){c.fillStyle='rgba(255,239,218,.12)';c.fillRect(0,y+23,W,2);for(let x=18;x<W-12;x+=36){
    c.fillStyle='rgba(41,50,75,.20)';c.fillRect(x,y,17,21);
    c.fillStyle='rgba(221,230,238,.13)';c.fillRect(x,y,16,2);
   }}
   c.fillStyle='rgba(218,217,225,.25)';c.fillRect(0,0,W,8);c.fillRect(W-9,0,8,H);
  });return tex?imageMaterial(tex):mat(parseInt(color.slice(1),16));
 });
 const roofTexture=canvasTexture(512,512,(c,W,H)=>{
  c.fillStyle='#a09a96';c.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=64)for(let x=0;x<W;x+=128){
   c.fillStyle=((x+y)/64)%3===0?'#a8a19b':'#96928f';c.fillRect(x+1,y+1,126,62);
   c.strokeStyle='rgba(36,39,47,.24)';c.strokeRect(x+.5,y+.5,127,63);
   c.fillStyle='rgba(237,225,208,.17)';c.fillRect(x+1,y+2,126,1);
  }
  let r=42;for(let i=0;i<7000;i++){r=(Math.imul(r,1664525)+1013904223)>>>0;c.fillStyle='rgba(61,54,56,.08)';c.fillRect(r%W,(r>>>10)%H,2,1);}
 });
 return {facade,sign,roofDeck:roofTexture?imageMaterial(roofTexture):mat(0x918b86),farMaterials,towerPane:towerGlass?imageMaterial(towerGlass):mat(0x779cac,.50,.12)};
}
