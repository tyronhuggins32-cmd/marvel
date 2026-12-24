// Streamed scenery art. No gameplay or collision changes.
export const COUNTY_WIND_LIMIT=.047;
export function makeCountyWind(){
 return {time:0,value:.016,velocity:0};
}
export function advanceCountyWind(state,dt){
 dt=Math.max(0,Math.min(.05,Number.isFinite(dt)?dt:0));state.time+=dt;
 const target=.019+.008*Math.sin(state.time*.59)+.007*Math.sin(state.time*1.53+.8)+.004*Math.sin(state.time*3.2);
 state.velocity+=(target-state.value)*17*dt;state.velocity*=Math.exp(-4.7*dt);state.value=Math.max(0,Math.min(COUNTY_WIND_LIMIT,state.value+state.velocity*dt));
 return state;
}
function rng(seed){let u=seed>>>0;return ()=>((u=(Math.imul(u,1664525)+1013904223)>>>0)/4294967296);}
export function buildCountyTree(T,style=0,variant=0,mobile=false){
 const rnd=rng(17231+style*1327+variant*3929),positions=[],colors=[],normals=[],V=T.Vector3,C=T.Color;
 const wood=new C(style===2?0x67513c:0x76614a),green=new C([0x637e46,0x74894b,0x466b4d][style]);
 const color=(base,amount)=>base.clone().multiplyScalar(amount);
 const tri=(a,b,c,ca,cb=ca,cc=ca,na,nb,nc)=>{
  if(!na){na=new V().crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize();nb=nc=na;}
  for(const [p,k,n] of [[a,ca,na],[b,cb,nb],[c,cc,nc]]){positions.push(p.x,p.y,p.z);colors.push(k.r,k.g,k.b);normals.push(n.x,n.y,n.z)}
 };
 function branch(points,radii,sideCount=mobile?6:8){
  const p=points.map(k=>new V(...k)),rings=[];
  for(let i=0;i<p.length;i++){
   const tangent=p[Math.min(p.length-1,i+1)].clone().sub(p[Math.max(0,i-1)]).normalize(),axis=Math.abs(tangent.y)>.92?new V(1,0,0):new V(0,1,0);
   const u=new V().crossVectors(tangent,axis).normalize(),v=new V().crossVectors(tangent,u).normalize();
   rings.push(Array.from({length:sideCount},(_,j)=>{const a=j*Math.PI*2/sideCount,rad=radii[i]*(1+.085*Math.sin(j*4.21+variant));return p[i].clone().addScaledVector(u,rad*Math.cos(a)).addScaledVector(v,rad*Math.sin(a));}));
  }
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<sideCount;j++){
   const k=(j+1)%sideCount,a=rings[i][j],b=rings[i][k],c=rings[i+1][j],d=rings[i+1][k],shade=.68+.29*(.5+.5*Math.sin(j*2.74+variant))+.09*i/(rings.length-1),col=color(wood,shade);
   tri(a,b,c,col);tri(b,d,c,col);
  }
  const tip=p.at(-1);for(let j=0;j<sideCount;j++)tri(rings.at(-1)[j],rings.at(-1)[(j+1)%sideCount],tip,color(wood,.82));
 }
 const base= new T.IcosahedronGeometry(1,mobile&&style===2?0:1);
 const src=base.attributes.position;
 function cluster(x,y,z,rx,ry,rz,phase,tint=1){
  for(let i=0;i<src.count;i+=3){
   const ps=[],ns=[],cs=[];
   for(let j=0;j<3;j++){
    let xx=src.getX(i+j),yy=src.getY(i+j),zz=src.getZ(i+j);
    const wobble=1+.15*Math.sin(xx*8+yy*7+zz*11+phase)+.09*Math.sin(xx*14-zz*8+phase*2);
    ps.push(new V(x+xx*rx*wobble,y+yy*ry*wobble,z+zz*rz*wobble));
    ns.push(new V(xx/rx,yy/ry,zz/rz).normalize());
    cs.push(color(green,tint*(.74+.27*(yy*.5+.5)+.095*Math.sin(xx*5+zz*4+phase)+.055*Math.cos(phase*.9+yy*4))));
   }
   tri(...ps,...cs,...ns);
  }
 }
 // A continuous tapering trunk, root buttresses, bent limbs and separately coloured clumps.
 const lean=(variant-.65)*.045,stem=style===1?.52:style===2?.97:.72;
 branch([[0,-.012,0],[.006,.08,.004],[lean*.45,.32,-.018],[lean,.52,.006],[lean*.83,stem,-.016]],[style===1?.039:.044,.031,.022,.013,.003]);
 for(let i=0;i<4;i++){const a=i*Math.PI/2+variant*.32;branch([[Math.cos(a)*.072,.008,Math.sin(a)*.072],[Math.cos(a)*.032,.035,Math.sin(a)*.032],[0,.09,0]],[.009,.021,.025],5);}
 if(style===2){
  // Layered conifer boughs: outward-pointing branches and asymmetric tuft clusters, not stacked cones.
  const tiers=mobile?4:6;
  for(let j=0;j<tiers;j++){
   const y=.24+j*.64/(tiers-1),rad=.305*(1-(y-.24)*1.18);
   const count=mobile?4:5;
   for(let i=0;i<count;i++){
    const a=(i/count)*Math.PI*2+j*.62+variant*.28,r=rad*(.82+rnd()*.25),xx=Math.cos(a)*r,zz=Math.sin(a)*r;
    branch([[lean*y,y+.035,0],[xx*.55,y-.018,zz*.55],[xx,y+.025,zz]],[.010,.006,.002],5);
    cluster(xx*.61,y+.065,zz*.61,r*.62,.085+(1-y)*.027,r*.61,a+j,.9+.12*rnd());
    if(!mobile)cluster(xx*.91,y+.038,zz*.91,r*.32,.053,r*.31,a+j+3,.83+.20*rnd());
   }
  }
  cluster(lean,.92,0,.078,.135,.078,variant,1.03);
 }else{
  const limbs=mobile?5:7,baseY=style===1?.43:.50;
  for(let i=0;i<limbs;i++){
   const a=i/limbs*Math.PI*2+(rnd()-.5)*.45+variant*.33,r=(style===1?.28:.30)*(.68+rnd()*.34);
   const xx=Math.cos(a)*r,zz=Math.sin(a)*r,y=baseY+.21+rnd()*.15;
   branch([[lean*.45,.34+i%3*.04,0],[xx*.38,.47+i%2*.065,zz*.38],[xx*.73,y-.08,zz*.73],[xx,y,zz]],[.016,.012,.008,.003],mobile?5:7);
   if(!mobile){const aa=a+.8;branch([[xx*.7,y-.08,zz*.7],[xx+Math.cos(aa)*.07,y+.10,zz+Math.sin(aa)*.07]],[.008,.002],5);}
   cluster(xx,y+.045,zz,style===1?.14:.17,.15+rnd()*.07,style===1?.15:.18,a+variant,.91+rnd()*.18);
   if(!mobile)cluster(xx*.80,y+.13,zz*.80,.12,.14,.13,2*a+variant,.95+rnd()*.15);
  }
  cluster(lean,.84,0,style===1?.19:.23,.19,.22,variant+7,1.08);
 }
 base.dispose();
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeBoundingBox();geo.computeBoundingSphere();return geo;
}
export function makeCountyTreeMaterial(T,wind){
 const mat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.94});
 // Entire rooted tree bends coherently, anchored at local y=0; foliage tips flutter gently.
 mat.onBeforeCompile=shader=>{
  shader.uniforms.countyTime=wind.time;shader.uniforms.countyGust=wind.value;
  shader.vertexShader='uniform float countyTime; uniform float countyGust; varying vec3 countyLocal;\n'+shader.vertexShader;
  shader.fragmentShader='varying vec3 countyLocal;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float leafMask=smoothstep(0.0,0.035,diffuseColor.g-diffuseColor.r);
   vec3 cells=floor(countyLocal*85.0);
   float stipple=fract(sin(dot(cells,vec3(12.9898,78.233,43.64)))*43758.5453);
   float dapple=sin(countyLocal.x*65.0+countyLocal.z*48.0)*sin(countyLocal.y*51.0-countyLocal.z*62.0);
   diffuseColor.rgb*=1.0+leafMask*(0.12*(stipple-0.5)+0.08*dapple);
  `);
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float treePhase=0.0;
   #ifdef USE_INSTANCING
   treePhase=dot(instanceMatrix[3].xz,vec2(0.071,0.053));
   #endif
   countyLocal=position;
   float anchor=max(position.y,0.0);
   float bend=anchor*anchor;
   float pulse=0.8+0.2*sin(countyTime*1.18+treePhase);
   transformed.x+=bend*(countyGust*pulse+0.005*sin(countyTime*4.5+treePhase+position.y*19.0));
   transformed.z+=bend*(0.53*countyGust*sin(countyTime*0.8+treePhase*0.42)+0.004*sin(countyTime*3.9+position.x*17.0));
  `);
 };
 mat.customProgramCacheKey=()=> 'county-wind214';
 return mat;
}
export function buildRoundCountyBox(T){
 const g=new T.BoxGeometry(1,1,1,6,6,6),p=g.attributes.position,n=g.attributes.normal;
 const v=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),r=.10;
 for(let i=0;i<p.count;i++){v.set(p.getX(i),p.getY(i),p.getZ(i));c.set(Math.max(-.5+r,Math.min(.5-r,v.x)),Math.max(-.5+r,Math.min(.5-r,v.y)),Math.max(-.5+r,Math.min(.5-r,v.z)));d.subVectors(v,c).normalize();v.copy(c).addScaledVector(d,r);p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,d.x,d.y,d.z);}
 g.computeBoundingSphere();return g;
}
export function buildCountyRoof(T,style){
 if(style==='hip'){
  const vertices=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[0,.5,-.31],[0,.5,.31]],faces=[[0,1,4],[3,5,2],[0,4,5],[0,5,3],[1,2,5],[1,5,4],[0,3,2],[0,2,1]],p=[],uv=[];
  for(const f of faces)for(const i of [...f].reverse()){const v=vertices[i];p.push(...v);uv.push(v[2]+.5,(v[1]+.5)*.79+(v[0]+.5)*.21);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
 }
 const shape=new T.Shape();shape.moveTo(-.5,-.5);
 if(style==='barn'){shape.lineTo(-.38,.13);shape.lineTo(-.18,.43);shape.lineTo(0,.50);shape.lineTo(.18,.43);shape.lineTo(.38,.13);shape.lineTo(.5,-.5);}
 else{shape.lineTo(0,.5);shape.lineTo(.5,-.5);}
 shape.closePath();const g=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g;
}
// Authored neutral tile textures; material tint lets every house share the same atlas.
export function makeCountyTextures(T){
 const textures={};if(typeof document==='undefined')return textures;
 const create=(key,draw)=>{
  const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');draw(ctx);
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;textures[key]=tex;
 };
 const grain=(ctx,seed=31,amount=850)=>{const r=rng(seed);for(let i=0;i<amount;i++){const x=r()*128,y=r()*128;ctx.fillStyle=r()<.5?'rgba(0,0,0,.075)':'rgba(255,255,255,.07)';ctx.fillRect(x,y,1+r()*3,.7+r()*1.2);}};
 create('asphalt',ctx=>{ctx.fillStyle='#d4d2cd';ctx.fillRect(0,0,128,128);grain(ctx,71,3200);});
 create('brick',ctx=>{ctx.fillStyle='#a5a19a';ctx.fillRect(0,0,128,128);const r=rng(62);for(let row=0;row<8;row++){for(let j=-1;j<5;j++){const x=j*32+(row%2)*16,y=row*16,val=Math.round(178+r()*35);ctx.fillStyle='rgb('+val+','+val+','+val+')';ctx.fillRect(x+1,y+1,30,14);ctx.fillStyle='rgba(255,255,255,.19)';ctx.fillRect(x+1,y+1,30,1);ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(x+1,y+14,30,1);}}grain(ctx,4,700);});
 create('stone',ctx=>{ctx.fillStyle='#b9b3aa';ctx.fillRect(0,0,128,128);const r=rng(597);for(let row=0;row<7;row++)for(let j=-1;j<7;j++){const w=23,y=row*18,x=j*w+(row%2)*w/2,val=Math.round(174+r()*42);ctx.fillStyle='rgb('+val+','+(val-2)+','+(val-5)+')';ctx.fillRect(x+1,y+1,w-2,16);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(x+1,y+1,w-2,1);ctx.fillStyle='rgba(0,0,0,.20)';ctx.fillRect(x+1,y+16,w-2,1);}grain(ctx,53,1200);});
 create('siding',ctx=>{ctx.fillStyle='#d8d5d0';ctx.fillRect(0,0,128,128);for(let j=0;j<8;j++){const y=j*16;const g=ctx.createLinearGradient(0,y,0,y+16);g.addColorStop(0,'#e8e5df');g.addColorStop(.76,'#d2ceca');g.addColorStop(.94,'#b6b0ab');g.addColorStop(1,'#98938c');ctx.fillStyle=g;ctx.fillRect(0,y,128,16);}grain(ctx,101,500);});
 create('timber',ctx=>{ctx.fillStyle='#d9d5ce';ctx.fillRect(0,0,128,128);for(let j=0;j<8;j++){const x=j*16;ctx.fillStyle='rgba(45,42,40,.19)';ctx.fillRect(x,0,1,128);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(x+1,0,1,128);}const r=rng(14);for(let j=0;j<140;j++){ctx.fillStyle=j%2?'rgba(40,37,32,.08)':'rgba(250,249,245,.10)';ctx.fillRect(r()*128,r()*128,.5+r(),7+r()*28);}});
 create('plaster',ctx=>{ctx.fillStyle='#dedbd5';ctx.fillRect(0,0,128,128);grain(ctx,66,1300);});
 create('roof',ctx=>{ctx.fillStyle='#aaa8a4';ctx.fillRect(0,0,128,128);const r=rng(8);for(let row=0;row<8;row++)for(let j=-1;j<8;j++){const x=j*21+(row%2)*10.5,y=row*16,val=Math.round(166+r()*45);ctx.fillStyle='rgb('+val+','+val+','+val+')';ctx.fillRect(x+1,y+1,19,15);ctx.fillStyle='rgba(255,255,255,.15)';ctx.fillRect(x+1,y+1,19,1);ctx.fillStyle='rgba(0,0,0,.16)';ctx.fillRect(x+1,y+14,19,2);}grain(ctx,61,500);});
 create('glass',ctx=>{const g=ctx.createLinearGradient(0,0,128,128);g.addColorStop(0,'#b9e0e2');g.addColorStop(.48,'#8daaaf');g.addColorStop(.72,'#617f90');g.addColorStop(1,'#465c73');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);ctx.fillStyle='rgba(230,247,240,.30)';ctx.beginPath();ctx.moveTo(0,23);ctx.lineTo(93,0);ctx.lineTo(127,0);ctx.lineTo(0,49);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(237,248,241,.18)';ctx.fillRect(10,8,5,99);ctx.fillRect(17,7,94,3);});
 create('fabric',ctx=>{ctx.fillStyle='#d7d0c1';ctx.fillRect(0,0,128,128);for(let x=0;x<128;x+=7){ctx.fillStyle='rgba(44,42,39,.15)';ctx.fillRect(x,0,1,128);}for(let y=0;y<128;y+=6){ctx.fillStyle='rgba(250,247,236,.18)';ctx.fillRect(0,y,128,1);}grain(ctx,55,700);});
 create('floor',ctx=>{ctx.fillStyle='#d0c6b7';ctx.fillRect(0,0,128,128);const r=rng(28);for(let j=0;j<8;j++){const v=Math.round(170+r()*45);ctx.fillStyle='rgb('+(v+12)+','+(v+7)+','+v+')';ctx.fillRect(j*16+1,0,15,128);ctx.fillStyle='rgba(55,44,35,.18)';for(let k=0;k<5;k++)ctx.fillRect(j*16+3+r()*10,r()*128,.6,7+r()*27);ctx.fillRect(j*16,r()*128,16,1);}});
 create('rug',ctx=>{ctx.fillStyle='#dedbd3';ctx.fillRect(0,0,128,128);ctx.strokeStyle='#aaa59b';ctx.lineWidth=3;ctx.strokeRect(5,5,118,118);ctx.strokeRect(10,10,108,108);for(let y=20;y<115;y+=22)for(let x=20;x<115;x+=22){ctx.beginPath();ctx.moveTo(x,y-6);ctx.lineTo(x+6,y);ctx.lineTo(x,y+6);ctx.lineTo(x-6,y);ctx.closePath();ctx.stroke();}grain(ctx,29,1600);});
 return textures;
}
export function applyCountyTextureScale(mat,key){
 // Keep tile widths tied to actual instance dimensions instead of stretched on long walls/roads.
 const rate={asphalt:1.15,brick:.48,stone:.58,siding:.55,timber:.75,plaster:.7,roof:.8,floor:.65,rug:0,skyline:.17}[key]||0;
 if(!rate)return;
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   #if defined(USE_MAP) && defined(USE_INSTANCING)
   vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   vec3 an=abs(normal);
   vec2 span=an.y>0.7?vec2(dims.x,dims.z):(an.x>0.7?vec2(dims.z,dims.y):vec2(dims.x,dims.y));
   vMapUv*=max(vec2(1.0),span*${rate.toFixed(3)});
   #endif
  `);
 };
 mat.customProgramCacheKey=()=> 'county-tiles214-'+key;
}
// Distant city is decorative horizon art: no collision or navigation geometry.
export function buildCountySkyline(T){
 const root=new T.Group(),r=rng(1473),geos=[new T.BoxGeometry(1,1,1),new T.BoxGeometry(1,1,1)],bodies=[],roofs=[];
 let facade=null;
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=64;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#d7d9da';ctx.fillRect(0,0,64,128);
  for(let j=0;j<7;j++)for(let k=0;k<3;k++){const x=4+k*21,y=5+j*18;ctx.fillStyle='#bfc8ce';ctx.fillRect(x,y,15,11);ctx.fillStyle='#aebbc4';ctx.fillRect(x+2,y+2,11,8);ctx.fillStyle='#e4e7e9';ctx.fillRect(x+7,y+2,1,9);}
  facade=new T.CanvasTexture(c);facade.wrapS=facade.wrapT=T.RepeatWrapping;facade.colorSpace=T.SRGBColorSpace;
 }
 const mats=[new T.MeshBasicMaterial({color:0xffffff,map:facade,fog:false}),new T.MeshBasicMaterial({color:0xffffff,fog:false})];
 if(facade)applyCountyTextureScale(mats[0],'skyline');
 const add=(x,z,w,h,d,col)=>bodies.push({x,y:h*.5-1,z,w,h,d,col});
 for(let side=0;side<4;side++){
  const a=side*Math.PI/2,ux=Math.cos(a),uz=Math.sin(a),tx=Math.sin(a),tz=-Math.cos(a);
  // Atmospheric scenery land beyond the playable edge anchors the city when
  // viewing from the air. Never covers the county's traversable coordinates.
  roofs.push({x:ux*209,y:-.16,z:uz*209,w:Math.abs(ux)>.5?106:251,h:.12,d:Math.abs(uz)>.5?106:251,col:new T.Color(0xaeafa0)});
  for(let row=0;row<2;row++)for(let i=0;i<23;i++){
   const lane=(i-11)*9.8+(r()-.5)*5,dist=190+row*27+r()*12,px=ux*dist+tx*lane,pz=uz*dist+tz*lane,h=5+r()*16+(i>8&&i<15?r()*15:0),w=5+r()*7,d=5+r()*8,col=new T.Color(row?0x899ca8:0x78909d).multiplyScalar(.91+r()*.15);
   add(px,pz,w,h,d,col);
   if(i%3===0){roofs.push({x:px,y:h-.15,z:pz,w:w*.65,h:1.7,d:d*.65,col:new T.Color(0x92a0aa)});if(i%6===0){roofs.push({x:px,y:h+1.4,z:pz,w:.34,h:2.1,d:.34,col:new T.Color(0x708898)});roofs.push({x:px+w*.22,y:h+.65,z:pz,w:1.4,h:1.3,d:1.4,col:new T.Color(0x9da8ae)});}}
  }
 }
 const temp=new T.Object3D();
 for(const [i,list] of [bodies,roofs].entries()){
  const mesh=new T.InstancedMesh(geos[i],mats[i],list.length);for(let j=0;j<list.length;j++){const k=list[j];temp.position.set(k.x,k.y,k.z);temp.scale.set(k.w,k.h,k.d);temp.updateMatrix();mesh.setMatrixAt(j,temp.matrix);mesh.setColorAt(j,k.col);}
  mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=false;root.add(mesh);
 }
 root.name='Atmospheric county city skyline';return root;
}
