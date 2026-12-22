// Character art based on the user's Annual 17–19 reference scans.
// Mesh sweeps use continuous tapered cross sections, not disconnected hair spheres.
function lock(T,parent,material,points,width,depth){
 const spline=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),v=[],idx=[],n=12,ring=10;
 for(let i=0;i<=n;i++){const t=i/n,p=spline.getPoint(t),dir=spline.getTangent(t),side=new T.Vector3().crossVectors(dir,new T.Vector3(0,0,1)).normalize();if(side.lengthSq()<.001)side.set(1,0,0);const up=new T.Vector3().crossVectors(dir,side).normalize();const taper=.18+.82*Math.sin(Math.PI*(t*.93+.04));for(let j=0;j<ring;j++){const a=j/ring*Math.PI*2,q=p.clone().addScaledVector(side,Math.cos(a)*width*taper).addScaledVector(up,Math.sin(a)*depth*taper);v.push(q.x,q.y,q.z);}}
 for(let i=0;i<n;i++)for(let j=0;j<ring;j++){const a=i*ring+j,b=i*ring+(j+1)%ring;idx.push(a,b,a+ring,b,b+ring,a+ring);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();const o=new T.Mesh(g,material);o.castShadow=true;parent.add(o);return o;
}
const l=(T,head,m,p,w,d)=>lock(T,head,m,p,w,d);
export function sculptReedHair(T,head,mat,loft){
 const brown=mat(0x614326),light=mat(0x7b5530),silver=mat(0xd6d8d7),shade=mat(0x999da1);
 loft(head,[[.06,.12,.112,0,-.015],[.12,.128,.118,0,-.015],[.175,.12,.112,0,-.018],[.201,.085,.085,0,-.019],[.218,.005,.005]],brown,40);
 // Volume at the crown; the white temples are swept continuously back around both sides.
 for(const s of [-1,1]){
  for(let k=0;k<7;k++){const y=.014+k*.012,z=.057-k*.009;l(T,head,k%3?silver:shade,[[s*.108,y,z],[s*.126,y+.018,-.003],[s*.118,y+.035,-.085],[s*.077,y+.052,-.113]],.013,.013);}
 }
 for(let k=0;k<9;k++){const x=(k-4)*.025;l(T,head,k%3?brown:light,[[x*.9,.151,.087],[x+.015,.193+.009*Math.cos(k),.065],[x+.011,.207+.009*Math.cos(k),-.020],[x*.78,.172,-.1]],.020,.014);}
 l(T,head,light,[[.036,.218,.075],[.021,.181,.115],[-.009,.155,.119],[-.025,.135,.112]],.019,.013);
}
export function buildSueV155(T,scene,mat,part,loft){
 const contour=(parent,rings,material,detail)=>loft(parent,[...rings].sort((a,b)=>a[0]-b[0]),material,detail);
 const g=new T.Group();g.position.set(0,0,6);scene.add(g);
 const suit=mat(0x12558c),cream=mat(0xf1f0e5),skin=mat(0xf2bd9c),hair=mat(0xd6a42c),gold=mat(0xf1cb51),shade=mat(0xad7820),brow=mat(0x80512d),lip=mat(0xb76563),eyeWhite=mat(0xf8f2dc),iris=mat(0x3c7790);
 const body=new T.Group();g.add(body);
 const b=contour(body,[[.84,.16,.105],[.94,.225,.14],[1.04,.225,.135],[1.14,.156,.104],[1.24,.165,.12],[1.34,.214,.147],[1.46,.23,.14],[1.52,.19,.12],[1.57,.09,.08]],suit,48);
 contour(body,[[1.035,.230,.147],[1.09,.205,.139],[1.10,.192,.123]],cream,48);
 contour(body,[[1.455,.241,.159],[1.50,.218,.150],[1.55,.154,.114],[1.60,.079,.079]],cream,48);
 contour(body,[[1.575,.073,.073],[1.68,.069,.07]],skin,36);
 const head=new T.Group();head.position.y=1.793;body.add(head);
 contour(head,[[-.155,.045,.047,0,.026],[-.13,.077,.068,0,.015],[-.08,.101,.088],[0,.112,.098],[.07,.106,.093],[.13,.090,.083],[.155,.047,.046]],skin,48);
 const ell=(m,x,y,z,rx,ry,rz)=>part(new T.SphereGeometry(1,20,14),m,x,y,z,rx,ry,rz,head);
 ell(skin,0,-.022,.094,.018,.026,.024);
 ell(lip,0,-.087,.087,.036,.009,.008);
 for(const s of [-1,1]){
  ell(skin,s*.104,-.015,-.006,.019,.028,.019);
  ell(eyeWhite,s*.043,.021,.093,.029,.013,.010);ell(iris,s*.043,.021,.102,.011,.011,.004);ell(brow,s*.043,.021,.105,.005,.006,.002);
  l(T,head,brow,[[s*.019,.048,.095],[s*.046,.057,.098],[s*.073,.048,.080]],.006,.003);
 }
 // Annual 17 and 18: short, full, layered blonde waves, not Sharon's shag or Annual 19's longer curls.
 contour(head,[[ -.11,.095,.07,0,-.061],[-.02,.126,.09,0,-.041],[.07,.134,.095,0,-.036],[.16,.11,.095,0,-.026],[.188,.063,.06,0,-.015],[.198,.004,.004]],hair,48);
 for(const s of [-1,1])for(let i=0;i<7;i++){
  const y=.115-i*.031;
  l(T,head,i%3===0?shade:gold,[[s*.058,y+.052,.013],[s*.139,y+.044,.039],[s*.132,y-.011,.053],[s*.142,y-.048,.035],[s*.102,y-.07,.005]],.030,.024);
  l(T,head,i%2?gold:hair,[[s*.075,y+.04,-.053],[s*.132,y+.018,-.077],[s*.13,y-.029,-.072],[s*.085,y-.057,-.095]],.035,.026);
 }
 for(let i=0;i<6;i++){const x=(i-2.5)*.035;l(T,head,i%2?gold:hair,[[x*.7,.17,-.04],[x,.188,.018],[x+.018,.151,.079],[x-.015,.114,.092]],.033,.025);}
 l(T,head,gold,[[.018,.183,.04],[-.004,.150,.092],[-.035,.104,.103],[-.055,.12,.089]],.027,.019);
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const arm=new T.Group();arm.position.set(s*.225,1.46,0);body.add(arm);arms.push(arm);
  contour(arm,[[.035,.062,.065],[-.045,.080,.074],[-.14,.063,.062],[-.275,.052,.053]],suit,40);
  const elbow=new T.Group();elbow.position.y=-.275;arm.add(elbow);
  contour(elbow,[[.015,.053,.054],[-.10,.058,.058],[-.21,.039,.043]],suit,40);
  contour(elbow,[[-.13,.062,.063],[-.22,.046,.047],[-.30,.043,.029],[-.325,.022,.02]],cream,40);
  part(new T.SphereGeometry(1,16,10),cream,-s*.035,-.255,.014,.018,.035,.019,elbow);
  const leg=new T.Group();leg.position.set(s*.109,.93,0);g.add(leg);legs.push(leg);
  contour(leg,[[.02,.103,.106],[-.13,.111,.113],[-.25,.085,.084],[-.42,.057,.062]],suit,40);
  const knee=new T.Group();knee.position.y=-.42;leg.add(knee);
  contour(knee,[[.012,.059,.065],[-.11,.071,.073],[-.25,.05,.054],[-.41,.040,.046]],suit,40);
  contour(knee,[[-.27,.055,.057],[-.40,.047,.052],[-.45,.060,.092,0,.025],[-.48,.064,.096,0,.029],[-.51,.06,.087,0,.025]],cream,40);
  leg.userData.knee=knee;arm.userData.elbow=elbow;arm.rotation.z=s*.08;
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const c=canvas.getContext('2d');c.fillStyle='#f9f5e8';c.beginPath();c.arc(64,64,59,0,Math.PI*2);c.fill();c.fillStyle='#132d4d';c.textAlign='center';c.textBaseline='middle';c.font='bold 96px sans-serif';c.fillText('4',64,66);
 const badge=new T.Mesh(new T.PlaneGeometry(.17,.17),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}));badge.position.set(0,1.39,.155);body.add(badge);
 g.traverse(o=>{if(o.isMesh)o.userData.annualCharacter=true});
 return {g,name:'SUE',b,walkRig:{arms,legs,body,phase:0,last:null}};
}
export function updateAnnualGait(T,actor,dt,speed){
 const rig=actor.walkRig;if(!rig)return;
 const speedN=T.MathUtils.clamp(speed/3,0,1);rig.phase+=(speed>.06?speed/(2*.48):0)*dt*Math.PI*2;
 for(let i=0;i<2;i++){const t=rig.phase+i*Math.PI,leg=rig.legs[i],arm=rig.arms[i];leg.rotation.x=T.MathUtils.damp(leg.rotation.x,Math.sin(t)*.37*speedN,11,dt);if(leg.userData.knee)leg.userData.knee.rotation.x=T.MathUtils.damp(leg.userData.knee.rotation.x,Math.max(0,-Math.cos(t))*.45*speedN,10,dt);arm.rotation.x=T.MathUtils.damp(arm.rotation.x,-Math.sin(t)*.30*speedN,10,dt);if(arm.userData.elbow)arm.userData.elbow.rotation.x=-.12-Math.max(0,Math.sin(t))*.25*speedN;}
 if(rig.body)rig.body.position.y=T.MathUtils.damp(rig.body.position.y,Math.abs(Math.sin(rig.phase))*.027*speedN,10,dt);
}
