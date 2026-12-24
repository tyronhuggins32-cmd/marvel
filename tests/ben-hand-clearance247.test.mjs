import assert from 'node:assert/strict';
import {createBenSkeleton208} from '../ben-skeleton208.js';
import {createBenHand211} from '../ben-hands211.js';
import {createBenHandClearance247} from '../ben-hand-clearance247.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const body=new T.Group(),world=new T.Group();world.add(body);body.scale.setScalar(1.075);body.position.set(2,0,-3);
const stone=new T.MeshStandardMaterial({color:0xf79c37}),arms=[],elbows=[],feet=[],legs=[],hands=[];
function bone(p,x,y,z=0){const b=new T.Bone();b.position.set(x,y,z);p.add(b);return b}
const head=bone(body,0,1.817,.022);
for(const s of [-1,1]){const a=bone(body,s*.49,1.56),e=bone(a,s*.10,-.38);arms.push(a);elbows.push(e);hands.push(createBenHand211(T,e,s,{stone}));const leg=bone(body,s*.19,.85),knee=bone(leg,0,-.38),foot=bone(knee,0,-.36);legs.push({leg,knee});feet.push(foot)}
world.updateMatrixWorld(true);const rig=createBenSkeleton208(T,{body,arms,elbows,legs,feet,head,stone,hands}),layer=createBenHandClearance247(T,rig);assert(layer.samples.hands.every(n=>n>50));assert(layer.samples.torso.every(n=>n>50));
let comparisons=0,intersections=0,corrected=0,remaining=0,worstBefore=0,worstAfter=0,maxCorrection=0;
for(const run of [0,.35,1])for(let frame=0;frame<48;frame++){
 const phase=frame/48*2*Math.PI;body.rotation.set(.05*run,phase*.04,Math.sin(phase)*.025);rig.chest.rotation.y=.09*Math.sin(phase);
 for(let i=0;i<2;i++){const s=i?1:-1,p=phase+i*Math.PI;arms[i].rotation.set((.12+.65*run)*Math.sin(p),s*.03,s*(.045+.05*run-.19*Math.max(0,Math.cos(p))));elbows[i].rotation.set(-.30-.35*run*Math.max(0,Math.sin(p)),s*.04,0);rig.wrists[i].rotation.set(.03*Math.sin(p),-s*(1.2-.18*run)*.75,0);hands[i].update(.026,{active:true,moving:run,runningRest:run});legs[i].leg.rotation.x=.33*run*Math.sin(p);legs[i].knee.rotation.x=.17+.3*Math.max(0,Math.sin(p))*run;}
 world.updateMatrixWorld(true);const disabled=arms.map(a=>a.rotation.toArray());assert(!layer.solve({arms,enabled:false}).enabled);assert.deepEqual(arms.map(a=>a.rotation.toArray()),disabled);
 const out=layer.solve({arms,enabled:true});assert(out.enabled);for(const s of out.sides){comparisons+=s.comparisons;maxCorrection=Math.max(maxCorrection,s.correction);if(s.before!==null){worstBefore=Math.min(worstBefore,s.before);if(s.before<-.001)intersections++;}if(s.after!==null){worstAfter=Math.min(worstAfter,s.after);if(s.after<-.015)remaining++;}if(s.correction>0)corrected++;assert(s.correction<=.5);assert((s.after??0)>-.07,JSON.stringify(s));if(s.before!==null&&s.after!==null&&s.before<0)assert(s.after>=s.before-.002,JSON.stringify(s));}
 assert(arms.every(a=>a.rotation.toArray().slice(0,3).every(Number.isFinite)));
}
assert(comparisons>1000);assert(corrected>0);console.log('surface samples',layer.samples,'clearance samples',comparisons,'initial intersections',intersections,'corrections',corrected,'remaining margin misses',remaining,'worst pre/post',worstBefore,worstAfter,'max correction',maxCorrection);
assert(remaining<8,'clearance maintained across representative stride phases');console.log('PASS ordinary hand/torso clearance, bounded shoulder relief and untouched disabled layer');
