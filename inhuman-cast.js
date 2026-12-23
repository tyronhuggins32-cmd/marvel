// Original in-game anatomy, costumes and peaceful performances from Annual 18 (1984),
// pp.15–18, 21, 28, 33, 36 and 40. The printed artwork is not embedded.
// All actors share the actual Attilan scene. No pathfinding or scripted translation.
export const INHUMAN_CAST_ANCHORS=Object.freeze({
 crystal:Object.freeze([-6,26]),karnak:Object.freeze([6,26]),gorgon:Object.freeze([-8,38.5]),triton:Object.freeze([8,39])
});
export const INHUMAN_CAST_INFO=Object.freeze({
 crystal:Object.freeze({name:'Crystal',dialogue:'Welcome to Attilan! We have been preparing the celebrations all morning. The colors of the city are especially lovely today.',assistance:'Crystal arranges a shifting display of elemental colors for the ceremony.'}),
 karnak:Object.freeze({name:'Karnak',dialogue:'Our customs are often unfamiliar to visitors. Take a moment to observe the ornamental patterns; each one has a meaning.',assistance:'Karnak explains the repeating patterns of the ceremonial mosaics.'}),
 gorgon:Object.freeze({name:'Gorgon',dialogue:'You have arrived just in time. I am helping move the wedding decorations; there is no shortage of things to do!',assistance:'Gorgon helps carry ceremonial decorations and heavy display stands.'}),
 triton:Object.freeze({name:'Triton',dialogue:'The gardens are quiet today. The aquatic sculpture catches the palace light beautifully; you should see it before the festival ends.',assistance:'Triton explains the aquatic motifs and artwork of Attilan.'})
});
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function createInhumanCast(T,parent,{anchors=INHUMAN_CAST_ANCHORS,fits=null,mobile=false}={}){
 const group=new T.Group(); group.name='Annual 18 • Inhuman royal guests';parent.add(group);
 const palette=new Map();
 const mat=(color,rough=.75,metal=.0)=>{const k=[color,rough,metal].join(':');if(!palette.has(k))palette.set(k,new T.MeshStandardMaterial({color,roughness:rough,metalness:metal}));return palette.get(k);};
 const materials={ink:mat(0x14222e),white:mat(0xf0e9de),silver:mat(0xb9c9da,.33,.4),blue:mat(0x1686af,.64),yellow:mat(0xfbd333,.67),green:mat(0x26774d),green2:mat(0x1d543c),purple:mat(0x83317f),lime:mat(0x92b856),limeDark:mat(0x597c37),skin:mat(0xd6a07d),pale:mat(0xe5b394),blush:mat(0xa45b5a),red:mat(0x822429),red2:mat(0xb13c36),olive:mat(0x7e8146),oliveShade:mat(0x565b35),black:mat(0x1e2430),hair:mat(0xc78730),hairShine:mat(0xeaa54c),hairDark:mat(0x9d5c25)};
 const M=materials,N=mobile?20:28;
 const obj=(p,g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=!mobile;q.receiveShadow=true;p.add(q);return q;};
 const node=(p,x=0,y=0,z=0)=>{const q=new T.Group();q.position.set(x,y,z);p.add(q);return q;};
 // Sculpted anatomical section profile: [height, half-width, half-depth, front offset].
 // Nonuniform rings form a continuous surface with interpolated shape variation.
 function loft(p,sections,m,n=N){
  const positions=[],ix=[];
  for(const [y,rx,rz,c=0,bump=0] of sections)for(let k=0;k<=n;k++){const a=k/n*Math.PI*2,x=Math.sin(a)*rx,z=Math.cos(a);const sculpt=bump*Math.max(0,z)*Math.exp(-Math.pow((Math.abs(x)-rx*.35)/(rx*.29+.001),2));positions.push(x,y,c+z*rz+sculpt);}
  for(let j=0;j<sections.length-1;j++)for(let k=0;k<n;k++){let a=j*(n+1)+k,b=a+n+1;ix.push(a,a+1,b,a+1,b+1,b);}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(ix);g.computeVertexNormals();return obj(p,g,m);
 }
 const ellipsoid=(p,m,x,y,z,sx,sy,sz)=>{const q=obj(p,new T.SphereGeometry(1,mobile?12:20,mobile?8:14),m,x,y,z);q.scale.set(sx,sy,sz);return q;};
 function tube(p,pts,r,m,n=12){return obj(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),n,r,7,false),m);}
 function patch(p,points,m){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.computeVertexNormals();const mm=m.clone();mm.side=T.DoubleSide;return obj(p,g,mm);}
 function ring(p,y,rx,rz,r,m,center=0){let pts=[];for(let k=0;k<=32;k++){let a=k/32*Math.PI*2;pts.push([rx*Math.sin(a),y,rz*Math.cos(a)+center]);}return tube(p,pts,r,m,32);}
 const specs={
  crystal:{h:1.73,w:.90,top:M.yellow,bottom:M.yellow,arm:M.yellow,glove:M.blue,boot:M.blue,skin:M.pale,female:true},
  karnak:{h:1.61,w:.83,top:M.green,bottom:M.white,arm:M.white,glove:M.white,boot:M.white,skin:M.skin},
  gorgon:{h:2.14,w:1.39,top:M.red,bottom:M.olive,arm:M.skin,glove:M.skin,boot:M.oliveShade,skin:M.skin,heavy:true},
  triton:{h:1.81,w:1.04,top:M.lime,bottom:M.lime,arm:M.lime,glove:M.lime,boot:M.purple,skin:M.lime,aquatic:true}
 };
 function face(p,id,s){
  const wider=id==='gorgon'?1.10:1;
  const faceGroup=node(p);
  loft(faceGroup,[[0,.025,.027,.022],[.027,.076*wider,.069,.023],[.064,.104*wider,.084,.018],[.114,.112*wider,.092,.015],[.16,.106*wider,.093,.012],[.202,.087*wider,.082,.005],[.229,.035,.040,0],[.238,.001,.001,0]],s.skin,28);
  const eyes=[];
  for(const a of [-1,1]){
   const eye=ellipsoid(faceGroup,M.white,a*.048,.125,.101,.036,.019,.013);
   // Shaped lids (rather than button-like eyes), individual pupils, upper brow.
   tube(faceGroup,[[a*.013,.124,.102],[a*.035,.139,.111],[a*.061,.140,.108],[a*.082,.125,.093]],.0044,M.ink);
   ellipsoid(faceGroup,id==='triton'?M.purple:M.ink,a*.048,.125,.113,.011,.015,.0055);
   ellipsoid(faceGroup,M.white,a*.044,.131,.118,.0034,.004,.0018);
   tube(faceGroup,[[a*.015,.154,.104],[a*.043,.161,.101],[a*.080,.147,.091]],.006,id==='crystal'?M.hairDark:M.ink);
   ellipsoid(faceGroup,s.skin,a*.109,.113,.006,.018,.033,.018);
   ellipsoid(faceGroup,id==='triton'?M.limeDark:M.blush,a*.116,.113,.009,.006,.018,.010);
   eyes.push(eye);
  }
  loft(faceGroup,[[.073,.014,.006,.101],[.083,.023,.014,.116],[.092,.020,.026,.115],[.117,.012,.020,.107],[.143,.009,.007,.099]],s.skin,16);
  tube(faceGroup,[[-.041,.055,.094],[-.018,.058,.104],[.006,.055,.110],[.025,.057,.103],[.041,.059,.094]],.0037,id==='triton'?M.limeDark:M.blush);
  if(id==='crystal'){
   // Page 15: apricot-gold swept fringe and the thick black temple circlet.
   loft(faceGroup,[[.142,.111,.100,-.009],[.187,.120,.105,-.010],[.224,.109,.089,-.012],[.258,.060,.061,-.009],[.267,.002,.002,-.01]],M.hair);
   for(let i=0;i<7;i++){
    const x=(i-3)*.031;
    const q=ellipsoid(faceGroup,i%3?M.hair:M.hairShine,x,.201-.03*Math.abs(x),.086,.037,.055,.028);q.rotation.z=-.46;
   }
   const hair=node(p);
   for(const a of [-1,1])for(let i=0;i<3;i++){
    const x=a*(.094+i*.013);
    tube(hair,[[x,.19,-.025],[x*1.13,.12,-.062],[x*1.23,-.035,-.054],[x*.92,-.135,-.05+.022*i],[x*.77,-.154,.035+.01*i]],.033-i*.003,i===1?M.hairShine:M.hair,20);
   }
   for(const a of [-1,1]){
    tube(faceGroup,[[a*.108,.153,.045],[a*.126,.154,-.035],[a*.097,.154,-.096],[a*.035,.154,-.11]],.016,M.ink,12);
    ellipsoid(faceGroup,M.ink,a*.124,.154,.010,.017,.033,.040);
   }
   p.userData.hair=hair;
  }else if(id==='karnak'){
   // Page 16 and 40: prominent green hemispherical helmet with dark eye mask.
   loft(faceGroup,[[.126,.115,.100,-.002],[.186,.133,.119,-.005],[.254,.134,.113,-.008],[.304,.104,.088,-.006],[.337,.058,.050,-.004],[.350,.001,.001,0]],M.green);
   ring(faceGroup,.150,.122,.105,.009,M.ink,-.005);
   for(const a of [-1,1])ellipsoid(faceGroup,M.ink,a*.050,.122,.100,.057,.029,.016);
   for(const a of [-1,1])ellipsoid(faceGroup,M.white,a*.051,.124,.116,.021,.009,.003);
  }else if(id==='gorgon'){
   loft(faceGroup,[[.14,.123,.092,-.006],[.19,.129,.106,-.008],[.23,.115,.091,0],[.265,.06,.050,0],[.275,.002,.002,0]],M.blue);
   // Angular beard/sideburns and polished, upward-sweeping head ornament (p.21).
   loft(faceGroup,[[-.034,.002,.002,.045],[-.012,.043,.043,.048],[.035,.072,.065,.035],[.057,.087,.064,.012]],M.ink);
   for(const a of [-1,1]){
    tube(faceGroup,[[a*.104,.181,.042],[a*.098,.101,.07],[a*.078,.058,.082]],.019,M.ink);
    const horn=loft(faceGroup,[[.155,.020,.027,.10],[.18,.049,.022,.116],[.218,.047,.017,.117],[.246,.025,.014,.108],[.288,.001,.001,.086]],M.silver,18);horn.position.x=a*.06;horn.rotation.z=a*-.50;
    ellipsoid(faceGroup,M.ink,a*.048,.124,.103,.054,.024,.017);
    ellipsoid(faceGroup,M.white,a*.048,.125,.118,.021,.008,.003);
   }
  }else if(id==='triton'){
   // Finned green cranial silhouette; purple neck band and suit as in pp.16,18,40.
   for(const a of [-1,1]){
    patch(faceGroup,[[a*.095,.07,.01],[a*.17,.18,-.027],[a*.12,.18,.032],[a*.10,.19,.01],[a*.17,.18,-.027],[a*.12,.18,.032]],M.limeDark);
    tube(faceGroup,[[a*.10,.07,.015],[a*.14,.13,.01],[a*.17,.18,-.027]],.006,M.lime);
    for(let k=0;k<3;k++)tube(faceGroup,[[a*.084,.088+k*.014,.083],[a*.102,.086+k*.014,.060],[a*.108,.095+k*.014,.025]],.0028,M.limeDark,6);
   }
   for(let i=0;i<7;i++){
    const z=-.074+i*.024,y=.229+.027*Math.sin(i*Math.PI/6);
    patch(faceGroup,[[-.018,y-.018,z],[0,y+.033,z-.012],[.018,y-.018,z]],M.limeDark);
   }
  }
  return {eyes,hair:p.userData.hair};
 }
 function suit(id,p,s){
  const w=s.w;
  loft(p,[[-.114,.13*w,.092,0],[-.091,.185*w,.111,0],[.023,.175*w,.111,0],[.075,(s.female?.137:.176)*w,.103,0],[.13,.171*w,.111,0],[.20,.203*w,.143,.008,s.female?.021:0],[.245,.222*w,.137,.007,s.female?.039:s.heavy?.022:0],[.29,.241*w,.134,.007,s.female?.018:s.heavy?.016:0],[.35,.223*w,.113,-.003],[.386,.145*w,.091,0],[.397,.076*w,.069,0],[.405,.052,.054,0]],s.top);
  // True volume neck, connected to torso.
  loft(p,[[.385,.064,.058,0],[.445,.058,.055,0],[.465,.053,.047,0]],s.skin);
  if(id==='crystal'){
   tube(p,[[-.076,.395,.057],[0,.350,.117],[.076,.395,.057]],.016,M.blue);

   for(const a of [-1,1])tube(p,[[a*.172,.012,.054],[a*.103,-.035,.116],[0,-.047,.119]],.016,M.blue);
   ring(p,.071,.158*w,.116,.019,M.blue);ellipsoid(p,M.blue,0,.071,.126,.033,.027,.014);
  }else if(id==='karnak'){
   ring(p,.085,.202*w,.115,.013,M.ink);
   tube(p,[[-.075,.392,.06],[0,.338,.122],[.075,.392,.06]],.011,M.green2);
   loft(p,[[-.39,.174,.115,-.002],[-.36,.182,.12,0],[-.10,.175,.122,0],[.055,.158,.117,0]],M.green,24);
   // Separate raised seams follow the straight hanging green tunic.
   for(let i=0;i<4;i++){let x=(i-1.5)*.055;tube(p,[[x,.02,.11],[x*.9,-.13,.124],[x*.85,-.36,.119]],.0035,M.green2,10);}
  }else if(id==='gorgon'){
   // Folded olive mantle, red fitted vest, tall red collar and silver belt.
   loft(p,[[.31,.25*w,.14,-.005],[.345,.262*w,.18,-.017],[.39,.218*w,.16,-.008],[.433,.145*w,.132,0],[.47,.073,.074,0]],M.olive);
   for(let i=0;i<5;i++){
    const y=.35+i*.014;
    tube(p,[[-.27*w,y+.04,.019],[-.17*w,y,.103],[0,y-.028,.159],[.17*w,y,.10],[.27*w,y+.04,.019]],.011,i%2?M.olive:M.oliveShade,18);
   }
   ring(p,.071,.193*w,.116,.023,M.silver);ellipsoid(p,M.silver,0,.072,.143,.062,.034,.009);

   for(let i=0;i<3;i++)tube(p,[[-.115,.15+i*.044,.112],[0,.153+i*.044,.135],[.115,.15+i*.044,.112]],.008,M.red2);
  }else if(id==='triton'){
   ring(p,.405,.082,.078,.019,M.purple);
   for(const a of [-1,1])tube(p,[[a*.066,.409,.055],[a*.194,.323,.106],[a*.18,.17,.11],[a*.145,.06,.09]],.018,M.purple);
   ring(p,.055,.17*w,.116,.024,M.purple);
   loft(p,[[-.17,.145*w,.104,0],[-.127,.198*w,.117,0],[-.085,.203*w,.122,0],[.018,.19*w,.115,0]],M.purple);
   for(let j=0;j<7;j++){const y=.13+j*.032;for(let k=0;k<7;k++){const x=(k-3)*.035+(j%2)*.012;if(Math.abs(x)<.115){const z=.135-.70*x*x;tube(p,[[x-.012,y,z],[x,y-.009,z+.002],[x+.012,y,z]],.0028,M.limeDark,4);}}}
  }
 }
 // Merge same-material static surface fragments within each articulation. Each
 // moving shoulder, elbow, knee, hand, head and hair node stays independent.
 function batchStatic(p){
  for(const child of [...p.children])if(child.isGroup)batchStatic(child);
  const buckets=new Map();
  for(const child of p.children){if(!child.isMesh||!child.geometry?.attributes?.normal)continue;const key=child.material.uuid;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(child);}
  for(const list of buckets.values()){
   if(list.length<2)continue;
   const positions=[],normals=[],indices=[];
   for(const q of list){
    q.updateMatrix();const a=q.geometry.attributes.position,b=q.geometry.attributes.normal;
    const normalMatrix=new T.Matrix3().getNormalMatrix(q.matrix),offset=positions.length/3;
    const v=new T.Vector3(),n=new T.Vector3();
    for(let j=0;j<a.count;j++){v.fromBufferAttribute(a,j).applyMatrix4(q.matrix);n.fromBufferAttribute(b,j).applyMatrix3(normalMatrix).normalize();positions.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z);}
    const ix=q.geometry.index;
    for(let j=0;j<(ix?ix.count:a.count);j++)indices.push(offset+(ix?ix.getX(j):j));
    p.remove(q);q.geometry.dispose();
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setIndex(indices);geo.computeBoundingSphere();obj(p,geo,list[0].material);
  }
 }
 function createActor(id,index){
  const s=specs[id],root=node(group);root.name=INHUMAN_CAST_INFO[id].name;root.userData.inhuman=id;
  const q=anchors[id]||INHUMAN_CAST_ANCHORS[id],x=Array.isArray(q)?q[0]:q.x,z=Array.isArray(q)?q[1]:q.z;
  root.position.set(x,0,z);root.rotation.y=index%2===0?1.1:-1.1;
  const body=node(root,0,.805,0);suit(id,body,s);
  const head=node(body,0,.455,0),features=face(head,id,s);
  const arms=[],legs=[];
  for(const a of [-1,1]){
   const shoulder=node(body,a*.223*s.w,.315,0);
   ellipsoid(shoulder,s.arm,a*-.008,-.032,0,.088*s.w,.098,.083);
   loft(shoulder,[[-.265,.051*s.w,.053,0],[-.205,.060*s.w,.063,0],[-.112,.080*s.w,.082,0],[-.039,.078*s.w,.070,0],[.015,.045,.047,0]],s.arm);
   const elbow=node(shoulder,0,-.256,0);
   loft(elbow,[[-.22,.038*s.w,.043,0],[-.155,.048*s.w,.053,0],[-.062,.060*s.w,.062,0],[-.006,.051*s.w,.052,0],[.037,.036,.038,0]],id==='crystal'?s.glove:s.arm);
   const hand=node(elbow,0,-.205,0);
   loft(hand,[[-.11,.029*s.w,.028,0],[-.084,.047*s.w,.030,0],[-.021,.044*s.w,.033,0],[.018,.029*s.w,.031,0]],s.glove);
   for(let k=0;k<3;k++){let xx=(k-1)*.021*s.w;ellipsoid(hand,s.glove,xx,-.096-(k===1?.008:0),.005,.011*s.w,.038,.017);}
   ellipsoid(hand,s.glove,a*-.044*s.w,-.034,.016,.019,.040,.018).rotation.z=a*.34;
   if(id==='gorgon')ring(elbow,-.18,.052*s.w,.05,.012,M.silver);
   if(id==='karnak')ring(elbow,-.18,.05,.05,.012,M.green2);
   if(id==='triton')for(let j=0;j<4;j++)tube(shoulder,[[-.04,-.05-j*.045,.055],[0,-.06-j*.045,.073],[.04,-.05-j*.045,.055]],.003,M.limeDark,6);
   arms.push({side:a,shoulder,elbow,hand});
   const hip=node(body,a*.094*s.w,-.086,0);
   const thighR=(s.heavy?.102:.083)*s.w;
   loft(hip,[[-.389,.059*s.w,.062,0],[-.32,.068*s.w,.069,0],[-.18,thighR,.087,0],[-.052,thighR,.082,0],[.036,.066,.061,0]],s.bottom);
   const knee=node(hip,0,-.378,0);
   loft(knee,[[-.302,.046*s.w,.048,0],[-.256,.051*s.w,.057,0],[-.173,.068*s.w,.08,-.006],[-.086,.075*s.w,.071,-.009],[-.022,.059*s.w,.058,0],[.014,.056*s.w,.055,0]],id==='crystal'||id==='triton'||id==='gorgon'?s.boot:s.bottom);
   const toe=node(knee,0,-.273,0);
   loft(toe,[[-.064,.071*s.w,.11,.047],[-.045,.076*s.w,.126,.043],[.01,.060*s.w,.072,.019],[.04,.046*s.w,.049,0]],s.boot);
   if(id==='gorgon'){
    for(let k=0;k<4;k++)tube(hip,[[-.056,-.11-k*.056,.074],[0,-.109-k*.056,.088],[.055,-.11-k*.056,.074]],.006,M.oliveShade);
    tube(toe,[[0,-.062,.156],[0,-.019,.151],[0,.007,.124]],.005,M.ink,8);
   }
   if(id==='triton')ring(knee,-.02,.064*s.w,.064,.016,M.purple);
   legs.push({hip,knee,toe});
  }
  // Normalize the standalone sculpt to distinct comic character proportions.
  const heightFactor=s.h/1.52;root.scale.set(1,heightFactor,1);batchStatic(root);
  return {id,name:INHUMAN_CAST_INFO[id].name,dialogue:INHUMAN_CAST_INFO[id].dialogue,assistance:INHUMAN_CAST_INFO[id].assistance,root,x,z,anchor:{x,z},v:{x:0,z:0},body,head,arms,legs,features,index,age:index*.91,step:0,focusWeight:0,radius:s.heavy?.61:.41};
 }
 const actors=Object.keys(specs).map(createActor);
 const length=(x,z)=>Math.hypot(x,z);
 function update(dt,{playerPosition=null,phase='welcome',focused=null}={}){
  dt=clamp(Number(dt)||0,0,.08);
  for(const actor of actors){
   const a=actor,id=a.id;a.age+=dt;
   const p=playerPosition,px=p&&Number(p.x),pz=p&&Number(p.z);
   const near=p&&Number.isFinite(px)&&Number.isFinite(pz)&&length(px-a.x,pz-a.z)<3.0;
   const requested=focused===a.id||focused===a.name||focused===a;
   const talk=Boolean(requested||near);
   const peaceful=!['crisis','siege','conflict'].includes(phase);
   a.focusWeight+=(Number(talk)-a.focusWeight)*(1-Math.exp(-7*dt));
   // Slow, force-integrated local repositioning; no navigation/path following.
   const roam=peaceful&&!talk;
   const targetX=a.anchor.x+(roam?Math.sin(a.age*.38)*.33:0);
   const targetZ=a.anchor.z+(roam?(Math.cos(a.age*.31)-1)*.24:0);
   let vx=clamp((targetX-a.x)*1.9,-.46,.46),vz=clamp((targetZ-a.z)*1.9,-.46,.46);
   if(near&&length(px-a.x,pz-a.z)<1){vx=0;vz=0;}
   const inertia=1-Math.exp(-5*dt);
   a.v.x+=(vx-a.v.x)*inertia;a.v.z+=(vz-a.v.z)*inertia;
   let nx=a.x+a.v.x*dt,nz=a.z+a.v.z*dt;
   if((!fits||fits(nx,nz,a.radius))&&length(nx-a.anchor.x,nz-a.anchor.z)<.65){a.x=nx;a.z=nz;}else{a.v.x*=.4;a.v.z*=.4;}
   a.root.position.x=a.x;a.root.position.z=a.z;
   const speed=length(a.v.x,a.v.z);
   let facing=near?Math.atan2(px-a.x,pz-a.z):speed>.08?Math.atan2(a.v.x,a.v.z):(a.index%2===0?1.1:-1.1);
   let turn=Math.atan2(Math.sin(facing-a.root.rotation.y),Math.cos(facing-a.root.rotation.y));
   a.root.rotation.y+=turn*(1-Math.exp(-4*dt));
   a.step+=dt*(2.8+speed*5.2);
   const stride=clamp(speed/.46,0,1);
   const pulse=Math.sin(a.age*(id==='gorgon'?1.18:1.55)),talkPulse=(.5+.5*Math.sin(a.age*2.4))*a.focusWeight;
   a.body.position.y=.805+.007*pulse+.013*stride*Math.abs(Math.cos(a.step*2));
   a.body.rotation.z=.011*pulse+(id==='gorgon'?.008:0)*Math.cos(a.age*.7);
   a.head.rotation.y=.095*Math.sin(a.age*.78)*(1-a.focusWeight);
   a.head.rotation.x=-.028*Math.sin(a.age*2.2)*a.focusWeight;
   if(a.features.hair){a.features.hair.rotation.z=.032*Math.sin(a.age*2.1);a.features.hair.rotation.x=.02*Math.sin(a.age*1.7);}
   for(let j=0;j<2;j++){
    const arm=a.arms[j],leg=a.legs[j],side=arm.side,step=Math.sin(a.step+j*Math.PI);
    arm.shoulder.rotation.z=side*(.08+(id==='gorgon'?.04:.015)+talkPulse*(j===a.index%2?.19:.045));
    arm.shoulder.rotation.x=-stride*.25*step-talkPulse*(j===a.index%2?.39:.05);
    arm.elbow.rotation.x=-.12-talkPulse*(id==='karnak'?.67:.43);
    arm.hand.rotation.y=.09*side*Math.sin(a.age*2)*a.focusWeight;
    leg.hip.rotation.x=stride*.27*step;
    leg.knee.rotation.x=stride*.28*Math.max(0,-step);
    leg.toe.rotation.x=-stride*.16*step;
   }
  }
 }
 return {group,actors,update};
}
