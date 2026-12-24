const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad223=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad223?[window.pad223]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:95000}),set=(axis,btn=[])=>p.evaluate(([axis,btn])=>window.pad223={id:'QA standard',mapping:'standard',connected:true,axes:axis,buttons:Array.from({length:18},(_,i)=>({pressed:btn.includes(i),touched:btn.includes(i),value:btn.includes(i)?1:0}))},[axis,btn]);
 const cap=async(label,x,z,h,angle)=>{const im=await p.evaluate(([x,z,h,a])=>__chapterOneQA.countyOverview223(x,z,h,a),[x,z,h,angle]);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,label+'.png'),Buffer.from(im.split(',')[1],'base64'));};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.countyLandscapeState223);await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));await set([0,0,0,0]);await wait(()=>document.body.classList.contains('gamepad'));
 const points=[[0,7,5,0,'core'],[0,65,5,Math.PI,'core-edge'],[0,78,6,Math.PI,'transition'],[0,100,6,0,'outer'],[86,15,8,Math.PI/2,'east-road']];
 for(const [x,z,h,a,label] of (process.env.QUICK223?points.slice(0,2):points)){await p.evaluate(([x,z])=>__chapterOneQA.goToObjective(x,z,0,0),[x,z]);await wait(([x,z])=>{const s=__chapterOneQA.countyLandscapeState223();return Math.abs(s.position[0]-x)<1&&Math.abs(s.position[2]-z)<1&&s.grounding.visible>0},[x,z]);await p.waitForTimeout(300);await cap(label,x,z,h,a);console.log(label,await p.evaluate(()=>__chapterOneQA.countyLandscapeState223()));}
 if(process.env.QUICK223){assert.deepEqual(errors,[]);console.log('PASS final legacy road-pad removal renders');return;}
 const houses=await p.evaluate(()=>__chapterOneQA.countyHouseSites223());const core=houses.core[0],outer=houses.outer.find(h=>h.style!==3&&h.x>80);
 await p.evaluate(h=>__chapterOneQA.goToObjective(h.x+h.side*5,h.z,0,0),core);
 await wait(id=>__chapterOneQA.countyHouseAmbience223().core.records.some(r=>r.id===id&&r.porch),core.id);
 const coreA=await p.evaluate(()=>__chapterOneQA.countyHouseAmbience223().core);await cap('core-house',core.x,core.z,4,core.side*Math.PI/2);
 await wait(({id,rot})=>__chapterOneQA.countyHouseAmbience223().core.records.some(r=>r.id===id&&Math.abs(r.porch.rotation[0]-rot)>.001),{id:core.id,rot:coreA.records.find(r=>r.id===core.id).porch.rotation[0]});
 await p.evaluate(h=>__chapterOneQA.goToObjective(h.x,h.z+h.d/2+3,0,0),outer);
 await wait(id=>__chapterOneQA.countyHouseAmbience223().outer.records.some(r=>r.id===id&&r.porch),outer.id);await cap('outer-house',outer.x,outer.z,4,0);
 console.log('house motion actual',await p.evaluate(()=>__chapterOneQA.countyHouseAmbience223()));
 assert.deepEqual(errors,[]);
 const state=await p.evaluate(()=>__chapterOneQA.countyStreamState());assert.equal(state.buildings,37);assert.equal(state.coreHomes,24);assert(state.loaded>0);console.log('PASS actual WebGL, core and expanded landscape, stream/grounding and gradual fog',state);
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
