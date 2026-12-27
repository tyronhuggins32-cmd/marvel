// Virtual superhero game hit regions. Each of the fifteen comic attack
// families has a distinct telegraph footprint. Angles describe digital
// scene geometry only; they are not real-world fighting advice.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const PI=Math.PI;
const patterns=[
 [[0,.70,0]],                 // ripple
 [[0,1.38,.20]],              // bloom
 [[0,.46,.10]],               // elastic ribbon
 [[0,PI,.42]],                // circular thunder panel
 [[-.43,.58,.18]],            // folded prism
 [[-.75,.47,.12],[.75,.47,.12]],// two rosette lobes
 [[0,PI,.86]],                // outer ink ring
 [[0,1.02,.32]],              // shell
 [[.40,.55,0]],               // shimmer
 [[-.96,.60,.08],[.96,.60,.08]],// paired coils
 [[0,.37,.45],[PI,.37,.45]],  // two mirror lobes
 [[0,1.58,0]],                // large front fan
 [[0,.52,.24]],               // scarlet star
 [[.60,.89,.18]],             // spiral
 [[0,PI,1.04]],               // eclipse ring, inner pocket
];
export function attackRegions270(clip){
 const f=clamp(clip?.family??0,0,14),v=clamp(clip?.variation??0,0,4),r=clip?.range??1.5;
 return patterns[f].map(([offset,width,inner])=>{
   if(v===1)offset=-offset;
   if(v===2&&width<PI)width=Math.min(PI,width+.16);
   if(v===3)inner=Math.min(r-.18,inner+.14);
   if(v===4)width=Math.min(PI,width+.22);
   return {offset,width,inner:Math.max(0,inner),outer:r};
 });
}
export function containsAttack270(clip,heading,dx,dz){
 const radius=Math.hypot(dx,dz);if(!Number.isFinite(radius)||radius>(clip?.range??1.5))return false;
 const a=wrap(Math.atan2(dx,dz)-heading);
 return attackRegions270(clip).some(q=>radius>=q.inner&&Math.abs(wrap(a-q.offset))<=q.width+.065);
}
export function createAttackTell270(T,root){
 const group=new T.Group();group.name='Enemy comic attack preview';root.add(group);group.visible=false;
 const mat=new T.MeshBasicMaterial({color:0xffc58a,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide});
 const lineMat=new T.LineBasicMaterial({color:0xffe3ab,transparent:true,opacity:.55,depthWrite:false});
 const fill=new T.Mesh(new T.BufferGeometry(),mat),line=new T.LineSegments(new T.BufferGeometry(),lineMat);group.add(fill,line);
 let key='';
 function build(clip){
  const id=clip.style||clip.name;if(id===key)return;key=id;
  const positions=[],borders=[];
  const point=(a,r)=>[Math.sin(a)*r,.0,Math.cos(a)*r];
  for(const q of attackRegions270(clip)){
    const n=Math.max(8,Math.ceil(q.width*12)),ri=Math.max(.03,q.inner);
    for(let i=0;i<n;i++){
      const a=q.offset-q.width+2*q.width*i/n,b=q.offset-q.width+2*q.width*(i+1)/n;
      const p0=point(a,ri),p1=point(a,q.outer),p2=point(b,ri),p3=point(b,q.outer);
      positions.push(...p0,...p1,...p2,...p2,...p1,...p3);borders.push(...p1,...p3);if(ri>.08)borders.push(...p0,...p2);
      if(i===0)borders.push(...p0,...p1);if(i===n-1)borders.push(...p2,...p3);
    }
  }
  fill.geometry.dispose();fill.geometry=new T.BufferGeometry();fill.geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));fill.geometry.computeBoundingSphere();
  line.geometry.dispose();line.geometry=new T.BufferGeometry();line.geometry.setAttribute('position',new T.Float32BufferAttribute(borders,3));line.geometry.computeBoundingSphere();
 }
 function update(clip,heading,progress,show,ground=0){
  group.visible=!!(clip&&show);if(!group.visible)return;
  build(clip);const p=clamp(progress,0,1);group.rotation.y=heading-root.rotation.y;group.position.y=(Math.max(0,ground)+.045)/(root.scale.y||1);group.scale.set(1/(root.scale.x||1),1,1/(root.scale.z||1));mat.opacity=.07+.13*p;lineMat.opacity=.32+.44*p;
 }
 return {group,update,hide(){group.visible=false;}};
}
