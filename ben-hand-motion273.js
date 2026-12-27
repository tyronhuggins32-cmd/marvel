// Authored comic hand acting in normalized display time. The fingers
// gather before the pose's impact panel, stay closed, and release in order.
// This module has no game contact, input, or damage logic.
const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
// Three broad stone fingers + opposing thumb. Each row is independently
// sculpted proximal/middle/distal flex, not a single fist scale.
const open=[
 [-.105,-.17,-.10],[-.085,-.15,-.095],[-.155,-.23,-.135],[-.16,-.15,-.08]
];
const closed=[
 [-1.04,-1.34,-.66],[-1.13,-1.24,-.70],[-1.15,-1.22,-.71],[-.50,.10,-.28]
];
export function sampleBenHand273(t,side=1,kind=5,primary=true){
 t=clamp(t);const sign=side<0?-1:1;
 const sweep=kind===3||kind===4;
 const active=primary&&!sweep;
 // Small timing offsets create a gathering silhouette instead of all four
 // digits instantly curling together. Hold through the full contact panel.
 const gather=active?[.025,.040,.055,.095]:[.045,.065,.080,.13];
 const release=active?[.75,.73,.71,.685]:[.70,.68,.66,.64];
 const factors=gather.map((a,i)=>ease((t-a)/(.235-a))*(1-ease((t-release[i])/(1-release[i]))));
 const flex=factors.map((f,i)=>open[i].map((v,j)=>mix(v,closed[i][j],sweep?0:primary?f:f*.48)));
 const squeeze=active?Math.min(...factors):sweep?0:Math.min(...factors)*.48;
 const spread=sweep?.032:.035*(1-squeeze);
 const thumb=factors[3]*(primary?1:.48)*(sweep?0:1);
 const wristEnvelope=ease(t/.22)*(1-ease((t-.68)/.32));
 // Palette-space wrist twist creates an intentional, aligned knuckle face
 // on the extended silhouette. The forearm shares the axial motion.
 const rollByKind=[0,0,0,.58,.58,.20,.12,-.21,-.49,.36,-.06,-.39,.14,-.10,.15];
 const roll=-(sign)*(1.05*(1-wristEnvelope)+(rollByKind[kind]??.16)*wristEnvelope);
 return {flex,squeeze,spread,thumb,roll,wristEnvelope};
}
