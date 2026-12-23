// Anatomical, surface-fitted relief garment details. The existing connected body
// is retained underneath. Every raised patch receives barycentric skin weights
// from its corresponding body triangle; there are no unrigged floating clothes.
export function createCountyWardrobe214(T,body,role,shape,style){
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
 const shirt=style[3],pants=style[4],boot=style[5],trim=style[3],metal=0xe4bb74,thread=0xb6a699;
 const ch=shape.chest,be=shape.belly;
 // Collar tips with seam welt and folded edge, individually colored by role.
 if(role!==4){
  const coat=role===3?0xe4ddd0:role===5?0xd5c6a7:shirt;
  for(const s of [-1,1]){
   patch([[s*.026,1.448],[s*.083,1.438],[s*.112,1.402],[s*.062,1.348],[s*.022,1.411]],coat,.004,5);
   strip([[s*.084,1.435],[s*.109,1.402],[s*.062,1.349]],.0035,role===3?0xa39c91:0x9c927c,.007);
  }
 }
 if(role===0||role===1){
  // Raised bib, sloping straps, brass adjusters and actual pocket flap.
  let a=ch*.53;
  patch([[-a,1.266],[a,1.266],[a*1.12,1.11],[be*.74,.966],[-be*.74,.966],[-a*1.12,1.11]],pants,.005,7);
  for(const s of [-1,1]){
   patch([[s*(a-.023),1.24],[s*(a+.023),1.24],[s*(a+.053),1.404],[s*(a+.008),1.407]],pants,.0048,5);
   strip([[s*(a+.018),1.25],[s*(a+.045),1.397]],.004,role===0?0x9b8caa:0x657f9a,.008);
   frame(s*(a+.012),1.288,.044,.026,metal,.011);
   oval(s*(a-.004),1.247,.009,.010,metal,.011);
  }
  const pocket=a*.78;
  patch([[-pocket,1.177],[pocket,1.177],[pocket*.93,1.086],[0,1.055],[-pocket*.93,1.086]],pants,.009,5);
  strip([[-pocket,1.168],[pocket,1.168],[pocket*.93,1.09],[0,1.058],[-pocket*.93,1.09],[-pocket,1.168]],.0042,role===0?0xa298ad:0x8fa0ab,.014);
  strip([[-pocket*.9,1.185],[pocket*.90,1.185]],.009,thread,.012);
 } else if(role===2){
  patch([[-.022,1.429],[.022,1.429],[.015,1.37],[-.015,1.37]],0x1c364e,.007,4);
  patch([[-.016,1.375],[.016,1.375],[.025,1.073],[0,1.047],[-.025,1.073]],0x1c364e,.005,6);
  for(const s of [-1,1]){
   let x=s*.116;rect(x,1.235,.083,.073,shirt,.005);
   patch([[x-.046,1.274],[x+.046,1.274],[x+.042,1.245],[x,1.23],[x-.042,1.245]],0x286d9c,.010,4);
   oval(x,1.244,.0055,.0055,metal,.014);
  }
  const x=-.124,y=1.336;
  patch([[x,y+.018],[x+.018,y+.010],[x+.014,y-.013],[x,y-.022],[x-.014,y-.013],[x-.018,y+.010]],metal,.009,4);
  oval(x,y,.007,.008,0x765b38,.014);
 } else if(role===3){
  for(const s of [-1,1]){
   patch([[s*.020,.962],[s*.137,.962],[s*.154,1.200],[s*.117,1.398],[s*.065,1.379],[s*.033,1.216]],0x48434b,.004,7);
   strip([[s*.063,1.375],[s*.034,1.218],[s*.020,.970]],.0045,0x766b72,.008);
  }
  for(const s of [-1,1])patch([[s*.006,1.396],[s*.048,1.412],[s*.047,1.374],[s*.006,1.389]],0x292631,.011,4);
  rect(0,1.394,.018,.025,0x25222b,.013);
  for(let j=0;j<4;j++)oval(.022,1.043+j*.046,.006,.007,0x958a7c,.013);
 } else if(role===4){
  for(const s of [-1,1]){
   patch([[s*.026,1.447],[s*.079,1.424],[s*.093,1.393],[s*.043,1.358]],shirt,.005,4);
   let x=s*.106;rect(x,1.235,.093,.088,shirt,.005);rect(x,1.273,.101,.022,0x434e34,.009);
  }
  strip([[0,1.425],[0,1.02]],.007,0x777768,.0065);
  rect(-.113,1.313,.087,.023,0xc6baa1,.008);
  for(let j=0;j<4;j++)strip([[-.143+j*.016,1.310],[-.137+j*.016,1.317]],.0028,0x444132,.012);
  rect(0,1.374,.012,.024,metal,.010);
 } else {
  // Printed blouse, folded collar and an elegant short scarf.
  patch([[-.035,1.433],[.037,1.435],[.053,1.404],[-.048,1.400]],0x9b4664,.010,5);
  patch([[-.011,1.412],[.030,1.409],[.055,1.307],[.025,1.324],[.005,1.291]],0xa95e70,.009,5);
  for(let j=0;j<5;j++) oval(-.004,1.035+j*.052,.006,.006,0xddd6bb,.010);
 }
 if(role>1){
  // Belt with actual raised buckle and loop at the shirt/pant seam.
  strip([[-be*.88,.925],[-be*.50,.924],[0,.923],[be*.50,.924],[be*.88,.925]],.031,0x392d26,.005);
  frame(0,.925,.045,.026,metal,.011);
  for(const s of [-1,1])rect(s*be*.55,.925,.011,.040,pants,.009);
 }
 // Two tasteful pintucks down the front of the trousers. Geometry follows
 // the animated thigh/calf, giving period pants form rather than body paint.
 for(const s of [-1,1])strip([[s*shape.hip*.57,.77],[s*(shape.hip*.57+.012),.62],[s*(shape.hip*.57+.025),.45]],.0035,pants,.0032);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 g.setIndex(ind);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}
