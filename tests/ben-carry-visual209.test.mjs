import assert from 'node:assert/strict';
import {poseCarryVisual209} from '../ben-carry-visual209.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const body=new T.Group(),arms=[],elbows=[],wrists=[];
for(const s of [-1,1]){const a=new T.Bone(),e=new T.Bone(),w=new T.Bone();a.position.set(s*.49,1.56,0);e.position.set(s*.10,-.38,0);w.position.set(0,-.326,0);body.add(a);a.add(e);e.add(w);arms.push(a);elbows.push(e);wrists.push(w);}
const root=new T.Mesh(new T.BoxGeometry(.75,.75,.75));root.position.set(0,1.46,.53);
const before=root.position.toArray(),rot=root.quaternion.toArray();
const q=poseCarryVisual209(T,{body,arms,elbows,wrists,prop:{m:root},progress:1});
assert.equal(q.length,2);assert(q.every(x=>Number.isFinite(x.error)&&x.error<.04),JSON.stringify(q));
assert.deepEqual(root.position.toArray(),before);assert.deepEqual(root.quaternion.toArray(),rot);
assert.deepEqual(poseCarryVisual209(T,{body,arms,elbows,wrists,prop:{m:root,car:true}}),[]);
console.log('PASS cosmetic arm contact aligns to static existing prop surface without changing its transform');
