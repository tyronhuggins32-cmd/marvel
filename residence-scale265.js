// King County house dimensions are real world-space units shared by render,
// supports and ownership. The hero rigs and road atlas never change.
// Fit a target footprint to actual crossing roads with a safety setback.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function fitHouse265({x,z,width,depth,targetX,targetZ,roads=[],margin=.3,maxHalfZ=Infinity,maxHalfX=Infinity}){
 let sx=Math.min(targetX,maxHalfX/(width*.5)),sz=Math.min(targetZ,maxHalfZ/(depth*.5));
 // Re-evaluate each axis until both expanded rectangles fit. Existing
 // aligned residences keep their authored center; we never move streets.
 for(let n=0;n<4;n++)for(const r of roads){
  const cx=Math.abs(x-r.x)-r.w*.5,cz=Math.abs(z-r.z)-r.d*.5;
  if(cx>0&&cz<depth*.5*sz+margin&&cx<width*.5*sx+margin)sx=Math.min(sx,(cx-margin)/(width*.5));
  if(cz>0&&cx<width*.5*sx+margin&&cz<depth*.5*sz+margin)sz=Math.min(sz,(cz-margin)/(depth*.5));
 }
 return {sx:clamp(sx,.86,targetX),sz:clamp(sz,.86,targetZ)};
}
export function scaleRoof265(spec,x,z,sx,sz,sy=1){
 spec.x=x+(spec.x-x)*sx;spec.z=z+(spec.z-z)*sz;spec.w*=sx;spec.d*=sz;
 if(sy!==1){spec.base*=sy;spec.rise*=sy;spec.heights=spec.heights.map(y=>y*sy);if(Number.isFinite(spec.baseBottom))spec.baseBottom*=sy;}
 return spec;
}
// Broad ground-plan dimensions are deliberately independent of human
// height. Compact lot houses use tall rooms and deep real attic roofs.
export function coreHouseScale265(home,roads){
 const width=home.bounds.maxX-home.bounds.minX,depth=home.bounds.maxZ-home.bounds.minZ;
 // The six downtown lots sit between two existing avenues and cross streets.
 // Re-centre each building by less than 1.2m within its existing parcel,
 // fitting three 7.60m-deep homes with 1.5m side yards. A shallow entry stoop
 // replaces the over-deep old porch on this narrow frontage.
 if(Math.abs(home.x)===32){
  const finalZ=home.z===9?7.85:home.z===-11?-10.35:-1.25;
  return {sx:1.12,sz:7.60/depth,compact:true,dx:home.side*.45,dz:finalZ-home.z,porchCompress:.60};
 }

 const front=home.side,absX=Math.abs(home.x);
 // Side porches and garden paths also need room. Keep the rear envelope
 // at least 0.25m from road decks and avoid stretching into neighboring lots.
 const targetX=absX>54?1.35:absX>30?1.03:1.32;
 const maxHalfZ=absX>54?4.12:4.45;
 let {sx,sz}=fitHouse265({x:home.x,z:home.z,width,depth,targetX,targetZ:1.35,roads,margin:.20,maxHalfZ});
 // The full porch path reaches 6.1m in the entrance direction.
 for(const r of roads){if((r.x-home.x)*front>0&&Math.abs(home.z-r.z)<r.d*.5+depth*.5*sz+.25){const frontClear=Math.abs(r.x-home.x)-r.w*.5;if(frontClear>width*.5)sx=Math.min(sx,(frontClear-.10)/6.1);}}
 sx=clamp(sx,.93,targetX);
 return {sx,sz,compact:sx<1.12||width*sx*depth*sz<50,dx:0,dz:0,porchCompress:1};
}
export function outerHouseScale265(home,roads){
 const fit=fitHouse265({x:home.x,z:home.z,width:home.w,depth:home.d,targetX:[1.43,1.50,1.39,1.32][home.style],targetZ:[1.47,1.40,1.50,1.32][home.style],roads,margin:.60,maxHalfX:7.3,maxHalfZ:7.2});
 // Exterior porch extends toward +Z, keep remaining frontage clear.
 for(const r of roads)if(r.z>home.z&&Math.abs(home.x-r.x)<r.w*.5+home.w*.5*fit.sx+.4){const c=r.z-home.z-r.d*.5;if(c>home.d*.5)fit.sz=Math.min(fit.sz,(c-.24)/(home.d*.5+1.5));}
 return {...fit,sy:home.style===3?1.16:1.16};
}
export const residenceInside265=(h,x,z,margin=0)=>x>h.bounds.minX+margin&&x<h.bounds.maxX-margin&&z>h.bounds.minZ+margin&&z<h.bounds.maxZ-margin;

// Preserve the original 821 seeded tree assets and their chunk ownership.
// Re-seat a canopy only when a newly larger building would engulf it;
// corresponding trunk physics records follow the same exact coordinates.
export function relocateCountyTrees265(chunks,roads){
 const homes=chunks.flatMap(c=>c.homes),trees=chunks.flatMap(c=>c.objects.filter(o=>o.type.startsWith('tree')).map(t=>({t,c})));
 const inside=(x,z,r,m)=>Math.abs(x-r.x)<r.w*.5+m&&Math.abs(z-r.z)<r.d*.5+m;
 let moved=0;
 for(const item of trees){
  const {t,c}=item,expandedNear=homes.some(h=>inside(t.x,t.z,h,2.8));
  if(!expandedNear)continue;
  const leafMargin=.43*t.h+.18,trunkMargin=.12*t.h+.35;
  const houseClear=(x,z,m)=>!homes.some(h=>inside(x,z,h,m)||inside(x,z,h.roofSpec240,m*.65));
  if(houseClear(t.x,t.z,leafMargin))continue;
  const clear=(x,z,m)=>Math.abs(x-c.x)<21.5&&Math.abs(z-c.z)<21.5&&Math.abs(x)<149&&Math.abs(z)<149&&houseClear(x,z,m)&&!roads.some(r=>inside(x,z,r,trunkMargin))&&!trees.some(q=>q!==item&&Math.hypot(q.t.x-x,q.t.z-z)<1.0);
  let choice=null;
  // Search continuous planting space, excluding every road and residence.
  // Prefer the original same yard and full visual canopy clearance.
  for(const m of [leafMargin,Math.max(.8,trunkMargin)]){for(let radius=.45;!choice&&radius<=12.0;radius+=.45)for(let i=0;!choice&&i<32;i++){
   const a=i*Math.PI/16;const x=t.x+radius*Math.cos(a),z=t.z+radius*Math.sin(a);if(clear(x,z,m))choice={x,z};
  }if(choice)break;}
  if(!choice)continue;
  t.x=choice.x;t.z=choice.z;t.relocated265=true;moved++;
  const solid=c.solids.find(o=>o.treeKey265===t.treeKey265);if(solid){solid.x=t.x;solid.z=t.z;}
 }
 return moved;
}
