// Lightweight image-based lighting in stressed mobile frames. Existing
// texture/UV, custom material effects, shadows, normal and specular response
// remain. The uniform can switch without compiling a new shader.
export function createMobileLight275(T,enabled=true){
 const fast={value:0},seen=new WeakSet();let count=0;
 const chunk=T.ShaderChunk.lights_fragment_maps;
 function register(m){if(!enabled||!m||seen.has(m)||!m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)return;seen.add(m);
  const old=m.onBeforeCompile,key=m.customProgramCacheKey();m.userData.fastLight275Plain=old===T.Material.prototype.onBeforeCompile;
  m.onBeforeCompile=function(shader,renderer){old.call(this,shader,renderer);if(!shader.fragmentShader.includes('#include <lights_fragment_maps>'))return;
   shader.uniforms.fastLight275=fast;shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float fastLight275;');
   const physical=T.ShaderChunk.lights_physical_pars_fragment,signature='vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {';
   if(physical.includes(signature))shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_pars_fragment>',physical.replace(signature,signature+`
 if(fastLight275>.5){vec3 h=normalize(lightDir+viewDir);float exponent=mix(3.0,48.0,1.0-material.roughness);float nh=max(dot(normal,h),0.0);return material.specularColor*pow(nh,exponent)*(exponent+2.0)*.0397887; }
`));
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`if(fastLight275>.5){
     #if defined( RE_IndirectDiffuse )
      RE_IndirectDiffuse(irradiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
      reflectedLight.indirectDiffuse+=material.diffuseColor*iblIrradiance*.318309886;
     #endif
     #if defined( RE_IndirectSpecular )
      reflectedLight.indirectSpecular+=radiance*material.specularColor*(.35+.65*(1.0-material.roughness));
     #endif
    }else{
${T.ShaderChunk.lights_fragment_end}
}`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_maps>',`if(fastLight275>.5){
    #if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
     vec3 wn=normalize(inverseTransformDirection(geometryNormal,viewMatrix));
     float sky=clamp(wn.y*.5+.5,0.,1.);
     iblIrradiance+=mix(vec3(.38,.38,.29),vec3(.72,.84,1.02),sky)*envMapIntensity*3.14159265;
     radiance+=mix(vec3(.28,.30,.24),vec3(.53,.66,.85),sky)*envMapIntensity;
    #endif
    #if defined( RE_IndirectDiffuse ) && defined( USE_LIGHTMAP )
     irradiance+=texture2D(lightMap,vLightMapUv).rgb*lightMapIntensity;
    #endif
   }else{
${chunk}
}`);
  };m.customProgramCacheKey=()=>key+':mobile-light275';m.needsUpdate=true;count++;
 }
 function scan(root){if(!enabled||!root)return;root.traverseVisible(o=>{if(!o.isMesh||o.layers.mask===0)return;if(Array.isArray(o.material))o.material.forEach(register);else register(o.material);});}
 return {scan,set(v){fast.value=v?1:0;},metrics:()=>({fast:!!fast.value,materials:count})};
}
