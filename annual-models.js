import {createSueUniform198} from './sue-uniform198.js?v=198';
import {createReed188} from './reed-model.js?v=198';
import {createPerformance,stepPerformance,sampleFoot,solveLeg,poseSecondary,plantedFoot} from './motion-quality.js?v=215';
// Sculpted character art from Fantastic Four Annual #17 pp.21,24,38,
// #18 pp.17,29 and #19 pp.22,39.  Chapter One uses the #17 silhouettes.
// Smooth profiles + surface-fit features and material regions keep costume
// boundaries on the anatomy rather than stacking primitive objects.

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const gaussian=(x,mu,s)=>Math.exp(-Math.pow((x-mu)/s,2));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const rgb=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255];

function interp(rings,y){
 let i=0;while(i<rings.length-2&&rings[i+1][0]<y)i++;
 const a=rings[i],b=rings[i+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1),h=b[0]-a[0];
 const out=[y];
 for(let k=1;k<5;k++){
  const p=a[k]||0,q=b[k]||0,prev=rings[Math.max(0,i-1)],next=rings[Math.min(rings.length-1,i+2)];
  const slope=(q-p)/h,sm=(q-(prev[k]||0))/(b[0]-prev[0]),sn=((next[k]||0)-p)/(next[0]-a[0]);
  const m=slope===0?0:(Math.sign(sm)===Math.sign(slope)?Math.sign(sm)*Math.min(Math.abs(sm),3*Math.abs(slope)):0);
  const n=slope===0?0:(Math.sign(sn)===Math.sign(slope)?Math.sign(sn)*Math.min(Math.abs(sn),3*Math.abs(slope)):0);
  out[k]=(2*t*t*t-3*t*t+1)*p+(t*t*t-2*t*t+t)*m*h+(-2*t*t*t+3*t*t)*q+(t*t*t-t*t)*n*h;
 }
 return out;
}

function mesh(T,parent,g,m,name){
 const o=new T.Mesh(g,m);o.name=name;o.castShadow=true;o.receiveShadow=true;
 o.userData.annualCharacter=true;parent.add(o);return o;
}
function profile(T,parent,rings,material,opt={}){
 rings=[...rings].sort((a,b)=>a[0]-b[0]);
 const lo=rings[0][0],hi=rings.at(-1)[0],n=opt.segments||48,rows=Math.max(12,Math.ceil((hi-lo)/(opt.spacing||.012)));
 const p=[],id=[],colors=[],cObj=new T.Color();
 function point(y,a){
  const [,rx,rz,cx,cz]=interp(rings,y),sin=Math.sin(a),cos=Math.cos(a),sn=opt.exponent||1;
  const x=cx+Math.max(.001,rx)*Math.sign(sin)*Math.pow(Math.abs(sin),sn);
  let z=cz+Math.max(.001,rz)*Math.sign(cos)*Math.pow(Math.abs(cos),sn);
  if(opt.relief)z+=opt.relief(x,y,cos);
  return new T.Vector3(x,y,z);
 }
 function front(x,y){
  const [,rx,,cx]=interp(rings,y),r=clamp((x-cx)/Math.max(.001,rx),-.985,.985),a=Math.asin(Math.sign(r)*Math.pow(Math.abs(r),1/(opt.exponent||1)));
  return point(y,a);
 }
 const colorAt=opt.color;
 for(let j=0;j<=rows;j++)for(let k=0;k<n;k++){
  const y=mix(lo,hi,j/rows),a=k/n*Math.PI*2,q=point(y,a);
  p.push(q.x,q.y,q.z);
  if(colorAt){const c=colorAt(q.x,y,Math.cos(a),a);cObj.setHex(c);colors.push(cObj.r,cObj.g,cObj.b);}
 }
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){
  const a=j*n+k,b=j*n+(k+1)%n,c=a+n,d=b+n;id.push(a,b,c,b,d,c);
 }
 // The center caps share boundary vertices (smooth closed shells).
 for(const [row,up] of [[0,false],[rows,true]]){
  const [, , , cx,cz]=interp(rings,row?hi:lo),c=p.length/3,y=row?hi:lo;p.push(cx,y,cz);
  if(colorAt){cObj.setHex(colorAt(cx,y,0,0));colors.push(cObj.r,cObj.g,cObj.b);}
  for(let i=0;i<n;i++){const a=row*n+i,b=row*n+(i+1)%n;id.push(c,...(up?[a,b]:[b,a]));}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(colorAt)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(id);g.computeVertexNormals();
 return {o:mesh(T,parent,g,material,opt.name||'anatomical shell'),point,front};
}

