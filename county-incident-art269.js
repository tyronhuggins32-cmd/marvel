// Lightweight scene-local evidence objects and contact decals. Materials and
// meshes are created per incident, not per frame. No real-world crime methods.
const paint={parcel:0xb58d5f,crate:0x977141,case:0x725843,toolcase:0x587886,menu:0x47667b,notice:0xd7bc77,sign:0x85a6a4,papers:0xd6d2bd,radio:0x7e786d,basket:0xab8155,milk:0xcfd5cc,satchel:0x886e55,poster:0x8baaab,planter:0x94654d,books:0x657f8c,bike:0x5a7588};
const color=(T,c)=>new T.MeshStandardMaterial({color:c,roughness:.86});
export function createIncidentArt269(T,parent,entry,points,heightAt){
 const group=new T.Group();group.name='Incident evidence · '+entry.id;parent.add(group);
 const material=color(T,paint[entry.prop]||0x758e83),dark=color(T,0x403e37),trim=color(T,0xe1d8b8),metal=color(T,0x929d9b),green=color(T,0x657a49);
 const ringMat=new T.MeshBasicMaterial({color:entry.category==='mutant'?0x80dbf1:0xffd88d,transparent:true,opacity:.68,depthWrite:false});
 const markers=[];
 const box=(g,w,h,d,x,y,z,m=material)=>{const a=new T.Mesh(new T.BoxGeometry(w,h,d),m);a.position.set(x,y,z);g.add(a);return a};
 const cylinder=(g,r1,r2,h,x,y,z,m=material,n=12)=>{const a=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),m);a.position.set(x,y,z);g.add(a);return a};
 const tor=(g,r,t,x,y,z,m=metal)=>{const a=new T.Mesh(new T.TorusGeometry(r,t,6,20),m);a.position.set(x,y,z);g.add(a);return a};
 function handle(g,x,y,z,w=.15){let a=tor(g,w,.013,x,y,z,dark);a.scale.y=.42;return a;}
 function prop(g,type){
  if(type==='parcel'||type==='crate'||type==='milk'){
   box(g,.47,.34,.37,0,.17,0);for(const x of [-.20,.20])box(g,.028,.35,.39,x,.18,0,trim);
   for(let z of [-.18,.18])box(g,.46,.025,.023,0,.32,z,dark);
   if(type==='parcel'){box(g,.026,.357,.38,0,.18,0,trim);box(g,.48,.022,.026,0,.349,0,trim);box(g,.15,.006,.10,.10,.352,.08,trim);}
   if(type==='crate'){for(const y of [.12,.22])box(g,.46,.020,.025,0,y,.188,dark);}
   if(type==='milk'){for(let j=0;j<3;j++){const x=(j-1)*.115;cylinder(g,.045,.054,.18,x,.37,0,trim);cylinder(g,.031,.030,.045,x,.48,0,trim);cylinder(g,.038,.038,.012,x,.508,0,metal);}}
  }else if(type==='case'||type==='toolcase'||type==='satchel'){
   box(g,.45,.31,.17,0,.175,0);box(g,.46,.025,.18,0,.20,0,dark);handle(g,0,.365,0,.12);
   for(const x of [-.17,.17]){box(g,.035,.30,.186,x,.175,0,dark);box(g,.035,.045,.020,x,.22,.103,metal);}
   if(type==='satchel')box(g,.42,.13,.016,0,.24,.095,trim);
  }else if(['sign','notice','menu','poster'].includes(type)){
   box(g,.08,.75,.075,0,.40,0,metal);box(g,.36,.27,.035,0,.76,0);box(g,.31,.22,.008,0,.76,.024,trim);
   for(let y=.69;y<.82;y+=.04)box(g,.23,.010,.007,0,y,.030,dark);box(g,.34,.06,.25,0,.035,0,dark);
  }else if(type==='books'||type==='papers'){
   for(let i=0;i<3;i++){const m=i%2?trim:material,a=box(g,.33,.060,.23,0,.04+i*.065,0,m);a.rotation.y=.10*i;box(g,.32,.015,.232,0,.031+i*.065,0,dark);}
  }else if(type==='radio'){
   box(g,.32,.24,.16,0,.12,0);box(g,.16,.15,.012,-.055,.13,.086,dark);
   for(let i=0;i<5;i++)box(g,.13,.009,.007,-.055,.075+i*.026,.095,metal);cylinder(g,.028,.028,.012,.11,.18,.097,trim).rotation.x=Math.PI/2;handle(g,0,.285,0,.09);
  }else if(type==='basket'||type==='planter'){
   cylinder(g,.23,.16,.20,0,.10,0);let rim=tor(g,.220,.021,0,.21,0,trim);rim.rotation.x=Math.PI/2;
   for(let i=0;i<4;i++){const a=i/4*Math.PI*2;const v=box(g,.058,.18,.06,.13*Math.sin(a),.25,.13*Math.cos(a),type==='planter'?green:trim);v.rotation.z=.16*Math.cos(a);}
   if(type==='basket'){let h=tor(g,.17,.015,0,.26,0,dark);h.scale.y=.8;}
  }else if(type==='lamp'){
   cylinder(g,.13,.18,.07,0,.035,0,metal);cylinder(g,.036,.047,.43,0,.28,0,metal);cylinder(g,.16,.10,.13,0,.54,0,trim);cylinder(g,.045,.045,.025,0,.62,0,dark);
  }else if(type==='bike'){
   for(const x of [-.32,.32]){tor(g,.26,.025,x,.27,0,dark);for(let j=0;j<8;j++){const a=Math.PI*j/4,s=box(g,.008,.49,.008,x,.27,0,metal);s.rotation.z=a;}}
   const stem=(x1,y1,x2,y2)=>{const a=box(g,.032,Math.hypot(x2-x1,y2-y1),.036,(x1+x2)/2,(y1+y2)/2,0);a.rotation.z=-Math.atan2(x2-x1,y2-y1);};
   stem(-.32,.27,0,.49);stem(0,.49,.32,.27);stem(0,.19,0,.49);stem(-.32,.27,0,.19);stem(0,.19,.32,.27);box(g,.14,.035,.095,-.02,.53,0,dark);stem(.31,.27,.23,.61);box(g,.05,.028,.17,.23,.61,0,metal);
  }else{ // transformed-resident field marker
   cylinder(g,.16,.18,.07,0,.035,0,metal);cylinder(g,.026,.036,.26,0,.16,0,trim);const gem=new T.Mesh(new T.OctahedronGeometry(.08),ringMat);gem.position.y=.34;g.add(gem);
  }
 }
 for(let i=0;i<points.length;i++){
  const p=points[i],g=new T.Group();g.position.set(p.x,heightAt(p.x,p.z)+.025,p.z);g.rotation.y=(i?-.65:.4);group.add(g);
  prop(g,entry.category==='mutant'?'field':i===0?entry.prop:entry.activity==='verify'?'notice':'field');
  const m=new T.Mesh(new T.RingGeometry(.57,.62,36),ringMat);m.rotation.x=-Math.PI/2;m.position.y=.018;g.add(m);markers.push({g,m});
 }
 function update(s,phase){group.visible=['observed','reported','response','conversation','escort'].includes(phase);for(let i=0;i<markers.length;i++){markers[i].m.visible=!s.assisted&&s.stage===i&&['response','conversation','escort'].includes(phase);markers[i].m.scale.setScalar(1+.05*Math.sin(s.age*4));}}
 function dispose(){const gs=new Set(),ms=new Set();group.traverse(q=>{if(q.geometry)gs.add(q.geometry);if(q.material)ms.add(q.material)});for(const g of gs)g.dispose();for(const m of ms)m.dispose();group.removeFromParent();}
 return {group,markers,update,dispose};
}
