/* Serve repository on port 8765 and install Playwright Chromium. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const errors=[];
  async function open(file){const p=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text());});await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','balanced');localStorage.setItem('ff17.art.style','illustrated')});await p.goto('http://127.0.0.1:8765/'+file+'?qa=1',{waitUntil:'domcontentloaded',timeout:90000});return p;}
  const story=await open('story.html');await story.waitForFunction(()=>window.__storyQA&&document.body.dataset.renderState==='ready',null,{timeout:90000});
  assert.equal(await story.evaluate(()=>__storyQA.comicState().active),true);await story.evaluate(()=>__storyQA.setComicStyle('clean'));assert.equal(await story.evaluate(()=>__storyQA.comicState().active),false);await story.evaluate(()=>__storyQA.setComicStyle('illustrated'));assert.equal(await story.evaluate(()=>__storyQA.comicState().active),true);await story.close();
  const hero=await open('index.html');await hero.waitForFunction(()=>window.__chapterOneQA,null,{timeout:90000});assert.equal(await hero.evaluate(()=>__chapterOneQA.audit.passed),true);
  await hero.evaluate(()=>__chapterOneQA.inspectTownPoint(0,5,0));assert.equal(await hero.evaluate(()=>__chapterOneQA.comicState().active),true);
  await hero.evaluate(()=>__chapterOneQA.setComicStyle('clean'));assert.equal(await hero.evaluate(()=>__chapterOneQA.comicState().active),false);
  await hero.evaluate(()=>{__chapterOneQA.setComicStyle('illustrated');__chapterOneQA.previewEnemy(true,3)});
  await hero.waitForFunction(()=>__chapterOneQA.enemyStates().some(e=>e.kind===3&&e.visualRig&&e.clip),null,{timeout:60000});assert.equal(await hero.evaluate(()=>__chapterOneQA.comicState().active),true);
  assert.deepEqual(errors,[]);console.log('PASS actual WebGL illustrated mode, clean fallback, shared town and crimson creature');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
