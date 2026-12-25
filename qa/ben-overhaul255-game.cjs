const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:620,height:450},deviceScaleFactor:1}),errors=[];p.setDefaultTimeout(180000);
 p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad255=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad255?[window.pad255]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:180000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 const set=(axes,buttons=[])=>p.evaluate(([a,bs])=>window.pad255={id:'QA standard',mapping:'standard',connected:true,axes:a,buttons:Array.from({length:18},(_,i)=>({pressed:bs.includes(i),touched:bs.includes(i),value:bs.includes(i)?1:0}))},[axes,buttons]);
 const save=(img,name)=>{assert.ok(img?.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(img.split(',')[1],'base64'));};
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded'});console.log('DOM');await wait(()=>!!window.__chapterOneQA?.carrySample255);console.log('QA ready');await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));console.log('free roam');
 const rig=await p.evaluate(()=>__chapterOneQA.benSkeletonState());assert(rig.player.realBones&&rig.player.totalBoneCount>=44);console.log('bones',rig.player.totalBoneCount);
 // Real acquisition, then sample the actual pose director on the exact
 // same held object while its QA-only time is paused.
 await p.evaluate(()=>__chapterOneQA.carryPreviewFixture('car'));await wait(()=>__chapterOneQA.benArcadeState().grounded);await p.keyboard.press('g');await wait(()=>__chapterOneQA.carryRenderState().car);
 for(const t of [.10,.27,.46,.62,.79,1]){
  await p.evaluate(t=>__chapterOneQA.carrySample255(t),t);
  const stage=t<.17?'reach':t<.31?'chassis-contact':t<.54?'raise':t<.77?'duck-under':t<.94?'overhead-extension':'carry';await wait(([t,stage])=>{const s=__chapterOneQA.carryRenderState();return Math.abs(s.progress-t)<.001&&s.visual?.stage===stage&&s.visual?.contacts?.length===2},[t,stage]);await p.waitForTimeout(250);
  const s=await p.evaluate(()=>__chapterOneQA.carryRenderState());assert(s.finiteRig&&s.bodyVisible&&s.heldPosition.every(Number.isFinite));
  if(t>=.46)assert(s.visual.contacts.every(c=>Number.isFinite(c.error)&&c.error<.20),JSON.stringify(s.visual));
  save(await p.evaluate(()=>__chapterOneQA.carryCapture255(.92)),`lift-${t}`);console.log('car stage',t,s.visual.stage,s.visual.contacts.map(c=>c.error));
 }
 await p.evaluate(()=>__chapterOneQA.carryResume255());const initial=(await p.evaluate(()=>__chapterOneQA.carryRenderState())).world;await p.keyboard.down('w');await wait(a=>{const s=__chapterOneQA.carryRenderState();return Math.hypot(s.world[0]-a[0],s.world[2]-a[2])>.40&&s.held},initial);await p.keyboard.up('w');save(await p.evaluate(()=>__chapterOneQA.carryCapture255(Math.PI/2)),'car-walk');console.log('car visible while walking');await p.keyboard.press('g');await wait(()=>!__chapterOneQA.carryRenderState().held);
 // Independent virtual residence visual state. Use the existing bulldoze
 // input and verify the same outer art stays after that one ability.
 const home=await p.evaluate(()=>__chapterOneQA.previewBenResidence(0));assert(home&&!home.collapsed);
 await set([0,-1,0,0],[5,10]);await wait(()=>__chapterOneQA.residenceStage255(0).broken.length>0);await set([0,0,0,0]);await wait(()=>!__chapterOneQA.benArcadeState().bulldoze);
 const partial=await p.evaluate(()=>__chapterOneQA.residenceStage255(0));assert(partial.broken.length>0&&!partial.complete&&partial.fragments>0);save(await p.evaluate(()=>__chapterOneQA.residenceCapture255(0)),'partial-home');console.log('persistent virtual section',partial);
 // The existing fictional roof impact resolves only the selected house.
 const roof=await p.evaluate(()=>__chapterOneQA.roofBenFixture255(1));assert(roof);await wait(()=>!__chapterOneQA.benArcadeState().grounded);await set([0,0,0,0],[1]);await wait(()=>__chapterOneQA.residenceStage255(1).complete);await set([0,0,0,0]);await wait(()=>__chapterOneQA.residenceStage255(1).collapse?.settled);assert.equal((await p.evaluate(()=>__chapterOneQA.residenceState(1))).remaining,0);
 save(await p.evaluate(()=>__chapterOneQA.residenceCapture255(1)),'roof-breakaway');console.log('roof virtual prop cleared, pieces settled');
 const other=await p.evaluate(()=>__chapterOneQA.residenceState(2));assert(!other.collapsed&&other.remaining===other.records);
 const outer=await p.evaluate(()=>__chapterOneQA.outerRoofBenFixture255());assert(outer);await wait(()=>!__chapterOneQA.benArcadeState().grounded);await set([0,0,0,0],[1]);await wait(id=>__chapterOneQA.outerResidenceStage255(id)?.collapsed,outer.id);await set([0,0,0,0]);await wait(id=>__chapterOneQA.outerResidenceStage255(id)?.collapse?.settled,outer.id);
 const ost=await p.evaluate(id=>__chapterOneQA.outerResidenceStage255(id),outer.id);assert.equal(ost.remaining,0);save(await p.evaluate(([x,z])=>__chapterOneQA.countyOverview223(x,z,10,.4),[outer.x,outer.z]),'outer-breakaway');console.log('streamed virtual roof',ost);
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));await wait(()=>__chapterOneQA.benArcadeState().grounded&&__chapterOneQA.benMotion208State().air.phase==='ground');
 await set([0,0,0,0],[0]);await wait(()=>__chapterOneQA.benArcadeState().jumpCharge>.9);save(await p.evaluate(()=>__chapterOneQA.thingModelCapture(.55)),'charged-leap');
 await set([0,0,0,0]);const rise=await wait(()=>{const m=__chapterOneQA.benMotion208State();if(m.air.phase!=='takeoff')return false;return {image:__chapterOneQA.thingModelCapture(Math.PI/2),air:m.air}});const takeoff=await rise.jsonValue();save(takeoff.image,'takeoff');assert(takeoff.air.comicMarks.streaks>0);console.log('charged leap visual',takeoff.air.phase);
 await wait(()=>__chapterOneQA.benArcadeState().grounded&&__chapterOneQA.benMotion208State().air.phase==='ground');
 for(const i of [0,1]){const q=await p.evaluate(i=>__chapterOneQA.previewClobberPanel247(i,.46,.45),i);assert(q.finite);save(q.image,'power-panel-'+i);console.log(q.name)}
 assert.deepEqual(errors,[]);

 console.log('PASS actual connected rig, pickup progression, walking, persistent virtual scenery and roof breakaway');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
