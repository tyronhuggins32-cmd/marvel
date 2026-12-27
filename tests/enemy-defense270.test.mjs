import assert from 'node:assert/strict';
import {createEnemyDefense270,stepEnemyDefense270,interruptEnemyDefense270} from '../enemy-defense270.js';
let counts={dodge:0,roll:0,read:0},travel=[];
for(let k=0;k<100;k++){
 const s=createEnemyDefense270(k%4,true,k);let x=1.6,z=0,seen=false;
 for(let n=0;n<240;n++){
  const ctx={x,z,dx:-x,dz:-z,distance:Math.hypot(x,z),playerStrikeId:n<30?1:2,playerStrikeProgress:n<30?n/40:null,playerDodging:n>=150&&n<177,canMove:()=>true};
  stepEnemyDefense270(s,1/60,ctx);x+=s.vx/60;z+=s.vz/60;
  if(s.invulnerable){assert.equal(s.phase,'moving');assert(s.travel>.085);seen=true;}
 }
 counts.dodge+=s.dodges;counts.roll+=s.rolls;counts.read+=s.reads;
 travel.push(Math.hypot(x-1.6,z));assert(Math.hypot(x-1.6,z)<4.1);
 assert(Number.isFinite(s.progress));interruptEnemyDefense270(s);assert.equal(s.phase,'idle');assert(!s.invulnerable);
}
assert(counts.dodge>8&&counts.roll>8&&counts.read>8);assert(travel.some(x=>x>.5));
for(let k=0;k<30;k++){const s=createEnemyDefense270(0,true,k);for(let i=0;i<100;i++)stepEnemyDefense270(s,.016,{x:1.4,z:0,dx:-1.4,dz:0,distance:1.4,playerStrikeId:1,playerStrikeProgress:.2,canMove:()=>false});assert(!s.invulnerable);assert.equal(s.dodges+s.rolls,0);}
const s=createEnemyDefense270();for(let i=0;i<150;i++)stepEnemyDefense270(s,.016,{distance:1.3,playerStrikeId:1,playerStrikeProgress:.8,canMove:()=>true});assert.equal(s.dodges,0);
console.log('PASS readable enemy dodge/roll/read states, no future input, bounded movement and collision-aware defense:',counts);
