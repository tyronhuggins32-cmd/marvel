// Real rendered game: QA reposition only at the start of each activity;
// completion is achieved by actual flight controls and the public action.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright');
const output=process.env.SCREENSHOT_DIR||'/tmp/sky240';fs.mkdirSync(output,{recursive:true});
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text());});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.skyPad240=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.skyPad240?[window.skyPad240]:[]});});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000});
 async function pad(x=0,z=0,buttons=[],lookX=0,lookY=0){await p.evaluate(([x,z,buttons,lookX,lookY])=>window.skyPad240={id:'QA standard controller',connected:true,mapping:'standard',axes:[x,z,lookX,lookY],buttons:Array.from({length:18},(_,i)=>({pressed:buttons.includes(i),touched:buttons.includes(i),value:buttons.includes(i)?1:0}))},[x,z,buttons,lookX,lookY]);}
 const state=()=>p.evaluate(()=>__chapterOneQA.skyStudioState219());
 const snap=()=>p.evaluate(()=>__chapterOneQA.snapshot());
 const get=()=>p.evaluate(()=>({s:__chapterOneQA.skyStudioState219(),q:__chapterOneQA.snapshot()}));
 const goto=async(x,z,y,heading=0)=>p.evaluate(([x,z,y,heading])=>__chapterOneQA.goToObjective(x,z,y,heading),[x,z,y,heading]);
 const shot=async(name)=>{const data=await p.evaluate(()=>__chapterOneQA.gameplayFrame230());fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(data.split(',')[1],'base64'));};
 const uiShot=async name=>{try{await p.screenshot({path:path.join(output,name+'.png'),timeout:20000});}catch{await shot(name+'-canvas');}};
 const action=async()=>{await pad(0,0,[3]);await p.waitForTimeout(500);await pad();};
 const photoPos=s=>{const n=s.nodes[0],i=Math.min(n.shots.length,2),t=s.clock*(.37+.055*i)+i*2.03;return {x:n.x+Math.sin(t)*7.5+(i-1)*3,y:n.y+3+Math.cos(t*.83)*2.1,z:n.z+Math.cos(t*.78)*7.5};};
 const cloudPt=(s,t)=>{const n=s.nodes[2],a=t*Math.PI*2;return {x:n.x-23+t*46,y:n.y+3+4*Math.sin(a*1.5+s.clock*.55)+1.2*Math.sin(a*3),z:n.z+8.4*Math.sin(a+s.clock*.36)+3*Math.sin(a*2)};};
 const receiver=s=>{const n=s.nodes[1];return{x:n.x-5+Math.sin(s.clock*.6)*2.2,y:n.y+7+Math.sin(s.clock*.44)*.8,z:n.z+6};};
 async function steer(target,limit=2.8,iterations=180){
  for(let i=0;i<iterations;i++){
   const {q}=await get(),dx=target.x-q.position[0],dz=target.z-q.position[2],dy=target.y-q.position[1],h=Math.hypot(dx,dz);
   if(h<limit&&Math.abs(dy)<limit){await pad();return true;}
   const strength=Math.min(1,h/4),a=h>.8?dx/h*strength:0,c=h>.8?dz/h*strength:0,btn=dy>1.5?[0]:dy< -1.5?[1]:[];
   await pad(a,c,btn);await p.waitForTimeout(110);
  }await pad();return false;
 }
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.skyStudioState219);await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));await p.evaluate(()=>{__chapterOneQA.startFlight(0);if(!__chapterOneQA.startChallengeForQA('torch'))throw Error('challenge launch failed');});await pad();console.log('actual rendered sky studio ready');

 await goto(12,28,24,0);await wait(()=>__chapterOneQA.skyStudioState219().active==='ribbon');await action();await wait(()=>__chapterOneQA.skyStudioState219().nodes[3].drawing);
 await pad(1,0);await wait(()=>__chapterOneQA.snapshot().position[0]>=30);console.log('ACTUAL INK segment 1',(await state()).nodes[3].length);
 await pad(0,1);await wait(()=>__chapterOneQA.snapshot().position[2]>=45);console.log('ACTUAL INK segment 2',(await state()).nodes[3].length);
 await pad(-1,0);await wait(()=>__chapterOneQA.snapshot().position[0]<=23);await pad();console.log('ACTUAL INK segment 3',(await state()).nodes[3].length,(await state()).nodes[3].turn);
 await uiShot('drawing-live');await action();try{await wait(()=>__chapterOneQA.skyStudioState219().nodes[3].done);}catch(e){console.log('ART SUBMIT DEBUG',await state());throw e;}
 let s=await state();assert(s.artSaved.length>20&&s.nodes[3].done);await uiShot('drawing-saved');assert.deepEqual(errors,[]);console.log('PASS final actual press-to-draw, flight strokes and explicit submit',s.artSaved.length,s.nodes[3].points);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
