// Story-only keyed cinematic path and visual contact targets for the existing
// fictional fence beat. No new player traversal mechanic or controls.
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
export const GATE_DURATION262=3.8;
// Root x in fence-relative world coordinates, y; hold distinct contact poses.
const keys=[
 [0,1.3,0],[.16,.36,0],[.26,.29,.37],[.42,.29,1.05],
 [.54,.26,1.61],[.65,-.15,2.02],[.75,-.31,1.72],
 [.87,-.39,.65],[.96,-1.12,0],[1,-1.4,0]
];
export function gatePath262(u,startX){
 u=clamp(u);let i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;
 const [ta,xa,ya]=keys[i],[tb,xb,yb]=keys[i+1],s=smooth((u-ta)/(tb-ta));
 return {x:mix(i===0?startX+18:xa,xb,s)-18,y:mix(ya,yb,s)};
}
const track=(u,frames)=>{let i=0;while(i<frames.length-2&&u>frames[i+1][0])i++;
 const a=frames[i],b=frames[i+1],s=smooth((u-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],s));};
export function gateBody262(u){
 return track(clamp(u),[[0,0,0,0,0],[.16,-.12,-.14,.03,0],[.31,-.04,-.19,.06,.045],[.48,-.08,-.38,-.08,-.05],[.61,-.34,-.70,.20,.08],[.73,-.26,-.37,-.10,.06],[.85,-.10,.12,.03,-.07],[.95,-.20,-.28,0,.02],[1,0,0,0,0]]);
}
export function gateContact262(u,side,z,type){
 const l=side===-1;
 const timeline=type==='hand'?
 [[0,.12,1.48,0],[.12,.04,1.54,0],[.22,.045,1.65,1],[.34,.045,l?1.94:2.15,1],[.47,.045,2.35,1],[.55,.045,2.35,1],[.64,-.04,2.35,.15],[.73,-.045,2.35,.55],[.78,-.045,2.35,1],[.88,-.12,1.82,0],[1,-.16,1.45,0]]:
 [[0,.15,.08,0],[.14,.11,.08,0],[.26,.075,l?.62:.32,1],[.39,.075,l?1.03:.75,1],[.53,.075,l?1.48:1.28,1],[.64,l?-.10:.10,l?2.44:2.23,1],[.74,-.10,l?2.13:2.43,1],[.86,-.13,l?1.05:1.38,1],[.94,-.25,.14,0],[1,-.30,.08,0]];
 const [dx,y,w]=track(clamp(u),timeline);
 return {point:[-18+dx,y,z-side*(type==='hand'?.24:.13)],weight:w};
}
// Local authored pole controls the visual bend. Reach remains bounded and
// lengths stay constant, even when input positions are far from the gate.
export function solveContact262(T,origin,target,pole,lenA,lenB){
 const d=target.clone().sub(origin),r=d.length();if(r<1e-6)d.set(0,-1,0);else d.divideScalar(r);
 const reach=Math.max(Math.abs(lenA-lenB)+.001,Math.min(lenA+lenB-.001,r));
 const a=(lenA*lenA-lenB*lenB+reach*reach)/(2*reach),h=Math.sqrt(Math.max(0,lenA*lenA-a*a));
 const p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-6)p.set(1,0,0).addScaledVector(d,-d.x);p.normalize();
 return {joint:origin.clone().addScaledVector(d,a).addScaledVector(p,h),end:origin.clone().addScaledVector(d,reach)};
}
export function gateCamera262(u,p,z){
 const weight=smooth(u/.13)*(1-smooth((u-.90)/.10));
 return {weight,focus:[-18+(p[0]+18)*.48,Math.max(1.25,p[1]+.95),z],eye:[-15.9,Math.max(1.8,p[1]+1.42),z+2.15]};
}
