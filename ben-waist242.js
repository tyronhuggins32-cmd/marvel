// Visual-only anatomical tailoring beneath Ben's separate clothing.
// The existing connected sculpt, skeleton, joint locations, collisions and
// animation inputs remain authoritative. Recontour the pelvis and upper thigh
// smoothly, preserving the chest, exposed lower legs and hands exactly.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export function refitBenWaist242(g){
 const p=g.attributes.position,ids=g.attributes.skinIndex,w=g.attributes.skinWeight;
 let changed=0,peak=0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x);
  if(y<.53||y>1.14||ax>.53)continue;
  const bones=[ids.getX(i),ids.getY(i),ids.getZ(i),ids.getW(i)],weights=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)];
  const hip=weights.reduce((sum,v,j)=>sum+([0,6,7,9,10,12].includes(bones[j])?v:0),0);
  const volume=smooth(.53,.74,y)*(1-smooth(.90,1.14,y))*smooth(.55,.95,hip);
  const outer=smooth(.13,.35,ax);
  // Remove the abrupt lateral hip shelf, not the underlying legs. The
  // stronger chest taper and stone abdominal silhouette stay recognizable.
  const waistBand=smooth(.90,.985,y)*(1-smooth(1.055,1.14,y))*smooth(.55,.95,hip);
  const nx=x*(1-volume*(.046+.085*outer)+.055*waistBand);
  const mid=.023,depth0=(z-mid)*(1-volume*(.045+.027*outer))+mid;
  // Flatten the front's old raised angular shelf beneath the fabric.
  // A broad, uninterrupted waistband joins the abdomen and seat.
  const frontPanel=smooth(.765,.81,y)*(1-smooth(.91,.97,y))*(1-smooth(.095,.245,ax))*smooth(.10,.20,z);
  const depth=depth0-Math.max(0,depth0-.224)*frontPanel*.92;
  const ny=y;
  const d=Math.hypot(nx-x,depth-z);
  if(d>1e-8){p.setXYZ(i,nx,ny,depth);changed++;peak=Math.max(peak,d);}
 }
 p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 g.userData.waist242={changed,peak};return g.userData.waist242;
}
