import {buildTrafficVehicle,buildFarmTruck} from './vehicle-models.js?v=156';
// Page coverage uses original interactive environments, not redistributed scan art.
// Brief descriptions are independently paraphrased from the user's Annual 17 reference.
export const ANNUAL17_PAGE_MAP=Object.freeze([
'Cover and title: illustrated Legacy title screen','Roadside roadster inspection','Road map and passing farm truck','Satchel, field and fence climb','Strange plants and white irrigation','Milk discovery and farmer','Farm hands, town arrival','Police interview','Hotel register and watcher','Canine transformation and café','Limited menu and garage','Nightmare and closed garage','Police refusal, empty day and hotel','Julie’s interrupted call','Window escape and deserted street','Pursuit and ditch','Public telephone and Baxter contact','Living foliage and lost connection','Manhattan flight and Julie','Baxter signal and arrival','Emergency recording and Julie’s evidence','Map trace and Skrull clue','Hotel arrival and registration','Hotel room and Sue’s check','Delivery van and dairy route','Processing vats and samples','Locked hotel room and Sharon','Rescue and safe escort','Retro memories of false heroes','Skrull records and livestock','Living vegetation and diagnosis','Thing holds the courtyard','Transformed residents contained','Johnny’s beacon and Sue’s shield','Reed’s fictional inhibitor trial','Restoration of townspeople','Fantasticar cargo and aerial restoration','Police aftermath, departure and ominous delivery'
].map((description,i)=>Object.freeze({page:i+1,description})));
export const ARCHIVE_CARDS=Object.freeze([
 {title:'01 · Earlier reports',question:'What made the original reports inconsistent?',choices:['The four reports described identical disguises','The incidents came from impostors','There was no investigation'],correct:1,caption:'The early adventures revealed alien shapeshifters impersonating the team.'},
 {title:'02 · Alien records',question:'Which clue links the records?',choices:['The same shapeshifting signature','A broken car','A missing weather report'],correct:0,caption:'The captured visitors changed forms; the surviving record mentions an alien expedition.'},
 {title:'03 · Livestock archive',question:'What links the old case to the town?',choices:['Ordinary crops','The hotel register','The transformed animals and their dairy products'],correct:2,caption:'The earlier shapeshifters were left as cattle. Reed connects the old case to the abnormal milk and vegetation.'}
]);
export function createPageScene(T,scene,{mobile=false}={}){
 const root=new T.Group();root.name='Annual 17 interactive page scenes';root.visible=false;scene.add(root);
 const mat=(c,r=.73)=>new T.MeshStandardMaterial({color:c,roughness:r});
 const blue=mat(0x264c68),steel=mat(0x9baeb4,.49),cream=mat(0xe8ddbc),orange=mat(0xca823f),green=mat(0x346c4b),gold=mat(0xe6b34d),purple=mat(0x61648c);
 const groups={};function g(name){const o=new T.Group();root.add(o);o.visible=false;groups[name]=o;return o;}
 function box(p,w,h,d,m,x,y,z){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);p.add(o);o.position.set(x,y,z);o.castShadow=!mobile;o.receiveShadow=true;return o;}
 function cyl(p,r1,r2,h,m,x,y,z){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,18),m);p.add(o);o.position.set(x,y,z);return o;}
 function sign(p,text,x,y,z,w=2.3){const c=document.createElement('canvas');c.width=512;c.height=128;const a=c.getContext('2d');a.fillStyle='#ebdab0';a.fillRect(0,0,512,128);a.strokeStyle='#263142';a.lineWidth=8;a.strokeRect(7,7,498,114);a.font='bold 32px Georgia';a.fillStyle='#243249';a.textAlign='center';a.textBaseline='middle';a.fillText(text,256,64);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:tex,depthWrite:false}));s.position.set(x,y,z);s.scale.set(w,w/4,1);p.add(s);return s;}
 let h=g('register');box(h,.7,.10,.48,cream,0,.9,0);box(h,.68,.08,.45,blue,0,.96,0);sign(h,'GUEST REGISTER',0,1.45,0);
 h=g('scout');const dome=new T.Mesh(new T.SphereGeometry(1.0,18,12),new T.MeshBasicMaterial({color:0x94cfec,transparent:true,opacity:.22,wireframe:true,depthWrite:false}));dome.position.y=1.05;h.add(dome);sign(h,'SUE • SEARCH',0,2.1,0);
 h=g('truck');const van=buildTrafficVehicle(T,5,0xd48d41);h.add(van);box(h,1.78,.08,2.4,cream,0,2.15,-.15);sign(h,'RENTAL DELIVERY',0,2.7,0);
 h=g('vats');for(const x of [-1.4,1.4]){cyl(h,.72,.76,1.7,steel,x,.9,0);cyl(h,.66,.66,.08,cream,x,1.8,0);const pipe=cyl(h,.10,.10,1.6,blue,x+.8,.9,0);pipe.rotation.z=.18;box(h,.55,.34,.11,blue,x,1.12,.72);}box(h,3.9,.20,.6,steel,0,.28,.14);sign(h,'PROCESSING • SAMPLE',0,2.3,0,3);
 h=g('rescue');box(h,.8,.16,.55,blue,0,.18,0);sign(h,'SHARON',0,1.58,0,1.7);
 h=g('archive');box(h,2.4,.13,1.4,blue,0,.13,0);box(h,.70,.88,.45,steel,0,.58,-.35);box(h,1.65,.88,.12,blue,0,1.38,-.60);const screen=document.createElement('canvas');screen.width=384;screen.height=192;const sc=screen.getContext('2d');sc.fillStyle='#b7b38a';sc.fillRect(0,0,384,192);sc.strokeStyle='#354f61';sc.lineWidth=2;for(let i=0;i<7;i++){sc.beginPath();sc.moveTo(0,14+i*24);for(let j=0;j<7;j++)sc.lineTo(j*70,14+i*24+12*Math.sin(i*1.9+j*3.1));sc.stroke();}for(let i=0;i<7;i++){sc.beginPath();sc.moveTo(i*63,0);for(let j=0;j<5;j++)sc.lineTo(i*63+8*Math.sin(j*2+i),j*49);sc.stroke();}sc.fillStyle='#304353';sc.font='bold 19px Georgia';sc.fillText('UPSTATE NEW YORK',12,22);sc.fillText('KING’S CROSSING',179,115);sc.strokeStyle='#a74932';sc.lineWidth=5;sc.beginPath();sc.arc(170,100,15,0,Math.PI*2);sc.stroke();const screenTex=new T.CanvasTexture(screen);screenTex.colorSpace=T.SRGBColorSpace;const screenMesh=new T.Mesh(new T.PlaneGeometry(1.54,.74),new T.MeshBasicMaterial({map:screenTex}));screenMesh.position.set(0,1.38,-.505);h.add(screenMesh);screenMesh.rotation.y=0;sign(h,'REED’S ARCHIVE',0,2.13,0,2.8);
 h=g('specimen');cyl(h,.66,.66,.11,steel,0,.12,0);for(let i=0;i<7;i++){const a=i*2.39996;const stem=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,.17,0),new T.Vector3(Math.cos(a)*.25,.7,Math.sin(a)*.25),new T.Vector3(Math.cos(a)*.6,1.0,Math.sin(a)*.6)]),12,.045,6,false),green);h.add(stem);}sign(h,'LIVING VEGETATION',0,1.7,0,2.8);
 h=g('shield');const shield=new T.Mesh(new T.SphereGeometry(2.0,18,12),new T.MeshBasicMaterial({color:0x9bd9ff,transparent:true,opacity:.32,wireframe:true,depthWrite:false}));shield.position.y=1.8;h.add(shield);sign(h,'SUE • PROTECTIVE FIELD',0,4.0,0,3.2);
 h=g('aerial');const ring=new T.Mesh(new T.TorusGeometry(1.6,.075,10,40),new T.MeshBasicMaterial({color:0x91edbc}));h.add(ring);sign(h,'RESTORATION CHECKPOINT',0,2.3,0,3.1);
 h=g('legacy');box(h,.95,.73,.48,blue,0,.40,0);box(h,.60,.10,.40,cream,0,.81,0);sign(h,'KING’S CROSSING • RECOVERY',0,1.6,0,3);
 h=g('delivery');const truck=buildFarmTruck(T,0x5f704f);h.add(truck);sign(h,'ANOTHER DELIVERY',0,2.9,0,2.8);
 function show(name,x,y,z,offsetX=0,offsetZ=0){root.visible=true;for(const [k,o] of Object.entries(groups)){o.visible=k===name;if(o.visible)o.position.set(x+offsetX,y,z+offsetZ);}}
 function hide(){root.visible=false;for(const o of Object.values(groups))o.visible=false;}
 return {root,groups,show,hide};
}

