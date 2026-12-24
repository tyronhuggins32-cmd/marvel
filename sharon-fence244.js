// Authored cinematic presentation for the already-scripted Annual 17
// fence beat. These normalized character silhouettes do not govern the
// existing story path, eligibility, controller input or physical movement.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const lerp=(a,b,t)=>a+(b-a)*t;
const frames=[
 // time, visual body offset/angles, left/right arms, left/right legs,
 // head nod/look/roll, grip. Values are animation controls in rig space.
 [0,   [0,0,0,0],          [-.12,.24,.10,.018],[-.19,.30,.10,.018], [.055,0,.005,0],[.055,0,.005,0], [0,0,0],0],
 [.11, [-.115,-.18,-.07,.045],[-2.03,.40,.085,.016],[-1.62,.62,.105,.018],[.24,.15,.012,-.10],[.16,-.07,.025,-.18],[-.12,-.06,.04],.76],
 [.25, [-.27,-.22,.10,-.055],[-1.51,.53,.105,.022],[-1.85,.45,.078,.018],[.47,.24,.045,-.20],[.33,-.13,.006,-.10],[-.02,.06,-.04],.87],
 [.44, [-.48,-.25,.12,.055],[-.66,.70,.145,.030],[-1.02,.49,.092,.019],[.53,.29,.018,.01],[.62,-.135,.050,-.16],[.10,.11,.04],.52],
 [.60, [-.40,-.08,-.10,-.045],[-.48,.48,.17,.030],[-.84,.46,.15,.035],[.45,.23,.018,-.04],[.58,.14,.050,-.14],[.07,-.12,-.02],.27],
 [.78, [-.225,.075,.05,.025],[-.60,.38,.19,.035],[-.26,.57,.17,.026],[.27,.15,.008,-.17],[.42,-.10,.024,-.16],[-.05,.10,.03],.12],
 [.92, [-.075,-.10,0,-.01],[-.34,.54,.10,.025],[-.28,.4,.11,.024],[.10,.065,.005,-.04],[.145,-.06,.005,-.10],[-.04,0,.015],.08],
 [1,   [-.035,-.065,0,0], [-.18,.31,.10,.018],[-.18,.31,.10,.018],[.060,0,.005,0],[.060,0,.005,0],[0,0,0],0]
];
export const FENCE_DURATION244=1.65;
export function sampleFence244(progress){
 const u=clamp(Number.isFinite(progress)?progress:0),i=Math.min(frames.length-2,Math.max(0,frames.findIndex((f,n)=>n<frames.length-1&&u>=f[0]&&u<=frames[n+1][0])));
 const a=frames[i],b=frames[i+1],t=smooth((u-a[0])/(b[0]-a[0]));
 const vector=n=>a[n].map((v,j)=>lerp(v,b[n][j],t));
 return {
  progress:u,phase:u<.17?'anticipation':u<.40?'rise':u<.67?'silhouette':u<.92?'descent':'settle',
  body:vector(1),arms:[vector(2),vector(3)],legs:[vector(4),vector(5)],head:vector(6),
  grip:lerp(a[7],b[7],t),entry:smooth(u/.095),camera:smooth(u/.15)*(1-smooth((u-.76)/.24)),
 };
}
export function fenceAngle244(start,target,amount){return start+Math.atan2(Math.sin(target-start),Math.cos(target-start))*clamp(amount);}
export function fenceCamera244(progress,position,bodyOffset=0){
 const shot=sampleFence244(progress);
 return {weight:shot.camera,focus:[position[0],position[1]+1.12+bodyOffset*.84,position[2]],eye:[position[0]+2.12,position[1]+1.63+bodyOffset*.84,position[2]+2.55]};
}
// Render-only pose capture at the actual input frame. Interpolating from
// the current stance avoids an abrupt change when the player interacts.
export function captureFencePose244(T,arms,legs){
 const endpoint=o=>new T.Vector3(0,o.scale.y*.5,0).applyQuaternion(o.quaternion).add(o.position);
 return {arms:arms.map(a=>({elbow:endpoint(a.upper),wrist:endpoint(a.lower)})),legs:legs.map(l=>({knee:endpoint(l.thigh),ankle:l.foot.position.clone(),rotation:l.foot.rotation.x}))};
}
