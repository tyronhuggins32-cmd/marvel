// Ben Grimm's comic-accurate four-digit hands. Art-only articulated stone
// volumes; the existing elbow transforms and prop anchors are untouched.
export function createBenHand204(T,elbow,side,{stone,loft}){
 const material=stone.clone();
 material.name='Ben | broad inked stone plates';
 if(stone.map){
  const map=stone.map.clone();map.repeat.set(1,1);map.needsUpdate=true;material.map=map;material.bumpMap=null;
  // Local triplanar projection preserves broad, continuous stone slabs
  // around the knuckles and cap surfaces without pinched UV stripes.
  material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 benRockP; varying vec3 benRockN;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n benRockP=position; benRockN=normal;');
   shader.fragmentShader='varying vec3 benRockP; varying vec3 benRockN;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
    vec3 w=pow(abs(normalize(benRockN)),vec3(9.0)); w/=max(.00001,w.x+w.y+w.z);
    vec3 p=benRockP*1.75+vec3(.28,1.31,.57);
    vec4 rock=texture2D(map,p.zy)*w.x+texture2D(map,p.xz)*w.y+texture2D(map,p.xy)*w.z;
    diffuseColor*=rock;
    #endif`);
  };
  material.customProgramCacheKey=()=> 'ben-triplanar-stone204';
 }
 const root=new T.Group();root.name=(side<0?'Left':'Right')+' sculpted four-digit hand';elbow.add(root);
 const palm=loft(root,[[-.495,.140,.100,0,.006],[-.479,.175,.120,0,.003],[-.450,.191,.135,0,.002],[-.411,.182,.136,0,.002],[-.369,.168,.138],[-.330,.151,.141],[-.296,.149,.143]],material,40,(x,y,c)=>.008*Math.cos(x*15)*Math.sin((y+.5)*14)*c);
 palm.name='Broad palm and contoured wrist';
 const digits=[];
 // Dynamic ink must share the changing finger geometry rather than clone
 // its initial vertices. This avoids black ghost digits during movement.
 const ink=new T.MeshBasicMaterial({color:0x17121c,side:T.BackSide});
 ink.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed += normalize(normal) * 0.0035;');};
 ink.customProgramCacheKey=()=> 'ben-dynamic-digit-ink204';
 // Swept fingers, not spheres: each has a distinct knuckle, middle
 // section, taper and round tip. A rounded-square section reads as rock.
 const ringCount=13,radial=16;
 function digit(name,x,length,radius,thumb=false,spread=0){
  const pos=new Float32Array((ringCount*radial+2)*3),uv=new Float32Array((ringCount*radial+2)*2),idx=[];
  for(let j=0;j<ringCount;j++)for(let k=0;k<radial;k++){
   const a=j*radial+k,b=j*radial+(k+1)%radial;
   uv[a*2]=k/radial;uv[a*2+1]=j/(ringCount-1);
   if(j+1<ringCount)idx.push(a,b,a+radial,b,b+radial,a+radial);
   if(j===0)idx.push(ringCount*radial,b,a);
   if(j===ringCount-1)idx.push(ringCount*radial+1,a,b);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(idx);
  const mesh=new T.Mesh(geo,material);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;mesh.userData.sculptedSurface=true;root.add(mesh);
  const outline=new T.Mesh(geo,ink);outline.name='Live finger ink';outline.userData.sculptedSurface=true;mesh.add(outline);
  const d={mesh,pos,x,length,radius,thumb,spread};
  digits.push(d);return d;
 }
 digit('Outside stone finger',side*.124,.169,.060,false,side*.013);
 digit('Middle stone finger',0,.194,.064);
 digit('Inside stone finger',-side*.119,.178,.061,false,-side*.012);
 digit('Opposable stone thumb',-side*.139,.147,.065,true);
 let curl=.65,time=0,last=NaN;
 function center(d,t,c){
   if(d.thumb){return new T.Vector3(d.x-side*(.053*Math.sin(t*Math.PI*.86)) + side*.089*c*t*t,-.365-.128*t,.066+.091*Math.sin(t*Math.PI*.73)+.022*c*t);}
   const angle=(.60+1.72*c)*t;
   const arc=.60+1.72*c;
   return new T.Vector3(d.x+d.spread*t,-.441-d.length*Math.sin(angle)/arc,.126-d.length*(1-Math.cos(angle))/arc+.014*Math.sin(t*Math.PI));
 }
 function rebuild(d,c){
  const {mesh,pos,radius}=d;
  const start=center(d,0,c),end=center(d,1,c);
  for(let j=0;j<ringCount;j++){
   const t=j/(ringCount-1),p=center(d,t,c),axis=center(d,Math.min(1,t+.006),c).sub(center(d,Math.max(0,t-.006),c)).normalize();
   const u=new T.Vector3(1,0,0).addScaledVector(axis,-axis.x).normalize(),v=new T.Vector3().crossVectors(axis,u).normalize();
   const tip=Math.sqrt(Math.max(.004,1-Math.pow(Math.max(0,(t-.73)/.27),2)));
   const width=radius*(.88+.18*Math.exp(-((t-.22)**2)/.018)+.09*Math.exp(-((t-.61)**2)/.022)-.13*t)*tip;
   for(let k=0;k<radial;k++){
    const a=k*2*Math.PI/radial,ca=Math.cos(a),sa=Math.sin(a),i=(j*radial+k)*3;
    const w=width*Math.sign(ca)*Math.abs(ca)**.73,h=width*.94*Math.sign(sa)*Math.abs(sa)**.73;
    pos[i]=p.x+u.x*w+v.x*h;pos[i+1]=p.y+u.y*w+v.y*h;pos[i+2]=p.z+u.z*w+v.z*h;
   }
  }
  pos.set(start.toArray(),ringCount*radial*3);pos.set(end.toArray(),(ringCount*radial+1)*3);
  mesh.geometry.attributes.position.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();
 }
 function update(dt,{active=true,moving=0,holding=false}={}){
  dt=Math.min(.067,Math.max(0,Number.isFinite(dt)?dt:0));time+=dt;
  // A modest relaxed hand shape subtly changes with breathing, gait and
  // existing carried-prop presentation; this doesn't affect any hitbox.
  const target=holding?.90:.69+Math.sin(time*1.6+side*.7)*.07+.08*Math.max(0,Math.min(1,moving));
  curl=T.MathUtils.damp(curl,active?target:.69,8,dt);
  if(!Number.isFinite(last)||Math.abs(last-curl)>.008){for(const d of digits)rebuild(d,curl);last=curl;}
 }
 function metrics(){return {digitCount:digits.length,curl,vertices:digits.reduce((a,d)=>a+d.pos.length/3,0),finite:digits.every(d=>d.pos.every(Number.isFinite)),names:digits.map(d=>d.mesh.name)};}
 update(0);
 return {root,palm,digits,update,metrics};
}
