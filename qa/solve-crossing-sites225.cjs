// QA moves between distant points but never directly sets completion.
// Observe and collect are performed through the actual game update and input.
async function solveCrossingSites225(page){
 await page.waitForFunction(()=>__storyQA.crossingState225()?.active,null,{timeout:90000});
 for(let j=0;j<10;j++){
  const state=await page.evaluate(()=>__storyQA.crossingState225());if(!state.active)return;
  const id=state.point.id;
  await page.evaluate(()=>__storyQA.moveToTarget());
  await page.waitForFunction(()=>__storyQA.inputReady224(),null,{timeout:90000});
  if(state.point.mode!=='observe'){
   await page.waitForFunction(()=>__storyQA.crossingState225().dwell>.12,null,{timeout:90000});
   await page.locator('#interact').click({force:true});
  }
  await page.waitForFunction(id=>__storyQA.crossingState225().completed.includes(id),id,{timeout:90000});
 }
 throw Error('Crossing site did not resolve');
}
module.exports={solveCrossingSites225};
