const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const errs=[];
 try {
 for(const [size,viewport] of [['desktop',{width:640,height:360}],['mobile',{width:390,height:844}]]){
  const p=await browser.newPage({viewport,deviceScaleFactor:1});
  p.on('pageerror',e=>{errs.push(e.message);console.error(e.message)});
  await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
  for(const [url,file] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(url,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,file),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
  const base=process.env.BASE||'http://127.0.0.1:8461';
  await p.goto(base+'/index.html?qa=1',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>!!window.__chapterOneQA,null,{timeout:90000});
  await p.evaluate(()=>document.querySelector('#menuPlay').click());
  await p.waitForFunction(()=>document.querySelector('#statusPanel').dataset.role==='ben'&&!document.body.classList.contains('menuOpen'),null,{timeout:90000});
  for(const role of ['ben','torch','reed','sue']){
    if(role!=='ben'){await p.evaluate(()=>document.querySelector('#heroName').click());await p.waitForFunction(role=>document.querySelector('#statusPanel').dataset.role===role,role,{timeout:90000});}
    const v=await p.evaluate(()=>{
      const panel=document.getElementById('statusPanel'),mission=document.getElementById('mission');
      const r=panel.getBoundingClientRect(),m=mission.getBoundingClientRect();
      return {text:panel.innerText,role:panel.dataset.role,visible:!document.querySelector('#specialRow246').hidden,overlap:r.left<m.right&&r.right>m.left&&r.top<m.bottom&&r.bottom>m.top,box:[r.x,r.y,r.width,r.height],mission:[m.x,m.y,m.width,m.height],render:!!document.querySelector('canvas'),touchText:document.querySelector('#smash').textContent,touchHidden:document.querySelector('#smash').hidden};
    });
    assert.equal(v.role,role);assert.equal(v.overlap,false,JSON.stringify(v));assert(v.render);
    if(role!=='ben')assert(!/CLOBBER|BULLDOZE/.test(v.text),JSON.stringify(v));
    if(role==='sue'){assert(!v.visible);assert(v.touchHidden);}
    if(role==='reed'){assert(!v.touchHidden);assert(!/CLOBBER/.test(v.touchText));}
    console.log(size,role,JSON.stringify(v));
    if(process.env.HUD_SCREENSHOTS)await p.screenshot({timeout:90000,path:'/tmp/hud246-'+size+'-'+role+'.png'});
    if(role==='torch'){
      await p.evaluate(()=>document.querySelector('#torchFlameButton').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})));
      await p.waitForFunction(()=>!document.querySelector('#thermalRow246').hidden&&document.querySelector('#specialLabel246').textContent==='NOVA FLAME',null,{timeout:90000});
      assert(!(await p.locator('#statusPanel').innerText()).includes('CLOBBER'));
      if(process.env.HUD_SCREENSHOTS)await p.screenshot({timeout:90000,path:'/tmp/hud246-'+size+'-torch-flame.png'});
    }

  }
  await p.goto(base+'/story.html?qa=1',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>!!window.__storyQA,null,{timeout:90000});
  const story=await p.locator('#hud').innerText();assert(story.includes('SHARON SELLECK'));if(process.env.HUD_SCREENSHOTS)await p.screenshot({timeout:90000,path:'/tmp/hud246-'+size+'-sharon.png'});
  await p.close();
 }
 assert.deepEqual(errs,[]);console.log('PASS all four heroes and Sharon at desktop and portrait mobile');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
