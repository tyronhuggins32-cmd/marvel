// Broadphase only: callers retain the original exact collision predicates.
// The source array and records remain authoritative. Movable vehicles are
// queried live, and array topology changes invalidate the static buckets.
export function createObstacleGrid276(records,cellSize=8){
 const moving=new WeakSet(),cells=new Map(),always=[],dynamic=[],seen=new Set();
 let dirty=true,length=-1,queries=0,candidates=0,linearEquivalent=0,rebuilds=0;
 const coord=v=>Math.floor(v/cellSize),key=(x,z)=>x+':'+z;
 // Intercept only this one array's topology edits, not Array.prototype.
 for(const name of ['push','pop','splice','shift','unshift','sort','reverse','fill','copyWithin']){
  const native=records[name];Object.defineProperty(records,name,{configurable:true,writable:true,value:function(...args){dirty=true;return native.apply(this,args);}});
 }
 function markMoving(record){if(record&&!moving.has(record)){moving.add(record);dirty=true;}}
 function build(){
  if(!dirty&&length===records.length)return;
  cells.clear();always.length=dynamic.length=0;length=records.length;dirty=false;rebuilds++;
  for(let i=0;i<length;i++){
   const o=records[i],entry={o,i};if(!o||moving.has(o)){dynamic.push(entry);continue;}
   const {x,z,w,d}=o;if(![x,z,w,d].every(Number.isFinite)||w<0||d<0){always.push(entry);continue;}
   const x0=coord(x-w/2),x1=coord(x+w/2),z0=coord(z-d/2),z1=coord(z+d/2);
   if((x1-x0+1)*(z1-z0+1)>144){always.push(entry);continue;}
   for(let ix=x0;ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++){const k=key(ix,iz);let bin=cells.get(k);if(!bin)cells.set(k,bin=[]);bin.push(entry);}
  }
 }
 function visit(x,z,r,test,first=false){
  build();queries++;linearEquivalent+=records.length;
  if(![x,z,r].every(Number.isFinite)||r<0||r>96){for(let i=0;i<records.length;i++){candidates++;const o=records[i];if(test(o,i)&&!first)return true;}return false;}
  const x0=coord(x-r),x1=coord(x+r),z0=coord(z-r),z1=coord(z+r);seen.clear();
  let found=false;const inspect=entry=>{if(seen.has(entry.i))return false;seen.add(entry.i);candidates++;if(test(entry.o,entry.i)){found=true;return !first;}return false;};
  for(const e of always)if(inspect(e))return true;
  for(const e of dynamic)if(inspect(e))return true;
  for(let ix=x0;ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++){const bin=cells.get(key(ix,iz));if(bin)for(const e of bin)if(inspect(e))return true;}
  return found;
 }
 return {markMoving,invalidate(){dirty=true;},
  some(x,z,r,test){return visit(x,z,r,test);},
  find(x,z,r,test){let first=Infinity,record;visit(x,z,r,(o,i)=>{if(i<first&&test(o)){first=i;record=o;}return false;},true);return record;},
  near(x,z,r){const result=[];visit(x,z,r,(o,i)=>{result.push({o,i});return false;},true);return result.sort((a,b)=>a.i-b.i).map(e=>e.o);},
  metrics:()=>({queries,candidates,linearEquivalent,rebuilds,buckets:cells.size,staticRecords:Math.max(0,length-dynamic.length),dynamic:dynamic.length})};
}
