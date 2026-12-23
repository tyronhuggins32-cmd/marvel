// Annual 17 pp. 29–30 (Skrulls), 31–36 (transformed residents).
// Original comic-inspired, articulated visual assets; no comic scans are bundled.
// Effects are presentation only. No physics, movement, target or health mutations.
import {sampleFoot, solveLeg} from './motion-quality.js?v=160';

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
export function enemyComicClips(mutant,kind){return (mutant?creatures:skrulls)[clamp(kind|0,0,2)].slice()}
export function chooseAnnualEnemyClip(e,d){
 const all=enemyComicClips(e.mutant,e.kind),pool=all.filter(c=>c.range>=d);
 if(!pool.length)return null;
 const n=(e.nextComicClip??e.clipIndex??0)%4;
 for(let i=0;i<4;i++){
   const q=all[(n+i)%4];
   if(pool.includes(q)&&q!==e.clip){e.nextComicClip=(n+i+1)%4;return q}
 }
 return pool[0];
}

function material(T,c,roughness=.79){return new T.MeshStandardMaterial({color:c,roughness,vertexColors:true})}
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
   const shade=clamp(.87+.12*c+.09*ribs*fold*10-(scales?.32*Math.pow(Math.abs(diamond),3):0)-grain*.3*Math.cos(y*89+a*23),.48,1.13);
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
 const o=new T.Mesh(geometry,mat);o.castShadow=true;o.receiveShadow=true;o.userData.sculptedSurface=true;root.add(o);return o;
}
function mesh(T,root,geo,mat,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;root.add(o);return o}
function ell(T,root,mat,x,y,z,sx,sy,sz){const g=new T.SphereGeometry(1,24,16);if(mat.vertexColors){const colors=new Float32Array(g.attributes.position.count*3).fill(1);g.setAttribute('color',new T.BufferAttribute(colors,3))}return mesh(T,root,g,mat,x,y,z,sx,sy,sz)}
function line(T,root,mat,points,rad=.008){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const o=mesh(T,root,new T.TubeGeometry(curve,18,rad,5,false),mat);return o}
function joint(T,root,x,y,z){let g=new T.Group();g.position.set(x,y,z);root.add(g);return g}
function profile(T,root,mat,rings,kind,detail=32){return loft(T,root,rings,mat,{detail,fold:kind===0?.028:kind===1?.023:.013,grain:kind===2?.017:.008,scales:kind===2})}

