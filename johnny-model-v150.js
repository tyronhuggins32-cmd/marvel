// Johnny Storm rebuilt character mesh, authored for the Fantastic Four Annual 17/19 visual references.
// Separate, explicit anatomical components retain the gameplay rig contract.
export function createJohnnyV150(T,johnny,mat,part,loft){
 const jSuit=mat(0x175b97),jWhite=mat(0xf6f3eb),jSkin=mat(0xeeba98),jHair=mat(0xd7a83c);
 const jFlame=new T.MeshStandardMaterial({color:0xd82b12,emissive:0xff3100,emissiveIntensity:.85,roughness:.8});
 const hatch=document.createElement('canvas');hatch.width=128;hatch.height=128;const hctx=hatch.getContext('2d');hctx.fillStyle='#fff2d7';hctx.fillRect(0,0,128,128);hctx.strokeStyle='#a05037';hctx.lineWidth=2;for(let x=-24;x<152;x+=13){hctx.beginPath();hctx.moveTo(x,0);hctx.lineTo(x+14,128);hctx.stroke()}const hatchMap=new T.CanvasTexture(hatch);hatchMap.colorSpace=T.SRGBColorSpace;hatchMap.wrapS=hatchMap.wrapT=T.RepeatWrapping;hatchMap.repeat.set(1.8,1);jFlame.map=hatchMap;
 const jParts=[],jHuman=[],jArms=[],jLegs=[],jHairRig=[],hairShade=mat(0xa37928),ink=mat(0x283a49),iris=mat(0x75a3b7),lip=mat(0xb67769);
 const add=(parent,g,m,x=0,y=0,z=0,sx=1,sy=1,sz=1,human=false)=>{
   const o=part(g,m,x,y,z,sx,sy,sz,parent);o.userData.inkWidth=.0008;
   if(human)jHuman.push(o);else jParts.push({mesh:o,m});return o;
 };
 const body=(parent,rings,m,res=40,relief=null)=>{let o=loft(parent,rings,m,res,relief);o.userData.inkWidth=.001;jParts.push({mesh:o,m});return o};
 const faceMesh=(parent,rings,m,res=40)=>{let o=loft(parent,rings,m,res);o.userData.inkWidth=.001;jHuman.push(o);return o};
 const line=(parent,points,m,width=.0015,human=false)=>{let curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return add(parent,new T.TubeGeometry(curve,Math.max(12,points.length*6),width,5,false),m,0,0,0,1,1,1,human)};
 // Comic page 21: compact athletic torso, flat integrated white shoulder yoke.
 const rings=[[.84,.151,.105],[.95,.163,.113],[1.08,.168,.118],[1.19,.185,.126],[1.29,.205,.137],[1.36,.222,.141],[1.41,.222,.137],[1.46,.193,.120],[1.51,.125,.087],[1.55,.075,.066]];
 body(johnny,rings,jSuit,48);
 body(johnny,[[.88,.160,.115],[.93,.168,.119],[.945,.168,.120]],jWhite,40);
 // Close-fitting yoke on the torso, with sloped shoulder and clean neckline.
 {const N=64,R=12,v=[],idx=[];
 const sample=y=>{let k=0;while(k<rings.length-2&&rings[k+1][0]<y)k++;const a=rings[k],b=rings[k+1],t=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1);return [T.MathUtils.lerp(a[1],b[1],t),T.MathUtils.lerp(a[2],b[2],t)]};
 for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){const angle=i/N*Math.PI*2,s=Math.sin(angle),co=Math.cos(angle),edge=1.432-.066*Math.max(0,co),y=T.MathUtils.lerp(1.54,edge,j/R),rad=sample(y);
 v.push((rad[0]+.006)*Math.sign(s)*Math.pow(Math.abs(s),.86),y,(rad[1]+.006)*Math.sign(co)*Math.pow(Math.abs(co),.86));
 if(j<R&&i<N){let k=j*(N+1)+i,n=k+N+1;idx.push(k,k+1,n,k+1,n+1,n)}}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();
 const yoke=add(johnny,geo,jWhite);yoke.material.side=T.DoubleSide;
 }
 body(johnny,[[1.525,.072,.063],[1.57,.062,.057],[1.61,.061,.055]],jWhite,32);
 body(johnny,[[1.604,.060,.054],[1.651,.055,.053]],jSkin,32);
 // The shoulder yoke is surface-fitted, with no intersecting decorative strips.
 // Comic-style face: shorter angular jaw, narrower eyes, flat iris geometry.
 const jHead=new T.Group();jHead.position.set(0,1.726,.003);johnny.add(jHead);
 faceMesh(jHead,[[-.135,.035,.032],[-.112,.066,.058],[-.083,.084,.078],[-.047,.095,.091],[0,.099,.099],[.048,.098,.097],[.092,.085,.080],[.129,.065,.058],[.151,.027,.030]],jSkin,56);
 for(const s of [-1,1]){
  add(jHead,new T.SphereGeometry(1,16,10),jSkin,s*.095,-.016,-.005,.013,.025,.016,true);
  add(jHead,new T.SphereGeometry(1,20,12),jWhite,s*.041,.015,.096,.023,.010,.003,true);
  add(jHead,new T.SphereGeometry(1,16,10),iris,s*.042,.014,.099,.008,.007,.002,true);
  add(jHead,new T.SphereGeometry(1,12,8),ink,s*.043,.014,.101,.003,.003,.001,true);
  line(jHead,[[s*.018,.037,.096],[s*.046,.043,.097],[s*.074,.034,.085]],hairShade,.003,true);
  line(jHead,[[s*.018,.009,.097],[s*.044,.008,.099],[s*.070,.012,.086]],ink,.0014,true);
  line(jHead,[[s*.063,-.061,.061],[s*.040,-.102,.051],[0,-.126,.035]],lip,.001,true);
 }
 add(jHead,new T.SphereGeometry(1,18,12),jSkin,0,-.026,.097,.013,.026,.013,true);
 line(jHead,[[-.010,-.051,.107],[0,-.054,.109],[.010,-.051,.107]],ink,.0009,true);
 line(jHead,[[-.024,-.083,.078],[0,-.088,.083],[.024,-.083,.078]],lip,.0017,true);
 // Annual 17 pp.19–20 and Annual 19 p.11: red anatomical face with gold eyes,
 // black-red hatching, and a separate swept crown of bright comic flames.
 // This geometry is NOT part of the human-only jHuman visibility array.
 const jBurningHead=new T.Group();jBurningHead.name='Johnny flame-on head';jBurningHead.visible=false;jHead.add(jBurningHead);
 const hotFace=new T.MeshStandardMaterial({color:0xd72b15,emissive:0x9a1000,emissiveIntensity:.62,roughness:.72,map:hatchMap});
 const hotShadow=new T.MeshBasicMaterial({color:0x691c17}),hotGold=new T.MeshBasicMaterial({color:0xffef57});
 const burningSurface=loft(jBurningHead,[[-.135,.035,.032],[-.112,.066,.058],[-.083,.084,.078],[-.047,.095,.091],[0,.099,.099],[.048,.098,.097],[.092,.085,.080],[.129,.065,.058],[.151,.027,.030],[.156,.002,.002]],hotFace,56);
 const addFire=(geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.userData.flameVisual=true;o.castShadow=false;jBurningHead.add(o);return o};
 burningSurface.userData.flameVisual=true;
 function fieryLine(points,width=.0015){const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return addFire(new T.TubeGeometry(c,18,width,5,false),hotShadow)}
 for(const side of [-1,1]){
  const eyeShape=new T.Shape();eyeShape.moveTo(-.018,0);eyeShape.quadraticCurveTo(-.004,.012,.020,.003);eyeShape.quadraticCurveTo(.003,-.010,-.018,0);
  const eye=addFire(new T.ShapeGeometry(eyeShape,10),hotGold,side*.041,.017,.102);eye.rotation.y=side*.2;eye.rotation.z=side*-.17;
  fieryLine([[side*.019,.034,.101],[side*.045,.041,.101],[side*.070,.031,.091]],.0025);
  fieryLine([[side*.016,-.035,.105],[side*.029,-.05,.098],[side*.061,-.057,.083]],.0014);
  const nearEar=addFire(new T.SphereGeometry(1,16,12),hotFace,side*.095,-.015,-.006);nearEar.scale.set(.013,.026,.015);
 }
 const nose=addFire(new T.SphereGeometry(1,18,12),hotFace,0,-.022,.097);nose.scale.set(.014,.025,.015);
 fieryLine([[-.026,-.084,.081],[0,-.082,.087],[.026,-.084,.081]],.0024);
 for(let i=0;i<12;i++){
  const a=i*Math.PI*2/12,si=Math.sin(a),co=Math.cos(a);
  // In front, stop at brow; around sides and back, engrave the red silhouette.
  const y0=co>.65?.055:-.080;
  fieryLine([[si*.091,y0,co*.092],[si*.096,.051,co*.091],[si*.080,.095,co*.077],[si*.041,.130,co*.047]],.00125);
 }
 const jFireTongues=[];
 const fireOuter=new T.MeshBasicMaterial({color:0xff8b15,side:T.DoubleSide});
 const fireInner=new T.MeshBasicMaterial({color:0xffec57,side:T.DoubleSide});
 for(let i=0;i<7;i++){
  const a=(i/7)*Math.PI*2,spread=.045+.018*Math.sin(i*2.4),height=.14+.085*(i%3)/2;
  const pivot=new T.Group();pivot.position.set(Math.sin(a)*.053,.10,Math.cos(a)*.052);pivot.rotation.y=a;jBurningHead.add(pivot);jFireTongues.push({pivot,phase:i*1.7,height});
  function tongue(scale,mat,z){const f=new T.Shape();f.moveTo(-spread*scale,0);f.quadraticCurveTo(-spread*.9*scale,height*.38,-spread*.30*scale,height*.55);f.quadraticCurveTo(spread*.50*scale,height*.74,spread*.42*scale,height);f.quadraticCurveTo(spread*1.0*scale,height*.51,spread*.33*scale,height*.23);f.quadraticCurveTo(spread*.75*scale,height*.09,spread*.45*scale,0);f.closePath();const mesh=new T.Mesh(new T.ShapeGeometry(f,9),mat);mesh.position.z=z;mesh.userData.flameVisual=true;pivot.add(mesh)}
  tongue(1,fireOuter,0);tongue(.56,fireInner,.0015);
 }
 function updateBurningHead(time,flight=false){
  for(const q of jFireTongues){const w=time*10+q.phase;q.pivot.rotation.x=(flight?-.44:-.10)+Math.sin(w)*.16;q.pivot.rotation.z=Math.sin(w*.8)*.11;q.pivot.scale.y=1+Math.sin(w)*.12;}
 }
 // Short, side-parted sculpted hair from the comic, no dangling rope strands.
 {const N=64,R=24,v=[],idx=[];for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){
 const a=i/N*Math.PI*2,co=Math.cos(a),si=Math.sin(a),theta=.01+(1.55+.22*Math.max(0,-co)+.10*Math.abs(si))*j/R;
 const radius=.112+.004*Math.cos(6*a)*Math.sin(theta);
 v.push(radius*Math.sin(theta)*si,.025+.136*Math.cos(theta),-.009+(radius-.003)*Math.sin(theta)*co);
 if(j<R&&i<N){const k=j*(N+1)+i,n=k+N+1;idx.push(k,k+1,n,k+1,n+1,n)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();
 const cap=add(jHead,geo,jHair,0,0,0,1,1,1,true);cap.material.side=T.DoubleSide;
 }
 function hairLock(pts,thick){const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
 const mesh=add(jHead,new T.TubeGeometry(curve,12,thick,5,false),jHair,0,0,0,1,1,1,true);
 const hairLine=line(jHead,pts,hairShade,.0006,true);jHairRig.push({mesh,line:hairLine,x:0,z:0,vx:0,vz:0});
 }
 for(let i=0;i<8;i++){const x=-.085+i*.024;hairLock([[x+.025,.142,-.018],[x+.032,.151,.030],[x+.015,.134,.073],[x-.010,.103,.103]],.012)}
 for(const s of [-1,1])hairLock([[s*.081,.126,-.027],[s*.106,.085,.002],[s*.102,.042,.031]],.008);
 // The suit's blue shoulder caps meet the fitted white yoke.
 // Shoulder pivot, biceps, elbows and hands are all newly authored segments.
 for(const s of [-1,1]){let a=new T.Group();a.position.set(s*.213,1.409,-.009);johnny.add(a);
 body(a,[[-.315,.044,.045],[-.255,.049,.052],[-.205,.058,.061],[-.147,.067,.069],
 [-.087,.072,.069],[-.025,.076,.073],[.043,.066,.062],[.089,.030,.031]],jSuit,32);
 add(a,new T.SphereGeometry(1,24,16),jSuit,0,.008,0,.069,.073,.070);
 let elbow=new T.Group();elbow.position.y=-.295;a.add(elbow);
 body(elbow,[[-.113,.050,.051],[-.050,.058,.056],[.026,.052,.052]],jSuit,26);
 body(elbow,[[-.252,.042,.044],[-.214,.046,.048],[-.150,.057,.055],[-.107,.057,.057]],jWhite,28);
 body(elbow,[[-.301,.045,.031],[-.274,.051,.04],[-.244,.050,.044]],jWhite,20);
 for(let i=0;i<4;i++){let x=(i-1.5)*.022,len=[.049,.063,.058,.046][i],r=.0105;
 body(elbow,[[-.306-len,r*.6,r*.7,x,.022],[-.293-len,r,r,x,.024],
 [-.315,r,r,x,.010],[-.286,r*.9,r*.9,x,.006]],jWhite,12)}
 body(elbow,[[-.338,.008,.009,s*.046,.032],[-.308,.014,.016,s*.056,.029],
 [-.283,.015,.016,s*.051,.020],[-.261,.011,.012,s*.042,.009]],jWhite,14);
 jArms.push({a,elbow});
 let l=new T.Group();l.position.set(s*.105,.89,0);johnny.add(l);
 body(l,[[-.438,.052,.062],[-.388,.063,.071],[-.315,.074,.079],[-.237,.085,.09],[-.120,.097,.101],[.04,.102,.105]],jSuit,32);
 let k=new T.Group();k.position.y=-.398;l.add(k);
 body(k,[[-.152,.057,.059],[-.093,.063,.064],[-.022,.061,.061],[.023,.061,.062]],jSuit,28);
 body(k,[[-.399,.046,.057],[-.345,.051,.061],[-.274,.061,.071],[-.205,.071,.076],[-.155,.077,.077],[-.114,.073,.073]],jWhite,28);
 add(k,new T.SphereGeometry(1,20,12),jWhite,0,-.438,.053,.067,.045,.134);
 body(k,[[-.458,.051,.086,0,.038],[-.432,.061,.103,0,.041],[-.400,.057,.078,0,.013]],jWhite,24);
 jLegs.push({l,k})}
 // Classic chest badge in perspective, curved to the uniform.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const q=canvas.getContext('2d');
 q.fillStyle='#f7f5ef';q.beginPath();q.arc(128,128,119,0,2*Math.PI);q.fill();q.strokeStyle='#1e3346';q.lineWidth=8;q.stroke();
 q.fillStyle='#1e3346';q.font='bold 190px Arial, sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('4',128,139);
 const badgeGeo=new T.PlaneGeometry(.163,.163,14,14),pos=badgeGeo.attributes.position;
 for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i);pos.setZ(i,.012+.13*y-.8*x*x)}badgeGeo.computeVertexNormals();
 add(johnny,badgeGeo,new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,side:T.DoubleSide}),0,1.280,.162,1,1,1,true);
 jHuman.forEach(o=>{o.userData.annualCharacter=true});johnny.userData.modelVersion='V1.56';johnny.userData.comicReference='Fantastic Four Annuals 17 and 19';
 return {jSuit,jWhite,jSkin,jHair,jFlame,jParts,jHuman,jArms,jLegs,jHairRig,jHead,jBurningHead,updateBurningHead};
}

// The burning and ordinary faces are mutually exclusive. Keep the burning
// anatomical head visible independently of billboard smoke/fire FX.
export function setJohnnyFlameForm(model,on,flameMaterial){
 for(const o of model.jParts)o.mesh.material=on?flameMaterial:o.m;
 for(const o of model.jHuman)o.visible=!on;
 model.jBurningHead.visible=!!on;
}
