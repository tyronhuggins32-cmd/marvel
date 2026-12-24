// Original, walkable Part 4 interior locations — Annual 17 pp.19–22.
// Each stage is a fully furnished storey of the same tower, accessed using
// the lift; collision is flat per active floor, so existing game physics
// can be retained without stacking the game's ground-based obstacle records.
export const PART4_FLOOR_IDS=['lobby','residence','workshop','command'];
const point=(x,z,label='')=>({x,y:0,z,label});
const discovery=(id,x,z,label,detail,required=false)=>({id,x,y:0,z,label,detail,required});
export function createBaxterInterior214(T,scene,{mobile=false}={}){
 const root=new T.Group();root.name='Part 4: Julie’s apartment and Baxter Building interior';root.visible=false;scene.add(root);
 const mats=new Map(),geos=new Map();let current=null;
 function mat(color,rough=.75,metal=.03,glow=0){const key=[color,rough,metal,glow].join(':');if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive:glow,emissiveIntensity:glow?.34:0}));return mats.get(key);}
 const white=mat(0xdce4e6,.55),paper=mat(0xf1e6cb),cream=mat(0xe5d7c4),steel=mat(0x899aab,.48,.35),frame=mat(0x354b60,.52,.3),dark=mat(0x233139,.63),cobalt=mat(0x356e98,.53,.12),sky=mat(0x95c8df,.4,.15),panel=mat(0xbacbd2),teal=mat(0x5d9b9b,.75),wood=mat(0xb07b52),woodDark=mat(0x63482d),burgundy=mat(0x7d3e3f),lime=mat(0x97b67b),softGreen=mat(0x818e62),navy=mat(0x253e60),gold=mat(0xd5b86f,.55,.12),bulb=mat(0xfce7ba,.45,0,0xe2c884),scan=mat(0x80e1ec,.43,0,0x79b8cd),green=mat(0x9bc8a3,.45,0,0x76b79a),red=mat(0xc3544a,.45,0,0xc3544a),glass=mat(0x699bb2,.35,.21);
 const slate=mat(0x617d8f,.76),sand=mat(0xc2b297),tile=mat(0xdbddd3,.67),rug=mat(0x9b4548,.95),rugBorder=mat(0xdbb79c,.9),bronze=mat(0x826347,.53,.22);
 function geom(w,h,d){const k=[w,h,d].join(':');if(!geos.has(k))geos.set(k,new T.BoxGeometry(w,h,d));return geos.get(k);}
 const unit=geom(1,1,1),dummy=new T.Object3D();
 function makeFloor(id,label,w,d,spawn,elevator,julieSpot,discoveries,description){
  const group=new T.Group();group.name=label;group.visible=false;root.add(group);
  return {id,label,group,w,d,spawn,elevator,julieSpot,discoveries,description,colliders:[],batches:new Map(),animations:[],bounds:{minX:-w/2,maxX:w/2,minZ:-d/2,maxZ:d/2}};
 }
 const floors=[
 makeFloor('julie','Julie Angel · apartment',16,13,point(.2,3.5,'Apartment window'),point(0,5.2,'Return to rooftop'),point(-2.4,-1.3,'Julie Angel'),[
  discovery('julie-phone',-1.5,-2.5,'Telephone by the armchair','Julie has kept the phone nearby while she waits for Sharon to call again.',true),
  discovery('julie-letter',3.9,-1.93,'Open magazine and notes','A quiet morning turned into an anxious search. The room feels lived in.'),
  discovery('julie-window',.2,2.9,'Curtained apartment window','Johnny can see Manhattan beyond the curtains.')
 ],'Warm plaster walls, teal drapery and the quiet apartment where Julie received Sharon’s call.'),
 makeFloor('lobby','01 · Main reception & gallery',27,23,point(0,8,'Elevator landing'),point(0,9.9,'Baxter lift'),point(-2.6,7.5,'Julie Angel'),[
  discovery('lobby-gallery',7.2,-2.7,'Fantastic Four gallery','Photographs, period cases and original expedition souvenirs tell the team’s story.'),
  discovery('lobby-desk',-6.2,3,'Reception directory','The illuminated directory lists the residential suite, workshop and operations levels.'),
  discovery('lobby-window',0,-8.2,'Manhattan concourse','Morning light fills the tiled central concourse.')
 ],'A public-facing, marble-and-brass reception with a gallery and central promenade.'),
 makeFloor('residence','28 · Family residence',27,23,point(0,8,'Elevator landing'),point(0,9.9,'Baxter lift'),point(-2.6,7.5,'Julie Angel'),[
  discovery('residence-lounge',-6.7,-2.0,'Team living room','Soft lamps, magazines and family furniture make the tower feel like a home.'),
  discovery('residence-dining',4.85,-3.2,'Dining table','An ordinary family routine, amid a very extraordinary life.'),
  discovery('residence-books',0,-8.2,'Reading alcove','Books and model rockets overlook the city.')
 ],'A private, furnished family suite with a living room, dining space and kitchen.'),
 makeFloor('workshop','30 · Engineering & research',27,23,point(0,8,'Elevator landing'),point(0,9.9,'Baxter lift'),point(-2.6,7.5,'Julie Angel'),[
  discovery('workshop-bench',-6.6,-2.0,'Electronics bench','Reed’s instruments and carefully arranged components occupy a full workshop.'),
  discovery('workshop-chamber',6.3,-3.25,'Observation chamber','The glass enclosure is a research exhibit, with illuminated gauges.'),
  discovery('workshop-archives',0,-8.0,'Specimen catalogue','Original display cases and labelled instruments keep the laboratory organised.')
 ],'A practical research floor with equipment benches, observation chambers and archive shelves.'),
 makeFloor('command','31 · Communications & operations',27,23,point(0,8,'Elevator landing'),point(0,9.9,'Baxter lift'),point(-2.6,7.5,'Julie Angel'),[
  discovery('command-recording',-5.6,2.0,'Emergency recording','Sharon called the Fantastic Four’s line. The recording stopped before she could explain.',true),
  discovery('command-map',0,-5.8,'Signal location map','The computer’s map and tracer identify King’s Crossing as the origin of the emergency call.',true),
  discovery('command-briefing',6.3,2.0,'Team briefing console','Review the recording and location together before returning to the roof.',true),
  discovery('command-view',7.4,-7.6,'Skyline observatory','The city is reflected in the operations room’s tall angular windows.')
 ],'The Annual 17 emergency-communications room, with a yellow New York map wall, recording consoles and city outlook.')
 ];
 const commandFloor=floors.find(f=>f.id==='command');
 commandFloor.crewSpots={reed:point(-5.3,0.35,'Reed Richards'),sue:point(5.0,.35,'Sue Storm'),ben:point(2.6,-3.5,'Ben Grimm')};
 commandFloor.recording=commandFloor.discoveries.find(q=>q.id==='command-recording');
 commandFloor.map=commandFloor.discoveries.find(q=>q.id==='command-map');
 commandFloor.departure=commandFloor.discoveries.find(q=>q.id==='command-briefing');
 commandFloor.apartmentTelephone=floors[0].discoveries.find(q=>q.id==='julie-phone');
 function box(f,w,h,d,m,x,y,z,p=f.group){const o=new T.Mesh(geom(w,h,d),m);o.position.set(x,y,z);o.castShadow=!mobile;o.receiveShadow=true;p.add(o);return o;}
 function mesh(f,g,m,x,y,z,p=f.group){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!mobile;o.receiveShadow=true;p.add(o);return o;}
 function round(f,w,h,d,r,m,x,y,z,p=f.group){
  // A geometrically bevelled upholstered or cast-metal shape.
  const key='r:'+w+':'+h+':'+d+':'+r;let g=geos.get(key);
  if(!g){const s=new T.Shape();const a=w/2-r,b=h/2-r;
   s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();
   g=new T.ExtrudeGeometry(s,{depth:Math.max(.002,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:mobile?2:3,steps:1,curveSegments:2});g.translate(0,0,-(d-2*r)/2);geos.set(key,g);
  }return mesh(f,g,m,x,y,z,p);
 }
 function cyl(f,a,b,h,m,x,y,z,p=f.group){const key=['c',a,b,h].join(':');if(!geos.has(key))geos.set(key,new T.CylinderGeometry(a,b,h,mobile?12:24));return mesh(f,geos.get(key),m,x,y,z,p);}
 function ball(f,sx,sy,sz,m,x,y,z,p=f.group){const key='sphere'+(mobile?12:20);if(!geos.has(key))geos.set(key,new T.SphereGeometry(1,mobile?12:20,mobile?8:12));const o=mesh(f,geos.get(key),m,x,y,z,p);o.scale.set(sx,sy,sz);return o;}
 function batch(f,w,h,d,m,x,y,z,ry=0){const key=m.uuid;let b=f.batches.get(key);if(!b){b={m,entries:[]};f.batches.set(key,b);}dummy.position.set(x,y,z);dummy.rotation.set(0,ry,0);dummy.scale.set(w,h,d);dummy.updateMatrix();b.entries.push(dummy.matrix.clone());}
 function solid(f,w,h,d,m,x,z,role){const o=box(f,w,h,d,m,x,h/2,z);o.name=role;o.userData.zoneCollider='manhattanInterior';f.colliders.push({x,z,w,h,d,mesh:o,fixed:true,zone:'manhattanInterior',role});return o;}
 function proxy(f,w,h,d,x,z,role){const o=box(f,w,h,d,dark,x,h/2,z);o.visible=false;o.name=role;o.userData.zoneCollider='manhattanInterior';f.colliders.push({x,z,w,h,d,mesh:o,fixed:true,zone:'manhattanInterior',role});return o;}
 function canvasMat(w,h,paint,fallback=cream){if(typeof document==='undefined')return fallback;const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');paint(ctx,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=mobile?1:4;return new T.MeshStandardMaterial({map:t,color:0xffffff,roughness:.65});}
 function signMat(text,sub='',color='#25394c',fg='#eaf3f1'){return canvasMat(512,128,(q,w,h)=>{q.fillStyle=color;q.fillRect(0,0,w,h);q.strokeStyle='#b9cad2';q.lineWidth=6;q.strokeRect(10,10,w-20,h-20);q.fillStyle=fg;q.font='bold 35px Georgia, serif';q.textAlign='center';q.textBaseline='middle';q.fillText(text,w/2,sub?49:h/2,w-36);if(sub){q.font='20px monospace';q.fillText(sub,w/2,88,w-40);}},cobalt);}
 function plaque(f,text,x,y,z,w=3,h=.65,sub=''){return box(f,w,h,.035,signMat(text,sub),x,y,z);}
 function wall(f,w,d,h,x,z,m,role='interior wall'){
  solid(f,w,h,d,m,x,z,role);
  if(w>d){batch(f,w,.11,.13,frame,x,.12,z-d/2-.045);batch(f,w,.11,.13,frame,x,.12,z+d/2+.045);}
  else{batch(f,.13,.11,d,frame,x-w/2-.045,.12,z);batch(f,.13,.11,d,frame,x+w/2+.045,.12,z);}
 }
 function skylineMaterial(f,palette){
  return canvasMat(1024,460,(ctx,w,h)=>{
   let seed=1009+floors.indexOf(f)*810;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   let gr=ctx.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#b5d4e0');gr.addColorStop(1,'#e7d4bd');ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);
   for(let layer=0;layer<3;layer++){for(let x=-20;x<w;){const bw=36+rnd()*83,height=90+rnd()*230+layer*14,y=h-height;
     ctx.fillStyle=palette[(layer*3+Math.floor(rnd()*3))%palette.length];ctx.fillRect(x,y,bw,height);
     ctx.fillStyle='rgba(29,48,61,.32)';for(let a=x+7;a<x+bw-4;a+=12)for(let b=y+10;b<h-3;b+=16)ctx.fillRect(a,b,5,8);
     if(rnd()<.35){ctx.fillStyle='#6d8390';ctx.fillRect(x+bw*.16,y-12,bw*.7,12);}x+=bw+3;
    }
   }
   ctx.strokeStyle='rgba(218,238,247,.4)';ctx.lineWidth=28;ctx.beginPath();ctx.moveTo(w*.76,-50);ctx.lineTo(w*.45,h+20);ctx.stroke();
  },sky);
 }
 function windowWall(f,x,z,w,h=3.4,base=.7,curtains=false){
  // The collision record is separate; the panorama is an original depth-lit
  // painted window view, with individual structural glazing and trim.
  const panorama=skylineMaterial(f,['#97acb5','#93a8b6','#8795a9','#91a0a3','#8b8899','#9994a4','#76899f','#526d86','#668294']);
  box(f,w,h,.08,panorama,x,base+h/2,z);
  for(const s of [-1,1])batch(f,w+.15,.15,.20,frame,x,base+h/2+s*h/2,z+.06);
  const panes=Math.max(2,Math.floor(w/2.4));for(let i=0;i<=panes;i++)batch(f,.09,h+.15,.19,frame,x+(i/panes-.5)*w,base+h/2,z+.07);
  for(let i=1;i<panes;i++)batch(f,w,.07,.14,steel,x,base+h*.48,z+.072);
  if(curtains){
   const n=18;
   for(const side of [-1,1]){
    for(let j=0;j<n;j++){const u=j/(n-1),xx=x+side*(w/2-.66+u*.66),zz=z+.16+.11*Math.cos(j*1.72);const drape=box(f,.075,h+.16,.13,j%2?teal:mat(0x76adac,.94),xx,base+h/2-.02,zz);drape.rotation.z=side*.04*(1-u);}
    cyl(f,.05,.05,.4,bronze,x+side*(w/2+.05),base+h+.22,z+.12).rotation.z=Math.PI/2;
   }
   const rod=cyl(f,.04,.04,w+.55,bronze,x,base+h+.16,z+.23);rod.rotation.z=Math.PI/2;
  }
 }
 function areaRug(f,x,z,w,d,m=rug,border=rugBorder){
  box(f,w,.023,d,border,x,.022,z);
  box(f,w-.18,.025,d-.18,m,x,.026,z);
  for(const a of [-1,1])batch(f,w-.26,.007,.035,border,x,.041,z+a*(d/2-.20));
  for(const a of [-1,1])batch(f,.035,.007,d-.27,border,x+a*(w/2-.20),.041,z);
 }
 function potted(f,x,z,r=.43){cyl(f,r*.86,r,.54,mat(0xb67b54),x,.27,z);cyl(f,r*.90,r*.90,.07,woodDark,x,.55,z);
  const c=mat(0x527950,.87),brightLeaf=mat(0x83a267,.88);for(let i=0;i<7;i++){const a=i*2.399,leaf=ball(f,.20,.47,.075,i%3?c:brightLeaf,x+Math.cos(a)*.20,.93+.05*(i%3),z+Math.sin(a)*.20);leaf.rotation.z=Math.cos(a)*.75;leaf.rotation.x=Math.sin(a)*.75;}
  proxy(f,r*1.9,1.33,r*1.9,x,z,'potted plant');
 }
 function lamp(f,x,z,y=0){cyl(f,.24,.27,.08,woodDark,x,y+.045,z);cyl(f,.035,.055,1.37,bronze,x,y+.73,z);cyl(f,.26,.43,.46,bulb,x,y+1.52,z);}
 function couch(f,x,z,w=3,m=softGreen,dir=0){
  const g=new T.Group();g.position.set(x,0,z);g.rotation.y=dir;f.group.add(g);
  round(f,w,.48,1.14,.13,m,0,.39,0,g);
  round(f,w,.83,.30,.12,m,0,.91,-.45,g);
  for(const a of [-1,1]){round(f,.30,.61,1.1,.09,m,a*(w/2-.14),.68,0,g);box(f,.14,.13,.18,woodDark,a*(w/2-.24),.085,-.34,g);box(f,.14,.13,.18,woodDark,a*(w/2-.24),.085,.34,g);}
  const n=w>2.2?3:1;for(let i=0;i<n;i++){const xx=(i-(n-1)/2)*(w-.62)/n;round(f,(w-.60)/n-.055,.19,.82,.075,m,xx,.665,.13,g);round(f,(w-.60)/n-.05,.50,.21,.075,m,xx,1.0,-.34,g);const line=box(f,(w-.64)/n-.08,.012,.025,softGreen,xx,.76,.46,g);line.material=m;}
  proxy(f,Math.abs(Math.cos(dir))*w+Math.abs(Math.sin(dir))*1.16,1.36,Math.abs(Math.cos(dir))*1.16+Math.abs(Math.sin(dir))*w,x,z,'upholstered seating');
 }
 function coffeeTable(f,x,z,w=1.9,d=1){round(f,w,.12,d,.045,wood,x,.51,z);for(const a of [-1,1])for(const b of [-1,1])box(f,.10,.46,.10,woodDark,x+a*(w/2-.13),.23,z+b*(d/2-.15));proxy(f,w,.58,d,x,z,'coffee table');}
 function books(f,x,z,w=2.8,h=2.5,d=.58){
  const n=4;for(const s of [-1,1])box(f,.10,h,d,wood,x+s*(w/2-.05),h/2,z);
  box(f,w,.08,d,wood,x,h-.04,z);box(f,w,h,.05,woodDark,x,h/2,z-d/2+.02);
  for(let j=0;j<n;j++){batch(f,w-.14,.07,d,wood,x,.12+j*h/n,z);for(let i=0;i<Math.floor(w/.17)-1;i++){const xx=x-w/2+.18+i*.17,bh=.25+.11*Math.sin(i*2.7+j);batch(f,.13,bh,d*.61,[paper,burgundy,teal,cobalt,gold,navy,softGreen][(i+j*3)%7],xx,.15+j*h/n+bh/2,z+.08);}}
  proxy(f,w,h,d,x,z,'bookcase');
 }
 function desk(f,x,z,w=3.8,d=1.05,m=white){
  round(f,w,.14,d,.04,m,x,.92,z);
  for(const s of [-1,1]){box(f,.27,.83,d-.14,m,x+s*(w/2-.27),.415,z);box(f,.13,.70,d-.10,frame,x+s*(w/2-.19),.38,z);}
  proxy(f,w,1.02,d,x,z,'desk or workbench');
 }
 function officeChair(f,x,z,m=navy){const stem=cyl(f,.072,.10,.42,steel,x,.24,z);for(let i=0;i<5;i++){let a=i*2*Math.PI/5;const leg=box(f,.38,.06,.06,steel,x+Math.cos(a)*.17,.08,z+Math.sin(a)*.17);leg.rotation.y=-a;ball(f,.065,.065,.065,dark,x+Math.cos(a)*.35,.065,z+Math.sin(a)*.35);}round(f,.65,.13,.63,.06,m,x,.51,z);round(f,.62,.69,.13,.06,m,x,.88,z-.24);proxy(f,.68,1.25,.70,x,z,'office chair');}
 function monitor(f,x,z){round(f,.95,.68,.55,.05,frame,x,1.35,z);round(f,.77,.51,.03,.011,scan,x,1.35,z+.285);batch(f,.52,.035,.34,white,x,1.024,z+.50);for(let k=0;k<5;k++)batch(f,.055,.019,.045,dark,x-.2+k*.09,1.055,z+.5);}
 function tapeRecorder(f,x,z){
  const recorder=new T.Group();recorder.name='Baxter field recorder · twin reel deck';f.group.add(recorder);
  round(f,.94,.25,.72,.045,steel,x,1.11,z,recorder);
  const controlPlate=round(f,.84,.023,.60,.011,frame,x,1.245,z,recorder);
  const tapeMetal=mat(0xc2c6c4,.38,.45),tapeBrown=mat(0x49332b,.72);
  for(const side of [-1,1]){
   const a=x+side*.23;cyl(f,.152,.152,.024,dark,a,1.268,z-.10,recorder);cyl(f,.134,.134,.026,tapeBrown,a,1.290,z-.10,recorder);
   cyl(f,.147,.147,.018,tapeMetal,a,1.313,z-.10,recorder);cyl(f,.050,.050,.019,navy,a,1.329,z-.10,recorder);
   for(let k=0;k<6;k++){const q=k*Math.PI/3;const spoke=box(f,.07,.009,.032,dark,a+Math.cos(q)*.088,1.328,z-.10+Math.sin(q)*.088,recorder);spoke.rotation.y=-q;}
  }
  box(f,.35,.015,.015,tapeBrown,x,1.275,z+.045,recorder);
  for(const dx of [-.11,.11])cyl(f,.045,.045,.030,tapeMetal,x+dx,1.29,z+.05,recorder);
  round(f,.79,.13,.015,.006,dark,x,1.14,z+.375,recorder);
  const meter=canvasMat(192,70,(q,w,h)=>{q.fillStyle='#f2d49b';q.fillRect(0,0,w,h);q.strokeStyle='#6e4232';q.lineWidth=2;for(let j=0;j<9;j++){q.beginPath();q.moveTo(10+j*21,8);q.lineTo(10+j*21,20);q.stroke();}q.beginPath();q.moveTo(96,62);q.lineTo(130,16);q.stroke();q.fillStyle='#32424b';q.font='bold 16px monospace';q.textAlign='center';q.fillText('RECORD',96,55);},bulb);
  box(f,.29,.105,.009,meter,x-.19,1.14,z+.387,recorder);
  for(let k=0;k<5;k++)box(f,.071,.038,.075,k===0?red:k===4?green:steel,x-.28+k*.13,1.27,z+.252,recorder);
  for(const dx of [.14,.29]){const dial=cyl(f,.045,.045,.032,navy,x+dx,1.14,z+.392,recorder);dial.rotation.x=Math.PI/2;}
  if(f.id==='command'){
   const card=canvasMat(256,144,(q,w,h)=>{q.fillStyle='#e8d9ad';q.fillRect(0,0,w,h);q.fillStyle='#354b60';q.font='bold 22px Georgia';q.fillText('INCOMING CALL',13,28);q.font='18px monospace';q.fillText('SHARON SELLECK',13,55);q.strokeStyle='#ba7654';q.lineWidth=3;q.strokeRect(9,9,w-18,h-18);q.fillStyle='#64513c';q.font='14px monospace';q.fillText('REEL 03 / FIELD FILE',13,113);},paper);
   const cardMesh=mesh(f,new T.PlaneGeometry(.49,.276),card,x+.76,1.07,z+.10,recorder);cardMesh.rotation.x=-Math.PI/2;cardMesh.rotation.z=.14;
  }
 }
 function cabinet(f,x,z,w=2.9,d=.75,h=1.05,m=white){box(f,w,h,d,m,x,h/2,z);box(f,w+.06,.07,d+.06,wood,x,h+.03,z);
  for(let k=0;k<Math.floor(w/.56);k++){let xx=x-w/2+.30+k*.56;batch(f,.49,h-.13,.03,m,xx,h*.5,z+d/2+.02);batch(f,.22,.055,.046,steel,xx,h*.78,z+d/2+.06);}proxy(f,w,h+.08,d,x,z,'cabinet');
 }
 function lift(f){
  const z=f.d/2-.16;const width=2.8,top=3.45;
  box(f,width+.50,top+.10,.23,frame,0,top/2,z-.23);
  box(f,width,top-.13,.15,steel,0,(top-.13)/2,z-.38);
  for(const s of [-1,1]){batch(f,.12,top,.16,white,s*(width/2-.03),top/2,z-.48);batch(f,width/2-.035,.08,.055,frame,s*width/4,.16,z-.47);}
  batch(f,.035,top,.055,dark,0,top/2,z-.49);
  plaque(f,f.id==='julie'?'STAIR TO ROOF':'BAXTER LIFT',0,4.0,z-.43,3.36,.50,f.id==='julie'?'EXIT':'FLOOR DIRECTORY');
  box(f,.18,.62,.12,frame,1.8,1.21,z-.46);ball(f,.043,.043,.045,scan,1.8,1.32,z-.52);ball(f,.043,.043,.045,red,1.8,1.10,z-.52);
  areaRug(f,0,z-1.35,3.5,2.0,navy,steel);
 }
 // Shell: exterior side/corner walls kept at comfortable camera heights,
 // wide glass window opening at far end, open central promenade.
 function shell(f,apt=false){
  const w=f.w,d=f.d,wallM=apt?cream:white,fh=apt?3.25:4.0;
  box(f,w,.16,d,apt?woodDark:tile,0,-.08,0).castShadow=false;
  if(!apt){for(let x=-w/2+.8;x<w/2;x+=1.6)batch(f,.028,.013,d-.2,steel,x,.007,0);for(let z=-d/2+.8;z<d/2;z+=1.6)batch(f,w-.2,.013,.028,steel,0,.008,z);for(const x of [-2.28,2.28])batch(f,.10,.018,d-.25,cobalt,x,.015,0);}
  else for(let x=-w/2+0.36;x<w/2;x+=.36)batch(f,.012,.012,d,wood,x,.006,0);
  for(const s of [-1,1])wall(f,.24,d,fh,s*(w/2-.12),0,wallM,'perimeter side wall');
  wall(f,w,.23,fh,0,d/2-.115,wallM,'entry perimeter wall');
  wall(f,w,.27,1.0,0,-d/2+.135,wallM,'window base');
  // High physical boundary ensures nobody falls through a window.
  proxy(f,w,fh,.29,0,-d/2+.145,'panorama window rail');
  const windowW=apt?6.2:w-1.3;
  windowWall(f,0,-d/2+.22,windowW,fh-.96,.93,apt);
  if(apt){
   for(const side of [-1,1]){
    const width=(w-windowW)/2;box(f,width,fh-1,.10,cream,side*(windowW/2+width/2),(fh+1)/2,-d/2+.23);
    batch(f,.12,fh-.87,.18,wood,side*windowW/2,fh/2+.45,-d/2+.33);
   }
   batch(f,windowW+.25,.15,.24,wood,0,.95,-d/2+.34);batch(f,windowW+.25,.12,.18,wood,0,fh-.03,-d/2+.34);
  }
  for(const s of [-1,1]){batch(f,.25,fh+.15,.30,frame,s*(w/2-.18),fh/2,-d/2+.22);}
  // One-sided ceiling: proper enclosed room while camera is below it;
  // invisible from above so orbital/cutaway inspection remains usable.
  const ceilingPaint=canvasMat(256,256,(ctx,W,H)=>{ctx.fillStyle=apt?'#f4e8d3':'#e2e5df';ctx.fillRect(0,0,W,H);ctx.strokeStyle=apt?'#ece1cc':'#c1cbd0';ctx.lineWidth=2;ctx.strokeRect(0,0,W,H);ctx.strokeRect(1,1,W/2,H/2);ctx.strokeRect(W/2,H/2,W/2-1,H/2-1);},apt?cream:white);
  const ceiling=mesh(f,new T.PlaneGeometry(w-.15,d-.15),ceilingPaint,0,fh+.025,0);ceiling.rotation.x=Math.PI/2;ceiling.castShadow=false;ceiling.name='One-sided cutaway ceiling';
  // Beams and transoms communicate architectural depth.
  for(const x of [-w/2+.35,w/2-.35])batch(f,.25,.22,d-.3,frame,x,fh-.05,0);
  if(apt){
   const fixture=mesh(f,new T.CircleGeometry(.45,28),bulb,0,fh-.015,0);fixture.rotation.x=Math.PI/2;fixture.castShadow=false;
  }
  if(!apt){for(const z of [-d*.33,d*.33]){batch(f,w-.45,.19,.24,panel,0,fh-.04,z);for(const x of [-5,5])batch(f,2.3,.06,.18,bulb,x,fh-.19,z);}}
  lift(f);
 }
 const apartment=floors[0];shell(apartment,true);
 // p.19 apartment: maroon carpet, olive upholstered armchair, side table
 // telephone, boxy radiator, teak cabinet, matching teal drapery.
 areaRug(apartment,0,-1.6,13.6,8.4,rug,rugBorder);
 couch(apartment,-3.65,-1.95,1.75,softGreen,0);
 // Reference telephone props, dresser and reading/phone chair.
 coffeeTable(apartment,-1.35,-3.6,1.05,.75);
 const phone=new T.Group();phone.name='Julie’s rotary desk telephone';apartment.group.add(phone);
 round(apartment,.56,.16,.45,.055,navy,-1.35,.65,-3.6,phone);
 round(apartment,.50,.09,.37,.04,navy,-1.35,.76,-3.62,phone);
 round(apartment,.44,.09,.10,.045,dark,-1.35,.86,-3.72,phone);
 for(const side of [-1,1])round(apartment,.13,.12,.17,.04,navy,-1.35+side*.20,.85,-3.72,phone);
 const dialMat=canvasMat(256,256,(q,w,h)=>{q.fillStyle='#c9bda0';q.fillRect(0,0,w,h);q.fillStyle='#344356';q.beginPath();q.arc(128,128,105,0,Math.PI*2);q.fill();q.fillStyle='#efe2c1';for(let i=0;i<10;i++){const a=(i/10)*Math.PI*2-Math.PI*.12,x=128+83*Math.cos(a),y=128+83*Math.sin(a);q.beginPath();q.arc(x,y,17,0,Math.PI*2);q.fill();q.fillStyle='#293747';q.font='bold 18px monospace';q.textAlign='center';q.textBaseline='middle';q.fillText(String((i+1)%10),x,y);q.fillStyle='#efe2c1';}q.fillStyle='#c9bda0';q.beginPath();q.arc(128,128,48,0,Math.PI*2);q.fill();q.fillStyle='#344356';q.font='bold 16px Georgia';q.fillText('LOCAL',128,128);},paper);
 cyl(apartment,.122,.122,.013,steel,-1.35,.811,-3.54,phone);const dialFace=mesh(apartment,new T.CircleGeometry(.112,24),dialMat,-1.35,.819,-3.54,phone);dialFace.rotation.x=-Math.PI/2;
 for(let k=0;k<8;k++){const coil=mesh(apartment,new T.TorusGeometry(.041,.012,6,12),navy,-1.58+.02*Math.sin(k*1.3),.70-k*.027,-3.44+k*.017,phone);coil.rotation.x=Math.PI/2;}
 const paperMat=canvasMat(256,188,(q,w,h)=>{q.fillStyle='#f4e5bf';q.fillRect(0,0,w,h);q.strokeStyle='#a4a79b';q.lineWidth=2;for(let j=0;j<5;j++){q.beginPath();q.moveTo(10,63+j*23);q.lineTo(w-10,63+j*23);q.stroke();}q.fillStyle='#354b60';q.font='bold 25px Georgia';q.fillText('CALL NOTES',10,31);q.font='18px Georgia';q.fillText('Sharon — call back',10,59);q.fillText('Something is wrong.',10,85);},paper);
 const callNote=mesh(apartment,new T.PlaneGeometry(.30,.22),paperMat,-.97,.587,-3.43,phone);callNote.rotation.x=-Math.PI/2;callNote.rotation.z=-.18;
 lamp(apartment,-5.7,-3.8);potted(apartment,5.9,-4.75,.34);
 // Radiator bank visible below the curtains, panel-by-panel.
 for(let j=0;j<16;j++)round(apartment,.145,.79,.19,.038,steel,(j-7.5)*.215,.47,-5.88);
 batch(apartment,3.5,.09,.28,steel,0,.91,-5.88);proxy(apartment,3.6,.98,.50,0,-5.83,'radiator');
 couch(apartment,4.6,.15,3.0,mat(0x9b896b,.91),-Math.PI/2);
 coffeeTable(apartment,3.75,-2.95,1.7,.8);
 for(let i=0;i<3;i++){let o=box(apartment,.48,.025,.34,i%2?paper:teal,3.7+.16*i,.59+i*.026,-2.88+.055*i);o.rotation.y=.21-i*.28;}
 books(apartment,5.75,4.7,2.2,2.1,.57);
 cabinet(apartment,-5.8,3.7,2.5,.78,.92,wood);
 const framedArt=canvasMat(256,192,(ctx,w,h)=>{ctx.fillStyle='#b8c5cc';ctx.fillRect(0,0,w,h);ctx.fillStyle='#748f8b';ctx.beginPath();ctx.moveTo(0,h*.70);ctx.lineTo(w*.37,h*.42);ctx.lineTo(w*.54,h*.61);ctx.lineTo(w*.80,h*.30);ctx.lineTo(w,h*.60);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();ctx.fillStyle='#e6dbbd';ctx.fillRect(0,h*.82,w,h*.18);},sky);
 box(apartment,1.45,1.15,.11,wood,-5.55,2.18,-6.14);box(apartment,1.24,.93,.035,framedArt,-5.55,2.18,-6.06);
 box(apartment,1.24,.95,.11,wood,5.45,2.02,-6.14);box(apartment,1.05,.76,.035,framedArt,5.45,2.02,-6.06);
 plaque(apartment,'JULIE & SHARON',-3,2.40,6.19,2.8,.57,'APARTMENT 6B');
 // Main reception, with a sculpted desk, illuminated signage, casework.
 const lobby=floors[1];shell(lobby);
 const logoColor=navy;const disc=cyl(lobby,2.05,2.05,.019,logoColor,0,.03,-1.3);
 cyl(lobby,1.80,1.80,.020,white,0,.045,-1.3);
 batch(lobby,.25,.028,2.2,navy,.45,.060,-1.26);batch(lobby,1.66,.028,.25,navy,-.07,.060,-1.28);let diag=box(lobby,.24,.029,1.48,navy,-.47,.061,-1.82);diag.rotation.y=-.50;
 desk(lobby,-7.7,1.3,5.15,1.6);round(lobby,5.25,.67,.16,.04,cobalt,-7.7,.53,2.10);
 plaque(lobby,'RECEPTION',-7.7,.58,2.205,3.1,.44);
 monitor(lobby,-8.7,1.2);monitor(lobby,-6.6,1.2);officeChair(lobby,-7.7,-.05);
 for(const x of [-11,11])for(const z of [-7.5,6.3])potted(lobby,x,z,.44);
 couch(lobby,-8.5,-6.65,4.4,navy);coffeeTable(lobby,-8.5,-4.9,2.6,.95);
 areaRug(lobby,7.55,1.0,7.5,10.3,slate,steel);
 for(const z of [-5.2,-1.9,2.1,5.2]){
  round(lobby,2.6,.72,1.0,.045,white,9.8,.38,z);round(lobby,2.4,.03,.87,.01,glass,9.8,.77,z);
  for(const x of [9.2,10.4]){cyl(lobby,.17,.25,.16,steel,x,.90,z);ball(lobby,.31,.31,.31,z%2?cobalt:gold,x,1.23,z);}
  proxy(lobby,2.6,1.58,1.0,9.8,z,'gallery exhibit');
 }
 plaque(lobby,'FANTASTIC FOUR INC.',0,3.18,-11.20,6.4,.83,'WELCOME · RECEPTION · GALLERY');
 // Family rooms; wide, naturally open passage via core hallway.
 const residence=floors[2];shell(residence);
 areaRug(residence,-7.3,-3.7,8.4,7.3,mat(0x86795a,.93),cream);couch(residence,-9.1,-3.2,3.85,mat(0x9a735c),Math.PI/2);couch(residence,-6.5,-7.15,2.5,softGreen,0);coffeeTable(residence,-6.9,-3.9,2.6,1.35);
 lamp(residence,-10.8,-7.4);potted(residence,-10.8,2.4,.35);books(residence,-10.2,8.2,3.1,2.55,.58);
 for(let j=0;j<3;j++){const o=box(residence,.60,.028,.47,j%2?paper:cobalt,-7.5+j*.25,.59,-3.8+.05*j);o.rotation.y=-.2+j*.16;}
 // Dining/kitchen: rounded table, distinct companion seats, storage.
 round(residence,3.9,.17,2.1,.075,wood,7.6,.92,-3.2);
 for(const x of [6.0,9.2])for(const z of [-3.84,-2.56])box(residence,.14,.84,.14,woodDark,x,.42,z);
 proxy(residence,3.9,1.0,2.1,7.6,-3.2,'dining table');
 for(const x of [6,7.6,9.2])for(const z of [-5.1,-1.3]){officeChair(residence,x,z,mat(0x95816d));}
 for(const x of [6.9,10.3])cabinet(residence,x,7.6,3.1,.95,.94,cream);
 box(residence,2.2,2.1,.92,white,10.9,1.05,4.6);proxy(residence,2.2,2.1,.92,10.9,4.6,'refrigerator');batch(residence,.055,.64,.08,steel,10.18,1.45,5.08);
 potted(residence,10.8,-8.5,.36);
 plaque(residence,'FAMILY RESIDENCE',0,3.15,-11.18,5.8,.68,'PRIVATE LEVEL 28');
 // Separation at room edges with doorways through to the central hall.
 for(const s of [-1,1]){
  wall(residence,4.6,.20,2.25,s*10.7,4.7,cream,'open room divider');
  for(const z of [-8.1,-1.6,5.5])wall(residence,.21,z===-8.1?3.8:2.3,2.65,s*3.6,z,cream,'open residence hallway partition');
 }
 // Laboratory with angular benches, shelves, passive observation exhibit.
 const workshop=floors[3];shell(workshop);
 desk(workshop,-8.3,-4.1,5.2,1.35);for(let i=0;i<3;i++){monitor(workshop,-10+i*1.7,-4.22);}
 officeChair(workshop,-8.1,-2.75);cabinet(workshop,-9.6,6.8,4.8,1.0,1.0,panel);
 for(let z of [3.5,6.8]){round(workshop,3.9,.15,.95,.04,white,-8.4,1.35,z);
  for(let i=0;i<6;i++){let x=-9.9+i*.56;cyl(workshop,.13,.16,.38,i%2?gold:steel,x,1.63,z);cyl(workshop,.135,.135,.06,dark,x,1.83,z);}}
 // Tall chamber and framework; glass is stylized solid smoked blue so no
 // duplicate transparent-shell sorting artifacts in comic mode.
 cyl(workshop,1.8,1.9,.22,frame,7.9,.11,-5.8);cyl(workshop,1.55,1.55,2.8,glass,7.9,1.62,-5.8);
 cyl(workshop,1.75,1.75,.24,white,7.9,3.11,-5.8);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(workshop,.07,.07,3.06,steel,7.9+1.6*Math.cos(a),1.6,-5.8+1.6*Math.sin(a));}
 proxy(workshop,3.65,3.25,3.65,7.9,-5.8,'observation chamber');
 desk(workshop,8.6,3.4,4.9,1.25);tapeRecorder(workshop,8.5,3.3);monitor(workshop,10.1,3.3);
 for(const x of [7.4,9.7])officeChair(workshop,x,4.8,slate);
 for(const x of [-6.4,6.2]){const o=books(workshop,x,-9.65,3.4,2.8,.8);}
 plaque(workshop,'ENGINEERING & RESEARCH',0,3.2,-11.18,7.0,.75,'SPECIAL PROJECTS · LAB 30');
 // Operations room closely follows Annual 17 pp 20–22: angled cyan and
 // white structural frames, magnetic tape desk and full wall location map.
 const command=floors[4];shell(command);
 // A custom original illustrated map rather than a scanned copyrighted page.
 const mapMat=canvasMat(1024,700,(q,w,h)=>{
  q.fillStyle='#698ca4';q.fillRect(0,0,w,h);
  q.strokeStyle='#a6c3ce';q.lineWidth=1;for(let i=0;i<w;i+=65){q.beginPath();q.moveTo(i,0);q.lineTo(i,h);q.stroke();}for(let i=0;i<h;i+=56){q.beginPath();q.moveTo(0,i);q.lineTo(w,i);q.stroke();}
  q.fillStyle='#e7d27a';q.beginPath();q.moveTo(108,476);q.lineTo(230,430);q.lineTo(299,286);q.lineTo(437,285);q.lineTo(481,182);q.lineTo(772,62);q.lineTo(826,120);q.lineTo(820,395);q.lineTo(866,507);q.lineTo(938,561);q.lineTo(910,612);q.lineTo(693,566);q.lineTo(582,535);q.lineTo(360,504);q.closePath();q.fill();q.strokeStyle='#415d72';q.lineWidth=5;q.stroke();
  let seed=6539;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  q.strokeStyle='#a28f59';q.lineWidth=2;for(let j=0;j<24;j++){q.beginPath();let x=285+rand()*510,y=320+rand()*120;q.moveTo(x,y);for(let k=0;k<4;k++){x+=rand()*65-38;y+=rand()*68-29;q.lineTo(x,y);}q.stroke();}
  q.textAlign='center';q.font='bold 47px Georgia';q.fillStyle='#354a52';q.fillText('NEW YORK',553,340);q.font='bold 29px sans-serif';q.fillText('KING’S CROSSING',648,220);
  q.strokeStyle='#a33439';q.lineWidth=8;q.beginPath();q.arc(648,245,24,0,Math.PI*2);q.stroke();
  q.font='20px monospace';q.fillStyle='#e6f7f5';q.textAlign='left';q.fillText('FF TELEPHONE RECORDING SYSTEM  /  LOCATION TRACE',35,665);
 },gold);
 // Stand-alone angled frame and map surface (farther forward than
 // window wall so the map remains the centre of operations).
 box(command,10.9,3.8,.29,frame,0,2.23,-8.7);box(command,10.5,3.4,.16,white,0,2.22,-8.49);box(command,9.97,2.91,.09,mapMat,0,2.23,-8.36);
 batch(command,10.9,.19,.25,sky,0,4.11,-8.43);
 for(const s of [-1,1]){const a=box(command,.28,4.28,.28,steel,s*5.25,2.13,-8.26);a.rotation.z=s*.09;}
 proxy(command,10.98,4.17,.68,0,-8.53,'giant location-map installation');
 // Mechanical tracing dial and stylus assembly, with explicit visual-only
 // animation keyed to the fictional discovered-map presentation.
 const stylus=new T.Group();stylus.position.set(2.75,2.55,-8.06);command.group.add(stylus);
 const track=box(command,3.4,.085,.12,frame,-1.7,0,0,stylus);const trac=cyl(command,.36,.36,.14,steel,0,0,.10,stylus);trac.rotation.x=Math.PI/2;
 const dial=mesh(command,new T.TorusGeometry(.26,.047,8,36),navy,0,0,.19,stylus);
 ball(command,.08,.08,.052,scan,0,0,.24,stylus);command.animations.push({kind:'stylus',o:stylus,originX:2.75});
 // Low wide consoles with inset angled screens and key arrays.
 function consoleBank(x,z,side,role){
  round(command,4.4,.83,1.1,.045,white,x,.46,z);
  const bevel=box(command,4.5,.17,1.3,frame,x,.94,z);bevel.rotation.x=-.12;
  for(let k=0;k<3;k++){
   const xx=x+(k-1)*1.36;const screen=round(command,1.17,.68,.15,.04,frame,xx,1.36,z-.43);
   screen.rotation.x=-.17;const face=box(command,1.02,.54,.025,k===1?bulb:scan,xx,1.37,z-.34);face.rotation.x=-.17;
   for(let b=0;b<8;b++){batch(command,.078,.025,.065,b%4?white:green,xx-.40+b*.11,1.055,z+.28);}
   for(let b=0;b<4;b++){batch(command,.065,.025,.07,b===2?red:navy,xx-.21+b*.14,1.055,z+.44);}
  }
  proxy(command,4.55,1.78,1.45,x,z,role);
 }
 consoleBank(-7.3,-1.40,-1,'emergency-recording bank');
 tapeRecorder(command,-8.8,-1.15);officeChair(command,-8.4,.05);
 consoleBank(7.5,-1.40,1,'briefing console');officeChair(command,9.1,.05);
 // Low side analysis panels, recessed racks, and view seating.
 for(const side of [-1,1]){
  const x=side*11.6;for(let z of [2.2,5.6]){round(command,1.0,2.3,2.6,.045,panel,x,1.18,z);
   for(let n=0;n<4;n++){batch(command,.04,.12,2.1,frame,x-side*.51,.57+n*.47,z);for(let b=0;b<6;b++)batch(command,.045,.072,.10,b%3?scan:red,x-side*.56,.63+n*.47,z-.85+b*.32);}
   proxy(command,1.04,2.37,2.63,x,z,'equipment wall rack');}
  for(let z of [-7.3,-3.3,1.8,6.2]){let beam=box(command,.20,3.95,.25,frame,side*12.55,2.02,z);beam.rotation.z=-side*.07;}
 }
 potted(command,10.6,-8.3,.37);couch(command,9.8,-6.3,3.0,navy,Math.PI/2);plaque(command,'COMMUNICATIONS  /  OPERATIONS',0,3.42,11.19,8.2,.72,'LEVEL 31');
 // Floor labels and visible discovery pennants are intentionally optional
 // world furniture: no obstacle or animation-driven movement is used.
 for(const f of floors){
  for(const n of f.discoveries){
   const mark=cyl(f,.17,.17,.018,gold,n.x,.024,n.z);mark.name='Discovery '+n.label;
   const ring=mesh(f,new T.TorusGeometry(.30,.022,6,20),f.id==='julie'?bronze:scan,n.x,.033,n.z);ring.rotation.x=-Math.PI/2;ring.name=n.label;ring.castShadow=false;
  }
  for(const {m,entries} of f.batches.values()){
   const inst=new T.InstancedMesh(unit,m,entries.length);for(let k=0;k<entries.length;k++)inst.setMatrixAt(k,entries[k]);inst.instanceMatrix.needsUpdate=true;inst.castShadow=false;inst.receiveShadow=true;f.group.add(inst);
  }f.batches.clear();
 }
 let elapsed=0;const showFloor=id=>{const floor=floors.find(f=>f.id===id);if(!floor)throw new Error('Unknown Part 4 interior floor: '+id);for(const f of floors)f.group.visible=f===floor;root.visible=true;current=floor;return floor;};
 function hide(){for(const f of floors)f.group.visible=false;root.visible=false;current=null;}
 function update(dt,{traceActive=false}={}){elapsed+=Math.max(0,Math.min(.1,Number(dt)||0));if(!current)return;for(const v of current.animations)if(v.kind==='stylus'){v.o.position.x=v.originX+(traceActive?Math.sin(elapsed*1.5)*1.10:Math.sin(elapsed*.42)*.035);}}
 return {root,floors,showFloor,hide,update,collidersFor:id=>floors.find(f=>f.id===id)?.colliders||[],get current(){return current},metrics:()=>({floorCount:floors.length,activeFloor:current?.id||null,colliderCount:current?.colliders.length||0,discoveries:current?.discoveries.map(d=>d.id)||[]})};
}
