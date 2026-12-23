/* Geometry-only checkpoint smoke. Does not credit campaign objectives. */
const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:740,height:420},deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(String(e.stack||e)));p.on('console',m=>{if(m.type()==='error'&&/shader/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean')});
 const deps={'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'};
 if(process.env.CDN_VENDOR)for(const [u,f] of Object.entries(deps))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto((process.env.BASE||'http://127.0.0.1:8765')+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForFunction(()=>window.__chapterOneQA?.inspectLaterZone,{},{timeout:90000});
 for(const [zone,x,z,heading] of [['baxter',30,32,Math.PI],['flight',0,0,0],['attilan',0,25,0],['vessel',0,-5,Math.PI],['doom',0,-13,Math.PI]]){
  const r=await p.evaluate(([zone,x,z,heading])=>__chapterOneQA.inspectLaterZone(zone,x,z,heading),[zone,x,z,heading]);
  console.log(zone,r);
  assert.equal(r.townRootsAttached,0);
  assert.equal(r.oldAttilanVisible,0);assert.equal(r.oldBaxterVisible,false);assert.equal(r.oldShipVisible,false);
  assert.deepEqual(r.activeZoneRoots,zone==='flight'?[]:[zone==='vessel'?'ship':zone]);
  assert.equal(r.registeredColliders,r.activeObstacles);
  assert.equal(r.activeObstacles>0,zone!=='flight');
  await p.waitForTimeout(850);
  if(process.env.SCREENSHOT_DIR&&zone!=='flight')await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'zone179-'+zone+'.png')});
 }
 assert.deepEqual(errors,[]);console.log('PASS: isolated zone visuals, colliders and transitions; no Town leakage or JS/shader errors.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
