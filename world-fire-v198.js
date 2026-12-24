import {createEnvironmentalFireVFX239} from './environment-fire-vfx239.js?v=239';
// Existing game-facing constants and contact helper are unchanged.
export const FIRE_KINDS=Object.freeze({
  vehicle:{duration:30,scale:1.12},
  prop:{duration:13,scale:.78},
  tree:{duration:24,scale:1.30},
  timber:{duration:20,scale:1.05},
  roof:{duration:23,scale:1.22},
  relay:{duration:60,scale:.84}
});
export function flameContact(T,line,target){
  if(!target?.m||!target.m.visible||!target.m.parent)return false;
  const box=new T.Box3().setFromObject(target.m);
  if(box.isEmpty())return false;
  box.expandByScalar(target.kind==='roof'?.16:.10);
  const direction=line.end.clone().sub(line.start),length=direction.length();
  if(length<.0001)return false;
  const hit=new T.Ray(line.start,direction.divideScalar(length)).intersectBox(box,new T.Vector3());
  return !!hit&&hit.distanceTo(line.start)<=length+.14;
}
export function createWorldFire(T,scene,options={}){return createEnvironmentalFireVFX239(T,scene,options);}