// Closed tapered anatomical sweep; ends buried in adjoining surfaces.
function sweepGeometry(T,points,width,depth,opt={}){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),p=[],id=[],n=opt.steps||16,ring=opt.ring||12;
 let frame=new T.Vector3(0,0,1);
 for(let i=0;i<=n;i++){
  const t=i/n,q=curve.getPoint(t),dir=curve.getTangent(t).normalize();
  let side=new T.Vector3().crossVectors(dir,frame).normalize();if(side.lengthSq()<.001)side=new T.Vector3().crossVectors(dir,new T.Vector3(0,1,0)).normalize();
  let up=new T.Vector3().crossVectors(dir,side).normalize();frame=up.clone().negate();
  const taper=opt.taper?opt.taper(t):.16+.84*Math.pow(Math.sin(Math.PI*(t*.96+.02)),.70);
  for(let k=0;k<ring;k++){const a=k/ring*Math.PI*2,v=q.clone().addScaledVector(side,Math.cos(a)*width*taper).addScaledVector(up,Math.sin(a)*depth*taper);p.push(v.x,v.y,v.z);}
 }
 for(let i=0;i<n;i++)for(let j=0;j<ring;j++){const a=i*ring+j,b=i*ring+(j+1)%ring;id.push(a,b,a+ring,b,b+ring,a+ring);}
 const ends=[curve.getPoint(0),curve.getPoint(1)];
 for(let e=0;e<2;e++){const c=p.length/3,q=ends[e];p.push(q.x,q.y,q.z);for(let j=0;j<ring;j++){const a=(e?n:0)*ring+j,b=(e?n:0)*ring+(j+1)%ring;id.push(c,...(e?[a,b]:[b,a]));}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return g;
}
function lock(T,parent,m,points,w,d,name='sculpted hair lock',opts={}){return mesh(T,parent,sweepGeometry(T,points,w,d,opts),m,name);}
function batch(T,parent,m,geometries,name){
 if(!geometries.length)return;
 const p=[],normal=[],ix=[];for(const g of geometries){const off=p.length/3;for(const v of g.attributes.position.array)p.push(v);for(const v of g.attributes.normal.array)normal.push(v);for(const i of g.index.array)ix.push(i+off);g.dispose();}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setIndex(ix);return mesh(T,parent,g,m,name);
}
function material(T,color,roughness=.8){return new T.MeshStandardMaterial({color,roughness,metalness:0});}
function eyePatch(T,head,front,cx,cy,w,h,m,depth=.005,style='almond'){
 const p=[],idx=[],rs=7,cols=24;
 for(let j=0;j<=rs;j++)for(let i=0;i<=cols;i++){
  const u=-1+2*i/cols,arc=style==='almond'?Math.pow(Math.max(0,1-u*u),.8):Math.sqrt(Math.max(0,1-u*u));
  const y=cy+(j/rs*2-1)*h*arc+.0017*u;
  const x=cx+u*w,sf=front(x,y),z=sf.z+depth+Math.max(0,1-u*u)*.003*Math.sin(j/rs*Math.PI);p.push(x,y,z);
 }
 for(let j=0;j<rs;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i;idx.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
 return mesh(T,head,g,m,style);
}
function trace(T,head,front,points,m,w,d=.0015,depth=.005,name='facial detail'){
 return lock(T,head,m,points.map(([x,y])=>[x,y,front(x,y).z+depth]),w,d,name,{steps:12,ring:8});
}

function sculptFace(T,parent,opt){
 const male=opt.male,skin=material(T,opt.skin||0xeab695,.76),iris=material(T,opt.iris||0x32647d,.53),
 eyeWhite=material(T,0xfcf8ef,.64),dark=material(T,0x332526,.9),lip=material(T,male?0x9e624b:0xb76664,.72),
 brow=material(T,male?0x573b29:0xa87531,.88),fine=material(T,male?0xaa775c:0xd69a87,.9);
 const rings=male?[[-.166,.037,.035,0,.027],[-.145,.079,.068,0,.019],[-.105,.107,.088,0,.005],[-.055,.119,.101],[.006,.120,.104],[.060,.119,.103],[.116,.116,.100],[.161,.092,.085],[.187,.003,.003,0,-.006]]:
 [[-.151,.025,.034,0,.023],[-.139,.056,.059,0,.018],[-.109,.077,.078,0,.010],[-.063,.099,.093],[.007,.110,.100],[.058,.109,.100],[.112,.101,.094],[.15,.080,.072],[.175,.003,.003,0,-.010]];
 const f=(x,y,c)=>{
  const a=Math.max(0,c),front=a*a,L=male?1:0.90,ax=Math.abs(x);
  const browBone=.010*gaussian(ax,.047,.030)*gaussian(y,.052,.024);
  const socket=-.016*gaussian(ax,.047,.030)*gaussian(y,.025,.029);
  const cheek=.017*gaussian(ax,.070,.035)*gaussian(y,-.012,.043);
  const hollow=-(male?.010:.004)*gaussian(ax,.075,.026)*gaussian(y,-.068,.026);
  const nose=(.040*gaussian(x,0,.021)*gaussian(y,-.021,.042)+.018*gaussian(x,0,.015)*gaussian(y,.035,.035))*L;
  const nostril=.008*gaussian(ax,.020,.010)*gaussian(y,-.043,.012);
  const mouth=.012*gaussian(x,0,.046)*gaussian(y,-.084,.021);
  const chin=.010*gaussian(x,0,.046)*gaussian(y,-.121,.019);
  return front*(browBone+socket+cheek+hollow+nose+nostril+mouth+chin);
 };
 const surface=profile(T,parent,rings,skin,{spacing:.005,segments:64,relief:f,exponent:male?.86:.96,name:male?'Reed sculpted facial anatomy':'Sue sculpted facial anatomy'});
 const front=surface.front;
 for(const s of [-1,1]){
  const cx=s*.046,cy=.024,w=male?.027:.028,h=male?.0097:.0125;
  eyePatch(T,parent,front,cx,cy,w,h,eyeWhite,.006);
  // Circular irises built as the same surface-aligned patch; no protruding eyeball spheres.
  eyePatch(T,parent,front,cx,cy,.0105,h*.91,iris,.0087,'round blue iris');
  eyePatch(T,parent,front,cx,cy,.0047,h*.55,dark,.0102,'round pupil');
  // Eyelids, tear ducts, tapered brow and lower lip trace on skin.
  trace(T,parent,front,[[cx-w,cy],[cx-w*.45,cy+h*.95],[cx+w*.28,cy+h],[cx+w,cy+.001]],dark,male?.0022:.003,.0015,.009,'upper eyelid');
  trace(T,parent,front,[[cx-w,cy],[cx,cy-h*.91],[cx+w,cy+.001]],fine,.0019,.0012,.008,'lower lid');
  const bx=s*.046;
  trace(T,parent,front,[[bx-s*.027,.047],[bx-s*.009,.054+(male?.001:.004)],[bx+s*.011,.054],[bx+s*.029,.045]],brow,male?.0065:.0045,.002,.006,'shaped brow');
  trace(T,parent,front,[[s*.012,-.047],[s*.023,-.048],[s*.029,-.044]],dark,.0025,.001,.004,'nostril detail');
  if(male){trace(T,parent,front,[[s*.077,-.038],[s*.087,-.060],[s*.077,-.079]],fine,.0017,.001,.003,'cheek crease');}
  // anatomically shaped ear helix, hollow concha and earlobe.
  const ex=s*(male?.119:.107),earPts=[[ex-s*.006,.029,-.008],[ex+s*.012,.041,-.012],[ex+s*.019,.008,-.012],[ex+s*.009,-.032,-.002],[ex-s*.004,-.037,.006]];
  lock(T,parent,skin,earPts,.010,.011,'ear helix',{steps:12,ring:9});
  lock(T,parent,fine,[[ex+s*.004,.016,.001],[ex+s*.011,.006,.003],[ex+s*.004,-.020,.009]],.005,.003,'ear concha',{steps:8,ring:8});
 }
 const mouthY=male?-.083:-.086,half=male?.042:.035;
 trace(T,parent,front,[[-half,mouthY+.001],[-half*.5,mouthY+.004],[0,mouthY+.002],[half*.48,mouthY+.004],[half,mouthY+.001]],lip,male?.0030:.006,.0017,.007,'upper lip');
 trace(T,parent,front,[[-half*.9,mouthY-.002],[0,mouthY-.005],[half*.9,mouthY-.002]],dark,.0018,.001,.009,'mouth seam');
 trace(T,parent,front,[[-half*.72,mouthY-.008],[0,mouthY-.011],[half*.72,mouthY-.008]],lip,male?.0035:.006,.0017,.006,'lower lip');
 return {surface,skin};
}

export function sculptReedHair(T,head){
 const brown=material(T,0x533622,.87),gold=material(T,0x80512e,.84),silver=material(T,0xe0e2dc,.87),silverShade=material(T,0xb2b9b9,.89);
 // Head hugging scalloped hairline with a silver temple arc.  The top is brown
 // in all three reference annuals, with white sideburns curling to the nape.
 profile(T,head,[[.062,.115,.105,0,-.019],[.106,.128,.114,0,-.013],[.174,.122,.108,0,-.010],[.208,.083,.083,0,-.018],[.218,.003,.003,0,-.02]],brown,{spacing:.008,name:'Reed continuous swept scalp'});
 const b=[],high=[],s=[],silverLines=[];
 for(let k=0;k<15;k++){
  const t=k/14,x=mix(-.102,.102,t),y=.126+.022*(1-Math.abs(t-.5)*2);
  const pts=[[x,y,.088+.013*Math.sin(t*Math.PI)],[x+.012,.191+.012*Math.sin(k*.62),.070],[x*.85+.014,.214,-.008],[x*.78,.193,-.084],[x*.62,.135,-.119]];
  (k%3===0?high:b).push(sweepGeometry(T,pts,.015+.003*Math.sin(k),.010,{steps:14,ring:9}));
 }
 // Separate lock paths form the familiar small forehead wave—not an oversized pompadour.
 b.push(sweepGeometry(T,[[.030,.212,.063],[.039,.185,.100],[.015,.158,.114],[-.006,.153,.118],[-.012,.173,.114]],.016,.010,{steps:18,ring:9}));
 high.push(sweepGeometry(T,[[.037,.203,.066],[.040,.181,.106],[.023,.165,.119],[.000,.156,.120]],.007,.006,{steps:12,ring:8}));
 for(const side of [-1,1])for(let k=0;k<13;k++){
  const y=.023+k*.0062,z=.062-k*.003;
  const pts=[[side*.109,y,z],[side*.126,y+.019,.015],[side*.126,y+.031,-.051],[side*.105,y+.046,-.096],[side*.071,y+.049,-.113]];
  (k%4===0?silverLines:s).push(sweepGeometry(T,pts,.009,.011,{steps:14,ring:9}));
 }
 batch(T,head,brown,b,'Reed brushed-back brown crest');batch(T,head,gold,high,'Reed individual crown waves');
 batch(T,head,silver,s,'Reed white swept temple locks');batch(T,head,silverShade,silverLines,'Reed temple strand separation');
}

function sculptSueHair(T,head){
 const gold=material(T,0xe7b632,.82),light=material(T,0xf6cf56,.82),shadow=material(T,0xb77b22,.88),base=material(T,0xc58c27,.87);
 // Annual 17/18 distinct shoulder-skimming, center-side part rounded waves.
 // Root volume behind crown avoids exposed scalp without intersecting the face.
 profile(T,head,[[-.132,.100,.061,0,-.061],[-.080,.126,.097,0,-.046],[.016,.126,.106,0,-.037],[.104,.140,.110,0,-.027],[.164,.112,.102,0,-.022],[.196,.068,.069,0,-.019],[.202,.003,.003,0,-.02]],base,{spacing:.008,name:'Sue layered blonde hair volume'});
 const batches=[[],[],[]];
 for(const s of [-1,1]){
  for(let i=0;i<9;i++){
   const t=i/8,y=.137-t*.247;
   const wave=.01*Math.sin(i*1.17+s*.3);
   const pts=[[s*(.064+.020*t),y+.048,.033],[s*(.109+.021*t),y+.036,.081-.019*t],[s*(.141+.011*Math.sin(i)),y+.012,.056],[s*(.138+wave),y-.030,.017],[s*(.111+wave),y-.052,-.020],[s*(.089+.012*t),y-.043,-.026]];
   batches[(i+2*(s>0))%3].push(sweepGeometry(T,pts,.026+.004*Math.sin(i*1.7),.021,{steps:19,ring:10}));
  }
  for(let i=0;i<8;i++){
   const y=.134-i*.035,x=s*(.060+.021*Math.sin(i*.72));
   const pts=[[x*.70,y+.043,-.052],[s*.117,y+.020,-.097],[s*.135,y-.014,-.102],[s*.099,y-.047,-.122],[s*.065,y-.062,-.106]];
   batches[i%3].push(sweepGeometry(T,pts,.029,.020,{steps:16,ring:10}));
  }
 }
 for(let i=0;i<9;i++){
  const t=i/8,x=mix(-.112,.108,t);
  const pts=[[x*.5,.181,-.055],[x,.195,-.008],[x+.008,.185,.057],[x+Math.sign(x)*.023,.145,.095],[x+Math.sign(x)*.019,.105,.108]];
  batches[i%3].push(sweepGeometry(T,pts,.024,.014,{steps:17,ring:10}));
 }
 // Two large swoops framing the forehead; each is a sculpted S-shaped band.
 batches[1].push(sweepGeometry(T,[[.015,.183,.025],[.001,.164,.097],[-.032,.122,.113],[-.060,.129,.118],[-.056,.153,.099]],.027,.019,{steps:22,ring:10}));
 batches[0].push(sweepGeometry(T,[[.038,.175,.015],[.068,.178,.063],[.083,.134,.108],[.110,.107,.061],[.114,.126,.052]],.027,.020,{steps:22,ring:10}));
 batch(T,head,gold,batches[0],'Sue broad blonde wave groups');batch(T,head,light,batches[1],'Sue highlighted curl groups');batch(T,head,shadow,batches[2],'Sue separated underlayers');
}

const NAVY=0x143a67, BLUE=0x2165a3, CREAM=0xf5f4eb;
// Ink-shadow albedo is subtle, so actual lit anatomy still supplies the value.
function suitColor(x,y,cos,a){
 return (Math.abs(Math.sin(a))>.80&&cos>.08)?0x1d5e96:cos<-.5?0x133658:NAVY;
}
function buildBadge(T,parent,surface,y,r=.095){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const c=canvas.getContext('2d');c.clearRect(0,0,256,256);c.fillStyle='#fffdf2';c.beginPath();c.arc(128,128,122,0,Math.PI*2);c.fill();c.strokeStyle='#151a24';c.lineWidth=5;c.stroke();c.fillStyle='#121d2b';c.font='900 185px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('4',128,132);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const p=[],uv=[],id=[],n=24;
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/n,x=(u*2-1)*r,yy=y+(v*2-1)*r,q=surface.front(x,yy);p.push(x,yy,q.z+.003);uv.push(u,v);}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;id.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();
 const o=mesh(T,parent,g,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),'curved comic 4 chest emblem');o.castShadow=false;
}
function hand(T,parent,white,s,upperLength,scale=1){
 const wg=new T.Group();wg.position.set(0,-upperLength,.008);parent.add(wg);
 profile(T,wg,[[-.090*scale,.026*scale,.020*scale],[-.065*scale,.044*scale,.031*scale],[-.027*scale,.043*scale,.033*scale],[.015,.035*scale,.036*scale]],white,{spacing:.007,segments:32,name:'white glove palm'});
 for(let j=0;j<4;j++){const x=(-.027+j*.018)*scale,len=(.034+(j===1?.010:j===2?.006:0))*scale;
  lock(T,wg,white,[[x,-.060*scale,.015],[x,-.075*scale,.026],[x,-.075*scale-len*.55,.019],[x,-.075*scale-len,.009]],.010*scale,.010*scale,'articulated glove finger',{steps:8,ring:8,taper:t=>.9-.28*t});
 }
 lock(T,wg,white,[[-s*.025*scale,-.025,.011],[-s*.046*scale,-.048,.027],[-s*.048*scale,-.075,.034],[-s*.030*scale,-.087,.024]],.013*scale,.013*scale,'curved glove thumb',{steps:9,ring:8});
 return wg;
}

