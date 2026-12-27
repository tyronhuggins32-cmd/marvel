import {MeshoptSimplifier as S} from './meshopt-simplifier271.js?v=271';
self.onmessage=async ({data:q})=>{
 try{
  await S.ready;
  if(!S.supported)throw Error('simplifier unavailable');
  const target=Math.max(3,Math.floor(q.index.length*.34/3)*3);
  const [index,error]=q.attributes?S.simplifyWithAttributes(q.index,q.position,3,q.attributes,q.stride,q.weights,null,target,.009,['LockBorder']):S.simplify(q.index,q.position,3,target,.006,['LockBorder']);
  self.postMessage({id:q.id,index,error},[index.buffer]);
 }catch{self.postMessage({id:q.id,index:null});}
};
