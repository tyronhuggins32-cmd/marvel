import {CORE_MASSES240,OUTER_MASSES240,roofSpec240,roofShell240,roofGables240,roofHeight240} from './residence-shape240.js?v=265';
// Model and ownership are rebuilt in the existing lot, without changing
// the door's interaction point on the avenue or replacing the room layout.
export function rebuildResidenceMass240(T,home,style,i,{scene,oldChildren,records,box,architectureMat,detailMesh,architecturalBox,residenceArt,roads=[]}){
 const preset=CORE_MASSES240[i%5],s=home.side,{x,z}=home,Y=preset.yScale,wallH=3.4*Y;
 // Wider forms are trimmed only on tight street-edge parcels.
 let S=preset.zScale;for(const r of roads)if(Math.abs(x-r.x)<(6.64+r.w)/2-.03){const clear=Math.abs(z-r.z)-r.d/2;if(clear>2.55)S=Math.min(S,(clear+.018)/3.03);}S=Math.max(.86,S);
 const walls=new Set(home.walls.map(q=>q.mesh)),wallRecords=new Set(home.walls);
 // Apply a genuine affine shell width and wall-height change. Room contents
 // and doorway remain attached; each existing physical record is transformed.
 for(const o of scene.children){
  if(oldChildren.has(o)||o===home.roof)continue;
  o.position.z=z+(o.position.z-z)*S;o.scale.z*=S;
  if(walls.has(o)||o===home.decor||o===home.door){o.position.y*=Y;o.scale.y*=Y;}
 }
 for(const o of records){o.z=z+(o.z-z)*S;o.d*=S;if(wallRecords.has(o))o.h*=Y;}
 home.bounds.minZ=z-3.03*S;home.bounds.maxZ=z+3.03*S;
 home.houseMass240={name:preset.name,zScale:S,wallHeight:wallH,kind:i%5};
 home.style=preset.name;
 const roof=home.roof,oldDeco=home.decor;
 // The previous porch silhouette is removed, not hidden behind a new layer.
 for(const o of [...oldDeco.children])if(o.position.x*s>3.66)oldDeco.remove(o);
 roof.clear();roof.position.set(x,wallH,z);roof.scale.set(1,1,1);
 const roofMat=residenceArt.material(style.roof,'shingle').clone();roofMat.side=T.DoubleSide;
 const wallMat=residenceArt.material(style.wall,style.kind==='wood'?'timber':style.kind==='stone'?'stone':style.kind);
 const trim=residenceArt.material(style.trim,'wood'),stone=residenceArt.material(0xa59b86,'stone'),foundation=residenceArt.material(0x908878,'stone'),wood=residenceArt.material(0xb39a77,'wood'),dark=residenceArt.material(0x58564f),iron=residenceArt.material(0x555a59,'metal'),glass=residenceArt.material(0x9eb4b7,'glass');
 const mass=new T.Group();mass.name='Original residence structural additions';mass.position.set(x,0,z);scene.add(mass);home.massRoot240=mass;
 const put=(root,w,h,d,m,X,Y,Z,name='')=>{const q=detailMesh(root,architecturalBox(w,h,d),m,X,Y,Z);q.name=name||q.name;q.castShadow=false;return q;};
 const beam=(root,a,b,sz,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),delta=B.clone().sub(A),mid=A.clone().add(B).multiplyScalar(.5),q=put(root,sz,delta.length(),sz,m,mid.x,mid.y,mid.z);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return q;};
 const roofW=7.18+(i%5===2?.16:0),roofD=(6.06*S)+.74+(i%5===2?.26:0);
 const spec=roofSpec240({x,z,w:roofW,d:roofD,base:wallH,rise:preset.rise,mode:preset.mode,side:s});
 home.roofSpec240=spec;home.extraRoofSpecs240=[];
 function addRoof(spec,material,name){
  const root=new T.Group();root.name=name;root.position.set(spec.x-x,spec.base-wallH,spec.z-z);roof.add(root);
  const top=detailMesh(root,roofShell240(T,spec),material,0,0,0);top.name='Sculpted physical roof shell';top.castShadow=true;
  const gable=roofGables240(T,spec,.17);if(gable.attributes.position.count){const q=detailMesh(root,gable,wallMat,0,0,0);q.name='Modeled gable wall';q.material=q.material.clone();q.material.side=T.DoubleSide;q.castShadow=true;}
  // Milled eave beams follow every actual perimeter segment, including
  // gable and hip transitions. Visible roof thickness is below walkable top.
  const pos=[],norm=[],uv=[],n=spec.n;
  const trimSegment=(a,b)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),g=new T.BoxGeometry(.12,v.length(),.12).toNonIndexed();g.applyQuaternion(q);const mid=A.add(B).multiplyScalar(.5);g.translate(mid.x,mid.y,mid.z);for(const [arr,attr] of [[pos,'position'],[norm,'normal'],[uv,'uv']])for(const k of g.attributes[attr].array)arr.push(k);g.dispose();};
  for(const sign of [-1,1])for(let k=0;k<n;k++){
   const a=(k/n-.5)*spec.d,b=((k+1)/n-.5)*spec.d,xx=sign*spec.w/2;
   trimSegment([xx,roofHeight240(spec,xx,a)-.065,a],[xx,roofHeight240(spec,xx,b)-.065,b]);
   const c=(k/n-.5)*spec.w,d=((k+1)/n-.5)*spec.w,zz=sign*spec.d/2;
   trimSegment([c,roofHeight240(spec,c,zz)-.065,zz],[d,roofHeight240(spec,d,zz)-.065,zz]);
  }
  const fascia=new T.BufferGeometry();fascia.setAttribute('position',new T.Float32BufferAttribute(pos,3));fascia.setAttribute('normal',new T.Float32BufferAttribute(norm,3));fascia.setAttribute('uv',new T.Float32BufferAttribute(uv,2));detailMesh(root,fascia,trim,0,0,0).name='Continuous milled fascia';
  return root;
 }
 const main=addRoof(spec,roofMat,'Individually designed main roof');
 // Eave gutter and front-end attic fenestration follow the new geometry.
 for(const q of [-1,1]){const zz=q*roofD/2;const a=roofHeight240(spec,-roofW*.40,zz),b=roofHeight240(spec,roofW*.40,zz);if(Math.max(a,b)<.25)put(main,roofW-.12,.08,.15,iron,0,-.11,zz);}
 const gx=s*roofW*.475,localH=roofHeight240(spec,gx,0);
 if(localH>.72&&i%5!==2){
  const winH=Math.min(.95,localH-.33),winY=winH*.55+.19;
  put(main,.12,winH+.18,1.12,trim,gx,winY,0,'Attic window casing');
  put(main,.045,winH,.91,glass,gx+s*.10,winY,0);
  put(main,.065,winH,.054,dark,gx+s*.13,winY,0);
  put(main,.065,.05,.91,dark,gx+s*.13,winY,0);
  if(i%5===3)for(const q of [-1,1])beam(main,[gx,.13,q*roofD*.38],[gx,Math.max(.32,localH*.77),q*.54],.095,wood);
 }
 // Taller hipped Colonial owns a real projecting front dormer. Its
 // roof and enclosure are represented by an additional roof record.
 if(i%5===1){
  const dx=s*roofW*.23,local=roofHeight240(spec,dx,0),dw=1.52,dd=1.74,topY=wallH+local+.74;
  const low=Math.min(...[-1,1].flatMap(a=>[-1,1].map(b=>roofHeight240(spec,dx+a*dw*.5,b*dd*.5))));
  const base=wallH+low-.20,dh=topY-base;
  const dormer=roofSpec240({x:x+dx,z,w:dw+.22,d:dd+.25,base:base+dh,rise:.72,mode:'gableX',side:s,filled:true});
  put(main,dw,dh,dd,wallMat,dx,base-wallH+dh/2,0,'Dormer enclosure');
  put(main,.10,.62,1.05,trim,dx+s*(dw/2+.02),topY-wallH-.43,0);put(main,.05,.47,.87,glass,dx+s*(dw/2+.09),topY-wallH-.43,0);
  addRoof(dormer,roofMat,'Projecting dormer roof');home.extraRoofSpecs240.push({...dormer,baseBottom:base});
 }
 if(i%5!==2){
  const cx=-s*1.55,cz=(i%2?.93:-.96)*S,y=roofHeight240(spec,cx,cz),ch=i%5===3?1.65:1.10;
  put(main,.64,ch,.66,residenceArt.material(0x92715e,'brick'),cx,y+ch/2-.1,cz,'Masonry chimney stack');
  put(main,.77,.11,.80,foundation,cx,y+ch-.04,cz);for(const a of [-1,1])put(main,.19,.19,.20,dark,cx+a*.15,y+ch+.11,cz);
 }
 // Authentic entry architecture and a separate modeled porch roof.
 const types=[
  {width:5.38,depth:1.55,base:2.49,rise:.87,mode:'gableX',columns:3,material:wood},
  {width:2.75,depth:1.37,base:2.46,rise:.62,mode:'gableX',columns:2,material:stone},
  {width:5.82,depth:1.60,base:2.43,rise:.35,mode:'shedX',columns:3,material:wood},
  {width:2.90,depth:1.49,base:2.43,rise:1.26,mode:'gableX',columns:2,material:wood},
  {width:3.20,depth:1.40,base:2.47,rise:.56,mode:'hip',columns:2,material:stone}
 ][i%5];
 const width=Math.min(6.12,types.width*S),depth=types.depth,px=s*(3.22+depth/2),end=s*(3.22+depth),pBase=Math.min(types.base*Y,wallH-.22);
 const porch=roofSpec240({x:x+px,z,w:depth+.24,d:width+.22,base:pBase,rise:types.rise,mode:types.mode,side:s});
 addRoof(porch,roofMat,'Architectural entry canopy');home.extraRoofSpecs240.push(porch);
 put(mass,depth,.12,width,foundation,px,.06,0,'Stone porch base');
 put(mass,depth-.035,.055,width-.04,types.material,px,.147,0,'Porch deck');
 for(let k=0;k<2;k++)put(mass,.35,.075,2.16+k*.20,foundation,end+s*(.16+k*.30),.070-k*.022,0,'Entry step');
 for(const q of [-1,1]){
  const zz=q*(width*.5-.22),postX=end-s*.12;
  const ground=.18,postH=pBase-ground,baseMat=(i%5===3?wood:stone);
  put(mass,.43,.48,.43,baseMat,postX,.40,zz,'Column foot');
  put(mass,i%5===1?.27:.19,postH-.46,i%5===1?.27:.19,i%5===3?dark:trim,postX,.66+(postH-.46)/2,zz,'Supporting column');
  put(mass,.37,.115,.37,trim,postX,pBase-.09,zz,'Column capital');
  // Small solid post envelopes remain in the same owned lot. Keep the
  // walking aisle clear, with the true entry door unchanged.
  const col=box(x+postX,z+zz,.36,.36,pBase,0x8b8070);col.visible=false;col.name='Residence porch column support';
  if(i%5===0||i%5===2){put(mass,.095,.095,width*.22,trim,end-s*.18,.77,zz*.68);for(let k=0;k<3;k++)put(mass,.045,.53,.045,trim,end-s*.18,.43,zz*.68+(k-1)*width*.075);}
  if(i%5===3)beam(mass,[postX,pBase-.57,zz],[postX,pBase-.07,zz*.55],.14,dark);
  put(mass,.18,.32,.18,iron,s*3.44,2.02*Y,q*1.22);put(mass,.12,.20,.14,residenceArt.material(0xe3c988),s*3.55,2.02*Y,q*1.22);
 }
 if(i%5===1){put(mass,.18,.24,width+.20,trim,end+s*.05,pBase-.12,0);put(mass,.16,.07,width+.27,stone,end+s*.13,pBase-.28,0);}
 // Varied physical front projections: a bay window or masonry vestibule
 // on the outer side of the entrance, without replacing the room doorway.
 if(i%5===0||i%5===4){
  const wz=(i%5===0?-1:1)*1.92*S,bw=1.65*S,bx=s*3.56;
  const col=box(x+bx,z+wz,.66,bw,2.43,style.wall);col.visible=false;col.name='Residence bay-window envelope';
  put(mass,.64,.35,bw,stone,bx,.44,wz,'Projecting bay foundation');
  put(mass,.66,.75,bw,wallMat,bx,.86,wz,'Bay-window apron');
  put(mass,.10,1.14,bw-.22,trim,bx+s*.34,1.67,wz,'Bay window casing');
  put(mass,.065,.96,bw-.40,glass,bx+s*.42,1.67,wz);
  for(const q of [-1,1]){put(mass,.075,1.0,.06,trim,bx+s*.46,1.67,wz+q*bw*.22);put(mass,.49,1.05,.09,trim,bx,1.67,wz+q*(bw*.49));put(mass,.43,.89,.05,glass,bx,1.67,wz+q*(bw*.53));}
  put(mass,.75,.18,bw+.17,trim,bx,2.29,wz,'Bay cornice');put(mass,.77,.075,bw+.18,roofMat,bx,2.42,wz);
 }
 // Wider lawn path and period mailbox within front lot, avoiding roadway.
 const pathStart=Math.abs(end)+.69,remain=Math.max(.20,5.90-pathStart);
 put(mass,remain,.038,1.60,stone,s*(pathStart+remain*.5),.026,0,'Garden path');
 put(mass,.09,.8,.09,dark,s*5.65,.41,-1.35);put(mass,.30,.29,.25,iron,s*5.65,.91,-1.35);
 for(const q of [-1,1]){
  put(mass,.62,.22,.96,foundation,s*4.72,.14,q*(width*.5+.39),'Garden planter');
  for(let k=-1;k<=1;k++){const bush=detailMesh(mass,new T.IcosahedronGeometry(.19,2),residenceArt.material([0x687d54,0x839267,0x58704b][k+1]),s*4.72,.39,q*(width*.5+.39)+k*.27);bush.scale.set(.85,.73,1);bush.castShadow=false;}
 }
}
// Streamed roof mass descriptors build the same new heightfields, with
// individual profile dimensions rather than an enlarged repeated cube.
export function appendOuterMass240(objects,home,wallColor,roofColor){
 const {id,x,z,w,d,h,style}=home,p=OUTER_MASSES240[style],spec=home.roofSpec240;
 const add=(type,X,Y,Z,W,H,D,color,surface)=>objects.push({type,x:x+X,y:Y,z:z+Z,w:W,h:H,d:D,color,rotation:0,surface,roofHome:id});
 add('massroof240_'+style,0,h+spec.rise/2,0,spec.w,spec.rise,spec.d,roofColor,'roof');
 if(style===0||style===3)add('massgable240_'+style,0,h+spec.rise/2,0,spec.w,spec.rise,spec.d,wallColor,style===3?'timber':'siding');
 const trim=0xd5c4a8,metal=0x69665f;
 for(const q of [-1,1]){
  add('box',q*spec.w*.5,h-.064,0,.15,.12,spec.d,trim,'timber');
  add('box',0,h-.064,q*spec.d*.5,spec.w,.12,.15,trim,'timber');
 }
 for(const q of [-1,1]){add('box',q*(spec.w*.5+.06),h-.16,0,.075,.08,spec.d+.08,metal);add('box',0,h-.15,q*(spec.d*.5+.06),spec.w+.08,.075,.075,metal);}
 const local=roofHeight240(spec,0,spec.d*.48);
 if(local>.55){const H=Math.min(1.12,local-.14);add('box',0,h+H*.54,spec.d*.47,1.18,H+.16,.12,trim,'timber');add('box',0,h+H*.54,spec.d*.49,.96,H,.045,0x7896a0,'glass');add('box',0,h+H*.54,spec.d*.50,.055,H,.04,trim,'timber');}
 if(style===2){add('box',w*.24,h+.31,-d*.17,.46,.20,.52,metal,'metal');add('box',w*.24,h+.43,-d*.17,.54,.065,.59,trim,'metal');}
 if(style!==2){
  const cx=w*.27,cz=-d*.16,y=h+roofHeight240(spec,cx,cz),height=style===3?1.1:1.33;
  add('box',cx,y+height*.5-.10,cz,.62,height,.66,0x937461,'brick');add('box',cx,y+height-.04,cz,.76,.12,.78,metal,'stone');add('box',cx,y+height+.09,cz,.42,.16,.44,metal,'stone');
 }
}
