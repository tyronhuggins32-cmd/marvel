import assert from 'node:assert/strict';
import {createSkyStudio240,stepSkyStudio240,skyStudioView240,skyPhotoTarget240,photoQuality240,lanternReceiver240,cloudPoint240,setSkyGuide240,guidePoints240,applySkyStudioPose240} from '../sky-studio240.js';
const dt=.05,opts={flying:true,selected:true,flame:true},state=createSkyStudio240(),frame=(p,o={})=>stepSkyStudio240(state,p,dt,{...opts,...o});
const node=id=>state.nodes.find(n=>n.id===id);
const reset=p=>{frame(p,{selected:false});frame(p)};
const good={visible:true,x:0,y:.08,size:.26},bad={visible:true,x:.95,y:.8,size:.04};
assert(photoQuality240(good,4).ok);assert(!photoQuality240(bad,4).ok);assert(!photoQuality240(null,0).ok);
let n=node('portrait'),p={x:n.x,y:n.y,z:n.z};
reset(p);for(let i=0;i<64;i++)frame(p,{projection:good});
assert(!n.done&&n.shots.length===0,'steady hover must not auto-shutter');
frame(p,{action:true,projection:bad});assert.equal(n.shots.length,0);
const first=skyPhotoTarget240(state,n);for(let i=0;i<3;i++){frame(p,{action:true,projection:good,velocity:{x:4,y:0,z:0}});frame(p,{projection:good});}
assert(n.done);assert.equal(n.shots.length,3);assert.equal(state.photoSerial,3);assert.equal(state.photoCapture.target.name,n.shots[2].name);assert.notEqual(first.name,n.shots[2].name);assert(new Set(n.shots.map(q=>q.name)).size===3);
n=node('lantern');p={x:n.x+8,y:n.y-5,z:n.z};reset(p);frame(p);assert(!n.carrying);
for(let delivery=0;delivery<2;delivery++){
 // Visit actual drifting position, then catch with explicit input.
 const start=n.lantern||{x:n.x+8*Math.cos(delivery*2.4),y:n.y-5+delivery*2,z:n.z+7*Math.sin(delivery*2.4)};
 reset(start);frame(start);const catchP={...n.lantern};frame(catchP,{action:true});assert(n.carrying);
 for(let i=1;i<=80;i++){const r=lanternReceiver240(state,n),t=i/80;frame({x:catchP.x+(r.x-catchP.x)*t,y:catchP.y+(r.y-catchP.y)*t,z:catchP.z+(r.z-catchP.z)*t},{velocity:{x:2,y:1,z:2}});}
 for(let i=0;i<12;i++)frame(lanternReceiver240(state,n));
 assert(n.carrying);frame(lanternReceiver240(state,n),{action:true,velocity:{x:0,y:0,z:0}});assert.equal(n.deliveries,delivery+1);
}
assert(n.done);
n=node('cloud');p=cloudPoint240(state,0,n);reset(p);for(let i=0;i<35;i++)frame(p);assert.equal(n.progress,0,'no passive cloud surf');
p=cloudPoint240(state,0,n);reset(p);frame(p,{action:true});assert(n.surfing);
let hit=0;
for(let i=1;i<=115&&!n.done;i++){let t=i/115;const next=cloudPoint240(state,t,n);const crest=[.25,.53,.8].some(c=>Math.abs(t-c)<.012);if(crest)hit++;frame(next,{action:crest,velocity:{x:8,y:0,z:0}});}
assert(n.done,'continuous bankable cloud wave, with crest action, completes');assert(n.crestHits.length>0);assert(n.travel>32);
n=node('ribbon');setSkyGuide240(state,'free');p={x:n.x+10,y:n.y,z:n.z};reset(p);
for(let i=0;i<90;i++){let a=i*.07;frame({x:n.x+10*Math.cos(a),y:n.y,z:n.z+10*Math.sin(a)});}
assert(!n.done&&state.trail.length===0,'no automatic drawing by flying circles');
reset(p);frame(p,{action:true});assert(n.drawing);
for(let i=1;i<=125;i++){let a=i/125*Math.PI*2;frame({x:n.x+10*Math.cos(a),y:n.y,z:n.z+10*Math.sin(a)});}
assert(!n.done&&n.length>40&&state.trail.length>40,'ink from actual flight, pending manual submit');
frame(p,{action:true});assert(n.done);assert(state.artSaved.length>40);assert(state.complete&&state.index===4);
assert.match(skyStudioView240(state,p).title,/SKY ALBUM/);
const square=createSkyStudio240(),sq=square.nodes[3],sqTick=(p,o={})=>stepSkyStudio240(square,p,dt,{...opts,...o});
let q={x:sq.x-12,y:sq.y,z:sq.z-12};sqTick(q);sqTick(q,{action:true});
for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){for(let i=0;i<24;i++){q={x:q.x+dx,y:q.y,z:q.z+dz};sqTick(q);}for(let i=0;i<8;i++)sqTick(q);}
assert(sq.turn>4);sqTick(q,{action:true});assert(sq.done,'actual deliberate right-angle ink corners accepted');
const draw=createSkyStudio240(),d=draw.nodes[3],tick=(p,o={})=>stepSkyStudio240(draw,p,dt,{...opts,...o});setSkyGuide240(draw,'heart');const gp=guidePoints240(d,'heart');tick(gp[0]);tick(gp[0],{action:true});tick(gp[0],{action:true});assert(!d.done&&d.drawing,'empty ink cannot win');
for(const q of gp.slice(1))tick(q);tick(gp.at(-1),{action:true});assert(d.done,'actual template traced and submitted');
const fail=createSkyStudio240(),f=fail.nodes[3];stepSkyStudio240(fail,f,dt,opts);stepSkyStudio240(fail,f,dt,{...opts,action:true});stepSkyStudio240(fail,{x:f.x+200,y:f.y,z:f.z},dt,opts);assert(!f.drawing&&!f.done,'teleport cannot score');
const base={hip:[0,0],knee:[0,0],shoulder:[0,0],elbow:[0,0],spread:[0,0],ankle:[0,0],bodyPitch:1.1,bodyRoll:0,headPitch:0};
const s=createSkyStudio240();assert.equal(applySkyStudioPose240(base,s),base);s.surfPose=1;s.nodes[2].surfing=true;s.nodes[2].flow=.8;
const a=applySkyStudioPose240(base,s,{time:.1,bank:.5,vertical:2}),b=applySkyStudioPose240(base,s,{time:.9,bank:-.5,vertical:-2});assert.notDeepEqual(a,b);assert(base.knee[0]===0);assert(a.knee[1]>.5);assert(a.bodyRoll*b.bodyRoll<0);s.nodes[2].trick=.6;assert.match(applySkyStudioPose240(base,s,{time:1}).label,/CARVE/);
console.log('PASS manual photo aim/shutter, moving lantern collect/release, continuous cloud wave and timed tricks, free/guide drawn ink, teleport guard and responsive visual surf pose',state.score);
