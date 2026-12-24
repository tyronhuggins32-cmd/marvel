// Render-only fantasy energy art. The engine supplies its already resolved
// display segment and contact flag. This module neither casts rays nor reads
// actors/colliders, and never changes gameplay positions or consequences.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export function createComicBeam(T,scene){
 const root=new T.Group();root.name='Torch illustrated golden ink ribbon';scene.add(root);root.visible=false;
 // Three nested continuous volumes, not free-floating spray particles.
 const rings=24,sides=18;
 const makeShell=(layer)=>{
  const vertices=new Float32Array((rings+1)*sides*3),uv=new Float32Array((rings+1)*sides*2),idx=[];
  for(let j=0;j<=rings;j++)for(let k=0;k<sides;k++){
   const n=j*sides+k,a=k/sides*Math.PI*2;vertices.set([Math.cos(a),Math.sin(a),j/rings],n*3);uv.set([k/sides,j/rings],n*2);
   if(j<rings){const b=j*sides+(k+1)%sides;idx.push(n,b,n+sides,b,b+sides,n+sides);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(vertices,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(idx);
  const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:layer!==0,depthWrite:layer===0,uniforms:{clock:{value:0},layer:{value:layer},strength:{value:0}},
   vertexShader:`uniform float clock; uniform float layer; varying vec2 vUv;
    void main(){vUv=uv; vec3 p=position; float s=p.z;
     float flow=sin(s*23.-clock*6.)*.055+sin(s*36.-clock*9.+uv.x*12.56)*.035;
     float taper=(.68+.32*s)*smoothstep(-.10,.06,s);
     float fold=sin(s*45.-clock*9.+uv.x*18.8496)*.5+.5;
     float paperEdge=pow(fold,3.)*(.5+.5*sin(s*17.-clock*4.));
     float silhouette=layer==0.?1.:layer==1.?(.82+.50*paperEdge):(.68+1.15*paperEdge);
     p.xy*=taper*(1.+flow)*(layer==0.?1.:layer==1.?1.67:2.20)*silhouette;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`uniform float clock;uniform float layer;uniform float strength;varying vec2 vUv;
    void main(){float t=vUv.y;
     // Graphic ink folds and elongated gold accents: deliberately comic art.
     float phase=6.283185*vUv.x;
     float brush=sin(t*43.-clock*10.+sin(phase*3.)*1.7)*.5+.5;
     float ribbon=sin(phase*3.+t*17.-clock*5.+sin(t*28.-clock*4.))*.5+.5;
     float line=smoothstep(.15,.84,brush*ribbon+.24*brush);
     float edge=smoothstep(.28,.67,ribbon);
     vec3 paper=vec3(1.,.98,.80),gold=vec3(1.,.68,.09),scarlet=vec3(.88,.12,.065),amber=vec3(1.,.38,.045);
     vec3 c=layer==0.?mix(gold,paper,smoothstep(.10,.57,line)):layer==1.?mix(scarlet,gold,smoothstep(.35,.66,line)):mix(amber,scarlet,edge);
     float alpha=layer==0.?1.:layer==1.?mix(.20,.90,edge):smoothstep(.45,.84,ribbon)*mix(.08,.46,line);
     gl_FragColor=vec4(c,alpha*strength);
    }`
  });const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=layer;root.add(mesh);return mesh;
 };
 const shells=[0,1,2].map(makeShell);
 const contact=new T.Group();contact.name='Illustrated beam endpoint';scene.add(contact);contact.visible=false;
 // A flat starburst at the already resolved endpoint, no new world interaction.
 const star=new T.Shape();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?.38:1;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?star.lineTo(x,y):star.moveTo(x,y);}star.closePath();
 const flare=new T.Mesh(new T.ShapeGeometry(star),new T.MeshBasicMaterial({color:0xff9c22,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:.94,toneMapped:false}));contact.add(flare);
 const center=new T.Mesh(new T.CircleGeometry(.27,24),new T.MeshBasicMaterial({color:0xfff3af,depthWrite:false,side:T.DoubleSide,toneMapped:false}));center.position.z=.015;contact.add(center);
 const rim=new T.Mesh(new T.RingGeometry(.64,.72,32),new T.MeshBasicMaterial({color:0xffe072,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:.7,toneMapped:false}));contact.add(rim);
 let clock=0,seen={visible:false,blocked:false,length:0,origin:[0,0,0],endpoint:[0,0,0],continuous:true};
 const axis=new T.Vector3(),z=new T.Vector3(0,0,1),p=new T.Vector3(),surface=new T.Vector3();
 function hide(){root.visible=contact.visible=false;seen={...seen,visible:false,blocked:false,length:0};}
 function update(dt,{origin,endpoint,blocked=false,strength=1,active=true,normal=null}={}){
  if(!active||!origin||!endpoint){hide();return;}
  axis.subVectors(endpoint,origin);const length=axis.length();
  if(!Number.isFinite(length)||length<.035){hide();return;}
  clock+=clamp(dt,0,.07);axis.normalize();strength=clamp(strength);
  root.visible=true;root.position.copy(origin);root.quaternion.setFromUnitVectors(z,axis);
  for(const shell of shells){shell.scale.set(.105*strength,.105*strength,length);shell.material.uniforms.clock.value=clock;shell.material.uniforms.strength.value=strength;}
  contact.visible=!!blocked;
  if(contact.visible){surface.copy(normal||axis);if(!normal)surface.negate();surface.normalize();p.copy(endpoint).addScaledVector(surface,.026);contact.position.copy(p);contact.quaternion.setFromUnitVectors(z,surface);flare.rotation.z=clock*.8;rim.rotation.z=-clock*.8;contact.scale.setScalar((.78+.075*Math.sin(clock*11))*strength);}
  seen={visible:true,blocked:contact.visible,length,origin:origin.toArray(),endpoint:endpoint.toArray(),continuous:true};
 }
 return {root,contact,update,hide,metrics:()=>({...seen,shells:shells.length})};
}