function makeMutant(T,body,kind){
 const palette=[0x167bb9,0x731b78,0x97a858],dark=[0x16435e,0x371740,0x425b32],highlight=[0x369fd9,0x95469b,0xb9c77d];
 const skin=material(T,palette[kind]),ink=solid(T,dark[kind]),lit=solid(T,highlight[kind]),ivory=solid(T,0xe0dab1),mouth=solid(T,0x231a26),eye=solid(T,0xe8dabb);
 const h=kind===0?1.57:kind===1?1.49:1.45;
 const s=kind===0?.43:kind===1?.46:.32;
 const scale=kind===0?[1.10,1.16,1.07]:kind===1?[1.16,1.10,1.13]:[1.0,1.0,1.0];
 const torso=[
  [[.69,.19,.16],[.80,.31,.23],[.96,.30,.22],[1.12,.40,.27],[1.34,.50,.30],[1.47,.48,.28],[1.54,.42,.25],[1.62,.29,.22],[1.67,.17,.16],[1.70,.015,.015]],
  [[.64,.18,.16],[.77,.30,.23],[.93,.34,.27],[1.08,.46,.34],[1.27,.58,.41],[1.44,.55,.37,0,-.04],[1.54,.44,.31,0,-.08],[1.61,.31,.23,0,-.08],[1.65,.17,.13,0,-.07],[1.67,.015,.015,0,-.05]],
  [[.72,.16,.15],[.87,.26,.22],[1.03,.29,.25],[1.20,.34,.29],[1.38,.39,.29],[1.51,.32,.24],[1.58,.24,.185],[1.63,.12,.13],[1.65,.02,.03]]
 ][kind];
 profile(T,body,skin,torso,kind,44);
 const head=joint(T,body,0,kind===1?1.33:kind===0?1.65:1.52,kind===1?.19:0),features=[];
 if(kind===0){
   profile(T,head,skin,[[-.12,.12,.12],[0,.22,.20],[.14,.25,.22],[.31,.24,.18],[.40,.14,.11],[.44,.01,.01]],kind,40);
   // Expression is an exaggerated inky comic mouth under a low, furrowed brow.
   ell(T,head,mouth,0,.055,.194,.135,.123,.049);ell(T,head,ink,0,-.044,.205,.115,.026,.035);
   for(const sign of [-1,1]){
     const brow=ell(T,head,skin,sign*.101,.242,.177,.115,.048,.043);brow.rotation.z=sign*.20;
     const socket=ell(T,head,ink,sign*.103,.179,.213,.065,.029,.027);socket.rotation.z=sign*.14;
     const pupil=ell(T,head,eye,sign*.103,.18,.234,.036,.016,.009);features.push(pupil);
     line(T,head,ink,[[sign*.04,.29,.2],[sign*.105,.315,.191],[sign*.17,.29,.161]],.009);
     line(T,head,ink,[[sign*.18,.21,.147],[sign*.205,.10,.172],[sign*.19,-.025,.145]],.011);
   }
   ell(T,head,skin,0,.145,.213,.042,.039,.046);
 }else if(kind===1){
   // Purple hulking resident: the pale rosette on its low sloping head is
   // the characteristic near-eyeless motif in the Annual 17 page 34 panel.
   profile(T,head,skin,[[-.15,.17,.13],[0,.26,.21],[.16,.29,.22],[.28,.22,.18],[.34,.09,.08],[.36,.01,.01]],kind,40);
   const rosette=joint(T,head,0,.09,.235);
   ell(T,rosette,ink,0,0,.01,.13,.128,.045);
   ell(T,rosette,ivory,0,0,.043,.109,.104,.018);
   ell(T,rosette,mouth,0,0,.057,.055,.053,.013);
   for(let i=0;i<16;i++){
    const a=i*pi/8,p=ell(T,rosette,ink,Math.cos(a)*.084,Math.sin(a)*.084,.065,.007,.026,.009);p.rotation.z=a-pi/2;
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
  for(let d=0;d<3;d++){
    const finger=joint(T,fa,(d-1)*.074*w,-.43*len,.025),fl=(kind===1?.13:.14)*(1-.08*Math.abs(d-1));
    finger.rotation.z=(d-1)*.16;
    profile(T,finger,skin,[[-fl,.017*w,.019*w,0,.038],[-fl*.68,.039*w,.033*w,0,.02],[-.032,.043*w,.045*w],[.025,.042*w,.044*w]],kind,18);
  }
  profile(T,l,skin,[[-.46,.10*w,.09*w],[-.33,.13*w,.12*w],[-.13,.16*w,.14*w],[.02,.14*w,.13*w],[.075,.095*w,.1*w]],kind);
  profile(T,k,skin,[[-.41,.085*w,.09*w],[-.28,.11*w,.12*w],[-.11,.125*w,.115*w],[.05,.09*w,.09*w]],kind);
  profile(T,k,skin,[[-.43,.10*w,.16*w,0,.08],[-.40,.12*w,.17*w,0,.07],[-.31,.09*w,.10*w]],kind,24);
  // Sculpted furrow curves anchored to upper and lower limb.
  for(let n=0;n<3;n++){
   let y=-.07-n*.075;
   line(T,a,ink,[[side*.09*w,y+.035,.07*w],[side*.05*w,y,.135*w],[0,y-.025,.145*w]],.007);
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
 kind=clamp(kind|0,0,2);
 const g=new T.Group();g.name=mutant?['Azure transformed resident','Violet transformed resident','Olive transformed resident'][kind]:['Violet Skrull','Amber Skrull','Azure Skrull'][kind];
 const body=new T.Group();g.add(body);
 const rig=mutant?makeMutant(T,body,kind):makeSkrull(T,body,kind);
 g.scale.set(...rig.scale);
 const fx=createFX(T,g,rig.light);
 const {arms,forearms,legs,knees}=rig;
 return {g,arms,forearms,legs,knees,mutant,kind,visualRig:{...rig,...fx,body,clock:0}};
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
 const phase=clamp(t),w=c?Math.sin(pi*phase)**.75:0,p=c?stylePoses[c.style]??stylePoses.pulse:stylePoses.pulse;
 const clock=q.clock=(q.clock??0)+Math.max(0,dt);
 const bounce=w*Math.sin(phase*pi*2);
 const a=q.body;
 a.rotation.x=poseDamp(T,a.rotation.x,(e.mutant?(e.kind===1?.14:e.kind===2?.10:.035):0)+p[0]*w,dt);
 a.rotation.z=poseDamp(T,a.rotation.z,p[1]*w+(base.roll||0)*(1-w),dt);
 a.rotation.y=poseDamp(T,a.rotation.y,p[1]*.36*w,dt);
 a.scale.set(1+p[2]*.30*w,1-p[2]*.24*w,1+p[2]*.42*w);
 a.position.y=-(p[2]>.0?p[2]*.15*w:0)+(.012*Math.sin(clock*2.4))*(1-w);
 e.arms.forEach((o,i)=>{
   o.rotation.x=poseDamp(T,o.rotation.x,mix(base.arms?.[i]||0,p[3+i]+.2*bounce,w),dt);
   o.rotation.z=poseDamp(T,o.rotation.z,(i?1:-1)*mix(.08,p[5],w),dt);
   e.forearms[i].rotation.x=poseDamp(T,e.forearms[i].rotation.x,mix(base.forearms?.[i]||0,p[6]-.22*bounce,w),dt);
   e.legs[i].rotation.x=poseDamp(T,e.legs[i].rotation.x,mix(base.legs?.[i]||0,-p[7]*.4,w),dt);
   e.knees[i].rotation.x=poseDamp(T,e.knees[i].rotation.x,mix(base.knees?.[i]||0,p[7],w),dt);
 });
 q.head.rotation.x=poseDamp(T,q.head.rotation.x,p[8]*w,dt);q.head.rotation.z=poseDamp(T,q.head.rotation.z,p[1]*.3*w,dt);
 if(q.tail){q.tail.rotation.y=Math.sin(clock*2.6)*.15+w*Math.sin(phase*pi*2)*.47;q.tail.rotation.z=w*.12}
 for(let i=0;i<q.frills.length;i++)q.frills[i].scale.setScalar(1+w*(p[9]===11?.22:.045));
 const style=p[9];q.fx.visible=Boolean(c&&w>.05&&e.hp!==0&&!(e.stun>0));q.fx.position.set(0,style===3?.2:style===7?.95:1.21,0);
 q.fx.rotation.y=phase*(style===5?3:style===9?2.1:.7);
 q.rings.forEach((r,i)=>{
  r.visible=q.fx.visible&&(style===1||style===3||style===5||style===7||style===10||style===11||i===0);
  const radius=(style===3?1.05:style===7?.82:style===5?.69:.56)+(.15+i*.13)*w+phase*.32;
  r.scale.setScalar(Math.max(.02,radius));
  r.rotation.set(style===3?pi/2:style===1?i*pi/3:style===7?i*pi/3:style===5?i*.59:style===11?i*pi*.25:0,style===7?i*.8:i*.36,phase*(style===5?3:1)+i*.36);
  r.position.set(0,style===3?i*.065:(i-1)*.09,0);
  r.material.opacity=(.18+.27*w)*(1-phase*.32);
 });
 q.bursts.forEach((b,i)=>{
  b.visible=q.fx.visible&&([3,6,9,11].includes(style))&&(i===0||style===6||style===11);
  b.rotation.set(style===3?pi/2:0,style===9?i*.42:i*.18,phase*.6+i*.35);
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

export function clearAnnualEnemyEffects(e){if(e.visualRig?.fx)e.visualRig.fx.visible=false;}
