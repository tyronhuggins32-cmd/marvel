import assert from 'node:assert/strict';
import {gatePath262,gateBody262,gateContact262,gateCamera262,GATE_DURATION262} from '../sharon-gate262.js';
assert.equal(GATE_DURATION262,3.8);
assert.deepEqual(gatePath262(0,-16.7),{x:-16.7,y:0});
assert(Math.abs(gatePath262(1,-16.7).x+19.4)<1e-9);
let crossed=false;
for(let i=0;i<=1000;i++){
 const u=i/1000,p=gatePath262(u,-16.7),pose=gateBody262(u);
 assert(Object.values(p).every(Number.isFinite));assert(pose.every(Number.isFinite));
 if(p.x<-18&&!crossed){assert(p.y>1.85);crossed=true;}
 for(const side of [-1,1])for(const type of ['hand','foot']){
 const c=gateContact262(u,side,98,type);
 assert(c.point.every(Number.isFinite)&&c.weight>=0&&c.weight<=1);
 assert(Math.abs(c.point[0]+18)<.4);assert(Math.abs(c.point[2]-98)<.3);
 }
 const c=gateCamera262(u,[p.x,p.y,98],98);assert(c.eye.every(Number.isFinite)&&c.focus.every(Number.isFinite));
 assert(c.weight>=0&&c.weight<=1);
}
assert(crossed);
console.log('PASS scripted gate trajectory and bounded world-space cinematic contact targets');
