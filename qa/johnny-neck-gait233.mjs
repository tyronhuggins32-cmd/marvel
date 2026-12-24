import assert from 'node:assert/strict';
import {JOHNNY_GAIT_SOURCE233 as source} from '../johnny-gait233-data.js';
import {createPerformance,stepPerformance,sampleFoot,solveLeg} from '../motion-quality.js';
import {createJohnnyGait233,applyJohnnyGait233,johnnyFoot233,johnnyBody233,johnnyRoot233} from '../johnny-gait233.js';
for(const clip of [source.walk,source.run]){
 assert.equal(clip.samples.length,2);
 for(const row of clip.samples){assert.equal(row.length,65);assert.deepEqual(row[0],row[64]);assert(row.flat().every(Number.isFinite));}
}
let s=createJohnnyGait233(),perf=createPerformance('Johnny'),previous=0;
for(let i=0;i<480;i++){const speed=i<50?0:i<140?2.75:i<360?8.2:0,dt=1/60,running=i>=140&&i<360;const raw=stepPerformance(perf,dt,speed,true,{running});const m=applyJohnnyGait233(s,raw,perf,dt,{enabled:true,grounded:true,distance:speed*dt,speed});
 assert(m.phase>=0&&m.phase<1&&m.g.stance>=.27&&m.g.stance<=.75);
 const feet=[0,1].map(j=>johnnyFoot233(sampleFoot(m.phase+j*.5,m.g,m.motion,j),m,j));
 const y=johnnyRoot233(m,feet,0);assert(Number.isFinite(y)&&y>=-.19&&y<=.048);
 for(const f of feet){assert([f.z,f.lift,f.roll,f.arm,f.elbow].every(Number.isFinite));const l=solveLeg(f.z,Math.max(.28,.803+y-f.lift),.44,.38);assert(Number.isFinite(l.knee)&&Number.isFinite(l.hip));}
 if(speed===0&&i>400)assert(Math.abs(m.phase-previous)<1e-9);
 previous=m.phase;
}
const raw=stepPerformance(perf,1/60,8,true);assert.equal(applyJohnnyGait233(s,raw,perf,1/60,{enabled:false,grounded:true,distance:.1,speed:8}),raw);
assert.equal(perf.maxReach,.34);assert.equal(perf.maxRunReach,.47);
console.log('PASS 2.33 source cycles, finite retarget, planted reach bounds, stationary phase, legacy release');
if(process.env.THREE_MODULE){
 const T=await import(process.env.THREE_MODULE),{JOHNNY_ANATOMY229:d}=await import('../johnny-anatomy229-data.js'),{fitJohnnyNeck231}=await import('../johnny-neck231.js'),{fitJohnnyNeck233,createJohnnyNeckFollow233}=await import('../johnny-neck233.js');
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));let p=new Int16Array(bytes(d.face.p).buffer),ix=new Uint16Array(bytes(d.face.i).buffer),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,x=>x/16000),3));g.setIndex(new T.BufferAttribute(ix,1));g.computeVertexNormals();
 const a=g.clone(),b=g.clone();fitJohnnyNeck231(T,a);const stats=fitJohnnyNeck233(T,b);
 let changed=0;for(let i=0;i<a.attributes.position.array.length;i+=3){let x=a.attributes.position.array,y=b.attributes.position.array;const q=Math.hypot(y[i]-x[i],y[i+1]-x[i+1],y[i+2]-x[i+2]);if(q>1e-7){changed++;assert(x[i+1]<-.055&&x[i+2]<.028&&Math.abs(x[i])<=.094);assert(q<.016);}}
 assert(changed>500);console.log('PASS posterior-only fit, face and frontal neckline retained',stats);
 const base=new T.Bone(),top=new T.Bone(),head=new T.Bone();base.add(top);top.add(head);top.position.y=.105;head.position.set(0,.077,.004);base.updateMatrixWorld(true);
 const f=createJohnnyNeckFollow233(T,b,head,top,base),bind=b.attributes.position.array.slice(),v=new T.Vector3(),anchor=new T.Vector3();let peak=0;
 for(const pitch of [-.28,-.14,0,.14,.28]){head.rotation.x=pitch;head.rotation.y=pitch*.7;top.rotation.x=-pitch*.12;base.updateMatrixWorld(true);f.sync();head.updateMatrixWorld(true);
  const p=b.attributes.position;for(let i=0;i<p.count;i++){assert(Number.isFinite(p.getX(i))&&Number.isFinite(p.getY(i))&&Number.isFinite(p.getZ(i)));if(bind[i*3+1]<-.198){v.fromBufferAttribute(p,i).applyMatrix4(head.matrixWorld);anchor.set(bind[i*3],bind[i*3+1]+.182,bind[i*3+2]+.004).applyMatrix4(base.matrixWorld);peak=Math.max(peak,v.distanceTo(anchor));}}
 }
 assert(peak<1e-5);console.log('PASS lower neck stays attached to neckBase through run/turn head pitch; finite deformations',peak);
}
