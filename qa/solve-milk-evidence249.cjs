// Helper for actual campaign UI input; no direct puzzle-state mutation.
const RECORD=[0,2,3],FRAGMENTS=[[2,0,1],[1,2,0],[0,2,1]];
async function solveMilkEvidence249(page,index){
 const modal=page.locator('#milkEvidence249');
 await modal.waitFor({state:'visible'});
 await modal.locator('[data-record="'+RECORD[index]+'"]').click();
 for(const id of FRAGMENTS[index])await modal.locator('[data-fragment="'+id+'"]').click();
 await modal.getByRole('button',{name:'FILE EVIDENCE',exact:true}).click();
 await modal.waitFor({state:'hidden'});
}
module.exports={solveMilkEvidence249};
