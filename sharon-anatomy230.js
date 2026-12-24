// Sharon: adult anatomy mapped onto existing physical rig without changing
// movement, collision, controls, or the approved head geometry.
export const SHARON_OLD_REST230=Object.freeze([
 [0,0,0],[0,1.47,0],[-.206,1.80,0],[-.324,1.497,0],[-.336,1.217,0],
 [.206,1.80,0],[.324,1.497,0],[.336,1.217,0],
 [-.117,1.015,0],[-.124,.530,0],[-.128,.045,0],
 [.117,1.015,0],[.124,.530,0],[.128,.045,0]
]);
export const SHARON_ARM230=Object.freeze({upper:1.15,lower:1.16,shoulderY:.035,shoulderX:.006,handLength:1.15,handVolume:1.07});
export const SHARON_LEG230=Object.freeze({hipY:.075,kneeY:.035});
const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),norm=a=>Math.hypot(...a),unit=a=>mul(a,1/(norm(a)||1));
const newRest=SHARON_OLD_REST230.map(v=>v.slice());newRest[1][1]+=.02;
for(const [i,side] of [[2,-1],[5,1]]){newRest[i]=add(newRest[i],[side*SHARON_ARM230.shoulderX,SHARON_ARM230.shoulderY,0]);newRest[i+1]=add(newRest[i],mul(sub(SHARON_OLD_REST230[i+1],SHARON_OLD_REST230[i]),SHARON_ARM230.upper));newRest[i+2]=add(newRest[i+1],mul(sub(SHARON_OLD_REST230[i+2],SHARON_OLD_REST230[i+1]),SHARON_ARM230.lower));}
for(const i of [8,11]){newRest[i][1]+=SHARON_LEG230.hipY;newRest[i+1][1]+=SHARON_LEG230.kneeY;}
export const SHARON_REST230=Object.freeze(newRest.map(v=>Object.freeze(v)));
const bell=(x,m,w)=>Math.exp(-(((x-m)/w)**2));
function interp(x,knots){for(let i=1;i<knots.length;i++){if(x<=knots[i][0]){const a=knots[i-1],b=knots[i],before=knots[Math.max(0,i-2)],after=knots[Math.min(knots.length-1,i+1)],h=b[0]-a[0],t=(x-a[0])/h,ma=(b[1]-before[1])/(b[0]-before[0]),mb=(after[1]-a[1])/(after[0]-a[0]);return (2*t*t*t-3*t*t+1)*a[1]+(t*t*t-2*t*t+t)*ma*h+(-2*t*t*t+3*t*t)*b[1]+(t*t*t-t*t)*mb*h;}}const a=knots.at(-1);return x-a[0]+a[1];}
const ymap=[[0,0],[.045,.045],[.530,.565],[1.015,1.09],[1.185,1.25],[1.29,1.342],[1.47,1.49],[1.80,1.835],[2.004,2.004]];
function torso(p){let [x,y,z]=p;const waist=bell(y,1.29,.17),mid=bell(y,1.42,.19),hips=bell(y,1.055,.19),shoulders=bell(y,1.80,.105);
 return [x*(1+.115*waist+.035*mid+.027*hips+.028*shoulders),interp(y,ymap),z*(1+.073*waist+.050*mid+.020*hips)];}
function segment(p,i,j,radial=1,length=null){const old=SHARON_OLD_REST230[i],target=SHARON_REST230[i],d=sub(p,old),u=unit(sub(SHARON_OLD_REST230[j],old)),newD=sub(SHARON_REST230[j],target),newU=unit(newD),a=dot(d,u),r=sub(d,mul(u,a)),scale=length??norm(newD)/norm(sub(SHARON_OLD_REST230[j],old));
 // Body fit uses mirrored segment axes. For legs, the new axis changes only
 // by millimetres; rotate radial basis with a stable minimal rotation.
 const cross=[u[1]*newU[2]-u[2]*newU[1],u[2]*newU[0]-u[0]*newU[2],u[0]*newU[1]-u[1]*newU[0]],c=dot(u,newU);const vCross=[cross[1]*r[2]-cross[2]*r[1],cross[2]*r[0]-cross[0]*r[2],cross[0]*r[1]-cross[1]*r[0]];
 const rr=add(add(r,vCross),mul(cross,dot(cross,r)/(1+Math.max(-.999,c))));const corr=mul(r,(c-1));const rotated=add(rr,corr);
 return add(target,add(mul(newU,a*scale),mul(rotated,radial)));
}
function hand(p,i){const a=SHARON_OLD_REST230[i],b=SHARON_REST230[i],u=unit(sub(a,SHARON_OLD_REST230[i-1])),d=sub(p,a),t=dot(d,u);return add(b,add(mul(u,t*SHARON_ARM230.handLength),mul(sub(d,mul(u,t)),SHARON_ARM230.handVolume)));}
function pointByBone(p,i){if(i<2)return torso(p);if(i===2||i===5)return segment(p,i,i+1,1.11);if(i===3||i===6)return segment(p,i,i+1,1.085);if(i===4||i===7)return hand(p,i);if(i===8||i===11)return segment(p,i,i+1,1.035);if(i===9||i===12)return segment(p,i,i+1,.975);return p.slice();}
export function sharonBodyPoint230(x,y,z,indices,weights){const p=[x,y,z],out=[0,0,0];let total=0;for(let i=0;i<indices.length;i++){const w=weights[i];if(!(w>0))continue;const q=pointByBone(p,indices[i]);for(let k=0;k<3;k++)out[k]+=q[k]*w;total+=w;}return total?out.map(x=>x/total):p;}
