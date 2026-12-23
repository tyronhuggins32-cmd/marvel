import assert from 'node:assert/strict';
import {createBenPet209,stepBenPet209,nearbyDog209,poseBenPet209} from '../ben-pet209.js';
const T=await import(process.env.THREE_MODULE_PATH || 'three');
const dog={species:'dog',g:new T.Group(),actor:{bones:[]}},cat={species:'cat',g:new T.Group()},player=new T.Group(),body=new T.Group();player.add(body);dog.g.position.set(.8,0,0);
const head=new T.Bone();head.name='dog head';head.position.set(0,.65,0);dog.g.add(head);dog.actor.bones.push(head);
const arms=[],elbows=[],wrists=[];for(const side of [-1,1]){const a=new T.Bone(),e=new T.Bone(),w=new T.Bone();a.position.set(side*.49,1.16,0);e.position.set(side*.08,-.38,0);w.position.set(0,-.326,0);body.add(a);a.add(e);e.add(w);arms.push(a);elbows.push(e);wrists.push(w);}
assert.equal(nearbyDog209(player.position,[cat,dog]),dog);
const s=createBenPet209();stepBenPet209(s,.02,{eligible:true,near:dog,request:true,player});assert.equal(s.dog,dog);assert.equal(s.side,1);
for(let i=0;i<48;i++)stepBenPet209(s,.02,{eligible:true,near:dog,player});assert(s.weight>.95);
const pose=poseBenPet209(T,s,{body,arms,elbows,wrists});assert(pose.error<.06,JSON.stringify(pose));assert.equal(s.side,1);
for(let i=0;i<60;i++)stepBenPet209(s,.02,{eligible:true,near:dog,player,cancel:true});assert.equal(s.dog,null);
dog.g.position.set(4,0,0);assert.equal(nearbyDog209(player.position,[dog]),null);
console.log('PASS contextual dog selection, reach pose, noncombat cancellation and return.');
