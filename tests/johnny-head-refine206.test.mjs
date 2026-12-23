import assert from 'node:assert/strict';
import {refineJohnnyHead206} from '../johnny-head-refine206.js';
function geometry(points){
 const a=new Float32Array(points.flat()),p={count:points.length,getX(i){return a[i*3]},getY(i){return a[i*3+1]},getZ(i){return a[i*3+2]},setXYZ(i,x,y,z){a.set([x,y,z],i*3)}};
 return {attributes:{position:p},userData:{},computeVertexNormals(){},computeBoundingBox(){},computeBoundingSphere(){}};
}
const face=geometry([[0,-.029,.118],[.063,-.026,.092],[.075,-.098,.068],[0,-.121,.077],[.042,.02,.115],[.084,.074,.05]]);
const eyes=geometry([[.042,.02,.117],[.042,.02,.115]]);
const hair=geometry([[-.039,.124,.107],[.095,.004,.02],[-.065,-.03,-.04]]);
const beforeEyes=eyes.attributes.position.getZ(0)-eyes.attributes.position.getZ(1);
const metrics=refineJohnnyHead206({},face,eyes,hair);
assert.equal(metrics.face.vertices,6);assert(metrics.face.moved>0);assert(metrics.hair.moved>0);
assert(face.attributes.position.getZ(0)>.118,'nose tip projects');
assert(face.attributes.position.getX(2)<.075,'jaw taper narrows');
assert(face.attributes.position.getZ(3)>.077,'chin structure projects');
assert.equal(eyes.attributes.position.getZ(0)-eyes.attributes.position.getZ(1),beforeEyes,'eye clearance remains invariant for equal x/y');
assert(hair.attributes.position.getZ(0)>.107,'front sweep becomes layered');
assert.throws(()=>refineJohnnyHead206({},face,eyes,hair),/already applied/);
console.log('PASS: Johnny face silhouette, nose, jaw, chin, eye clearance, swept fringe and duplicate guard');
