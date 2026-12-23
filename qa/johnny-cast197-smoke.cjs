// Real rendered non-damaging superhero gesture previews and ordinary input.
// This exercise observes the character visual rig, not hits or target outcomes.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.__testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.__testPad?[window.__testPad]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:90000}),state=()=>p.evaluate(()=>__chapterOneQA.johnnyCastState());
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.johnnyCastState);
 await p.evaluate(()=>__chapterOneQA.beginManhattanPart4());await wait(()=>__chapterOneQA.aerialPoseState().flight&&__chapterOneQA.aerialPoseState().flameArt.level>.9);
 const labels=new Set(),poses=[];
 const phaseCapture=async(phase,name)=>{const h=await wait(([phase,capture])=>{const s=__chapterOneQA.johnnyCastState();if(s.phase!==phase)return false;return {s,im:capture?__chapterOneQA.torchPortrait(.72):null};},[phase,!!process.env.SCREENSHOT_DIR]);const {s,im}=await h.jsonValue();await h.dispose();if(im)fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(im.split(',')[1],'base64'));return s;};
 for(let i=0;i<6;i++){
  await p.keyboard.press('e');const s=await phaseCapture('bloom','cast'+i);labels.add(s.label);poses.push(s.arms.flat());assert(s.arms.flat().every(Number.isFinite));console.log('CAST VISUAL',i,s.label,s.arms.flat());if(i===0||i===3)await phaseCapture('extension','cast-extension'+i);await wait(()=>__chapterOneQA.johnnyCastState().phase==='idle');
 }
 assert.equal(labels.size,6);assert(new Set(poses.map(a=>a.map(x=>x.toFixed(1)).join(','))).size>=5);
 await p.evaluate(()=>{__chapterOneQA.setTorchForm(false);__chapterOneQA.goToObjective(0,-55,0,0)});
 await wait(()=>__chapterOneQA.johnnyCastState().human&&!__chapterOneQA.johnnyCastState().face);
 const pad=buttons=>p.evaluate(buttons=>{window.__testPad={id:'QA standard controller',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:buttons.includes(i),value:buttons.includes(i)?1:0,touched:buttons.includes(i)}))}},buttons);
 await pad([2]);await wait(()=>__chapterOneQA.johnnyCastState().emberCount>0);await pad([]);
 const s=await phaseCapture('ember flourish','human-ember');assert(s.human&&!s.face&&s.emberArt.visible===1);
 console.log('HUMAN EMBER VISUAL',s.label,s.arms.flat(),s.emberArt);
 await wait(()=>{const a=__chapterOneQA.johnnyCastState();return a.phase==='idle'&&a.emberArt.visible===0});
 await p.evaluate(()=>window.__testPad=null);assert.deepEqual(errors,[]);console.log('PASS six rendered fictional cast variations and human ember visual with controller emulation.');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
