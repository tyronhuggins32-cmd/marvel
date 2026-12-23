// Restore the reference-led silhouette the player preferred in 1.90.
// Geometry and appearance intentionally use that original art direction;
// the pose rig remains independently editable for each character instance.
export const BEN_SIZE=1.075;
export function createClassicBen192(T,body,{part,loft,stone,blue,black,eyeWhite,eyeBlue,gauss}){
 const eyeState=[0,0];
 // Closed lofts share their side UVs at the end-ring. On the visible fist
 // faces this stretches the stone into circular stripes. Give the actual
 // cap triangles their own planar stone coordinates without changing shape.
 function stoneCap(mesh,rings,detail,span){
  const old=mesh.geometry,g=old.index?old.toNonIndexed():old.clone(),uv=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;
  const start=(rings-1)*detail*6;
  for(let i=start;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);uv.setXY(i,.5+x/span,.5+z/span);if(n)n.setXYZ(i,0,p.getY(i)<(p.getY(start)+p.getY(start+3))*.5?-1:1,0);}
  uv.needsUpdate=true;if(n)n.needsUpdate=true;g.computeBoundingSphere();mesh.geometry=g;old.dispose();return mesh;
 }

loft(body,[[.92,.30,.19,0,.035],[1.00,.34,.22,0,.035],[1.12,.37,.24,0,.04],[1.25,.437,.283,0,.035],[1.39,.542,.322,0,.025],[1.52,.563,.326,0,.02],[1.63,.47,.27],[1.72,.33,.22],[1.81,.23,.19]],stone,48,(x,y,c)=>c>0?.065*gauss(Math.abs(x),y,.23,1.48,.22,.15)-.025*gauss(x,y,0,1.46,.045,.16):.035*gauss(x,y,0,1.34,.07,.30)-.025*gauss(Math.abs(x),y,.25,1.48,.16,.13));
// Annual 17 pp.21, 25, 32–33: deep blue gathered trunks with a
// distinct white waistband and visible dark fabric folds. The stone
// anatomy underneath and the existing independently moving legs stay put.
if(!blue.userData.tailored198){
 const n=128,p=new Uint8Array(n*n*4),bump=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=(y*n+x)*4,thread=.55+.45*Math.sin(x*Math.PI)*Math.cos(y*Math.PI),weave=((x+y)%4<2?1:0)*.035;
  const crease=.11*Math.sin(y*.23+Math.sin(x*.073)*1.6)+.06*Math.sin(y*.47-x*.034);
  const shade= Math.max(.64,Math.min(1.0,.87+crease+weave*.4));const v=Math.round(shade*255);
  p[k]=p[k+1]=p[k+2]=v;p[k+3]=255;
  const h=Math.round(126+24*thread+18*Math.sin(x*1.57)*Math.sin(y*1.57));bump[k]=bump[k+1]=bump[k+2]=h;bump[k+3]=255;
 }
 const tex=new T.DataTexture(p,n,n,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 const bumpMap=new T.DataTexture(bump,n,n,T.RGBAFormat);bumpMap.magFilter=bumpMap.minFilter=T.LinearFilter;bumpMap.needsUpdate=true;
 blue.color.setHex(0x235198);blue.roughness=.73;blue.metalness=0;blue.map=tex;blue.bumpMap=bumpMap;blue.bumpScale=.006;
 blue.userData.tailored198=true;blue.needsUpdate=true;
}
const trim=blue.clone();trim.name='Dark blue stitched piping';trim.color.setHex(0x122e65);trim.bumpMap=null;trim.map=null;trim.roughness=.78;
const beltMat=eyeWhite.clone();beltMat.name='Ivory woven waistband';beltMat.color.setHex(0xf6efdc);beltMat.roughness=.82;
const outfit=[];
function garment(m,name){m.name=name;m.userData.benGarment=true;m.userData.sculptedSurface=true;outfit.push(m);return m;}
function openBand(parent,rings,material,name,detail=40){
 const m=loft(parent,rings,material,detail),g=m.geometry;
 // Open actual sleeve hems: the original stone mesh remains intact.
 if(g.index){g.setIndex(Array.from(g.index.array.slice(0,(rings.length-1)*detail*6)));g.computeVertexNormals();}
 return garment(m,name);
}
const trunks=garment(loft(body,[[.758,.252,.202],[.780,.289,.220],[.809,.346,.259],[.835,.373,.277],[.859,.377,.280],[.880,.389,.289],[.907,.390,.285],[.929,.402,.299],[.952,.399,.294],[.975,.404,.295],[.999,.389,.281],[1.023,.377,.272],[1.044,.369,.259]],blue,64,
 (x,y,c)=>Math.sign(c)*Math.pow(Math.abs(c),.72)*(.008*Math.sin((y-.76)*77+x*10)+.005*Math.sin((y-.76)*112-x*14))*(1-Math.pow(Math.min(1,Math.abs(y-.90)/.15),2))), 'Tailored navy trunks with raised cloth folds');
