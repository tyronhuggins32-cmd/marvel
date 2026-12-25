// Shared mobile/desktop render-quality policy. No gameplay or physics impact.
export const QUALITY_KEY='ff17.graphics.quality';
export const QUALITY_PRESETS=['performance','balanced','cinematic','ultra4k'];
export const ULTRA_PIXELS=3840*2160;
export function qualityPixelBudget(mode){return mode==='ultra4k'?ULTRA_PIXELS:2450000;}
export function readQuality(store){try{store??=globalThis.localStorage;const p=store?.getItem(QUALITY_KEY);return QUALITY_PRESETS.includes(p)?p:'balanced'}catch{return 'balanced'}}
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
  return {min:Math.min(ratio,Math.max(.72,Math.min(dpr,mobile?1.25:1.50))),max:ratio,shadow:true,size:mobile?1024:2048,budget:ULTRA_PIXELS,adaptive:true};
 }
 let q=p==='performance'?{min:.72,max:mobile?1:1.1,shadow:false,size:512}:p==='cinematic'?{min:.95,max:mobile?1.60:1.85,shadow:true,size:mobile?768:1536}:{min:.85,max:mobile?1.25:1.5,shadow:!mobile,size:mobile?512:1024};
 return {...q,min:Math.min(q.min,dpr),max:Math.min(q.max,dpr),budget:2450000};
}
export function adaptableQuality(p,mobile,dpr=1,viewport=null){const config=spec(p,mobile,dpr,viewport);return {config,mode:p,avg:1/60,timer:0,ratio:p==='ultra4k'&&mobile?Math.min(config.max,Math.max(1.5,Math.min(3,dpr))):config.max};}
export function adjustQuality(state,rawDt){
 const ultra=state.mode==='ultra4k';if(!Number.isFinite(rawDt)||rawDt<=0||(!ultra&&rawDt>1.50))return null;rawDt=Math.min(.15,rawDt);state.avg=state.avg*.94+rawDt*.06;state.timer+=rawDt;
 if(state.timer<(ultra?1.8:2.5))return null;state.timer=0;const q=state.config;let next=state.ratio;
 if(state.avg>.029)next=Math.max(q.min,ultra&&state.avg>.042?state.ratio*.80:state.ratio-(ultra?.18:.12));else if(state.avg<.019)next=Math.min(q.max,state.ratio+(ultra?.10:.06));
 if(Math.abs(next-state.ratio)<.01)return null;state.ratio=next;return next;
}
export function applyVisualQuality(renderer,sun,mode,mobile,dpr=1){
 const target={width:globalThis.innerWidth||renderer.domElement?.clientWidth||1920,height:globalThis.innerHeight||renderer.domElement?.clientHeight||1080,maxDimension:Math.min(4096,renderer.capabilities?.maxTextureSize||4096)};
 const q=adaptableQuality(mode,mobile,dpr,target);renderer.setPixelRatio(q.ratio);renderer.shadowMap.enabled=q.config.shadow;sun.castShadow=q.config.shadow;
 if(sun.shadow.mapSize.x!==q.config.size){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(q.config.size,q.config.size)}return q;
}
