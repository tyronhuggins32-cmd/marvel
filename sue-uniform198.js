// Original retro garment construction following Sue's Annual #17 (pp.21,24,38)
// and #18 (pp.29,40) silhouettes: navy woven suit, scooped ivory yoke,
// high waistband, separate gauntlets and white ankle boots. No scanned artwork.
// The original anatomical shape and articulation remain the fit envelope.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const gauss=(x,m,w)=>Math.exp(-Math.pow((x-m)/w,2));
const mix=(a,b,t)=>a+(b-a)*t;
const byAngle=v=>typeof v==='function'?v:()=>v;
export function createSueUniform198(T){
 const texture=(()=>{
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');ctx.fillStyle='#7e7e7e';ctx.fillRect(0,0,64,64);
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){
   ctx.fillStyle=(i+j)%2?'#888888':'#737373';ctx.fillRect(i*2,j*2,2,2);
   ctx.fillStyle=(i+j)%2?'#838383':'#808080';ctx.fillRect(i*2+(j%2),j*2,1,1);
  }
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(12,12);t.anisotropy=2;return t;
 })();
 const fabric=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.89,metalness:0,bumpMap:texture,bumpScale:.002});
 const white=new T.MeshStandardMaterial({color:0xeceeea,roughness:.85,metalness:0,bumpMap:texture,bumpScale:.0016});
 const seam=new T.MeshStandardMaterial({color:0xcdd8df,roughness:.83,metalness:0});
 const ivoryLining=new T.MeshStandardMaterial({color:0xdce1df,roughness:.96,metalness:0});
 const sole=new T.MeshStandardMaterial({color:0xb9cad1,roughness:.93,metalness:0});
 
 const darkBlue=new T.Color(0x173e6c),panelBlue=new T.Color(0x2267a5),shadowBlue=new T.Color(0x143255),stitchBlue=new T.Color(0x25537e);
 const garments=[];
 
 // Cloth profiles stand clear of the anatomical shell, with localized seam
 // relief and soft garment folds rather than inflating anatomy itself.
 function blueColor(a,v,part){
  const s=Math.abs(Math.sin(a)),c=Math.cos(a);
  const panel=clamp((s-.40)/.5,0,1)*.82+Math.max(0,c)*.11;
  const col=darkBlue.clone().lerp(panelBlue,panel);
  if(c<-.35)col.lerp(shadowBlue,clamp((-c-.35)*.48,0,.34));
  const line=gauss(s,.87,.024)*.42;
  col.lerp(stitchBlue,line);
  if(part==='torso'&&v<.19)col.lerp(shadowBlue,.07);
  return col;
 }
 function displaced(surface,y,a,ease,kind,v=0){
  const p=surface.point(y,a),s=Math.sin(a),c=Math.cos(a);
  // Shaped panel seams and a few shallow clustered cloth gathers; not a
  // uniform normal inflation. The reference garment remains close-fitting.
  let gather=0;
  if(kind==='torso')gather=.0034*gauss(y,1.105,.052)*(.48+.52*Math.sin(a*5+y*82)**2)+.0019*gauss(Math.abs(s),.84,.045);
  if(kind==='pelvis')gather=.0022*gauss(y,.935,.040)*(.4+.6*Math.cos(a*5+y*62)**2);
  if(kind==='upperArm')gather=.0029*gauss(v,.82,.08)+.0017*gauss(v,.22,.13)*(1+Math.sin(a*3+v*37));
  if(kind==='forearm')gather=.0022*gauss(v,.77,.15)*(.6+.4*Math.cos(a*5+v*33));
  if(kind==='thigh')gather=.0028*gauss(v,.12,.10)*(1+Math.sin(a*3+v*21)*.5)+.0017*gauss(Math.abs(s),.9,.04);
  if(kind==='calf')gather=.0027*gauss(v,.13,.12)*(1+.4*Math.sin(a*3+v*25));
  if(kind==='boot')gather=.0022*gauss(v,.19,.09)*(.7+.3*Math.sin(a*4+v*24));
  const easeAmount=kind==='pelvis'?ease*(.31+.69*Math.sin(Math.PI*.5*v)):kind==='thigh'?ease*(.68+.32*Math.sin(Math.PI*.5*(1-v))):ease;
  if(kind==='yoke'||kind==='belt'||kind==='gauntlet'||kind==='boot')gather+=.0018*(gauss(v,.05,.06)+gauss(v,.95,.06));
  const r=easeAmount+Math.max(0,gather);
  p.x+=s*r;p.z+=c*r;return p;
 }
 function shell(parent,surface,{lo,hi,ease=.011,name,kind='torso',m=fabric,segments=44,spacing=.011,trim=false}){
  lo=byAngle(lo);hi=byAngle(hi);
  const rows=Math.max(5,Math.ceil(Math.abs(hi(0)-lo(0))/spacing),Math.ceil(Math.abs(hi(Math.PI)-lo(Math.PI))/spacing)),n=segments;
  const p=[],uv=[],id=[],colors=[],isBlue=m===fabric;
  for(let i=0;i<=rows;i++)for(let j=0;j<=n;j++){
   const t=i/rows,a=j/n*Math.PI*2,y=mix(lo(a),hi(a),t),point=displaced(surface,y,a,ease,kind,t);
   p.push(point.x,point.y,point.z);uv.push(j/n,(y*.63));
   if(isBlue){const col=blueColor(a,t,kind);colors.push(col.r,col.g,col.b);}
  }
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+1,c=a+n+1;id.push(a,b,c,b,c+1,c);}
  // Turn actual garment edges back towards the base anatomy to form a narrow
  // sewn thickness instead of leaving infinitely thin painted polygons.
  for(const [row,flip] of [[0,true],[rows,false]]){
   let k=p.length/3;
   for(let j=0;j<=n;j++){
    const a=j/n*Math.PI*2,y=row?hi(a):lo(a),q=displaced(surface,y,a,Math.max(.001,ease-(trim?.0017:.005)),kind,row?1:0);p.push(q.x,q.y,q.z);uv.push(j/n,y*.63);
    if(isBlue){const col=blueColor(a,row?1:0,kind);colors.push(col.r,col.g,col.b);}
   }
   for(let j=0;j<n;j++){let a=row*(n+1)+j,b=a+1,c=k+j,d=c+1;if(flip)id.push(a,c,b,b,c,d);else id.push(a,b,c,b,d,c);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(isBlue)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(id);g.computeVertexNormals();
  const o=new T.Mesh(g,m);parent.add(o);o.name=name;o.castShadow=true;o.receiveShadow=true;o.userData.annualCharacter=true;o.userData.garment=true;o.userData.inkWidth=trim?.0004:.0009;garments.push(o);
  return {o,surface,ease,kind,lo,hi};
 }
 function core(surface,name,whiteCore=false){
  surface.o.name='Sue anatomical fit envelope: '+name;
  surface.o.material=whiteCore?ivoryLining:surface.o.material;surface.o.userData.garmentCore=true;surface.o.userData.sculptedSurface=true;
  surface.o.castShadow=false;surface.o.receiveShadow=false;
 }
 function frontFit(part,x,y){
  // Project badge vertices onto the actual outer fitted textile instead of
  // the old base anatomy. Bisection compensates for the fabric's ease.
  let lo=-Math.PI/2,hi=Math.PI/2,point;
  for(let i=0;i<18;i++){const a=(lo+hi)/2;point=displaced(part.surface,y,a,part.ease,part.kind,clamp((y-part.lo(a))/(part.hi(a)-part.lo(a)),0,1));if(point.x<x)lo=a;else hi=a;}
  point.x=x;return point;
 }
 const edge=a=>1.468-.078*Math.max(0,Math.cos(a))+.010*Math.max(0,-Math.cos(a));
 function torso(parent,surface){
  core(surface,'torso');
  shell(parent,surface,{lo:a=>.85+.025*Math.pow(Math.abs(Math.sin(a)),1.4),hi:1.032,ease:.007,name:'Sue lower tailored pelvis fabric',kind:'pelvis'});
  const main=shell(parent,surface,{lo:1.066,hi:a=>edge(a)+.009,ease:.010,name:'Sue continuous fitted suit and collar',kind:'torso'});
  // Independent collar and belt carry their own thickness and material.
  shell(parent,surface,{lo:edge,hi:1.58,ease:.017,kind:'yoke',name:'Sue separate white scooped collar',m:white});
  shell(parent,surface,{lo:a=>edge(a)+.001,hi:a=>edge(a)+.007,ease:.021,kind:'yoke',name:'Sue collar turned cloth seam',m:seam,trim:true,spacing:.005});
  shell(parent,surface,{lo:1.5685,hi:1.577,ease:.021,kind:'yoke',name:'Sue neckline binding',m:white,trim:true,spacing:.004});
  shell(parent,surface,{lo:1.014,hi:1.080,ease:.0195,kind:'belt',name:'Sue separate ivory woven waistband',m:white,spacing:.006});
  for(const y of [1.015,1.072])shell(parent,surface,{lo:y,hi:y+.006,ease:.0235,kind:'belt',name:'Sue waistband stitched binding',m:seam,trim:true,spacing:.004});
  return {front:(x,y)=>frontFit(main,x,y)};
 }
 function upperArm(parent,surface){
  core(surface,'upper sleeve');
  shell(parent,surface,{lo:-.319,hi:.054,ease:.009,kind:'upperArm',name:'Sue sculpted shoulder and upper arm',segments:36});
 }
 function forearm(parent,surface){
  core(surface,'forearm');
  shell(parent,surface,{lo:-.066,hi:.020,ease:.009,kind:'forearm',name:'Sue forearm and seamless gloves',segments:36});
  shell(parent,surface,{lo:-.244,hi:-.055,ease:.013,kind:'gauntlet',name:'Sue separate ivory gauntlet shell',m:white,segments:36});
  shell(parent,surface,{lo:-.065,hi:-.056,ease:.0185,kind:'gauntlet',name:'Sue turned glove cuff seam',m:seam,segments:36,trim:true,spacing:.005});
 }
 function thigh(parent,surface){
  core(surface,'trouser thigh');
  shell(parent,surface,{lo:-.467,hi:.056,ease:.010,kind:'thigh',name:'Sue sculpted upper thigh and knee',segments:36});
 }
 function calf(parent,surface){
  core(surface,'calf');
  shell(parent,surface,{lo:-.154,hi:.02,ease:.009,kind:'calf',name:'Sue shaped calf with white boot',segments:36});
  shell(parent,surface,{lo:-.407,hi:-.143,ease:.012,kind:'boot',name:'Sue separate fitted white boot shaft',m:white,segments:36});
  shell(parent,surface,{lo:-.154,hi:-.144,ease:.0175,kind:'boot',name:'Sue turned boot opening seam',m:seam,segments:36,trim:true,spacing:.005});
 }
 function foot(parent,surface){
  core(surface,'boot foot',true);
  shell(parent,surface,{lo:.006,hi:.097,ease:.009,kind:'boot',name:'Sue independent white boot toe and heel',m:white,segments:36,spacing:.006});
  shell(parent,surface,{lo:.008,hi:.021,ease:.014,kind:'sole',name:'Sue fitted boot sole',m:sole,segments:36,trim:true,spacing:.005});
 }
 return {torso,upperArm,forearm,thigh,calf,foot,garments};
}
