import {makeCountyWind,advanceCountyWind,buildCountyTree,makeCountyTreeMaterial,buildRoundCountyBox,buildCountyRoof,makeCountyTextures,applyCountyTextureScale,buildCountySkyline} from './county-art214.js?v=221';
// Deterministic outer county. Simulation coordinates and scenery are separate.
// Only nearby chunks own render objects. The original town stays at its original coordinates.
export const COUNTY_CELL=44, COUNTY_LIMIT=153, COUNTY_HALF=154;
export const COUNTY_AREA_RATIO=(COUNTY_LIMIT/68.3)**2;
export function countyChunkPlan(){
 const chunks=[];
 for(let ix=-3;ix<=3;ix++)for(let iz=-3;iz<=3;iz++){
  if(Math.abs(ix)<=1&&Math.abs(iz)<=1)continue;
  const x=ix*COUNTY_CELL,z=iz*COUNTY_CELL,objects=[],solids=[],homes=[];
  const seed=((ix+4)*7919+(iz+4)*104729)>>>0;let s=seed;
  const rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  const add=(type,x,y,z,w,h,d,color,rotation=0)=>objects.push({type,x,y,z,w,h,d,color,rotation});
  const b=(x,y,z,w,h,d,c,rotation=0)=>add('box',x,y,z,w,h,d,c,rotation);
  const plotOpen=(px,pz)=>Math.max(Math.abs(px),Math.abs(pz))>77&&Math.abs(px-x)>5.8&&Math.abs(pz-(z===0?15:z))>5.8&&Math.abs(px)<149&&Math.abs(pz)<149;
  const kind=iz<=-2?'orchard':ix<0?'woodland':ix>0?'village':'farmland';
  // A continuous county road grid, with a main-street continuation at z=15.
  const lineZ=z===0?15:z;
  const road=0x555c5b,edge=0xa7a391;
  b(x,.031,lineZ,44,.055,7.4,road);b(x,.031,z,7.4,.055,44,road);
  for(const side of [-1,1]){
    for(const f of [-1,1])b(x+f*13.5,.065,lineZ+side*4.25,17,.08,1.1,edge);
    const lower=lineZ-4.8-(z-22),upper=z+22-(lineZ+4.8);
    if(lower>0)b(x+side*4.25,.065,z-22+lower/2,1.1,.08,lower,edge);
    if(upper>0)b(x+side*4.25,.065,lineZ+4.8+upper/2,1.1,.08,upper,edge);
  }
  for(let k=-20;k<=20;k+=5){
   if(Math.abs(k)>5){b(x+k,.068,lineZ,2.3,.018,.10,0xe0c077);}
   if(Math.abs(z+k-lineZ)>5){b(x,.069,z+k,.10,.018,2.3,0xe0c077);}
  }
  // Clear visual intersections at every chunk seam.
  b(x,.076,lineZ,7.5,.022,7.5,road);
  const tree=(px,pz,h,style)=>{
   const trunk=Math.max(.16,h*.075);
   if(h>2.5)solids.push({x:px,z:pz,w:trunk,d:trunk,h:h*.60,fixed:true,countyScenery:true,damage:0});
   // Retain previous layout's random stream exactly: foliage was 3 random calls for
   // a conifer, 7 for a deciduous tree. Its rendered branch model is deterministic.
   const angle=rand()*Math.PI*2;for(let j=1;j<(style===2?3:7);j++)rand();
   const variant=Math.abs(Math.round(px*17+pz*29))%2;
   add('tree'+style+'_'+variant,px,0,pz,h,h,h,0xffffff,angle);
  };
  const cottage=(px,pz,style)=>{
   const barn=style===3, w=barn?10:7.2,d=barn?8:6,h=barn?4.3:3.25;
   const wall=[0xdec7a0,0xbe795e,0xbccab2,0xb45b49][style],roof=[0x76544d,0x536479,0x577480,0x4e514e][style];
   const homeId=ix+':'+iz+':'+homes.length,home={id:homeId,x:px,z:pz,w,d,h,style,roof:[],interior:[]};homes.push(home);
   // Open doorway, separately modeled walls and cutaway roof. No solid box across the entrance.
   const t=.22,doorW=2.05,doorH=barn?3.15:2.85,siding=['siding','brick','plaster','timber'][style];
   const finish=(type)=>{objects.at(-1).surface=type;};
   const wallPiece=(X,Z,W,D,H=h)=>{b(X,H/2,Z,W,H,D,wall);finish(siding);solids.push({x:X,z:Z,w:W,d:D,h:H,fixed:true,countyScenery:true,damage:0});};
   wallPiece(px-w/2+t/2,pz,t,d);wallPiece(px+w/2-t/2,pz,t,d);wallPiece(px,pz-d/2+t/2,w,t);
   const section=(w-doorW)/2;for(const f of [-1,1]){wallPiece(px+f*(doorW/2+section/2),pz+d/2-t/2,section,t);objects.at(-1).frontHome=homeId;}
   const lintel=h-doorH;b(px,doorH+lintel/2,pz+d/2-t/2,doorW,lintel,t,wall);finish(siding);objects.at(-1).frontHome=homeId;
   add(barn?'barnroof':style===1?'hiproof':'roof',px,h+.95,pz,w+.63,1.9,d+.63,roof);finish('roof');objects.at(-1).roofHome=homeId;
   b(px,.025,pz,w+.48,.05,d+.48,0x99968b);
   for(const side of [-1,1]){
    const markStart=objects.length;for(const dx of [-w*.27,w*.27]){
     b(px+dx,1.92,pz+side*(d/2+.035),1.32,1.36,.10,0xe0d8bf);
     b(px+dx,1.92,pz+side*(d/2+.102),1.09,1.12,.06,0x7596a0);finish('glass');
     b(px+dx,1.51,pz+side*(d/2+.157),1.19,.10,.19,0xacab91);
     b(px+dx,2.55,pz+side*(d/2+.163),1.44,.13,.16,0xf1e4c8);
     b(px+dx,1.92,pz+side*(d/2+.146),.065,1.12,.05,0xcac4af);
     b(px+dx,1.92,pz+side*(d/2+.146),1.09,.065,.05,0xcac4af);
    }
    if(side===1)for(const o of objects.slice(markStart))o.frontHome=homeId;
   }
   const trimStart=objects.length;for(const f of [-1,1])b(px+f*1.05,doorH/2,pz+d/2+.08,.14,doorH,.16,0xe5d7b8);
   b(px,doorH+.04,pz+d/2+.13,2.25,.11,.18,0xe5d7b8);for(const o of objects.slice(trimStart))o.frontHome=homeId;
   b(px,.045,pz+d/2+.65,barn?3:2,.09,1.25,0xb0a998);
   // Eaves, raised base and mixed period siding relief.
   const fascia=0xe0d4b9,shadow=0x716d61;
   for(const f of [-1,1]){
    b(px+f*(w/2+.08),.32,pz,.13,.40,d+.15,shadow);
    b(px+f*(w/2+.10),h-.07,pz,.17,.18,d+.42,fascia);
    if(style!==1)for(const q of [-1,1])b(px+f*(w/2+.03),h*.52,pz+q*(d/2-.04),.14,h*.94,.13,fascia);
    for(const dx of [-w*.27,w*.27]){const tx=px+dx;for(const shutter of [-1,1]){b(tx+shutter*.82,1.92,pz-d/2-.08,.24,1.41,.13,shadow);}}
   }
   b(px,.21,pz-d/2-.04,w,.32,.12,shadow);b(px,h-.09,pz-d/2-.07,w+.24,.18,.15,fascia);
   if(!barn){ // Porch roof on timber posts, front path and planter.
    const start=objects.length;for(const f of [-1,1])b(px+f*1.53,1.49,pz+d/2+1.12,.15,2.98,.15,fascia);
    add('roof',px,3.16,pz+d/2+.84,3.56,.52,1.86,roof);finish('roof');b(px,.048,pz+d/2+1.9,2.26,.065,3.72,0xb0a78e);
    for(const o of objects.slice(start))if(o.y>1)o.frontHome=homeId;
    for(const f of [-1,1]){b(px+f*2.43,.25,pz+d/2+.53,.88,.42,.52,0x9c6f51);for(let n=0;n<3;n++)add('leaf',px+f*2.43+(n-1)*.24,.56,pz+d/2+.53,.36,.47,.36,0x6e8e55);}
   }
   if(!barn){b(px+w*.30,h+1.3,pz-.8,.72,1.7,.8,0x9e6552);finish('brick');objects.at(-1).roofHome=homeId;b(px+w*.30,h+2.13,pz-.8,.88,.18,.95,0x68635c);objects.at(-1).roofHome=homeId;}
   // Separate styles: clapboard cottage dormer, brick townhouse stone cornice,
   // plaster bungalow timber accents and a red gambrel packing barn.
   const front=(type,X,Y,Z,W,H,D,color,texture)=>{add(type,px+X,Y,pz+Z,W,H,D,color);if(texture)finish(texture);objects.at(-1).frontHome=homeId;};
   const roofPart=(type,X,Y,Z,W,H,D,color,texture)=>{add(type,px+X,Y,pz+Z,W,H,D,color);if(texture)finish(texture);objects.at(-1).roofHome=homeId;};
   const zFront=d/2+.19;
   // Gables have real endcap cladding, contrasting profiles and scale-correct
   // grain. Existing roof and front cutaways own every new visual detail.
   if(style!==1){for(const f of [-1,1])roofPart(barn?'barnroof':'roof',0,h+.91,f*(d/2+.35),w+.43,1.82,.065,wall,siding);}
   const outerDetail=(type,X,Y,Z,W,H,D,color,tex)=>{add(type,px+X,Y,pz+Z,W,H,D,color);if(tex)finish(tex);};
   for(const side of [-1,1]){
    // Side-elevation windows make the same dwelling readable from all angles.
    for(const zz of [-d*.23,d*.23]){
      outerDetail('box',side*(w/2+.024),1.93,zz,.095,1.44,1.36,0xe5d6b8,'timber');
      outerDetail('box',side*(w/2+.082),1.93,zz,.032,1.18,1.10,0x789da8,'glass');
      outerDetail('box',side*(w/2+.11),1.93,zz,.045,.05,1.14,0xbeb39d);
      outerDetail('box',side*(w/2+.11),1.93,zz,.045,1.19,.052,0xbeb39d);
      outerDetail('box',side*(w/2+.12),1.19,zz,.24,.10,1.52,0xb8ad95);
      outerDetail('box',side*(w/2+.12),2.70,zz,.21,.12,1.53,0xe9d7b5);
    }
    roofPart('box',side*(w/2+.30),h-.13,0,.18,.15,d+.60,fascia);
   }
   // Layered eaves and downpipes give the corners a grounded shadow line.
   for(const f of [-1,1]){
    roofPart('box',0,h-.13,f*(d/2+.29),w+.68,.14,.12,fascia);
    roofPart('box',0,h-.24,f*(d/2+.35),w+.62,.08,.08,shadow);
    for(const dx of [-1,1])outerDetail('cyl',dx*(w/2+.09),1.52,f*(d/2-.17),.075,2.92,.075,shadow);
   }

   for(const f of [-1,1]){
    // Inset shutter panels and layered window casing. Side hinges only decorate.
    if(!barn)for(const sh of [-1,1])front('round',f*w*.27+sh*.78,1.93,zFront,.23,1.39,.11,style===1?0x68756f:0x8b9b80,'timber');
    front('box',f*(w/2-.07),h/2,zFront,.14,h,.10,barn?0xe3dac3:0xf3e3cc);
    front('box',f*1.32,.49,zFront,.16,.67,.13,0xa79c87);
   }
   front('box',0,h-.22,zFront,w-.25,.14,.15,fascia);
   for(const f of [-1,1]){
    front('box',f*w*.27,1.17,zFront+.035,1.54,.095,.20,0xe8d8b5);
    front('box',f*w*.27,2.73,zFront+.025,1.55,.08,.17,0xe9dcbd);
    if(!barn){for(const k of [-1,1])for(let j=0;j<5;j++)front('box',f*w*.27+k*.78,1.46+j*.205,zFront+.075,.19,.038,.035,0xc4c9ad);}
   }
   // An unfolded real door leaf alongside the existing open passage; no new obstruction.
   front('box',1.20,doorH*.48,zFront+.47,.10,doorH*.94,.86,style===1?0x716348:0x8b785d,'timber');
   front('round',1.12,1.05,zFront+.77,.08,.10,.10,0xc5ab6d);
   if(barn){
    for(const f of [-1,1]){
     front('box',f*2.53,2.65,zFront,.12,2.88,.13,0xddceb5);
     front('box',f*2.53,2.65,zFront,1.35,.12,.13,0xddceb5);
    }
    roofPart('box',0,h+.47,d/2+.40,1.38,.86,.12,0xf0e5cc);
    roofPart('box',0,h+.47,d/2+.48,1.12,.63,.08,0x597b87,'glass');
    roofPart('box',0,h+.47,d/2+.54,.075,.68,.05,0xe1d5bb);
   }else if(style===0){
    roofPart('box',0,h+.53,d/2+.40,1.35,.78,.19,wall,'siding');
    roofPart('roof',0,h+1.11,d/2+.43,1.62,.51,.71,roof,'roof');
    roofPart('box',0,h+.51,d/2+.54,.88,.55,.07,0x6d949c,'glass');
    roofPart('box',0,h+.51,d/2+.59,.054,.56,.06,fascia);
   }else if(style===1){
    front('box',0,h-.09,zFront,w+.17,.23,.27,0xcdc5b1);
    roofPart('box',0,h+.52,d/2-.43,1.64,.60,.15,0x9e9b88,'brick');
   }else{
    front('box',0,h-.34,zFront,w*.82,.16,.19,0x8d735b,'timber');
    roofPart('box',0,h+.68,d/2-.16,1.12,.65,.16,0xd7c9af,'plaster');
   }
   for(const f of [-1,1]){
    add('cone',px+f*2.54,.99,pz+zFront+.75,.23,.27,.23,0x7c694d);objects.at(-1).frontHome=homeId;
   }
   // Four coordinated period floorplans, with all large furniture outside the main walking lane.
   const interior=(X,Y,Z,W,H,D,color)=>{b(px+X,Y,pz+Z,W,H,D,color);objects.at(-1).insideHome=homeId;};
   const fixture=(X,Z,W,H,D,color)=>{interior(X,H/2,Z,W,H,D,color);solids.push({x:px+X,z:pz+Z,w:W,d:D,h:H,fixed:true,countyScenery:true,damage:0});};
   interior(0,.08,0,w-.45,.07,d-.45,[0xbb926a,0xa58a79,0xd1bc99,0x8c755b][style]);finish('floor');
   for(let j=-2;j<=2;j++)interior(j*(w-.65)/5,.12,0,.023,.014,d-.55,0x9b785b);
   interior(0,.128,.4,1.8,.025,2.25,[0x815b53,0x547a73,0x927e9d,0x9e8459][style]);finish('rug');
   for(const k of [-1,1])interior(k*.85,.147,.4,.035,.014,2.25,0xebce9a);
   if(barn){
    for(let j=0;j<3;j++){const zz=-2.5+j*1.65;fixture(-3.5,zz,1.2,1.1,1.2,0x8c6b47);finish('timber');interior(-3.5,1.13,zz,1.25,.055,1.25,0xc4a678);for(const f of [-1,1])interior(-3.5+f*.42,.55,zz+.61,.13,1.02,.07,0xb89b73);interior(-3.5,.18,zz+.62,1.19,.12,.08,0xa58a62);interior(-3.5,.91,zz+.62,1.19,.12,.08,0xa58a62);}
    fixture(3.4,-2.3,1.3,.82,2.5,0x846649);finish('timber');interior(3.4,.855,-2.3,1.38,.07,2.58,0xbda67c);
    const shelf=(X,Y,Z,W,H,D,color)=>{add('round',px+X,Y,pz+Z,W,H,D,color);objects.at(-1).insideHome=homeId;};
    shelf(3.25,1.12,-3.0,.45,.46,.46,0xad8e64);shelf(3.25,1.03,-1.89,.61,.27,.70,0x9eab8e);shelf(3.25,1.20,-1.89,.51,.055,.61,0xc6c1a1);
    for(let k=0;k<3;k++)shelf(3.31,1.12,-2.59+k*.23,.34,.34,.18,[0xa58a61,0xc09a63,0xb7996d][k]);
   }else{
    const left=-w/2+.85,right=w/2-.83,back=-d/2+.73;
    // Original period picture rail and lower wall paneling. Near-room only.
    for(const f of [-1,1]){
      interior(f*(w/2-.145),.34,0,.06,.48,d-.32,[0xa89170,0xae9e91,0x9ca78b][style]);finish('timber');
      interior(f*(w/2-.10),.60,0,.09,.05,d-.32,0xd6bc93);
      interior(f*(w/2-.10),2.68,0,.09,.07,d-.32,0xe4d5ba);
    }
    interior(0,.34,-d/2+.135,w-.28,.48,.065,[0xa89170,0xae9e91,0x9ca78b][style]);finish('timber');
    interior(0,.60,-d/2+.17,w-.30,.05,.09,0xd6bc93);

    fixture(left,.25,1.04,.56,1.8,[0x657f85,0x9b695f,0x7b825b][style]);objects.at(-1).type='round';
    interior(left-.42,.94,.25,.23,.76,1.8,[0x657f85,0x9b695f,0x7b825b][style]);objects.at(-1).type='round';
    for(const f of [-1,1]){interior(left,.66,.25+f*.48,.86,.15,.8,0xcdb99a);objects.at(-1).type='round';interior(left,.82,.25+f*.78,1.04,.45,.25,0x857762);objects.at(-1).type='round';}
    fixture(right,back+.85,1.0,.40,1.74,0x896a48);interior(right,.53,back+.85,.95,.26,1.65,0xe5dfcd);objects.at(-1).type='round';interior(right,.71,back+.95,.95,.12,1.2,[0x668b89,0xa87862,0x92916c][style]);objects.at(-1).type='round';interior(right,.86,back+.22,.91,.15,.35,0xf2e2c9);objects.at(-1).type='round';
    fixture(left,back,.86,.90,1.0,0x8f755b);interior(left,.95,back,.93,.13,1.05,0xded1b9);
    for(let j=0;j<3;j++){interior(left+.24,.23+j*.24,back+.516,.3,.045,.05,0xe2c090);}
    fixture(right,.75,.84,.85,1.0,0x8e7860);interior(right,.9,.75,.91,.12,1.1,0xcab593);
    interior(right,1.16,.75,.50,.40,.32,0x515961);objects.at(-1).type='round';interior(right,1.16,1.0,.42,.31,.055,0x708d8c);objects.at(-1).type='round';
    for(const f of [-1,1]){interior(f*(w/2-.16),2.0,-.9,.13,.74,.24,0xa57b55);interior(f*(w/2-.12),2.13,-.9,.16,.15,.34,0xe5d2ae);}
    interior(-.85,2.15,-d/2+.16,.83,.56,.09,0x765542);interior(-.85,2.15,-d/2+.24,.68,.42,.05,0x94ada2);
    // Cabinet hardware, period radio/TV vents, books, ceramics and a soft lampshade.
    const small=(type,X,Y,Z,W,H,D,color,tex)=>{add(type,px+X,Y,pz+Z,W,H,D,color);objects.at(-1).insideHome=homeId;if(tex)finish(tex);};
    small('cyl',left-.20,1.01,back,.27,.09,.27,0xb69a70);
    small('cyl',left-.20,1.15,back,.048,.25,.048,0x7f735b);
    small('shade',left-.20,1.39,back,.39,.25,.39,0xe6cfa1);
    for(let i=0;i<4;i++)small('round',left+.17,1.00+i*.065,back+.12,.24,.055,.36,[0x805b58,0xb99a69,0x758e79,0x7a7c9a][i]);
    small('round',right-.10,.99,.31,.23,.06,.37,0xcaba90,'timber');
    small('cyl',right-.17,1.06,.31,.096,.11,.096,0xdac9ae);
    for(let i=0;i<3;i++)small('box',right+.16,1.08+i*.075,1.04,.09,.026,.025,0x9eb4a7);
    if(style===0){for(let k=0;k<5;k++)small('round',left+.18,1.25,back+.17-k*.063,.17,.21+(k%3)*.04,.051,[0x8d675e,0x94865a,0x637d72][k%3]);}
    if(style===1){for(let k=0;k<3;k++)small('cyl',right+.12,.99+k*.028,.27,.33,.024,.33,0xddd4bd);small('round',right-.10,1.09,.19,.18,.18,.18,0x8ca5a0);}
    if(style===2){small('round',right+.06,.97,.47,.34,.05,.26,0xd1c7ac);small('round',right+.04,1.005,.47,.22,.035,.14,0xede0c0);small('cyl',right+.14,1.08,.26,.08,.15,.08,0x687e8e);}
    small('round',-w/2+.17,1.83,-.95,.16,.75,.46,0xedddba);
    for(const f of [-1,1])for(const zz of [-d*.23,d*.23]){
      small('box',f*(w/2-.14),1.93,zz,.065,1.38,1.30,0xe0d3b5);
      small('box',f*(w/2-.18),1.93,zz,.025,1.15,1.06,0x83a1a9,'glass');
      small('box',f*(w/2-.20),1.93,zz,.04,.045,1.10,0xd2cab5);
      small('box',f*(w/2-.20),1.93,zz,.04,1.16,.048,0xd2cab5);
      for(let k=0;k<3;k++)small('cyl',f*(w/2-.23),1.83,zz+f*(.43+k*.065),.071,1.40,.085,[0xcab596,0xbb9483,0xa7b8ab][style],'fabric');
    }
    for(const f of [-1,1]){
     small('box',f*w*.27,1.92,-d/2+.25,1.29,1.34,.07,0xe1d6b8);
     small('box',f*w*.27,1.92,-d/2+.31,1.10,1.16,.04,0x91aeb3,'glass');
     small('box',f*w*.27,1.92,-d/2+.34,.055,1.15,.04,0xe2d5b8);
     small('box',f*w*.27,1.92,-d/2+.34,1.10,.055,.04,0xe2d5b8);
     small('round',f*w*.27+f*.52,1.92,-d/2+.39,.25,1.28,.15,[0xc9bd9e,0xcebaa0,0xd1c1ad][style]);
    }
    // Ceiling fixture belongs to the roof so no free-floating lamp remains in cutaway.
    roofPart('shade',0,h-.18,0,.39,.21,.39,0xe7cda2);
    roofPart('cyl',0,h-.015,0,.065,.15,.065,0xc4b5a2);
   }
  };
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const px=x+sx*12,pz=z+sz*12;
   if(!plotOpen(px,pz)||ix===0&&iz===-3&&sx===-1&&sz===1||ix===-3&&iz===0&&sx===-1&&sz===-1||ix===3&&iz===0&&sx===1&&sz===-1)continue;
   if(kind==='village'||kind==='farmland'&&rand()>.55){cottage(px,pz,kind==='farmland'?3:Math.floor(rand()*3));for(let j=0;j<2;j++){const tx=px+sx*(5+j*2),tz=pz+sz*4;if(plotOpen(tx,tz))tree(tx,tz,3.1+rand()*2,0);}}
   else if(kind==='orchard'||kind==='farmland'){
    b(px,.014,pz,15,.015,15,kind==='orchard'?0x7c7750:0x92764f);
    for(let a=-5;a<=5;a+=3.4)for(let c=-5;c<=5;c+=3.4){if(plotOpen(px+a,pz+c))tree(px+a,pz+c,kind==='orchard'?2.6+rand()*.6:1.35+rand()*.5,1);}
   }else for(let j=0;j<12;j++){const tx=px+(rand()-.5)*14,tz=pz+(rand()-.5)*14;if(plotOpen(tx,tz))tree(tx,tz,3+rand()*4,j%3);}
  }
  // Distinct landmarks for the outer districts.
  if(ix===0&&iz===-3)cottage(-12,z+12,3);
  if(ix===-3&&iz===0){
   const px=x-12,pz=-10;
   add('leaf',px,.07,pz,13,.045,15,0x517e8d);add('leaf',px,.019,pz,15,.055,17,0x9a9f7c);
   for(const dx of [-6,6]){b(px+dx,.47,pz+5,1.75,.18,.55,0x9f7853);b(px+dx,.24,pz+5,.12,.47,.55,0x5a5750);}
  }
  if(ix===3&&iz===0){
   const px=x+12,pz=-12; b(px,.08,pz,11,.12,11,0xbaba9e);
   for(const dx of [-3.5,3.5])for(const dz of [-3.5,3.5])b(px+dx,1.65,pz+dz,.24,3.3,.24,0xe4dfc8);
   add('roof',px,4,pz,8.1,1.6,8.1,0x697e79);
   for(const dx of [-3,3])b(px+dx,.55,pz,.55,.18,3.1,0x987756);
  }
  // Roadside markers and warm lanterns. Pure scenery; no scripted movement.
  for(const side of [-1,1]){const px=x+side*5.25,pz=z-17;if(Math.max(Math.abs(px),Math.abs(pz))>77){b(px,1.42,pz,.12,2.84,.12,0x555c55);b(px,2.83,pz,.42,.24,.42,0xf2c77d);b(px,3.02,pz,.54,.13,.54,0x494d49);}}
  if(Math.abs(ix)===3||Math.abs(iz)===3){
   const hx=x+(Math.abs(ix)===3?Math.sign(ix)*33:0),hz=z+(Math.abs(iz)===3?Math.sign(iz)*34:0);
   add('leaf',hx,-3.8,hz,42,14,38,0x6b855c,rand()*Math.PI);
  }
  if(kind==='woodland')for(let j=0;j<8;j++){const a=x+(rand()-.5)*39,c=z+(rand()-.5)*39;if(plotOpen(a,c))add('leaf',a,.22,c,.65+rand()*.5,.45,.6,0x82965a);}
  chunks.push({id:ix+':'+iz,ix,iz,x,z,kind,objects,solids,homes});
 }
 return chunks;
}
export function visibleCountyChunks(chunks,p,{mobile=false}={}){
 const reach=mobile?43:64;
 return chunks.filter(c=>Math.hypot(Math.max(0,Math.abs(c.x-p.x)-22),Math.max(0,Math.abs(c.z-p.z)-22))<reach+(p.y>13?Math.min(20,p.y*.55):0));
}
export function createCountyStream(T,scene,{mobile=false}={}){
 const plan=countyChunkPlan(), root=new T.Group();root.name='Outer King County · streamed districts';scene.add(root);
 const mats=new Map(),geos={box:new T.BoxGeometry(1,1,1),round:buildRoundCountyBox(T),leaf:new T.IcosahedronGeometry(.5,1),cone:new T.ConeGeometry(.5,1,7),cyl:new T.CylinderGeometry(.5,.5,1,12),shade:new T.CylinderGeometry(.35,.5,1,14),roof:buildCountyRoof(T,'gable'),barnroof:buildCountyRoof(T,'barn'),hiproof:buildCountyRoof(T,'hip')};
 const wind=makeCountyWind(),windUniforms={time:{value:0},value:{value:wind.value}},treeMaterial=makeCountyTreeMaterial(T,windUniforms);
 for(let style=0;style<3;style++)for(let variant=0;variant<2;variant++)geos['tree'+style+'_'+variant]=buildCountyTree(T,style,variant,mobile);
 const textures=makeCountyTextures(T);
 const inferredSurface=o=>o.surface||([0x555c5b,0xa7a391,0x92764f,0x7c7750].includes(o.color)?'asphalt':'solid');
 const material=key=>{
  if(mats.has(key))return mats.get(key);
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:key==='glass'?.35:.89,metalness:key==='glass'?.10:0,map:textures[key]||null});
  if(textures[key])applyCountyTextureScale(m,key);mats.set(key,m);return m;
 };
 const links=new T.Group();links.name='County cross-street connectors';root.add(links);
 for(const side of [-1,1]){const m=new T.Mesh(new T.BoxGeometry(29,.055,7.4),new T.MeshStandardMaterial({color:0x555c5b,roughness:.9,map:textures.asphalt||null}));m.position.set(side*52.5,.033,15);m.receiveShadow=true;links.add(m);}
 const skyline=buildCountySkyline(T);root.add(skyline);
 const cache=new Map(),dummy=new T.Object3D();let signature='', loaded=0,unloaded=0;
 const discoveries=new Set();
 const descriptions={orchards:'Rows of old fruit trees lead to a red packing barn. A quiet detour north of town.',"east village":'A residential extension with a covered meeting pavilion.',woodlands:'A winding tree line and a small picnic pond.',farmlands:'Open fields and long farm roads beyond the original town.',lookout:'The east village pavilion offers an open view of the county.',pond:'A secluded pond beside a pair of weathered picnic benches.',"north barn":'An old storage barn at the edge of the northern orchards.',"south crossroads":'The long south road connects to the farmland grid.'};
 const roomNotes=['A well-used radio and books suggest someone was here recently.','Kitchen tins, small dishes and a neatly kept work surface.','Notebooks and a picture turn this cottage into a quiet study.','Folded linens and a bedside lamp give this room a lived-in feeling.'];
 let latest=null;try{for(const q of JSON.parse(globalThis.localStorage?.getItem('ff.county.exploration213')||'[]'))discoveries.add(q)}catch{}
 const allHomes=plan.flatMap(c=>c.homes);let currentHome=null;let region='';
 function discover(id){if(discoveries.has(id))return;discoveries.add(id);latest=id;try{globalThis.localStorage?.setItem('ff.county.exploration213',JSON.stringify([...discoveries]));}catch{}}

 const color=new T.Color();let lastWindTime=globalThis.performance?.now?.()||0;
 const allScenery=plan.reduce((n,c)=>n+c.objects.length,0),plannedTreeCount=plan.reduce((n,c)=>n+c.objects.filter(o=>o.type.startsWith('tree')).length,0);
 // Every visibility class is batched by geometry + material, with per-instance
 // colour. Do not split a road, roof, window or furniture bin by individual colour.
 function describeBins(objects){
  const bins=new Map();
  for(const o of objects){
   const tree=o.type.startsWith('tree'),surface=tree?'tree':inferredSurface(o),key=o.type+':'+surface+':'+(o.roofHome?'roof:'+o.roofHome:o.insideHome?'inside:'+o.insideHome:o.frontHome?'front:'+o.frontHome:'outside');
   if(!bins.has(key))bins.set(key,[]);bins.get(key).push(o);
  }return [...bins.values()];
 }
 const plannedBins=new Map(plan.map(c=>[c.id,describeBins(c.objects)]));
 function createBatch(list,group){
  const a=list[0],tree=a.type.startsWith('tree'),mesh=new T.InstancedMesh(geos[a.type],tree?treeMaterial:material(inferredSurface(a)),list.length);
  for(let i=0;i<list.length;i++){
   const o=list[i];dummy.position.set(o.x,o.y,o.z);dummy.scale.set(o.w,o.h,o.d);dummy.rotation.set(0,o.rotation,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
   if(!tree)mesh.setColorAt(i,color.setHex(o.color));
  }
  mesh.computeBoundingSphere();if(tree&&mesh.boundingSphere)mesh.boundingSphere.radius+=.45;
  mesh.receiveShadow=true;mesh.castShadow=!mobile&&!tree&&list.some(o=>o.h>1.2);mesh.userData.roofHome=a.roofHome;mesh.userData.insideHome=a.insideHome;mesh.userData.frontHome=a.frontHome;group.add(mesh);return mesh;
 }
 function make(c){
  const group=new T.Group();group.name='County '+c.kind+' '+c.id;
  const records=new Map(c.homes.map(h=>[h.id,{home:h,cutaway:[],insideBins:[],interiors:null}]));
  for(const list of plannedBins.get(c.id)){
   const a=list[0];
   if(a.insideHome){records.get(a.insideHome).insideBins.push(list);continue;}
   const mesh=createBatch(list,group),id=a.roofHome||a.frontHome;if(id)records.get(id)?.cutaway.push(mesh);
  }
  group.userData.homes=c.homes;group.userData.records=records;root.add(group);cache.set(c.id,group);loaded++;
 }
 function removeChunk(g){g.removeFromParent();for(const m of g.children)m.dispose();}
 function update(p,dt){
  if(!root.parent)return;
  const now=globalThis.performance?.now?.()||lastWindTime;
  advanceCountyWind(wind,Number.isFinite(dt)?dt:(now-lastWindTime)/1000);lastWindTime=now;
  windUniforms.time.value=wind.time;windUniforms.value.value=wind.value;
  const near=visibleCountyChunks(plan,p,{mobile}),next=near.map(c=>c.id).join('|');
  if(signature!==next){
   signature=next;const wanted=new Set(near.map(c=>c.id));
   for(const [id,g] of cache)if(!wanted.has(id)){removeChunk(g);cache.delete(id);unloaded++;}
   for(const c of near)if(!cache.has(c.id))make(c);
  }
  currentHome=null;
  for(const g of cache.values())for(const r of g.userData.records.values()){
   const h=r.home,inside=Math.abs(p.x-h.x)<h.w/2-.12&&Math.abs(p.z-h.z)<h.d/2-.12&&p.y<3.2;
   const nearby=Math.hypot(p.x-h.x,p.z-h.z)<17&&p.y<9;
   if(inside){currentHome=h.id;discover('home:'+h.id);if(Math.hypot(p.x-(h.x+(h.style===3?3.4:-h.w/2+.85)),p.z-(h.z-h.d/2+1.15))<2.3)discover('detail:'+h.id);}
   for(const m of r.cutaway)m.visible=!inside;
   // Furnishings become real meshes on first approach; aerial travel never
   // allocates every villa's interior. Existing colliders remain continuously available.
   if(nearby&&!r.interiors)r.interiors=r.insideBins.map(list=>createBatch(list,g));
   if(r.interiors)for(const m of r.interiors)m.visible=nearby;
  }
  region=Math.max(Math.abs(p.x),Math.abs(p.z))<=72?'':p.z<-74?'orchards':p.x>74?'east village':p.x<-74?'woodlands':'farmlands';
  if(region)discover('district:'+region);
  for(const [id,x,z] of [['lookout',144,-12],['pond',-144,-10],['north barn',-12,-120],['south crossroads',0,132]])if(Math.hypot(p.x-x,p.z-z)<5&&p.y<6)discover('landmark:'+id);

 }
 function journal(){return [...discoveries].map(id=>{const type=id.split(':')[0],value=id.slice(type.length+1),h=allHomes.find(q=>q.id===value);return {id,type,title:type==='home'?'House '+(allHomes.indexOf(h)+1):type==='detail'?'House '+(allHomes.indexOf(h)+1)+' · detail':value,description:type==='detail'&&h?roomNotes[h.style]:type==='home'?'An explored county residence.':descriptions[value]||''};});}
 function metrics(){return {total:plan.length,loaded:cache.size,loadedIds:[...cache.keys()],created:loaded,unloaded,areaRatio:COUNTY_AREA_RATIO,bounds:COUNTY_LIMIT,scenery:allScenery,treeModels:plannedTreeCount,skylineMeshes:skyline.children.length,streamMeshes:[...cache.values()].reduce((sum,g)=>sum+g.children.length,0),streamInstances:[...cache.values()].reduce((sum,g)=>sum+g.children.reduce((n,m)=>n+m.count,0),0),wind:wind.value,buildings:allHomes.length,currentHome,region,homesVisited:[...discoveries].filter(x=>x.startsWith("home:")).length,districtsVisited:[...discoveries].filter(x=>x.startsWith("district:")).length,landmarksVisited:[...discoveries].filter(x=>x.startsWith("landmark:")).length,detailsVisited:[...discoveries].filter(x=>x.startsWith("detail:")).length,latest}}
 function solidsNear(x,z,r=1){const result=[];for(const c of plan)if(Math.abs(c.x-x)<22+r+5&&Math.abs(c.z-z)<22+r+5)result.push(...c.solids);return result;}
 return {root,update,metrics,journal,solids:plan.flatMap(c=>c.solids),solidsNear,homes:allHomes};
}
