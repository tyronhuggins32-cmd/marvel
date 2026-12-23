import {createThermalPlumes} from './world-fire-physics213.js?v=213';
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
  const effects=new Set(),MAX_FIRES=mobile?16:28,PLUMES=mobile?6:11,STEPS=14;
  // Reference palette: white-yellow ignition core, gold/orange folds,
  // deep crimson outer lobes, and cool charcoal drifting smoke.
  const ink=new T.Color(0x65110b),red=new T.Color(0xb6220d),orange=new T.Color(0xf34b0b),
    gold=new T.Color(0xffac12),core=new T.Color(0xfff5a4);
  const smokeColors=[new T.Color(0x292329),new T.Color(0x3f3437),new T.Color(0x625459),new T.Color(0x877b78)];
  const emberMaterial=new T.PointsMaterial({color:0xffb64b,size:mobile?.065:.085,transparent:true,opacity:.95,depthWrite:false,sizeAttenuation:true});
  const scorchMaterial=new T.MeshBasicMaterial({color:0x35221d,transparent:true,opacity:.76,depthWrite:false,side:T.DoubleSide});
  const light=new T.PointLight(0xff8a2b,0,7,2);scene.add(light);
  let elapsed=0;
  function ribbons(count,smoke=false){
    const vertexCount=count*2*(STEPS+1)*4,position=new Float32Array(vertexCount*3),color=new Float32Array(vertexCount*3),index=[];
    for(let i=0;i<count*2;i++)for(let j=0;j<=STEPS;j++){
      const base=(i*(STEPS+1)+j)*4,t=j/STEPS;
      // Each folded cross section contains its own bright interior and
      // shadowed boundary; upper tips progressively turn crimson.
      for(let k=0;k<4;k++){
        let tint;
        if(smoke){
          tint=smokeColors[Math.min(3,Math.floor(t*3.7))].clone();
          tint.multiplyScalar(k===0||k===3?.65:1);
        }else{
          const edge=k===0||k===3;
          tint=edge?ink.clone().lerp(red,.20+.60*t)
            :(k===1?orange.clone().lerp(red,.18+.58*t)
              :core.clone().lerp(gold,.25+.45*t));
          if(!edge&&t<.35)tint.lerp(core,(.35-t)*.82);
        }
        color.set([tint.r,tint.g,tint.b],(base+k)*3);
      }
      if(j===STEPS)continue;
      for(let k=0;k<3;k++){const a=base+k,b=a+4;index.push(a,b,a+1,a+1,b,b+1);}
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage));
    geo.setAttribute('color',new T.BufferAttribute(color,3));geo.setIndex(index);
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({
      vertexColors:true,side:T.DoubleSide,transparent:smoke,opacity:smoke?.43:1,
      depthWrite:false,polygonOffset:true,polygonOffsetFactor:smoke?1:0
    }));
    mesh.name=smoke?'Curling charcoal smoke':'Layered curling comic flames';
    mesh.frustumCulled=false;mesh.renderOrder=smoke?5:6;return mesh;
  }
  function groundGlow(){
    // The glow stays close to the contact patch, not a large flat billboard.
    const mat=new T.ShaderMaterial({
      uniforms:{strength:{value:0},clock:{value:0}},
      transparent:true,depthWrite:false,depthTest:true,
      blending:T.AdditiveBlending,side:T.DoubleSide,
      vertexShader:`varying vec2 fireUv;void main(){fireUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 fireUv;uniform float strength;uniform float clock;
        void main(){vec2 p=(fireUv-.5)*2.;float r=length(p);
          float flicker=.94+.06*sin(clock*8.+p.x*6.);
          float core=pow(max(0.,1.-r),2.4);
          float halo=pow(max(0.,1.-r),4.2);
          vec3 col=mix(vec3(.83,.09,.007),vec3(1.,.54,.046),halo);
          gl_FragColor=vec4(col,core*.53*strength*flicker);}`
    });
    const glow=new T.Mesh(new T.PlaneGeometry(2,2),mat);
    glow.name='Fire contact radiance';glow.rotation.x=-Math.PI/2;
    glow.position.y=.028;glow.renderOrder=2;return glow;
  }
  function make(target){
    if(target.fx||effects.size>=MAX_FIRES)return target.fx||null;
    const root=new T.Group();root.name='Comic fire: '+(target.kind||'prop');root.renderOrder=4;
    const flames=ribbons(PLUMES),smoke=ribbons(Math.max(2,Math.floor(PLUMES/2)),true);
    const glow=groundGlow();root.add(flames,smoke,glow);
    const scorch=new T.Mesh(new T.RingGeometry(.54,.92,28),scorchMaterial.clone());
    scorch.name='Charred fire contact';scorch.rotation.x=-Math.PI/2;scorch.position.y=.015;root.add(scorch);
    const emberCount=mobile?12:20,points=new Float32Array(emberCount*3),emberGeo=new T.BufferGeometry();
    emberGeo.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
    const embers=new T.Points(emberGeo,emberMaterial.clone());embers.name='Flying sparks and embers';root.add(embers);
    scene.add(root);target.fx=root;
    target.fireArt={root,flames,smoke,scorch,embers,glow,emberCount,phase:Math.random()*6.28,
      flameFlow:createThermalPlumes(PLUMES,STEPS),
      smokeFlow:createThermalPlumes(Math.max(2,Math.floor(PLUMES/2)),STEPS,{smoke:true}),
      lastWorld:null};
    effects.add(target);return root;
  }
  function remove(target){
    if(!target?.fireArt){if(target)target.fx=null;return;}
    const art=target.fireArt;scene.remove(art.root);
    for(const m of [art.flames,art.smoke,art.scorch,art.embers,art.glow]){m.geometry.dispose();m.material.dispose();}
    target.fx=null;target.fireArt=null;effects.delete(target);
  }
  function draw(mesh,count,width,height,time,phase,smoke=false,kind='prop',objectHeight=1,flow=null){
    const data=mesh.geometry.attributes.position.array,parcelPoint={x:0,y:0,z:0};
    for(let i=0;i<count;i++){
      const seed=i*2.399963+phase,rate=smoke?.40:1.24,
        lifetime=time*rate+i*.37,cycle=Math.floor(lifetime),
        age=lifetime-cycle;
      const sweep=Math.sin(time*.46+i*2.3),reseed=Math.sin(cycle*3.13+i*7.23);
      // The roots move around the object: flames climb trees and walls,
      // spread across roofs, and gather around car chassis and other props.
      const layer=i%4,climb=kind==='tree'?(.10+.24*layer):
        kind==='roof'?(.03+.12*(i%3)):
        kind==='vehicle'?(.03+.075*(i%3)):
        kind==='timber'?(.07+.20*(i%3)):.06+.12*(i%3);
      const birthY=smoke?height*.40:Math.min(objectHeight*.92,objectHeight*climb);
      const baseAngle=seed+reseed*.24+Math.sin(time*.72+seed)*.16;
      const radial=width*(kind==='roof'?.76:.43)*(.58+.30*Math.sin(seed*2.1+time*.23));
      const birthX=Math.cos(baseAngle)*radial,birthZ=Math.sin(baseAngle)*radial;
      // Independent flame lifetimes produce an asymmetric eruption and
      // recovery, rather than every plume repeating the same motion.
      const pulse=smoke?.88+Math.sin(age*Math.PI)*.16:
        .47+.63*Math.pow(Math.max(0,Math.sin(age*Math.PI)),.65);
      const localHeight=height*pulse*(smoke?.89:(.58+.25*(i%3)));
      const slowSwirl=Math.sin(time*(smoke?.73:1.68)+seed);
      for(let plane=0;plane<2;plane++){
        const theta=baseAngle+plane*Math.PI/2,dx=Math.cos(theta),dz=Math.sin(theta);
        for(let j=0;j<=STEPS;j++){
          const u=j/STEPS,tip=u*u;
          // Thermally buoyant parcel positions now determine the centerline,
          // not a repeating sine-wave animation. Roots stay on the object.
          const parcel=flow.sample(i,j,parcelPoint);
          const fold=Math.sin(time*2.5+seed+u*14)*width*.038*u;
          const centerX=birthX+parcel.x*pulse+fold;
          const centerZ=birthZ+parcel.z*pulse+Math.cos(time*2.1+seed+u*12)*width*.038*u;
          const flare=(.77+.20*Math.sin(time*3.3+seed+u*9))*
            (1+.18*Math.sin(time*5.1+seed+u*14.0));
          const taper=Math.pow(Math.max(.0001,1-u),smoke?.54:.88);
          const span=width*(smoke?.33:.31)*taper*flare*
            (smoke?1.08:(.72+.26*Math.sin(u*7+seed-time*1.6)))+
            (j===STEPS?.0003:0);
          const rise=birthY+parcel.y*pulse;
          const base=((i*2+plane)*(STEPS+1)+j)*4*3;
          const widths=[-span,-span*.38,span*.38,span];
          for(let k=0;k<4;k++){
            const ix=base+k*3,offset=widths[k];
            const bend=u*(1-u)*Math.sin(time*2.6+seed)*.11;
            data[ix]=centerX+dx*offset-bend*dz;
            data[ix+1]=rise;
            data[ix+2]=centerZ+dz*offset+bend*dx;
          }
        }
      }
    }
    mesh.geometry.attributes.position.needsUpdate=true;
    // Frustum culling is disabled on these moving procedural meshes, so
    // expensive per-frame bounding sphere recomputation is unnecessary.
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
      art.scorch.scale.setScalar(radius*1.09);
      art.scorch.material.opacity=.46+.11*Math.sin(elapsed*2.9+art.phase);
      art.glow.scale.set(radius*1.9,radius*1.45,1);
      art.glow.material.uniforms.clock.value=elapsed+art.phase;
      art.glow.material.uniforms.strength.value=.8+.2*Math.sin(elapsed*6.1+art.phase);
      const phase=elapsed+art.phase;
      const frame=Math.min(.05,Math.max(0,Number.isFinite(dt)?dt:0));
      // Inherit ambient wind when the level provides it, otherwise use
      // slowly changing outdoor gusts. No gameplay spread rules are altered.
      const ambient=scene.userData.fireWind;
      const windX=Number.isFinite(ambient?.x)?ambient.x:Math.sin(elapsed*.27)*.80+Math.cos(elapsed*.59)*.26;
      const windZ=Number.isFinite(ambient?.z)?ambient.z:Math.cos(elapsed*.23)*.65;
      const sourceX=art.lastWorld&&frame>.0001?(center.x-art.lastWorld.x)/frame:0;
      const sourceZ=art.lastWorld&&frame>.0001?(center.z-art.lastWorld.z)/frame:0;
      if(!art.lastWorld)art.lastWorld=center.clone();else art.lastWorld.copy(center);
      const inputs={windX,windZ,sourceX,sourceZ,width:radius,height};
      art.flameFlow.advance(frame,inputs);
      art.smokeFlow.advance(frame,{...inputs,height:height*1.28,width:radius*.91});
      draw(art.flames,PLUMES,radius,height,phase,art.phase,false,target.kind,size.y,art.flameFlow);
      draw(art.smoke,Math.max(2,Math.floor(PLUMES/2)),radius*.91,height*1.28,phase*.83,art.phase,true,target.kind,size.y,art.smokeFlow);
      const a=art.embers.geometry.attributes.position.array,emberParcel={x:0,y:0,z:0};
      for(let k=0;k<art.emberCount;k++){
        const t=(elapsed*(.36+(k%5)*.115)+k*.137+art.phase)%1;
        const ang=k*2.399+elapsed*(.38+(k%4)*.13);
        const ziggle=Math.sin(t*11+ang)*radius*.12*t;
        const parcel=art.flameFlow.sample(k%PLUMES,Math.min(STEPS,Math.floor(t*STEPS)),emberParcel);
        a[k*3]=Math.cos(ang)*radius*(.2+.38*t)+ziggle+parcel.x*.7;
        a[k*3+1]=height*(.14+1.08*t*t)+parcel.y*.65;
        a[k*3+2]=Math.sin(ang)*radius*(.2+.38*t)+parcel.z*.7;
      }
      art.embers.geometry.attributes.position.needsUpdate=true;
      art.embers.geometry.computeBoundingSphere();
      if(!brightest||camera&&center.distanceToSquared(camera.position)<closest){brightest=target;closest=camera?center.distanceToSquared(camera.position):0;}
    }
    if(brightest?.fireArt){light.position.copy(brightest.fireArt.root.position).add(new T.Vector3(0,1.1,0));light.intensity=(mobile?.8:1.35)*(.91+.09*Math.sin(elapsed*9));light.distance=7;}else light.intensity=0;
  }
  function clear(){for(const t of [...effects])remove(t);}
  return {make,remove,update,clear,metrics:()=>({burning:effects.size,limit:MAX_FIRES,physics:'buoyancy-wind-turbulence-v213',simulatedPlumes:[...effects].reduce((n,t)=>n+(t.fireArt?PLUMES+Math.max(2,Math.floor(PLUMES/2)):0),0)})};
}
