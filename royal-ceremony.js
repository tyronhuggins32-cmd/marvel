// Ceremonial silhouettes inspired by Annual 18 p.21, using the game's existing articulated body rig.
// The original comic art is not embedded.
export function createRoyalCeremony(T,parent,buildCivilian){
 const group=new T.Group();group.name='Royal couple and officiant';parent.add(group);
 const white=new T.MeshStandardMaterial({color:0xe8eff6,roughness:.64,side:T.DoubleSide});
 const navy=new T.MeshStandardMaterial({color:0x183c72,roughness:.55});
 const silver=new T.MeshStandardMaterial({color:0xc3d7e5,metalness:.32,roughness:.38});
 const violet=new T.MeshStandardMaterial({color:0x8d237e,roughness:.62});
 const red=new T.MeshStandardMaterial({color:0xa71829,roughness:.59});
 const pale=new T.MeshStandardMaterial({color:0xd85c42,roughness:.57});
 const person=(x,z,rot,d)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;group.add(g);return{g,rig:buildCivilian(g,d)};};
 const medusa=person(-1.1,38,1.1,{shirt:0x922784,pants:0x88257b,hair:0xa71829,skin:0xe9b09c,w:.91,h:1.05,style:2});
 const bolt=person(1.1,38,-1.1,{shirt:0x19427e,pants:0x182d58,hair:0x163c6b,skin:0x285d98,w:1.1,h:1.08,style:2});
 const celebrant=person(0,39.25,Math.PI,{shirt:0xf2eddf,pants:0xf2eddf,hair:0xa33220,skin:0xc48a6b,w:.93,h:1.04,style:0});
 const patch=(parent,geo,mat,x,y,z)=>{let m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;};
 function tube(parent,points,r,mat){return patch(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),20,r,8,false),mat,0,0,0);}
 function robe(parent,top,bottom,lo,hi,mat,back=false){
  const verts=[],indices=[],n=32,m=10;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const v=j/m,a=back?Math.PI*.25+i/n*Math.PI*1.5:i/n*2*Math.PI,r=top+(bottom-top)*v+.014*Math.cos(i/n*Math.PI*18)*v;verts.push(Math.sin(a)*r,hi+(lo-hi)*v,Math.cos(a)*r*.64-(back?.12*v:0));}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+n+1;indices.push(a,b,a+1,a+1,b,b+1);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();return patch(parent,geo,mat,0,0,0);
 }
 const medCape=robe(medusa.rig.root,.25,.52,.12,1.44,white,true);
 const skirt=robe(medusa.rig.root,.19,.34,.56,.89,white);
 const boltCape=robe(bolt.rig.root,.25,.43,.16,1.43,white,true);
 robe(celebrant.rig.root,.23,.39,.06,1.40,white);
 for(const a of [-1,1]){
  tube(medusa.rig.head,[[a*.035,.15,.092],[a*.095,.20,.07],[a*.115,.10,.09],[a*.092,.045,.11]],.021,silver);
  tube(bolt.rig.head,[[a*.018,.135,.105],[a*.047,.22,.09],[a*.075,.25,.055]],.018,silver);
  patch(medusa.rig.head,new T.SphereGeometry(.045,12,8),violet,a*.049,.027,.108).scale.set(1,.56,.25);
 }
 tube(bolt.rig.head,[[0,.13,.105],[0,.24,.09],[.045,.26,.055]],.018,silver);
 // The red swept mane is a connected silhouette with layered curving strands.
 const hair=new T.Group();medusa.rig.root.add(hair);
 for(let i=0;i<12;i++){const a=(i-5.5)*.029;const pts=[[a,.02+1.83,-.07],[a*1.6,1.63,-.24],[a*1.9,1.29,-.29],[a*1.5,.95,-.34],[a*1.2,.57,-.26],[a*.7,.32,-.12]];tube(hair,pts,.047,i%3===0?pale:red);}
 const brow=patch(bolt.rig.head,new T.SphereGeometry(.092,22,12),navy,0,.045,.06);brow.scale.set(1,.79,.65);
 let age=0;
 function update(dt,phase){
  age+=Math.min(dt,.08);const sway=Math.sin(age*1.4);
  for(const [i,p] of [medusa,bolt,celebrant].entries()){p.rig.root.rotation.z=.008*Math.sin(age*1.7+i);p.rig.head.rotation.y=.06*Math.sin(age*.8+i);for(const [j,a] of p.rig.arms.entries()){a.arm.rotation.x=phase==='welcome'&&i<2?-.50+(j===i?-.35:0):-.05;a.arm.rotation.z=(j?1:-1)*(.12+(phase==='crisis'?.06:0));a.elbow.rotation.x=-.18-.03*sway;}}
  medCape.rotation.x=.035*sway;boltCape.rotation.x=.027*Math.sin(age*1.2+1);skirt.rotation.z=.009*sway;hair.rotation.x=.025*Math.sin(age*1.1);hair.rotation.z=.012*sway;
 }
 return{group,update};
}
