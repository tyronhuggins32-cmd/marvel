// Shared, bounded spring for rooted period-town trees. All trees share one clock.
const townWind214={time:{value:0},gust:{value:.012},velocity:0};
export function stepTownWind214(dt){
 dt=Math.max(0,Math.min(.05,Number.isFinite(dt)?dt:0));townWind214.time.value+=dt;
 const t=townWind214.time.value,target=.016+.008*Math.sin(t*.57)+.005*Math.sin(t*1.44);
 townWind214.velocity+=(target-townWind214.gust.value)*18*dt;townWind214.velocity*=Math.exp(-4.8*dt);
 townWind214.gust.value=Math.max(0,Math.min(.033,townWind214.gust.value+townWind214.velocity*dt));
}
function coreTreeWind214(mat){
 mat.onBeforeCompile=shader=>{
  shader.uniforms.townWindTime=townWind214.time;shader.uniforms.townWindGust=townWind214.gust;
  shader.vertexShader='uniform float townWindTime; uniform float townWindGust;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float a=max(0.0,position.y),phase=dot(modelMatrix[3].xz,vec2(.067,.049));
   float sway=a*a*townWindGust*(.72+.28*sin(townWindTime*.95+phase));
   transformed.x+=sway;transformed.z+=sway*.42*sin(townWindTime*.73+phase*.4);
  `);
 };
 mat.customProgramCacheKey=()=> 'town-core-wind214';return mat;
}
// Organic, batched foliage for the period town. Geometry is original and
// deterministic; no texture downloads or extra collision bodies.
export function createTownTree(T,seed=1,mobile=false){
 const group=new T.Group(),random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const verts=[],colors=[],normals=[],barkP=[],barkN=[],barkC=[];
 const crownScale=.82+random()*.35,tall=.87+random()*.31,seedOffset=random()*Math.PI*2;
 const trunkHeight=2.72*tall;
 function addWood(g,matrix){const raw=g.index?g.toNonIndexed():g.clone();raw.applyMatrix4(matrix);const p=raw.attributes.position.array,n=raw.attributes.normal.array;for(let i=0;i<p.length;i+=3){barkP.push(p[i],p[i+1],p[i+2]);barkN.push(n[i],n[i+1],n[i+2]);const tone=.79+.12*Math.sin(p[i]*34+p[i+2]*28)+.09*Math.cos(p[i+1]*8+p[i+2]*15),c=new T.Color(0x76614a).multiplyScalar(tone);barkC.push(c.r,c.g,c.b);}raw.dispose();g.dispose();}
 const trunkGeo=new T.CylinderGeometry(.072,.20,trunkHeight,10,5),tp=trunkGeo.attributes.position;
 for(let i=0;i<tp.count;i++){const y=tp.getY(i),angle=Math.atan2(tp.getX(i),tp.getZ(i));const groove=1+.045*Math.sin(angle*7+y*3.0);tp.setXYZ(i,tp.getX(i)*groove+.04*Math.sin(y*2),y,tp.getZ(i)*groove+.03*Math.cos(y*1.7));}trunkGeo.computeVertexNormals();
 addWood(trunkGeo,new T.Matrix4().makeTranslation(0,trunkHeight/2,0));
 function triangle(a,b,c,color,center=null){
  const face=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).cross(new T.Vector3().subVectors(new T.Vector3(...c),new T.Vector3(...a))).normalize();
  for(const v of [a,b,c]){verts.push(...v);const n=center?new T.Vector3(v[0]-center[0],v[1]-center[1],v[2]-center[2]).normalize():face;normals.push(n.x,n.y,n.z);const tone=center?.78+.22*Math.max(0,n.y)+.07*Math.sin(v[0]*33+v[1]*19+v[2]*37):1;colors.push(color.r*tone,color.g*tone,color.b*tone);}
 }
 const hues=[0x526d3e,0x637e46,0x74894b,0x42663c,0x879657];
 const ico=new T.IcosahedronGeometry(1,mobile?1:2),tri=ico.attributes.position;
 // Smaller overlapping lobes and asymmetric tapered limbs read as a single
 // natural crown, not a row of rigid balls. One bark mesh + one leaf mesh.
 for(let j=0;j<(mobile?9:11);j++){
  const tier=j<6?0:j<9?1:2,angle=seedOffset+j*2.399,r=(tier===0?.72+tall*.16:tier===1?.37:.18)*crownScale*(.86+random()*.24);
  const cx=Math.sin(angle)*r,cz=Math.cos(angle)*r,cy=(2.72+tier*.43+(random()-.42)*.31)*tall;
  if(j<7){const base=new T.Vector3(.025,trunkHeight*.56+random()*.30,0),end=new T.Vector3(cx*.83,cy-.20,cz*.83),delta=end.clone().sub(base),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());addWood(new T.CylinderGeometry(.029,.081,delta.length(),7),new T.Matrix4().compose(base.clone().addScaledVector(delta,.5),q,new T.Vector3(1,1,1)));}
  const rx=(.58+random()*.28)*crownScale,ry=(.55+random()*.24)*tall,rz=(.58+random()*.25)*crownScale,col=new T.Color(hues[j%hues.length]);
  const mapped=i=>{const x=tri.getX(i),y=tri.getY(i),z=tri.getZ(i),jitter=1+.11*Math.sin(x*14+y*11+seedOffset+j)+.065*Math.cos(z*17-x*8+j);return [cx+x*rx*jitter,cy+y*ry*jitter,cz+z*rz*jitter];};
  for(let i=0;i<tri.count;i+=3){triangle(mapped(i),mapped(i+1),mapped(i+2),col,[cx,cy,cz]);}
  for(let k=0;k<(mobile?22:46);k++){
   const az=random()*Math.PI*2,yy=random()*2-1,rr=Math.sqrt(1-yy*yy),at=[cx+Math.cos(az)*rr*rx,cy+yy*ry,cz+Math.sin(az)*rr*rz],w=.035+random()*.064,h=.05+random()*.082,ux=Math.cos(az+1.57)*w,uz=Math.sin(az+1.57)*w,vx=Math.cos(az)*h*.45,vz=Math.sin(az)*h*.45,vy=h*(.65+random()*.52),color=new T.Color(hues[Math.floor(random()*hues.length)]);color.multiplyScalar(.78+random()*.32);
   const left=[at[0]-ux,at[1],at[2]-uz],right=[at[0]+ux,at[1],at[2]+uz],top=[at[0]+vx,at[1]+vy,at[2]+vz],bottom=[at[0]-vx,at[1]-vy*.55,at[2]-vz];triangle(left,bottom,right,color);triangle(left,right,top,color);
  }
 }
 ico.dispose();
 const bark=new T.BufferGeometry();bark.setAttribute('position',new T.Float32BufferAttribute(barkP,3));bark.setAttribute('normal',new T.Float32BufferAttribute(barkN,3));bark.setAttribute('color',new T.Float32BufferAttribute(barkC,3));bark.computeBoundingSphere();
 const limbs=new T.Mesh(bark,coreTreeWind214(new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.96})));limbs.castShadow=true;limbs.receiveShadow=true;group.add(limbs);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.computeBoundingSphere();
 const foliage=new T.Mesh(geo,coreTreeWind214(new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.94,side:T.DoubleSide})));foliage.castShadow=!mobile;foliage.receiveShadow=true;group.add(foliage);group.userData.foliage=foliage;return group;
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