function buildHero(T,scene,male){
 const g=new T.Group();g.position.set(male?-2:0,0,male?5:6);scene.add(g);
 const body=new T.Group();g.add(body);
 const suit=material(T,0xffffff,.84);suit.vertexColors=true;
 const ivory=material(T,CREAM,.79),wardrobe=male?null:createSueUniform198(T);
 const baseY=male?.86:.90,shoulderY=male?1.476:1.434,neckY=male?1.655:1.602,headY=male?1.824:1.778;
 const trs=male?[[.80,.15,.106],[.876,.195,.132],[.956,.19,.125],[1.047,.174,.112],[1.15,.192,.127],[1.258,.229,.150],[1.36,.265,.167],[1.444,.279,.169],[1.486,.265,.150],[1.531,.192,.125],[1.578,.108,.091],[1.607,.076,.078]]:
 [[.85,.144,.106],[.915,.194,.124],[.986,.217,.137],[1.054,.191,.122],[1.127,.153,.103],[1.207,.165,.115],[1.292,.199,.137],[1.36,.216,.150],[1.421,.228,.137],[1.468,.207,.125],[1.514,.155,.098],[1.556,.087,.075],[1.58,.068,.072]];
 const rel=(x,y,c)=>(c>0?c*c:0)*((male?.022:.018)*gaussian(Math.abs(x),male?.115:.083,.080)*gaussian(y,male?1.36:1.335,.100)-.009*gaussian(x,0,.036)*gaussian(y,1.34,.12));
 const torso=profile(T,body,trs,suit,{spacing:.008,segments:56,relief:rel,exponent:.92,color:(x,y,c,a)=>{
  // A single continuous shell has collar and waist band, cut to the comic's broad
  // scooped front collar. No layered shells or intersecting rings.
  const edge=male?1.501-.085*Math.max(0,c):1.454-.066*Math.max(0,c);
  const band=male?[.875,.960]:[1.014,1.080];
  if(y>=edge||y>=band[0]&&y<=band[1])return CREAM;
  return suitColor(x,y,c,a);
 },name:male?'Reed continuous fitted suit and collar':'Sue continuous fitted suit and collar'});
 const neck=profile(T,body,[[male?1.59:1.568,male?.077:.066,male?.073:.067],[neckY,.073,.070],[headY-.125,male?.072:.065,.064]],material(T,0xeab695,.76),{segments:36,name:'continuous neck bridge'});
 // Upper edge of neck and face overlap by around 1cm to stay joined in gait.
 const head=new T.Group();head.position.y=headY;body.add(head);
 sculptFace(T,head,{male,skin:male?0xeab18e:0xf0bea0,iris:male?0x5a7890:0x2e7097});
 if(male)sculptReedHair(T,head);else sculptSueHair(T,head);
 const badgeFit=wardrobe?wardrobe.torso(body,torso):torso;
 buildBadge(T,body,badgeFit,male?1.352:1.303,male?.093:.085);
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const arm=new T.Group();arm.position.set(s*(male?.247:.200),shoulderY,0);body.add(arm);arms.push(arm);arm.rotation.z=s*.095;
  const upper=male?.341:.295;
  const upperShell=profile(T,arm,[[ -upper-.024,male?.065:.052,male?.067:.054],[-upper*.76,male?.075:.060,male?.074:.062],[-upper*.35,male?.088:.071,male?.086:.068],[-.055,male?.095:.078,male?.093:.076],[.028,male?.080:.065,male?.081:.065],[.054,male?.046:.041,male?.049:.040]],suit,{color:(x,y,c,a)=>suitColor(x,y,c,a),spacing:.009,segments:32,name:'sculpted shoulder and upper arm'});
  wardrobe?.upperArm(arm,upperShell);
  const elbow=new T.Group();elbow.position.y=-upper;arm.add(elbow);arm.userData.elbow=elbow;
  const fore=male?.25:.232;
  // Section bridge at the joint is wider than upper-arm elbow cap, keeping overlap during flex.
  const foreShell=profile(T,elbow,[[-fore-.012,male?.044:.036,male?.041:.038],[-fore*.72,male?.052:.044,male?.05:.043],[-fore*.3,male?.068:.054,male?.068:.052],[.020,male?.066:.053,male?.069:.054]],suit,{color:(x,y)=>y<-.055?CREAM:NAVY,spacing:.007,segments:32,name:'forearm and seamless gloves'});
  wardrobe?.forearm(elbow,foreShell);
  hand(T,elbow,ivory,s,fore,male?1.08:.91);
  const leg=new T.Group();leg.position.set(s*(male?.109:.103),baseY,0);g.add(leg);legs.push(leg);
  const thigh=male?.405:.440;
  const thighShell=profile(T,leg,[[-thigh-.027,male?.069:.054,male?.070:.057],[-thigh*.80,male?.082:.065,male?.079:.065],[-thigh*.45,male?.102:.093,male?.100:.092],[-.045,male?.109:.107,male?.109:.106],[.056,male?.103:.099,male?.101:.100]],suit,{color:(x,y,c,a)=>suitColor(x,y,c,a),spacing:.009,segments:36,name:'sculpted upper thigh and knee'});
  wardrobe?.thigh(leg,thighShell);
  const knee=new T.Group();knee.position.y=-thigh;leg.add(knee);leg.userData.knee=knee;
  const calf=baseY-thigh,bootTop=male?-.09:-.143;
  const calfShell=profile(T,knee,[[-calf+.053,male?.054:.042,male?.060:.048],[-calf*.68,male?.061:.049,male?.065:.053],[-calf*.36,male?.078:.062,male?.074:.063],[-calf*.15,male?.075:.060,male?.065:.062],[.020,male?.069:.057,male?.071:.058]],suit,{color:(x,y,c,a)=>y<bootTop?CREAM:suitColor(x,y,c,a),spacing:.008,segments:36,name:'shaped calf with white boot'});
  wardrobe?.calf(knee,calfShell);
  const foot=new T.Group();foot.position.y=-calf;knee.add(foot);leg.userData.foot=foot;
  const footShell=profile(T,foot,[[.006,male?.068:.054,male?.112:.093,0,.033],[.023,male?.073:.059,male?.124:.103,0,.036],[.041,male?.070:.055,male?.121:.099,0,.035],[.068,male?.058:.048,male?.092:.077,0,.022],[.097,male?.053:.043,male?.056:.048,0,.003]],ivory,{spacing:.006,segments:36,name:'sculpted rounded boot and toe'});
  wardrobe?.foot(foot,footShell);
 }
 if(male){
  // Only limb shell meshes drive the existing Reed elasticity update; face,
  // emblem and hair remain attached to the head/body rig without fake stretching.
  const elastic=[];for(const joint of [...arms,...legs]){const list=[];joint.traverse(o=>{if(o.isMesh&&o.geometry.attributes.position&&o.parent===joint)list.push(o);});for(const o of list)elastic.push({o,base:Float32Array.from(o.geometry.attributes.position.array)});}
  return {g,name:'REED',b:torso.o,elastic,phase:0,stretch:0,stretchV:0,walkRig:{arms,legs,body,head,phase:0,last:null}};
 }
 return {g,name:'SUE',b:torso.o,wardrobe,walkRig:{arms,legs,body,head,phase:0,last:null}};
}
export function buildReedV156(T,scene){return createReed188(T,scene);}
export function buildSueV155(T,scene){return buildHero(T,scene,false);}
export function updateAnnualGait(T,actor,dt,speed,grounded=true,running=null){
 const rig=actor.walkRig;if(!rig||!Number.isFinite(dt)||dt<=0)return;
 rig.performance??=createPerformance(actor.name==='REED'?'Reed':'Sue',actor.name==='REED'?0:2);
 const p=stepPerformance(rig.performance,dt,speed,grounded,{running}),b=poseSecondary(p),d=(o,k,v)=>{if(o)o.rotation[k]=T.MathUtils.damp(o.rotation[k],v,16+(grounded?p.run*24:0),dt)};
 actor.g.userData.walkAnimation=p.walkName;actor.g.userData.runAnimation=p.runName;actor.g.userData.idleAnimation=p.idleName;actor.g.userData.locomotion={phase:p.phase,motion:p.motion,run:p.run,sprint:p.sprint,reference:p.g.refWeight,walk:p.walkName,runName:p.runName};
 // Pelvis leads movement; chest rotates about the pelvis rather than the floor.
 const pivotY=rig.baseY??(rig.baseY=rig.legs[0].position.y),origin=new T.Vector3(0,pivotY,0);
 d(rig.body,'x',grounded?b.lean:-.12);d(rig.body,'y',b.twist);d(rig.body,'z',b.roll);
 const spun=origin.clone().applyEuler(rig.body.rotation);
 rig.body.position.copy(origin.sub(spun));
 const length=-rig.legs[0].userData.knee.position.y-rig.legs[0].userData.foot.position.y;
 const world={x:actor.g.position.x,z:actor.g.position.z,yaw:actor.g.rotation.y},targets=[0,1].map(i=>plantedFoot(rig.performance,i,sampleFoot(p.phase+i*.5,p.g,p.motion),world,rig.legs[i].position.x,1,grounded));const reach=Math.max(...targets.map(f=>Math.hypot(f.z,f.x||0)));
 const pelvisY=Math.min(Math.sqrt(Math.max(.12,(length-.008)**2-reach*reach))-(length-.015),0)+Math.min(.018,b.bob*.32)+.004*p.secondary.breath-.025*p.landing;
 rig.body.position.y+=pelvisY;
 for(let i=0;i<2;i++){
  const leg=rig.legs[i],arm=rig.arms[i],knee=leg.userData.knee,foot=leg.userData.foot;
  const f=targets[i],L=-knee.position.y,M=-foot.position.y;
  // Shorten stride only at extreme reach; no stretching of the leg itself.
  const z=f.z,down=L+M-.015+pelvisY-f.lift;
  const pose=solveLeg(z,Math.max(.3,down),L,M);
  leg.position.y=pivotY+pelvisY;d(leg,'x',grounded?pose.hip:-.20+(i?.22:-.12));d(knee,'x',grounded?pose.knee:.58);
  d(foot,'x',grounded?-pose.hip-pose.knee+f.roll:.15);d(leg,'z',grounded?Math.atan2(f.x||0,Math.max(.30,down)):0);
  d(arm,'x',grounded?f.arm+(i?p.secondary.right:p.secondary.left):-.50);d(arm,'y',Math.sin((p.phase+i*.5)*Math.PI*2)*.055*p.motion);
  d(arm,'z',(i?1:-1)*(.052+(p.g.spread??.035)+Math.abs(p.secondary.shift)*.45));d(arm.userData.elbow,'x',grounded?f.elbow-p.secondary.elbow:-.45);
 }
 d(rig.head,'y',b.headYaw);d(rig.head,'x',b.headPitch);d(rig.head,'z',b.headRoll);
 actor.updateModel?.(dt);
}

