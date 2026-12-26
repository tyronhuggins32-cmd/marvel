// Anatomical, surface-fitted relief garment details. The existing connected body
// is retained underneath. Every raised patch receives barycentric skin weights
// from its corresponding body triangle; there are no unrigged floating clothes.
export function createCivilianRelief249(T,body,role,shape,style,attilan=false,variant=null){
 const base=body.attributes.position,ix=body.index.array,joint=body.attributes.skinIndex,wgt=body.attributes.skinWeight;
 const bins=Array.from({length:120},()=>[]),bin=y=>Math.max(0,Math.min(119,Math.floor(y*70)));
 for(let k=0;k<ix.length;k+=3){
  let lo=Math.min(base.getY(ix[k]),base.getY(ix[k+1]),base.getY(ix[k+2])),hi=Math.max(base.getY(ix[k]),base.getY(ix[k+1]),base.getY(ix[k+2]));
  for(let b=bin(lo);b<=bin(hi);b++)bins[b].push(k);
 }
 const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1)),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3(),bc=new T.Vector3(),bestBC=new T.Vector3();
 const pos=[],ind=[],colors=[],skin=[],weights=[];
 function vertex(x,y,zOffset,color){
  ray.origin.set(x,y,.48);
  let best=-Infinity,bestIndex=-1;
  for(const k of bins[bin(y)]){
   a.fromBufferAttribute(base,ix[k]);b.fromBufferAttribute(base,ix[k+1]);c.fromBufferAttribute(base,ix[k+2]);
   if(x<Math.min(a.x,b.x,c.x)-1e-6||x>Math.max(a.x,b.x,c.x)+1e-6||y<Math.min(a.y,b.y,c.y)-1e-6||y>Math.max(a.y,b.y,c.y)+1e-6)continue;
   if(ray.intersectTriangle(a,b,c,false,hit)&&hit.z>best){
    best=hit.z;bestIndex=k;T.Triangle.getBarycoord(hit,a,b,c,bc);bestBC.copy(bc);
   }
  }
  if(bestIndex<0)return -1;
  const sw=new Map(),sp=[bestBC.x,bestBC.y,bestBC.z];
  for(let q=0;q<3;q++)for(let t=0;t<4;t++){
   const j=joint.array[ix[bestIndex+q]*4+t],w=wgt.array[ix[bestIndex+q]*4+t]*sp[q];
   if(w>1e-8)sw.set(j,(sw.get(j)||0)+w);
  }
  let pairs=[...sw.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4);
  let sum=pairs.reduce((s,x)=>s+x[1],0)||1;
  while(pairs.length<4)pairs.push([0,0]);
  const i=pos.length/3;pos.push(x,y,best+zOffset);colors.push(color.r,color.g,color.b);
  for(const [j,w] of pairs){skin.push(j);weights.push(w/sum);}
  return i;
 }
 function tri(a,b,c){
  if(a<0||b<0||c<0)return;
  // Front-facing in XY plane.
  const pa=a*3,pb=b*3,pc=c*3;
  if((pos[pb]-pos[pa])*(pos[pc+1]-pos[pa+1])-(pos[pb+1]-pos[pa+1])*(pos[pc]-pos[pa])<0)ind.push(a,c,b);
  else ind.push(a,b,c);
 }
 const col=(value,scale=1)=>new T.Color(value).multiplyScalar(scale);
 // Grid patch fitted using a projected polygon fan. Interior relief rounds
 // slightly into its edge. Convex polygons only, knitted patches and pockets.
 function patch(poly,value,offset=.004,div=5){
  const color=col(value),cx=poly.reduce((s,v)=>s+v[0],0)/poly.length,cy=poly.reduce((s,v)=>s+v[1],0)/poly.length;
  const rings=[],center=vertex(cx,cy,offset+.0028,color),n=poly.length*div;
  for(let k=1;k<=div;k++){
   const ring=[],t=k/div;
   for(let j=0;j<n;j++){
    const q=Math.floor(j/div),u=(j%div)/div,A=poly[q],B=poly[(q+1)%poly.length];
    const x=cx+t*(A[0]+(B[0]-A[0])*u-cx),y=cy+t*(A[1]+(B[1]-A[1])*u-cy);
    const bump=offset+.0028*Math.sin(Math.PI*.5*(1-t)),shade=col(value,1-.12*Math.pow(t,6));
    ring.push(vertex(x,y,bump,shade));
   }
   if(k===1){for(let j=0;j<n;j++)tri(center,ring[j],ring[(j+1)%n]);}
   else{const prev=rings.at(-1);for(let j=0;j<n;j++){const z=(j+1)%n;tri(prev[j],ring[j],prev[z]);tri(prev[z],ring[j],ring[z]);}}
   rings.push(ring);
  }
 }
 function strip(points,width,value,offset=.008){
  const color=col(value),segments=[];
  for(let q=0;q<points.length-1;q++){
   const a=points[q],b=points[q+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const n=Math.max(1,Math.ceil(len/.014)),nx=(b[1]-a[1])/Math.max(.0001,len)*width*.5,ny=-(b[0]-a[0])/Math.max(.0001,len)*width*.5;
   for(let k=0;k<=n;k++){
    const t=k/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
    let row=[vertex(x-nx,y-ny,offset,col(value,.73)),vertex(x,y,offset+.0016,color),vertex(x+nx,y+ny,offset,col(value,.78))];
    if(k){const last=segments.at(-1);for(let h=0;h<2;h++){tri(last[h],row[h],last[h+1]);tri(last[h+1],row[h],row[h+1]);}}
    segments.push(row);
   }
  }
 }
 function rect(x,y,w,h,c,z=.004){patch([[x-w*.5,y-h*.5],[x+w*.5,y-h*.5],[x+w*.5,y+h*.5],[x-w*.5,y+h*.5]],c,z,4)}
 function oval(x,y,rx,ry,c,z=.007){
  const P=[];for(let k=0;k<16;k++){const t=k/16*Math.PI*2;P.push([x+Math.cos(t)*rx,y+Math.sin(t)*ry]);}
  patch(P,c,z,2);
 }
 function frame(x,y,w,h,c,z=.010){for(const [x0,y0,x1,y1] of [[x-w/2,y-h/2,x+w/2,y-h/2],[x+w/2,y-h/2,x+w/2,y+h/2],[x+w/2,y+h/2,x-w/2,y+h/2],[x-w/2,y+h/2,x-w/2,y-h/2]])strip([[x0,y0],[x1,y1]],.006,c,z);}
 const shirt=style[3],pants=style[4],trim=style[8],dark=style[9],metal=attilan?0xd2b36f:0xad9876;
 const ch=shape.chest,be=shape.belly;
 // Distinct wardrobe silhouettes and raised, surface-fitted tailoring.
 // The new models share anatomy but not a recolored generic shirt.
 if(variant&&variant.wardrobe!=='legacy'){
  const theme=variant.wardrobe,accent=variant.accent||trim;
  // Add broad front silhouettes first, then seams and fasteners on top.
  const P=(q,c,offset=.009,n=5)=>patch(q,c,offset,n);
  const edge=(p,w,c,z=.016)=>strip(p,w,c,z);
  const W=ch*.91;
  if(theme==='apron'){
   P([[-.075,1.337],[.075,1.337],[.116,1.21],[W,.970],[-W,.970],[-.116,1.21]],accent,.009,8);
   for(const s of [-1,1])edge([[s*.055,1.43],[s*.098,1.315],[s*.088,1.12]],.021,accent,.012);
   P([[-.088,1.085],[.075,1.085],[.065,.985],[-.075,.985]],shirt,.015,5);edge([[-.088,1.085],[.075,1.085]],.008,trim,.018);
  }else if(theme==='waistcoat'||theme==='cardigan'||theme==='corduroy'||theme==='checked'||theme==='contrast'){
   const soft=theme==='cardigan'||theme==='checked',front=theme==='waistcoat'?accent:shirt,shoulder=soft?W*.88:W;
   for(const side of [-1,1]){
    P([[side*.026,1.44],[side*.09,1.424],[side*shoulder,1.365],[side*W,1.22],[side*W*.80,1.003],[side*.035,.977],[side*.012,1.19]],front,.010,7);
    // Broad V, folded lapel, cuffed waist hem and real welt pockets.
    P([[side*.025,1.442],[side*.102,1.40],[side*.083,1.285],[side*.035,1.232],[side*.016,1.371]],accent,.015,5);
    edge([[side*.025,1.442],[side*.102,1.40],[side*.083,1.285],[side*.035,1.232]],.006,dark,.019);
    P([[side*.065,1.127],[side*W*.72,1.127],[side*W*.69,1.077],[side*.065,1.077]],dark,.014,4);
    edge([[side*.07,1.128],[side*W*.71,1.128]],.009,accent,.020);
   }
   if(theme==='contrast'){
    for(const side of [-1,1]){P([[side*.089,1.374],[side*W,1.36],[side*W,1.224],[side*.07,1.269]],accent,.017,5);edge([[side*.089,1.374],[side*.07,1.269]],.009,dark,.021);}
   }
   if(theme==='checked')for(let i=0;i<4;i++){const x=.035+i*.025;for(const side of [-1,1])edge([[side*x,1.02],[side*x,1.22],[side*x,1.30]],.008,accent,.019);}
   if(theme==='corduroy')for(let i=0;i<5;i++){const x=.025+i*.025;for(const side of [-1,1])edge([[side*x,1.03],[side*x,1.19]],.003,accent,.014);}
   if(theme==='cardigan'||theme==='checked')for(let i=0;i<3;i++)oval(0,1.015+i*.077,.008,.008,metal,.022);
  }else if(theme==='striped'){
   for(let j=0;j<5;j++){const y=1.04+j*.065;edge([[-W*.93,y],[-W*.35,y+.006],[W*.35,y+.006],[W*.93,y]],.026,j%2?dark:accent,.012);}
   for(const side of [-1,1])edge([[side*.026,1.445],[side*.072,1.42],[side*.085,1.395],[side*.031,1.376]],.016,accent,.012);
  }else if(theme==='shawl'){
   P([[-W*.99,1.378],[-.09,1.445],[.078,1.446],[W*.96,1.36],[.055,1.18],[-.117,1.12],[-W*.91,1.25]],accent,.014,8);
   edge([[-W*.91,1.25],[-.117,1.12],[.055,1.18],[W*.96,1.36]],.015,dark,.020);
   for(let j=0;j<5;j++)edge([[-.137+j*.041,1.19+j*.023],[-.103+j*.040,1.16+j*.023]],.005,shirt,.023);
   oval(.045,1.283,.015,.016,metal,.024);
  }else if(theme==='scarf'){
   P([[-.078,1.442],[.081,1.438],[.107,1.377],[.058,1.331],[-.085,1.348]],accent,.015,6);
   P([[-.031,1.368],[.042,1.391],[.053,1.313],[.078,1.175],[.018,1.148],[-.017,1.291]],accent,.018,5);
   edge([[-.031,1.365],[.018,1.148]],.009,dark,.023);
   for(let j=0;j<3;j++)edge([[.014+j*.017,1.169],[.022+j*.017,1.207]],.005,trim,.023);
  }
 }
 // All relief follows the same fitted surface skinning as the original
 // civilian mesh. Role silhouettes read as actual collars and lapels, not
 // floating geometric badges or pasted-on blocks.
 if(!variant||variant.wardrobe==='legacy')for(const s of [-1,1]){
  if(role===1||role===3){
   patch([[s*.025,1.444],[s*.081,1.431],[s*.107,1.385],[s*.047,1.325],[s*.023,1.40]],dark,.005,5);
   strip([[s*.079,1.429],[s*.106,1.385],[s*.047,1.326]],.004,trim,.010);
  }else{
   patch([[s*.025,1.441],[s*.077,1.438],[s*.109,1.408],[s*.072,1.365],[s*.024,1.411]],shirt,.004,5);
   strip([[s*.077,1.435],[s*.107,1.408],[s*.070,1.366]],.004,trim,.009);
  }
 }
 if(variant&&variant.wardrobe!=='legacy'){}
 else if(attilan){
  const x=ch*.56,y=1.25;
  for(const s of [-1,1]){
   strip([[s*.039,1.405],[s*x,1.337],[s*x*.83,1.25],[s*.035,1.17]],.011,trim,.008);
   strip([[s*.039,1.385],[s*x*.85,1.323],[s*x*.68,1.255]],.004,metal,.012);
  }
  patch([[0,y+.033],[.025,y],[0,y-.033],[-.025,y]],metal,.010,4);
  patch([[0,y+.017],[.013,y],[0,y-.017],[-.013,y]],dark,.015,3);
 }else if(role===0||role===3){
  for(const s of [-1,1]){
   const x=s*ch*.46;rect(x,1.253,.076,.075,shirt,.004);
   patch([[x-.041,1.285],[x+.041,1.285],[x+.036,1.26],[x,1.248],[x-.036,1.26]],dark,.008,4);
   oval(x,1.26,.004,.005,metal,.011);
  }
 }else if(role===1){
  for(const s of [-1,1])strip([[s*.064,1.343],[s*.025,1.20],[s*.032,1.03]],.006,trim,.006);
 }else{
  for(const s of [-1,1])strip([[s*.087,1.33],[s*.081,1.155],[s*.067,1.02]],.004,trim,.005);
 }
 if(!variant||variant.wardrobe==='legacy'){strip([[0,1.365],[0,1.03]],.008,dark,.005);
 for(let j=0;j<4;j++)oval(0,1.095+j*.071,.0048,.005,metal,.009);}
 // Structured cloth belt or sash and raised welt seam.
 strip([[-be*.88,.946],[be*.88,.946]],.034,dark,.006);
 frame(0,.946,.045,.025,metal,.011);
 for(const s of [-1,1]){
  rect(s*be*.57,.946,.010,.042,pants,.010);
  strip([[s*shape.hip*.57,.77],[s*(shape.hip*.57+.009),.62],[s*(shape.hip*.57+.016),.44]],.0034,pants,.004);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 g.setIndex(ind);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}
