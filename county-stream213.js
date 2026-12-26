import {outerHouseScale265,scaleRoof265,relocateCountyTrees265} from './residence-scale265.js?v=265';
import {sweptVirtualContact} from './residence-breakaway.js?v=179';
import {streetMaterial223,countyStreetRects223,planStreetDetails223,CORE_ROADS223,OUTER_ROADS223} from './street-surface223.js?v=264';
import {appendOuterResidence237} from './residence-art237.js?v=265';
import {OUTER_MASSES240,roofSpec240,normalizedOuterRoof240,normalizedOuterWall240} from './residence-shape240.js?v=265';
import {appendOuterMass240} from './residence-model240.js?v=265';
import {makeCountyWind,advanceCountyWind,buildCountyTree,makeCountyTreeMaterial,buildRoundCountyBox,buildCountyRoof,makeCountyTextures,applyCountyTextureScale,buildCountySkyline} from './county-art214.js?v=237';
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
  const roadRects=countyStreetRects223(ix,iz);
  for(const q of roadRects)objects.push({...q,type:'box',y:.035,h:.06,color:0xffffff,surface:'street-road',rotation:0});
  const tree=(px,pz,h,style)=>{
   const trunk=Math.max(.16,h*.075);
   const treeKey265=ix+':'+iz+':'+objects.length;
   if(h>2.5)solids.push({x:px,z:pz,w:trunk,d:trunk,h:h*.60,fixed:true,countyScenery:true,damage:0,treeKey265});
   // Retain previous layout's random stream exactly: foliage was 3 random calls for
   // a conifer, 7 for a deciduous tree. Its rendered branch model is deterministic.
   const angle=rand()*Math.PI*2;for(let j=1;j<(style===2?3:7);j++)rand();
   const variant=Math.abs(Math.round(px*17+pz*29))%2;
   add('tree'+style+'_'+variant,px,0,pz,h,h,h,0xffffff,angle);objects.at(-1).treeKey265=treeKey265;
  };
  const cottage=(px,pz,style)=>{
   const objectStart=objects.length,solidStart=solids.length;let panelIndex=0;
   const barn=style===3,preset=OUTER_MASSES240[style],w=preset.w,d=preset.d,h=preset.h;
   const wall=[0xc8c2ac,0xa16e5b,0xd8cfba,0xb45b49][style],roof=[0x5a5352,0x545c65,0x666f6f,0x665855][style];
   const homeId=ix+':'+iz+':'+homes.length,home={id:homeId,x:px,z:pz,w,d,h,style,wallColor:wall,roofColor:roof,roof:[],interior:[],mass240:preset.name,roofSpec240:roofSpec240({x:px,z:pz,w:w+.70,d:d+.70,base:h,rise:preset.rise,mode:preset.mode,filled:true})};homes.push(home);
   // Open doorway, separately modeled walls and cutaway roof. No solid box across the entrance.
   const t=.22,doorW=2.05,doorH=barn?3.15:2.35,siding=['siding','brick','plaster','timber'][style];
   const finish=(type)=>{objects.at(-1).surface=type;};
   const wallPiece=(X,Z,W,D,H=h)=>{b(X,H/2,Z,W,H,D,wall);finish(siding);const virtualSection='panel-'+panelIndex++;objects.at(-1).virtualSection=virtualSection;solids.push({x:X,z:Z,w:W,d:D,h:H,fixed:true,countyScenery:true,damage:0,virtualSection});};
   wallPiece(px-w/2+t/2,pz,t,d);objects.at(-1).type='masswall240_'+style+'_side';
   wallPiece(px+w/2-t/2,pz,t,d);objects.at(-1).type='masswall240_'+style+'_side';
   wallPiece(px,pz-d/2+t/2,w,t);objects.at(-1).type='masswall240_'+style+'_back';
   const section=(w-doorW)/2;for(const f of [-1,1]){wallPiece(px+f*(doorW/2+section/2),pz+d/2-t/2,section,t);objects.at(-1).type='masswall240_'+style+'_'+(f<0?'left':'right');objects.at(-1).frontHome=homeId;}
   const lintel=h-doorH;b(px,doorH+lintel/2,pz+d/2-t/2,doorW,lintel,t,wall);finish(siding);objects.at(-1).frontHome=homeId;
   b(px,.025,pz,w+.48,.05,d+.48,0x99968b);
   const artStart=objects.length;appendOuterResidence237(objects,home);
   for(let k=objects.length-1;k>=artStart;k--)if(objects[k].roofHome===homeId)objects.splice(k,1);
   appendOuterMass240(objects,home,wall,roof);
   const roofPart=(type,X,Y,Z,W,H,D,color,texture)=>{add(type,px+X,Y,pz+Z,W,H,D,color);if(texture)finish(texture);objects.at(-1).roofHome=homeId;};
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
    fixture(right,back+.85,1.0,.40,1.74,0x896a48);interior(right,.53,back+.85,.95,.26,1.65,0xe5dfcd);objects.at(-1).type='round';interior(right,.71,back+.95,.95,.12,1.2,[0x668b89,0xa87862,0x92916c][style]);objects.at(-1).type='round';interior(right,.735,back+.37,.91,.15,.35,0xf2e2c9);objects.at(-1).type='round';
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
   const ownedSolids=solids.slice(solidStart),ownedPanels=ownedSolids.filter(q=>q.virtualSection);
   for(const q of objects.slice(objectStart)){q.virtualHomeId=homeId;if(!q.virtualSection&&!q.roofHome&&!q.insideHome&&q.y+q.h*.5>.45){let match=null,best=.52;for(const r of ownedPanels){const d=Math.hypot(Math.max(0,Math.abs(q.x-r.x)-r.w/2),Math.max(0,Math.abs(q.z-r.z)-r.d/2));if(d<best){best=d;match=r;}}if(match)q.virtualSection=match.virtualSection;}}
   for(const q of ownedSolids)q.virtualHomeId=homeId;home.virtualSectionCount=panelIndex;
   const {sx,sz,sy}=outerHouseScale265(home,[...CORE_ROADS223,...OUTER_ROADS223]);
   for(const q of objects.slice(objectStart)){
    q.x=px+(q.x-px)*sx;q.z=pz+(q.z-pz)*sz;q.w*=sx;q.d*=sz;
    // Do not enlarge a human's chairs, counter height or bed thickness.
    // Only the physical building envelope and owned exterior are taller.
    if(!q.insideHome){q.y*=sy;q.h*=sy;}
   }
   for(const q of ownedSolids){q.x=px+(q.x-px)*sx;q.z=pz+(q.z-pz)*sz;q.w*=sx;q.d*=sz;if(q.virtualSection)q.h*=sy;}
   scaleRoof265(home.roofSpec240,px,pz,sx,sz,sy);
   home.w*=sx;home.d*=sz;home.h*=sy;
   home.entrance265={x:px,z:pz+home.d*.5,width:doorW*sx,height:doorH*sy};
   home.scale265={sx,sz,sy};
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
   const hx=x+(Math.abs(ix)===3?Math.sign(ix)*47:0),hz=z+(Math.abs(iz)===3?Math.sign(iz)*48:0);
   add('leaf',hx,-3.8,hz,42,14,38,0x6b855c,rand()*Math.PI);
  }
  if(kind==='woodland')for(let j=0;j<8;j++){const a=x+(rand()-.5)*39,c=z+(rand()-.5)*39;if(plotOpen(a,c))add('leaf',a,.22,c,.65+rand()*.5,.45,.6,0x82965a);}
  chunks.push({id:ix+':'+iz,ix,iz,x,z,kind,objects,solids,homes});
 }
 // Expanded houses must never engulf the old yard trees. Move the same
 // seeded vegetation and each matching trunk collider to a clear nearby
 // yard position before lane furniture/sidewalk trimming is computed.
 relocateCountyTrees265(chunks,[...CORE_ROADS223,...OUTER_ROADS223]);
 for(const c of chunks)c.objects.push(...planStreetDetails223(countyStreetRects223(c.ix,c.iz),[...CORE_ROADS223,...OUTER_ROADS223],{obstacles:c.solids}));
 return chunks;
}
export function virtualOuterVisible255(home,object){return !home||!home.collapsed&&!(object.virtualSection&&home.virtualBroken255?.has(object.virtualSection));}
export function visibleCountyChunks(chunks,p,{mobile=false}={}){
 const reach=mobile?43:64;
 return chunks.filter(c=>Math.hypot(Math.max(0,Math.abs(c.x-p.x)-22),Math.max(0,Math.abs(c.z-p.z)-22))<reach+(p.y>13?Math.min(20,p.y*.55):0));
}
export function createCountyStream(T,scene,{mobile=false,budgeted=false}={}){
 const plan=countyChunkPlan(), root=new T.Group();root.name='Outer King County · streamed districts';scene.add(root);
 const mats=new Map(),geos={box:new T.BoxGeometry(1,1,1),round:buildRoundCountyBox(T),leaf:new T.IcosahedronGeometry(.5,1),cone:new T.ConeGeometry(.5,1,7),cyl:new T.CylinderGeometry(.5,.5,1,12),shade:new T.CylinderGeometry(.35,.5,1,14),roof:buildCountyRoof(T,'gable'),barnroof:buildCountyRoof(T,'barn'),hiproof:buildCountyRoof(T,'hip')};
 for(let i=0;i<4;i++){geos['massroof240_'+i]=normalizedOuterRoof240(T,i,'roof');geos['massgable240_'+i]=normalizedOuterRoof240(T,i,'gable');for(const f of ['side','back','left','right'])geos['masswall240_'+i+'_'+f]=normalizedOuterWall240(T,i,f);}
 const wind=makeCountyWind(),windUniforms={time:{value:0},value:{value:wind.value}},treeMaterial=makeCountyTreeMaterial(T,windUniforms);
 for(let style=0;style<3;style++)for(let variant=0;variant<2;variant++)geos['tree'+style+'_'+variant]=buildCountyTree(T,style,variant,mobile);
 const textures=makeCountyTextures(T);
 const inferredSurface=o=>o.surface||([0x555c5b,0xa7a391,0x92764f,0x7c7750].includes(o.color)?'asphalt':'solid');
 const material=key=>{
  if(key.startsWith('street-'))return streetMaterial223(T,key.slice(7));
  if(mats.has(key))return mats.get(key);
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:key==='glass'?.35:.89,metalness:key==='glass'?.10:0,map:textures[key]||null,transparent:key==='glass',opacity:key==='glass'?.62:1,depthWrite:key!=='glass',side:key==='glass'?T.DoubleSide:T.FrontSide});
  if(textures[key])applyCountyTextureScale(m,key);mats.set(key,m);return m;
 };
 const skyline=buildCountySkyline(T);root.add(skyline);
 const cache=new Map(),dummy=new T.Object3D();let signature='', loaded=0,unloaded=0;
 const discoveries=new Set();
 const descriptions={orchards:'Rows of old fruit trees lead to a red packing barn. A quiet detour north of town.',"east village":'A residential extension with a covered meeting pavilion.',woodlands:'A winding tree line and a small picnic pond.',farmlands:'Open fields and long farm roads beyond the original town.',lookout:'The east village pavilion offers an open view of the county.',pond:'A secluded pond beside a pair of weathered picnic benches.',"north barn":'An old storage barn at the edge of the northern orchards.',"south crossroads":'The long south road connects to the farmland grid.'};
 const roomNotes=['A well-used radio and books suggest someone was here recently.','Kitchen tins, small dishes and a neatly kept work surface.','Notebooks and a picture turn this cottage into a quiet study.','Folded linens and a bedside lamp give this room a lived-in feeling.'];
 let latest=null;try{for(const q of JSON.parse(globalThis.localStorage?.getItem('ff.county.exploration213')||'[]'))discoveries.add(q)}catch{}
 const allHomes=plan.flatMap(c=>c.homes),homeById=new Map(allHomes.map(h=>[h.id,h]));let currentHome=null;let region='';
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
 // Keep broad paving visible from the air even before neighbouring scenery
 // chunks load. A single instance bin per material is cheaper than rebuilding
 // those same road meshes for each chunk. Small joints and drains remain local.
 const continuousRoad264=o=>['street-road','street-curb','street-concrete','street-edge','street-paint'].includes(o.surface);
 const roadPlan264=plan.flatMap(c=>c.objects.filter(continuousRoad264));
 const plannedBins=new Map(plan.map(c=>[c.id,describeBins(c.objects.filter(o=>!continuousRoad264(o)))]));
 const active=o=>virtualOuterVisible255(homeById.get(o.virtualHomeId),o);
 // No physical fracture or load model: instance visibility follows an
 // authored virtual prop state. It survives stream unload/reload.
 function hideOwned(home,section=null){for(const g of cache.values())for(const m of g.children){const list=m.userData?.virtualObjects255;if(!list)continue;let changed=false;for(let i=0;i<list.length;i++){const o=list[i];if(o.virtualHomeId!==home.id||section!==null&&o.virtualSection!==section)continue;dummy.position.set(o.x,-1000,o.z);dummy.scale.set(.001,.001,.001);dummy.rotation.set(0,0,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);changed=true;}if(changed)m.instanceMatrix.needsUpdate=true;}}
 function collapseVirtualHome255(id){const h=homeById.get(id);if(!h||h.collapsed)return null;h.collapsed=true;hideOwned(h);for(const f of h.virtualFragments255||[])f.removeFromParent?.();return h;}
 function breakVirtualOuterSection255(step){let best=null;for(const r of solidsNear(step.x,step.z,2)){if(!r.virtualSection||!sweptVirtualContact(r,step))continue;const h=homeById.get(r.virtualHomeId);if(!h||h.collapsed)continue;const d=Math.hypot(r.x-step.x,r.z-step.z);if(!best||d<best.d)best={h,r,d};}if(!best)return null;const {h,r}=best;(h.virtualBroken255??=new Set()).add(r.virtualSection);hideOwned(h,r.virtualSection);return {home:h,record:r,section:{id:r.virtualSection},ready:h.virtualBroken255.size>=h.virtualSectionCount};}

 function createBatch(list,group){
  list=list.filter(active);if(!list.length)return null;const a=list[0],tree=a.type.startsWith('tree'),mesh=new T.InstancedMesh(geos[a.type],tree?treeMaterial:material(inferredSurface(a)),list.length);
  for(let i=0;i<list.length;i++){
   const o=list[i];dummy.position.set(o.x,o.y,o.z);dummy.scale.set(o.w,o.h,o.d);dummy.rotation.set(0,o.rotation,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
   if(!tree)mesh.setColorAt(i,color.setHex(inferredSurface(o).startsWith('street-')?0xffffff:o.color));
  }
  mesh.computeBoundingSphere();if(tree&&mesh.boundingSphere)mesh.boundingSphere.radius+=.45;
  mesh.receiveShadow=true;mesh.castShadow=!mobile&&!tree&&list.some(o=>o.h>1.2);mesh.userData.roofHome=a.roofHome;mesh.userData.insideHome=a.insideHome;mesh.userData.frontHome=a.frontHome;mesh.userData.virtualObjects255=list;group.add(mesh);return mesh;
 }
 const roadAtlas264=new T.Group();roadAtlas264.name='Connected county asphalt & markings · persistent deck';root.add(roadAtlas264);
 for(const list of describeBins(roadPlan264)){const m=createBatch(list,roadAtlas264);if(m)m.userData.publicInfrastructure=true;}
 function make(c){
  const group=new T.Group();group.name='County '+c.kind+' '+c.id;
  const records=new Map(c.homes.map(h=>[h.id,{home:h,cutaway:[],insideBins:[],interiors:null}]));
  for(const list of plannedBins.get(c.id)){
   const a=list[0];
   if(a.insideHome){records.get(a.insideHome).insideBins.push(list);continue;}
   const mesh=createBatch(list,group),id=a.roofHome||a.frontHome;if(id&&mesh)records.get(id)?.cutaway.push(mesh);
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
  const wanted=new Set(near.map(c=>c.id));
  if(signature!==next||budgeted){
   signature=next;
   // A short outer hysteresis avoids recycling whole batches when crossing the
   // same boundary. Gameplay collision records are never streamed.
   for(const [id,g] of cache)if(!wanted.has(id)){
    const c=plan.find(c=>c.id===id),distance=c?Math.hypot(Math.max(0,Math.abs(c.x-p.x)-22),Math.max(0,Math.abs(c.z-p.z)-22)):Infinity;
    if(!budgeted||distance>(mobile?43:64)+(p.y>13?Math.min(20,p.y*.55):0)+9){removeChunk(g);cache.delete(id);unloaded++;}
   }
  }
  const pending=near.filter(c=>!cache.has(c.id));
  if(budgeted){
   const distance=c=>Math.hypot(Math.max(0,Math.abs(c.x-p.x)-22),Math.max(0,Math.abs(c.z-p.z)-22));
   pending.sort((a,b)=>distance(a)-distance(b));
   // The immediate surroundings are synchronous so a fast moving character
   // cannot arrive at invisible architecture. Distant batches enter gradually.
   let background=0;
   for(const c of pending){if(distance(c)<=16||background<1){if(distance(c)>16)background++;make(c);}else break;}
  }else for(const c of pending)make(c);
  currentHome=null;
  for(const g of cache.values())for(const r of g.userData.records.values()){
   const h=r.home;if(h.collapsed)continue;const inside=Math.abs(p.x-h.x)<h.w/2-.12&&Math.abs(p.z-h.z)<h.d/2-.12&&p.y<h.h-.10;
   const nearby=Math.hypot(p.x-h.x,p.z-h.z)<17&&p.y<9;
   if(inside){currentHome=h.id;discover('home:'+h.id);if(Math.hypot(p.x-(h.x+(h.style===3?3.4:-h.w/2+.85)),p.z-(h.z-h.d/2+1.15))<2.3)discover('detail:'+h.id);}
   for(const m of r.cutaway)m.visible=!inside;
   // Furnishings become real meshes on first approach; aerial travel never
   // allocates every villa's interior. Existing colliders remain continuously available.
   if(nearby&&!r.interiors)r.interiors=r.insideBins.map(list=>createBatch(list,g)).filter(Boolean);
   if(r.interiors)for(const m of r.interiors)m.visible=nearby;
  }
  region=Math.max(Math.abs(p.x),Math.abs(p.z))<=72?'':p.z<-74?'orchards':p.x>74?'east village':p.x<-74?'woodlands':'farmlands';
  if(region)discover('district:'+region);
  for(const [id,x,z] of [['lookout',144,-12],['pond',-144,-10],['north barn',-12,-120],['south crossroads',0,132]])if(Math.hypot(p.x-x,p.z-z)<5&&p.y<6)discover('landmark:'+id);

 }
 function journal(){return [...discoveries].map(id=>{const type=id.split(':')[0],value=id.slice(type.length+1),h=allHomes.find(q=>q.id===value);return {id,type,title:type==='home'?'House '+(allHomes.indexOf(h)+1):type==='detail'?'House '+(allHomes.indexOf(h)+1)+' · detail':value,description:type==='detail'&&h?roomNotes[h.style]:type==='home'?'An explored county residence.':descriptions[value]||''};});}
 function metrics(){return {total:plan.length,loaded:cache.size,loadedIds:[...cache.keys()],created:loaded,unloaded,areaRatio:COUNTY_AREA_RATIO,bounds:COUNTY_LIMIT,scenery:allScenery,treeModels:plannedTreeCount,skylineMeshes:skyline.children.length,roadMeshes264:roadAtlas264.children.length,roadInstances264:roadPlan264.length,streamMeshes:[...cache.values()].reduce((sum,g)=>sum+g.children.length,0),streamInstances:[...cache.values()].reduce((sum,g)=>sum+g.children.reduce((n,m)=>n+m.count,0),0),wind:wind.value,buildings:allHomes.length,currentHome,region,homesVisited:[...discoveries].filter(x=>x.startsWith("home:")).length,districtsVisited:[...discoveries].filter(x=>x.startsWith("district:")).length,landmarksVisited:[...discoveries].filter(x=>x.startsWith("landmark:")).length,detailsVisited:[...discoveries].filter(x=>x.startsWith("detail:")).length,latest}}
 function solidsNear(x,z,r=1){const result=[];for(const c of plan)if(Math.abs(c.x-x)<22+r+5&&Math.abs(c.z-z)<22+r+5)result.push(...c.solids.filter(active));return result;}
 return {root,update,metrics,journal,solids:plan.flatMap(c=>c.solids),solidsNear,homes:allHomes,breakVirtualOuterSection255,collapseVirtualHome255};
}
