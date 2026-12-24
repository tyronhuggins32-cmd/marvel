// Continuous, world-space ground treatment shared by core and outer County.
// It changes rendering only; physical ground, roads, plots and story anchors
// retain their exact existing coordinates.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export function countyFog223(x,z,mobile=false){
 const t=smooth((Math.max(Math.abs(x),Math.abs(z))-48)/42);
 return {near:(mobile?50:70)+(mobile?-15:-18)*t,far:(mobile?122:175)+(mobile?-37:-50)*t};
}
function hash(x,y,seed=1){let v=Math.imul(x+127,374761393)^Math.imul(y+131,668265263)^Math.imul(seed,2246822519);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295;}
function tileNoise(x,y,n,seed){
 const X=Math.floor(x),Y=Math.floor(y),a=smooth(x-X),b=smooth(y-Y),wrap=v=>(v%n+n)%n;
 const h=(i,j)=>hash(wrap(i),wrap(j),seed),u=h(X,Y)*(1-a)+h(X+1,Y)*a,v=h(X,Y+1)*(1-a)+h(X+1,Y+1)*a;
 return u*(1-b)+v*b;
}
export function makeGrassPixels223(n=256){
 const rgba=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n,clumps=tileNoise(u*9,v*9,9,11),earth=tileNoise(u*4,v*4,4,22),small=tileNoise(u*32,v*32,32,31),grain=hash(x,y,19);
  // A layered mix of leaf green, pale straw flecks and exposed earth,
  // rather than a noisy flat tint. Spatially periodic at the tile edges.
  const dry=clamp(.24+.18*(small-.5)+.12*(earth-.5)),shade=.86+small*.10+clumps*.045;
  const r=(104*(1-dry)+150*dry)*shade+grain*13,g=(124*(1-dry)+132*dry)*shade+grain*9,b=(68*(1-dry)+78*dry)*shade+grain*8;
  const k=(y*n+x)*4,straw=grain>.975?16:0;
  rgba[k]=clamp(r+straw,0,255);rgba[k+1]=clamp(g+straw,0,255);rgba[k+2]=clamp(b+straw*.54,0,255);rgba[k+3]=255;
 }
 return rgba;
}
export function makeCountyLandscape223(T,ground,cityGround){
 const tex=new T.DataTexture(makeGrassPixels223(),256,256,T.RGBAFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
 for(const mesh of [ground,cityGround].filter(Boolean)){
  const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.96,map:tex});
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 countyGroundXZ;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n countyGroundXZ=(modelMatrix*vec4(position,1.0)).xz;');
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n #ifdef USE_MAP\n vMapUv=(modelMatrix*vec4(position,1.0)).xz/4.3;\n #endif');
   shader.fragmentShader=`varying vec2 countyGroundXZ;
   float countyHash223(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float countyNoise223(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
    return mix(mix(countyHash223(i),countyHash223(i+vec2(1.,0.)),f.x),mix(countyHash223(i+vec2(0.,1.)),countyHash223(i+vec2(1.,1.)),f.x),f.y);}
   `+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    // Regional gradients follow geography, NOT chunk boundaries.
    vec2 q=countyGroundXZ;
    float broad=countyNoise223(q*.105)-.5;
    float mixed=countyNoise223(q*.42)-.5;
    float dry=smoothstep(-20.0,125.0,q.y)*.07;
    diffuseColor.rgb*=vec3(1.0+dry,1.0-dry*.55,1.0-dry*.15)*(0.99+broad*.21+mixed*.10);
   `);
  };
  mat.customProgramCacheKey=()=> 'county-ground223';
  mesh.material=mat;mesh.receiveShadow=true;mesh.userData.continuousLandscape223=true;
 }
 return {texture:tex,metrics:()=>({tileMeters:4.3,textureSize:256,worldSpace:true})};
}
// Grounding contact occlusion on low-end/mobile rendering, where dynamic
// shadows may be disabled. Soft footprint fades to transparent outside a home.
export function createCountyGrounding223(T,parent,{coreHomes=[],outerHomes=[],mobile=false}={}){
 const homes=[...coreHomes,...outerHomes],n=64,pixels=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=Math.abs((x+.5)/n*2-1),v=Math.abs((y+.5)/n*2-1),d=Math.pow(Math.pow(u,6)+Math.pow(v,6),1/6),a=1-smooth((d-.57)/.43),i=(y*n+x)*4;
  pixels[i]=pixels[i+1]=pixels[i+2]=255;pixels[i+3]=Math.round(a*255);
 }
 const tex=new T.DataTexture(pixels,n,n,T.RGBAFormat);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 const art=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x343524,map:tex,transparent:true,opacity:mobile?.43:.26,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),homes.length);
 art.name='Soft house-ground contact shading';art.frustumCulled=false;parent.add(art);
 const temp=new T.Object3D();temp.rotation.x=-Math.PI/2;
 let visible=0,clock=1;
 function update(p,dt=1){
  clock+=dt;if(clock<.28)return;clock=0;visible=0;
  for(let i=0;i<homes.length;i++){
   const h=homes[i],show=!h.collapsed&&Math.hypot(p.x-h.x,p.z-h.z)<(mobile?61:86)+(p.y>12?15:0);
   const w=h.w||(h.bounds?.maxX-h.bounds?.minX)||6.64,d=h.d||(h.bounds?.maxZ-h.bounds?.minZ)||6.06;
   temp.position.set(h.x,.008,h.z);temp.scale.set(show?w+1.95:0,show?d+1.95:0,1);temp.updateMatrix();art.setMatrixAt(i,temp.matrix);if(show)visible++;
  }art.instanceMatrix.needsUpdate=true;
 }
 update({x:0,y:0,z:0});
 return {root:art,update,metrics:()=>({total:homes.length,visible})};
}
// Sparse clustered roadside meadow art. All blades are cosmetic instances and
// never participate in physics, building ownership or road collisions.
export function createCountyMeadow223(T,parent,{roads=[],obstacles=[],homes=[],mobile=false}={}){
 const pts=[],size=3.1;
 const dist=(q,x,z)=>Math.hypot(Math.max(0,Math.abs(x-q.x)-q.w/2),Math.max(0,Math.abs(z-q.z)-q.d/2));
 for(let gx=-48;gx<=48;gx++)for(let gz=-48;gz<=48;gz++){
  const seed=hash(gx,gz,87);if(seed>.68)continue;
  const x=gx*size+(hash(gx,gz,23)-.5)*size,z=gz*size+(hash(gx,gz,29)-.5)*size;
  const r=Math.min(...roads.map(q=>dist(q,x,z)));if(r<2.7||r>10||Math.abs(x)>151||Math.abs(z)>151)continue;
  if(obstacles.some(q=>Number.isFinite(q.w)&&dist(q,x,z)<.8))continue;
  if(homes.some(h=>dist({x:h.x,z:h.z,w:h.w||7,d:h.d||6.4},x,z)<1.75))continue;
  pts.push({x,z,seed});
 }
 const pos=[],col=[];
 const c=new T.Color();
 for(let i=0;i<7;i++){
  const a=i*2.39996,x=Math.cos(a)*.11,z=Math.sin(a)*.11,sideX=Math.cos(a+.9)*.026,sideZ=Math.sin(a+.9)*.026,h=.13+(i%3)*.035;
  for(const [px,py,pz] of [[x-sideX,0,z-sideZ],[x+sideX,0,z+sideZ],[x*1.8,h,z*1.8]]){
   pos.push(px,py,pz);c.setHex(py>.01?0x8e9255:0x536d40);col.push(c.r,c.g,c.b);
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 const capacity=mobile?430:760,art=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,side:T.DoubleSide}),capacity);
 art.name='Sparse roadside meadow';art.frustumCulled=false;art.castShadow=false;art.receiveShadow=true;parent.add(art);
 const temp=new T.Object3D();let lastX=Infinity,lastZ=Infinity,lastY=Infinity;
 function update(p){if(Math.hypot(p.x-lastX,p.z-lastZ)<5&&Math.abs((p.y||0)-lastY)<5)return;
  lastX=p.x;lastZ=p.z;lastY=p.y||0;
  const nearby=lastY<16?pts.map(q=>({...q,d:Math.hypot(q.x-p.x,q.z-p.z)})).filter(q=>q.d<(mobile?29:43)).sort((a,b)=>a.d-b.d).slice(0,capacity):[];
  art.count=nearby.length;
  for(let i=0;i<nearby.length;i++){const q=nearby[i];temp.position.set(q.x,.01,q.z);temp.rotation.y=q.seed*6.283;temp.scale.setScalar(.7+q.seed*.55);temp.updateMatrix();art.setMatrixAt(i,temp.matrix);}
  art.instanceMatrix.needsUpdate=true;
 }
 update({x:0,y:0,z:0});
 return {root:art,update,metrics:()=>({candidates:pts.length,visible:art.count,capacity})};
}
