const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage({viewport:{width:720,height:420},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.BASE+'/VOICE-PACK-256.md');
  const result=await page.evaluate(async()=>{
    const {VoiceDirector}=await import('/voice-director.js');
    const {RECORDED_VOICES227}=await import('/recorded-voices227.js?qa=256');
    let playEvents=0,ended=0,errors=0,requests=0,caption=[];
    const director=new VoiceDirector({manifest:RECORDED_VOICES227,clock:()=>performance.now(),onCaption:q=>caption.push(q),
      audioFactory:()=>{const a=new Audio();requests++;a.addEventListener('playing',()=>playEvents++);a.addEventListener('ended',()=>ended++);a.addEventListener('error',()=>errors++);return a;}});
    const row=RECORDED_VOICES227.find(q=>q.speaker==='sharon');
    if(!row)throw Error('No Sharon voice yet');
    if(!director.play(row.speaker,row.text))throw Error('Unable to queue exact recording');
    const start=performance.now();while(director.busy&&performance.now()-start<12000)await new Promise(r=>setTimeout(r,50));
    const missing=director.play('sharon','Unrecorded fixture text.');
    if(!director.available)throw Error('Empty manifest');
    // Decode complete OGG bytes with the browser's Web Audio decoder, rather
    // than checking approximate duration from progressive container metadata.
    const ctx=new AudioContext();
    const media=await Promise.all(RECORDED_VOICES227.map(async q=>{
      try{const r=await fetch('/audio/voices/'+q.file);if(!r.ok)throw Error('HTTP '+r.status);
        const a=await ctx.decodeAudioData(await r.arrayBuffer());
        return {id:q.id,ok:Math.abs(a.duration-q.duration)<.15&&a.duration>.1,duration:a.duration};
      }catch(e){return {id:q.id,ok:false,error:String(e)};}
    }));
    await ctx.close();
    return {registered:director.available,playEvents,ended,requests,errors,missing,missingCaption:caption.at(-1)?.recorded,media};
  });
  assert.equal(result.playEvents,1);assert.equal(result.ended,1);assert.equal(result.requests,1);assert.equal(result.errors,0);assert.equal(result.missing,false);assert.equal(result.missingCaption,false);assert(result.media.every(q=>q.ok),JSON.stringify(result.media.filter(q=>!q.ok)));assert.deepEqual(errors,[]);
  console.log(JSON.stringify({status:'PASS',realBrowserPlayback:result.playEvents,completed:result.ended,decodedClips:result.media.length,missingCueSilent:true},null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
