// Read-only skeletal presentation for Ben's existing fictional action reels.
// No input processing, hit tests, damage, target selection, relaunching,
// collision, or timeline events. The existing game is the sole authority.
// Base pose is restored before the next simulation frame, so display
// crossfades never feed back into the movement or interaction controllers.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,Number.isFinite(x)?x:0));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export function sampleVisualCurve212(keys,time){
 const x=clamp(time,keys[0][0],keys.at(-1)[0]);if(x===keys[0][0])return [...keys[0][1]];if(x===keys.at(-1)[0])return [...keys.at(-1)[1]];
 let i=1;while(i<keys.length-1&&x>keys[i][0])i++;
 const [t0,a]=keys[i-1],[t1,b]=keys[i],h=t1-t0,u=clamp((x-t0)/h),u2=u*u,u3=u2*u;
 // Monotone cubic interpolation between the authored artist panels. In
 // contrast with easing every key to zero speed, continuous same-direction
 // curves retain a tangent; reversals remain inside the author's bounds.
 const tangent=(k,j)=>{
  if(k<=0||k>=keys.length-1)return 0;
  const left=(keys[k][1][j]-keys[k-1][1][j])/(keys[k][0]-keys[k-1][0]),right=(keys[k+1][1][j]-keys[k][1][j])/(keys[k+1][0]-keys[k][0]);
  if(left*right<=0)return 0;
  return 2*left*right/(left+right);
 };
 return a.map((v,j)=>clamp((2*u3-3*u2+1)*v+(u3-2*u2+u)*h*tangent(i-1,j)+(-2*u3+3*u2)*b[j]+(u3-u2)*h*tangent(i,j),Math.min(v,b[j]),Math.max(v,b[j])));
}
// Artistic, deliberately nonphysical comic poses: the rocky chest and
// shoulder stones flex as a separate display layer instead of following
// the original rigid torso. Existing authored limb paths remain untouched.
export function sampleStoneAccents212({reel=0,phase=0,weight=0}={}){
 const t=clamp(phase),f=clamp(weight)*Math.sin(Math.PI*t),w=Math.sin(t*Math.PI*2),r=((reel%5)+5)%5,styles=[
  [.09,-.065,.07],[.075,.07,-.06],[.12,-.025,.09],[.10,.045,.10],[.085,-.04,-.10]
 ],[pitch,yaw,roll]=styles[r];
 return {abdomen:[f*pitch*.36,f*yaw*.38,f*roll*.28],chest:[f*pitch*.64,f*yaw*.62,f*roll*.72],head:[-f*pitch*.30,-f*yaw*.32,-f*roll*.35],clavicles:[[f*.035*w,0,-f*.05],[f*-.035*w,0,f*.05]],wrists:[[f*.035,0,f*.025*w],[f*.035,0,-f*.025*w]]};
}
export function createBenPresentation212(T,{rig,arms,elbows,head}){
 const nodes=[rig.abdomen,rig.chest,head,...rig.clavicles,...arms,...elbows,...rig.wrists].filter(Boolean);
 const base=nodes.map(n=>n.quaternion.clone()),last=base.map(q=>q.clone()),from=base.map(q=>q.clone()),target=base.map(q=>q.clone());
 let armed=false,ready=false,key='',age=0,duration=.12,blend=1,previousPhase=0,state='locomotion',serial=0,maxJump=0;
 const qTemp=new T.Quaternion(),eTemp=new T.Euler(),offset=(node,angles)=>{let i=nodes.indexOf(node);if(i<0)return;eTemp.set(...angles);qTemp.setFromEuler(eTemp);target[i].multiply(qTemp).normalize()};
 function begin(){if(armed){nodes.forEach((n,i)=>n.quaternion.copy(base[i]));armed=false;}}
 function render(dt,{enabled=true,mode='locomotion',progress=1,reel=0,weight=0,reduced=false}={}){
  dt=clamp(dt,0,.067);
  nodes.forEach((n,i)=>{base[i].copy(n.quaternion);target[i].copy(n.quaternion)});
  const isAction=mode.startsWith('panel:'),phase=clamp(progress),restart=isAction&&phase+.25<previousPhase;
  if(!enabled){ready=false;key='';blend=1;state='unlayered';maxJump=0;nodes.forEach((n,i)=>last[i].copy(n.quaternion));return metrics()}
  const accents=isAction?sampleStoneAccents212({reel,phase,weight}):null;
  if(accents){offset(rig.abdomen,accents.abdomen);offset(rig.chest,accents.chest);offset(head,accents.head);rig.clavicles.forEach((n,i)=>offset(n,accents.clavicles[i]));rig.wrists.forEach((n,i)=>offset(n,accents.wrists[i]));}
  if(!ready){ready=true;key=mode;age=duration;blend=1;last.forEach((q,i)=>q.copy(target[i]));}
  else if(key!==mode||restart){key=mode;serial++;age=0;duration=mode==='locomotion'?.19:isAction&&reel>=5?.055:.14;from.forEach((q,i)=>q.copy(last[i]));}
  age+=dt;blend=reduced?1:ease(age/duration);
  maxJump=0;let limited=false;
  const limitDisplay=isAction||mode==='brace'||blend<1||state==='settling';
  // Limit only isolated display discontinuities on coarse frame rates.
  // This does not alter the game's animation progress, physics or events.
  const maxStep=Math.max(.035,dt*(isAction&&reel>=5?27:11.5));
  nodes.forEach((n,i)=>{
   if(blend<1)n.quaternion.copy(from[i]).slerp(target[i],blend);else n.quaternion.copy(target[i]);
   n.quaternion.normalize();
   const step=last[i].angleTo(n.quaternion);
   if(limitDisplay&&!reduced&&step>maxStep){qTemp.copy(last[i]).slerp(n.quaternion,maxStep/step);n.quaternion.copy(qTemp);limited=true;}
   maxJump=Math.max(maxJump,last[i].angleTo(n.quaternion));last[i].copy(n.quaternion);
  });
  previousPhase=phase;state=mode==='locomotion'&&(blend<1||limited)?'settling':mode;
  armed=true;return metrics();
 }
 function metrics(){return {state,serial,blend,renderJoints:nodes.length,maxJump,finite:nodes.every(n=>n.quaternion.toArray().every(Number.isFinite))};}
 return {begin,render,metrics};
}
