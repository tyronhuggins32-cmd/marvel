import assert from 'node:assert/strict';
import {createCrossingPlans225,createCrossingSite225,beginCrossingSite225,stepCrossingSite225,crossingSiteState225,uneasyIdle225,crossingMorph225,createCrossingSiteArt225} from '../crossing-sites225.js';
import {KINGSCROSSING_LAYOUT,createKingsCrossing} from '../kings-crossing.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const grad={addColorStop(){}};const ctx=new Proxy({createRadialGradient:()=>grad,createLinearGradient:()=>grad,measureText:s=>({width:String(s).length*10})},{get:(o,k)=>o[k]??(()=>{})});
function node(tag){return {tag,style:{},children:[],setAttribute(){},addEventListener(){},removeEventListener(){},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},querySelectorAll(){return this.children.filter(x=>x.tag==='button')},getContext(){return ctx}}}
globalThis.document={createElement:node,createElementNS:(_ns,tag)=>node(tag),body:node('body')};
const scene=new T.Scene(),player=new T.Group();scene.add(player);
const crossing=createKingsCrossing(T,scene,{mode:'story',player,mobile:true,deferStart:true});
const lobby=crossing.indoorBounds225(KINGSCROSSING_LAYOUT.hotel.x-3.4,KINGSCROSSING_LAYOUT.hotel.z);assert(lobby&&lobby.minX>8.8&&lobby.maxX<20.8);assert.equal(crossing.indoorBounds225(0,15),null);
const plans=createCrossingPlans225(KINGSCROSSING_LAYOUT,crossing.fits);
assert.equal(Object.values(plans).flat().length,7);
for(const p of Object.values(plans).flat())assert(crossing.fits(p.x,p.z,.31,0));
const s=createCrossingSite225();assert(!beginCrossingSite225(s,4,plans));
for(let b=0;b<4;b++){
 assert(beginCrossingSite225(s,b,plans));
 for(const q of plans[b]){
  assert.equal(crossingSiteState225(s).point.id,q.id);
  assert(!stepCrossingSite225(s,.05,{x:q.x+8,z:q.z,interact:true}).recorded);
  assert(!stepCrossingSite225(s,.05,{x:q.x,z:q.z,speed:3,interact:true}).recorded);
  assert(!stepCrossingSite225(s,.05,{x:q.x,z:q.z,paused:true,interact:true}).recorded);
  let result;if(q.mode==='observe'){
   for(let j=0;j<10;j++)result=stepCrossingSite225(s,.05,{x:q.x,z:q.z});
  }else result=stepCrossingSite225(s,.05,{x:q.x,z:q.z,interact:true});
  assert.equal(result.recorded?.id,q.id);
 }
 assert.equal(s.active,false);
}
assert.equal(s.completed.length,7);
for(let t=0;t<12;t+=.025){assert(Object.values(uneasyIdle225(t,2,3)).every(Number.isFinite));const m=crossingMorph225(t);assert(m.dogScale<=1&&m.childScale>=.35);}
assert(crossingMorph225(0).childVisible&&!crossingMorph225(0).dogVisible);assert(!crossingMorph225(2).childVisible&&crossingMorph225(2).dogVisible);
const a=createCrossingSiteArt225(T,new T.Group(),plans);assert.equal(a.metrics().props,6);a.showMeal();assert(a.metrics().mealVisible);a.record(plans[2][1]);assert(!a.metrics().mealVisible);a.record(plans[1][1]);assert(!a.metrics().keyVisible);
console.log('PASS seven accessible story interactions, observe vs collect, no progress when moving/paused, art visibility and continuous visual morph.');
