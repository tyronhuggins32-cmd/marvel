// Rest-surface anatomical refinement of the existing connected Annual 17 sculpt.
// Bones and movement coordinates are unchanged. The deformation is continuous,
// preserves topology, and keeps the sole and wrist/ankle contact landmarks.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);};
const bell=(x,m,s)=>Math.exp(-(((x-m)/s)**2));
const mix=(a,b,t)=>a+(b-a)*t;

export function sharonBodyPoint227(x,y,z,armWeight=0,legWeight=0){
 const sign=x<0?-1:1,ax=Math.abs(x);
 // Soft midsection, natural waist, pelvis, rib cage and shoulder radius.
 const torsoX=1+.10*bell(y,1.04,.19)+.205*bell(y,1.285,.19)+.07*bell(y,1.62,.24);
 const torsoZ=1+.105*bell(y,1.04,.18)+.175*bell(y,1.29,.24)+.077*bell(y,1.65,.22);
 const torsoMask=smooth(.84,1.10,y)*(1-smooth(1.82,1.98,y));
 let tx=x*mix(1,torsoX,torsoMask),tz=z*mix(1,torsoZ,torsoMask);
 // Leg cross sections expand around their own axes; the feet and soles stay
 // completely untouched below the ankle. Medial thigh clearance is retained.
 const lc=sign*(.117+.011*smooth(1.015,.045,y));
 const legShape=.115*bell(y,.75,.23)+.135*bell(y,.34,.19)+.045*bell(y,.53,.10);
 const lowerMask=smooth(.10,.21,y)*(1-smooth(.89,1.10,y));
 const legX=lc+(x-lc)*(1+legShape*mix(.42,1,smooth(.008,.045,ax))*lowerMask);
 const legZ=z*(1+legShape*.90*lowerMask);
 const lw=smooth(.22,.78,legWeight)*(1-smooth(.92,1.08,y));
 tx=mix(tx,legX,lw);tz=mix(tz,legZ,lw);
 const armCenter=sign*(.206+.118*smooth(1.80,1.497,y)+.012*smooth(1.497,1.217,y));
 const armShape=.075*bell(y,1.65,.14)+.115*bell(y,1.37,.14)+.035*bell(y,1.15,.065);
 const aw=smooth(.25,.82,armWeight)*smooth(1.055,1.16,y)*(1-smooth(1.78,1.89,y));
 const armX=armCenter+(x-armCenter)*(1+armShape)+sign*.006*bell(y,1.62,.15);
 tx=mix(tx,armX,aw);tz=mix(tz,z*(1+armShape*.95),aw);
 return [tx,y,tz];
}
export function sharonFacePoint227(x,y,z){
 const ax=Math.abs(x),front=smooth(.012,.092,z);
 // A less pinched chin and fuller midface, with softened lower jaw,
 // subtly more open eyes and the comic's familiar small nose.
 let nx=x*(1+.132*bell(y,-.082,.052)+.071*bell(y,-.014,.061)+.026*bell(y,.060,.08));
 nx*=1+.06*bell(y,-.032,.025)*bell(x,0,.025)*front;
 const eye=bell(ax,.046,.034)*bell(y,.019,.034)*front;
 let ny=y+.012*bell(y,-.145,.035)+.003*bell(y,-.111,.025)+(y-.019)*eye*.22;
 ny+=.0018*bell(ax,.025,.015)*bell(y,-.082,.013)*front;
 const nz=z+front*(.0085*bell(ax,.061,.042)*bell(y,-.040,.052)-.0055*bell(x,0,.014)*bell(y,-.025,.024)+.003*bell(ax,.075,.037)*bell(y,-.080,.038));
 return [nx,ny,nz];
}
export function sharonHairPoint227(x,y,z){
 // Feathered crown and side volume, shorter softened tips. Keep the front
 // eye-clear fringe and glasses region free from inward motion.
 const crown=smooth(.065,.20,y),side=smooth(.075,.13,Math.abs(x)),nape=(1-smooth(-.22,-.03,y));
 const front=smooth(.020,.105,z),fringe=front*smooth(.035,.095,y)*(1-smooth(.15,.20,y));
 const sweep=fringe*(.028+.006*Math.sin(x*30));
 const feather=nape*(.009+.013*Math.cos(x*45+z*30));
 return [x*(1+.075*crown+.045*side*(1-nape*.5))-sweep,
  y+.014*crown+.013*crown*Math.cos(x*21+z*18)+feather+.014*fringe*Math.sin(x*27),
  z+(.005*crown*Math.sign(z))+.004*fringe*Math.cos(x*31)];
}
