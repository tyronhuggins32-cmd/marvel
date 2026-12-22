// Organic, batched foliage for the period town. Geometry is original and
// deterministic; no texture downloads or extra collision bodies.
export function createTownTree(T,seed=1,mobile=false){
 const group=new T.Group(),random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},wood=new T.MeshStandardMaterial({color:0x76614a,roughness:.94}),verts=[],colors=[],normals=[];
 const add=(a,b,c,color,center=null)=>{const face=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).cross(new T.Vector3().subVectors(new T.Vector3(...c),new T.Vector3(...a))).normalize();for(const v of [a,b,c]){verts.push(...v);let n=center?new T.Vector3(v[0]-center[0],v[1]-center[1],v[2]-center[2]).normalize():face;normals.push(n.x,n.y,n.z);const tone=center?.87+.13*Math.max(0,n.y)+.045*Math.sin(v[0]*30+v[1]*19+v[2]*37):1;colors.push(color.r*tone,color.g*tone,color.b*tone)}};
 const taper=new T.CylinderGeometry(.085,.22,2.75,10,4),pos=taper.attributes.position;
 for(let i=0;i<pos.count;i++){let y=pos.getY(i);pos.setX(i,pos.getX(i)+.035*Math.sin(y*2));pos.setZ(i,pos.getZ(i)+.03*Math.cos(y*1.7));}taper.computeVertexNormals();
 const trunk=new T.Mesh(taper,wood);trunk.position.y=1.375;trunk.castShadow=true;trunk.receiveShadow=true;group.add(trunk);
 const base=new T.IcosahedronGeometry(1,mobile?1:2),tri=base.attributes.position;
 const hues=[0x536d3a,0x657e3e,0x76894d,0x375d38,0x829552],seedOffset=random()*6.283;
 for(let j=0;j<6;j++){
  const angle=seedOffset+j*2.399,radius=.54+random()*.35,cx=Math.sin(angle)*radius,cz=Math.cos(angle)*radius,cy=2.7+j*.16+(random()-.5)*.24;
  const direction=new T.Vector3(cx*.80,cy-2.02,cz*.80),branch=new T.Mesh(new T.CylinderGeometry(.038,.085,direction.length(),6),wood);branch.position.set(direction.x*.5,2.02+direction.y*.5,direction.z*.5);branch.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());branch.castShadow=!mobile;group.add(branch);
  const rx=.66+random()*.20,ry=.53+random()*.24,rz=.65+random()*.18;
  const mapped=v=>{let x=tri.getX(v),y=tri.getY(v),z=tri.getZ(v),n=1+.065*Math.sin(x*10+y*9+seedOffset+j)+.045*Math.cos(z*11-x*6+j);return [cx+x*rx*n,cy+y*ry*n,cz+z*rz*n]};
  for(let i=0;i<tri.count;i+=3){const color=new T.Color(hues[j%5]);color.multiplyScalar(.95);add(mapped(i),mapped(i+1),mapped(i+2),color,[cx,cy,cz])}
  // A thin layer of irregular leaf cards breaks the otherwise smooth silhouette.
  for(let k=0;k<(mobile?20:45);k++){const az=random()*Math.PI*2,yy=random()*2-1,rr=Math.sqrt(1-yy*yy),at=[cx+Math.cos(az)*rr*rx,cy+yy*ry,cz+Math.sin(az)*rr*rz],w=.035+random()*.055,h=.05+random()*.067;
   const ux=Math.cos(az+1.57)*w,uz=Math.sin(az+1.57)*w,vx=Math.cos(az)*h*.35,vz=Math.sin(az)*h*.35,vy=h*(.65+random()*.5);
   const ll=[at[0]-ux,at[1],at[2]-uz],rrr=[at[0]+ux,at[1],at[2]+uz],top=[at[0]+vx,at[1]+vy,at[2]+vz],bottom=[at[0]-vx,at[1]-vy*.55,at[2]-vz],color=new T.Color(hues[Math.floor(random()*hues.length)]);color.multiplyScalar(.85+random()*.20);add(ll,bottom,rrr,color);add(ll,rrr,top,color);
  }
 }
 base.dispose();const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.computeBoundingSphere();
 const foliage=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.91,side:T.DoubleSide}));foliage.castShadow=true;foliage.receiveShadow=true;group.add(foliage);group.userData.foliage=foliage;return group;
}
export function softSkyEnvironment(T){
 const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#486b8f');g.addColorStop(.32,'#a7c4db');g.addColorStop(.50,'#dadfd4');g.addColorStop(.58,'#9b9e89');g.addColorStop(1,'#434a3b');x.fillStyle=g;x.fillRect(0,0,256,128);const glow=x.createRadialGradient(175,38,1,175,38,26);glow.addColorStop(0,'#fff9df');glow.addColorStop(1,'rgba(255,243,205,0)');x.fillStyle=glow;x.fillRect(145,8,60,60);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.mapping=T.EquirectangularReflectionMapping;return texture;
}
// Tall, wind-animated roadside grass inspired by the open fields in Annual 17
// pages 2–4. Blades are one batched visual mesh, never a collision surface.
export function createRoadsideMeadow(T,mobile=false){
 let seed=1702;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},pos=[],col=[];
 const hues=[0x889346,0x79894a,0xa6a958,0x54723a,0xb3aa61];
 function tri(a,b,c,color){for(const v of [a,b,c]){pos.push(...v);col.push(color.r,color.g,color.b)}}
 for(const side of [-1,1])for(let i=0;i<(mobile?440:720);i++){
  const x=side*(7.55+r()*6.2),z=-87+r()*174;
  for(let j=0;j<(mobile?6:9);j++){
   const h=.43+r()*.91,w=.018+r()*.038,az=r()*Math.PI*2,dx=Math.cos(az),dz=Math.sin(az),nx=-dz*w,nz=dx*w,xx=x+(r()-.5)*.75,zz=z+(r()-.5)*.75,lean=.08+r()*.22;
   const a=[xx+nx,0,zz+nz],b=[xx-nx,0,zz-nz],c=[xx+dx*lean*.34+nx*.66,h*.51,zz+dz*lean*.34+nz*.66],d=[xx+dx*lean*.34-nx*.66,h*.51,zz+dz*lean*.34-nz*.66],e=[xx+dx*lean,h,zz+dz*lean],color=new T.Color(hues[Math.floor(r()*hues.length)]);tri(a,b,c,color);tri(b,d,c,color);tri(c,d,e,color);
  }
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const wind={value:0},material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,roughness:.98});
 material.onBeforeCompile=shader=>{shader.uniforms.meadowTime=wind;shader.vertexShader='uniform float meadowTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat grassWeight=clamp(position.y,0.,1.); transformed.x+=sin(meadowTime*1.7+position.z*.21+position.x*.7)*.10*grassWeight*grassWeight; transformed.z+=cos(meadowTime*1.1+position.z*.17)*.045*grassWeight;');};material.customProgramCacheKey=()=>'annual17-meadow-wind-v160';
 const mesh=new T.Mesh(geometry,material);mesh.receiveShadow=true;mesh.castShadow=false;return {mesh,wind};
}
