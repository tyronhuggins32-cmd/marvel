// Graphic presentation only. No attack events, input, damage, physics or timers.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const src=fs.readFileSync(path.join(__dirname,'../ben-clobber247.js'));const {CLOBBER_PANEL_NAMES,sampleClobberPanel247,createClobberPanel247}=await import('data:text/javascript;base64,'+src.toString('base64'));
assert.equal(new Set(CLOBBER_PANEL_NAMES).size,12);
const flat=q=>[q.lean,q.roll,q.head,q.drop,q.yaw,q.chest,q.wrist,...q.shoulders,...q.elbows,...q.spread],base=flat(sampleClobberPanel247(0,0)),poses=new Set();
for(let i=0;i<12;i++){
 assert.deepEqual(flat(sampleClobberPanel247(i,0)),base);
 assert.ok(flat(sampleClobberPanel247(i,1)).every((v,j)=>Math.abs(v-base[j])<1e-8));
 poses.add(flat(sampleClobberPanel247(i,.49)).map(x=>x.toFixed(3)).join(','));
 let last=base;
 for(let f=1;f<=240;f++){const q=sampleClobberPanel247(i,f/240),v=flat(q);assert.ok(v.every(Number.isFinite));assert.ok(v.every((x,j)=>Math.abs(x-last[j])<.10));assert.ok(q.spread.every(x=>x>=.18&&x<=.50));last=v;}
}
assert.equal(poses.size,12);
const director=createClobberPanel247();
for(let i=0;i<24;i++){const a=director.sample(i,true,.4);assert.equal(a.index,i%12);assert.equal(director.sample(i,true,.5).name,a.name);assert.equal(director.sample(i,false,0),null);}
console.log('PASS 12 unique comic panels, 2880 continuous finite samples, cyclic render-only selection and shared neutral endpoints');
})().catch(e=>{console.error(e);process.exitCode=1});
