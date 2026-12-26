// Remaining Annual 17 encounter models: replace the old isolated primitive
// bodies with the shared licensed, connected anatomical rig. Both remain
// fully clothed and preserve original story dimensions and interaction roles.
import {createCivilian249} from './civilian-cast249.js?v=267';
import {applyNpcMaterial267} from './npc-fidelity267.js?v=267';
export function createStoryNpc267(T,parent,kind){
 const cook=kind==='cook',d=cook?
 {style:12,label:'Café cook',base:0,shirt:0xe2ded3,pants:0x53514d,skin:0xd5a18b,hair:0x4c4037,w:1.04,h:1.01,wardrobe:'apron',accent:0xe7e2d8,hairMode:3,iris:0x71624e}:
 {style:8,label:'Watching child',base:4,shirt:0xd8bf62,pants:0x647487,skin:0xdbad91,hair:0x6c5036,w:.81,h:.98,wardrobe:'striped',accent:0xc9a84e,hairMode:5,iris:0x647c7a};
 const rig=createCivilian249(T,parent,d,false);
 if(cook){
  // The earlier apron overlay clipped along the weighted waist in a front
  // close-up. Fit the bib directly onto the existing separate cloth shell,
  // preserving its actual thickness and skinning without intersecting patches.
  rig.wardrobe.visible=false;rig.wardrobe.castShadow=false;
  const shirt=rig.garments.find(m=>/shirt/i.test(m.name));
  if(shirt){const old=shirt.material,cloth=old.clone();cloth.onBeforeCompile=function(shader,r){old.onBeforeCompile.call(old,shader,r);shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>',`float apX267=abs(ffRest267.x),apY267=ffRest267.y,apZ267=ffRest267.z;float bibWidth267=mix(.185,.080,smoothstep(1.01,1.33,apY267));float bib267=(1.-smoothstep(bibWidth267-.004,bibWidth267+.004,apX267))*smoothstep(.965,.980,apY267)*(1.-smoothstep(1.332,1.345,apY267))*smoothstep(.02,.075,apZ267);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.83,bib267*.58);
#include <alphamap_fragment>`);};cloth.customProgramCacheKey=()=>old.customProgramCacheKey()+':cook-apron267';shirt.material=cloth;}
  // Pleated white toque fitted over the existing scalp. No material or
  // geometry of the face is hidden or replaced by the accessory.
  const p=[],ix=[],N=48,rows=[[.112,.116,.110],[.145,.127,.116],[.171,.119,.119],[.215,.137,.132],[.245,.128,.125],[.255,.044,.046],[.258,.001,.001]];
  for(let j=0;j<rows.length;j++)for(let i=0;i<N;i++){const [y,rx,rz]=rows[j],a=i/N*Math.PI*2,w=j>=3?.006*Math.sin(a*12):0;p.push(Math.sin(a)*(rx+w),y,Math.cos(a)*(rz+w)-.015);}
  for(let j=0;j<rows.length-1;j++)for(let k=0;k<N;k++){const a=j*N+k,b=j*N+(k+1)%N;ix.push(a,a+N,b,b,a+N,b+N);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=applyNpcMaterial267(new T.MeshStandardMaterial({color:0xeae5da,roughness:.90,side:T.DoubleSide}),'cloth');const hat=new T.Mesh(g,m);hat.name='Pleated period cook toque';hat.castShadow=true;hat.receiveShadow=true;hat.userData.sculptedSurface=true;rig.head.add(hat);
 }else{
  // Child-specific silhouette: smaller frame with proportionally larger
  // head, short neck and soft rounder facial outline. The existing outer
  // story scale remains authoritative.
  rig.head.scale.multiplyScalar(1.10);rig.head.position.y-=.014;
  // Shorter, rounder lower face instead of a uniformly scaled adult jaw.
  const geo=rig.face.geometry.clone(),pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);const cheek=Math.exp(-(((y+.035)/.043)**2))*Math.exp(-(((Math.abs(x)-.055)/.030)**2));x*=1+.075*cheek;const ageShape=y<-.022?y+Math.min(.014,(-y-.022)*.16):y;pos.setXYZ(i,x,ageShape,z);}
  pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();rig.face.geometry=geo;
  rig.root.scale.z*=.94;
 }
 rig.root.userData.storyNpc267=kind;
 return rig;
}
