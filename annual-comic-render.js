import {upscalePlan276} from './upscale-plan276.js?v=276';
// Original live 3D illustration pass inspired by the Annual 17 printed pages.
// No stored comic art, no change to movement, physics, collision, or story.
export const COMIC_STYLE_KEY='ff17.art.style';
export const COMIC_STYLES=['illustrated','clean'];
export function readComicStyle(store){try{const v=(store??globalThis.localStorage)?.getItem(COMIC_STYLE_KEY);return COMIC_STYLES.includes(v)?v:'illustrated';}catch{return 'illustrated';}}
export function saveComicStyle(style,store){const v=COMIC_STYLES.includes(style)?style:'illustrated';try{(store??globalThis.localStorage)?.setItem(COMIC_STYLE_KEY,v);}catch{}return v;}
export function comicTargetSize(w,h,maxPixels=2450000){w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));const f=Math.min(1,Math.sqrt(maxPixels/(w*h)));return {width:Math.max(1,Math.floor(w*f)),height:Math.max(1,Math.floor(h*f))};}
const vertex=`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}
`;
const fragment=`
 uniform sampler2D tScene;
 uniform sampler2D tDepth;
 uniform vec2 uTexel;
 uniform vec2 uOutput;
 uniform float uNear;
 uniform float uFar;
 uniform float uDepthEnabled;
 uniform float uStrength;
 uniform float uMotionBlur;
 uniform float uArtEnabled;
 uniform float uSharp272;
 uniform float uSplit276;
 varying vec2 vUv;
 float luma(vec3 c){return dot(max(c,vec3(0.0)),vec3(.2126,.7152,.0722));}
 float softLum(vec3 c){float l=luma(c);return l/(1.0+l);}
 float distanceAt(vec2 uv){float d=texture2D(tDepth,uv).r;return (uNear*uFar)/max(.0001,uFar-d*(uFar-uNear));}
 void main(){
  vec3 c=texture2D(tScene,vUv).rgb;
  // Optional low-cost radial speed impression; the center and HUD stay
  // crisp, and the default OFF path incurs no additional sample work.
  if(uMotionBlur>.002){
   vec2 radial=vUv-vec2(.5);float mask=smoothstep(.23,.68,length(radial))*uMotionBlur;
   vec2 offset=radial*(.024*mask);
   vec3 streak=(texture2D(tScene,clamp(vUv-offset,vec2(0.),vec2(1.))).rgb+texture2D(tScene,clamp(vUv-offset*2.,vec2(0.),vec2(1.))).rgb)*.5;
   c=mix(c,streak,mask*.63);
  }
  vec2 dx=vec2(uTexel.x,0.0),dy=vec2(0.0,uTexel.y);
  vec3 left=texture2D(tScene,vUv-dx).rgb,right=texture2D(tScene,vUv+dx).rgb;
  vec3 down=texture2D(tScene,vUv-dy).rgb,up=texture2D(tScene,vUv+dy).rgb;
  // Edge-aware reconstruction: no new painted detail or ringing outside the
  // neighborhood. Keep the full-size output while the 3D pass adapts.
  vec3 low=min(c,min(min(left,right),min(down,up)));
  vec3 high=max(c,max(max(left,right),max(down,up)));
  float span=max(.001,luma(high-low));
  float strength=uSharp272*(1.0-smoothstep(.23,.85,span/(.15+luma(c))));
  c=clamp(c+(c-(left+right+down+up)*.25)*strength,low,high);
  if(uArtEnabled<.5){gl_FragColor=vec4(max(c,vec3(0.)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   return;
  }
  float shade=softLum(c);
  float edge=max(abs(softLum(left)-softLum(right)),abs(softLum(down)-softLum(up)));
  float cEdge=max(length(left-right),length(down-up))/(1.0+luma(c));
  float ink=smoothstep(.055,.24,edge)*.76+smoothstep(.15,.58,cEdge)*.17;
  if(uDepthEnabled>.5){
    float z=distanceAt(vUv);
    float zl=distanceAt(vUv-dx),zr=distanceAt(vUv+dx),zd=distanceAt(vUv-dy),zu=distanceAt(vUv+dy);
    float dz=max(abs(zl-zr),abs(zd-zu));
    float occlusion=(smoothstep(.012,.15,(z-zl)/max(z,1.0))+smoothstep(.012,.15,(z-zr)/max(z,1.0))+smoothstep(.012,.15,(z-zd)/max(z,1.0))+smoothstep(.012,.15,(z-zu)/max(z,1.0)))*.25;
    c*=1.0-occlusion*.12;
    float contour=smoothstep(.032,.16,dz/max(1.0,z));
    ink=max(ink,contour*.73);
  }
  // Preserve saturation and printed hues while gently simplifying light into
  // discrete bands and applying a rotated Ben-Day dot field in the midtones.
  float l=max(.001,luma(c)),band=floor(shade*7.0+.5)/7.0;
  float quant=clamp((min(.965,band)/(1.01-min(.965,band)))/l,.74,1.23);
  float bright=1.0-smoothstep(.50,.78,shade);
  c=mix(c,c*quant,.20*bright*uStrength);
  c=max(vec3(0.0),mix(vec3(luma(c)),c,1.0+.13*bright*uStrength));
  vec2 paper=vUv*uOutput;
  vec2 screen=mat2(.7071,-.7071,.7071,.7071)*paper/4.5;
  vec2 cell=fract(screen)-.5;
  float radius=mix(.10,.31,(1.0-shade));
  float dotInk=(1.0-smoothstep(radius-.04,radius+.04,length(cell)))*smoothstep(.10,.22,shade)*(1.0-smoothstep(.52,.80,shade));
  if(uSplit276<.5)c*=1.0-dotInk*.045*uStrength;
  // Color-based edges have deliberately lighter ink; depth edges are bolder
  // to draw actual silhouettes of the rendered building/character geometry.
  vec3 inkColor=vec3(.012,.011,.018)*(1.0+shade*.7);
  c=mix(c,inkColor,clamp(ink*.66*uStrength,0.0,.75));
  gl_FragColor=vec4(max(c,vec3(0.0)),uSplit276>.5?shade:1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;
// The expensive illustration resolve is evaluated once per scene pixel
// when upscaling. The final presentation pass is a single texture sample;
// paper stays at native output resolution instead of being blurred.
const output276=`
 uniform sampler2D tResolved;
 uniform vec2 uOutput;
 uniform float uPaper;
 varying vec2 vUv;
 void main(){
  vec4 resolved=texture2D(tResolved,vUv);vec3 c=resolved.rgb;
  if(uPaper>.5){
   float shade=resolved.a;vec2 paper=vUv*uOutput;
   vec2 screen=mat2(.7071,-.7071,.7071,.7071)*paper/4.5;
   vec2 cell=fract(screen)-.5;float radius=mix(.10,.31,(1.0-shade));
   float dotInk=(1.0-smoothstep(radius-.04,radius+.04,length(cell)))*smoothstep(.10,.22,shade)*(1.0-smoothstep(.52,.80,shade));
   c*=1.0-dotInk*.045;
  }
  gl_FragColor=vec4(max(c,vec3(0.)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;
export function createAnnualComicRenderer(T,renderer,{style=readComicStyle(),detail=true,pixelBudget=2450000,mobile=false}={}){
 let sceneScale=1,bypass=mobile&&detail===false,motionBlur=0,current=style,renderTarget=null,resolvedTarget=null,broken=false,lastWidth=0,lastHeight=0,lastScene=null,lastStats={calls:0,triangles:0,pixels:0},budget=Math.max(2450000,Math.min(8294400,pixelBudget));
 const output=new T.Vector2(),postScene=new T.Scene(),postCamera=new T.Camera();
 const u={tScene:{value:null},tDepth:{value:null},uTexel:{value:new T.Vector2(1,1)},uOutput:{value:new T.Vector2(1,1)},uNear:{value:.1},uFar:{value:200},uDepthEnabled:{value:1},uStrength:{value:1},uMotionBlur:{value:0},uArtEnabled:{value:1},uSharp272:{value:0},uSplit276:{value:0}};
 const material=new T.ShaderMaterial({name:'Annual 17 illustrated ink and halftone',uniforms:u,vertexShader:vertex,fragmentShader:fragment,depthTest:false,depthWrite:false,toneMapped:true});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);quad.frustumCulled=false;postScene.add(quad);
 const outputScene=new T.Scene(),outputUniforms={tResolved:{value:null},uOutput:{value:new T.Vector2()},uPaper:{value:0}};
 const outputMaterial=new T.ShaderMaterial({name:'Native-resolution illustrated presentation',uniforms:outputUniforms,vertexShader:vertex,fragmentShader:output276,depthWrite:false,depthTest:false,toneMapped:true});
 const outputQuad=new T.Mesh(quad.geometry,outputMaterial);outputQuad.frustumCulled=false;outputScene.add(outputQuad);
 function resolved(w,h,type){
  if(resolvedTarget&&resolvedTarget.width===w&&resolvedTarget.height===h&&resolvedTarget.texture.type===type)return;
  resolvedTarget?.dispose();resolvedTarget=new T.WebGLRenderTarget(w,h,{type,format:T.RGBAFormat,depthBuffer:false,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  resolvedTarget.texture.colorSpace=T.LinearSRGBColorSpace;resolvedTarget.texture.generateMipmaps=false;outputUniforms.tResolved.value=resolvedTarget.texture;
 }
 function allocate(w,h){
  if(renderTarget&&w===lastWidth&&h===lastHeight)return;
  renderTarget?.dispose();lastWidth=w;lastHeight=h;
  const hdr=renderer.extensions?.has?.('EXT_color_buffer_float')&&!(mobile&&w*h>3500000);
  renderTarget=new T.WebGLRenderTarget(w,h,{type:hdr?T.HalfFloatType:T.UnsignedByteType,format:T.RGBAFormat,depthBuffer:true,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  renderTarget.texture.colorSpace=T.LinearSRGBColorSpace;renderTarget.texture.generateMipmaps=false;
  renderTarget.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);renderTarget.depthTexture.minFilter=renderTarget.depthTexture.magFilter=T.NearestFilter;
  u.tScene.value=renderTarget.texture;u.tDepth.value=renderTarget.depthTexture;u.uTexel.value.set(1/w,1/h);
 }
 function render(scene,camera){
  if(lastScene!==scene){renderer.shadowMap.needsUpdate=true;lastScene=scene;}
  if(!renderer.capabilities?.isWebGL2&&!renderer.extensions?.has?.('WEBGL_depth_texture'))broken=true;
  if(broken||((bypass||current!=='illustrated')&&motionBlur<.002&&sceneScale>=.995)||renderer.getRenderTarget()!==null){renderer.render(scene,camera);lastStats={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,pixels:renderer.domElement.width*renderer.domElement.height};return;}
  try{
   renderer.getDrawingBufferSize(output);
   const dims=comicTargetSize(output.x*sceneScale,output.y*sceneScale,budget);allocate(dims.width,dims.height);
   u.uOutput.value.copy(output);u.uNear.value=camera.near||.1;u.uFar.value=camera.far||200;u.uDepthEnabled.value=detail&&!bypass&&current==='illustrated'?1:0;u.uStrength.value=1;u.uArtEnabled.value=current==='illustrated'&&!bypass?1:0;u.uSharp272.value=mobile?Math.min(.64,.20+(1-sceneScale)*1.18):.15;u.uMotionBlur.value=motionBlur;
   renderer.setRenderTarget(renderTarget);renderer.render(scene,camera);lastStats={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,pixels:dims.width*dims.height,outputPixels:output.x*output.y};
   const plan=upscalePlan276(dims.width,dims.height,output.x,output.y);
   // Full-resolution high quality path is the original shader exactly.
   u.uSplit276.value=plan.split?1:0;
   if(plan.split){
    resolved(dims.width,dims.height,renderTarget.texture.type);
    renderer.setRenderTarget(resolvedTarget);renderer.render(postScene,postCamera);
    outputUniforms.uOutput.value.copy(output);outputUniforms.uPaper.value=u.uArtEnabled.value;
    renderer.setRenderTarget(null);renderer.render(outputScene,postCamera);
   }else{renderer.setRenderTarget(null);renderer.render(postScene,postCamera);}
   lastStats.post276={split:plan.split,heavyPixels:plan.split?plan.scenePixels:plan.outputPixels,outputPixels:plan.outputPixels};
  }catch(err){
   renderer.setRenderTarget(null);broken=true;console.warn('Illustrated mode unavailable; continuing with clean rendering.',err);renderer.render(scene,camera);
  }
 }
 return {render,setSceneScale(v){sceneScale=Math.max(.35,Math.min(1,Number(v)||1));return sceneScale;},get sceneScale(){return sceneScale;},setBypass(v){bypass=!!v;},setStyle(v){current=COMIC_STYLES.includes(v)?v:'illustrated';if(current==='clean'&&motionBlur<.002&&renderTarget){renderTarget.dispose();renderTarget=null;resolvedTarget?.dispose();resolvedTarget=null;outputUniforms.tResolved.value=null;u.tScene.value=u.tDepth.value=null;lastWidth=lastHeight=0;}return current;},setDetail(v){detail=!!v;},setMotionBlur(v){motionBlur=Math.max(0,Math.min(.75,Number(v)||0));return motionBlur;},get motionBlur(){return motionBlur;},setPixelBudget(v){budget=Math.max(2450000,Math.min(8294400,Number(v)||2450000));},get targetSize(){return {width:lastWidth,height:lastHeight,budget};},get stats(){return {...lastStats};},get style(){return current;},get enabled(){return current==='illustrated'&&!broken;},dispose(){renderTarget?.dispose();resolvedTarget?.dispose();material.dispose();outputMaterial.dispose();quad.geometry.dispose();}};
}
