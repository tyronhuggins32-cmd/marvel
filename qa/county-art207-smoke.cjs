const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:834,height:640},deviceScaleFactor:1});let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000});await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.countyArtState);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));
await p.evaluate(()=>__chapterOneQA.goToObjective(0,-55,0,0));await wait(()=>__chapterOneQA.countyArtState().residents.length>=5);
const read=()=>p.evaluate(()=>__chapterOneQA.countyArtState());const start=await read();console.log('COUNTY CAST',start.residents,'PETS',start.pets);
for(let i=0;i<5;i++)assert(start.residents.some(n=>n.design===i&&n.visible&&n.finite),'new resident '+i);
assert(start.pets.some(p=>p.species==='cat')&&start.pets.some(p=>p.species==='dog'),'both animal types present');
async function capture(name,which,kind,angle){const im=await p.evaluate(([j,k,a])=>__chapterOneQA.countyArtCapture(j,k,a),[which,kind,angle]);assert(im?.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(im.split(',')[1],'base64'))}
for(let i=0;i<5;i++)await capture('resident-'+i,i,'person',.32);
for(const kind of ['cat','dog']){await capture(kind+'-front',0,kind,.28);await capture(kind+'-profile',0,kind,1.48);}
await wait(previous=>__chapterOneQA.countyArtState().pets.some((p,i)=>Math.hypot(p.position[0]-previous[i].position[0],p.position[2]-previous[i].position[2])>.1),start.pets);
const finish=await read();assert(finish.residents.every(n=>n.finite));assert(finish.pets.every(n=>n.position.every(Number.isFinite)));assert.deepEqual(errors,[]);console.log('PASS real game five new people, cat/dog model, gentle ambient physics and movement');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
