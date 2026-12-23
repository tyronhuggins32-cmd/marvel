// Johnny Storm facial proportion pass, based on Annual 17 pp. 21, 22 and 27.
// Geometry-only correction of the existing contiguous anatomical sculpt.
// Does not create floating facial objects or alter the character skeleton.
const bell=(v,m,w)=>Math.exp(-(((v-m)/w)**2));
const smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};

function facialOffset(x,y,z){
 const ax=Math.abs(x),side=Math.sign(x),front=smooth(.008,.088,z);
 // Sharper wedge from cheekbone to mandibular angle; broad, slightly
 // squared chin rather than the earlier round lower-head silhouette.
 const jaw=bell(y,-.096,.042)*smooth(.020,.078,ax);
 const dx=x*(-.092*jaw-.024*bell(y,.113,.040))
   +side*.0018*bell(ax,.066,.021)*bell(y,-.028,.029);
 const dy=.0014*bell(ax,.058,.023)*bell(y,-.018,.032)
   -.0015*bell(ax,.083,.021)*bell(y,-.090,.027);
 const cheek=.0060*bell(ax,.063,.018)*bell(y,-.026,.028);
 const hollow=-.0044*bell(ax,.060,.020)*bell(y,-.063,.026);
 const temple=-.0032*bell(ax,.084,.022)*bell(y,.073,.035);
 const brow=.0036*bell(ax,.044,.027)*bell(y,.048,.013);
 const socket=-.0038*bell(ax,.043,.022)*bell(y,.020,.014);
 const forehead=-.0030*bell(ax,.014,.050)*bell(y,.111,.033);
 const bridge=.0035*bell(x,0,.011)*bell(y,-.009,.038);
 const tip=.0064*bell(x,0,.0125)*bell(y,-.029,.013);
 const ala=-.0036*bell(ax,.015,.006)*bell(y,-.043,.007);
 const lip=-.0028*bell(x,0,.036)*(bell(y,-.070,.006)+.70*bell(y,-.085,.006));
 const philtrum=-.0021*bell(x,0,.007)*bell(y,-.058,.009);
 const chin=.0058*bell(x,0,.041)*bell(y,-.121,.021);
 const dz=front*(cheek+hollow+temple+brow+socket+forehead+bridge+tip+ala+lip+philtrum+chin);
 return [dx,dy,dz];
}
function groomOffset(x,y,z){
 const ax=Math.abs(x),front=smooth(.020,.105,z);
 // Annual 17: a compact, asymmetric side-part and swept forelock, with
 // close-fitting temples and a tapered nape rather than a round helmet.
 const wave=front*bell(y,.124,.049)*bell(x,-.039,.081);
 const fringe=front*bell(y,.080,.041)*bell(x,-.030,.079);
 const temple=bell(ax,.095,.020)*bell(y,.004,.052);
 const nape=(1-smooth(-.055,.027,y))*bell(ax,.065,.055);
 return [-.0026*wave-Math.sign(x)*.0030*temple,
         .0040*wave-.0017*nape,
         .0055*wave+.0031*fringe-.0025*temple];
}
function apply(geo,field){
 const p=geo.attributes.position;
 if(!p)throw new Error('Johnny portrait requires a position attribute');
 let moved=0,max=0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),[dx,dy,dz]=field(x,y,z);
  const d=Math.hypot(dx,dy,dz);
  if(!Number.isFinite(d)||d>.03)throw new Error('Johnny portrait displacement outside safe range');
  if(d>1e-6)moved++;
  max=Math.max(max,d);p.setXYZ(i,x+dx,y+dy,z+dz);
 }
 p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 return {vertices:p.count,moved,maxDisplacement:max};
}
export function refineJohnnyHead206(T,faceGeo,eyesGeo,hairGeo){
 if(!T||!faceGeo||!eyesGeo||!hairGeo)throw new TypeError('Three and Johnny sculpt geometries are required');
 if(faceGeo.userData.johnnyPortrait206)throw new Error('Johnny portrait correction already applied');
 // Both fitted eye patches and the surface beneath them use precisely
 // the same displacement field. Their millimeter clearance is retained.
 const face=apply(faceGeo,facialOffset);
 const eyes=apply(eyesGeo,facialOffset);
 const hair=apply(hairGeo,groomOffset);
 faceGeo.userData.johnnyPortrait206=true;
 return {face,eyes,hair,reference:'Annual 17 pp. 21, 22, 27'};
}
