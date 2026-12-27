// Original comic-fantasy silhouettes; the existing encounter system owns
// contact, damage, and displacement. All tracks use four authored panels
// (wind-up, release, follow-through, settle). Five different presentation
// variations have independent curves, not repeated clips at altered speed.
const freeze=Object.freeze;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const R=[0,0,0,0,0,.10,-.15,.10,0];
// pose: spine pitch, roll, squash, arm L/R, spread, forearm, knees, head
const F=[
 ['Ripple pulse',0,.38,.43,1.5,.9,[[.08,-.24,.10,.20,-.76,.27,-.96,.16,.04],[.18,.17,.14,-1.20,-.45,.22,-.33,.25,-.06],[.22,.29,.13,-.75,-.82,.36,-.46,.22,.03],R]],
 ['Crown bloom',1,.52,.62,1.8,1.15,[[.28,0,.26,-.42,-.42,.18,-1.4,.56,-.22],[-.27,.03,-.18,-2.02,-2.18,.75,-.34,.12,.18],[-.11,-.06,-.03,-1.05,-1.05,1.04,-.52,.16,.07],R]],
 ['Silhouette stretch',2,.46,.60,1.9,1.1,[[-.08,-.33,-.08,.08,-.32,.90,-.64,.18,.04],[.15,.34,-.19,-1.30,-.88,1.12,-.16,.08,.06],[.23,.17,.14,-.55,-.90,.30,-.54,.34,-.12],R]],
 ['Thunder panel',3,.60,.76,2,1.35,[[-.22,0,-.12,-1.40,-1.52,.29,-.56,.15,.17],[.43,0,.30,-.8,-.72,.44,-.28,.64,-.20],[.26,.07,.18,.26,.12,.62,-.64,.47,-.05],R]],
 ['Folded prism',4,.43,.51,1.55,.9,[[.24,.12,.22,-.72,-.61,.18,-1.14,.51,-.08],[.10,-.32,.18,-1.38,-1.02,.51,-.88,.43,.14],[.05,.19,-.10,-.58,-.83,.82,-.62,.16,-.04],R]],
 ['Rosette vortex',5,.64,.75,1.9,1.3,[[.03,.42,-.12,-.72,-1.35,1.01,-.44,.20,.15],[-.17,-.34,-.09,-1.95,-.58,.80,-.57,.17,-.18],[.13,.38,.08,-.62,-1.75,1.15,-.25,.24,.08],R]],
 ['Ink fountain',6,.72,.84,1.8,1.5,[[.38,0,.34,-.29,-.42,.24,-1.30,.66,-.2],[-.28,0,-.22,-2.4,-2.4,.36,-.42,.10,.2],[.16,.12,.14,-1.68,-1.47,.94,-.72,.31,-.06],R]],
 ['Phantom shell',7,.57,.69,1.9,1.2,[[.34,-.10,.24,-.78,-.80,.14,-1.46,.62,-.16],[.08,.05,.06,-1.02,-1.08,.56,-1.10,.38,.08],[-.14,.09,-.1,-1.8,-1.82,.78,-.47,.13,.2],R]],
 ['Scale shimmer',8,.31,.42,1.5,.8,[[.13,.10,.08,-.28,-.32,.34,-.82,.32,.1],[.31,-.29,.17,-.48,-1.16,.47,-.46,.44,-.13],[-.07,.13,-.06,-1.22,-.37,.66,-.62,.18,.08],R]],
 ['Arc coil',9,.48,.55,1.8,1.0,[[.15,.46,.09,-.12,-.72,.63,-1.05,.46,-.14],[.22,-.42,.13,-1.34,-.43,.9,-.46,.30,.19],[.07,.34,.12,-.5,-1.4,.81,-.61,.35,-.1],R]],
 ['Lunar mirror',10,.48,.58,1.65,1.05,[[-.20,.21,-.11,-1.78,-.26,.32,-.74,.16,.12],[-.06,-.26,-.09,-.35,-1.82,.68,-.31,.20,-.08],[.13,.03,.08,-1.56,-1.2,.74,-.48,.23,.03],R]],
 ['Frill fan',11,.52,.63,1.9,1.2,[[.02,0,.12,-.18,-.24,.56,-.92,.34,-.12],[-.28,0,-.13,-1.74,-1.89,1.21,-.26,.13,.22],[.03,.18,.12,-.85,-.54,1.07,-.52,.35,-.08],R]],
 ['Scarlet star',12,.36,.45,1.5,.9,[[-.08,-.14,.02,-.81,.24,.60,-.79,.15,.05],[.14,.21,.13,-.45,-1.42,.29,-.40,.34,-.14],[-.02,-.26,.02,-1.2,-.32,.82,-.62,.20,.12],R]],
 ['Comet spiral',13,.58,.67,1.85,1.25,[[.09,.42,-.08,-.50,-1.15,1.00,-.73,.22,.11],[.32,-.39,.18,-1.84,-.42,.75,-.43,.45,-.21],[.11,.18,.02,-1.04,-1.28,.34,-.61,.25,.04],R]],
 ['Halo eclipse',14,.66,.79,2,1.4,[[.21,-.09,.25,-.60,-.64,.16,-1.38,.60,-.19],[-.24,0,-.20,-2.25,-2.25,.63,-.39,.06,.20],[.09,.04,.08,-1.25,-1.32,1.12,-.31,.25,-.08],R]]
];
// All families receive a distinct narrative title per character, and character
// specific silhouette bias. The four original form identities remain first.
const P=[
 ['Azure', .06,0,.08, .06,.9,1.0],
 ['Violet', .16,.04,.12, .18,1.1,.85],
 ['Olive', .13,-.035,-.02, .04,.90,1.14],
 ['Crimson', -.04,.06,-.07, .15,.92,1.03],
 ['Violet Skrull', -.015,.03,-.04, .06,1.00,.96],
 ['Amber Skrull', .03,-.03,.06, .09,1.11,.88],
 ['Azure Skrull', -.025,-.06,-.035, .03,.88,1.15]
];
const V=['Classic panel','Reverse echo','Double silhouette','Low bloom','High flare'];
const mix=(a,b,t)=>a+(b-a)*t;
function mirror(p){const q=[...p];q[1]*=-1;[q[3],q[4]]=[q[4],q[3]];q[8]*=-1;return q;}
function shifted(p,kind,stage){
 const q=[...p],factor=stage===0?.65:stage===1?1:.55;
 q[0]+=kind[1]*factor;q[1]+=kind[2]*factor;q[2]=clamp(q[2]+kind[3]*factor,-.28,.39);
 q[5]=clamp(q[5]+kind[4]*factor,.1,1.25);
 q[7]=clamp(q[7]*kind[5],.04,.74);
 q[3]=clamp(q[3]*kind[6],-2.5,.45);q[4]=clamp(q[4]*kind[6],-2.5,.45);
 return q;
}
function panels(source,variant,profile){
 const [a,b,c]=source.map((p,i)=>shifted(p,profile,i));
 if(variant===0)return [[0,R],[.23,a],[.47,b],[.70,c],[1,R]];
 if(variant===1){const wind=mirror(a),release=mirror(b),follow=mirror(c);wind[1]=clamp(wind[1]-.14,-.5,.5);wind[3]=clamp(wind[3]-.35,-2.5,.45);wind[4]=.10;release[1]=clamp(release[1]+.26,-.5,.5);release[3]=clamp(release[3]+.77,-2.5,.45);release[4]=clamp(release[4]-.35,-2.5,.45);release[5]=clamp(release[5]+.18,.10,1.25);follow[1]*=-.5;return [[0,R],[.20,wind],[.43,release],[.64,follow],[.81,[.03,b[1]*.2,.06,-.32,-.52,.46,-.44,.17,.02]],[1,R]];}
 if(variant===2)return [[0,R],[.16,a],[.32,mirror(b)],[.44,[.10,0,.13,-.57,-.57,.18,-1.04,.32,-.05]],[.60,b],[.78,c],[1,R]];
 if(variant===3){const low=[...a];low[0]=.39;low[2]=.33;low[7]=.72;low[3]=-.3;low[4]=-.43;const surge=[...b];surge[0]=clamp(b[0]+.26,-.3,.5);surge[7]=.56;surge[2]=.24;return [[0,R],[.22,low],[.48,surge],[.73,[...c.slice(0,7),.52,c[8]]],[1,R]];}
 const high=[...a];high[0]=-.24;high[2]=-.18;high[3]=clamp(a[3]-.8,-2.5,.45);high[4]=clamp(a[4]-.65,-2.5,.45);high[7]=.06;const flare=[...b];flare[5]=1.18;flare[3]=clamp(b[3]-.35,-2.5,.45);flare[4]=clamp(b[4]-.42,-2.5,.45);flare[8]=.23;return [[0,R],[.24,high],[.50,flare],[.69,mirror(c)],[1,R]];
}
const catalogs=P.map((profile,type)=>freeze(F.flatMap(([name,fx,wind,recover,range,power,frames],family)=>V.map((v,variation)=>freeze({
 name:profile[0]+' · '+name+' / '+v,style:'270-'+type+'-'+family+'-'+variation,family,variation,wind:clamp(wind*[1,.94,1.1,1.08,1.04][variation],.28,.78),recover:clamp(recover*[1,1,.98,1.04,1.05][variation],.36,.85),range,power,side:variation===1?-1:1,fx,track:freeze(panels(frames,variation,profile).map(([t,p])=>freeze([t,freeze([...p])])))
})))));
export function enemyAttackCatalog270(mutant,kind){let type=mutant?clamp(kind|0,0,3):4+clamp(kind|0,0,2);return catalogs[type].slice();}
export function sampleEnemyAttack270(c,phase){
 if(!c?.track)return null;phase=clamp(phase);const f=c.track;let j=1;while(j<f.length-1&&phase>f[j][0])j++;const [t,a]=f[j-1],[u,b]=f[j];let s=clamp((phase-t)/(u-t));s=s*s*(3-2*s);return [...a.map((v,k)=>mix(v,b[k],s)),c.fx];
}
export function chooseEnemyAttack270(e,d){
 const all=enemyAttackCatalog270(e.mutant,e.kind);if(!all.some(x=>x.range>=d))return null;
 // Rotate families before cycling variants to avoid five nearly related
 // attacks in succession. Coprime permutation visits all 75 at close range.
 const n=((e.nextComicClip??e.clipIndex??0)%75+75)%75;
 for(let i=0;i<75;i++){const index=((n+i)*11)%75,q=all[index];if(q.range>=d&&q.style!==e.clip?.style){e.nextComicClip=(n+i+1)%75;return q;}}
 return all.find(q=>q.range>=d)||null;
}
