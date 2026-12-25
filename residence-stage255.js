// Fictional comic scenery, not a real structural simulation.
// Each house is a finite collection of authored virtual prop sections. A
// section stays detached for the remainder of this loaded scene. The existing
// complete breakaway event remains available for the superhero roof impact.
import {residenceRecords,sweptVirtualContact} from './residence-breakaway.js?v=179';
const activeRecord=(home,r,obstacles)=>!!r&&!home.collapsed&&residenceRecords(home).includes(r)&&obstacles.includes(r);
function sections(home){
  const core=[...new Set([...(home.walls||[]),home.partition].filter(Boolean))];
  const extras=residenceRecords(home).filter(r=>!core.includes(r));
  const exterior=extras.filter(r=>/Residence (porch column support|bay-window envelope)/.test(r.mesh?.name||''));
  const misc=extras.filter(r=>!exterior.includes(r));
  return [...core.map((r,i)=>({id:'panel-'+i,records:[r],roots:[r.mesh,home.panelDecor255?.[i]].filter(Boolean),prop:true})),
    ...(exterior.length?[{id:'exterior-set',records:exterior,roots:[home.massRoot240,...exterior.map(r=>r.mesh)].filter(Boolean),prop:false}]:[]),
    ...misc.map((r,i)=>({id:'object-'+i,records:[r],roots:[r.mesh].filter(Boolean),prop:false}))];
}
export function virtualResidenceContact255(homes,obstacles,step){
  // Only the existing virtual collision envelope selects an authored prop.
  const list=[];
  for(const h of homes){if(h.collapsed)continue;for(const section of sections(h))for(const r of section.records)if(activeRecord(h,r,obstacles)&&sweptVirtualContact(r,step))list.push({home:h,record:r,dist:Math.hypot(r.x-step.x,r.z-step.z)});}
  list.sort((a,b)=>a.dist-b.dist);
  return list[0]||null;
}
export function virtualResidenceState255(home,obstacles){
 const all=sections(home),done=home.virtualBroken255||new Set();
 return {sections:all.length,broken:[...done],remaining:all.filter(s=>s.records.some(r=>obstacles.includes(r))).length,complete:!!home.collapsed};
}
export function removeVirtualSection255(home,record,{obstacles,rocks,colliderHandles,removeCollider,onSection=()=>{}}){
 if(!activeRecord(home,record,obstacles))return {changed:false,ready:false};
 const s=sections(home).find(s=>s.records.includes(record));if(!s)return {changed:false,ready:false};
 const done=home.virtualBroken255??=new Set();if(done.has(s.id))return {changed:false,ready:false};
 done.add(s.id);
 const removed=new Set(s.records),handles=new Set();
 for(const r of removed){const h=colliderHandles?.get(r);if(h!==undefined)handles.add(h);colliderHandles?.delete(r);}
 for(const [h,r] of rocks)if(removed.has(r)){handles.add(h);rocks.delete(h);}
 for(const h of handles)removeCollider(h);
 for(let i=obstacles.length-1;i>=0;i--)if(removed.has(obstacles[i]))obstacles.splice(i,1);
 for(const o of new Set(s.roots)){o.visible=false;o.removeFromParent?.();}
 // If the door belongs to a removed facade piece, remove its art too.
 if(home.walls?.slice(3,5).some(r=>removed.has(r))){home.door?.removeFromParent?.();if(home.door)home.door.visible=false;home.doorDetached255=true;}
 onSection(home,s,record);
 // A whole-house transition is an authored completion of the virtual panels,
 // not a model of the strength or stability of a real building.
 const ready=(home.walls||[]).length>0&&(home.walls||[]).every(r=>!obstacles.includes(r));
 return {changed:true,ready,id:s.id};
}
// Visible stylized pieces remain in the lot, with no new physics bodies.
// Individual chunks use a small fixed mesh and one per-section batch.
export function createResidenceFragments255(T,scene,home,section,record){
 const root=new T.Group();root.name='Persistent comic scene pieces '+home.id+' '+section.id;root.userData.residenceId=home.id;root.userData.virtualSection255=section.id;
 let wallColor=0x9b8674;record.mesh?.traverse?.(o=>{if(o.isMesh&&o.material?.color&&o.material.color.getHex)wallColor=o.material.color.getHex()});
 const palette=[wallColor,0xcdbca2,0x8c7563,0x63555a],sectionN=home.virtualBroken255?.size||1;
 const g=new T.BoxGeometry(1,1,1),m=new T.MeshStandardMaterial({color:0xffffff,roughness:.93,vertexColors:false});
 const pieces=new T.InstancedMesh(g,m,7),q=new T.Object3D();pieces.name='Seven retained comic fragments';pieces.castShadow=false;pieces.receiveShadow=true;
 for(let i=0;i<7;i++){
  const a=i*2.399+sectionN*.7;
  q.position.set(record.x+Math.cos(a)*(.27+(i%3)*.32),.06+(i%3)*.065,record.z+Math.sin(a)*(.27+(i%3)*.28));
  q.rotation.set(.08*(i%3),a,.13*((i%3)-1));q.scale.set(.19+.07*(i%4),.09+.055*(i%3),.24+.10*(i%3));q.updateMatrix();pieces.setMatrixAt(i,q.matrix);pieces.setColorAt(i,new T.Color(palette[(i+sectionN)%palette.length]));
 }
 pieces.instanceMatrix.needsUpdate=true;root.add(pieces);scene.add(root);(home.visualRoots??=[]).push(root);(home.virtualFragments255??=[]).push(root);return root;
}
// Returns an existing virtual house prop from the roof resolver's ID.
export function roofResidence255(roofs,roofID){
 if(!roofID)return null;
 return roofs.find(r=>r.id===roofID&&r.home&&!r.home.collapsed)?.home||null;
}

