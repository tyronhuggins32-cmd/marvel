// High-resolution hand-specific ink and bevel atlas. Period orange rock
// palette, smaller irregular slabs than the torso, thin warm shadow seams.
// Shared once by both characters; no per-frame allocations.
const cache=new WeakMap();
export function benHandStone210(T){
 if(cache.has(T))return cache.get(T);
 const N=512,C=8,data=new Uint8Array(N*N*4),cells=[];
 let seed=13371;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 for(let j=0;j<C;j++)for(let i=0;i<C;i++)cells.push([.23+.54*rand(),.23+.54*rand(),.89+.11*rand()]);
 const sample=(i,j)=>cells[((j%C+C)%C)*C+(i%C+C)%C];
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x*C/N+.023*Math.sin(y*.061),v=y*C/N+.021*Math.sin(x*.053),ix=Math.floor(u),iy=Math.floor(v);let d1=9,d2=9,tone=1;
  for(let j=iy-1;j<=iy+1;j++)for(let i=ix-1;i<=ix+1;i++){const [a,b,k]=sample(i,j),dx=i+a-u,dy=j+b-v,d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d;tone=k}else if(d<d2)d2=d}
  const edge=Math.sqrt(d2)-Math.sqrt(d1),line=smooth(.019,.049,edge),bevel=smooth(.049,.103,edge);
  const shade=Math.min(1,Math.max(0,(.13+.63*line+.24*bevel)*tone*(.981+.038*rand()))),k=(y*N+x)*4;
  data[k]=Math.round(255*shade);data[k+1]=Math.round(137*shade);data[k+2]=Math.round(49*shade);data[k+3]=255;
 }
 const tex=new T.DataTexture(data,N,N,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;cache.set(T,tex);return tex;
}
