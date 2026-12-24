// Original strand-following sculpt, fitted directly to the licensed 2.29 head.
// No reference images or other game's assets are embedded.
import fs from 'node:fs';
import {JOHNNY_ANATOMY229} from '../johnny-anatomy229-data.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const f=JOHNNY_ANATOMY229.face,fp=Float32Array.from(new Int16Array(bytes(f.p).buffer),v=>v/16000);
const head=new T.BufferGeometry();head.setAttribute('position',new T.BufferAttribute(fp,3));head.setIndex(new T.BufferAttribute(new Uint16Array(bytes(f.i).buffer),1));head.computeBoundingBox();head.computeBoundingSphere();
const m=new T.Mesh(head,new T.MeshBasicMaterial({side:T.DoubleSide}));m.updateMatrixWorld(true);
const ctr=new T.Vector3(0,.018,-.010),ray=new T.Raycaster(),dir=new T.Vector3();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},B=(x,a,w)=>Math.exp(-(((x-a)/w)**2)),wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
const P=144,N=46;
function edge(phi){
 const a=Math.abs(wrap(phi)); // raised forehead, temples, short sideburns and tapered nape
 return .94+.42*sm(.38,1.10,a)+.09*B(a,1.20,.14)-.09*B(a,1.60,.19)+.68*sm(1.65,2.62,a)+.25*B(phi,-.54,.50)-.085*B(phi,.39,.31)+.024*Math.sin(phi*9+.4)+.012*Math.sin(phi*17-.7)+.035*Math.sin(phi*2);
}
function sampleActual(phi,t){
 const th=edge(phi)*t;
 dir.set(Math.sin(th)*Math.sin(phi),Math.cos(th),Math.sin(th)*Math.cos(phi));
 ray.set(ctr.clone().addScaledVector(dir,.45),dir.clone().negate());
 const hit=ray.intersectObject(m,false)[0];
 if(!hit)throw Error('no scalp hit '+phi+' '+t);
 const scalp=hit.point;
 const front=sm(.10,.84,Math.cos(phi)),top=1-sm(.40,.88,t);
 const lift=.005+.013*top+.018*front*B(t,.49,.32)*B(phi,-.30,.72)-.005*front*B(phi,.39,.105)*B(t,.38,.34);
 const flow=phi+.68*(1-t)**1.45*front;
 const wave=sm(.025,.19,t)*(.0025*Math.sin(flow*13+t*3)+.0013*Math.cos(flow*29+t*5)+front*.0028*Math.cos(flow*8+t*10)*B(t,.60,.29));
 const taper=1-sm(.91,1,t);
 return scalp.clone().addScaledVector(dir,(-.0012)+(lift+wave+.0012)*taper);
}
const grid=[];
for(let k=0;k<=N;k++)for(let j=0;j<P;j++)grid.push(sampleActual(-Math.PI+2*Math.PI*j/P,k/N));
const cap=(phi,t)=>{
 const u=(wrap(phi)+Math.PI)*P/(2*Math.PI),i=Math.floor(u)%P,a=u-Math.floor(u),v=clamp(t,0,1)*N,k=Math.min(N-1,Math.floor(v)),b=v-k,j=(i+1)%P;
 return grid[k*P+i].clone().lerp(grid[k*P+j],a).lerp(grid[(k+1)*P+i].clone().lerp(grid[(k+1)*P+j],a),b);
};
const pos=[],uv=[],colors=[],tri=[],motion=[];
function push(p,u,v,col,mv){
 pos.push(p.x,p.y,p.z);uv.push(clamp(u,0,1),clamp(v,0,1));colors.push(...col.map(x=>Math.round(clamp(x,0,1)*255)));motion.push(Math.round(clamp(mv,0,1)*255));return pos.length/3-1;
}
const baseC=(phi,t)=>{
 const front=sm(.0,.8,Math.cos(phi)),root=1-sm(.02,.16,t),nape=sm(.62,1,t),flow=phi+.68*(1-t)**1.45*front,band=.5+.5*Math.sin(flow*16+t*3),hi=.5+.5*Math.cos(flow*26+t*5);
 return [.57+.16*front+.069*band-.10*nape-.09*root,.34+.13*front+.054*hi-.069*nape-.07*root,.103+.070*front+.024*band-.022*nape-.025*root];
};
for(let k=0;k<=N;k++)for(let j=0;j<=P;j++){
 const phi=-Math.PI+2*Math.PI*j/P,t=k/N;
 const flow=(j/P+.105*(1-t)**1.45*sm(.05,.80,Math.cos(phi)));
 push(grid[k*P+j%P],flow,t,baseC(phi,t),.04*(1-t));
}
for(let k=0;k<N;k++)for(let j=0;j<P;j++){let a=k*(P+1)+j,b=a+1,c=a+P+1,d=c+1;tri.push(a,c,b,b,c,d);}
const rng=(()=>{let s=231;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})();
const paths=[];
// Side-part from the right brow; broad staggered sweep curls across the front.
for(let i=0;i<13;i++){
 const f=i/12;
 paths.push({a:.46+.69*f,b:-.22-1.04*f,t0:.19+.13*f,t1:.93+.055*Math.sin(f*2.3),arc:.12+.17*f,width:.0075+.0015*Math.sin(f*3.1),crest:.0035+.0026*B(f,.40,.35),type:'front'});
}
paths.push({a:.47,b:-.50,t0:.26,t1:.985,arc:.22,width:.009,crest:.008,type:'front'});
paths.push({a:.65,b:-.79,t0:.22,t1:.975,arc:.18,width:.008,crest:.0065,type:'front'});
paths.push({a:.28,b:-.29,t0:.35,t1:.970,arc:.16,width:.007,crest:.005,type:'front'});
// Smaller opposing wave and combed temples.
for(let i=0;i<9;i++){
 const f=i/8;paths.push({a:.26+.40*f,b:.88+.67*f,t0:.17+.17*f,t1:.91+.06*f,arc:.06,width:.0055,crest:.0019,type:'side'});
}
// Combed crown-to-nape short locks with varying endpoints, not a single helmet.
for(let i=0;i<26;i++){
 const a=-Math.PI+2*Math.PI*i/26;
 if(Math.abs(a)<.70)continue;
 const sway=.19*Math.sin(a*.85)+.12, b=a+sway;
 paths.push({a:a-.26,b,t0:.10+.19*rng(),t1:.90+.087*rng(),arc:.07*(rng()-.5),width:.004+.0018*rng(),crest:.0014+.0017*rng(),type:'back'});
}
function hairPath(k,s){
 const e=s*s*(3-2*s);
 // Curl the tips and vary the sweep from lock to lock, following the scalp.
 return [k.a+(k.b-k.a)*e+k.arc*Math.sin(Math.PI*s),k.t0+(k.t1-k.t0)*s+.035*Math.sin(s*Math.PI*2)*(k.type==='front'?1:.40)];
}
function makeLock(k,ordinal){
 const steps=25,across=8,base=pos.length/3,shade=.92+.16*rng(),shift=rng();
 for(let i=0;i<=steps;i++){
  const s=i/steps,[phi,t]=hairPath(k,s),[pa,ta]=hairPath(k,Math.max(0,s-.007)),[pb,tb]=hairPath(k,Math.min(1,s+.007));
  const theta=edge(phi)*t,sp=Math.max(.18,Math.sin(theta));
  const vx=wrap(pb-pa)*sp,vy=(tb-ta)*edge(phi),mag=Math.hypot(vx,vy)||1;
  const taper=Math.pow(Math.sin(Math.PI*clamp(s,.001,.999)),.45),hw=k.width*(.18+.82*taper)*(1-.55*sm(.84,1,s));
  for(let j=0;j<=across;j++){
   const a=(j/across)*2-1,along=j/across;
   const ph=phi+(-vy/mag)*hw*a/(.115*sp),tt=clamp(t+(vx/mag)*hw*a/(.115*edge(phi)),0,1);
   const p=cap(ph,tt),n=p.clone().sub(ctr).normalize();
   const bank=(1-a*a)**1.3;
   const raised=(k.crest*bank*taper+.00145)*(1-.75*sm(.94,1,tt));
   p.addScaledVector(n,raised);
   const shadeStripe=.50+.50*Math.cos(along*7.1+shift*2.5);
   const light=(.96+.085*shadeStripe+.025*Math.sin(s*4+shift*4))*shade,edgeShade=.96+.04*bank;
   const golden=baseC(ph,tt).map((v,k)=>v*(1.01+.045*(k===0))*light*edgeShade);
   // Repeat strips across the common strand texture, with slight random phase.
   push(p,.08+.84*along,clamp(s*.90+.03,0,1),golden,.25*taper*sm(.40,.88,s)*(k.type==='front'?1:.43));
  }
 }
 for(let i=0;i<steps;i++)for(let j=0;j<across;j++){let a=base+i*(across+1)+j,b=a+1,c=a+across+1,d=c+1;tri.push(a,b,c,b,d,c);}
}
paths.forEach(makeLock);
// Sparse visible, fine tapered tips at the top and side boundaries, separate
// narrow ribbons rather than large solid hair spikes.
for(let i=0;i<42;i++){
 const ph=-Math.PI+2*Math.PI*i/42+.018*Math.sin(i*3.7),t=.35+.32*rng(),len=.12+.10*rng(),rise=.0015+.0014*rng();
 const base=pos.length/3,steps=9;
 for(let k=0;k<=steps;k++){
  const s=k/steps,phi=ph+.075*s*Math.sin(ph+.5),tt=t+len*s;
  for(let j=0;j<2;j++){
   const off=(j-.5)*.00085*(1-s*.83)/(.115*Math.max(.30,Math.sin(edge(phi)*tt))),p=cap(phi+off,tt);
   p.addScaledVector(p.clone().sub(ctr).normalize(),rise*Math.sin(Math.PI*s)+.0009);
   push(p,j,.15+.8*s,baseC(phi,tt).map((v,z)=>v*(1.12+.06*(z===0))),.25*Math.sin(Math.PI*s));
  }
 }
 for(let k=0;k<steps;k++){const a=base+k*2;tri.push(a,a+1,a+2,a+1,a+3,a+2);}
}
// Orient all outer triangles consistently. Duplicate material/UV seam points
// are retained so the direction of the strands does not smear across locks.
const p0=new T.Vector3(),p1=new T.Vector3(),p2=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3();
for(let k=0;k<tri.length;k+=3){p0.fromArray(pos,3*tri[k]);p1.fromArray(pos,3*tri[k+1]);p2.fromArray(pos,3*tri[k+2]);a.subVectors(p1,p0);b.subVectors(p2,p0);n.crossVectors(a,b);a.copy(p0).sub(ctr);if(n.dot(a)<0){let j=tri[k+1];tri[k+1]=tri[k+2];tri[k+2]=j;}}
const enc=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64'),vertices=pos.length/3;
if(vertices>65535)throw Error('16-bit mesh limit');
const out={vertices,triangles:tri.length/3,p:enc(Int16Array.from(pos,v=>Math.round(v*16000))),i:enc(Uint16Array.from(tri)),c:enc(Uint8Array.from(colors)),uv:enc(Uint16Array.from(uv,v=>Math.round(v*65535))),motion:enc(Uint8Array.from(motion))};
fs.writeFileSync('johnny-groom231-data.js','// Original reference-led swept groom fitted to CC0 anatomical head. Generated by qa/generate-johnny-groom231.mjs.\nexport const JOHNNY_GROOM231='+JSON.stringify(out)+';\n');
console.log({vertices,triangles:out.triangles,locks:paths.length,fineTips:42,bounds:[0,1,2].map(i=>[Math.min(...pos.filter((_,j)=>j%3===i)),Math.max(...pos.filter((_,j)=>j%3===i))])});
