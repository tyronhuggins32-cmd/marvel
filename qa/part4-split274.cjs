const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(100000);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>localStorage.setItem('ff17.graphics.quality','balanced'));
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const boot=async(query)=>{await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1'+query,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__chapterOneQA?.zoneAudit);};
await boot('');
await p.locator('#menuChapters').click();
assert.equal(await p.getByRole('button',{name:/PART 4A: MANHATTAN/}).count(),1);
assert.equal(await p.getByRole('button',{name:/PART 4B: KING’S CROSSING/}).count(),1);
await p.getByRole('button',{name:/PART 4A: MANHATTAN/}).click();
await p.waitForFunction(()=>__chapterOneQA.zoneAudit().zone==='manhattan');
let q=await p.evaluate(()=>({audit:__chapterOneQA.zoneAudit(),save:JSON.parse(localStorage.getItem('ff.legacy.connected.v1')),city:__chapterOneQA.manhattanState()}));
assert.equal(q.audit.townRootsAttached,0);assert.equal(q.save.checkpoint,'manhattan');assert.equal(q.city.phase,'explore');console.log('Part 4A',q.audit.zone,q.audit.townRootsAttached,q.save.checkpoint);
await boot('&part=41');
await p.waitForFunction(()=>__chapterOneQA.campaignState().part4Approach);
q=await p.evaluate(()=>({state:__chapterOneQA.campaignState(),audit:__chapterOneQA.zoneAudit(),save:JSON.parse(localStorage.getItem('ff.legacy.connected.v1')),city:__chapterOneQA.manhattanState()}));
assert.equal(q.audit.zone,'town');assert(q.audit.townRootsAttached>100);assert.equal(q.city,null);assert(q.state.part4Approach&&q.state.torchActive);assert.equal(q.save.checkpoint,'investigation');assert.equal(q.save.annual17,false);assert.equal(q.audit.activeObstacles,q.audit.registeredColliders);console.log('Part 4B',q.audit.zone,q.audit.townRootsAttached,q.save.checkpoint);
await boot('');
await p.locator('#menuStory').click();await p.waitForFunction(()=>__chapterOneQA.campaignState().part4Approach);
q=await p.evaluate(()=>({audit:__chapterOneQA.zoneAudit(),city:__chapterOneQA.manhattanState()}));
assert.equal(q.audit.zone,'town');assert.equal(q.city,null);assert.deepEqual(errors,[]);
console.log('PASS separate menu entries, isolated Manhattan, direct County route, and saved County resume');
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
