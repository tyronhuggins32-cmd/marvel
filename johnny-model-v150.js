// Johnny Storm rebuilt character mesh, authored for the Fantastic Four Annual 17/19 visual references.
// Separate, explicit anatomical components retain the gameplay rig contract.
export function createJohnnyV150(T,johnny,mat,part,loft){
 const jSuit=mat(0x175b97),jWhite=mat(0xf6f3eb),jSkin=mat(0xeeba98),jHair=mat(0xd7a83c);
 const jFlame=new T.MeshStandardMaterial({color:0xd82b12,emissive:0xff3100,emissiveIntensity:.85,roughness:.8});
 const jParts=[],jHuman=[],jArms=[],jLegs=[],jHairRig=[],hairShade=mat(0xa37928),ink=mat(0x283a49),iris=mat(0x75a3b7),lip=mat(0xb67769);
 const add=(parent,g,m,x=0,y=0,z=0,sx=1,sy=1,sz=1,human=false)=>{
   const o=part(g,m,x,y,z,sx,sy,sz,parent);o.userData.inkWidth=.0008;
   if(human)jHuman.push(o);else jParts.push({mesh:o,m});return o;
 };
 const body=(parent,rings,m,res=40,relief=null)=>{let o=loft(parent,rings,m,res,relief);o.userData.inkWidth=.001;jParts.push({mesh:o,m});return o};
 const faceMesh=(parent,rings,m,res=40)=>{let o=loft(parent,rings,m,res);o.userData.inkWidth=.001;jHuman.push(o);return o};
 const line=(parent,points,m,width=.0015,human=false)=>{let curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return add(parent,new T.TubeGeometry(curve,Math.max(12,points.length*6),width,5,false),m,0,0,0,1,1,1,human)};
 const rings=[[.84,.164,.112],[.90,.175,.115],[.98,.174,.110],[1.05,.169,.110],[1.11,.183,.121],
 [1.18,.200,.138],[1.25,.226,.153],[1.32,.253,.163],[1.38,.269,.162],[1.43,.267,.148],
 [1.47,.240,.126],[1.50,.194,.105],[1.53,.115,.078],[1.56,.076,.068]];
 const gaussian=(v,c,w)=>Math.exp(-Math.pow((v-c)/w,2));
 body(johnny,rings,jSuit,52,(x,y,c)=>c>0?(.012*gaussian(Math.abs(x),.12,.09)*gaussian(y,1.32,.08)-.003*gaussian(Math.abs(x),.09,.04)*gaussian(y,1.09,.08)):-.007*gaussian(Math.abs(x),.17,.08)*gaussian(y,1.31,.12));
 body(johnny,[[.87,.168,.116],[.91,.176,.117],[.94,.177,.118]],jWhite,32);
 const neck=body(johnny,[[1.54,.087,.076],[1.59,.075,.072],[1.618,.071,.067]],jWhite,32);
 body(johnny,[[1.615,.071,.068],[1.665,.067,.066]],jSkin,30);
 // A single surface-fitted white shoulder yoke rather than overlapping torso tubes.
 {const N=72,R=14,v=[],idx=[],uv=[];
 function sample(y){let k=0;while(k<rings.length-2&&rings[k+1][0]<y)k++;let a=rings[k],b=rings[k+1],t=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1);return [T.MathUtils.lerp(a[1],b[1],t),T.MathUtils.lerp(a[2],b[2],t)]}
 for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){let a=i/N*Math.PI*2,co=Math.cos(a),si=Math.sin(a),edge=1.470-.044*Math.abs(si)-.018*Math.max(0,-co),y=T.MathUtils.lerp(1.54,edge,j/R),rad=sample(y);
 v.push((rad[0]+.007)*si,y,(rad[1]+.007)*co);uv.push(i/N,j/R);
 if(j<R&&i<N){let k=j*(N+1)+i,b=k+N+1;idx.push(k,k+1,b,k+1,b+1,b)}}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();let o=add(johnny,geo,jWhite);o.material.side=T.DoubleSide;
 }
 for(const s of [-1,1]){line(johnny,[[s*.155,1.24,.137],[s*.162,1.16,.129],[s*.172,1.10,.121]],ink,.0012);
 line(johnny,[[s*.172,1.48,.077],[s*.213,1.453,.081],[s*.25,1.40,.016]],hairShade,.0016)}
 // Face and head proportions are based on Annual 19 closeups, not spherical doll features.
 // Anatomical collar: angled trapezius bridges the neck into each shoulder.
 for(const s of [-1,1]){
  const trapezius=body(johnny,[[1.455,.055,.050,s*.213,-.002],[1.485,.073,.055,s*.175,-.002],[1.526,.066,.055,s*.119,-.003],[1.558,.044,.046,s*.081,-.004]],jWhite,28);
  trapezius.rotation.z=s*.045;
  line(johnny,[[s*.075,1.566,.058],[s*.120,1.528,.076],[s*.188,1.472,.072]],ink,.0011);
 }
 const jHead=new T.Group();jHead.position.set(0,1.741,.013);johnny.add(jHead);
 faceMesh(jHead,[[-.170,.032,.038,0,.021],[-.147,.048,.054,0,.017],[-.121,.071,.076,0,.010],
 [-.079,.091,.086],[-.038,.101,.098],[.004,.108,.104],[.048,.109,.102],
 [.101,.104,.094],[.141,.086,.074],[.174,.050,.049],[.190,.011,.016]],jSkin,56);
 add(jHead,new T.SphereGeometry(1,20,12),jSkin,0,-.036,.117,.019,.034,.024,true);
 for(const s of [-1,1]){add(jHead,new T.SphereGeometry(1,12,8),jSkin,s*.104,-.021,-.012,.016,.031,.022,true);
 add(jHead,new T.SphereGeometry(1,24,14),jWhite,s*.047,.024,.105,.026,.010,.008,true);
 add(jHead,new T.SphereGeometry(1,16,10),iris,s*.048,.024,.113,.010,.009,.003,true);
 add(jHead,new T.SphereGeometry(1,12,8),ink,s*.048,.024,.116,.004,.006,.002,true);
 line(jHead,[[s*.021,.045,.105],[s*.048,.048,.109],[s*.075,.042,.098]],hairShade,.0038,true);
 line(jHead,[[s*.020,.014,.107],[s*.050,.014,.109],[s*.074,.019,.099]],ink,.0015,true);
 line(jHead,[[s*.056,-.060,.09],[s*.079,-.061,.083]],lip,.001,true)}
 line(jHead,[[-.026,-.087,.096],[0,-.093,.107],[.026,-.087,.096]],lip,.0022,true);
 line(jHead,[[-.018,-.100,.099],[0,-.104,.101],[.018,-.099,.099]],lip,.0012,true);
 line(jHead,[[-.011,-.043,.133],[0,-.045,.134],[.011,-.043,.133]],ink,.0011,true);
 // Sculpted jaw shadow and temple planes improve the comic-book head silhouette.\n for(const s of [-1,1]){add(jHead,new T.SphereGeometry(1,18,12),jSkin,s*.073,-.095,.033,.028,.042,.039,true);line(jHead,[[s*.073,-.114,.062],[s*.045,-.151,.049],[0,-.167,.041]],lip,.0011,true)}\n // Tapered low nape and swept, layered blond locks.
 {let N=64,R=25,v=[],idx=[];for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){let a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a),edge=1.43+.59*Math.max(0,-c)+.16*Math.abs(s)-.27*Math.max(0,c),theta=.01+edge*j/R,r=.138+.003*Math.cos(a*13)*Math.sin(theta);
 v.push(r*Math.sin(theta)*s,.033+.155*Math.cos(theta),-.01+(r-.004)*Math.sin(theta)*c);
 if(j<R&&i<N){let k=j*(N+1)+i,b=k+N+1;idx.push(k,k+1,b,k+1,b+1,b)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();let o=add(jHead,g,jHair,0,0,0,1,1,1,true);o.material.side=T.DoubleSide}
 function hairLock(pts,thick){let c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),verts=[],idx=[],N=20,S=7;
 for(let j=0;j<=N;j++){let t=j/N,p=c.getPoint(t),v=c.getTangent(t),side=new T.Vector3().crossVectors(v,new T.Vector3(0,0,1));if(side.lengthSq()<.001)side.set(1,0,0);side.normalize();
 let normal=new T.Vector3().crossVectors(side,v).normalize(),radius=thick*Math.pow(1-t,.7)+.0005;
 for(let k=0;k<S;k++){let a=k/S*Math.PI*2,q=p.clone().addScaledVector(side,Math.cos(a)*radius).addScaledVector(normal,Math.sin(a)*radius*.42);verts.push(q.x,q.y,q.z);
 if(j<N){let n=j*S+k,b=j*S+(k+1)%S;idx.push(n,b,n+S,b,b+S,n+S)}}}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();
 let mesh=add(jHead,geo,jHair,0,0,0,1,1,1,true),hairLine=line(jHead,pts,hairShade,.0009,true);
 jHairRig.push({mesh,line:hairLine,x:0,z:0,vx:0,vz:0})}
 for(let i=0;i<10;i++){let t=i/9,x=-.088+t*.156;hairLock([[x+.050,.162,.051],[x+.046,.185,.085],[x+.015,.162,.119],[x-.030,.09,.110]],.0105)}
 for(let i=0;i<6;i++){let a=1.88+i*.43,x=.116*Math.sin(a),z=.108*Math.cos(a);hairLock([[x*.7,.144,z*.6],[x,.120,z],[x*1.04,.057,z],[x*.94,.001,z*.9]],.008)}
 // Directional comic-style hair volumes: swept crown, distinct sideburns and a tapered nape.
 for(const s of [-1,1]){
  hairLock([[s*.071,.162,.012],[s*.120,.145,.028],[s*.126,.082,.041],[s*.104,.006,.046]],.013);
  hairLock([[s*.070,.127,-.091],[s*.101,.070,-.111],[s*.089,-.012,-.105]],.014);
  line(jHead,[[s*.098,.034,.064],[s*.102,-.010,.049],[s*.094,-.044,.043]],hairShade,.002,true);
 }
 for(let i=0;i<7;i++){let x=(i-3)*.025;hairLock([[x+.037,.186,-.017],[x+.049,.198,.041],[x+.020,.178,.103],[x-.025,.095,.111]],.013)}
 // Collarbone highlights and shoulder seams trace the suit's anatomy.
 for(const s of [-1,1]){
  line(johnny,[[s*.065,1.566,.073],[s*.125,1.532,.099],[s*.198,1.474,.087]],jWhite,.003);
  line(johnny,[[s*.215,1.477,.073],[s*.255,1.454,.049],[s*.292,1.420,.015]],ink,.0014);
 }
 // Shoulder pivot, biceps, elbows and hands are all newly authored segments.
 for(const s of [-1,1]){let a=new T.Group();a.position.set(s*.244,1.421,-.011);johnny.add(a);
 body(a,[[-.315,.046,.048],[-.255,.053,.057],[-.205,.064,.067],[-.147,.076,.078],
 [-.087,.083,.081],[-.025,.089,.083],[.043,.075,.071],[.089,.034,.036]],jSuit,32);
 add(a,new T.SphereGeometry(1,24,16),jSuit,0,.008,0,.083,.082,.083);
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
 johnny.userData.modelVersion='V1.52';johnny.userData.comicReference='Fantastic Four Annuals 17 and 19';
 return {jSuit,jWhite,jSkin,jHair,jFlame,jParts,jHuman,jArms,jLegs,jHairRig,jHead};
}