// Separate raised waistband with rolled binding and a dark sewn edge.
openBand(body,[[.962,.405,.298],[.971,.413,.304],[.988,.407,.296],[1.010,.394,.281],[1.029,.382,.270],[1.044,.373,.263]],beltMat,'Separate raised ivory waistband',56);
openBand(body,[[.960,.406,.299],[.966,.414,.305],[.970,.413,.304]],trim,'Lower stitched waistband piping',56);
openBand(body,[[1.033,.389,.278],[1.040,.384,.274],[1.047,.376,.267]],beltMat,'Rolled upper waist seam',56);
const head=new T.Group();head.position.set(0,1.925,.045);head.scale.set(.91,1.01,.97);body.add(head);
let hr=[[-.24,.19,.17],[-.20,.240,.212],[-.12,.245,.212],[-.04,.237,.20],[.04,.268,.226],[.11,.245,.215],[.18,.225,.20],[.22,.19,.17],[.235,.12,.11],[.24,.002,.002]];
let dense=[];for(let j=0;j<hr.length-1;j++)for(let k=0;k<8;k++){let t=k/8;dense.push(hr[j].map((v,i)=>v+(hr[j+1][i]-v)*t))}dense.push(hr.at(-1));
const face=loft(head,dense,stone,80,(x,y,c)=>c>0?Math.pow(c,.7)*(.105*gauss(Math.abs(x),y,.13,.045,.17,.048)-.07*gauss(Math.abs(x),y,.12,-.025,.08,.04)+.07*gauss(x,y,0,-.055,.065,.08)+.045*gauss(Math.abs(x),y,.17,-.10,.09,.06)+.035*gauss(x,y,0,-.155,.20,.045)-.025*gauss(x,y,0,-.19,.18,.012)):0);
const eyes=[];
function socketDepth(x,y){
 const geo=face.geometry,pos=geo.attributes.position,idx=geo.index.array,ray=new T.Ray(new T.Vector3(x,y,1),new T.Vector3(0,0,-1)),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3();let z=-Infinity;
 for(let i=0;i<idx.length;i+=3){a.fromBufferAttribute(pos,idx[i]);b.fromBufferAttribute(pos,idx[i+1]);c.fromBufferAttribute(pos,idx[i+2]);if(ray.intersectTriangle(a,b,c,false,hit))z=Math.max(z,hit.z);}
 return Number.isFinite(z)?z:.145;
}
for(let s of [-1,1]){
 const x=s*.12,y=-.025,z=socketDepth(x,y);
 // Fit the little blue eyes to the old face's carved recess instead of
 // leaving them projecting from the brows when viewed from the side.
 part(new T.SphereGeometry(1,16,10),black,x,y,z+.010,.058,.031,.018,head);
 for(const [material,d,sx,sy,sz,segments,rings] of [[eyeWhite,.024,.041,.016,.009,16,10],[eyeBlue,.033,.014,.014,.005,12,8],[black,.037,.006,.008,.0025,10,8]]){const e=part(new T.SphereGeometry(1,segments,rings),material,x,y,z+d,sx,sy,sz,head);eyes.push({mesh:e,y,sy});}
}
const arms=[],legs=[],feet=[],elbows=[];
 // Preserve the old orange slab atlas while scaling the hand UV down so the
 // small knuckle and thumb surfaces read as coherent rock plates, not gravel.
 const handStone=stone.clone();
 if(stone.map){const handMap=stone.map.clone();handMap.repeat.set(.42,.52);handMap.needsUpdate=true;handStone.map=handMap;handStone.bumpMap=handMap;handStone.bumpScale=.021;}

