// Original residential art direction: quiet mid-century American streets.
// All new art is parented to the existing roof/decor roots. The wall, door,
// interior, lot and structural collision registry remain authoritative.
const PALETTES=[
 {clad:0xc8c2ac,trim:0xf3e4cd,roof:0x5a5352,base:0xaa9e89,accent:0x536968,door:0x865738},
 {clad:0xa16e5b,trim:0xdfccb1,roof:0x545c65,base:0xa39a89,accent:0x475c58,door:0x6c4935},
 {clad:0xd8cfba,trim:0xe6dfc8,roof:0x666f6f,base:0x9f9b88,accent:0x63817a,door:0x6e7b65},
 {clad:0xd4bc98,trim:0xe4d3b7,roof:0x665855,base:0xaaa28d,accent:0x675744,door:0x785644},
 {clad:0xaca99b,trim:0xe6ddc7,roof:0x4d5c63,base:0x94948a,accent:0x6a6657,door:0x75614b}
];
const rng=(seed)=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function newTexture(T,kind,bump=false){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');if(!x)return null;
 const r=rng(18249+kind.length*711+(bump?31:0)),W=512;
 const fill=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 const gray=v=>'rgb('+v+','+v+','+v+')';
 const line=(a,b,w,h,col)=>fill(a,b,w,h,col);
 function textureGrain(n,alpha){for(let j=0;j<n;j++){const v=r()>.5?255:0;x.fillStyle='rgba('+v+','+v+','+v+','+alpha*r()+')';x.fillRect(r()*W,r()*W,.5+r()*3,.5+r()*2);}}
 if(kind==='brick'||kind==='stone'){
  const stone=kind==='stone',cols=stone?8:9,rows=stone?8:23,step=512/cols,hh=512/rows;
  fill(0,0,W,W,bump?'#525252':stone?'#b4ada1':'#c2b9ac');
  for(let row=0;row<rows;row++)for(let col=-1;col<=cols;col++){
   const a=col*step+(row%2?step*.5:0),b=row*hh,v=Math.floor(190+r()*43);
   fill(a+1.5,b+1.5,step-3,hh-3,bump?gray(215+Math.floor(r()*20)):gray(v));
   line(a+2,b+2,step-4,.9,'rgba(255,255,255,.19)');line(a+2,b+hh-3,step-4,1,'rgba(0,0,0,.20)');
   for(let k=0;k<8;k++)fill(a+3+r()*(step-6),b+3+r()*Math.max(1,hh-6),.6+r()*3,.5+r()*1.1,'rgba(50,35,24,.055)');
  }
 }else if(kind==='siding'||kind==='timber'){
  const step=kind==='siding'?512/13:512/14;fill(0,0,W,W,'#d5d0c7');
  for(let i=0;i<Math.round(W/step);i++){
   const y=i*step;const g=x.createLinearGradient(0,y,0,y+step);g.addColorStop(0,bump?'#9a9a9a':'#dcdad3');g.addColorStop(.10,bump?'#eeeeee':'#efede8');g.addColorStop(.80,bump?'#d8d8d8':'#dbd8d1');g.addColorStop(.94,bump?'#6c6c6c':'#b6b1a6');g.addColorStop(1,bump?'#3f3f3f':'#958d82');
   fill(0,y,W,step,g);for(let j=0;j<30;j++)fill(r()*W,y+4+r()*(step-9),3+r()*26,.5+r()*.5,'rgba(54,40,22,.055)');
   if(kind==='timber'){for(let j=-1;j<5;j++)fill(j*117+(i%2)*57,y+2,1.4,step-7,'rgba(50,42,34,.21)');}
  }
 }else if(kind==='shingle'){
  const step=512/8,hh=512/16;fill(0,0,W,W,bump?'#454545':'#77736e');
  for(let i=0;i<16;i++)for(let j=-1;j<9;j++){const a=j*step+(i%2?step*.5:0),y=i*hh,v=Math.floor(165+r()*48);
   fill(a+.6,y+.5,step-1.2,hh-1.5,bump?'#eeeeee':gray(v));fill(a+1,y+1,step-2,1.1,'rgba(255,255,255,.19)');fill(a+1,y+hh-3,step-2,2,'rgba(0,0,0,.27)');
  }
  textureGrain(6500,.19);
 }else if(kind==='wood'){
  fill(0,0,W,W,bump?'#bbbbbb':'#d8cbbc');
  for(let i=0;i<1850;i++){const v=r()>.5?0:255;fill(r()*W,r()*W,1+r()*1.7,6+r()*68,'rgba('+v+','+v+','+v+','+r()*.15+')');}
 }else if(kind==='glass'){
  // Reproduced street glazing as subdued sky gradient, not a flat blue panel.
  const g=x.createLinearGradient(0,0,280,W);g.addColorStop(0,'#afc5c8');g.addColorStop(.35,'#75969b');g.addColorStop(.68,'#516c75');g.addColorStop(1,'#33454a');fill(0,0,W,W,g);
  x.fillStyle='rgba(228,236,219,.34)';x.beginPath();x.moveTo(0,35);x.lineTo(510,0);x.lineTo(510,58);x.lineTo(0,178);x.closePath();x.fill();
  for(let y=15;y<512;y+=25)fill(25,y,462,2,'rgba(190,192,165,.10)');
 }else{fill(0,0,W,W,bump?'#c2c2c2':'#d7d4cf');}
 textureGrain(kind==='shingle'?3000:4400,bump?.12:.075);
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(!bump)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function createResidenceArt237(T){
 const mats=new Map(),tex=new Map();
 const map=(kind,bump=false)=>{const id=kind+':'+bump;if(!tex.has(id))tex.set(id,newTexture(T,kind,bump));return tex.get(id)};
 const material=(color,kind='flat')=>{
  const id=color+':'+kind;if(mats.has(id))return mats.get(id);
  const textured=kind!=='flat'&&kind!=='metal',glass=kind==='glass';
  const m=new T.MeshStandardMaterial({color,roughness:glass?.32:kind==='metal'?.49:.82,metalness:glass?.14:kind==='metal'?.31:0});
  if(textured){m.map=map(kind);if(!glass){m.bumpMap=map(kind,true);m.bumpScale=kind==='stone'?.018:kind==='brick'?.009:kind==='shingle'?.012:.005;}m.needsUpdate=true;}
  mats.set(id,m);return m;
 };
 return {material};
}
function addQuad(p,uv,a,b,c,d,texcoords){const ar=[a,b,c,d];for(const i of [0,1,2,0,2,3]){p.push(...ar[i]);uv.push(...texcoords[i]);}}
function geom(T,p,uv){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();g.computeBoundingSphere();return g;}
function profileFor(kind){return kind===3?[[-3.44,-.04],[-2.35,.98],[0,1.48],[2.35,.98],[3.44,-.04]]:[[-3.44,-.04],[-1.72,.72],[0,1.48],[1.72,.72],[3.44,-.04]];}
function properRoof(T,cross){const shell=[],uv=[];let running=0;for(let k=1;k<cross.length;k++){const [a,y]=cross[k-1],[b,Y]=cross[k],len=Math.hypot(b-a,Y-y);addQuad(shell,uv,[-3.62,y,a],[-3.62,Y,b],[3.62,Y,b],[3.62,y,a],[[0,running/1.8],[0,(running+len)/1.8],[7.24/1.8,(running+len)/1.8],[7.24/1.8,running/1.8]]);running+=len;}return geom(T,shell,uv);}
export function rebuildCoreResidence237(T,home,style,i,{architectureMat,architecturalBox,detailMesh,residenceArt}){
 const kind=i%5,p=PALETTES[kind],roof=home.roof,deco=home.decor,s=home.side;
 // Existing interior decor, true door pivots, wall cutouts/collision, and
 // 2.21 roof physics tags are not rebuilt. This is a fresh visible envelope.
 roof.clear();deco.clear();
 const M=(c,k)=>residenceArt.material(c,k),trim=M(p.trim,'wood'),wall=M(p.clad,kind===0?'siding':kind===1?'brick':kind===2?'plaster':kind===3?'timber':'stone'),shingle=M(p.roof,'shingle'),foundation=M(p.base,'stone'),accent=M(p.accent,'wood'),dark=M(0x514c43),brass=M(0xb7a06d,'metal'),iron=M(0x535957,'metal'),glass=M(0xa3c1c3,'glass');
 const put=(g,w,h,d,m,x,y,z,name='')=>{const a=detailMesh(g,architecturalBox(w,h,d),m,x,y,z);if(name)a.name=name;return a};
 const beam=(g,a,b,size,mat)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),mid=A.clone().add(B).multiplyScalar(.5);const o=put(g,size,v.length(),size,mat,mid.x,mid.y,mid.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;};
 const front=(u,y,w,h,dep,mat,o=.13)=>put(deco,dep,h,w,mat,s*(3.2+o),y,u);
 const cross=profileFor(kind);const shellMat=shingle.clone();shellMat.side=T.DoubleSide;
 const shell=detailMesh(roof,properRoof(T,cross),shellMat,0,0,0);shell.name='Continuous shingled roof shell';shell.castShadow=true;
 // Roof pitch and exact contact surfaces are untouched. Layered rake
 // boards, soffits, gutter and ridge tiles form a real thickness.
 for(const f of [-1,1]){
  for(let k=1;k<cross.length;k++){
   const [a,y]=cross[k-1],[b,Y]=cross[k],l=Math.hypot(b-a,Y-y),q=put(roof,.14,.14,l+.045,trim,f*3.56,(y+Y)/2-.045,(a+b)/2);q.rotation.x=-Math.atan2(Y-y,b-a);
   const lower=put(roof,.085,.075,l+.045,dark,f*3.47,(y+Y)/2-.12,(a+b)/2);lower.rotation.x=q.rotation.x;
  }
  const capP=[],capUV=[];
  for(let k=1;k<cross.length;k++){const [a,y]=cross[k-1],[b,Y]=cross[k],A=[f*3.31,-.08,a],B=[f*3.31,-.08,b],C=[f*3.31,Y-.004,b],D=[f*3.31,y-.004,a],uv=[[a/2,0],[b/2,0],[b/2,Y/2],[a/2,y/2]];
   if(f>0)addQuad(capP,capUV,A,D,C,B,[uv[0],uv[3],uv[2],uv[1]]);else addQuad(capP,capUV,A,B,C,D,uv);
  }
  const o=detailMesh(roof,geom(T,capP,capUV),wall,0,0,0);o.name='Clad roof endcap';
  put(roof,.20,.105,6.83,trim,f*3.38,-.065,0);
  if(f===1)for(const side of [-1,1]){put(roof,7.22,.10,.18,trim,0,-.105,side*3.40);put(roof,7.25,.09,.12,iron,0,-.17,side*3.46);}
  if(kind===3){ // Tudor/half-timber gable, decorative slender braces.
   put(roof,.09,1.45,.13,accent,f*3.37,.70,0);
   for(const q of [-1,1])for(let k=1;k<=3;k++){const z=q*k*.72,top=k===3?.98:.90+(.72*(3-k))/3;beam(roof,[f*3.37,.05,z],[f*3.37,top-.18,z],.11,accent);}
   for(const q of [-1,1])beam(roof,[f*3.37,.13,q*1.6],[f*3.37,1.11,q*.46],.115,accent);
  }else if(kind===1){put(roof,.13,.44,1.02,foundation,f*3.36,.54,0);put(roof,.145,.27,.78,dark,f*3.40,.54,0);for(let k=0;k<4;k++)put(roof,.16,.027,.76,trim,f*3.42,.43+k*.07,0);}
  else{put(roof,.13,.46,kind===2?1.36:.86,trim,f*3.37,.54,0);put(roof,.15,.30,kind===2?1.12:.65,dark,f*3.43,.54,0);for(let k=0;k<5;k++)put(roof,.16,.021,kind===2?1.10:.63,accent,f*3.45,.42+.06*k,0);}
 }
 // Segmented ridge caps and their shadow seam. Built very close to
 // the existing walkable top; decorative material, not extra obstacles.
 for(let j=0;j<18;j++)put(roof,.405,.055,.19,shingle,-3.615+(j+.5)*.402,1.468,0);
 if(kind!==2){const cx=kind===1?-1.74:1.64,cz=-.90,chimney=M(kind===4?0x979187:0xa77e65,kind===4?'stone':'brick');
  put(roof,.59,1.11,.63,chimney,cx,1.39,cz);put(roof,.70,.11,.74,foundation,cx,1.96,cz);put(roof,.48,.05,.49,dark,cx,2.025,cz);
  for(const a of [-1,1])put(roof,.18,.19,.19,M(0x756557,'stone'),cx+a*.14,2.13,cz);
 }
 // Keep the actual wall holes and interior wallpaper geometry intact.
 for(const w of home.walls||[]){if(w.mesh?.isMesh)w.mesh.material=wall;}
 const doorLeaf=home.door?.children?.[0];if(doorLeaf?.isMesh)doorLeaf.material=M(p.door,'wood');
 // Plinth/course lines and weatherboard corner detailing wrap all sides.
 // Preserve the original timber interior floor height/material; raised
 // stone plinth is exterior and cannot cover the room floor.
 put(deco,6.54,.12,5.95,foundation,0,-.025,0);
 put(deco,6.25,.045,5.65,architectureMat(0xb39069,'wood'),0,.054,0);
 for(const f of [-1,1]){
  if(f===s){for(const e of [-1,1]){put(deco,.15,.35,2.00,foundation,f*3.26,.20,e*2.055);put(deco,.14,.065,2.00,trim,f*3.31,.40,e*2.055);}}
  else {put(deco,.15,.35,6.11,foundation,f*3.26,.20,0);put(deco,.14,.065,6.08,trim,f*3.31,.40,0);}
  put(deco,6.55,.35,.12,foundation,0,.20,f*2.98);put(deco,6.64,.065,.14,trim,0,.40,f*3.02);
  for(const e of [-1,1]){put(deco,.17,2.93,.17,trim,f*3.26,1.91,e*2.91);put(deco,.11,2.88,.25,trim,f*3.32,1.91,e*2.87);}
  const pipe=detailMesh(deco,new T.CylinderGeometry(.043,.044,3.03,8),iron,f*3.34,1.77,f*2.82);pipe.name='Eaves downpipe';
  put(deco,.18,.095,.12,iron,f*3.34,.27,f*2.82);
 }
 // Lintel covers the non-interactive wall above the EXISTING hinged door.
 front(0,2.79,1.90,1.17,.29,wall,.0);
 for(const z of [-.99,.99]){front(z,1.11,.135,2.22,.22,trim,.115);front(z,1.11,.044,2.13,.12,accent,.24);}
 front(0,2.22,2.11,.13,.30,trim,.16);front(0,2.29,2.13,.055,.21,dark,.15);
 // Full-depth porch assemblies. Steps remain shallow walkable geometry;
 // posts sit outside the 1.8m entrance. No fabricated collision record.
 const deckWidth=kind===0||kind===2?5.56:kind===3?3.86:3.22;
 const deckDepth=kind===1?1.34:kind===2?1.61:1.88;
 put(deco,deckDepth,.13,deckWidth,foundation,s*(3.34+deckDepth*.5),.065,0);
 put(deco,deckDepth-.04,.052,deckWidth-.05,kind===0||kind===3?M(0x9b7f5b,'timber'):foundation,s*(3.34+deckDepth*.5),.144,0);
 for(let j=0;j<2;j++)put(deco,.42,.075,2.4+j*.14,foundation,s*(3.34+deckDepth+.14+j*.33),.071-j*.025,0);
 const endX=3.34+deckDepth-.09,postZ=deckWidth/2-.24;
 if(kind===0||kind===2){
  // Craftsman/ranch: long covered gallery and tapered pillars on stone
  // pedestals. Low pitch preserves a full-height visible front gable.
  const sh=put(deco,deckDepth+.16,.095,deckWidth+.27,shingle,s*(3.30+deckDepth/2),2.78,0);sh.rotation.z=-s*.15;
  const fascia=put(deco,.13,.185,deckWidth+.31,trim,s*(endX+.20),2.57,0);
  put(deco,.065,.06,deckWidth+.27,dark,s*(endX+.275),2.48,0);
  for(const z of [-postZ,postZ]){put(deco,.36,.62,.36,foundation,s*endX,.44,z);const post=detailMesh(deco,new T.CylinderGeometry(.092,.123,1.76,4,1,false),trim,s*endX,1.63,z);post.rotation.y=Math.PI/4;put(deco,.30,.12,.30,trim,s*endX,2.48,z);put(deco,.30,.10,.30,foundation,s*endX,.80,z);}
  if(kind===0){for(const z of [-postZ,postZ]){beam(deco,[s*endX,2.18,z],[s*(endX-.44),2.57,z],.105,accent);}}
 }else if(kind===1||kind===4){
  // Brick/stone cottages: pronounced masonry doorway and compact slate hood.
  const hood=put(deco,deckDepth+.16,.10,deckWidth+.26,shingle,s*(3.34+deckDepth/2),2.75,0);hood.rotation.z=-s*.18;
  put(deco,.15,.19,deckWidth+.31,foundation,s*(endX+.16),2.57,0);
  for(const z of [-postZ,postZ]){put(deco,.34,.55,.34,foundation,s*endX,.42,z);put(deco,.25,1.67,.25,kind===1?trim:foundation,s*endX,1.55,z);put(deco,.36,.12,.36,foundation,s*endX,2.45,z);}
  // Real radial voussoirs read as cut stone around the actual opening.
  for(let j=0;j<11;j++){const a=Math.PI*j/10,stone=front(.99*Math.cos(a),2.12+.43*Math.sin(a),.21,.17,.22,foundation,.22);stone.rotation.x=a-Math.PI/2;}
 }else{
  // Tudor: steep little gabled canopy with exposed king-post and braced posts.
  for(const f of [-1,1]){const slope=put(deco,deckDepth+.22,.11,2.08,shingle,s*(3.34+deckDepth/2),2.91,f*.91);slope.rotation.x=f*.40;const rake=put(deco,.14,.17,2.08,accent,s*(endX+.18),2.86,f*.91);rake.rotation.x=f*.40;}
  put(deco,deckDepth+.24,.075,.14,shingle,s*(3.34+deckDepth/2),3.30,0);
  put(deco,.11,.72,.115,accent,s*(endX+.19),2.86,0);
  for(const z of [-postZ,postZ]){put(deco,.32,.45,.32,foundation,s*endX,.34,z);put(deco,.17,2.11,.17,accent,s*endX,1.59,z);beam(deco,[s*endX,2.15,z],[s*endX,2.65,z*.69],.13,accent);}
 }
 // Art-directed window surrounds, no opaque pane over the real glass.
 for(const f of [-1,1]){
  const z=f*1.95;
  front(z,.91,1.52,.102,.26,foundation,.205);
  front(z,2.51,1.51,.12,.25,trim,.185);
  for(const off of [-.69,.69]){front(z+off,1.67,.105,1.44,.115,trim,.19);front(z+off,1.67,.037,1.39,.065,dark,.26);}
  if(kind===0||kind===3){for(const off of [-.83,.83]){front(z+off,1.67,.22,1.36,.075,accent,.24);for(let k=0;k<7;k++)front(z+off,1.10+k*.165,.18,.025,.095,trim,.26);}}
  if(kind===1||kind===4){for(let k=0;k<7;k++){const q=(k-3)*.20,a=front(z+q,2.49+.08*(1-q*q),.20,.17,.20,foundation,.21);a.rotation.x=(k-3)*.05;}}
  // Entry lanterns: opaline glass rather than black/orange bars.
  front(f*1.20,2.10,.19,.31,.12,iron,.21);front(f*1.20,2.10,.13,.22,.15,M(0xd4b986),.30);
  front(f*1.20,2.27,.21,.064,.17,iron,.29);front(f*1.20,1.93,.18,.060,.15,iron,.29);
 }
 // Coherent rear and side elevations: stone drip sills, projecting
 // headers and angled side shutters. Existing transparent openings stay clear.
 for(const side of [-1,1])for(const u of [-1.55,1.55]){
  put(deco,1.55,.092,.24,foundation,u,.89,side*3.035);put(deco,1.54,.09,.19,trim,u,2.49,side*3.045);
  if(kind===0||kind===3)for(const f of [-1,1]){put(deco,.21,1.37,.08,accent,u+f*.82,1.68,side*3.07);for(let j=0;j<5;j++)put(deco,.17,.022,.035,trim,u+f*.82,1.15+j*.255,side*3.125);}
 }
 for(const u of [-1.55,1.55]){put(deco,.24,.092,1.55,foundation,-s*3.43,.89,u);put(deco,.19,.09,1.54,trim,-s*3.44,2.49,u);}
 // Period address plaque and door furniture, not a floating generic sign.
 const plaque=front(-1.09,1.59,.19,.115,.08,brass,.23);plaque.name='Brass address plate';
 // Stepping stones, low planters and mailbox all stay in their owned lot
 // and off the central walking path. Existing outdoor simulation owns none.
 const pathDepth=Math.max(.5,5.95-(3.34+deckDepth));put(deco,pathDepth,.035,1.68,foundation,s*(5.95-pathDepth*.5),.034,0);
 for(const f of [-1,1]){
  put(deco,.72,.27,1.06,M(0x94705b,'brick'),s*4.20,.15,f*(deckWidth*.5+.27));put(deco,.73,.05,1.07,foundation,s*4.20,.30,f*(deckWidth*.5+.27));
  for(let k=0;k<3;k++){const leaf=detailMesh(deco,new T.IcosahedronGeometry(.21,1),M([0x738052,0x566b4d,0x819064][k]),s*4.20,.43,f*(deckWidth*.5+.27)+(k-1)*.29);leaf.scale.set(.78,.73,1);}
 }
 put(deco,.085,.83,.085,accent,s*5.63,.44,-1.60);put(deco,.33,.28,.25,iron,s*5.63,.99,-1.60);put(deco,.34,.056,.26,trim,s*5.63,1.15,-1.60);
 // Porch canopy moves with the existing roof cutaway so the enlarged
 // gallery cannot obscure a player after entering. Preserve local/world
 // transforms; never remove the supporting posts, doors or threshold.
 for(const o of [...deco.children])if(o.position.x*s>3.52&&o.position.y>2.43){o.position.y-=3.4;roof.add(o);}
 home.decor.userData.residenceArt237=kind+1;home.roof.userData.residenceArt237=kind+1;
}
// Streamed residences use the same architectural language while retaining
// descriptor-based instancing. No random calls, positions or solids change.
export function appendOuterResidence237(objects,home){
 const {id,x,z,w,d,h,style}=home,barn=style===3,colors=PALETTES[[0,1,2,3][style]],frontZ=d/2,doorH=barn?3.15:2.85;
 const cladding=['siding','brick','plaster','timber'][style],facade=colors.trim,stone=colors.base,accent=colors.accent,roof=colors.roof;
 const add=(type,X,Y,Z,W,H,D,color,surface,owner,rotation=0)=>{
  const q={type,x:x+X,y:Y,z:z+Z,w:W,h:H,d:D,color,rotation};
  if(surface)q.surface=surface;if(owner==='front')q.frontHome=id;else if(owner==='roof')q.roofHome=id;objects.push(q);return q;
 };
 const b=(X,Y,Z,W,H,D,col,surface,owner)=>add('box',X,Y,Z,W,H,D,col,surface,owner);
 const front=(X,Y,Z,W,H,D,col,surface)=>b(X,Y,Z,W,H,D,col,surface,'front');
 const r=(X,Y,Z,W,H,D,col,surface)=>b(X,Y,Z,W,H,D,col,surface,'roof');
 const sash=0xbdb7a2,glass=0x9ec0c4,shadow=0x534c43,metal=0x575c5a;
 // Volume and readable material break at foundation and eaves.
 for(const f of [-1,1]){
  b(f*(w/2+.05),.20,0,.12,.38,d+.12,stone,'stone');
  b(f*(w/2+.10),.415,0,.14,.065,d+.10,facade);
  if(f===1){const sw=(w-2.12)*.5;for(const e of [-1,1]){b(e*(1.06+sw/2),.20,d/2+.04,sw,.38,.12,stone,'stone','front');b(e*(1.06+sw/2),.415,d/2+.10,sw,.065,.14,facade,undefined,'front');}}
  else {b(0,.20,-d/2-.04,w,.38,.12,stone,'stone');b(0,.415,-d/2-.10,w+.02,.065,.14,facade);}
  for(const e of [-1,1]){
   b(f*(w/2+.065),h*.53,e*(d/2-.04),.17,h-.44,.22,facade,'timber',e===1?'front':undefined);
   add('cyl',f*(w/2+.10),h*.52,e*(d/2-.24),.083,h-.25,.083,metal,undefined,e===1?'front':undefined);
  }
  r(f*(w/2+.30),h-.10,0,.16,.17,d+.54,facade,'timber');
  r(f*(w/2+.36),h-.19,0,.09,.095,d+.64,metal);
  r(0,h-.10,f*(d/2+.29),w+.65,.15,.12,facade,'timber');
 }
 // The existing roof shell remains identical for RoofContact224. Slender
 // gable cladding plates, layered fascia, cap strip and paired chimney pots.
 if(style!==1){
  for(const f of [-1,1]){
   add(barn?'barnroof':'roof',0,h+.91,f*(d/2+.35),w+.40,1.82,.065,colors.clad,cladding,'roof');
   r(0,h+.55,f*(d/2+.40),barn?1.02:.80,.48,.12,facade,'timber');
   r(0,h+.55,f*(d/2+.48),barn?.79:.59,.32,.05,shadow);
   for(let j=0;j<4;j++)r(0,h+.43+.075*j,f*(d/2+.51),barn?.77:.57,.027,.04,facade);
  }
  r(0,h+1.88,0,.21,.065,d+.65,roof,'roof');
 }
 if(!barn){
  const X=w*.29;if(style!==2){r(X,h+1.29,-.75,.62,1.54,.68,0xa17864,'brick');r(X,h+2.04,-.75,.77,.11,.83,stone,'stone');r(X,h+2.13,-.75,.40,.11,.40,shadow);for(const f of [-1,1])r(X+f*.13,h+2.24,-.75,.18,.21,.19,stone,'stone');}
 }
 // Recess-style framed window modules with real narrow mullions and
 // drip edges; preserve the old side glazing anchor used in cutaway QA.
 for(const side of [-1,1]){
  for(const dx of [-w*.27,w*.27]){
   const owner=side===1?'front':undefined,y=1.93,zz=side*(d/2);
   if(!barn||side<0){
    if(!home.mass240)b(dx,y,zz+side*.035,1.38,1.44,.07,shadow,undefined,owner);
    b(dx,y,zz+side*.102,1.09,1.12,.044,glass,'glass',owner);
    for(const f of [-1,1]){
     b(dx+f*.638,y,zz+side*.078,.105,1.37,.13,facade,'timber',owner);
     b(dx,y+f*.64,zz+side*.08,1.35,.10,.14,facade,'timber',owner);
    }
    b(dx,y,zz+side*.147,.047,1.12,.045,sash,undefined,owner);b(dx,y-.09,zz+side*.147,1.09,.049,.045,sash,undefined,owner);
    b(dx,1.18,zz+side*.14,1.49,.12,.23,stone,'stone',owner);
    b(dx,2.68,zz+side*.12,1.49,.105,.20,facade,'timber',owner);
    if(style===0||style===2)for(const f of [-1,1]){b(dx+f*.80,y,zz+side*.09,.25,1.33,.10,accent,'timber',owner);for(let k=0;k<7;k++)b(dx+f*.80,1.38+k*.175,zz+side*.153,.19,.023,.029,facade,undefined,owner);}
   }else{b(dx,2.14,zz+side*.04,1.15,.88,.11,facade);b(dx,2.14,zz+side*.105,.94,.67,.05,glass,'glass');b(dx,2.14,zz+side*.14,.055,.70,.045,facade);}
  }
  for(const zz of [-d*.23,d*.23]){
   const xx=side*w/2;
   if(!home.mass240)b(xx+side*.025,1.93,zz,.09,1.43,1.37,shadow);
   b(xx+side*.082,1.93,zz,.032,1.18,1.10,glass,'glass');
   for(const f of [-1,1]){b(xx+side*.075,1.93,zz+f*.637,.13,1.42,.103,facade,'timber');b(xx+side*.083,1.93+f*.648,zz,.13,.105,1.37,facade,'timber');}
   b(xx+side*.116,1.93,zz,.048,1.16,.048,sash);
   b(xx+side*.116,1.84,zz,.048,.047,1.12,sash);
   b(xx+side*.15,1.18,zz,.24,.115,1.52,stone,'stone');b(xx+side*.13,2.69,zz,.20,.12,1.53,facade,'timber');
  }
 }
 // Existing open entry gap remains clear in every plan. A legible jamb,
 // roofed porch, side door leaf and shallow steps are visible only.
 for(const f of [-1,1])front(f*1.065,doorH*.50,frontZ+.09,.14,doorH,.17,facade,'timber');
 front(0,doorH+.04,frontZ+.13,2.28,.14,.18,facade,'timber');
 b(0,.06,frontZ+.65,barn?3:2.45,.12,1.30,stone,'stone');
 if(!barn){
  const deckW=style===1?3.21:style===2?5.62:4.95,depth=1.50;
  b(0,.10,frontZ+.90,deckW,.15,depth,stone,'stone');
  const top=home.mass240?Math.min(style===1?2.94:3.01,h-.42):(style===1?2.94:3.01);
  // Streamed descriptor rotations are yaw-only: a genuinely pitched
  // canopy uses roof geometery, not a slab rotated on the wrong axis.
  add(style===1?'hiproof':'roof',0,top+.16,frontZ+.85,deckW+.23,.58,depth+.30,roof,'roof','front');
  front(0,top-.15,frontZ+1.63,deckW+.27,.13,.17,facade,'timber');
  for(const f of [-1,1]){
   const X=f*(deckW/2-.26);
   front(X,.37,frontZ+1.48,.34,.53,.34,stone,'stone');
   front(X,.63+(top-.31-.63)/2,frontZ+1.48,.16,top-.31-.63,.16,facade,'timber');front(X,top-.28,frontZ+1.48,.29,.14,.29,facade);
   front(f*1.30,2.43,frontZ+.15,.19,.30,.14,metal);front(f*1.30,2.43,frontZ+.24,.13,.19,.13,0xd8be87);
  }
  front(1.19,doorH*.48,frontZ+.48,.10,doorH*.94,.86,colors.door,'timber');
  front(1.11,1.05,frontZ+.76,.085,.09,.085,0xbda977);
  b(0,.045,frontZ+2.42,2.14,.075,2.25,stone,'stone');
  for(const f of [-1,1]){b(f*(deckW/2+.13),.21,frontZ+.75,.64,.37,.62,0x956e54,'brick');for(let k=0;k<3;k++)add('leaf',f*(deckW/2+.13)+(k-1)*.14,.46,frontZ+.75,.32,.35,.33,[0x738055,0x59764d,0x8b925f][k]);}
 }else{
  // Packing barn: heavy timber portals and framed side bays.
  for(const f of [-1,1]){
   front(f*2.68,2.22,frontZ+.10,1.43,2.92,.10,accent,'timber');front(f*2.68,2.22,frontZ+.18,.13,2.92,.09,facade);
   front(f*2.68,1.40,frontZ+.18,1.42,.13,.09,facade);front(f*2.68,2.93,frontZ+.18,1.42,.13,.09,facade);
  }
  front(-1.35,doorH*.47,frontZ+.30,.12,doorH*.93,.70,colors.door,'timber');
 }
 // A true period silhouette for plaster, timber and brick, with a small
 // trim language that does not enlarge the original playing lot.
 if(style===1){front(0,h-.19,frontZ+.09,w+.10,.24,.23,stone,'stone');for(let k=0;k<10;k++)front((k-4.5)*.65,h-.39,frontZ+.11,.16,.17,.15,stone);}
 if(style===2){front(0,h-.29,frontZ+.075,w-.18,.10,.14,accent,'timber');for(const f of [-1,1])front(f*(w/2-.36),h-.42,frontZ+.13,.21,.38,.19,accent,'timber');}
 if(style===0){for(const f of [-1,1])r(f*1.29,h+.33,frontZ+.37,.09,.47,.09,facade,'timber');}
}
