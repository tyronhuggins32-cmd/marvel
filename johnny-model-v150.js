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
 // Comic page 21: compact athletic torso, flat integrated white shoulder yoke.
 const rings=[[.84,.151,.105],[.95,.163,.113],[1.08,.168,.118],[1.19,.185,.126],[1.29,.205,.137],[1.36,.222,.141],[1.41,.222,.137],[1.46,.193,.120],[1.51,.125,.087],[1.55,.075,.066]];
 body(johnny,rings,jSuit,48);
 body(johnny,[[.88,.157,.109],[.93,.165,.112],[.945,.165,.113]],jWhite,36);
 // Close-fitting yoke on the torso, with sloped shoulder and clean neckline.
 {const N=64,R=12,v=[],idx=[];
 const sample=y=>{let k=0;while(k<rings.length-2&&rings[k+1][0]<y)k++;const a=rings[k],b=rings[k+1],t=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1);return [T.MathUtils.lerp(a[1],b[1],t),T.MathUtils.lerp(a[2],b[2],t)]};
 for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){const angle=i/N*Math.PI*2,s=Math.sin(angle),co=Math.cos(angle),edge=1.43-.045*Math.abs(s)-.008*Math.max(0,co),y=T.MathUtils.lerp(1.54,edge,j/R),rad=sample(y);
 v.push((rad[0]+.003)*s,y,(rad[1]+.003)*co);
 if(j<R&&i<N){let k=j*(N+1)+i,n=k+N+1;idx.push(k,k+1,n,k+1,n+1,n)}}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();
 const yoke=add(johnny,geo,jWhite);yoke.material.side=T.DoubleSide;
 }
 body(johnny,[[1.525,.072,.063],[1.57,.062,.057],[1.61,.061,.055]],jWhite,32);
 body(johnny,[[1.604,.060,.054],[1.651,.055,.053]],jSkin,32);
 // Narrow, sloping trapezius bridges instead of rounded shoulder pads.
 for(const s of [-1,1]){
  body(johnny,[[1.429,.032,.038,s*.197,0],[1.465,.043,.044,s*.167,0],[1.510,.047,.046,s*.115,0],[1.544,.037,.040,s*.075,0]],jWhite,24);
  line(johnny,[[s*.074,1.552,.055],[s*.124,1.506,.068],[s*.193,1.445,.054]],ink,.0012);
 }
 // Comic-style face: shorter angular jaw, narrower eyes, flat iris geometry.
 const jHead=new T.Group();jHead.position.set(0,1.726,.003);johnny.add(jHead);
 faceMesh(jHead,[[-.135,.035,.032],[-.112,.066,.058],[-.083,.084,.078],[-.047,.095,.091],[0,.099,.099],[.048,.098,.097],[.092,.085,.080],[.129,.065,.058],[.151,.027,.030]],jSkin,56);
 for(const s of [-1,1]){
  add(jHead,new T.SphereGeometry(1,16,10),jSkin,s*.095,-.016,-.005,.013,.025,.016,true);
  add(jHead,new T.SphereGeometry(1,20,12),jWhite,s*.041,.015,.096,.022,.006,.002,true);
  add(jHead,new T.SphereGeometry(1,16,10),iris,s*.042,.014,.099,.008,.005,.0015,true);
  add(jHead,new T.SphereGeometry(1,12,8),ink,s*.043,.014,.101,.003,.003,.001,true);
  line(jHead,[[s*.018,.037,.096],[s*.046,.043,.097],[s*.074,.034,.085]],hairShade,.003,true);
  line(jHead,[[s*.018,.009,.097],[s*.044,.008,.099],[s*.070,.012,.086]],ink,.0014,true);
  line(jHead,[[s*.063,-.061,.061],[s*.040,-.102,.051],[0,-.126,.035]],lip,.001,true);
 }
 add(jHead,new T.SphereGeometry(1,18,12),jSkin,0,-.026,.097,.013,.026,.013,true);
 line(jHead,[[-.010,-.051,.107],[0,-.054,.109],[.010,-.051,.107]],ink,.0009,true);
 line(jHead,[[-.024,-.083,.078],[0,-.088,.083],[.024,-.083,.078]],lip,.0017,true);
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
 for(let i=0;i<6;i++){const x=-.077+i*.030;hairLock([[x+.02,.143,.007],[x+.032,.145,.048],[x+.013,.115,.091],[x-.009,.086,.102]],.010)}
 for(const s of [-1,1])hairLock([[s*.081,.126,-.027],[s*.106,.085,.002],[s*.102,.042,.031]],.008);
 // Collarbone highlights and shoulder seams trace the suit's anatomy.
 for(const s of [-1,1]){
  line(johnny,[[s*.065,1.566,.073],[s*.125,1.532,.099],[s*.198,1.474,.087]],jWhite,.003);
  line(johnny,[[s*.215,1.477,.073],[s*.255,1.454,.049],[s*.292,1.420,.015]],ink,.0014);
 }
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
 johnny.userData.modelVersion='V1.60';johnny.userData.comicReference='Fantastic Four Annuals 17 and 19';
 return {jSuit,jWhite,jSkin,jHair,jFlame,jParts,jHuman,jArms,jLegs,jHairRig,jHead};
}
