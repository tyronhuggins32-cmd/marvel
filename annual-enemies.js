import {enemyAttackCatalog270,chooseEnemyAttack270,sampleEnemyAttack270} from './enemy-attack-library270.js?v=270';
import {bindCreatureSkeleton268} from './npc-skeleton268.js?v=268';
import {refineNpcSurfaces267,applyNpcMaterial267} from './npc-fidelity267.js?v=267';
// Annual 17 pp. 29–30 (Skrulls), 31–36 (transformed residents).
// Original comic-inspired, articulated visual assets; no comic scans are bundled.
// Effects are presentation only. No physics, movement, target or health mutations.
import {sampleFoot, solveLeg} from './motion-quality.js?v=215';

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const pi=Math.PI;

// Each row has an ordinary cartoon move followed by three distinct fantasy
// animations. Legacy timing and scalar envelopes are retained. They do not
// confer additional collision shapes or range beyond the existing game system.
function clip(name,style,wind,recover,range,power,side=0) {
 return Object.freeze({name,style,wind,recover,range,power,side});
}
const creatures=[
 [
  clip('Blue ripple','ripple',.38,.43,1.5,.9),
  clip('Tidal bloom','bloom',.55,.64,1.8,1.2),
  clip('Elastic silhouette','stretch',.47,.60,1.9,1.1),
  clip('Thunder panel','stamp',.62,.77,2.0,1.35)
 ],[
  clip('Violet fold','fold',.43,.52,1.55,.9),
  clip('Vortex rosette','vortex',.65,.77,1.9,1.3),
  clip('Ink eruption','ink',.78,.85,1.8,1.6),
  clip('Phantom shell','shell',.58,.69,1.9,1.2)
 ],[
  clip('Scale ripple','scale',.30,.40,1.5,.8),
  clip('Coiling illusion','coil',.48,.55,1.8,1.0),
  clip('Emerald shimmer','shimmer',.45,.58,1.65,1.1),
  clip('Frill flare','frill',.52,.62,1.9,1.2)
 ],[
  clip('Scarlet shimmer','scarlet',.34,.43,1.5,.9),
  clip('Crimson silhouette','crimson',.48,.60,1.75,1.1),
  clip('Ruby fan','ruby',.52,.64,1.85,1.2),
  clip('Winged ink bloom','wingInk',.60,.73,1.9,1.25)
 ]
];
const skrulls=[
 [
  clip('Cosmic pulse','pulse',.35,.45,1.5,.9),
  clip('Prismatic echo','prism',.46,.58,1.75,1.1),
  clip('Violet starburst','star',.54,.63,1.9,1.2),
  clip('Floating sigil','sigil',.60,.72,1.85,1.25)
 ],[
  clip('Amber pulse','amber',.44,.53,1.55,.9),
  clip('Celestial halo','halo',.61,.71,1.9,1.24),
  clip('Bronze comet','comet',.62,.74,1.8,1.3),
  clip('Solar panel','solar',.70,.80,2.0,1.5)
 ],[
  clip('Azure pulse','azure',.28,.36,1.5,.8),
  clip('Moon mirror','mirror',.45,.55,1.75,1.0),
  clip('Blue constellation','constellation',.52,.60,1.8,1.1),
  clip('Holographic fan','fan',.43,.54,1.65,1.0)
 ]
];
export function annualEnemyKindCount(mutant){return (mutant?creatures:skrulls).length}
export function enemyComicClips(mutant,kind){return enemyAttackCatalog270(mutant,kind);}
export function chooseAnnualEnemyClip(e,d){return chooseEnemyAttack270(e,d);}

