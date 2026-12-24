const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const {MILK_CASES249,makeMilkCase249,matchMilkRecord249,placeMilkStrip249,verifyMilkStrips249}=await import('data:text/javascript;base64,'+fs.readFileSync(require('node:path').join(__dirname,'../milk-evidence249.js')).toString('base64'));
for(const q of MILK_CASES249){const s=makeMilkCase249(q.index);assert(!matchMilkRecord249(s,(q.correct+1)%4));assert(matchMilkRecord249(s,q.correct));assert(!verifyMilkStrips249(s));assert(placeMilkStrip249(s,0));assert(!placeMilkStrip249(s,0));s.placed=[];for(const i of q.order)assert(placeMilkStrip249(s,i));assert(verifyMilkStrips249(s));assert.equal(s.phase,'complete');assert(!verifyMilkStrips249(s));}
console.log('PASS three evidence cases, wrong record, incomplete/duplicate strip prevention and verified completion')
})().catch(e=>{console.error(e);process.exitCode=1});
