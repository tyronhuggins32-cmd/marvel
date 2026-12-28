// Observe actual render submissions, not just RAF callbacks. The latter
// may be 30 Hz on iOS even for a perfectly smooth idle menu.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function createAdaptiveFrame275({mobile=true,mode='balanced',now=()=>performance.now()}={}){
 let tier=mobile?2:0,prevRAF=0,windowAt=0,rafSamples=[],renders=0,skips=0,lastDraw=0,drawGap=0,slowWindows=0,goodWindows=0,renderCost=0,modeNow=mode,active=false,targetFrameMs=16.67,idleLast=0,idleCadence=[],idleFrameMs=0,fastClock=false;
 const targets={performance:1.0,balanced:.90,cinematic:.95,ultra4k:1.12},floors={performance:.50,balanced:.58,cinematic:.64,ultra4k:.72};
 function reset(newMode=modeNow){modeNow=newMode;tier=mobile?2:0;windowAt=prevRAF=lastDraw=0;rafSamples=[];renders=skips=slowWindows=goodWindows=0;drawGap=renderCost=0;active=false;}
 function step(t=now(),playing=true){
  if(!playing){
   const gap=t-idleLast;idleLast=t;if(gap>5&&gap<100){idleCadence.push(gap);if(idleCadence.length>48)idleCadence.shift();if(idleCadence.length>=12){const q=idleCadence.slice().sort((a,b)=>a-b);idleFrameMs=q[Math.floor(q.length*.20)];if(idleFrameMs<25)fastClock=true;}}
   active=false;prevRAF=windowAt=lastDraw=0;rafSamples=[];renders=skips=0;return tier;
  }
  idleLast=0;if(!active){active=true;windowAt=t;prevRAF=t;lastDraw=0;rafSamples=[];renders=skips=0;return tier;}
  const gap=t-prevRAF;prevRAF=t;if(gap>0&&gap<120)rafSamples.push(gap);if(rafSamples.length>90)rafSamples.shift();
  if(!mobile||t-windowAt<600)return tier;
  const x=[...rafSamples].sort((a,b)=>a-b),base=x.length?x[Math.floor(x.length*.20)]:33.33;
  if(x.length>=5&&base<25)fastClock=true;const target=fastClock?16.67:(idleFrameMs>0?idleFrameMs>25:base>25)?33.33:16.67;
  targetFrameMs=target;const missed=skips/Math.max(1,renders+skips),rate=renders*1000/Math.max(1,t-windowAt);
  const badly=missed>.42||drawGap>target*2.15||renderCost>target*1.4||rate<1000/target*.43;
  const stressed=badly||missed>.15||drawGap>target*1.48||renderCost>target*.90||rate<1000/target*.72;
  const calm=!stressed&&missed<.05&&drawGap<target*1.35&&renderCost<target*.68;
  slowWindows=stressed?slowWindows+1:0;goodWindows=calm?goodWindows+1:0;
  if(badly||slowWindows>=2){tier=Math.min(3,tier+1);slowWindows=goodWindows=0;}
  else if(goodWindows>=8){tier=Math.max(modeNow==='performance'?1:0,tier-1);goodWindows=0;}
  windowAt=t;renders=skips=0;rafSamples=[];return tier;
 }
 function submitted(t=now(),cpu=0){if(!active)return;renders++;if(lastDraw>0){const gap=t-lastDraw;drawGap=drawGap?drawGap*.70+gap*.30:gap;}lastDraw=t;renderCost=renderCost?renderCost*.70+cpu*.30:cpu;}
 function skipped(){if(active)skips++;}
 function policy(){const forced=tier>=3,quality=modeNow,maximum=tier===0?Infinity:tier===1?1.22:tier===2?Math.max(.75,targets[quality]||.9):floors[quality]||.58;return {tier,targetFrameMs,maxRatio:mobile?maximum:Infinity,pixelError:[.85,1.15,1.8,2.5][tier],closePixels:[360,360,420,460][tier],shadowInterval:forced?1.4:tier===2?.6:0,fastLighting:mobile&&tier>=2,cosmeticInterval:mobile?(tier>=2?1/15:1/24):0};}
 return {step,submitted,skipped,reset,policy,metrics:()=>({tier,targetFrameMs,drawGap,renderCost,mode:modeNow,goalFPS:60,idleCallbackHz:idleFrameMs?Math.round(1000/idleFrameMs):null,fastClock})};
}
