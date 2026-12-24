// Residential visual assemblies only. Core homes keep their existing owned roots,
// collider records, door animation and roof envelope. No new world colliders.
export function refineResidence221(T,home,style,i,{architectureMat,architecturalBox,detailMesh}){
 const roof=home.roof,deco=home.decor,inside=home.indoor,s=home.side,kind=i%5;
 const trim=architectureMat(style.trim,'wood'),tile=architectureMat(style.roof,'shingle'),wall=architectureMat(style.wall,style.kind),shadow=architectureMat(0x453e39),wood=architectureMat(style.door,'wood');
 const put=(p,w,h,d,m,x,y,z)=>detailMesh(p,architecturalBox(w,h,d),m,x,y,z);
 const ridge=[[-3.44,-.04],[-1.72,.72],[0,1.48],[1.72,.72],[3.44,-.04]];
 const profiles=[ridge,[[-3.44,-.04],[-1.72,.72],[0,1.48],[1.72,.72],[3.44,-.04]],ridge,[[-3.44,-.04],[-2.35,.98],[0,1.48],[2.35,.98],[3.44,-.04]],ridge];
 const cross=profiles[kind];
 // Rebuild the shell as continuous pitched surfaces with properly spaced,
 // world-scale slates instead of extruded triangles painted as one flat block.
 roof.clear();
 const shell=new T.BufferGeometry(),p=[],uv=[];
 const addQuad=(a,b,c,d,uvs)=>{for(const j of [0,1,2,0,2,3]){p.push(...[a,b,c,d][j]);uv.push(...uvs[j]);}};
 for(let j=0;j<cross.length-1;j++){
  const [z1,y1]=cross[j],[z2,y2]=cross[j+1],len=Math.hypot(z2-z1,y2-y1);
  addQuad([-3.62,y1,z1],[-3.62,y2,z2],[3.62,y2,z2],[3.62,y1,z1],[[0,0],[0,len/2],[3.62,len/2],[3.62,0]]);
  for(const end of [-1,1]){const bar=put(roof,.145,.14,len+.06,trim,end*3.61,(y1+y2)/2-.045,(z1+z2)/2);bar.rotation.x=-Math.atan2(y2-y1,z2-z1);}
 }
 shell.setAttribute('position',new T.Float32BufferAttribute(p,3));shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shell.computeVertexNormals();shell.computeBoundingSphere();
 const shellMat=tile.clone();shellMat.side=T.DoubleSide;
 const m=detailMesh(roof,shell,shellMat,0,0,0);m.name='Continuous shingled roof shell';m.castShadow=true;
 for(const side of [-1,1]){
  const pts=[],tex=[];
  // Wall endcaps stop at the underside; each polygon has true siding scale.
  for(let j=0;j<cross.length-1;j++){
   const [z1,y1]=cross[j],[z2,y2]=cross[j+1];for(const [z,y] of [[z1,-.08],[z2,-.08],[z2,y2-.006],[z1,-.08],[z2,y2-.006],[z1,y1-.006]]){pts.push(side*3.31,y,z);tex.push(z/2,y/2);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.computeVertexNormals();
  if(side>0){const n=g.attributes.normal;for(let k=0;k<n.count;k++)n.setXYZ(k,-n.getX(k),-n.getY(k),-n.getZ(k));const a=g.attributes.position,u=g.attributes.uv;for(let k=0;k<a.count;k+=3){const v=[a.getX(k+1),a.getY(k+1),a.getZ(k+1)],t=[u.getX(k+1),u.getY(k+1)];a.setXYZ(k+1,a.getX(k+2),a.getY(k+2),a.getZ(k+2));u.setXY(k+1,u.getX(k+2),u.getY(k+2));a.setXYZ(k+2,...v);u.setXY(k+2,...t);}}
  const endcap=detailMesh(roof,g,wall,0,0,0);endcap.name="Clad roof endcap";
  put(roof,.14,.115,6.70,trim,side*3.37,.015,0);
  if(side===1)for(const end of [-1,1]){
   put(roof,7.20,.12,.17,trim,0,-.13,end*3.38);
   put(roof,7.22,.09,.10,shadow,0,-.168,end*3.48);
  }
  if(kind===3){for(let j=-2;j<=2;j++){const z=j*.81,h=.95-Math.abs(j)*.19;put(roof,.065,h,.085,wood,side*3.36,h/2+.08,z);}}
  else{
   // Recessed louver vent with real slats.
   const frame=put(roof,.14,.46,kind===2?1.22:.67,trim,side*3.37,kind===2?.46:.72,0);
   put(frame,.08,.31,kind===2?1.04:.49,shadow,side*.075,0,0);
   for(let j=0;j<4;j++)put(frame,.085,.038,kind===2?1.03:.48,wood,side*.12,-.112+j*.075,0);
  }
 }
 put(roof,7.32,.145,.25,tile,0,cross[2][1]+.025,0);
 if(kind!==2){const chimney=put(roof,.63,1.03,.67,architectureMat(0xa57662,'brick'),1.72,1.39,-.93);chimney.castShadow=true;put(roof,.77,.12,.80,architectureMat(0xa49b84,'stone'),1.72,1.95,-.93);}
 if(kind===0||kind===2){
  const d=new T.Group();d.name='Shaped dormer with inset sash';d.position.set(kind===0?.55:-.65,.94,-1.65);roof.add(d);
  put(d,1.30,.64,.87,wall,0,0,0);
  const sash=architectureMat(0x86a0a6),amb=architectureMat(0x657780);
  put(d,.99,.51,.12,trim,0,.015,-.48);
  put(d,.78,.35,.06,sash,0,.015,-.555);
  put(d,.045,.35,.075,amb,0,.015,-.59);
  put(d,.82,.045,.075,amb,0,.015,-.59);
  for(const side of [-1,1]){const wing=put(d,.82,.12,1.04,tile,side*.36,.38,0);wing.rotation.z=-side*.44;}
  put(d,.12,.11,1.11,tile,0,.55,0);
  put(d,1.43,.085,.15,trim,0,.34,-.56);
 }
 // Front architectural surrounds are matched to the actual existing glazed
 // openings, so the new facade does not cover the door or plug room access.
 for(const sign of [-1,1]){
  const z=sign*1.95;
  const sill=put(deco,.27,.085,1.54,trim,s*3.37,.88,z);
  if(kind===1||kind===4){
   for(let j=0;j<7;j++){const xx=(j-3)*.20;const wed=put(deco,.18,.15,.206,architectureMat(0xc9b89c,'stone'),s*3.36,2.47+.10*(1-xx*xx),z+xx);wed.rotation.x=(j-3)*.085;}
  }else{
   put(deco,.21,.10,1.61,trim,s*3.39,2.48,z);
   put(deco,.15,.065,1.54,shadow,s*3.43,2.39,z);
  }
  // Upper and lower window trim harmonizes with the existing wall cut-outs.
  for(const zSide of [-1,1])put(deco,.05,1.43,.035,shadow,s*3.44,1.67,z+zSide*.66);
 }
 // A richer period interior with wall covering and furniture-scale detail.
 // All additions sit flush to existing walls or are above ground, leaving lanes clear.
 const accent=architectureMat(style.accent,'fabric'),warm=architectureMat(0xd7c7a4,'wood'),pale=architectureMat(0xeee4d0,'plaster');
 for(const side of [-1,1]){
  put(inside,6.08,.075,.07,wood,0,.72,side*2.73);
  put(inside,.06,.075,5.22,wood,-s*3.03,.72,0);
 }
 // Accordion curtain folds on the rear windows, not a broad opaque pane.
 for(const z of [-1.55,1.55]){
  const rod=detailMesh(inside,new T.CylinderGeometry(.024,.024,1.48,10),wood,-s*3.01,2.43,z);rod.rotation.x=Math.PI/2;
  for(const f of [-1,1])for(let k=0;k<4;k++){const pleat=detailMesh(inside,new T.CylinderGeometry(.035,.05,1.23,7),accent,-s*(2.99-k*.014),1.75,z+f*(.40+k*.081));pleat.scale.z=1.25;}
 }
 // A shaped base and matching ceiling medallion complete the original lamp.
 detailMesh(inside,new T.CylinderGeometry(.16,.20,.055,12),warm,-s*.66,.14,2.51);
 detailMesh(inside,new T.CylinderGeometry(.27,.32,.055,16),pale,.1,3.32,.15);
 home.decor.userData.residentialCraft221=kind+1;home.indoor.userData.residentialCraft221=kind+1;
}
