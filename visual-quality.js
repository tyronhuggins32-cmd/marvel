// Shared mobile/desktop render-quality policy. No gameplay or physics impact.
export const QUALITY_KEY='ff17.graphics.quality';
export const QUALITY_PRESETS=['performance','balanced','cinematic','ultra4k'];
export const ULTRA_PIXELS=3840*2160;
export function qualityPixelBudget(mode){return mode==='ultra4k'?ULTRA_PIXELS:2450000;}
export function readQuality(store,mobile=false){try{store??=globalThis.localStorage;let p=store?.getItem(QUALITY_KEY);if(mobile&&!store?.getItem('ff17.graphics.clarity272')){if(p==='performance'){p='balanced';store?.setItem(QUALITY_KEY,p)}store?.setItem('ff17.graphics.clarity272','1');}return QUALITY_PRESETS.includes(p)?p:'balanced'}catch{return 'balanced'}}
export function setQuality(p,store){if(!QUALITY_PRESETS.includes(p))p='balanced';try{store??=globalThis.localStorage;store?.setItem(QUALITY_KEY,p)}catch{}return p;}
export function ultraTarget(width,height,maxDimension=4096){
 const w=Math.max(1,Number(width)||1920),h=Math.max(1,Number(height)||1080),landscape=w>=h;
 const targetW=Math.min(landscape?3840:2160,maxDimension),targetH=Math.min(landscape?2160:3840,maxDimension);
 const ratio=Math.min(targetW/w,targetH/h,Math.sqrt(ULTRA_PIXELS/(w*h)));
 return {ratio,width:Math.max(1,Math.floor(w*ratio)),height:Math.max(1,Math.floor(h*ratio)),pixels:ULTRA_PIXELS};
}
export function spec(p,mobile,dpr=1,viewport=null){
 if(p==='ultra4k'){
  const {ratio}=ultraTarget(viewport?.width||globalThis.innerWidth||1920,viewport?.height||globalThis.innerHeight||1080,viewport?.maxDimension||4096);
  return {min:Math.min(ratio,mobile?.94:.80),max:ratio,shadow:true,size:mobile?768:2048,budget:ULTRA_PIXELS,adaptive:true};
 }
 let q=p==='performance'?{min:mobile?.78:.58,max:mobile?1.02:1.1,shadow:false,size:512}:p==='cinematic'?{min:mobile?.95:.62,max:mobile?1.60:1.85,shadow:true,size:mobile?768:1536}:{min:mobile?.90:.60,max:mobile?1.35:1.5,shadow:!mobile,size:mobile?512:1024};
 return {...q,min:Math.min(q.min,dpr),max:Math.min(q.max,dpr),budget:2450000};
}
// Conservative mobile boot, rapid load shedding and slow, hysteretic recovery.
export function adaptableQuality(p,mobile,dpr=1,viewport=null){
 const config=spec(p,mobile,dpr,viewport);
 const ratio=mobile?Math.max(config.min,Math.min(config.max,p==='ultra4k'?1.12:p==='cinematic'?1.20:p==='performance'?.90:1.08)):config.max;
 return {config,mode:p,mobile,avg:1/60,timer:0,good:0,ratio,shadowTime:0,outputRatio:mobile?Math.min(config.max,Math.min(dpr,1.5)):ratio};
}
export function adjustQuality(state,rawDt){
 if(!Number.isFinite(rawDt)||rawDt<=0||rawDt>1.5)return null;
 const elapsed=Math.min(.25,rawDt),q=state.config;
 state.avg+=(elapsed-state.avg)*(1-Math.exp(-elapsed*4));
 state.timer+=elapsed;
 state.good=state.avg<.020?state.good+elapsed:0;
 let next=state.ratio;
 if(state.avg>.026&&state.timer>=.65){
  const factor=state.avg>.055?.83:state.avg>.038?.88:.94;
  next=Math.max(q.min,state.ratio*factor);state.timer=0;state.good=0;
 }else if(state.good>=3&&state.timer>=3){
  next=Math.min(q.max,state.ratio+Math.max(.15,(q.max-state.ratio)*.22));state.timer=0;state.good=0;
 }
 if(Math.abs(next-state.ratio)<.015)return null;
 // Avoid reallocation for fractional DPI noise.
 state.ratio=next;return next;
}
export function qualityFrame262(state,rawDt,renderer,comicRenderer,{shadowMotion=true,framePolicy=null}={}){
 const stalled=rawDt>1.5;
 state.longFrames=stalled?(state.longFrames||0)+1:0;
 const actualDt=stalled&&state.longFrames>=2?.25:rawDt;
 const ratio=adjustQuality(state,framePolicy&&state.mobile?actualDt*(16.67/(framePolicy.targetFrameMs||16.67)):actualDt);
 // Canvas density stays crisp; only the scene target follows GPU pressure.
 // Give both the geometry and fill-rate budget a chance to recover; keep
 // the presentation canvas at the chosen output density, and lower only
 // the internal scene while actual frame delivery is struggling.
 const chosen=state.mobile&&framePolicy?Math.min(state.ratio,framePolicy.maxRatio):state.ratio;
 state.effectiveRatio=chosen;const output=state.mobile?Math.max(state.outputRatio,chosen):state.ratio;
 // The render budget may change independently of the old ratio ramp.
 // Keep output density and internal target in sync through every tier.
 const outputChanged=renderer.getPixelRatio?Math.abs(renderer.getPixelRatio()-output)>.035:ratio!==null;
 if(outputChanged)renderer.setPixelRatio(output);
 const actualOutput=renderer.getPixelRatio?.()||output;
 comicRenderer.setSceneScale?.(chosen/Math.max(.01,actualOutput));
 // Preserve depth ink when there is headroom, use the cheaper illustrated
 // contour pass only during sustained pressure. Hysteresis avoids flicker.
 const stressed=(state.mobile&&framePolicy?.tier>=3)||state.avg>.043&&state.ratio<=state.config.min+.07;
 const direct=state.mobile&&state.mode==='performance';
 if(state.directInk===undefined||direct!==state.directInk){state.directInk=direct;comicRenderer.setBypass?.(direct);}
 if(stressed&&!state.lightInk){state.lightInk=true;comicRenderer.setDetail(false);}
 else if(state.lightInk&&state.avg<.022){state.lightInk=false;comicRenderer.setDetail(state.mode!=='performance');}
 // Cached shadow maps still follow the current scene; update more frequently
 // on fast hardware. No simulation or physics is skipped.
 // A mobile device under sustained pressure first drops the costly dynamic
 // shadow pass, not model detail. The original preset returns after ample
 // stable headroom; a single bad frame cannot toggle the shader pipeline.
 if(state.mobile&&state.config.shadow){
  state.shadowStress=state.avg>.042?(state.shadowStress||0)+Math.min(.25,rawDt):0;
  state.shadowGood=state.avg<.019?(state.shadowGood||0)+Math.min(.25,rawDt):0;
  // Keep the selected quality preset's shadow shader stable. Slower refresh
  // avoids recompilation and preserves the last valid shadow map under load.
  state.shadowSuppressed=false;renderer.shadowMap.enabled=true;
 }
 renderer.shadowMap.autoUpdate=false;
 state.shadowTime+=Math.min(.25,Math.max(0,rawDt||0));
 const interval=state.mobile&&state.config.shadow?Math.max(framePolicy?.shadowInterval||0,(!shadowMotion?.65:state.avg>.043?.33:state.avg>.030?.20:.125)):state.mobile?.125:(state.avg>.033?.12:.05);
 if(state.shadowTime>=interval){renderer.shadowMap.needsUpdate=true;state.shadowTime=0;}
 return ratio!==null?ratio:outputChanged?state.ratio:null;
}
export function applyVisualQuality(renderer,sun,mode,mobile,dpr=1){
 const target={width:globalThis.innerWidth||renderer.domElement?.clientWidth||1920,height:globalThis.innerHeight||renderer.domElement?.clientHeight||1080,maxDimension:Math.min(4096,renderer.capabilities?.maxTextureSize||4096)};
 const q=adaptableQuality(mode,mobile,dpr,target);renderer.setPixelRatio(Math.max(q.outputRatio,q.ratio));renderer.shadowMap.enabled=q.config.shadow;renderer.shadowMap.needsUpdate=true;sun.castShadow=q.config.shadow;
 const span=mobile&&q.config.shadow?(mode==='ultra4k'?40:28):65;Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span});sun.shadow.camera.updateProjectionMatrix?.();
 if(sun.shadow.mapSize.x!==q.config.size){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(q.config.size,q.config.size)}return q;
}
