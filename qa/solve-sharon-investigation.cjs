/* Drive the actual overlay controls. QA does not award discoveries or bypass state. */
const assert=require('node:assert/strict');
const answers={
 'FIND KING’S CROSSING':[0],'THE FARMER':[0],'THE HOTEL REGISTER':[0],'A STRANGE MENU':[1],'THE GARAGE NOTE':[1],'THE CLOSED SIGN':[1],'THE SAME DAY AGAIN':[0],'CALL JULIE ANGEL':['427'],'THE CULVERT':[1],'REACH THE FANTASTIC FOUR':['614',0]
};
async function solveSharonInvestigation(p,{optional=false,expected=null}={}){
 const state=()=>p.evaluate(()=>window.__storyQA?.investigationState());
 // Modal creation is synchronous on opening action, but input dispatch follows
 // animation frames. Old non-investigation beats still proceed normally.
 if(optional){await p.waitForTimeout(200);if(!await state())return false;}
 await p.waitForFunction(()=>__storyQA.investigationState()?.phase!=='intro'&&!!__storyQA.investigationState(),null,{timeout:90000});
 let s=await state();if(expected)assert.equal(s.title,expected);console.log('INVESTIGATION',s.title);
 if(s.kind==='scan'){
  for(let i=0;i<24&&!(s=await state()).complete;i++){
   const target=s.targets.find(t=>!s.found.includes(t.id));
   if(target){await p.locator('.investGlint[data-id="'+target.id+'"]').click({force:true,timeout:15000});await p.waitForFunction(id=>__storyQA.investigationState()?.found.includes(id),target.id,{timeout:30000});}
   else{const key=['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'][i%4];await p.keyboard.down(key);await p.waitForTimeout(900);await p.keyboard.up(key);}
  }
 }else{
  for(const choice of answers[s.title]||[]){const old=(await state()).index;
   if(typeof choice==='string'){for(const digit of choice)await p.locator('.dialGrid [data-digit="'+digit+'"]').click({force:true,timeout:15000});}
   else await p.locator('.investPaper button').nth(choice).click({force:true,timeout:15000});
   await p.waitForFunction(i=>__storyQA.investigationState()?.index>i,old,{timeout:30000});
  }
 }
 assert.ok((await state()).complete,'Investigation incomplete: '+s.title);
 await p.locator('.investResume').click({force:true,timeout:15000});await p.waitForFunction(()=>!__storyQA.investigationState(),null,{timeout:30000});return true;
}
module.exports={solveSharonInvestigation};
// Annual 17 Part One now observes crop and irrigation evidence through physical
// exploration instead of a modal. Use each real world position checkpoint only
// to shorten segmented QA; observation still requires the live dwell detector.
async function solveOpeningSurvey224(page){
 const s=await page.evaluate(()=>__storyQA.strandedSurveyState224());
 assert([5,6].includes(s.stage));assert(s.targets.length===3);
 for(const q of s.targets){await page.evaluate(id=>__storyQA.moveToSurvey224(id),q.id);
  await page.waitForFunction(v=>__storyQA.snapshot().openingIndex!==v.stage||__storyQA.strandedSurveyState224().found.includes(v.id),{stage:s.stage,id:q.id},{timeout:90000});}
}
module.exports.solveOpeningSurvey224=solveOpeningSurvey224;
