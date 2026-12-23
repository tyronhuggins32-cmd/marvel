// Readable dispatch-yard presentation; all signs and markings are original,
// decorative meshes. Cargo remains carried by the game's existing lift system.
export function makeDeliveryYard218(T,c){
 const root=new T.Group();root.name='King County Dispatch Yard';root.position.set(c.spot.x,0,c.spot.z);
 const mats=new Map();
 function mat(color){if(!mats.has(color))mats.set(color,new T.MeshBasicMaterial({color,side:T.DoubleSide}));return mats.get(color)}
 function square(parent,w,d,x,z,color,y=.098){
  const m=new T.Mesh(new T.PlaneGeometry(w,d),mat(color));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);parent.add(m);return m;
 }
 function text(label,color,w=2.05,h=.42){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=112;const a=canvas.getContext('2d');
  a.fillStyle='#132632';a.fillRect(0,0,512,112);a.strokeStyle='#'+color.toString(16).padStart(6,'0');a.lineWidth=12;a.strokeRect(8,8,496,96);a.fillStyle='#f9efd2';a.font='bold 45px Georgia';a.textAlign='center';a.textBaseline='middle';a.fillText(label,256,58,470);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:texture,depthWrite:false}));s.scale.set(w,h,1);return s;
 }
 square(root,9,8.4,0,0,0x364247,.083);
 // Broad cross-dock aisle plus two alternative circulation lanes. Markings are
 // flat and don't add hidden obstacles; the carrier can choose their own order.
 square(root,4.00,7.82,0,0,0x62665f,.086);
 for(const z of [-3.96,3.96])square(root,8.55,.10,0,z,0xf1dfaa,.09);
 for(const x of [-2.12,2.12])for(let k=0;k<8;k++)square(root,.08,.43,x,-3.6+k*1.02,0xf1dfaa,.092);
 for(let k=0;k<5;k++){square(root,.21,.6,-.21+k*.105,-3.65,0xeecb78,.094);square(root,.21,.6,-.21+k*.105,3.65,0xeecb78,.094);}
 const board=text('KING COUNTY • DISPATCH',0xe9c46d,4.2,.70);board.position.set(0,2.20,-4.04);root.add(board);
 for(const [label,x] of [['PICK UP',-3.15],['DROP BAYS',3.15]]){const tag=text(label,0xe9c46d,2.1,.48);tag.position.set(x,1.91,-3.94);root.add(tag);}
 const markers=[];
 for(const s of c.nodes){
  const px=s.pad.x-c.spot.x,pz=s.pad.z-c.spot.z,cx=s.crate.x-c.spot.x,cz=s.crate.z-c.spot.z;
  square(root,1.75,1.75,cx,cz,0x242f35,.092);square(root,1.60,1.60,cx,cz,s.color,.096);square(root,1.39,1.39,cx,cz,0x314147,.10);
  const bay=new T.Group();bay.position.set(px,0,pz);root.add(bay);
  square(bay,1.92,1.92,0,0,s.color,.095);square(bay,1.64,1.64,0,0,0x24353e,.099);
  const ring=new T.Mesh(new T.RingGeometry(.40,.46,32),mat(s.color));ring.rotation.x=-Math.PI/2;ring.position.y=.105;bay.add(ring);
  for(const j of [-1,1]){square(bay,.06,.54,j*.70,j*.38,s.color,.106);square(bay,.52,.06,j*.42,j*.65,s.color,.106);}
  const tag=text(s.letter+' · '+s.bay,s.color,2.00,.44);tag.position.set(0,1.15,0);bay.add(tag);
  const check=text('✓ STORED',0x67ddad,1.82,.44);check.position.set(0,1.50,0);check.visible=false;bay.add(check);
  markers[s.index]={bay,ring,tag,check};
 }
 function update({heldIndex=-1,nodes=c.nodes,time=0}={}){
  for(const s of nodes){const v=markers[s.index];v.check.visible=s.delivered;v.tag.visible=!s.delivered;const active=heldIndex===s.index&&!s.delivered;v.ring.scale.setScalar(active?1+.12*Math.sin(time*6):1);}
 }
 function dispose(){root.removeFromParent();const textures=new Set(),materials=new Set(),geos=new Set();root.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material){materials.add(o.material);if(o.material.map)textures.add(o.material.map);}});for(const g of geos)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();}
 return {root,markers,update,dispose};
}
