import assert from 'node:assert/strict';
import {measureBenLowerSkin224} from '../ben-air208.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const scene=new T.Group(),actor=new T.Group();scene.add(actor);
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.1,0,0,.1,0,0,0,.16,.2],3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute([0,0,0,0,0,0,0,0,0,0,0,0],4));g.setAttribute('skinWeight',new T.Float32BufferAttribute([1,0,0,0,1,0,0,0,1,0,0,0],4));g.computeVertexNormals();
const mesh=new T.SkinnedMesh(g,new T.MeshBasicMaterial()),bone=new T.Bone();actor.add(bone,mesh);scene.updateMatrixWorld(true);mesh.bind(new T.Skeleton([bone]));scene.updateMatrixWorld(true);
const floor=()=>({y:0});assert(Math.abs(measureBenLowerSkin224(T,mesh,floor))<1e-6);
actor.position.y=.5;actor.updateMatrixWorld(true);assert(Math.abs(measureBenLowerSkin224(T,mesh,floor)-.5)<1e-6,'child art translation is measured once');
actor.position.y=-.15;actor.updateMatrixWorld(true);assert(Math.abs(measureBenLowerSkin224(T,mesh,floor)+.15)<1e-6,'skin penetration detected');
actor.position.y-=measureBenLowerSkin224(T,mesh,floor);actor.updateMatrixWorld(true);assert(Math.abs(measureBenLowerSkin224(T,mesh,floor))<1e-6);
console.log('PASS measured skin contact and render-child correction avoid double transform');
bone.rotation.z=.42;actor.position.set(.31,.12,-.26);scene.updateMatrixWorld(true);
let expected=Infinity;for(let i=0;i<g.attributes.position.count;i++){const point=mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld);expected=Math.min(expected,point.y);}
assert(Math.abs(measureBenLowerSkin224(T,mesh,floor)-expected)<1e-6);console.log('PASS cached skin palette matches Three.js vertex transform under rotation');