export function drawArchiveIllustration(canvas,index){
 const ctx=canvas.getContext('2d');canvas.width=560;canvas.height=150;const W=canvas.width,H=canvas.height;
 ctx.fillStyle=['#cf986c','#8cb3c2','#a2bc7d'][index];ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#302132';ctx.lineWidth=3;
 function poly(points,fill){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.stroke();}
 if(index===0){
  ctx.fillStyle='#264c71';ctx.fillRect(0,98,560,52);for(let i=0;i<15;i++)poly([[i*42,122],[i*42+21,116],[i*42+43,122]],'#9ed4d1');
  poly([[62,84],[245,84],[226,98],[83,98]],'#bc704a');for(let k=0;k<4;k++){ctx.strokeStyle='#382a32';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(85+k*45,95);ctx.lineTo(70+k*45,137);ctx.stroke();}poly([[130,84],[168,12],[199,84]],'#e4bb72');poly([[148,84],[168,44],[188,84]],'#bd724a');
  for(let i=0;i<4;i++){ctx.fillStyle='#1d3d55';ctx.fillRect(325+i*49,30,31,78);ctx.fillStyle=['#9b654f','#bcad78','#46566e','#9c6c62'][i];ctx.beginPath();ctx.arc(340+i*49,25,16,0,Math.PI*2);ctx.fill();}
 }else if(index===1){
  ctx.fillStyle='#252449';ctx.fillRect(0,0,W,H);for(let i=0;i<50;i++){ctx.fillStyle=i%3?'#d8cfa7':'#87bfc3';ctx.fillRect((i*103+17)%W,(i*67+7)%H,2,2);}
  poly([[90,83],[169,38],[248,83],[170,106]],'#d2b7a1');poly([[143,40],[170,12],[195,40]],'#a296c9');poly([[150,105],[165,140],[184,105]],'#f5d879');
  for(let i=0;i<3;i++){const x=320+i*72;poly([[x,72],[x+13,36],[x+41,36],[x+54,72],[x+36,91],[x+18,91]],'#7b9c72');poly([[x+6,94],[x+48,94],[x+55,149],[x,149]],'#816393');}
 }else{
  ctx.fillStyle='#637a56';ctx.fillRect(0,103,W,47);poly([[0,109],[95,62],[202,100],[310,60],[560,110],[560,150],[0,150]],'#8aab6a');
  for(let i=0;i<3;i++){const x=62+i*176;poly([[x,80],[x+92,80],[x+112,100],[x+92,119],[x+10,119]],'#dfcba5');poly([[x+83,77],[x+117,76],[x+123,93],[x+108,105],[x+91,95]],'#eee3c6');for(const leg of [14,34,73,87])poly([[x+leg,116],[x+leg+9,116],[x+leg+6,145],[x+leg-3,145]],'#433e36');poly([[x+18,81],[x+47,84],[x+50,110],[x+28,114]],'#66504b');}
 }
 ctx.globalAlpha=.16;ctx.fillStyle='#372638';for(let y=3;y<H;y+=6)for(let x=3;x<W;x+=6){ctx.beginPath();ctx.arc(x,y,.65,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
}