// A deliberately stylized authored comic transition. Decorative only; no
// rigid bodies or real-world material model. Pieces settle and persist.
export function createResidenceCollapse255(T,scene,home){
 const root=new T.Group();root.name='Collapsed comic panel set '+home.id;root.position.set(home.x,0,home.z);root.userData.residenceCollapse255=home.id;scene.add(root);
 let roofColor=home.roofColor??0x66505b,wallColor=home.wallColor??0x9b8674;home.roof?.traverse?.(o=>{if(o.isMesh&&o.name?.includes('roof shell')&&o.material?.color)roofColor=o.material.color.getHex()});home.walls?.[0]?.mesh?.traverse?.(o=>{if(o.isMesh&&o.material?.color)wallColor=o.material.color.getHex()});
 const palette=[roofColor,roofColor,0xcdbca2,wallColor,0xb6a6a1],pieces=[];
 const geo=new T.BoxGeometry(1,1,1);
 // Angular ink-panel fragments read as pieces of the original illustrated
 // asset, not a uniform heap of identical cubes.
 const slab=new T.BufferGeometry();
 slab.setAttribute('position',new T.Float32BufferAttribute([-.62,0,-.45,.45,0,-.52,.61,0,.05,.18,0,.53,-.48,0,.36,-.55,-.06,-.43,.43,-.06,-.49,.57,-.06,.04,.16,-.06,.49,-.45,-.06,.33],3));
 slab.setIndex([0,2,1,0,3,2,0,4,3,5,6,7,5,7,8,5,8,9,0,1,5,1,6,5,1,2,6,2,7,6,2,3,7,3,8,7,3,4,8,4,9,8,4,0,9,0,5,9]);slab.computeVertexNormals();
 const sx=Math.max(6,home.w||((home.bounds?.maxX??3.3)-(home.bounds?.minX??-3.3))),sz=Math.max(5.5,home.d||((home.bounds?.maxZ??3)-(home.bounds?.minZ??-3)));
 for(let i=0;i<16;i++){
  const a=i*2.399+home.x*.1,major=i<7,m=new T.Mesh(major?slab:geo,new T.MeshStandardMaterial({color:palette[major?i%4:i%palette.length],roughness:.95,side:T.DoubleSide}));
  const radius=major?.22+.022*(i%3):.30+.047*(i%4);
  const from=new T.Vector3(Math.cos(a)*sx*.17,major?2.8:1.8+(i%6)*.06,Math.sin(a)*sz*.16),to=new T.Vector3(Math.cos(a)*sx*radius,.10+i%3*.06,Math.sin(a)*sz*radius);
  m.position.copy(from);m.rotation.set(.06,a,.05);m.scale.set(major?sx*(.25+.035*(i%3)):.46+.13*(i%4),major?1:.14+.025*(i%3),major?sz*(.22+.024*(i%3)):.34+.14*(i%3));m.castShadow=false;m.receiveShadow=true;root.add(m);pieces.push({m,from,to,a});
 }
 let age=0;
 function update(dt){age=Math.min(.62,age+Math.max(0,Math.min(.08,dt)));const t=age/.62,u=t*t*(3-2*t);for(const {m,from,to,a} of pieces){m.position.lerpVectors(from,to,u);m.rotation.x=.06+u*.24*Math.sin(a);m.rotation.z=.05+u*.19*Math.cos(a);m.rotation.y=a+u*.12;}return age>=.62;}
 return {root,update,metrics:()=>({settled:age>=.62,pieces:pieces.length})};
}
