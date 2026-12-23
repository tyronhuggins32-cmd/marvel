// Comic-world combustion presentation. The environment owns ignition rules;
// this module owns only bounded visual effects and exact contact geometry.
export const FIRE_KINDS=Object.freeze({
  vehicle:{duration:30,scale:1.12},
  prop:{duration:13,scale:.78},
  tree:{duration:24,scale:1.30},
  timber:{duration:20,scale:1.05},
  roof:{duration:23,scale:1.22},
  relay:{duration:60,scale:.84}
});
export function flameContact(T,line,target){
  if(!target?.m||!target.m.visible||!target.m.parent)return false;
  const box=new T.Box3().setFromObject(target.m);
  if(box.isEmpty())return false;
  box.expandByScalar(target.kind==='roof'?.16:.10);
  const direction=line.end.clone().sub(line.start),length=direction.length();
  if(length<.0001)return false;
  const hit=new T.Ray(line.start,direction.divideScalar(length)).intersectBox(box,new T.Vector3());
  return !!hit&&hit.distanceTo(line.start)<=length+.14;
}
export function createWorldFire(T,scene,{mobile=false}={}){
  const effects=new Set(),MAX_FIRES=mobile?16:28,PLUMES=mobile?5:9,STEPS=10;
  const ink=new T.Color(0x70221a),orange=new T.Color(0xf24a18),gold=new T.Color(0xffb72c),core=new T.Color(0xfff4ad);
  const smokeColors=[new T.Color(0x423d45),new T.Color(0x65575a),new T.Color(0x968078),new T.Color(0xb2a293)];
  const emberMaterial=new T.PointsMaterial({color:0xffb64b,size:mobile?.065:.085,transparent:true,opacity:.95,depthWrite:false,sizeAttenuation:true});
  const scorchMaterial=new T.MeshBasicMaterial({color:0x35221d,transparent:true,opacity:.76,depthWrite:false,side:T.DoubleSide});
  const light=new T.PointLight(0xff8a2b,0,7,2);scene.add(light);
  let elapsed=0;
  function ribbons(count,smoke=false){
    const vertexCount=count*2*(STEPS+1)*4,position=new Float32Array(vertexCount*3),color=new Float32Array(vertexCount*3),index=[];
    const bands=smoke?smokeColors:[ink,orange,core,gold];
    for(let i=0;i<count*2;i++)for(let j=0;j<=STEPS;j++){
      const base=(i*(STEPS+1)+j)*4,t=j/STEPS;
      for(let k=0;k<4;k++){const tint=smoke?bands[Math.min(3,Math.floor(t*3.99))]:bands[k];color.set([tint.r,tint.g,tint.b],(base+k)*3);}
      if(j===STEPS)continue;
      for(let k=0;k<3;k++){const a=base+k,b=a+4;index.push(a,b,a+1,a+1,b,b+1);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage));
    geo.setAttribute('color',new T.BufferAttribute(color,3));geo.setIndex(index);
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:smoke,opacity:smoke?.51:1,depthWrite:false}));
    mesh.frustumCulled=false;return mesh;
  }
  function make(target){
    if(target.fx||effects.size>=MAX_FIRES)return target.fx||null;
    const root=new T.Group();root.name='Comic fire: '+(target.kind||'prop');root.renderOrder=4;
    const flames=ribbons(PLUMES),smoke=ribbons(Math.max(2,Math.floor(PLUMES/2)),true);root.add(flames,smoke);
    const scorch=new T.Mesh(new T.RingGeometry(.54,.92,24),scorchMaterial.clone());scorch.rotation.x=-Math.PI/2;scorch.position.y=.018;root.add(scorch);
    const points=new Float32Array(12*3),emberGeo=new T.BufferGeometry();emberGeo.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
    const embers=new T.Points(emberGeo,emberMaterial.clone());root.add(embers);
    scene.add(root);target.fx=root;target.fireArt={root,flames,smoke,scorch,embers,phase:Math.random()*6.28};
    effects.add(target);return root;
  }
  function remove(target){
    if(!target?.fireArt){if(target)target.fx=null;return;}
    const art=target.fireArt;scene.remove(art.root);
    for(const m of [art.flames,art.smoke,art.scorch,art.embers]){m.geometry.dispose();m.material.dispose();}
    target.fx=null;target.fireArt=null;effects.delete(target);
  }
  function draw(mesh,count,width,height,time,phase,smoke=false){
    const data=mesh.geometry.attributes.position.array;
    for(let i=0;i<count;i++){
      const angle=(i+.32*Math.sin(time*.38+i*3.9))/count*Math.PI*2;
      const radial=width*(.34+.28*(i%3)),speed=smoke?1.15:2.9;
      for(let plane=0;plane<2;plane++){
        const theta=angle+plane*Math.PI/2,dx=Math.cos(theta),dz=Math.sin(theta);
        for(let j=0;j<=STEPS;j++){
          const u=j/STEPS,age=(u*1.12-time*(smoke?.18:.56)-i*.17)%1;
          const wiggle=Math.sin(time*speed+i*2.1+u*7.3)*width*.24*u;
          const curl=Math.sin(time*1.5+i*1.7+u*5.9)*width*.22*u*u;
          const centerX=Math.cos(angle)*radial+Math.cos(angle+1.57)*wiggle+curl;
          const centerZ=Math.sin(angle)*radial+Math.sin(angle+1.57)*wiggle;
          const span=width*(smoke?.37:.31)*(1-u)*(.68+.32*Math.sin(time*2.8+i+u*4));
          const rise=(smoke?.7:0)+u*height*(smoke?.96:1.0);
          const taper=span*(smoke?.75:1),base=((i*2+plane)*(STEPS+1)+j)*4*3;
          const widths=[-taper,-taper*.53,taper*.53,taper];
          for(let k=0;k<4;k++){const ix=base+k*3;data[ix]=centerX+dx*widths[k];data[ix+1]=rise+.085*Math.sin(time*3.8+i*4.5+u*9)*u;data[ix+2]=centerZ+dz*widths[k];}
        }
      }
    }
    mesh.geometry.attributes.position.needsUpdate=true;
    mesh.geometry.computeBoundingSphere();
  }
  function update(dt,targets,clock=0){
    elapsed+=Math.max(0,dt);let brightest=null,closest=Infinity;
    const camera=scene.userData.fireCamera;
    for(const target of targets){
      if(!target.lit||!target.m?.visible||!target.m?.parent){remove(target);continue;}
      const art=target.fireArt||(make(target),target.fireArt);if(!art)continue;
      const bounds=new T.Box3().setFromObject(target.m);
      if(bounds.isEmpty()){remove(target);continue;}
      const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
      const radius=Math.max(.27,Math.min(2.2,Math.max(size.x,size.z)*.52));
      const scale=(FIRE_KINDS[target.kind]?.scale||1),height=Math.max(.65,Math.min(4.6,(size.y*.48+.75)*scale));
      art.root.position.set(center.x,bounds.min.y+.05,center.z);
      // An unlit base and rising opaque cel flames make the source visibly connected
      // to the burning geometry instead of floating billboard flames.
      art.scorch.scale.setScalar(radius*1.1);
      art.scorch.material.opacity=.56+.15*Math.sin(elapsed*3+art.phase);
      const phase=elapsed+art.phase;
      draw(art.flames,PLUMES,radius,height,phase,art.phase);
      draw(art.smoke,Math.max(2,Math.floor(PLUMES/2)),radius*.87,height*1.38,phase,art.phase,true);
      const a=art.embers.geometry.attributes.position.array;
      for(let k=0;k<12;k++){const t=(elapsed*(.43+(k%4)*.13)+k*.137+art.phase) % 1,ang=k*2.399+elapsed*.9;
        a[k*3]=Math.cos(ang)*radius*(.3+.6*t);a[k*3+1]=height*(.22+1.6*t);a[k*3+2]=Math.sin(ang)*radius*(.3+.6*t);}
      art.embers.geometry.attributes.position.needsUpdate=true;
      art.embers.geometry.computeBoundingSphere();
      if(!brightest||camera&&center.distanceToSquared(camera.position)<closest){brightest=target;closest=camera?center.distanceToSquared(camera.position):0;}
    }
    if(brightest?.fireArt){light.position.copy(brightest.fireArt.root.position).add(new T.Vector3(0,1.1,0));light.intensity=mobile?.8:1.2;light.distance=7;}else light.intensity=0;
  }
  function clear(){for(const t of [...effects])remove(t);}
  return {make,remove,update,clear,metrics:()=>({burning:effects.size,limit:MAX_FIRES})};
}
