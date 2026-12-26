// Original, reference-led later environments for the Fantastic Four campaign.
// Annual 18 (1984): pink/lavender organic Attilan towers, pale-blue plazas,
// ornamental golden royal wedding gates and courtyard (pp.13–21).
// Annual 19 (1985): retro spacecraft halls, pale brass machinery, curved
// bulkheads and purple/green luminous consoles (pp.20–36). No comic scans.
// This module only constructs visuals and static game-space collision records;
// the campaign owns visibility, physics registration and progression.
export const LATER_ZONE_ANCHORS=Object.freeze({
 baxter:Object.freeze({spawn:{x:30,z:32},briefing:{x:34,z:28},landing:{x:30,z:24}}),
 attilan:Object.freeze({spawn:{x:0,z:9},landing:{x:0,z:5},entrance:{x:0,z:30},ceremony:{x:0,z:36},return:{x:0,z:5},guests:[[-4,30],[4,30],[-4,32],[4,32],[-4,34],[4,34]],nodes:[[-8,28],[8,28],[0,41]],rescue:[[-7,32],[7,33],[0,41]],finale:{x:0,z:38},landmarks:Object.freeze({palace:{x:0,z:51},residential:{x:-19,z:23},market:{x:19,z:23},technology:{x:-19,z:39},transit:{x:19,z:39},lunarLookout:{x:0,z:1}})}),
 ship:Object.freeze({spawn:{x:0,z:0},consoles:[[-3,-10],[3,-20],[0,-32]],command:{x:0,z:-32},systems:[[-3,-32],[3,-34]],return:{x:0,z:0}}),
 doom:Object.freeze({spawn:{x:0,z:0},systems:[[-7,-12],[7,-18],[0,-25]],finale:{x:0,z:-25}})
});
export function createLaterCampaignZones(T,scene,{mobile=false}={}){
 const materials=new Map(),boxes=new Map();
 function material(color,rough=.80,metal=.0,emission=0){
  const key=[color,rough,metal,emission].join(':');if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive:emission,emissiveIntensity:emission?.44:0}));return materials.get(key);
 }
 function cubeGeo(w,h,d){const k=[w,h,d].join(':');if(!boxes.has(k))boxes.set(k,new T.BoxGeometry(w,h,d));return boxes.get(k);}
 function mesh(root,geo,ma,x,y,z){const o=new T.Mesh(geo,typeof ma==='number'?material(ma):ma);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=!mobile;root.add(o);return o;}
 function box(root,w,h,d,ma,x,y,z){return mesh(root,cubeGeo(w,h,d),ma,x,y,z);}
 function cylinder(root,top,bottom,height,ma,x,y,z,segments=24){return mesh(root,new T.CylinderGeometry(top,bottom,height,mobile?Math.min(segments,20):segments),ma,x,y,z);}
 function sphere(root,ma,x,y,z,sx,sy,sz){const o=mesh(root,new T.SphereGeometry(1,mobile?16:24,mobile?10:16),ma,x,y,z);o.scale.set(sx,sy,sz);return o;}
 function ring(root,r,tube,ma,x,y,z,arc=Math.PI*2){return mesh(root,new T.TorusGeometry(r,tube,8,mobile?28:48,arc),ma,x,y,z);}
 function zone(name,bounds,background,fogColor,near,far){
  const root=new T.Group();root.name='Campaign zone: '+name;root.visible=false;scene.add(root);
  const colliders=[],dynamic=new Set();
  return {name,root,colliders,anchors:LATER_ZONE_ANCHORS[name],background,fog:{color:fogColor,near,far},floorBounds:bounds,dynamic};
 }
 function solid(q,w,h,d,ma,x,z,{shape=null}={}){
  const o=shape||box(q.root,w,h,d,ma,x,h/2,z);
  o.userData.zoneCollider=q.name;q.colliders.push({x,z,w,d,h,mesh:o,fixed:true,zone:q.name});return o;
 }
 function ground(q,x,z,w,d,color){const level=q.floorVisualLayer??0;q.floorVisualLayer=level+1;const o=box(q.root,w,.12,d,color,x,-.06+Math.min(.009,level*.001),z);o.castShadow=false;return o;}
 function surfaceRing(root,r,tube,color,x,z,y=.014){const o=ring(root,r,tube,color,x,y,z);o.rotation.x=-Math.PI/2;o.castShadow=false;return o;}
 function putSign(root,text,w,h,bg,fg,x,y,z,rotation=0){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(8,8,496,112);
  g.font='bold 42px serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;g.fillText(text,256,64,480);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));o.position.set(x,y,z);o.rotation.y=rotation;root.add(o);return o;
 }
 function stars(q,seed=7162){let n=seed,rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};const vertices=[];
  for(let i=0;i<(mobile?380:760);i++){const a=rand()*Math.PI*2,b=.10+rand()*1.48,r=120;vertices.push(Math.cos(a)*r*Math.cos(b),8+r*Math.sin(b),20+Math.sin(a)*r*Math.cos(b));}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));const o=new T.Points(g,new T.PointsMaterial({size:.24,color:0xf5eccd,sizeAttenuation:true}));o.userData.backdrop=true;q.root.add(o);
 }
 function line(root,w,d,c,x,z,y=.012){const o=box(root,w,.015,d,c,x,y,z);o.castShadow=false;return o;}
 function frame(root,x,y,z,w,h,d,color){box(root,w,.10,d,color,x,y+h/2,z);box(root,w,.10,d,color,x,y-h/2,z);for(const s of [-1,1])box(root,.10,h,d,color,x+s*w/2,y,z);}
 function bank(root,x,z,side,ma,display){
  const g=new T.Group();g.position.set(x,0,z);root.add(g);
  box(g,1.7,.84,.74,ma,0,.42,0);
  const ledge=box(g,1.88,.10,.86,display,0,.91,-side*.05);
  const panel=box(g,1.67,.67,.13,ma,0,1.28,side*.30);panel.rotation.x=side*-.28;
  const monitor=box(g,1.22,.48,.12,display,0,1.29,side*.19);monitor.rotation.x=side*-.28;
  for(let i=0;i<5;i++){box(g,.13,.075,.10,material(i%2?0xefd179:0xc35f8b,.42,.05),-.58+i*.29,.99,-side*.23);}
  return g;
 }
 // BAXTER — an enclosed working laboratory and rooftop launch apron,
 // not a floating overlay in the town's residential plot.
 const baxter=zone('baxter',{minX:16,maxX:44,minZ:15,maxZ:45},0x92b4d1,0xb8c8d8,28,135);
 const bx=baxter.root,cream=material(0xe0d4a9,.76),blue=material(0x526b92,.63,.1),navy=material(0x22394f,.61,.12),steel=material(0x91aebc,.42,.29),glass=material(0x79bbce,.26,.16,0x3c788c);
 ground(baxter,30,30,28,30,material(0x9cabb3,.86));
 ground(baxter,30,35.4,22,17.6,material(0xc4cdd0,.69,.04));
 ground(baxter,30,21.2,24,10.4,material(0x6b879b,.85));
 for(let x=20;x<=40;x+=2)line(bx,.038,17.4,material(0x9ca4a6),x,35.4,.015);
 for(let z=27;z<=44;z+=2)line(bx,21.5,.035,material(0x9ca4a6),30,z,.016);
 // Perimeter walls and actual entry aperture to the rooftop.
 solid(baxter,.33,4.8,17.6,cream,19,35.4);solid(baxter,.33,4.8,17.6,cream,41,35.4);
 solid(baxter,22.3,4.8,.32,cream,30,44.2);
 for(const s of [-1,1]){solid(baxter,7.8,3.8,.31,blue,30+s*6.85,26.7);box(bx,7.9,.20,.41,steel,30+s*6.85,3.8,26.7);box(bx,7.82,1.16,.09,glass,30+s*6.85,2.14,26.46);}
 box(bx,6.0,.38,.41,navy,30,3.65,26.7);for(const s of [-1,1])box(bx,.19,3.65,.40,steel,30+s*3.0,1.82,26.7);
 // Broad stepped structural column and color panels against existing
 // wall planes define the retro laboratory rather than an unadorned box.
 const bIvory=material(0xe2ded7,.55),bSlate=material(0x536c81,.55,.16);
 for(const side of [-1,1]){
  for(let j=0;j<5;j++){const zz=28.35+j*3.62;box(bx,.14,3.95,.39,bSlate,30+side*10.79,2.12,zz);box(bx,.18,.23,.49,bIvory,30+side*10.76,4.02,zz);}
  box(bx,.18,.42,17.3,navy,30+side*10.72,4.42,35.4);
 }
 for(const xx of [22,26,34,38])box(bx,.27,.36,17.1,steel,xx,4.72,35.4);
 // Warm wall panels, actual consoles and a broad city-facing observation row.
 for(let i=0;i<7;i++){
  const x=20.55+i*3.12;box(bx,2.86,2.6,.14,navy,x,2.58,44.0);box(bx,2.62,2.35,.15,glass,x,2.58,43.88);frame(bx,x,2.58,43.75,2.74,2.46,.11,steel);
  for(let j=0;j<3;j++)box(bx,.055,2.35,.075,steel,x+(j-1)*.66,2.58,43.72);
 }
 const screen=box(bx,3.8,2.22,.16,navy,40.76,2.58,35.1);screen.rotation.y=-Math.PI/2;
 const projection=box(bx,3.48,1.95,.12,glass,40.63,2.58,35.1);projection.rotation.y=-Math.PI/2;
 for(let i=0;i<4;i++){const panel=box(bx,.08,1.55,.93,blue,19.25,2.0,29.5+i*3.75);box(bx,.12,1.30,.73,glass,19.34,2.0,29.5+i*3.75);}
 solid(baxter,2.6,.85,1.4,steel,36.6,28.4);box(bx,2.75,.10,1.52,material(0xb0c4c9),36.6,.90,28.4);box(bx,.47,.43,.15,navy,36.72,1.15,28.73);box(bx,.42,.29,.08,glass,36.72,1.21,28.62);
 solid(baxter,3.5,.81,1.4,blue,23.2,32.8);box(bx,3.64,.11,1.55,steel,23.2,.86,32.8);
 for(const z of [37.7,40.1]){solid(baxter,1.5,.94,.75,blue,22.8,z);box(bx,1.57,.11,.8,steel,22.8,1.0,z);}
 // A retro launch pad with recessed 4 insignia, hazard stripes and rim rails.
 surfaceRing(bx,3.65,.07,cream,30,22.7);surfaceRing(bx,3.95,.035,steel,30,22.7);
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#e7ded0';g.beginPath();g.arc(64,64,61,0,Math.PI*2);g.fill();g.fillStyle='#315d8e';g.font='bold 100px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('4',64,69);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const pad=new T.Mesh(new T.PlaneGeometry(2.55,2.55),new T.MeshBasicMaterial({map:tex,transparent:true}));pad.rotation.x=-Math.PI/2;pad.position.set(30,.019,22.7);bx.add(pad);
 }
 for(const s of [-1,1]){solid(baxter,.16,.78,10.4,navy,30+s*12,21.2);for(let n=0;n<5;n++)box(bx,.2,.12,.2,cream,30+s*12,.88,17+n*2.1);}
 solid(baxter,28,.78,.16,navy,30,15.15);solid(baxter,28,.78,.16,navy,30,44.85);
 for(const side of [-1,1]){solid(baxter,.20,.86,29.7,navy,30+side*13.85,30);box(bx,.31,.10,29.8,steel,30+side*13.85,.88,30);for(let n=0;n<9;n++)box(bx,.27,.12,.27,cream,30+side*13.85,.97,16+n*3.4);}
 for(const z of [15.15,44.85])box(bx,28.1,.10,.30,steel,30,.88,z);
 putSign(bx,'BAXTER BUILDING • LABORATORY',7.2,.65,'#304e72','#e7d9b8',30,4.1,26.42,Math.PI);
 // Distant stylized Manhattan silhouettes outside its observation windows.
 for(let i=0;i<14;i++){const x=4+i*4.3,z=52+((i*3)%6)*1.2,h=4.0+((i*7)%11)*1.4;box(bx,3.55,h,4.2,material([0x6d8191,0x8e929a,0x718691][i%3]),x,h/2,z);for(let y=1.2;y<h-.2;y+=1.7){box(bx,2.66,.12,.04,steel,x,y,z-2.12);}}
 // ATTILAN — curved towers and pink/gold royal city, inspired by the
 // wedding's ornate skyline. The central walkway and landing remain clear.
 const attilan=zone('attilan',{minX:-27,maxX:27,minZ:-2,maxZ:58},0x263e78,0x6876a4,45,150);
 const ar=attilan.root,rose=material(0xbc829d,.64,.13),violet=material(0x756493,.68,.12),roseLight=material(0xd5a0b2,.55,.18),gold=material(0xd8b95d,.49,.30),pale=material(0xc9dae0,.72,.07),tileA=material(0x8eb7c7,.76),tileB=material(0x9fb4cf,.76),aDark=material(0x3f577b,.64,.18),aGlow=material(0x8edfe3,.40,.08,0x3899a8);
 ground(attilan,0,29,54,60,material(0x7195b8,.87));
 ground(attilan,0,35,31,32,tileA);
 ground(attilan,0,10,23,18,tileB);
 // Paving courses and contrasting inset ceremonial paths, flush at y=0.
 for(let z=1;z<=56;z+=3){line(ar,.05,0.05,aDark,0,z);line(ar,24,.042,aDark,0,z);}
 for(let x=-24;x<=24;x+=3)line(ar,.04,54,aDark,x,29);
 for(const s of [-1,1])line(ar,.15,49,gold,s*4.9,27.5,.018);
 surfaceRing(ar,3.55,.065,gold,0,5,.02);surfaceRing(ar,4.3,.055,aDark,0,5,.016);
 surfaceRing(ar,5.25,.095,gold,0,36,.02);surfaceRing(ar,4.90,.038,aDark,0,36,.024);surfaceRing(ar,3.25,.06,pale,0,36,.026);
 // Real-world scale, futuristic organic silhouettes built from original
 // lathed profiles. Collision bases are ground-based rectangles only.
 // Five distinct lunar architectural silhouettes within the original tower
 // radii and heights. Curved facades and inset balcony/window belts are
 // original period-inspired geometry; existing collision bases are retained.
 function sculptTower(x,z,r,h,variant){
  const base=cylinder(ar,r*.95,r*1.10,.55,violet,x,.275,z);solid(attilan,r*2.20,h,r*2.20,rose,x,z,{shape:base});
  const profiles=[
   [[.86,.045],[.93,.15],[.74,.28],[.69,.45],[.87,.59],[.59,.76],[.39,.90],[.045,1]],
   [[.89,.045],[.92,.14],[.85,.25],[.66,.33],[.66,.51],[1.0,.56],[1.03,.62],[.83,.68],[.65,.78],[.38,.88],[.18,.96],[.035,1]],
   [[.90,.045],[.86,.17],[1.03,.27],[.78,.34],[.62,.45],[.62,.55],[.95,.65],[.85,.72],[.38,.84],[.35,.94],[.035,1]],
   [[.84,.045],[1.02,.13],[.67,.24],[.62,.34],[.98,.43],[.99,.47],[.77,.50],[.53,.65],[.54,.78],[.30,.91],[.035,1]],
   [[.88,.045],[.83,.14],[.83,.32],[.68,.39],[.68,.50],[.94,.57],[.85,.64],[.62,.73],[.47,.91],[.035,1]]
  ];
  const p=profiles[(Math.floor(variant/2)+variant%2)%profiles.length];
  const body=variant%2?roseLight:rose;
  const tower=mesh(ar,new T.LatheGeometry(p.map(([a,b])=>new T.Vector2(a*r,b*h)),mobile?24:40),body,x,0,z);tower.name='V266 lunar tower profile '+(variant%5);
  const radius=f=>{for(let k=1;k<p.length;k++){if(f<=p[k][1]){const [a,y]=p[k-1],[b,Y]=p[k];return r*(a+(b-a)*(f-y)/(Y-y));}}return .04*r;};
  for(const f of [.157,.29,.51,.69,.84]){const rad=radius(f)+.035,halo=ring(ar,rad,.06,gold,x,h*f,z);halo.rotation.x=-Math.PI/2;}
  const glassM=material(0x547f9d,.39,.17,0x245370),shadowM=material(0x554d77,.70,.13);
  for(const [lo,hi] of [[.185,.252],[.365,.445],[.72,.776]]){
   // Continuous curved glazing follows the true lathed surface.
   const strips=[];for(let k=0;k<=4;k++){const f=lo+(hi-lo)*k/4;strips.push(new T.Vector2(radius(f)+.023,h*f));}
   mesh(ar,new T.LatheGeometry(strips,mobile?24:40),glassM,x,0,z);
   for(const f of [lo,hi]){const lip=ring(ar,radius(f)+.035,.039,pale,x,h*f,z);lip.rotation.x=-Math.PI/2;}
   const mid=(lo+hi)*.5,rad=radius(mid)+.019;
   for(let n=0;n<8;n++){const theta=n*Math.PI/4;const mull=box(ar,.095,h*(hi-lo),.085,shadowM,x+Math.sin(theta)*rad,h*mid,z+Math.cos(theta)*rad);mull.rotation.y=theta;}
  }
  // Finial and sculpted crown ribs remain within the original h envelope.
  for(let n=0;n<(mobile?4:6);n++){const a=n*2*Math.PI/(mobile?4:6),rr=radius(.88),fin=box(ar,.10,h*.09,.14,gold,x+Math.sin(a)*rr,.88*h,z+Math.cos(a)*rr);fin.rotation.y=a;}
  sphere(ar,aGlow,x,h-.14,z,.18,.14,.18);
 }
 const towerSites=[[-18,16,2.55,10.8],[18,16,2.55,10.8],[-20,30,3.15,12.8],[20,30,3.15,12.8],[-18,46,2.9,13.4],[18,46,2.9,13.4],[-24,53,2.1,9.2],[24,53,2.1,9.2],[-24,7,2.45,7.8],[24,7,2.45,7.8]];
 towerSites.forEach((s,i)=>sculptTower(...s,i));
 // Luminous colonnades along both sides of the avenue, never in the central
 // guest/rescue/terminal routes.
 for(const side of [-1,1])for(const z of [14,19,24,30,36,43,49]){
  const x=side*12.8,base=cylinder(ar,.75,.88,.34,gold,x,.17,z);solid(attilan,1.70,4.6,1.70,rose,x,z,{shape:base});cylinder(ar,.34,.51,3.90,roseLight,x,2.26,z);cylinder(ar,.67,.44,.33,gold,x,4.34,z);sphere(ar,aGlow,x,4.66,z,.25,.27,.25);
 }
 for(const side of [-1,1]){box(ar,.63,.28,34,gold,side*12.8,4.48,31.1);box(ar,.72,.18,34.1,violet,side*12.8,4.70,31.1);}
 // Wedding canopy: unobstructed ceremonial center, gold uprights and a
 // sculpted elliptical arch with four decorative hanging pennants.
 for(const side of [-1,1]){
  const x=side*5.65,z=40.9,base=cylinder(ar,.66,.79,.32,gold,x,.16,z);solid(attilan,1.55,5.1,1.55,gold,x,z,{shape:base});
  cylinder(ar,.36,.48,4.8,roseLight,x,2.67,z);cylinder(ar,.61,.5,.24,gold,x,5.20,z);sphere(ar,aGlow,x,5.48,z,.23,.26,.23);
  const pedestal=cylinder(ar,.63,.73,.72,rose,x+side*3.65,.36,36.8);solid(attilan,1.45,.72,1.45,rose,x+side*3.65,36.8,{shape:pedestal});
  sphere(ar,gold,x+side*3.65,.93,36.8,.32,.38,.32);
 }
 const weddingArch=ring(ar,5.65,.22,gold,0,5.19,40.9,Math.PI);weddingArch.scale.y=.58;
 const innerArch=ring(ar,5.36,.09,pale,0,5.20,40.91,Math.PI);innerArch.scale.y=.60;
 for(let i=0;i<5;i++){
  const theta=.24+i*(Math.PI-.48)/4,x=Math.cos(theta)*5.2,y=5.2+Math.sin(theta)*3.02;
  const pennant=new T.Shape();pennant.moveTo(-.42,0);pennant.lineTo(.42,0);pennant.lineTo(.42,-1.12);pennant.lineTo(0,-.83);pennant.lineTo(-.42,-1.12);pennant.closePath();
  mesh(ar,new T.ShapeGeometry(pennant),new T.MeshStandardMaterial({color:i%2?0xd9b45a:0xa66b9f,side:T.DoubleSide}),x,y,40.75);
 }
 putSign(ar,'ROYAL CEREMONY',4.4,.62,'#675078','#edce78',0,5.26,40.61,Math.PI);
 // Antique lunar fountains and planters near the outer court; decorative
 // objects are outside every character/mission coordinate.
 for(const side of [-1,1]){
  const x=side*14.8,z=8.9,base=cylinder(ar,2.1,2.2,.22,violet,x,.11,z);solid(attilan,4.4,.42,4.4,violet,x,z,{shape:base});
  const lip=ring(ar,1.92,.14,gold,x,.40,z);lip.rotation.x=-Math.PI/2;cylinder(ar,1.85,1.85,.06,aGlow,x,.32,z);
  cylinder(ar,.22,.51,1.42,gold,x,.94,z);sphere(ar,pale,x,1.78,z,.52,.39,.52);
  for(const z2 of [18,50]){box(ar,3.1,.22,2.1,violet,side*17,.11,z2);for(let i=0;i<3;i++)sphere(ar,material(0x537d84,.85),side*17+(i-1)*.87,.51,z2,.64,.46,.56);}
 }
 // WALKABLE ATTILAN DISTRICTS. Inspired by the reference's magenta,
 // tiered arcaded platforms, gold aircar portals and ice-blue paving.
 // The interiors are roofed, open-sided, and share the exact street floor.
 // Solid partitions match their visual rectangular footprints: entrances
 // are physically open instead of being invisible teleport seams.
 {
 const porphyry=material(0xa27098,.68,.17),ivory=material(0xe3d9d7,.53,.12),bronze=material(0xb28949,.53,.26),
       petal=material(0xc46f96,.65,.12),ink=material(0x364664,.68,.10),glass=material(0x7bc1cf,.44,.18),
       platform=material(0x8aa3bf,.77),panel=material(0x687999,.57,.19),lamp=material(0xe9cc90,.37,.08,0xe8bc76);
 function raisedTrim(x,z,w,d,color,y=.024){const o=box(ar,w,.016,d,color,x,y,z);o.castShadow=false;return o;}
 function inlayRect(x,z,w,d,color){for(const side of [-1,1]){raisedTrim(x+side*w/2,z,.067,d,color);raisedTrim(x,z+side*d/2,w,.067,color);}}
 function pier(x,z,w,h,d){solid(attilan,w,h,d,porphyry,x,z);box(ar,w+.20,.18,d+.20,bronze,x,.10,z);box(ar,w+.15,.18,d+.15,ivory,x,h-.24,z);
  box(ar,.17,h*.73,d+.035,gold,x,h*.51,z);}
 function arcadeHall({side,z,name,kind}) {
  const x=side*20.1,front=side*15.8,back=side*24.45,lo=z-2.55,hi=z+2.55,h=4.35;
  ground(attilan,x,z,8.7,5.25,platform);inlayRect(x,z,8.3,4.90,ivory);
  // Rear masonry and two narrow end partitions, with open avenue-facing entry.
  solid(attilan,.34,h,5.30,porphyry,back,z);
  for(const end of [-1,1]){
   solid(attilan,5.45,h,.32,petal,x+side*1.0,z+end*2.55);
   pier(front,z+end*2.52,.58,h,.68);
   // Strong cream/magenta lintels, ribbed facades and architectural fillets.
   box(ar,5.8,.22,.39,ivory,x+side*.92,h-.22,z+end*2.55);
   box(ar,5.6,.10,.41,gold,x+side*.94,h-.51,z+end*2.55);
   for(let i=0;i<4;i++)box(ar,.135,2.85,.18,roseLight,x+side*(-1+i*1.33),1.9,z+end*2.72);
  }
  box(ar,.33,.44,5.68,bronze,front,h-.04,z);
  box(ar,9.12,.32,5.73,porphyry,x,h+.14,z);
  box(ar,9.42,.12,6.04,gold,x,h+.34,z);
  // Layered, wing-shaped roof profile and octagonal crown.
  const profile=[[0,0],[2.88,0],[2.40,.37],[1.70,.65],[1.21,.82],[.84,1.06],[0,1.06]].map(([a,b])=>new T.Vector2(a,b));
  mesh(ar,new T.LatheGeometry(profile,mobile?16:24),kind===1?roseLight:petal,x,h+.39,z).scale.x=1.42;
  const cap=cylinder(ar,.76,1.12,.38,bronze,x,h+1.57,z,8);sphere(ar,lamp,x,h+1.93,z,.35,.27,.35);
  if(kind===0||kind===1){for(const e of [-1,1]){const trim=ring(ar,.95,.08,bronze,x+e*2.16,h+.55,z,Math.PI);trim.scale.y=.34;trim.rotation.y=Math.PI/2;}}
  else {for(const e of [-1,1]){const fin=cylinder(ar,.22,.42,1.03,kind===2?glass:roseLight,x+e*2.41,h+.94,z,12);fin.rotation.z=e*.34;}}
  // Warm alabaster soffit ribs and glowing circular inlays. Rooms differ
  // in profile and palette, but retain a consistent comic-world form language.
  box(ar,8.25,.065,4.86,ivory,x,h-.034,z);
  for(const yy of [z-1.68,z+1.68])box(ar,7.9,.075,.18,bronze,x,h-.083,yy);
  for(const px of [x-side*1.8,x+side*1.8]){const c=cylinder(ar,.39,.48,.07,lamp,px,h-.115,z,12);c.castShadow=false;}
  for(const zz of [z-2.33,z+2.33]){
   box(ar,4.65,.12,.09,gold,x+side*1.10,1.22,zz);
   box(ar,4.65,.08,.09,ivory,x+side*1.10,1.35,zz);
   for(const shift of [-.80,.80])box(ar,.06,1.75,.10,roseLight,x+side*(.8+shift),2.56,zz);
  }
  // Recessed cyan bays against the outer wall; row of ornamental reliefs.
  for(let i=0;i<3;i++){
   const zz=z+(i-1)*1.52;
   box(ar,.075,1.70,1.18,ink,back-side*.19,2.55,zz);
   box(ar,.09,1.50,.95,glass,back-side*.24,2.55,zz);
   for(const t of [-1,1])box(ar,.11,.12,1.14,ivory,back-side*.29,2.55+t*.81,zz);
   box(ar,.11,1.58,.10,ivory,back-side*.29,2.55,zz);
  }
  putSign(ar,name,3.9,.47,'#625172','#f3d8a2',front-side*.48,h-.01,z,-side*Math.PI/2);
  // Distinct floor medallions at each site's public entry.
  const insignia=[0xa1c6bf,0xbcaab8,0x6ca4b5,0xada2cf][kind];
  raisedTrim(x-side*1.56,z,2.18,2.54,insignia,.033);
  surfaceRing(ar,1.04,.049,gold,x-side*1.56,z,.052);
  // Large empty approach lets the Thing pass all of the open rooms.
  if(kind===0){
   // Seats and small continuous planter blocks.
   for(const zz of [z-1.62,z+1.62]){
    solid(attilan,2.35,.47,.62,ink,x+side*2.15,zz);
    box(ar,2.35,.09,.68,ivory,x+side*2.15,.51,zz);
    box(ar,.20,.46,.67,petal,x+side*3.24,.70,zz);
   }
  }else if(kind===1){
   // Display counters and jewel-toned fabric bolts of the public market.
   for(const zz of [z-1.73,z+1.73]){
    solid(attilan,2.5,.88,.69,porphyry,x+side*2.1,zz);
    box(ar,2.64,.12,.78,gold,x+side*2.1,.94,zz);
    for(let n=0;n<3;n++)cylinder(ar,.19,.19,.50,[petal,glass,ivory][n],x+side*(1.41+n*.62),1.24,zz,12).rotation.z=Math.PI/2;
   }
  }else if(kind===2){
   // An original archival exhibit, not a functional real-world device.
   for(const zz of [z-1.55,z+1.55]){
    solid(attilan,1.7,1.15,.76,panel,x+side*2.25,zz);
    box(ar,1.45,.10,.78,gold,x+side*2.25,1.19,zz);
    sphere(ar,aGlow,x+side*2.24,1.74,zz,.37,.45,.37);
    const h=ring(ar,.58,.04,ivory,x+side*2.25,1.74,zz);h.rotation.y=Math.PI/2;
   }
  }else{
   // Transit map cases, open public waiting bay and streamlined ticket desks.
   for(const zz of [z-1.53,z+1.53]){
    solid(attilan,1.5,.72,.70,panel,x+side*2.15,zz);
    box(ar,1.62,.12,.75,ivory,x+side*2.15,.78,zz);
   }
   for(let i=0;i<3;i++)box(ar,.10,.16,.69,[lamp,glass,roseLight][i],back-side*.43,2.5,z+(i-1)*.85);
  }
 }
 arcadeHall({side:-1,z:23,name:'GARDEN RESIDENCES',kind:0});
 arcadeHall({side:1,z:23,name:'CEREMONIAL MARKET',kind:1});
 arcadeHall({side:-1,z:39,name:'CRYSTAL ARCHIVE',kind:2});
 arcadeHall({side:1,z:39,name:'TRAVEL GALLERY',kind:3});
 // Palace forecourt: tiered royal gallery with open central portal. Side
 // galleries open to the court; ground-level portals are not collision boxes.
 ground(attilan,0,51.4,13.3,10.9,tileB);inlayRect(0,51.3,12.75,10.05,gold);
 for(const s of [-1,1]){
  for(const z of [46.6,52.5])pier(s*5.75,z,.72,5.65,.78);
  solid(attilan,.38,5.65,4.05,petal,s*6.40,52.9);
  solid(attilan,3.65,5.65,.38,porphyry,s*4.2,55.0);
  box(ar,3.91,.25,.54,ivory,s*4.2,5.56,54.99);
  box(ar,1.35,.18,6.85,bronze,s*5.8,5.7,49.85);
  box(ar,1.52,.16,7.05,gold,s*5.8,5.89,49.85);
  const pane=box(ar,2.25,3.12,.075,ink,s*4.2,3.05,54.78);
  box(ar,1.90,2.77,.095,glass,s*4.2,3.05,54.72);
  for(const dx of [-.66,0,.66])box(ar,.10,2.96,.10,ivory,s*4.2+dx,3.05,54.63);
  // Finials articulate the iconic layered, pink skyline.
  cylinder(ar,.52,.94,.58,bronze,s*5.8,6.1,52.5,12);
  sphere(ar,petal,s*5.8,6.83,52.5,.78,.92,.78);
  cylinder(ar,.035,.25,1.06,gold,s*5.8,7.68,52.5,12);
  solid(attilan,2.7,.48,.62,panel,s*4.0,53.0);
  box(ar,2.8,.09,.70,ivory,s*4.0,.52,53.0);
 }
 box(ar,12.9,.38,7.02,porphyry,0,5.81,49.86);
 box(ar,13.22,.14,7.3,gold,0,6.07,49.86);
 box(ar,12.67,.08,6.77,ivory,0,5.59,49.86);
 for(const z of [47.2,50.0,52.5])box(ar,12.45,.12,.22,bronze,0,5.46,z);
 for(let i=0;i<3;i++){const light=cylinder(ar,.35,.62,.20,lamp,0,5.34,47.3+i*2.55,16);light.castShadow=false;}
 for(const s of [-1,1]){
  // Ruby and pearl tessellated relief on the exterior; guest-facing sides
  // carry the paired colors of the original wedding frame.
  for(let n=0;n<4;n++)box(ar,.07,.72,.20,[ivory,petal,gold,glass][n],s*6.61,3.25+n*.39,51.5);
 }

 const roofProfile=[[0,0],[3.2,0],[2.88,.34],[2.14,.73],[1.42,1.2],[1.08,1.76],[.44,2.07],[0,2.45]].map(([a,b])=>new T.Vector2(a,b));
 mesh(ar,new T.LatheGeometry(roofProfile,mobile?24:40),rose,0,6.18,49.8).scale.x=1.95;
 // Scalloped crown structure adds substantial iris-like radial masses
 // to the palace profile while keeping the same height and forecourt.
 for(let n=0;n<10;n++){const a=n*Math.PI/5,rr=1.70;
  const rib=mesh(ar,new T.BoxGeometry(.21,1.22,.31),n%2?gold:roseLight,Math.cos(a)*rr*1.78,7.02,49.8+Math.sin(a)*rr);
  rib.rotation.y=-a;rib.rotation.z=Math.cos(a)*.33;rib.rotation.x=Math.sin(a)*.33;
 }
 const highHalo=ring(ar,1.42,.075,gold,0,7.39,49.8);highHalo.rotation.x=-Math.PI/2;highHalo.scale.x=1.95;
 sphere(ar,lamp,0,8.66,49.8,.28,.33,.28);
 // Flattened arch at entrance echoes but does not compete with wedding frame.
 const palaceArc=ring(ar,4.80,.17,gold,0,4.0,46.52,Math.PI);palaceArc.scale.y=.40;
 putSign(ar,'ROYAL PALACE',3.5,.51,'#675078','#efd58d',0,5.58,46.16,Math.PI);
 surfaceRing(ar,2.22,.070,ivory,0,51,.023);surfaceRing(ar,2.58,.042,gold,0,51,.024);
 // Public lunar observation apron: open perimeter view, telescope sculptures
 // at the flanks, safe open route to the landing and untouched car pad.
 for(const s of [-1,1]){
  ground(attilan,s*8.05,1.05,7.25,4.3,material(0x8996b4,.91));
  inlayRect(s*8.05,1.05,6.8,3.9,ivory);
  for(let i=0;i<4;i++)raisedTrim(s*(5.3+i*1.48),.62,.073,2.75,panel);
  const x=s*8.05,z=.65;
  const base=cylinder(ar,.77,.84,.30,porphyry,x,.15,z);solid(attilan,1.68,2.5,1.68,porphyry,x,z,{shape:base});
  cylinder(ar,.18,.35,1.15,ivory,x,.875,z);
  const telescope=cylinder(ar,.37,.44,1.38,ink,x,1.71,z,16);telescope.rotation.x=-Math.PI*.29;
  const rim=ring(ar,.38,.075,gold,x,2.11,z-.55);rim.rotation.x=Math.PI*.84;
 }
 surfaceRing(ar,1.23,.047,gold,0,1,.022);
 }
 // Moon city's raised terrace edge: clearly visible and physically bounded
 // around the actual walkable ground rectangle (the flight camera can still
 // look out toward the skyline).
 for(const side of [-1,1]){
  solid(attilan,.42,1.05,59.5,violet,side*26.72,28);box(ar,.53,.14,59.8,gold,side*26.72,1.09,28);
  for(let j=0;j<13;j++)box(ar,.47,.20,.47,roseLight,side*26.72,1.20,-.5+j*4.75);
 }
 for(const z of [-1.72,57.72]){solid(attilan,53.5,1.05,.42,violet,0,z);box(ar,53.7,.14,.53,gold,0,1.09,z);for(let j=0;j<11;j++)box(ar,.47,.19,.47,roseLight,-24+j*4.8,1.20,z);}
 // Sculpted lunar regolith under the secondary city and around the plaza
 // gives the raised terrace a grounded context. Play stays inside real
 // bounded walkable geometry, while the landscape is visible from balconies.
 const moonFloor=cylinder(ar,230,230,.29,material(0x747e9c,.96),0,-.67,43,64);moonFloor.castShadow=false;
 for(let i=0;i<17;i++){
  const x=(i%2?1:-1)*(32+(i*11)%32),z=-6+(i*13)%85,r=2.15+(i%5)*.73;
  const depression=cylinder(ar,r*.86,r*.86,.055,material(0x636f91,.98),x,-.49,z,20);depression.castShadow=false;
  const rim=ring(ar,r*.86,.22,material(0x828aa1,.95),x,-.42,z);rim.rotation.x=-Math.PI/2;rim.scale.y=.82;
  for(let j=0;j<3;j++)sphere(ar,material(0x929bb1,.95),x+(j-1)*r*.72,-.22,z+r*.62,.31+j*.08,.35,.43);
 }
 // Secondary city towers behind the courtyard sell the inhabited skyline.
 for(let i=0;i<9;i++){
  const x=-28+i*7,z=65+(i%3)*4,h=7.8+(i*7%6)*1.15,r=1.7+(i%3)*.43;
  // Habitable platforms under the silhouettes, with detailed staged
  // bases instead of isolated towers suspended above an empty backdrop.
  cylinder(ar,r*1.38,r*1.48,.65,violet,x,-.15,z,16);
  cylinder(ar,r*1.18,r*1.30,.22,gold,x,.29,z,16);
  for(let n=0;n<6;n++){const theta=n*Math.PI/3,p=box(ar,.24,1.05,.11,aGlow,x+r*.91*Math.sin(theta),1.3,z+r*.91*Math.cos(theta));p.rotation.y=theta;}
  const pts=[[r,0],[r*.96,h*.22],[r*.72,h*.40],[r*.82,h*.55],[r*.46,h*.78],[.08,h]].map(([a,b])=>new T.Vector2(a,b));
  mesh(ar,new T.LatheGeometry(pts,mobile?18:26),i%2?rose:roseLight,x,0,z);
  for(const [y,rad] of [[h*.22,r*.97],[h*.55,r*.82]]){const p=ring(ar,rad,.055,gold,x,y,z);p.rotation.x=-Math.PI/2;}
 }
 // Distant star field and the pale lunar horizon behind the city.
 stars(attilan,18018);sphere(ar,new T.MeshBasicMaterial({color:0x9bb7d2}),-55,30,112,16.8,16.8,16.8);
 for(const side of [-1,1])for(let i=0;i<3;i++)sphere(ar,material(0x697aab,.95),side*(40+i*9),-5.2,24+i*16,17,8.5,26);
 // SHIP — original curved metallic bulkheads and embedded contact panels.
 const ship=zone('ship',{minX:-8,maxX:8,minZ:-44,maxZ:6},0x080e22,0x1c2940,22,100);
 const sr=ship.root,shipGold=material(0xc6ba84,.54,.32),shipIvory=material(0xdce2cf,.55,.25),shipPale=material(0xaebec1,.52,.31),shipDark=material(0x425468,.64,.22),shipPurple=material(0x80608d,.62,.22),shipGreen=material(0x80b995,.38,.18,0x3e8d78),shipLight=material(0xe2cc76,.34,.12,0xb89a42);
 ground(ship,0,-19,15.2,50,shipPale);ground(ship,0,-19,9.2,49,shipIvory);
 // Bulkheads are actual collider rectangles. Their rendered face is decorated
 // with recessed panels and side portholes set into curving outer ribs.
 for(const side of [-1,1]){
  const x=side*6.75,z=-19.0;solid(ship,.38,4.5,50,shipDark,x,z);box(sr,.40,.17,50,shipGold,x,4.44,z);box(sr,.38,.13,50,shipGold,x,.13,z);
  line(sr,.12,49,shipPurple,side*4.54,-19,.018);
  for(let j=0;j<10;j++){
   const pz=3-j*4.8;
   box(sr,.28,4.30,4.54,shipPale,side*6.59,2.24,pz);
   box(sr,.08,2.05,2.60,shipDark,side*6.39,2.57,pz);
   if(j%3===0){box(sr,.12,1.66,2.30,shipPurple,side*6.33,2.57,pz);box(sr,.14,.55,2.05,shipGreen,side*6.26,2.92,pz);for(let i=0;i<5;i++)box(sr,.15,.39,.19,shipLight,side*6.24,2.02,pz+(i-2)*.38);}
   else {box(sr,.11,1.64,2.25,new T.MeshStandardMaterial({color:0x182e55,roughness:.28,metalness:.12,emissive:0x0d1837,emissiveIntensity:.25}),side*6.31,2.57,pz);for(let i=0;i<3;i++)box(sr,.15,1.66,.065,shipGold,side*6.24,2.57,pz+(i-1)*.74);}
   box(sr,.15,.11,3.68,shipGold,side*6.26,.70,pz);box(sr,.14,.13,3.92,shipLight,side*6.23,3.87,pz);
  }
 }
 // Real arched interior rib silhouettes with clear central headroom and
 // slightly raised walkway lighting. These arches are visual overhead
 // elements; their solid footprint is only at their side piers.
 for(const z of [3,-4,-12,-20,-28,-36,-43]){
  const arch=ring(sr,6.30,.16,shipGold,0,1.66,z,Math.PI);arch.scale.y=.52;
  const inset=ring(sr,6.04,.095,shipDark,0,1.66,z,Math.PI);inset.scale.y=.51;
  for(const side of [-1,1]){box(sr,.24,1.68,.35,shipGold,side*6.25,.86,z);box(sr,.36,.17,.45,shipLight,side*6.19,1.79,z);}
  line(sr,11.5,.048,shipDark,0,z,.026);
 }
 for(const side of [-1,1])for(const z of [2,-4,-10,-16,-22,-28,-34,-40])line(sr,.24,2.25,shipLight,side*4.89,z,.027);
 // A curved hull surface above the rib structure (two-sided to render
 // correctly from inside). The engine can apply an interior ceiling cap.
 ship.ceilingHeight=4.90;
 const hullP=[],hullI=[];const arcs=mobile?16:24;
 for(const z of [5.73,-43.73])for(let j=0;j<=arcs;j++){const a=Math.PI*j/arcs;hullP.push(Math.cos(a)*6.62,1.70+Math.sin(a)*3.40,z);}
 for(let j=0;j<arcs;j++){const a=j,b=j+arcs+1;hullI.push(a,b,a+1,b,b+1,a+1);}
 const hullGeom=new T.BufferGeometry();hullGeom.setAttribute('position',new T.Float32BufferAttribute(hullP,3));hullGeom.setIndex(hullI);hullGeom.computeVertexNormals();
 mesh(sr,hullGeom,new T.MeshStandardMaterial({color:0xaebcb9,roughness:.73,metalness:.18,side:T.DoubleSide}),0,0,0);
 box(sr,.28,.10,49.4,shipLight,0,5.005,-19);
 // End bulkheads and actual boarding/command space.
 solid(ship,13.7,4.5,.35,shipDark,0,6);solid(ship,13.7,4.5,.35,shipDark,0,-44);
 for(const end of [6,-44]){
  const arch=ring(sr,3.0,.20,shipGold,0,1.63,end+(end>0?-.23:.23),Math.PI);arch.scale.y=.67;
  box(sr,5.7,3.28,.15,shipPurple,0,1.65,end+(end>0?-.24:.24));
  for(const side of [-1,1]){box(sr,2.3,1.1,.12,shipGreen,side*3.9,2.7,end+(end>0?-.26:.26));box(sr,.12,2.95,.23,shipGold,side*2.75,1.48,end+(end>0?-.34:.34));}
 }
 surfaceRing(sr,2.45,.075,shipGold,0,0,.022);surfaceRing(sr,2.08,.035,shipGreen,0,0,.026);
 surfaceRing(sr,3.45,.065,shipGold,0,-35.5,.018);
 // Fixed console bodies sit just beside interaction points; when a station
 // is inspected only its small beacon disappears, not the actual furniture.
 const consoleSpecs=[{x:-3,z:-10,bx:-4.35,bz:-10,side:1},{x:3,z:-20,bx:4.35,bz:-20,side:1},{x:0,z:-32,bx:0,bz:-34.15,side:-1}];
 ship.consoles=consoleSpecs.map((d,i)=>{
  const g=bank(sr,d.bx,d.bz,d.side,shipDark,shipGreen);g.rotation.y=i===0?Math.PI/2:i===1?-Math.PI/2:Math.PI;g.userData.fixedConsole=true;ship.colliders.push({x:d.bx,z:d.bz,w:i<2?.85:1.85,d:i<2?1.85:.90,h:.95,mesh:g,fixed:true,zone:'ship'});
  const marker=new T.Group();marker.position.set(d.x,.16,d.z);sr.add(marker);const halo=ring(marker,.49,.055,shipLight,0,.08,0);halo.rotation.x=-Math.PI/2;const crystal=mesh(marker,new T.OctahedronGeometry(.18),shipGreen,0,.86,0);marker.userData.consoleIndex=i;ship.dynamic.add(marker);return marker;
 });
 for(const side of [-1,1])for(const z of [-5,-15,-25,-37]){
  const x=side*5.75,storage=solid(ship,.72,2.65,1.74,shipDark,x,z);box(sr,.82,.15,1.8,shipGold,x,2.74,z);box(sr,.11,1.25,1.33,shipPurple,x-side*.39,1.62,z);for(let j=0;j<3;j++)box(sr,.14,.07,1.1,shipGreen,x-side*.45,.61+j*.20,z);
 }
 putSign(sr,'VESSEL • CONTROL DECK',5,.48,'#4b566b','#dfd29d',0,3.42,-43.62);
 // DOOM FACILITY — a separate retro-futurist lab rather than revealing the
 // old King’s Crossing dairy underneath the final challenge.
 const doom=zone('doom',{minX:-16,maxX:16,minZ:-36,maxZ:7},0x20372b,0x526557,32,115);
 const dr=doom.root,darkGreen=material(0x435a4d,.66,.18),mutedGreen=material(0x789183,.63,.26),dSilver=material(0xb5bec0,.49,.34),dPurple=material(0x765f89,.61,.25),dGlow=material(0x8be2b6,.34,.14,0x478565),dGold=material(0xcfba7a,.56,.14);
 ground(doom,0,-14.5,32,43,mutedGreen);ground(doom,0,-14.5,18,42,material(0x9baaa0,.73,.10));
 for(const side of [-1,1]){solid(doom,.5,5.4,43,darkGreen,side*15.7,-14.5);line(dr,.13,41,dGold,side*8.7,-14.5,.019);}
 solid(doom,32,5.4,.5,darkGreen,0,-35.7);solid(doom,32,5.4,.5,darkGreen,0,6.7);
 for(let z=-32;z<7;z+=4){line(dr,29,.05,darkGreen,0,z,.018);for(const side of [-1,1]){box(dr,.28,4.5,3.63,dSilver,side*15.40,2.55,z);box(dr,.35,1.82,2.42,dPurple,side*15.22,2.45,z);box(dr,.38,.12,2.38,dGlow,side*15.15,3.1,z);}}
 for(const side of [-1,1])for(const z of [-4,-11,-18,-26]){
  const x=side*12.4,base=cylinder(dr,1.45,1.6,.4,dSilver,x,.20,z);solid(doom,3.20,4.3,3.20,darkGreen,x,z,{shape:base});
  cylinder(dr,1.19,1.36,3.4,darkGreen,x,2.06,z);cylinder(dr,1.35,1.35,.2,dSilver,x,3.89,z);
  const collar=ring(dr,1.38,.08,dGlow,x,3.56,z);collar.rotation.x=-Math.PI/2;
  box(dr,.15,1.30,1.65,dPurple,x-side*1.30,2.20,z);box(dr,.17,1.02,1.42,dGlow,x-side*1.4,2.23,z);
 }
 // Enclosed roof silhouette; the visible beams divide the original
 // long bay into smaller lit workspaces without intruding on floor tasks.
 doom.ceilingHeight=5.65;
 box(dr,31.4,.18,42.5,material(0x657c6c,.82),0,5.62,-14.5);
 for(let z=-32;z<=4;z+=6){box(dr,30.8,.26,.32,dSilver,0,5.37,z);box(dr,10.5,.10,.20,dGlow,0,5.19,z);}
 // Suspended rails and a distinct illuminated main computer, outside the
 // old paper task markers; all three existing puzzle sites stay available.
 for(const side of [-1,1]){box(dr,.25,.21,37,dSilver,side*12.4,5.02,-15.1);for(const z of [-8,-21,-31])box(dr,.34,.34,5.4,dSilver,side*12.4,5.02,z);}
 solid(doom,7.4,1.05,1.6,darkGreen,0,-33.2);box(dr,7.65,.19,1.75,dSilver,0,1.13,-33.2);box(dr,7.35,1.95,.14,dPurple,0,2.35,-34.0);for(let i=-2;i<=2;i++){box(dr,1.16,1.46,.16,dGlow,i*1.42,2.45,-33.87);box(dr,1.18,.07,.24,dGold,i*1.42,1.52,-33.66);}
 surfaceRing(dr,3.30,.065,dGlow,0,-25,.02);surfaceRing(dr,3.72,.048,dGold,0,-25,.02);
 putSign(dr,'FACILITY • CONTROL ROOM',5.3,.55,'#405d4c','#d8e2ac',0,3.7,-35.3);
 // Reduce mobile submission overhead without mixing ownership between
 // zones, without batching collider meshes or console beacons. Materials
 // group nearby static decor; all gameplay objects retain their identity.
 function batch(q){
  const excluded=new Set([...q.colliders.map(o=>o.mesh),...q.dynamic]);
  const groups=new Map();for(const o of [...q.root.children]){
   if(!o.isMesh||o.isInstancedMesh||!o.visible||o.children.length||excluded.has(o)||Array.isArray(o.material)||o.material.transparent||o.material.isMeshBasicMaterial||o.geometry.attributes.color)continue;
   const key=o.material.uuid+':'+o.castShadow+':'+o.receiveShadow+':'+Math.floor(o.position.x/18)+':'+Math.floor(o.position.z/18);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o);
  }
  for(const list of groups.values()){if(list.length<4)continue;const pp=[],nn=[],uu=[];for(const o of list){o.updateMatrix();const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrix);if(!geo.attributes.normal)geo.computeVertexNormals();const p=geo.attributes.position.array,n=geo.attributes.normal.array,u=geo.attributes.uv?.array;for(const v of p)pp.push(v);for(const v of n)nn.push(v);if(u){for(const v of u)uu.push(v);}else for(let k=0;k<p.length/3;k++)uu.push(0,0);geo.dispose();q.root.remove(o);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(uu,2));g.computeBoundingSphere();const o=new T.Mesh(g,list[0].material);o.castShadow=list[0].castShadow;o.receiveShadow=list[0].receiveShadow;q.root.add(o);}
 }
 for(const q of [baxter,attilan,ship,doom])batch(q);
 return {baxter,attilan,ship,doom};
}
