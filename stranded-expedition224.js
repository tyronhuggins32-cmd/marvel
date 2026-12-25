// Reference-led, original scene interactions for Annual 17 pp.2–6.
// Environmental observation is continuous player movement; no new hazards,
// damage mechanics, collision changes, or scripted movement.
export const STRANDED_SURVEYS224=Object.freeze({
 5:Object.freeze([
  {id:'crown',x:-25.8,z:-44.25,label:'Violet crowns',text:'The purple seed clusters are much taller than an ordinary vegetable.'},
  {id:'ground',x:-27.55,z:-46.00,label:'Bare ground',text:'Not one weed or fallen leaf. Every inch of the soil seems groomed.'},
  {id:'repetition',x:-23.95,z:-45.80,label:'Repeated rows',text:'The same shape, the same height, the same spacing. These rows look manufactured.'}
 ]),
 6:Object.freeze([
  {id:'inlet',x:-29.20,z:-48.80,label:'Irrigation rail',text:'The metal pipes are arranged as precisely as the plants themselves.'},
  {id:'valve',x:-30.55,z:-49.85,label:'Running valve',text:'The irrigation is running, but there is nobody tending it.'},
  {id:'liquid',x:-29.10,z:-50.90,label:'Pale liquid',text:'The opaque, white pool is not water. It looks like milk.'}
 ])
});
export function createStrandedSurvey224(){return {stage:-1,found:new Set(),target:null,dwell:0,completed:false};}
export function surveyRoute224(s,stage,x,z){
 return (STRANDED_SURVEYS224[stage]||[]).filter(p=>s.stage!==stage||!s.found.has(p.id))
  .map(p=>({...p,distance:Math.hypot(x-p.x,z-p.z)})).sort((a,b)=>a.distance-b.distance)[0]||null;
}
export function advanceSurvey224(s,stage,x,z,dt,{speed=0,grounded=true,paused=false,focused=true}={}){
 const survey=STRANDED_SURVEYS224[stage];if(!survey)return null;
 if(s.stage!==stage){s.stage=stage;s.found.clear();s.target=null;s.dwell=0;s.completed=false;}
 if(s.completed)return {complete:true,remaining:0,near:null,progress:1};
 const near=surveyRoute224(s,stage,x,z);
 const eligible=near&&near.distance<1.12&&speed<1.1&&grounded&&!paused&&focused;
 if(!eligible){s.target=null;s.dwell=0;return {near,remaining:survey.length-s.found.size,progress:0};}
 if(s.target!==near.id){s.target=near.id;s.dwell=0;}
 s.dwell=Math.min(.65,s.dwell+Math.max(0,Math.min(.12,dt)));
 if(s.dwell<.65)return {near,remaining:survey.length-s.found.size,progress:s.dwell/.65};
 s.found.add(near.id);s.dwell=0;s.target=null;s.completed=s.found.size===survey.length;
 return {near,recorded:near,remaining:survey.length-s.found.size,progress:1,complete:s.completed};
}
// Tall crop curtains and irrigation supports recreate the visual language
// of the reference field: a deliberate rhythm of green stalks and purple
// seedheads, with a clear playable path between every pair of rows.
export function createStrandedField224(T,parent,{mobile=false}={}){
 const root=new T.Group();root.name='Tall regimental field · Annual 17 pp.5–6';parent.add(root);
 let seed=22117;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const obj=new T.Object3D(),col=new T.Color(),t={value:0},mood={value:0},playerXZ={value:new T.Vector2(0,0)},viewXZ={value:new T.Vector2(0,4)};
 const bladeP=[],bladeI=[];
 for(let j=0;j<=8;j++){const u=j/8,w=.10*Math.pow(Math.sin(Math.PI*u),.63)+.006;for(let side of [-1,1])bladeP.push(side*w,u,Math.pow(u,2)*.23);}
 for(let j=0;j<8;j++){let i=j*2;bladeI.push(i,i+2,i+1,i+1,i+2,i+3);}
 const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute(bladeP,3));blade.setIndex(bladeI);blade.computeVertexNormals();
 const growingMat=(name,color)=>{const m=new T.MeshStandardMaterial({color,roughness:.91,side:T.DoubleSide});m.onBeforeCompile=s=>{
 const crop=!name.includes('roadside');
 s.uniforms.cropClock224=t;s.uniforms.cropMood224=mood;
 if(crop){
  s.uniforms.cropPlayer224=playerXZ;s.uniforms.cropView224=viewXZ;
  s.fragmentShader='varying vec2 cropLocal224;uniform vec2 cropPlayer224;uniform vec2 cropView224;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 corridor224=cropView224-cropPlayer224;
 float along224=clamp(dot(cropLocal224-cropPlayer224,corridor224)/max(.01,dot(corridor224,corridor224)),0.,1.);
 float dist224=length(cropLocal224-(cropPlayer224+corridor224*along224));
 float visible224=smoothstep(.38,.96,dist224);
 float grain224=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 if(grain224>visible224)discard;`);
 }
 s.vertexShader='uniform float cropClock224; uniform float cropMood224;\n'+(crop?'varying vec2 cropLocal224;\n':'')+s.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
float phase=instanceMatrix[3].z*.8+instanceMatrix[3].x*.19;
float harmonic=sin(cropClock224*.95+phase)*.012*(1.-cropMood224);
float uncanny=smoothstep(.65,.9,cropMood224)*sin(cropClock224*1.7+instanceMatrix[3].z*.32)*.034;
mvPosition.x+=pow(max(0.,mvPosition.y),1.5)*(harmonic+uncanny);
#endif
${crop?'cropLocal224=mvPosition.xz;':''}
mvPosition=modelViewMatrix*mvPosition; gl_Position=projectionMatrix*mvPosition;`);};m.customProgramCacheKey=()=>name;return m;};
 const strip=[],blooms=[],pipes=[],support=[],roadGrass=[];
 for(let r=0;r<7;r++){
  const x=-39+r*3.25;
  for(let j=0;j<9;j++){
   const z=-64.47+j*3.05;
   for(let k=0;k<(mobile?7:10);k++){
    const a=k*2.399+r*.21,jitter=(random()-.5)*.32;
    strip.push({x:x+jitter,y:.045+(k%3)*.13,z:z+(random()-.5)*.55,rx:0,ry:a,rz:(random()-.5)*.18,sx:.65+random()*.26,sy:1.94+random()*.31,sz:.85,c:k%3===0?0x638838:k%3===1?0x86a34b:0xa0ad52});
   }
   for(let k=0;k<6;k++){
    const a=k*2.41,rad=.13*(1-k/9);
    blooms.push({x:x+Math.sin(a)*rad,y:1.63+k*.145,z:z+Math.cos(a)*.12,rx:0,ry:a,rz:.07,sx:.19-k*.014,sy:.29,sz:.175-k*.013,c:k%2?0x78305d:0x9f4676});
   }
  }
  if(r<6){
   const px=x+1.38;
   pipes.push({x:px,y:.39,z:-52,rx:Math.PI/2,ry:0,rz:0,sx:1,sy:28,sz:1,c:0x899598});
   pipes.push({x:px,y:.83,z:-52,rx:Math.PI/2,ry:0,rz:0,sx:1,sy:28,sz:1,c:0x7d888b});
   for(let z=-65;z<=-39;z+=4.3){support.push({x:px,y:.47,z,rx:0,ry:0,rz:0,sx:.075,sy:.92,sz:.075,c:0x738184});}
  }
 }
 // P.2 and p.4: tall irregular grass along the wooden roadside fence.
 // Sparse near the actual interaction spaces so the navigation remains clear.
 for(let side of [-1,1])for(let j=0;j<78;j++){
  const z=-63+j*1.92+(random()-.5)*.8;
  if(z>-53&&z<-34&&side<0||z>-25&&z<-12&&side>0)continue;
  for(let k=0;k<7;k++)roadGrass.push({x:side*(9.1+random()*1.9),y:0,z:z+(random()-.5)*1.25,rx:0,ry:random()*Math.PI*2,rz:(random()-.5)*.32,sx:.5+random()*.25,sy:k<4?.68+random()*.85:.31+random()*.36,sz:.7,c:k%2?0x819849:0x526f35});
 }
 const batch=(items,g,m,name)=>{const im=new T.InstancedMesh(g,m,items.length);im.name=name;im.receiveShadow=true;
  for(let i=0;i<items.length;i++){const q=items[i];obj.position.set(q.x,q.y,q.z);obj.rotation.set(q.rx,q.ry,q.rz);obj.scale.set(q.sx,q.sy,q.sz);obj.updateMatrix();im.setMatrixAt(i,obj.matrix);col.setHex(q.c);im.setColorAt(i,col);}im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;im.computeBoundingSphere();root.add(im);return im;};
 batch(strip,blade,growingMat('Field 224 narrow upright leaves',0xffffff),'Dense tall inner foliage');
 batch(blooms,new T.SphereGeometry(1,mobile?7:9,6),growingMat('Field 224 violet buds',0xffffff),'Repeated violet seed clusters');
 batch(pipes,new T.CylinderGeometry(.049,.054,1,8),new T.MeshStandardMaterial({color:0xffffff,roughness:.58,metalness:.25}),'Twin visible irrigation rails');
 batch(support,new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.70}),'Rail support posts');
 batch(roadGrass,blade,growingMat('Field 224 roadside grass',0xffffff),'Tall roadside fence grass');
 function update(dt,unease,{x=0,z=0,cameraX=0,cameraZ=4}={}){t.value+=Math.max(0,Math.min(.10,dt));mood.value=Math.max(0,Math.min(1,unease||0));playerXZ.value.set(x,z);viewXZ.value.set(cameraX,cameraZ);}
 return {root,update,metrics:()=>({stock:strip.length,extraBlooms:blooms.length,rails:pipes.length,roadGrass:roadGrass.length,drawables:root.children.length})};
}
