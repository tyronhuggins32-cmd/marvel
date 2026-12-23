import assert from 'node:assert/strict';
import {createSharedTownWorld,SHARED_TOWN_WORLD_ID,APPROACH_ROAD} from '../shared-town-world.js';
import {createKingsCrossing,KINGSCROSSING_LAYOUT} from '../kings-crossing.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
// Texture operations are inert; actual Three geometry/collider coordinates and
// deferred start, landmark access and hotel recovery are exercised.
const g={addColorStop(){}};
const ctx=new Proxy({createRadialGradient:()=>g,createLinearGradient:()=>g,measureText:s=>({width:String(s).length*10})},{get:(o,k)=>o[k]??(()=>{})});
function node(tag){return {tag,style:{},children:[],append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},querySelectorAll(){return this.children.filter(x=>x.tag==='button')},getContext(){return ctx}}}
globalThis.document={createElement:node,body:node('body')};
const heroScene=new T.Scene(),heroBase=createSharedTownWorld(T,heroScene,{mobileRender:true,heroFeatures:true});
const hero=createKingsCrossing(T,heroScene,{mode:'heroes',mobile:true,baseWorld:heroBase});
assert.equal(heroBase.townHomes.length,24);
const storyScene=new T.Scene(),player=new T.Group();storyScene.add(player);player.position.set(0,0,145);
const story=createKingsCrossing(T,storyScene,{mode:'story',mobile:true,player,deferStart:true});
assert.equal(story.sharedWorldId,SHARED_TOWN_WORLD_ID);assert.equal(story.sharedWorldId,hero.sharedWorldId);
assert.equal(story.sharedHomes,24);
const signature=l=>l.map(b=>[b.x,b.z,b.w,b.d,b.h].map(n=>n.toFixed(3)).join(',')).sort();
assert.deepEqual(signature(story.sharedSolids),signature(heroBase.obstacles));
assert.deepEqual(signature(story.solids),signature(hero.solids));
assert.deepEqual(story.landmarks,KINGSCROSSING_LAYOUT);
assert.equal(story.started,false);assert.equal(player.position.z,145);
story.beginStory({preservePosition:true});assert.equal(story.started,true);assert.equal(player.position.z,145);assert.equal(story.beat,0);
const point=story.recoverAtHotel();assert.ok(story.fits(point.x,point.z,.30,0));assert.equal(story.beat,0);assert.equal(story.threatPressure,0);
assert.equal(story.fits(0,APPROACH_ROAD.z,.27,0),true);
for(let z=76;z>=5;z-=.25)assert.equal(story.fits(0,z,.27,0),true,'Approach route x=0, z='+z);
for(const home of heroBase.townHomes){assert.equal(home.walls.length,5);assert.equal(story.fits(home.x+home.side*3.2,home.z,.27,0),true);assert.equal(story.fits(home.x-home.side*3.2,home.z,.27,0),false);}
for(const b of [KINGSCROSSING_LAYOUT.hotel,KINGSCROSSING_LAYOUT.police,KINGSCROSSING_LAYOUT.cafe,KINGSCROSSING_LAYOUT.garage])assert.equal(story.fits(b.x-Math.sign(b.x)*b.d/2,b.z,.27,0),true);
console.log('Shared town: actual geometry/collider signatures match across hero and Sharon mode; 24 homes, landmark doors, approach and hotel wake-up verified.');
