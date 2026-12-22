import { test, expect } from '@playwright/test';
test.use({video:'on'});
test.setTimeout(180000);
test('Johnny Storm runs all twenty full in-game gait cycles', async ({page}) => {
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.goto('http://127.0.0.1:8765/?gaitQA=1',{waitUntil:'domcontentloaded'});
  await expect.poll(async()=>page.evaluate(()=>Boolean(window.__gaitQA)),{timeout:60000}).toBe(true);
  await page.evaluate(()=>window.__gaitQA.start());
  await page.keyboard.down('KeyW');
  const samples=[];
  for(let i=0;i<20;i++){
    let name=await page.evaluate(i=>window.__gaitQA.setGait(i),i);
    await page.waitForTimeout(450);
    let s=await page.evaluate(()=>window.__gaitQA.snapshot());samples.push(s);
    expect(s.active).toBe(true);expect(s.flying).toBe(false);
    expect(s.name).toBe(name);expect(s.canvas).toBe(true);
    for(let k of [...s.hip,...s.knee,...s.arms,...s.elbows,s.torsoPitch,s.torsoRoll,s.bodyY])expect(Number.isFinite(k)).toBe(true);
    await page.screenshot({path:'test-results/johnny-gait-'+String(i+1).padStart(2,'0')+'.png'});
  }
  await page.keyboard.up('KeyW');
  expect(errors).toEqual([]);
  console.log('LIVE_GAIT_RESULTS',JSON.stringify(samples));
});
test('All twenty gait styles match their physical descriptions and loop cleanly',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/?gaitQA=1',{waitUntil:'domcontentloaded'});
 await expect.poll(async()=>page.evaluate(()=>Boolean(window.__gaitQA)),{timeout:60000}).toBe(true);
 const measures=await page.evaluate(()=>{
  const styles=Array.from({length:20},(_,i)=>({name:window.__gaitQA.sample(i,0).profile.name,...window.__gaitQA.sample(i,.25).profile,frames:Array.from({length:41},(_,j)=>window.__gaitQA.sample(i,j/40))}));
  return styles
 });
 expect(measures.length).toBe(20);expect(new Set(measures.map(x=>x.name)).size).toBe(20);
 const get=n=>measures.find(x=>x.name===n);
 expect(get('Long stride').stride).toBeGreaterThan(get('Short stride').stride*1.8);
 expect(get('Loose arms').arm).toBeGreaterThan(get('Compact arms').arm*3);
 expect(get('Heavy step').impact).toBeGreaterThan(get('Light step').impact*10);
 expect(get('Springy').bounce).toBeGreaterThan(get('Steady').bounce*5);
 expect(get('Brisk').cadence).toBeGreaterThan(get('Measured').cadence*1.5);
 expect(get('Upright').lean).toBeLessThan(get('Purposeful').lean);
 expect(get('Focused').elbow).toBeGreaterThan(get('Easygoing').elbow*2.5);
 expect(get('Alert').arm).toBeLessThan(get('Loose arms').arm*.4);
 expect(get('Hero stride').shoulders).toBeGreaterThan(get('Relaxed').shoulders*2);
 for(const m of measures){
  let first=m.frames[0],last=m.frames.at(-1);
  for(let k of ['left','right'])for(let j=0;j<first[k].length;j++)expect(Math.abs(first[k][j]-last[k][j])).toBeLessThan(.00001);
  for(const frame of m.frames)for(const v of [...frame.left,...frame.right])expect(Number.isFinite(v)).toBe(true);
 }
 expect(errors).toEqual([]);console.log('GAIT_SEMANTIC_TESTS',measures.map(x=>x.name).join(', '));
});
