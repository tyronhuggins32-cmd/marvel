import {JOHNNY_BODY230} from './johnny-body230-data.js?v=230';
// Preserve all skin indices/weights and joint centers. Apply the offline
// anatomy profile correction to the human clothing shell only.
export function applyJohnnyBody230(T,geometry){
 const raw=Uint8Array.from(atob(JOHNNY_BODY230),c=>c.charCodeAt(0)),delta=new Int16Array(raw.buffer),p=geometry.attributes.position;
 if(delta.length!==p.count*3)throw new Error('Johnny anatomical profile topology mismatch');
 let peak=0,changed=0;
 for(let i=0;i<p.count;i++){const x=delta[i*3]/24000,y=delta[i*3+1]/24000,z=delta[i*3+2]/24000;const length=Math.hypot(x,y,z);if(!Number.isFinite(length)||length>.042)throw new Error('Johnny anatomical profile range');peak=Math.max(peak,length);if(length>.0001)changed++;p.setXYZ(i,p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);}
 // Smooth the previous sculpt's hard elbow/knee attachment ridges on
 // the manifold, with anatomically local bands and bounded displacement.
 // The old flame mesh is never passed through this correction.
 const ix=geometry.index.array,adj=Array.from({length:p.count},()=>new Set());
 for(let i=0;i<ix.length;i+=3){let a=ix[i],b=ix[i+1],c=ix[i+2];adj[a].add(b);adj[a].add(c);adj[b].add(a);adj[b].add(c);adj[c].add(a);adj[c].add(b);}
 const source=p.array.slice(),temp=new Float32Array(source.length),bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
 const band=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){const x=Math.abs(p.getX(i)),y=p.getY(i);band[i]=Math.max(
  bell(y,1.10,.075)*T.MathUtils.smoothstep(x,.23,.30)*.80,
  bell(y,.445,.075)*(1-T.MathUtils.smoothstep(x,.17,.24))*.62,
  bell(y,1.01,.085)*(1-T.MathUtils.smoothstep(x,.17,.21))*.54,
  bell(y,1.415,.065)*bell(x,.235,.085)*.35);
 }
 for(let pass=0;pass<9;pass++){
  for(let i=0;i<p.count;i++){const a=adj[i],f=band[i]*.60;for(let k=0;k<3;k++){let mean=0;for(const j of a)mean+=p.array[j*3+k];mean/=a.size||1;const q=p.array[i*3+k]*(1-f)+mean*f;temp[i*3+k]=T.MathUtils.clamp(q,source[i*3+k]-.014,source[i*3+k]+.014);}}
  for(let i=0;i<p.count;i++){p.setXYZ(i,temp[i*3],temp[i*3+1],temp[i*3+2]);}
 }
 p.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
 geometry.userData.anatomy230={vertices:p.count,changed,peak};
 return geometry.userData.anatomy230;
}
// A seamless woven fabric height field, original and physically shaded.
// The garment remains opaque and uses its existing comic color blocking.
export function makeJohnnyCloth230(T){
 const n=128,pixels=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const a=x*Math.PI/4,b=y*Math.PI/4,warp=Math.cos(a),weft=Math.cos(b),interlace=Math.cos(a*.5)*Math.cos(b*.5);
  const yarn=.46+.14*warp+.14*weft+.12*interlace+.035*Math.sin(a*3.+b*2.);
  const c=Math.round(255*Math.max(0,Math.min(1,yarn))),i=(y*n+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=c;pixels[i+3]=255;
 }
 const t=new T.DataTexture(pixels,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(7.,12.);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;
 return t;
}