function material(T,c,roughness=.79){return new T.MeshStandardMaterial({color:c,roughness,vertexColors:true})}
function comicSkin(T,c){
 const m=material(T,c,.87);
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vComicLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvComicLocal=position;');
  shader.fragmentShader='varying vec3 vComicLocal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float inkShadow=1.0-smoothstep(.36,.70,vColor.r);
  float lineA=1.0-smoothstep(.18,.42,abs(sin(vComicLocal.y*167.0+vComicLocal.x*32.0+vComicLocal.z*19.0)));
  float lineB=1.0-smoothstep(.17,.37,abs(sin(vComicLocal.y*117.0-vComicLocal.x*67.0+vComicLocal.z*29.0)));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.012,.026),clamp(inkShadow*(.42*lineA+.20*lineB),0.,.7));`);
 };
 m.customProgramCacheKey=()=> 'annual17-character-ink-v173';return m;
}
function solid(T,c,roughness=.75){return new T.MeshStandardMaterial({color:c,roughness})}
function loft(T,root,profile,mat,{detail=32,fold=0,grain=0,scales=false}={}){
 const pos=[],idx=[],colors=[],uv=[],n=detail,m=(profile.length-1)*4+1;
 const sample=(i,k,f)=>{const a=profile[Math.max(0,i-1)][k]??0,b=profile[i][k]??0,c=profile[i+1][k]??0,d=profile[Math.min(profile.length-1,i+2)][k]??0;return .5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f*f*f)}
 for(let i=0;i<m;i++){
  const q=i/(m-1)*(profile.length-1),i0=Math.min(profile.length-2,Math.floor(q)),f=q-i0;
  const y=sample(i0,0,f),rx=Math.max(.002,sample(i0,1,f)),rz=Math.max(.002,sample(i0,2,f)),cx=sample(i0,3,f),cz=sample(i0,4,f);
  for(let j=0;j<=n;j++){
   const a=j/n*2*pi,s=Math.sin(a),c=Math.cos(a),t=i/(m-1);
   const ribs=(Math.cos(y*39+Math.cos(a*2)*3)+Math.cos(y*19+Math.sin(a*4)*2))*.5;
   const diamond=Math.cos(a*9+y*22)*Math.cos(a*9-y*22);
   const taper=Math.min(1,t*8,(1-t)*8),texture=fold*Math.sin(y*27+Math.sin(a*5)*2)*taper+grain*diamond;
   pos.push(cx+s*rx*(1+texture),y,cz+c*rz*(1+texture));uv.push(j/n,t);
   // Graphic black undersides and crosshatched creases, following rounded comic volumes.
   const sideInk=fold>0?Math.pow(Math.max(0,-Math.cos(a+.76)),1.25)*.65:0;
   const foldInk=fold>0?.23*Math.pow(Math.max(0,-ribs),3)*taper:0;
   const shade=clamp(.96+.08*c-sideInk-foldInk-(scales?.31*Math.pow(Math.abs(diamond),3):0)-grain*.3*Math.cos(y*89+a*23),.09,1.13);
   colors.push(shade,shade,shade);
   if(i<m-1&&j<n){const a=i*(n+1)+j,b=a+n+1;idx.push(a,a+1,b,a+1,b+1,b)}
  }
 }
 // Capped, degenerate-free ends are covered inside adjacent joint shells.
 for(const end of [0,m-1]){
  const ring=end*(n+1),center=pos.length/3,idxY=pos[(ring)*3+1];
  let cx=0,cz=0,sh=0;for(let j=0;j<n;j++){const a=(ring+j)*3;cx+=pos[a];cz+=pos[a+2];sh+=colors[a]}
  pos.push(cx/n,idxY,cz/n);uv.push(.5,end/(m-1));colors.push(sh/n,sh/n,sh/n);
  for(let j=0;j<n;j++){const a=ring+j,b=ring+j+1;if(end===0)idx.push(center,b,a);else idx.push(center,a,b)}
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(idx);geometry.computeVertexNormals();
 const normals=geometry.attributes.normal;
 for(let i=0;i<m;i++){const a=i*(n+1),b=a+n,x=(normals.getX(a)+normals.getX(b))*.5,y=(normals.getY(a)+normals.getY(b))*.5,z=(normals.getZ(a)+normals.getZ(b))*.5,mag=Math.hypot(x,y,z)||1;normals.setXYZ(a,x/mag,y/mag,z/mag);normals.setXYZ(b,x/mag,y/mag,z/mag)}
 normals.needsUpdate=true;
 const o=new T.Mesh(geometry,mat);o.castShadow=true;o.receiveShadow=true;o.userData.sculptedSurface=true;root.add(o);
 // A thin black back-face contour follows the authored silhouette, not the
 // underlying animation or collision shape. It stays attached to its joint.
 if(fold>0&&detail>=30){
   const g=geometry.clone(),p=g.attributes.position,norm=g.attributes.normal;
   for(let j=0;j<p.count;j++)p.setXYZ(j,p.getX(j)+norm.getX(j)*.0035,p.getY(j)+norm.getY(j)*.0035,p.getZ(j)+norm.getZ(j)*.0035);
   const outline=new T.Mesh(g,new T.MeshBasicMaterial({color:0x16101e,side:T.BackSide}));outline.userData.sculptedSurface=true;outline.raycast=()=>{};outline.castShadow=false;outline.name='annual17 drawn outline';o.add(outline)
 }
 return o;
}
function mesh(T,root,geo,mat,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;root.add(o);return o}
function ell(T,root,mat,x,y,z,sx,sy,sz){const g=new T.SphereGeometry(1,24,16);if(mat.vertexColors){const colors=new Float32Array(g.attributes.position.count*3).fill(1);g.setAttribute('color',new T.BufferAttribute(colors,3))}return mesh(T,root,g,mat,x,y,z,sx,sy,sz)}
function line(T,root,mat,points,rad=.008){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const o=mesh(T,root,new T.TubeGeometry(curve,18,rad,5,false),mat);return o}
function joint(T,root,x,y,z){let g=new T.Bone();g.position.set(x,y,z);root.add(g);return g}
function profile(T,root,mat,rings,kind,detail=32){return loft(T,root,rings,mat,{detail,fold:kind===0?.028:kind===1?.023:.013,grain:kind===2?.017:.008,scales:kind===2})}

function makeMutant(T,body,kind){
 const palette=[0x087db4,0x78117b,0xa9b96b],dark=[0x122436,0x30112f,0x3b4f2f],highlight=[0x229bd6,0x952c9f,0xc4d28b];
 const skin=comicSkin(T,palette[kind]),ink=solid(T,dark[kind]),lit=solid(T,highlight[kind]),ivory=solid(T,0xe0dab1),mouth=solid(T,0x231a26),eye=solid(T,0xe8dabb);
 const h=kind===0?1.57:kind===1?1.49:1.45;
 const s=kind===0?.43:kind===1?.46:.32;
 const scale=kind===0?[1.17,1.18,1.14]:kind===1?[1.21,1.10,1.19]:[1.02,1.04,1.02];
 const torso=[
  [[.69,.19,.16],[.80,.31,.23],[.96,.30,.22],[1.12,.40,.27],[1.34,.50,.30],[1.47,.48,.28],[1.54,.42,.25],[1.62,.29,.22],[1.67,.17,.16],[1.70,.015,.015]],
  [[.64,.18,.16],[.77,.30,.23],[.93,.34,.27],[1.08,.46,.34],[1.27,.58,.41],[1.44,.55,.37,0,-.04],[1.54,.44,.31,0,-.08],[1.61,.31,.23,0,-.08],[1.65,.17,.13,0,-.07],[1.67,.015,.015,0,-.05]],
  [[.72,.16,.15],[.87,.26,.22],[1.03,.29,.25],[1.20,.34,.29],[1.38,.39,.29],[1.51,.32,.24],[1.58,.24,.185],[1.63,.12,.13],[1.65,.02,.03]]
 ][kind];
 profile(T,body,skin,torso,kind,44);
 const head=joint(T,body,0,kind===1?1.33:kind===0?1.65:1.52,kind===1?.19:0),features=[];
 if(kind===0){
   const headRings=[[-.16,.11,.12],[-.07,.19,.19],[.08,.237,.24],[.24,.245,.2],[.34,.19,.15],[.41,.10,.085],[.44,.01,.01]];
   profile(T,head,skin,headRings,kind,40);
   // Expression is an exaggerated inky comic mouth under a low, furrowed brow.
   // Page 36 has a broad ink-black mouth opening, not a sphere attached
   // to the head. Follow the curved facial loft exactly with an inset-color patch.
   const sample=(i,k,f)=>{const a=headRings[Math.max(0,i-1)][k],b=headRings[i][k],c=headRings[i+1][k],d=headRings[Math.min(headRings.length-1,i+2)][k];return .5*(2*b+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f*f*f)};
   const surface=(x,y)=>{
    let lo=0,hi=headRings.length-1;
    for(let q=0;q<12;q++){const u=(lo+hi)/2,i=Math.min(headRings.length-2,Math.floor(u));if(sample(i,0,u-i)>y)hi=u;else lo=u}
    const u=(lo+hi)/2,i=Math.min(headRings.length-2,Math.floor(u)),f=u-i,rx=sample(i,1,f),rz=sample(i,2,f),angle=Math.asin(clamp(x/rx,-.97,.97)),t=u/(headRings.length-1);
    const taper=Math.min(1,t*8,(1-t)*8),diamond=Math.cos(angle*9+y*22)*Math.cos(angle*9-y*22),d=.028*Math.sin(y*27+Math.sin(angle*5)*2)*taper+.008*diamond;
    return Math.cos(angle)*rz*(1+d)+.010;
   };
   const verts=[],cols=[],faces=[],segments=52,rows=8;
   for(let row=0;row<=rows;row++)for(let j=0;j<=segments;j++){
     const theta=j/segments*pi*2,r=Math.max(.0002,row/rows),sx=Math.cos(theta),sy=Math.sin(theta);
     const x=.157*sx*r*(1+.035*Math.cos(theta*3)),y=.022+.158*sy*r;
     verts.push(x,y,surface(x,y));
     // Deep black center and slightly blue rim like the comic hatching.
     let v=smooth((r-.78)/.22);cols.push(.018+.011*v,.009+.060*v,.015+.095*v);
     if(row<rows&&j<segments){const a=row*(segments+1)+j,b=a+segments+1;faces.push(a,b,a+1,a+1,b,b+1)}
   }
   const patchGeometry=new T.BufferGeometry();patchGeometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));patchGeometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));patchGeometry.setIndex(faces);patchGeometry.computeVertexNormals();
   const patch=mesh(T,head,patchGeometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));patch.userData.sculptedSurface=true;
   for(const side of [-1,1]){
    line(T,head,ink,[[side*.145,.16,surface(side*.145,.16)],[side*.182,.04,surface(side*.182,.04)],[side*.128,-.12,surface(side*.128,-.12)]],.008);
    line(T,head,ink,[[side*.162,.137,surface(side*.162,.137)],[side*.202,.082,surface(side*.202,.082)],[side*.181,-.035,surface(side*.181,-.035)]],.005);
   }
   for(const sign of [-1,1]){
     const brow=ell(T,head,skin,sign*.101,.254,.183,.095,.037,.040);brow.rotation.z=sign*.20;
     const socket=ell(T,head,ink,sign*.103,.202,.209,.056,.026,.023);socket.rotation.z=sign*.14;
     const pupil=ell(T,head,eye,sign*.103,.205,.228,.019,.011,.008);features.push(pupil);
     line(T,head,ink,[[sign*.04,.29,.2],[sign*.105,.315,.191],[sign*.17,.29,.161]],.009);
     line(T,head,ink,[[sign*.18,.21,.147],[sign*.205,.10,.172],[sign*.19,-.025,.145]],.011);
   }
   ell(T,head,skin,0,.192,.209,.039,.027,.033);
 }else if(kind===1){
   // Purple hulking resident: the pale rosette on its low sloping head is
   // the characteristic near-eyeless motif in the Annual 17 page 34 panel.
   profile(T,head,skin,[[-.15,.17,.13],[0,.26,.21],[.16,.29,.22],[.28,.22,.18],[.34,.09,.08],[.36,.01,.01]],kind,40);
   const rosette=joint(T,head,0,.045,.258);rosette.rotation.x=.13;
   ell(T,rosette,ink,0,0,.01,.13,.128,.045);
   ell(T,rosette,ivory,0,0,.043,.109,.104,.018);
   ell(T,rosette,mouth,0,0,.056,.072,.070,.012);
   for(let i=0;i<26;i++){
    const a=i*pi/13,jitter=.005*Math.sin(i*4.81),p=ell(T,rosette,ivory,Math.cos(a)*(.078+jitter),Math.sin(a)*(.079+jitter),.068,.008,.020,.006);p.rotation.z=a-pi/2;
   }
   features.push(rosette);
   for(const side of [-1,1]){
     line(T,head,ink,[[side*.16,.27,.14],[side*.22,.19,.188],[side*.22,.085,.199],[side*.16,-.04,.145]],.012);
     line(T,body,ink,[[side*.25,1.57,.18],[side*.36,1.46,.27],[side*.40,1.28,.32],[side*.31,1.15,.29]],.012)
   }
 }else{
   profile(T,head,skin,[[-.15,.10,.13],[0,.16,.23,0,.10],[.08,.19,.33,0,.20],[.135,.178,.35,0,.20],[.19,.155,.24,0,.11],[.26,.15,.15,0,-.01],[.29,.075,.085,0,-.035],[.306,.008,.012,0,-.035]],kind,44);
   const jaw=joint(T,head,0,-.045,.06);
   profile(T,jaw,skin,[[-.06,.035,.20,0,.21],[-.025,.10,.28,0,.21],[.02,.14,.29,0,.20],[.052,.17,.18,0,.11],[.077,.14,.08,0,.02]],kind,32);
   for(const side of [-1,1]){
    line(T,head,ink,[[side*.14,.035,.19],[side*.17,.054,.32],[side*.14,.06,.43],[side*.04,.065,.52]],.011);
    ell(T,head,ink,side*.131,.195,.16,.073,.033,.029);
    ell(T,head,eye,side*.137,.199,.186,.042,.021,.014);
    ell(T,head,ink,side*.137,.199,.198,.012,.018,.007);
    ell(T,head,ink,side*.073,.135,.506,.018,.013,.01);
   }
   for(const side of [-1,1]){
     line(T,head,ink,[[side*.107,.225,.12],[side*.151,.202,.20],[side*.174,.145,.275]],.011);
     line(T,head,ink,[[side*.15,.145,.285],[side*.159,.127,.355],[side*.143,.113,.41]],.008);
     line(T,head,ink,[[side*.12,.12,.373],[side*.09,.106,.445],[side*.025,.10,.48]],.009);
     for(let j=0;j<3;j++)line(T,body,ink,[[side*.09,1.18+j*.09,.268],[side*.18,1.15+j*.09,.24],[side*.27,1.19+j*.09,.196]],.008);
   }
   features.push(jaw);
 }
 // Shoulder masses and side fluting add the drawn contours without making
 // floating primitives. They overlap the articulated upper arm shell.
 for(const side of [-1,1]){
   const yo=kind===1?1.40:1.38;
   line(T,body,ink,[[side*.14,yo+.11,.21],[side*.27,yo+.01,.26],[side*.35,yo-.12,.245]],.009);
   for(let n=0;n<3;n++){
    let y=1.07+n*.075;line(T,body,ink,[[side*.035,y,.265],[side*.155,y-.02,.248],[side*.23,y+.018,.22]],.007)
   }
 }
 const arms=[],forearms=[],legs=[],knees=[];
 for(const side of [-1,1]){
  const a=joint(T,body,side*s,h-.105,0),fa=joint(T,a,0,kind===1?-.40:-.35,0),l=joint(T,body,side*(kind===1?.19:.15),.80,0),k=joint(T,l,0,-.39,0);
  const w=kind===0?1.24:kind===1?1.45:1.0,len=kind===1?1.17:1;
  profile(T,a,skin,[[-.405*len,.09*w,.085*w],[-.29*len,.135*w,.115*w],[-.14*len,.17*w,.14*w],[.01,.175*w,.16*w],[.085,.13*w,.115*w],[.14,.05*w,.05*w],[.15,.01*w,.01*w]],kind);
  profile(T,fa,skin,[[-.34*len,.095*w,.08*w],[-.25*len,.14*w,.125*w],[-.09*len,.135*w,.125*w],[.06,.10*w,.10*w]],kind);
  // Connected hand volume and short rounded fantasy digits.
  profile(T,fa,skin,[[-.48*len,.095*w,.06*w,0,.022],[-.40*len,.125*w,.095*w],[-.31*len,.092*w,.09*w]],kind,24);
  for(let d=0;d<4;d++){
    const finger=joint(T,fa,(d-1.5)*.058*w,-.43*len,.025),fl=(kind===1?.20:kind===0?.17:.14)*(1-.10*Math.abs(d-1));
    finger.rotation.z=(d-1.5)*.22;
    profile(T,finger,skin,[[-fl,.010*w,.013*w,0,.045],[-fl*.76,.023*w,.025*w,0,.029],[-fl*.41,.037*w,.032*w,0,.012],[-.032,.039*w,.042*w],[.025,.042*w,.044*w]],kind,18);
  }
  profile(T,l,skin,[[-.46,.10*w,.09*w],[-.33,.13*w,.12*w],[-.13,.16*w,.14*w],[.02,.14*w,.13*w],[.075,.095*w,.1*w]],kind);
  profile(T,k,skin,[[-.41,.085*w,.09*w],[-.28,.11*w,.12*w],[-.11,.125*w,.115*w],[.05,.09*w,.09*w]],kind);
  profile(T,k,skin,[[-.43,.10*w,.16*w,0,.08],[-.40,.12*w,.17*w,0,.07],[-.31,.09*w,.10*w]],kind,24);
  // Sculpted furrow curves anchored to upper and lower limb.
  for(let n=0;n<5;n++){
   let y=-.04-n*.052,rr=(.135-.006*n)*w;
   line(T,a,ink,[[side*.10*w,y+.035,.065*w],[side*.07*w,y+.012,rr],[side*.017*w,y-.02,rr]],.006);
   const z=(.116-.009*n)*w;
   line(T,fa,ink,[[side*.075*w,y+.02,z*.62],[side*.052*w,y,z],[.014*side*w,y-.018,z*.95]],.006)
  }
  a.rotation.z=side*(kind===1?.14:.08);arms.push(a);forearms.push(fa);legs.push(l);knees.push(k);
 }
 let tail=null,frills=[];
 if(kind===2){
   tail=joint(T,body,0,.80,-.125);
   // Curved tail loft along its own axis. The local Y axis points backward.
   const shell=joint(T,tail,0,0,0);shell.rotation.x=-pi/2;
   profile(T,shell,skin,[[0,.14,.15],[.26,.12,.13],[.53,.095,.1,0,.045],[.80,.065,.068,0,.12],[1.02,.03,.035,0,.19],[1.15,.004,.004,0,.22]],kind,26);
   for(const side of [-1,1]){
     const fin=joint(T,head,side*.145,.13,-.025);fin.rotation.z=-side*.55;
     loft(T,fin,[[0,.07,.07],[.09,.059,.052,side*.02,-.02],[.18,.035,.035,side*.05,-.02],[.245,.005,.008,side*.07,-.035]],skin,{detail:20,scales:true});
     frills.push(fin);
   }
   for(let n=0;n<5;n++){
    const y=.95+n*.105,plate=joint(T,body,0,y,-.21-(n===2?.07:0));plate.rotation.x=-.7;
    loft(T,plate,[[0,.12,.07],[.07,.10,.06],[.15,.045,.02],[.205,.003,.004]],lit,{detail:18});frills.push(plate);
   }
 }
 return {arms,forearms,legs,knees,head,features,tail,frills,scale,color:palette[kind],ink:dark[kind],light:highlight[kind]};
}

// The crimson creature repeats in p32 top-right and p33 top-left.
// Its swept dorsal membranes/pointed head and narrow red-black silhouette
// visually distinguish it from the three heavy transformed residents.
// This is only an articulated costume shape: no aerial movement or collision changes.
function makeCrimson(T,body){
 const skin=comicSkin(T,0xc9212a),ink=solid(T,0x35121c),red=solid(T,0xd92531),dark=solid(T,0x481522),eye=solid(T,0xdac8aa);
 const kind=3;
 profile(T,body,skin,[[.72,.10,.12],[.84,.20,.17],[.98,.15,.145],[1.13,.22,.18],[1.27,.30,.20],[1.40,.28,.20],[1.49,.19,.16],[1.57,.10,.08],[1.61,.012,.012]],kind,42);
 const head=joint(T,body,0,1.52,.05);
 profile(T,head,skin,[[-.10,.07,.09,0,.04],[.015,.13,.145,0,.08],[.14,.15,.17,0,.04],[.23,.12,.13,0,-.015],[.29,.08,.18,0,-.09],[.32,.005,.015,0,-.21]],kind,40);
 for(const side of [-1,1]){
   const fin=joint(T,head,side*.115,.18,-.005);fin.rotation.z=-side*.87;fin.rotation.x=-.45;
   profile(T,fin,skin,[[0,.046,.055],[.13,.044,.052,side*.015,-.04],[.22,.030,.04,side*.02,-.085],[.33,.005,.008,side*.025,-.15]],kind,24);
   ell(T,head,ink,side*.078,.117,.169,.049,.024,.02).rotation.z=side*.3;
   ell(T,head,eye,side*.078,.119,.185,.023,.009,.007).rotation.z=side*.3;
   line(T,head,ink,[[side*.035,.045,.18],[side*.093,.04,.163],[side*.124,.083,.119]],.007);
   for(let j=0;j<4;j++){const y=.99+j*.09;line(T,body,ink,[[side*.023,y,.176],[side*.102,y+.025,.171],[side*.18,y+.062,.125]],.007);}
 }
 // Swept red and dark membrane silhouette. A custom double-sided shape
 // avoids a generic feathered animal wing. Ribs remain attached to fin joints.
 const wings=[],frills=[];
 for(const side of [-1,1]){
   const pivot=joint(T,body,side*.19,1.38,-.08);pivot.rotation.y=side*.68;pivot.rotation.z=-side*.31;
   const coords=[[0,0,0],[.18,.22,-.03],[.44,.34,-.10],[.76,.30,-.19],[.90,.12,-.26],[.70,.03,-.23],[.67,-.12,-.25],[.48,-.08,-.19],[.45,-.24,-.20],[.24,-.24,-.10],[.23,-.40,-.08],[.08,-.18,0]];
   // A center-fan surface follows the crescent outline; color bands darken
   // lower panels to match the black ink undersides of the drawings.
   const pos=[side*.29,-.005,-.10],color=[.62,.31,.38],idx=[];
   for(let i=0;i<coords.length;i++){const [x,y,z]=coords[i];pos.push(side*x,y,z);let v=i<=4?.88:i%2?.24:.48;color.push(v,v*.45,v*.50);idx.push(0,i+1,(i+1)%coords.length+1)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(idx);g.computeVertexNormals();
   const wm=new T.MeshStandardMaterial({color:0xb9212b,roughness:.9,vertexColors:true,side:T.DoubleSide});const wing=mesh(T,pivot,g,wm);wing.userData.sculptedSurface=true;
   line(T,pivot,red,coords.slice(0,5).map(([x,y,z])=>[side*x,y,z]),.012);
   for(const j of [4,6,8,10]){const [x,y,z]=coords[j];line(T,pivot,dark,[[0,0,0],[side*x*.57,y*.40+.075,z*.55],[side*x,y,z]],.009)}
   wings.push(pivot);
 }
 const arms=[],forearms=[],legs=[],knees=[];
 for(const side of [-1,1]){
   const a=joint(T,body,side*.265,1.38,0),f=joint(T,a,0,-.40,0),l=joint(T,body,side*.115,.82,0),k=joint(T,l,0,-.39,0);
   profile(T,a,skin,[[-.43,.045,.045],[-.31,.069,.060],[-.17,.097,.082],[.015,.108,.098],[.075,.063,.067],[.11,.012,.013]],kind,34);
   profile(T,f,skin,[[-.38,.027,.029],[-.26,.046,.048],[-.12,.076,.064],[.045,.052,.049]],kind,32);
   profile(T,f,skin,[[-.48,.045,.033,0,.02],[-.41,.07,.049],[-.36,.043,.042]],kind,24);
   for(let j=0;j<3;j++){
     const digit=joint(T,f,(j-1)*.045,-.46,.02);digit.rotation.z=(j-1)*.2;
     profile(T,digit,skin,[[-.17,.005,.008,0,.056],[-.13,.013,.015,0,.03],[-.055,.025,.02],[.015,.025,.025]],kind,20)
   }
   profile(T,l,skin,[[-.43,.047,.048],[-.27,.078,.071],[-.10,.11,.094],[.075,.08,.074]],kind,32);
   profile(T,k,skin,[[-.40,.040,.043],[-.31,.055,.058],[-.13,.080,.070],[.06,.055,.054]],kind,32);
   profile(T,k,skin,[[-.45,.07,.125,0,.052],[-.40,.080,.136,0,.055],[-.34,.053,.079,0,.015]],kind,24);
   line(T,a,ink,[[side*.052,-.05,.09],[side*.073,-.19,.065],[side*.035,-.35,.053]],.008);
   line(T,f,ink,[[side*.055,-.03,.056],[side*.04,-.17,.065],[side*.024,-.30,.043]],.006);
   line(T,l,ink,[[side*.07,-.05,.08],[side*.062,-.19,.079],[side*.022,-.34,.063]],.008);
   a.rotation.z=side*.10;arms.push(a);forearms.push(f);legs.push(l);knees.push(k)
 }
 return {arms,forearms,legs,knees,head,features:[],tail:null,frills,wings,scale:[.93,1.08,.98],color:0xc9212a,ink:0x35121c,light:0xf25a55};
}

function makeSkrull(T,body,kind){
 const colors=[0x702e83,0x9b492b,0x285d94],trimColors=[0x9f6aaf,0xc98e44,0x68aacc];
 const suit=material(T,colors[kind],.80),trim=solid(T,trimColors[kind]),black=solid(T,0x222333),gold=solid(T,0xd7a84f),skin=solid(T,0x5e944d),deep=solid(T,0x2c5834),eye=solid(T,0xecd486);
 const width=kind===1?1.12:kind===2?.9:1;
 loft(T,body,[[.75,.16*width,.13],[.87,.23*width,.17],[1.04,.21*width,.15],[1.21,.31*width,.20],[1.40,.34*width,.19],[1.49,.26*width,.15],[1.55,.10,.10]],suit,{detail:36,fold:.015});
 loft(T,body,[[.80,.23*width,.18],[.88,.245*width,.185],[.96,.21*width,.166]],black,{detail:30});ell(T,body,gold,0,.88,.186,.055,.048,.018);
 line(T,body,trim,[[-.27*width,1.35,.118],[0,1.19,.21],[.27*width,1.35,.118]],.031);
 const head=joint(T,body,0,1.54,0);
 loft(T,head,[[.0,.09,.095],[.09,.16,.14],[.21,.175,.167],[.32,.17,.15],[.40,.13,.12],[.45,.035,.04],[.46,.001,.001]],skin,{detail:40});
 for(const side of [-1,1]){
  let ear=joint(T,head,side*.16,.27,-.012);ear.rotation.z=-side*.85;
  loft(T,ear,[[0,.061,.042],[.085,.047,.034,side*.012,0],[.165,.006,.009,side*.025,0]],skin,{detail:20});
  ell(T,head,deep,side*.082,.29,.148,.081,.039,.026).rotation.z=side*.20;
  ell(T,head,eye,side*.082,.286,.166,.049,.015,.014).rotation.z=side*.14;
  ell(T,head,deep,side*.080,.286,.178,.012,.015,.007);
  line(T,head,deep,[[side*.025,.095,.15],[side*.044,.046,.139],[side*.056,.016,.114]],.008);
  line(T,head,deep,[[side*.12,.215,.136],[side*.155,.18,.12],[side*.146,.13,.099]],.008);
 }
 ell(T,head,skin,0,.201,.168,.052,.056,.059);
 line(T,head,deep,[[-.075,.139,.156],[0,.128,.169],[.075,.139,.156]],.009);
 if(kind===2){loft(T,head,[[.34,.16,.15],[.39,.157,.144],[.44,.11,.11],[.475,.025,.04]],black,{detail:30});line(T,head,gold,[[-.14,.366,.11],[0,.345,.15],[.14,.366,.11]],.013)}
 const arms=[],forearms=[],legs=[],knees=[];
 for(let side of [-1,1]){
  const a=joint(T,body,side*.32*width,1.42,0),f=joint(T,a,0,-.30,0),l=joint(T,body,side*.145*width,.83,0),k=joint(T,l,0,-.39,0);
  loft(T,a,[[-.32,.073*width,.07],[-.20,.107*width,.103],[-.05,.12*width,.12],[.04,.115*width,.10],[.09,.066,.06]],suit,{detail:28});
  loft(T,f,[[-.27,.067,.065],[-.17,.088,.085],[.03,.074,.075]],black,{detail:28});
  loft(T,f,[[-.30,.078,.08],[-.255,.087,.085],[-.21,.08,.078]],trim,{detail:26});
  loft(T,f,[[-.407,.04,.049,0,.03],[-.35,.074,.064],[-.28,.065,.059]],skin,{detail:25});
  loft(T,l,[[-.43,.075,.076],[-.25,.115*width,.11],[.03,.12*width,.12]],suit,{detail:28});
  loft(T,k,[[-.43,.061,.12,0,.07],[-.40,.098,.167,0,.09],[-.34,.093,.16,0,.075],[-.27,.08,.10,0,.025],[-.17,.092,.096],[.05,.08,.08]],black,{detail:28});
  loft(T,k,[[-.13,.094,.098],[-.08,.10,.102],[-.035,.093,.095]],trim,{detail:26});
  if(kind===1)loft(T,a,[[-.06,.145,.142],[.055,.165,.15],[.135,.11,.10]],gold,{detail:28});
  a.rotation.z=side*.07;arms.push(a);forearms.push(f);legs.push(l);knees.push(k);
 }
 return {arms,forearms,legs,knees,head,features:[],tail:null,frills:[],scale:kind===1?[1.1,1.08,1.08]:kind===2?[.94,.98,.94]:[1,1,1],color:colors[kind],ink:0x242434,light:trimColors[kind]};
}

function createFX(T,root,color){
 const fx=new T.Group();fx.name='annual comic aura (visual only)';root.add(fx);fx.visible=false;
 const mat=()=>new T.MeshBasicMaterial({color,transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide});
 let rings=[],stars=[],bursts=[];
 for(let i=0;i<3;i++){const q=new T.Mesh(new T.TorusGeometry(.58,.026,7,40),mat());q.raycast=()=>{};fx.add(q);rings.push(q)}
 for(let i=0;i<7;i++){
  const s=new T.Shape();for(let j=0;j<8;j++){let a=j*pi/4,r=j%2?.045:.16,x=Math.cos(a)*r,y=Math.sin(a)*r;j?s.lineTo(x,y):s.moveTo(x,y)}s.closePath();
  let q=new T.Mesh(new T.ShapeGeometry(s),mat());q.raycast=()=>{};fx.add(q);stars.push(q)
 }
 for(let k=0;k<3;k++){
  const count=32,vertices=[];
  for(let j=0;j<=count;j++){
   const a=j/count*pi*2,r=j%2?.73:1;
   vertices.push(Math.cos(a)*r,Math.sin(a)*r,0);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  const q=new T.LineLoop(geo,new T.LineBasicMaterial({color:k===0?0x2a2430:color,transparent:true,opacity:.55,depthWrite:false}));q.raycast=()=>{};fx.add(q);bursts.push(q)
 }
 return {fx,rings,stars,bursts};
}
export function createAnnualEnemy(T,{mutant=true,kind=0}={}){
 kind=clamp(kind|0,0,annualEnemyKindCount(mutant)-1);
 const g=new T.Group();g.name=mutant?['Azure transformed resident','Violet transformed resident','Olive transformed resident','Crimson winged transformed resident'][kind]:['Violet Skrull','Amber Skrull','Azure Skrull'][kind];
 const body=new T.Bone();body.name="Creature root bone";g.add(body);
 const rig=mutant?(kind===3?makeCrimson(T,body):makeMutant(T,body,kind)):makeSkrull(T,body,kind);
 g.scale.set(...rig.scale);refineNpcSurfaces267(body,'surface');const skeletal=bindCreatureSkeleton268(T,body,rig);
 const fx=createFX(T,g,rig.light);
 const {arms,forearms,legs,knees}=rig;
 return {g,arms,forearms,legs,knees,mutant,kind,visualRig:{...rig,...fx,body,skeletal,skeleton:skeletal.skeleton,clock:0}};
}
export const createComicEnemy=createAnnualEnemy;

// Stylized full-body performances. Each style has its own shape language:
// [pitch, roll, body squash, left/right arm x, arm spread, elbow x,
// knee amount, head tilt, effect shape index]. Values describe poses, not
// timing or technique for physical combat.
const stylePoses={
 ripple:[.17,.13,.16,-.55,-.95,.28,-.38,.20,-.08,0],
 bloom:[-.22,0,-.16,-2.0,-2.0,.8,-.35,.10,.17,1],
 stretch:[.14,-.27,-.18,-.95,-.38,1.02,-.20,.18,.06,2],
 stamp:[.32,0,.27,-1.15,-1.15,.42,-.40,.55,-.16,3],
 fold:[.24,-.14,.18,-.78,-.61,.24,-.72,.21,.10,4],
 vortex:[-.18,.31,-.07,-1.7,-.9,.98,-.57,.25,-.20,5],
 ink:[.38,0,.29,-1.6,-1.6,.65,-.9,.55,.21,6],
 shell:[.10,0,.15,-1.03,-1.03,.18,-1.12,.40,-.12,7],
 scale:[.27,.12,.07,-.4,-.83,.28,-.45,.17,.16,8],
 coil:[.20,.40,.19,-.73,-1.23,.55,-.54,.35,.18,9],
 shimmer:[-.18,-.10,-.15,-1.45,-1.65,.45,-.35,.22,-.18,10],
 frill:[-.30,0,-.12,-1.7,-1.7,1.15,-.18,.10,-.25,11],
 scarlet:[.18,.10,.05,-.50,-1.15,.48,-.32,.22,.14,12],
 crimson:[.30,-.32,.13,-1.45,-.35,.76,-.62,.41,-.20,13],
 ruby:[-.20,.03,-.12,-1.65,-1.75,1.08,-.21,.12,.23,14],
 wingInk:[.13,.28,-.05,-2.05,-.98,.91,-.46,.27,-.14,15],
 pulse:[.13,.10,.08,-.45,-.90,.29,-.52,.13,.06,0],
 prism:[-.18,.22,-.08,-1.75,-.75,.91,-.33,.17,-.12,2],
 star:[-.20,0,-.14,-1.95,-1.95,.94,-.23,.10,.16,6],
 sigil:[.05,-.26,.06,-1.4,-.4,.57,-.45,.25,.20,5],
 amber:[.15,-.10,.08,-.82,-.38,.29,-.48,.17,-.08,0],
 halo:[-.24,0,-.10,-2.25,-2.25,.23,-.25,.12,.18,1],
 comet:[.24,.35,.17,-1.3,-.65,.65,-.55,.3,-.12,3],
 solar:[-.12,0,-.07,-1.52,-1.52,1.1,-.35,.16,.15,11],
 azure:[.12,.11,.05,-.85,-.45,.30,-.49,.11,.06,0],
 mirror:[.03,-.33,.08,-.60,-1.47,.68,-.66,.22,-.12,7],
 constellation:[-.20,.09,-.08,-2.05,-1.20,.91,-.28,.14,.11,10],
 fan:[.18,.21,.10,-1.05,-1.05,1.23,-.40,.21,.12,9]
};
const poseDamp=(T,v,k,dt)=>T.MathUtils.damp(v,k,13,dt);
export function applyComicEnemyPose(T,e,c,t,dt,base={}){
 const q=e.visualRig;if(!q)return;
 const phase=clamp(t),w=c?Math.sin(pi*phase)**.75:0,p=c?(sampleEnemyAttack270(c,phase)??stylePoses[c.style]??stylePoses.pulse):stylePoses.pulse;
 const clock=q.clock=(q.clock??0)+Math.max(0,dt);q.skeletal?.update(dt,clock,1-w*.5);
 const bounce=w*Math.sin(phase*pi*2);
 const a=q.body;
 // Normalize equivalent full-turn angle before resuming ordinary pose blend.
 if(q.defenseRoll270&&e.combatDefense270?.kind!=='roll'){a.rotation.z=Math.atan2(Math.sin(a.rotation.z),Math.cos(a.rotation.z));q.defenseRoll270=false;}
 a.rotation.x=poseDamp(T,a.rotation.x,(e.mutant?(e.kind===1?.14:e.kind===2?.10:.035):0)+p[0]*w,dt);
 a.rotation.z=poseDamp(T,a.rotation.z,p[1]*w+(base.roll||0)*(1-w),dt);
 a.rotation.y=poseDamp(T,a.rotation.y,p[1]*.36*w,dt);
 // The same authored comic poses now settle continuously at the visual
 // rig only; scene root, simulation clocks and collision are left alone.
 const scaleK=1-Math.exp(-Math.min(.08,Math.max(0,dt))*14);
 a.scale.set(mix(a.scale.x,1+p[2]*.30*w,scaleK),mix(a.scale.y,1-p[2]*.24*w,scaleK),mix(a.scale.z,1+p[2]*.42*w,scaleK));
 const bodyHeight=-(p[2]>.0?p[2]*.15*w:0)+(.012*Math.sin(clock*2.4))*(1-w)+(q.wings?.length ? .075+.042*Math.sin(clock*4.5)+.032*w : 0);
 a.position.y=mix(a.position.y,bodyHeight,scaleK);
 a.position.x=mix(a.position.x,0,scaleK);
 e.arms.forEach((o,i)=>{
   o.rotation.x=poseDamp(T,o.rotation.x,mix(base.arms?.[i]||0,p[3+i]+.2*bounce,w),dt);
   o.rotation.z=poseDamp(T,o.rotation.z,(i?1:-1)*mix(.08,p[5],w),dt);
   e.forearms[i].rotation.x=poseDamp(T,e.forearms[i].rotation.x,mix(base.forearms?.[i]||0,p[6]-.22*bounce,w),dt);
   e.legs[i].rotation.x=poseDamp(T,e.legs[i].rotation.x,mix(base.legs?.[i]||0,-p[7]*.4,w),dt);
   e.knees[i].rotation.x=poseDamp(T,e.knees[i].rotation.x,mix(base.knees?.[i]||0,p[7],w),dt);
 });
 q.head.rotation.x=poseDamp(T,q.head.rotation.x,p[8]*w,dt);q.head.rotation.z=poseDamp(T,q.head.rotation.z,p[1]*.3*w,dt);
  if(q.wings)for(let i=0;i<q.wings.length;i++){const side=i?1:-1,v=q.wings[i],flutter=Math.sin(clock*5+i*.6)*.055;v.rotation.y=mix(v.rotation.y,side*(.68-.42*w*(p[9]===14?1:.55))+flutter,scaleK);v.rotation.z=mix(v.rotation.z,-side*(.31+w*(p[9]===13?.4:.13)),scaleK);v.rotation.x=mix(v.rotation.x,.12*w*Math.sin(phase*pi*2),scaleK);}
 if(q.tail){q.tail.rotation.y=mix(q.tail.rotation.y,Math.sin(clock*2.6)*.15+w*Math.sin(phase*pi*2)*.47,scaleK);q.tail.rotation.z=mix(q.tail.rotation.z,w*.12,scaleK)}
 for(let i=0;i<q.frills.length;i++)q.frills[i].scale.setScalar(mix(q.frills[i].scale.x,1+w*(p[9]===11?.22:.045),scaleK));
 // The simulation sets defense age, direction and state; the rig only
 // renders a reversible silhouette. The roll rotates around a tucked torso
 // pivot instead of the feet, with the translated mesh remaining supported.
 const d=e.combatDefense270;
 if(!c&&d&&d.kind!=='none'&&!(e.stun>0)){
   const z=clamp(d.progress??0),side=d.side<0?-1:1,v=Math.sin(Math.PI*z),ease=smooth(z);
   if(d.kind==='roll'){
    const ang=-side*2*pi*ease,h=.70,arch=.035*v;
    a.rotation.z=ang;q.defenseRoll270=true;
    a.position.x=h*Math.sin(ang);a.position.y=h*(1-Math.cos(ang))-.12*v+arch;
    a.rotation.x=poseDamp(T,a.rotation.x,.42*v,dt);
    a.scale.y=mix(a.scale.y,1-.21*v,scaleK);
    for(let i=0;i<2;i++){e.arms[i].rotation.x=poseDamp(T,e.arms[i].rotation.x,-1.12*v,dt);e.arms[i].rotation.z=poseDamp(T,e.arms[i].rotation.z,(i?1:-1)*.18,dt);e.forearms[i].rotation.x=poseDamp(T,e.forearms[i].rotation.x,-1.22*v,dt);e.legs[i].rotation.x=poseDamp(T,e.legs[i].rotation.x,-.58*v,dt);e.knees[i].rotation.x=poseDamp(T,e.knees[i].rotation.x,.8*v,dt);}
    q.head.rotation.x=poseDamp(T,q.head.rotation.x,.36*v,dt);
   }else{
    const pitch=d.kind==='dodge'?-.22:d.kind==='anticipate'?.23:d.kind==='guard'?.16:.11;
    const crouch=d.kind==='dodge'?.42:d.kind==='guard'?.32:.20;
    a.rotation.x=poseDamp(T,a.rotation.x,pitch*v,dt);a.rotation.z=poseDamp(T,a.rotation.z,-side*v*(d.kind==='dodge'?.38:.12),dt);
    a.position.y=mix(a.position.y,-.10*v,scaleK);
    for(let i=0;i<2;i++){e.arms[i].rotation.x=poseDamp(T,e.arms[i].rotation.x,(d.kind==='guard'?-1.45:-.56)*v,dt);e.arms[i].rotation.z=poseDamp(T,e.arms[i].rotation.z,(i?1:-1)*(.12+(d.kind==='dodge'?.34:.09)*v),dt);e.forearms[i].rotation.x=poseDamp(T,e.forearms[i].rotation.x,-.96*v,dt);e.legs[i].rotation.x=poseDamp(T,e.legs[i].rotation.x,-crouch*.6*v,dt);e.knees[i].rotation.x=poseDamp(T,e.knees[i].rotation.x,crouch*v,dt);}
    q.head.rotation.x=poseDamp(T,q.head.rotation.x,-pitch*.45*v,dt);
   }
 }
 const style=p[9];q.fx.visible=Boolean(c&&w>.05&&e.hp!==0&&!(e.stun>0));q.fx.position.set(0,style===3?.2:style===7?.95:1.21,0);
 q.fx.rotation.y=phase*(style===5?3:style===9?2.1:.7);
 q.rings.forEach((r,i)=>{
  r.visible=q.fx.visible&&(style===1||style===3||style===5||style===7||style===10||style===11||style===14||i===0);
  const radius=(style===3?1.05:style===7?.82:style===5?.69:.56)+(.15+i*.13)*w+phase*.32;
  r.scale.setScalar(Math.max(.02,radius));
  r.rotation.set(style===3?pi/2:style===1?i*pi/3:style===7?i*pi/3:style===5?i*.59:style===11?i*pi*.25:0,style===7?i*.8:i*.36,phase*(style===5?3:1)+i*.36);
  r.position.set(0,style===3?i*.065:(i-1)*.09,0);
  r.material.opacity=(.18+.27*w)*(1-phase*.32);
 });
 q.bursts.forEach((b,i)=>{
  b.visible=q.fx.visible&&([3,6,9,11,13,14,15].includes(style))&&(i===0||style===6||style===11);
  b.rotation.set(style===3?pi/2:style===14?-.25:0,style===9||style===13?i*.42:i*.18,phase*.6+i*.35);
  b.scale.setScalar(.4+w*.68+phase*.50+i*.12); b.position.z=.18+i*.02;
  b.material.opacity=w*(i===0?.42:.70)*(1-phase*.28);
 });
 q.stars.forEach((s,i)=>{
  s.visible=q.fx.visible&&([0,2,4,8,10].includes(style)||([1,5].includes(style)&&i<3));
  const theta=i*2*pi/7+phase*(style===9?3.1:1.4);
  const radius=.44+w*(style===6?1.02:.5)+phase*.31;
  s.position.set(Math.cos(theta)*radius,Math.sin(theta)*radius*(style===9?.5:.74),.25+.18*i%3);
  s.rotation.z=theta+phase*pi;s.scale.setScalar(.4+w*(style===6?1.3:.76));s.material.opacity=w*.42;
 });
}
export function poseAnnualEnemy(T,e,dt,enemyP,enemyS){
 let base={arms:[],forearms:[],legs:[],knees:[],roll:enemyS?.roll||0};
 for(let i=0;i<2;i++){
  const foot=sampleFoot(enemyP.phase+i*.5,enemyP.g,enemyP.motion),ik=solveLeg(foot.z,.7-foot.lift,.38,.36);
  base.arms.push(foot.arm+(i?enemyP.secondary.right:enemyP.secondary.left)-.05);
  base.forearms.push(foot.elbow-enemyP.secondary.elbow*.35);
  base.legs.push(ik.hip);base.knees.push(ik.knee);
 }
 const c=e.stun===0&&e.attack>0?e.clip:null,t=c?1-e.attack/(c.wind+c.recover):0;
 applyComicEnemyPose(T,e,c,t,dt,base);
 if(e.stun>0)e.visualRig.fx.visible=false;
}

export function clearAnnualEnemyEffects(e){if(e.visualRig?.fx)e.visualRig.fx.visible=false;e.attackTell270?.hide();}

// Free-roam art catalog, independent of the mission encounter roster. The
// two additional silhouettes are interpretations of partially visible
// Annual 17 page 32/34 panels, not copies of a separate published model.
export const ANNUAL17_SIGHTINGS256=Object.freeze([
 {id:'azure',name:'Azure ripple',pages:'32–36',note:'Deep blue folded hide, long arms and an ink-dark oval mouth.'},
 {id:'violet',name:'Violet rosette',pages:'32, 34, 36',note:'Heavy purple shoulders and a pale, circular facial rosette.'},
 {id:'olive',name:'Olive crawler',pages:'32–33',note:'Pale scaled hide, long muzzle, fins and a curved tail.'},
 {id:'crimson',name:'Crimson sail',pages:'32–33',note:'Narrow scarlet silhouette with dark swept membranes.'},
 {id:'amber',name:'Amber mane',pages:'34',note:'Orange shaggy-crested figure with a pale muzzle and broad face.'},
 {id:'slate',name:'Slate shell',pages:'32–33',note:'Gray overlapping rounded plates; the obscured face is an artistic interpretation.'}
]);
function recolorSighting256(T,body,from,to){
 const seen=new Set();
 body.traverse(o=>{const m=o.material;if(!m?.color||seen.has(m))return;seen.add(m);if(m.color.getHex()===from)m.color.setHex(to);});
}
function replaceHead256(rig){
 // Geometries in the removed sculpture are local to this actor; materials
 // may be shared by its body. Keep those materials alive.
 for(const o of [...rig.head.children]){o.traverse(q=>q.geometry?.dispose());o.removeFromParent();}
 rig.features=[];rig.frills=[];return rig.head;
}
function amberSighting256(T,body,rig){
 recolorSighting256(T,body,0x087db4,0xd98a37);recolorSighting256(T,body,0x122436,0x40251b);recolorSighting256(T,body,0x229bd6,0xf0b34f);
 const head=replaceHead256(rig),skin=comicSkin(T,0xe3a34c),mane=comicSkin(T,0x70392b),ink=solid(T,0x342019),muzzle=solid(T,0xe5b263),eye=solid(T,0xf3e3b0),dark=solid(T,0x1e1718),ivory=solid(T,0xe8ddc1);
 head.position.set(0,1.59,.065);
 // One uneven crested scalp, flared sides, broad cheek and muzzle volumes.
 loft(T,head,[[-.18,.15,.14,0,-.025],[-.07,.24,.20,0,-.04],[.12,.27,.25,0,-.035],[.25,.25,.23,0,-.05],[.36,.17,.17,0,-.05],[.44,.06,.08,0,-.065],[.48,.003,.003]],mane,{detail:44,fold:.075,grain:.032});
 profile(T,head,skin,[[-.145,.095,.13,0,.035],[-.065,.155,.165,0,.055],[.05,.179,.195,0,.05],[.19,.193,.178,0,.06],[.27,.142,.125,0,.03],[.32,.032,.045,0,.035]],0,42);
 for(const side of [-1,1]){
   for(let i=0;i<5;i++){const tuft=joint(T,head,side*(.18+i*.014),.23-i*.072,.055-i*.015);tuft.rotation.z=-side*(.78+i*.14);tuft.rotation.x=-.21;loft(T,tuft,[[0,.065,.059],[.10,.057,.05],[.23,.038,.028,side*.025],[.34,.002,.004,side*.04]],mane,{detail:20,fold:.055,grain:.032});}
   ell(T,head,ink,side*.078,.176,.219,.056,.025,.024).rotation.z=side*.27;
   ell(T,head,eye,side*.078,.176,.239,.024,.011,.006);
   ell(T,head,muzzle,side*.072,.05,.231,.080,.052,.052);
   line(T,head,ink,[[side*.05,.222,.218],[side*.105,.238,.177],[side*.16,.211,.139]],.009);
 }
 ell(T,head,ink,0,.096,.289,.045,.030,.026);
 const mouth=ell(T,head,dark,0,-.041,.243,.129,.144,.040);rig.features.push(mouth);
 for(let i=0;i<18;i++){const a=i/18*Math.PI*2;const tooth=ell(T,head,ivory, Math.sin(a)*.103,-.041+Math.cos(a)*.118,.271,.009,.018,.012);tooth.rotation.z=-a;}
 rig.scale=[1.07,1.13,1.09];rig.color=0xd98a37;rig.light=0xf0b34f;
}
function slateSighting256(T,body,rig){
 recolorSighting256(T,body,0x78117b,0x888d97);recolorSighting256(T,body,0x30112f,0x353942);recolorSighting256(T,body,0x952c9f,0xb0b4c0);
 const head=replaceHead256(rig),stone=comicSkin(T,0x9297a3),dark=solid(T,0x41434d),pale=solid(T,0xb4b7b4);
 head.position.set(0,1.42,.11);
 loft(T,head,[[-.16,.12,.14],[-.08,.18,.20,0,.04],[.075,.215,.23,0,.035],[.21,.235,.20,0,-.02],[.28,.175,.16],[.34,.035,.06],[.36,.005,.006]],stone,{detail:44,fold:.045,grain:.018,scales:true});
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){let y=.22-i*.075;line(T,head,dark,[[side*.065,y+.02,.21],[side*.14,y,.18],[side*.195,y-.028,.106]],.012);}
  ell(T,head,dark,side*.083,.115,.228,.057,.028,.018);
  ell(T,head,pale,side*.083,.115,.245,.021,.009,.007);
 }
 line(T,head,dark,[[-.105,-.046,.212],[-.04,-.063,.249],[.037,-.06,.247],[.105,-.042,.214]],.010);
 // Rounded relief plates echo the visible gray creature's overlapping
 // panel silhouettes. They are sculpted fantasy hide, not protective gear.
 for(const side of [-1,1]){
  for(let j=0;j<6;j++){let y=1.42-j*.115;const plate=joint(T,body,side*(.135+.035*Math.sin(j)),y,.326+.067*Math.sin(j*.45));plate.rotation.z=side*.25;loft(T,plate,[[-.075,.045,.018],[-.035,.111,.045],[.025,.103,.043],[.075,.003,.004]],stone,{detail:20,fold:.025,scales:true});}
  for(let j=0;j<4;j++){const arm=rig.arms[side<0?0:1],plate=joint(T,arm,0,-.035-j*.082,.165);loft(T,plate,[[-.055,.045,.020],[-.016,.117,.043],[.035,.107,.04],[.059,.005,.006]],stone,{detail:18,fold:.02,scales:true});}
 }
 rig.scale=[1.15,1.08,1.13];rig.color=0x888d97;rig.light=0xb0b4c0;
}
function refineSighting256(T,body,rig,kind){
 const ink=solid(T,[0x123147,0x36122f,0x425a34,0x40121c,0x40251b,0x41434d][kind]);
 if(kind===4){amberSighting256(T,body,rig);return;}
 if(kind===5){slateSighting256(T,body,rig);return;}
 // Reference-led silhouette differences and restrained raised fold accents.
 // Extra ink follows the original art contours instead of disconnected beads.
 if(kind===0||kind===1){
  if(kind===1&&rig.features[0]){rig.features[0].position.z=.207;rig.features[0].scale.z=.63;}
  const broad=kind===1?.44:.38;
  for(const side of [-1,1]){
   for(let j=0;j<5;j++){const y=1.43-j*.098;line(T,body,ink,[[side*.09,y+.05,.25],[side*(broad-.082),y+.015,.257],[side*broad,y-.022,.16]],.008);}
   rig.arms[side<0?0:1].scale.set(kind===1?1.13:1.09,1,1.06);
  }
 }else if(kind===2){
  // The pale green creature's long neck banding is visible on pp.32–33.
  const cream=solid(T,0xd9d5a2);
  for(let j=0;j<5;j++){const a=.85+j*.105;line(T,body,cream,[[-.14,a,.24],[-.075,a-.021,.273],[0,a-.031,.283],[.075,a-.021,.273],[.14,a,.24]],.010);}
 }else if(kind===3){
  // Swept red sail rather than generic feathered wings, darker panel edges.
  rig.wings.forEach((w,i)=>{w.scale.set(1.12,1.08,1);w.rotation.z=(i?1:-1)*-.26;w.traverse(o=>{if(o.isMesh&&o.material?.vertexColors&&o.material.side===T.DoubleSide)o.material.color.setHex(0x8b1727);});});
  rig.scale=[.96,1.11,1.04];
 }
}
// Pulp-ink surface pass, restricted to the sighting art. Articulated mesh
// coordinates keep the illustrated grooves on the model as it moves.
function sightingInk256(T,body,kind){
 const seen=new Set();
 body.traverse(o=>{
  const m=o.material;if(!m?.vertexColors||!m.isMeshStandardMaterial||seen.has(m)||!m.customProgramCacheKey()?.includes('annual17-character-ink'))return;seen.add(m);
  const compile=m.onBeforeCompile,pattern=kind===5?'plates':kind===2?'scales':kind===4?'mane':kind===3?'crimson':'folds';
  m.onBeforeCompile=shader=>{
   compile(shader);
   const text=pattern==='plates'?`vec3 c=vComicLocal*13.;float a=abs(fract(c.x+.32*sin(c.y*2.7)+.27*c.z)-.5),b=abs(fract(c.y+.26*sin(c.z*3.1)+.22*c.x)-.5);float seam=smoothstep(.40,.47,max(a,b));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.040,.050),seam*.73);`:
   pattern==='scales'?`vec3 c=vComicLocal*28.;float a=fract(c.y+.45*floor(c.x)),b=fract(c.x+.28*c.z);float ridge=1.-smoothstep(.02,.08,abs(a-.21-.14*sin(b*6.28)));diffuseColor.rgb*=1.-.35*ridge;`:
   pattern==='crimson'?`float slash=1.-smoothstep(.07,.24,abs(sin(vComicLocal.y*45.+sin(vComicLocal.x*18.)*1.7+vComicLocal.z*20.)));float edge=1.-smoothstep(.025,.11,abs(vComicLocal.x));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.046,.012,.020),clamp(.20*edge+.45*slash,0.,.66));`:
   pattern==='mane'?`float strand=1.-smoothstep(.12,.35,abs(sin(vComicLocal.x*154.+vComicLocal.z*86.+sin(vComicLocal.y*21.)*2.)));diffuseColor.rgb*=1.-.22*strand;`:
   `float foldA=1.-smoothstep(.07,.19,abs(sin(vComicLocal.y*39.+sin(vComicLocal.x*17.+vComicLocal.z*21.)*1.55)));float foldB=1.-smoothstep(.08,.20,abs(sin(vComicLocal.y*73.+vComicLocal.z*14.+sin(vComicLocal.x*28.)*.8)));float ink=clamp(foldA*.46+foldB*.19,0.,.58);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.018,.027),ink);`;
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+text);
  };m.customProgramCacheKey=()=> 'annual17-sighting-ink-256-'+pattern;
 });
}
// Draw-call consolidation stays inside the same articulated joint. Skin
// surfaces and ink outlines retain their separate original local coordinates.
function batchSightingArt256(T,root){
 for(const child of [...root.children])if(child.isGroup||child.isBone)batchSightingArt256(T,child);
 const bins=new Map();
 for(const m of root.children){if(!m.isMesh||m.children.length||Array.isArray(m.material)||m.material?.vertexColors||m.material?.transparent||!m.geometry.attributes.normal)continue;const key=m.material.uuid;if(!bins.has(key))bins.set(key,[]);bins.get(key).push(m);}
 for(const list of bins.values()){
  if(list.length<3)continue;
  const pos=[],normal=[],uv=[];
  for(const m of list){m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);pos.push(...g.attributes.position.array);normal.push(...g.attributes.normal.array);if(g.attributes.uv)uv.push(...g.attributes.uv.array);else for(let j=0;j<g.attributes.position.count;j++)uv.push(0,0);g.dispose();m.removeFromParent();m.geometry.dispose();}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();
  const m=new T.Mesh(g,list[0].material);m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;m.name='Merged static detail within joint';m.userData.sculptedSurface=true;root.add(m);
 }
}
export function createAnnualSighting256(T,index=0){
 const kind=clamp(index|0,0,ANNUAL17_SIGHTINGS256.length-1),g=new T.Group(),body=new T.Bone();body.name="Creature root bone";
 g.name='Annual 17 sighting · '+ANNUAL17_SIGHTINGS256[kind].name;g.add(body);
 const base=kind===4?0:kind===5?1:kind,rig=base===3?makeCrimson(T,body):makeMutant(T,body,base);
 refineSighting256(T,body,rig,kind);sightingInk256(T,body,kind);batchSightingArt256(T,body);g.scale.set(...rig.scale);refineNpcSurfaces267(body,'surface');const skeletal=bindCreatureSkeleton268(T,body,rig);
 return {g,kind,rig:{...rig,body,skeletal,skeleton:skeletal.skeleton,clock:0},profile:ANNUAL17_SIGHTINGS256[kind]};
}
