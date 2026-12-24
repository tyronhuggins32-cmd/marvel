// Purely decorative comic-print accent for an already-active game visualization.
// Original coat remains intact, with asymmetric violet/gilt screen glints.
// No game state is read or written here; callers supply an opaque art amount.
const clamp=x=>Math.min(1,Math.max(0,Number.isFinite(x)?x:0));
export function createVehicleComicAccent246(T){
 const records=new Map();
 let clock=0;
 function remove(root){
  const r=records.get(root);if(!r)return;
  for(const {mesh,original,accent} of r.parts)if(mesh.material===accent)mesh.material=original;
  for(const mat of r.materials.values())mat.dispose();
  records.delete(root);
 }
 function attach(root){
  const r={parts:[],materials:new Map(),amount:{value:0},clock:{value:0}};
  const base=root.userData?.paint;
  const attachMesh=mesh=>{
   if(!mesh.isMesh||!mesh.material?.color||Array.isArray(mesh.material)||(root.isGroup&&mesh.material!==base))return;
   const original=mesh.material;let accent=r.materials.get(original);
   if(!accent){
    accent=original.clone();r.materials.set(original,accent);
    const before=original.onBeforeCompile,cacheKey=original.customProgramCacheKey();
    accent.customProgramCacheKey=()=>cacheKey+'-comic-coat246';
    accent.onBeforeCompile=shader=>{
     before?.call(accent,shader);
     shader.uniforms.comicAccent={value:0};shader.uniforms.comicClock={value:0};
     shader.uniforms.comicAccent=r.amount;shader.uniforms.comicClock=r.clock;
     shader.vertexShader='varying vec3 vComicCoat;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vComicCoat=position;');
     shader.fragmentShader='varying vec3 vComicCoat;uniform float comicAccent,comicClock;\n'+shader.fragmentShader.replace('#include <dithering_fragment>',`
      // A hand-printed highlight moves diagonally across the existing paint.
      // Purple/peach ink is decorative, not a replacement vehicle material.
      float stripe=sin(vComicCoat.z*3.6+vComicCoat.x*2.8-vComicCoat.y*1.2-comicClock*1.7);
      float glint=smoothstep(.60,.91,stripe);
      float trim=smoothstep(.91,.97,stripe);
      float grain=(sin(vComicCoat.x*87.+vComicCoat.y*50.)*sin(vComicCoat.z*87.-vComicCoat.y*75.));
      vec3 orchid=vec3(.41,.36,.72),peach=vec3(1.,.75,.38),paper=vec3(1.,.94,.76);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,orchid,comicAccent*(.13+.13*glint));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,peach,comicAccent*.34*glint);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,paper,comicAccent*.36*trim);
      gl_FragColor.rgb+=grain*.018*comicAccent*glint;
      #include <dithering_fragment>
     `);
    };
   }
   mesh.material=accent;r.parts.push({mesh,original,accent});
  };
  if(root.isMesh)attachMesh(root);else root.traverse(attachMesh);
  records.set(root,r);return r;
 }
 function set(root,amount){
  if(!root)return;
  amount=clamp(amount);if(amount<=0||!root.visible||!root.parent){remove(root);return;}
  const r=records.get(root)||attach(root);
  r.amount.value=amount;r.clock.value=clock;
 }
 function update(dt){
  clock=(clock+(Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0))%(Math.PI*2/1.7);
  for(const [root,r] of records){
   if(!root.parent||!root.visible){remove(root);continue;}
   r.clock.value=clock;
  }
 }
 function clear(){for(const root of records.keys())remove(root);}
 return {set,update,clear,remove,metrics:()=>({active:records.size,materials:[...records.values()].reduce((sum,r)=>sum+r.materials.size,0)})};
}
