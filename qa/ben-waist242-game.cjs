const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad219=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad219?[window.pad219]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:95000}),set=(axis,btn=[])=>p.evaluate(([axis,btn])=>window.pad219={id:'QA standard',mapping:'standard',connected:true,axes:axis,buttons:Array.from({length:18},(_,i)=>({pressed:btn.includes(i),touched:btn.includes(i),value:btn.includes(i)?1:0}))},[axis,btn]);
 const capture=async(label,angle)=>{const wardrobe=await p.evaluate(()=>__chapterOneQA.benUniformState());const visible=wardrobe.outfit.filter(x=>x.visible);assert.equal(visible.length,1);assert.match(visible[0].name,/Ben242 fitted separate navy shorts/);const im=await p.evaluate(a=>__chapterOneQA.thingModelCapture(a,false),angle);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,label+'.png'),Buffer.from(im.split(',')[1],'base64'));};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.benArcadeState);await p.evaluate(()=>document.querySelector('#menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));await set([0,0,0,0]);await wait(()=>document.body.classList.contains('gamepad'));
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));await capture('idle-front',0);await capture('idle-side',Math.PI/2);await capture('idle-rear',Math.PI);
 await set([0,-1,0,0]);await wait(()=>__chapterOneQA.parkedState218().speed>1.5);await capture("walk-front",0);await capture("walk-side",Math.PI/2);await capture("walk-rear",Math.PI);await set([0,-1,0,0],[10]);await wait(()=>__chapterOneQA.parkedState218().speed>9);
 console.log('run',await p.evaluate(()=>__chapterOneQA.benArcadeState()));
 for(const [i,lo,hi] of [[0,0,.5],[1,.5,1]]){await wait(([lo,hi])=>{const s=__chapterOneQA.benArcadeState(),g=__chapterOneQA.benMotion208State();return g.phase>=lo&&g.phase<hi&&s.speed>8},[lo,hi]);await capture('run-side-'+i,Math.PI/2);}
 await capture('run-quarter',.85);await capture('run-rear',Math.PI);
 await set([0,0,0,0]);await wait(()=>__chapterOneQA.benArcadeState().speed<.15);
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,115,0,0));await set([0,0,0,0],[6]);await wait(()=>{let s=__chapterOneQA.benArcadeState();return s.bracePhase==='stone brace'&&s.braceWeight>.95;});
 console.log('brace',await p.evaluate(()=>__chapterOneQA.benArcadeState()));
 await capture('brace-front',0);await capture('brace-side',Math.PI/2);
 await set([0,0,0,0]);await wait(()=>__chapterOneQA.benArcadeState().braceWeight===0);
 assert.deepEqual(errors,[]);console.log('PASS actual rendered idle, walk, sprint, guard and release; only new fitted garment visible');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