for(const s of [-1,1]){
let arm=new T.Group();arm.position.set(s*.49,1.56,0);body.add(arm);
loft(arm,[[-.45,.145,.15,s*.10],[-.38,.16,.17,s*.10],[-.30,.185,.195,s*.085],[-.20,.210,.219,s*.06],[-.10,.225,.228,s*.025],[0,.234,.228],[.08,.20,.197,-s*.025],[.14,.12,.13,-s*.045],[.16,.025,.035,-s*.06]],stone,32,(x,y,c)=>.018*Math.abs(c)*Math.sin(y*12)*Math.sign(c));
let elbow=new T.Group();elbow.position.set(s*.10,-.38,0);arm.add(elbow);part(new T.SphereGeometry(1,20,14),stone,0,0,0,.147,.14,.148,elbow);
loft(elbow,[[-.36,.150,.158],[-.30,.172,.181],[-.23,.203,.207],[-.14,.223,.219],[-.05,.192,.194],[.04,.155,.16],[.085,.12,.12]],stone,32);
stoneCap(loft(elbow,[[-.56,.13,.12,0,.02],[-.51,.192,.163,0,.025],[-.43,.213,.185,0,.025],[-.35,.18,.155],[-.28,.15,.145]],handStone,32),5,32,.48);for(let i=0;i<3;i++){let x=(i-1)*.118,y=-.49+Math.abs(i-1)*.014;let finger=part(new T.DodecahedronGeometry(1,1),handStone,x,y,.155,.071,.087,.074,elbow);finger.rotation.z=(i-1)*.10;part(new T.DodecahedronGeometry(1,1),handStone,x,y-.043,.085,.066,.058,.077,elbow)}let thumb=part(new T.DodecahedronGeometry(1,1),handStone,-s*.155,-.39,.13,.088,.114,.085,elbow);thumb.rotation.z=s*.55;
arms.push(arm);elbows.push(elbow);
let leg=new T.Group();leg.position.set(s*.19,.85,0);body.add(leg);
loft(leg,[[-.45,.145,.15],[-.37,.16,.17],[-.28,.185,.19],[-.18,.208,.221],[-.08,.221,.226],[.04,.211,.215],[.13,.17,.17]],stone,32);
// Individually rigged open leg openings change naturally with the thigh,
// rather than the blue hip shape being painted onto bare rock.
openBand(leg,[[-.092,.229,.235],[-.078,.235,.240],[-.055,.231,.238],[-.020,.230,.237],[.035,.223,.226],[.084,.201,.204],[.122,.184,.183]],blue,(s<0?'Left':'Right')+' tailored leg panel',48);
openBand(leg,[[-.094,.232,.238],[-.086,.239,.244],[-.078,.236,.242]],trim,(s<0?'Left':'Right')+' bound cloth leg hem',48);
let knee=new T.Group();knee.position.y=-.38;leg.add(knee);part(new T.SphereGeometry(1,20,14),stone,0,0,0,.145,.13,.15,knee);
loft(knee,[[-.39,.137,.145],[-.30,.152,.163],[-.22,.176,.184],[-.12,.192,.199],[-.03,.16,.17],[.08,.135,.14]],stone,32);
let foot=new T.Group();foot.position.set(0,-.36,0);knee.add(foot);
stoneCap(loft(foot,[[-.105,.181,.251,0,.10],[-.095,.188,.267,0,.10],[-.075,.196,.277,0,.10],[-.04,.197,.271,0,.10],[-.015,.191,.26,0,.09],[.025,.175,.228,0,.06],[.055,.159,.20,0,.04],[.13,.138,.151]],stone,40,(x,y,c)=>{
  // Three shallow stone toe lobes, sculpted directly into the original foot.
  if(c<=0)return 0;const toeWeight=gauss(x,y,0,-.057,.182,.07),lobes=.014*(gauss(x,y,-.107,-.052,.07,.08)+gauss(x,y,0,-.052,.076,.08)+gauss(x,y,.107,-.052,.07,.08));
  const clefts=.008*(gauss(x,y,-.053,-.055,.020,.065)+gauss(x,y,.053,-.055,.020,.065));return Math.pow(c,3)*toeWeight*(lobes-clefts);
 }),8,40,.56);
feet.push(foot);legs.push({leg,knee});
}

 let clock=0,nextBlink=3.2,effort=0;function updateExpression(dt,{active=true,effort:e=0,alert=0}={}){
  clock+=Math.max(0,Math.min(.066,dt));if(clock>nextBlink+.14){clock=0;nextBlink=2.6+1.4*(.5+.5*Math.sin(nextBlink*7.13));}
  const blink=Math.max(0,1-Math.abs(clock-nextBlink)/.11);effort=T.MathUtils.damp(effort,active?T.MathUtils.clamp(e*.58+alert*.22,0,1):0,10,dt);
  const height=Math.max(.14,1-.25*effort-.8*blink);for(const q of eyes){q.mesh.scale.y=q.sy*height;q.mesh.position.y=q.y;}
  eyeState[0]=effort;eyeState[1]=blink;
 }
 let bodyVertices=0;body.traverse(o=>{if(o.isMesh)bodyVertices+=o.geometry?.attributes?.position?.count||0;});
 body.userData.modelVersion='1.93 refined classic Thing silhouette · tailored 1.98 uniform';body.userData.comicReference='Fantastic Four Annual 17: pages 21, 22, 25, 32–33; Annual 18 period styling; preferred classic geometry retained';
 return {head,arms,elbows,legs,feet,model:{root:body,face,trunks,outfit,bodyVertices,eyeState,updateExpression}};
}