// Chapter One's ordinary civilian uses a different face, shag haircut and
// large thin round spectacles (Annual 17 pp.3–4,8,13).
export function buildSharonHead(T,head){
 const group=new T.Group();head.add(group);group.rotation.y=Math.PI;group.scale.setScalar(1.13);
 sculptFace(T,group,{male:false,skin:0xf0b997,iris:0x6c8791});
 const blonde=material(T,0xebc94f,.84),sunlit=material(T,0xffe387,.83),darkGold=material(T,0xb69636,.88),base=material(T,0xd4b241,.89);
 profile(T,group,[[.052,.105,.094,0,-.020],[.102,.121,.107,0,-.015],[.159,.112,.101,0,-.010],[.205,.074,.073,0,-.006],[.218,.002,.002,0,-.009]],base,{spacing:.006,name:'Sharon dense feathered crown'});
 // Full lowered nape silhouette from the comic's profile; swept side panels
 // retain the exposed ears and never cover the lenses.
 profile(T,group,[[-.242,.065,.033,0,-.083],[-.208,.105,.045,0,-.100],[-.157,.115,.061,0,-.104],[-.095,.102,.071,0,-.100],[.002,.110,.089,0,-.054],[.091,.098,.086,0,-.037]],base,{spacing:.008,name:'Sharon feathered shoulder-length nape'});
 const hairLocks=[],crown=[[],[],[]];
 for(let k=0;k<27;k++){
  const a=k*2.39996,r=.035+.073*Math.sqrt((k+.5)/27),x=Math.sin(a)*r,z=Math.cos(a)*r;
  const y=.185+.018*Math.sin(k*1.48),dx=Math.sin(a),dz=Math.cos(a);
  const pts=[[x*.45,.138,z*.48],[x*.8,y-.023,z*.77],[x+dx*.022,y+.012,z+dz*.022],[x+dx*.044,y-.009,z+dz*.040]];
  crown[k%3].push(sweepGeometry(T,pts,.016+.003*Math.sin(k),.012,{steps:12,ring:9}));
 }
 for(let i=0;i<21;i++){
  const t=i/20,x=(t-.5)*.211,tip=.061+.023*Math.sin(i*2.12);
  const pts=[[x*.74,.179,.028],[x*.87,.161,.081],[x,.130,.110],[x+Math.sin(i*1.37)*.012,tip,.108]];
  crown[i%3].push(sweepGeometry(T,pts,.015,.009,{steps:12,ring:9}));
 }
 batch(T,group,blonde,crown[0],'Sharon feathered fringe');batch(T,group,sunlit,crown[1],'Sharon crown highlights');batch(T,group,darkGold,crown[2],'Sharon layered shag roots');
 // Four broad back/side groups have their own local pivot. This gives soft
 // momentum response without having ~200 individual render nodes.
 for(let side of [-1,1]){
  for(let row=0;row<4;row++){
   const pivot=new T.Group();group.add(pivot);const gs=[[],[],[]];
   for(let i=0;i<9;i++){
    const t=i/8,y=.104-i*.018-row*.033,x=side*(.038+t*.073),tip=y-.142-.025*row-.019*Math.sin(i+row);
    const z=-.052-row*.014-.028*Math.cos(t*Math.PI);
    const pts=[[x*.72,y+.036,z+.016],[x*1.02,y-.018,z-.006],[x*1.15,tip+.052,z-.021],[x*1.27,tip,z+.008]];
    gs[(i+row)%3].push(sweepGeometry(T,pts,.020+.004*row,.011,{steps:14,ring:9}));
   }
   batch(T,pivot,blonde,gs[0],'Sharon broad nape locks');batch(T,pivot,sunlit,gs[1],'Sharon sunlit layers');batch(T,pivot,darkGold,gs[2],'Sharon nape lowlights');
   hairLocks.push({pivot,baseZ:0,baseX:0,side,phase:row*1.2+side*.67,flex:.34+.18*row});
  }
 }
 const metal=new T.MeshStandardMaterial({color:0x9d8d72,roughness:.36,metalness:.64}),glass=new T.MeshPhysicalMaterial({color:0x9aacb6,metalness:0,roughness:.19,transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false});
 const frameParts=[];
 for(const s of [-1,1]){
  const rim=mesh(T,group,new T.TorusGeometry(.060,.0028,10,48),metal,'thin circular spectacles rim');rim.position.set(s*.062,.023,.120);rim.scale.y=1.045;
  const lens=mesh(T,group,new T.SphereGeometry(1,32,18),glass,'clear smoked lens');lens.position.copy(rim.position);lens.scale.set(.056,.059,.005);
  const g=sweepGeometry(T,[[s*.119,.032,.117],[s*.130,.036,.062],[s*.115,.021,-.020]],.0025,.0025,{steps:10,ring:7,taper:()=>1});
  frameParts.push(g);
 }
 frameParts.push(sweepGeometry(T,[[-.007,.032,.120],[0,.042,.121],[.007,.032,.120]],.0026,.0026,{steps:10,ring:7,taper:()=>1}));batch(T,group,metal,frameParts,'spectacle bridge and temples');
 return hairLocks;
}

// Story model reuses the same smooth closed shell generator.
export function createStoryCharacterShell(T,parent,rings,material,options={}){
 return profile(T,parent,rings,material,options).o;
}
