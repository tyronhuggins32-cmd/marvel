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
   const trunk=Math.max(.16,h*.075);b(px,h*.30,pz,trunk,h*.60,trunk,0x70543b);
   if(h>2.5)solids.push({x:px,z:pz,w:trunk,d:trunk,h:h*.60,fixed:true,countyScenery:true,damage:0});
   const tint=style===0?0x537243:style===1?0x72854c:0x3c664b;
   if(style===2){for(let y=0;y<3;y++)add('cone',px,h*(.52+y*.19),pz,h*(.74-y*.16),h*.60,h*(.74-y*.16),y===0?0x37573c:tint,rand()*Math.PI);}
   else{add('leaf',px,h*.78,pz,h*.73,h*.68,h*.73,tint,rand()*Math.PI);for(let n=0;n<3;n++){const a=n*2.094+rand()*.44;add('leaf',px+Math.cos(a)*h*.24,h*(.66+rand()*.14),pz+Math.sin(a)*h*.24,h*.48,h*.52,h*.48,n===1?0x77934e:tint,a);}}

  };
  const cottage=(px,pz,style)=>{
   const barn=style===3, w=barn?10:7.2,d=barn?8:6,h=barn?4.3:3.25;
   const wall=[0xd2b89c,0xa96c53,0xc0c4a4,0xa04f42][style],roof=[0x62554f,0x505d62,0x6f5548,0x4f5350][style];
   const homeId=ix+':'+iz+':'+homes.length,home={id:homeId,x:px,z:pz,w,d,h,style,roof:[],interior:[]};homes.push(home);
   // Open doorway, separately modeled walls and cutaway roof. No solid box across the entrance.
   const t=.22,doorW=2.05,doorH=barn?3.15:2.85;
   const wallPiece=(X,Z,W,D,H=h)=>{b(X,H/2,Z,W,H,D,wall);solids.push({x:X,z:Z,w:W,d:D,h:H,fixed:true,countyScenery:true,damage:0});};
   wallPiece(px-w/2+t/2,pz,t,d);wallPiece(px+w/2-t/2,pz,t,d);wallPiece(px,pz-d/2+t/2,w,t);
   const section=(w-doorW)/2;for(const f of [-1,1]){wallPiece(px+f*(doorW/2+section/2),pz+d/2-t/2,section,t);objects.at(-1).frontHome=homeId;}
   const lintel=h-doorH;b(px,doorH+lintel/2,pz+d/2-t/2,doorW,lintel,t,wall);objects.at(-1).frontHome=homeId;
   add('roof',px,h+.95,pz,w+.55,1.9,d+.55,roof);objects.at(-1).roofHome=homeId;
   b(px,.025,pz,w+.48,.05,d+.48,0x99968b);
   for(const side of [-1,1]){
    const markStart=objects.length;for(const dx of [-w*.27,w*.27]){
     b(px+dx,1.92,pz+side*(d/2+.035),1.32,1.36,.10,0xe0d8bf);
     b(px+dx,1.92,pz+side*(d/2+.102),1.09,1.12,.06,0x415d68);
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
    for(let j=0;j<6;j++)b(px+f*(w/2+.025),.59+j*.39,pz,.05,.045,d-.23,style===1?0xbc8a70:fascia);
    for(const dx of [-w*.27,w*.27]){const tx=px+dx;for(const shutter of [-1,1]){b(tx+shutter*.82,1.92,pz-d/2-.08,.24,1.41,.13,shadow);}}
   }
   b(px,.21,pz-d/2-.04,w,.32,.12,shadow);b(px,h-.09,pz-d/2-.07,w+.24,.18,.15,fascia);
   if(!barn){ // Porch roof on timber posts, front path and planter.
    const start=objects.length;for(const f of [-1,1])b(px+f*1.53,1.49,pz+d/2+1.12,.15,2.98,.15,fascia);
    b(px,3.02,pz+d/2+.82,3.45,.16,1.84,roof);b(px,.048,pz+d/2+1.9,2.26,.065,3.72,0xb0a78e);
    for(const o of objects.slice(start))if(o.y>1)o.frontHome=homeId;
    for(const f of [-1,1]){b(px+f*2.43,.25,pz+d/2+.53,.88,.42,.52,0x9c6f51);for(let n=0;n<3;n++)add('leaf',px+f*2.43+(n-1)*.24,.56,pz+d/2+.53,.36,.47,.36,0x6e8e55);}
   }
   if(!barn){b(px+w*.30,h+1.3,pz-.8,.72,1.7,.8,0x9e6552);objects.at(-1).roofHome=homeId;b(px+w*.30,h+2.13,pz-.8,.88,.18,.95,0x68635c);objects.at(-1).roofHome=homeId;}
   // Four coordinated period floorplans, with all large furniture outside the main walking lane.
   const interior=(X,Y,Z,W,H,D,color)=>{b(px+X,Y,pz+Z,W,H,D,color);objects.at(-1).insideHome=homeId;};
   const fixture=(X,Z,W,H,D,color)=>{interior(X,H/2,Z,W,H,D,color);solids.push({x:px+X,z:pz+Z,w:W,d:D,h:H,fixed:true,countyScenery:true,damage:0});};
   interior(0,.08,0,w-.45,.07,d-.45,[0xbb926a,0xa58a79,0xd1bc99,0x8c755b][style]);
   for(let j=-2;j<=2;j++)interior(j*(w-.65)/5,.12,0,.023,.014,d-.55,0x9b785b);
   interior(0,.128,.4,1.8,.025,2.25,[0x815b53,0x547a73,0x927e9d,0x9e8459][style]);
   for(const k of [-1,1])interior(k*.85,.147,.4,.035,.014,2.25,0xebce9a);
   if(barn){
    for(let j=0;j<3;j++){fixture(-3.5,-2.5+j*1.65,1.2,1.1,1.2,0x8c6b47);interior(-3.5,1.13,-2.5+j*1.65,1.25,.055,1.25,0xc4a678);}
    fixture(3.4,-2.3,1.3,.82,2.5,0x846649);interior(3.4,.855,-2.3,1.38,.07,2.58,0xbda67c);
   }else{
    const left=-w/2+.85,right=w/2-.83,back=-d/2+.73;
    fixture(left,.25,1.04,.56,1.8,[0x657f85,0x9b695f,0x7b825b][style]);
    interior(left-.42,.94,.25,.23,.76,1.8,[0x657f85,0x9b695f,0x7b825b][style]);
    for(const f of [-1,1]){interior(left,.66,.25+f*.48,.86,.15,.8,0xcdb99a);interior(left,.82,.25+f*.78,1.04,.45,.25,0x857762);}
    fixture(right,back+.85,1.0,.40,1.74,0x896a48);interior(right,.53,back+.85,.95,.26,1.65,0xe5dfcd);interior(right,.71,back+.95,.95,.12,1.2,[0x668b89,0xa87862,0x92916c][style]);interior(right,.86,back+.22,.91,.15,.35,0xf2e2c9);
    fixture(left,back,.86,.90,1.0,0x8f755b);interior(left,.95,back,.93,.13,1.05,0xded1b9);
    for(let j=0;j<3;j++){interior(left+.24,.23+j*.24,back+.516,.3,.045,.05,0xe2c090);}
    fixture(right,.75,.84,.85,1.0,0x8e7860);interior(right,.9,.75,.91,.12,1.1,0xcab593);
    interior(right,1.16,.75,.50,.40,.32,0x515961);interior(right,1.16,1.0,.42,.31,.055,0x708d8c);
    for(const f of [-1,1]){interior(f*(w/2-.16),2.0,-.9,.13,.74,.24,0xa57b55);interior(f*(w/2-.12),2.13,-.9,.16,.15,.34,0xe5d2ae);}
    interior(-.85,2.15,-d/2+.16,.83,.56,.09,0x765542);interior(-.85,2.15,-d/2+.24,.68,.42,.05,0x94ada2);
    interior(0,h-.28,0,.42,.30,.42,0xe7cda2);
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
 const mats=new Map(), geos={box:new T.BoxGeometry(1,1,1),leaf:new T.IcosahedronGeometry(.5,1),cone:new T.ConeGeometry(.5,1,7),roof:new T.CylinderGeometry(1,1,1,3,1,false,Math.PI/6)};
 // Roof uses a true triangular prism along z, with its flat face at the eaves.
 const shape=new T.Shape();shape.moveTo(-.5,-.5);shape.lineTo(.5,-.5);shape.lineTo(0,.5);shape.closePath();
 geos.roof.dispose();geos.roof=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});geos.roof.translate(0,0,-.5);
 let surfaceTexture=null;
 if(typeof document!=='undefined'){const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#c2c2bc';ctx.fillRect(0,0,128,128);let seed=821;for(let j=0;j<3500;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%128,y=(seed>>>12)%128;ctx.fillStyle=j%2?'#969994':'#dedfd8';ctx.globalAlpha=.15+(j%4)*.05;ctx.fillRect(x,y,1+j%3,1);}surfaceTexture=new T.CanvasTexture(canvas);surfaceTexture.wrapS=surfaceTexture.wrapT=T.RepeatWrapping;surfaceTexture.repeat.set(7,7);surfaceTexture.colorSpace=T.SRGBColorSpace;}
 const material=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.89,map:[0x555c5b,0xa7a391,0x92764f,0x7c7750].includes(c)?surfaceTexture:null}));return mats.get(c)};
 // Connect the original town cross street to the outer grid.
 const links=new T.Group();links.name='County cross-street connectors';root.add(links);
 for(const side of [-1,1]){const m=new T.Mesh(new T.BoxGeometry(29,.055,7.4),material(0x555c5b));m.position.set(side*52.5,.033,15);m.receiveShadow=true;links.add(m);}
 const cache=new Map(),dummy=new T.Object3D();let signature='', loaded=0,unloaded=0;
 const discoveries=new Set();
 const descriptions={orchards:'Rows of old fruit trees lead to a red packing barn. A quiet detour north of town.',"east village":'A residential extension with a covered meeting pavilion.',woodlands:'A winding tree line and a small picnic pond.',farmlands:'Open fields and long farm roads beyond the original town.',lookout:'The east village pavilion offers an open view of the county.',pond:'A secluded pond beside a pair of weathered picnic benches.',"north barn":'An old storage barn at the edge of the northern orchards.',"south crossroads":'The long south road connects to the farmland grid.'};
 const roomNotes=['A well-used radio and books suggest someone was here recently.','Kitchen tins, small dishes and a neatly kept work surface.','Notebooks and a picture turn this cottage into a quiet study.','Folded linens and a bedside lamp give this room a lived-in feeling.'];
 let latest=null;try{for(const q of JSON.parse(globalThis.localStorage?.getItem('ff.county.exploration213')||'[]'))discoveries.add(q)}catch{}
 const allHomes=plan.flatMap(c=>c.homes);let currentHome=null;let region='';
 function discover(id){if(discoveries.has(id))return;discoveries.add(id);latest=id;try{globalThis.localStorage?.setItem('ff.county.exploration213',JSON.stringify([...discoveries]));}catch{}}

 function make(c){
  const group=new T.Group();group.name='County '+c.kind+' '+c.id;
  const bins=new Map();group.userData.homes=c.homes;
  for(const o of c.objects){const key=o.type+':'+o.color+':'+(o.roofHome?'roof:'+o.roofHome:o.insideHome?'inside:'+o.insideHome:o.frontHome?'front:'+o.frontHome:'outside');if(!bins.has(key))bins.set(key,[]);bins.get(key).push(o);}
  for(const list of bins.values()){
   const a=list[0],mesh=new T.InstancedMesh(geos[a.type],material(a.color),list.length);
   for(let i=0;i<list.length;i++){const o=list[i];dummy.position.set(o.x,o.y,o.z);dummy.scale.set(o.w,o.h,o.d);dummy.rotation.set(0,o.rotation,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);}
   mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.castShadow=!mobile&&a.h>1;mesh.userData.roofHome=a.roofHome;mesh.userData.insideHome=a.insideHome;mesh.userData.frontHome=a.frontHome;group.add(mesh);
  }
  root.add(group);cache.set(c.id,group);loaded++;
 }
 function update(p){
  if(!root.parent)return;
  const near=visibleCountyChunks(plan,p,{mobile}), next=near.map(c=>c.id).join('|');
  if(signature!==next){signature=next;const wanted=new Set(near.map(c=>c.id));
  for(const [id,g] of cache)if(!wanted.has(id)){g.removeFromParent();for(const m of g.children)m.dispose();cache.delete(id);unloaded++;}
  for(const c of near)if(!cache.has(c.id))make(c);}
  currentHome=null;
  for(const g of cache.values())for(const h of g.userData.homes){
   const inside=Math.abs(p.x-h.x)<h.w/2-.12&&Math.abs(p.z-h.z)<h.d/2-.12&&p.y<3.2;
   const nearby=Math.hypot(p.x-h.x,p.z-h.z)<17;
   if(inside){currentHome=h.id;discover('home:'+h.id);if(Math.hypot(p.x-(h.x+(h.style===3?3.4:-h.w/2+.85)),p.z-(h.z-h.d/2+1.15))<2.3)discover('detail:'+h.id);}
   for(const m of g.children){if(m.userData.roofHome===h.id||m.userData.frontHome===h.id)m.visible=!inside;if(m.userData.insideHome===h.id)m.visible=nearby;}
  }
  region=Math.max(Math.abs(p.x),Math.abs(p.z))<=72?'':p.z<-74?'orchards':p.x>74?'east village':p.x<-74?'woodlands':'farmlands';
  if(region)discover('district:'+region);
  for(const [id,x,z] of [['lookout',144,-12],['pond',-144,-10],['north barn',-12,-120],['south crossroads',0,132]])if(Math.hypot(p.x-x,p.z-z)<5&&p.y<6)discover('landmark:'+id);

 }
 function journal(){return [...discoveries].map(id=>{const type=id.split(':')[0],value=id.slice(type.length+1),h=allHomes.find(q=>q.id===value);return {id,type,title:type==='home'?'House '+(allHomes.indexOf(h)+1):type==='detail'?'House '+(allHomes.indexOf(h)+1)+' · detail':value,description:type==='detail'&&h?roomNotes[h.style]:type==='home'?'An explored county residence.':descriptions[value]||''};});}
 function metrics(){return {total:plan.length,loaded:cache.size,loadedIds:[...cache.keys()],created:loaded,unloaded,areaRatio:COUNTY_AREA_RATIO,bounds:COUNTY_LIMIT,scenery:plan.reduce((n,c)=>n+c.objects.length,0),buildings:allHomes.length,currentHome,region,homesVisited:[...discoveries].filter(x=>x.startsWith("home:")).length,districtsVisited:[...discoveries].filter(x=>x.startsWith("district:")).length,landmarksVisited:[...discoveries].filter(x=>x.startsWith("landmark:")).length,detailsVisited:[...discoveries].filter(x=>x.startsWith("detail:")).length,latest}}
 function solidsNear(x,z,r=1){const result=[];for(const c of plan)if(Math.abs(c.x-x)<22+r+5&&Math.abs(c.z-z)<22+r+5)result.push(...c.solids);return result;}
 return {root,update,metrics,journal,solids:plan.flatMap(c=>c.solids),solidsNear,homes:allHomes};
}
