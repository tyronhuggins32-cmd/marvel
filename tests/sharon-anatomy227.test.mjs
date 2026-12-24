import assert from 'node:assert/strict';
import {sharonBodyPoint227,sharonFacePoint227,sharonHairPoint227} from '../sharon-anatomy227.js';
const waist=sharonBodyPoint227(.144,1.27,.105,0,0),hip=sharonBodyPoint227(.208,1.02,.141,0,0);
assert(waist[0]>.169&&waist[2]>.12,'waist is broader and deeper, not pinched');
assert(hip[0]>.214,'pelvis volume preserved and filled');
for(const p of [[.128,.045,-.14],[.12,.006,.085],[-.17,.072,-.05]])assert.deepEqual(sharonBodyPoint227(...p,0,1),p,'feet and sole positions unchanged');
for(const y of [.25,.35,.52,.70,.86])assert(sharonBodyPoint227(.025,y,0,0,1)[0]>0,'medial leg clearance retained');
for(let i=0;i<200;i++){
 const a=i/200*Math.PI*2,x=Math.sin(a)*.1,y=-.144+i/200*.314,z=Math.cos(a)*.10;
 assert(sharonFacePoint227(x,y,z).every(Number.isFinite));assert(sharonHairPoint227(x,y,z).every(Number.isFinite));
}
console.log('Sharon 227 rest surface: broader midsection, filled hips, exact soles, medial leg clearance, finite face/hair deformation.');
