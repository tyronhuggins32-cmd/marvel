// Original architectural massing and a shared triangulated roof surface.
// Modeling and physics sample the same height grid, so sculpted silhouettes
// remain actual game geometry. No character action or damage rules here.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const pitch=(p,u)=>{for(let i=1;i<p.length;i++)if(u<=p[i][0]){const [a,x]=p[i-1],[b,y]=p[i];return x+(y-x)*clamp((u-a)/(b-a));}return p.at(-1)[1];};
const shapes=Object.freeze({
 crossX:(u,v,s)=>Math.max(1-Math.abs(v),Math.min(.82*(1-Math.abs(u-s*.40)/.66),.82*(1-Math.max(0,Math.abs(v)-.55)/.45))),
 crossZ:(u,v)=>Math.max(1-Math.abs(u),Math.min(.82*(1-Math.abs(v-.39)/.64),.82*(1-Math.max(0,Math.abs(u)-.56)/.44))),
 hip:(u,v)=>Math.min(1-Math.abs(v),(1-Math.abs(u))*1.56),
 hipZ:(u,v)=>Math.min(1-Math.abs(u),(1-Math.abs(v))*1.56),
 ranch:(u,v)=>Math.min(1-Math.abs(v),(1-Math.abs(u))*2.2),
 ranchZ:(u,v)=>Math.min(1-Math.abs(u),(1-Math.abs(v))*2.2),
 tudor:(u,v,s)=>{const peak=.22*s;return v<peak?(v+1)/(peak+1):(1-v)/(1-peak);},
 gambrel:(u,v)=>pitch([[0,1],[.48,.76],[.74,.42],[1,0]],Math.abs(v)),
 gambrelZ:(u,v)=>pitch([[0,1],[.48,.76],[.74,.42],[1,0]],Math.abs(u)),
 gableX:(u,v)=>1-Math.abs(v),
 gableZ:(u,v)=>1-Math.abs(u),
 shedX:(u,v,s)=>(1-u*s)*.5,
 cottage:(u,v)=>Math.max(.82*(1-Math.abs(v)),Math.min(1-Math.abs(u+.25)/.72,1-Math.max(0,Math.abs(v)-.58)/.42)),
});
export const CORE_MASSES240=Object.freeze([
 {name:'Cross-gabled Craftsman',zScale:1.065,yScale:1.20,mode:'crossX',rise:2.20,porch:'gallery'},
 {name:'Brick hipped Colonial',zScale:.98,yScale:1.23,mode:'hip',rise:2.40,porch:'portico'},
 {name:'Low wide ranch',zScale:1.13,yScale:1.15,mode:'ranch',rise:1.13,porch:'shed'},
 {name:'Steep asymmetrical Tudor',zScale:.99,yScale:1.19,mode:'tudor',rise:3.12,porch:'tudor'},
 {name:'Cross-ridge stone cottage',zScale:1.06,yScale:1.18,mode:'cottage',rise:2.25,porch:'stone'},
]);
export const OUTER_MASSES240=Object.freeze([
 {name:'Cross-gabled village house',w:8.35,d:6.2,h:3.45,mode:'crossZ',rise:1.85},
 {name:'Hipped brick colonial',w:6.40,d:6.9,h:3.75,mode:'hipZ',rise:1.88},
 {name:'Long low ranch',w:9.05,d:5.35,h:3.07,mode:'ranchZ',rise:.72},
 {name:'High gambrel packing barn',w:10,d:8,h:4.3,mode:'gambrelZ',rise:2.45},
]);
export function roofSpec240({x=0,z=0,w,d,base,rise,mode='gableX',side=1,filled=false}){
 const n=16,heights=[];
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)heights.push(clamp((shapes[mode]||shapes.gableX)(i/n*2-1,j/n*2-1,side))*rise);
 return {x,z,w,d,base,rise,mode,side,filled,n,heights};
}
export function roofHeight240(spec,x,z){
 const {w,d,n,heights}=spec,u=clamp((x/w+.5)*n,0,n),v=clamp((z/d+.5)*n,0,n);
 const i=Math.min(n-1,Math.floor(u)),j=Math.min(n-1,Math.floor(v)),a=u-i,b=v-j,k=j*(n+1)+i;
 const A=heights[k],B=heights[k+1],C=heights[k+n+1],D=heights[k+n+2];
 // Mesh triangles split from bottom-left to upper-right.
 return a>=b?A+(B-A)*a+(D-B)*b:A+(C-A)*b+(D-C)*a;
}
function makeGeometry(T,p,uv){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;}
function triangle(p,uv,a,b,c,scale=1.65){for(const q of [a,b,c]){p.push(...q);uv.push(q[0]/scale+.5,q[2]/scale+.5);}}
export function roofShell240(T,spec){
 const {w,d,n,heights}=spec,p=[],uv=[];
 const at=(i,j)=>[(i/n-.5)*w,heights[j*(n+1)+i],(j/n-.5)*d];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=at(i,j),b=at(i+1,j),c=at(i,j+1),e=at(i+1,j+1);
  triangle(p,uv,a,e,b);triangle(p,uv,a,c,e);
 }
 return makeGeometry(T,p,uv);
}
// Gable infill modeled on the perimeter of the actual heightfield. Hipped
// eaves have zero gable height; asymmetric and cross roofs get real shapes.
export function roofGables240(T,spec,inset=0){
 const {w,d,n}=spec,p=[],uv=[];
 function q(a,b,c,e,flip=false){const pts=flip?[a,e,c,a,c,b]:[a,b,c,a,c,e];for(const t of pts){p.push(...t);uv.push((Math.abs(a[0]-b[0])>Math.abs(a[2]-b[2])?t[0]:t[2])/2,t[1]/2);}}
 for(const sign of [-1,1])for(let i=0;i<n;i++){
  const z0=(i/n-.5)*d,z1=((i+1)/n-.5)*d,x=sign*w/2,xx=x-sign*inset;
  const h0=roofHeight240(spec,x,z0),h1=roofHeight240(spec,x,z1);
  if(h0+h1>.003)q([xx,0,z0],[xx,0,z1],[xx,h1,z1],[xx,h0,z0],sign>0);
  const x0=(i/n-.5)*w,x1=((i+1)/n-.5)*w,z=sign*d/2,zz=z-sign*inset;
  const k0=roofHeight240(spec,x0,z),k1=roofHeight240(spec,x1,z);
  if(k0+k1>.003)q([x0,0,zz],[x1,0,zz],[x1,k1,zz],[x0,k0,zz],sign<0);
 }
 return makeGeometry(T,p,uv);
}
export function normalizedOuterRoof240(T,style,part='roof'){
 const spec=roofSpec240({w:1,d:1,base:0,rise:1,mode:OUTER_MASSES240[style].mode});
 const g=part==='roof'?roofShell240(T,spec):roofGables240(T,spec,.025);
 // Instance geometry scales by authored footprint/height and is centered
 // at base + half rise, matching its actual collider.
 g.translate(0,-.5,0);g.computeBoundingBox();g.computeBoundingSphere();return g;
}
// Streamed walls expose actual apertures to their layered glass/mullions.
// The existing gameplay wall envelope stays closed, as with the core homes.
export function normalizedOuterWall240(T,style,face){
 const {w,d,h}=OUTER_MASSES240[style],doorW=2.05,barn=style===3,alongZ=face==='side',front=face==='left'||face==='right';
 const span=alongZ?d:front?(w-doorW)/2:w;
 const hWin=front&&barn?.67:alongZ?1.10:1.12,windowW=front&&barn?.94:alongZ?1.18:1.09;
 const cy=(front&&barn?2.14:1.93)/h-.5,lo=cy-hWin/h/2,hi=cy+hWin/h/2;
 const centers=alongZ?[-.23,.23]:front?[((face==='left'?-1:1)*w*.27-(face==='left'?-1:1)*(doorW/2+span/2))/span]:[-.27,.27];
 const p=[],uv=[],n=[];
 function panel(a,b,l,t){if(b-a<1e-5||t-l<1e-5)return;
  const g=new T.BoxGeometry(alongZ?1:b-a,t-l,alongZ?b-a:1).toNonIndexed(),c=(a+b)/2;
  g.translate(alongZ?0:c,(l+t)/2,alongZ?c:0);
  const pa=g.attributes.position,na=g.attributes.normal;
  for(let j=0;j<pa.count;j++){
   const X=pa.getX(j),Y=pa.getY(j),Z=pa.getZ(j),nx=na.getX(j),ny=na.getY(j),nz=na.getZ(j);
   p.push(X,Y,Z);n.push(nx,ny,nz);uv.push((Math.abs(nx)>.5?Z:X)+.5,Y+.5);
  }g.dispose();
 }
 panel(-.5,.5,-.5,lo);panel(-.5,.5,hi,.5);
 let a=-.5;for(const c of centers){const b=c-windowW/span/2;panel(a,b,lo,hi);a=c+windowW/span/2;}
 panel(a,.5,lo,hi);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingBox();g.computeBoundingSphere();return g;
}
