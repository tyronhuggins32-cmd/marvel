// Original, non-musical interactive sound design. No speech, imported song,
// recording or unlicensed media. Two pooled seamless noise sources and short
// shaped one-shots follow the fictional game's movement telemetry.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export function flightSoundTargets265({active=false,flame=false,speed=0,boost=false,dive=false,brake=false,skim=false,volume='low'}={}){
 const v=volume==='full'?.80:volume==='low'?.38:0,n=clamp(speed/130);
 return {wind:active?v*(.025+.14*Math.pow(n,.75)+(dive?.035:0)):0,
  flame:active&&flame?v*(.025+.095*n+(boost?.075:0)+(brake?.025:0))*(dive?.32:1):0,
  windCut:450+4200*Math.pow(n,.55)+(dive?650:0),
  flameCut:210+420*n+(boost?550:0),windRate:.68+n*.73,flameRate:.66+n*.39+(boost?.30:0),
  skim:active&&skim?v*.018:0};
}
function makeNoise(ctx,seconds=3){
 const rate=ctx.sampleRate,size=Math.floor(rate*seconds),buf=ctx.createBuffer(1,size,rate),data=buf.getChannelData(0);
 let n=20261226,pink=0,slow=0;
 for(let i=0;i<size;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;const x=n/2147483648-1;pink=pink*.91+x*.09;slow=slow*.987+x*.013;data[i]=.52*x+.36*pink+.12*slow;}
 // Blend the boundary to suppress possible clicks when looping.
 const fade=Math.min(3000,Math.floor(size/8));
 for(let i=0;i<fade;i++){const t=i/fade,a=data[i],b=data[size-fade+i];data[i]=a*t+b*(1-t);}
 return buf;
}
export function createTorchFlightSound265({getContext=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)()}={}){
 let ctx=null,buff=null,wind=null,flame=null,master=null,active=false,boost=false,brake=false,landSerial=0,launchSerial=0,events=0,last={wind:0,flame:0},volume='low',starting=false;
 function voice(type,frequency,quality){
  const n=ctx.createBufferSource();n.buffer=buff;n.loop=true;
  const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=frequency;f.Q.value=quality;
  const g=ctx.createGain();g.gain.value=0;n.connect(f).connect(g).connect(master);n.start();return {n,f,g};
 }
 async function unlock(){
  if(starting)return false;
  try{
   if(!ctx){ctx=getContext();if(!ctx)return false;buff=makeNoise(ctx);master=ctx.createGain();master.gain.value=.80;const comp=ctx.createDynamicsCompressor?.();if(comp){comp.threshold.value=-16;comp.ratio.value=4;master.connect(comp).connect(ctx.destination);}else master.connect(ctx.destination);
    wind=voice('bandpass',730,.48);flame=voice('lowpass',260,.8);
   }
   if(ctx.state==='suspended'){starting=true;try{await ctx.resume();}finally{starting=false;}}
   return ctx.state==='running';
  }catch{starting=false;return false;}
 }
 function burst(kind,volume){
  if(!ctx||ctx.state!=='running'||volume==='off')return;
  const g=ctx.createGain(),f=ctx.createBiquadFilter(),n=ctx.createBufferSource(),t=ctx.currentTime;
  const specs={boost:[.42,740,4300,.14],launch:[.42,410,2600,.16],brake:[.28,4800,500,.105],landing:[.22,470,110,.10]};
  const [duration,start,end,amp]=specs[kind],v=volume==='full'?.8:.38;
  n.buffer=buff;f.type=kind==='landing'?'lowpass':'bandpass';f.Q.value=kind==='landing'?.55:.58;f.frequency.setValueAtTime(start,t);f.frequency.exponentialRampToValueAtTime(end,t+duration);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp*v,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+duration);n.connect(f).connect(g).connect(master);n.start(t,kind==='landing'?.8:0,duration);n.stop(t+duration+.025);n.onended=()=>{n.disconnect();f.disconnect();g.disconnect();};events++;
 }
 function setSmooth(param,val,t=.07){if(!ctx)return;param.setTargetAtTime(val,ctx.currentTime,t);}
 function silence(){
  if(wind&&flame){setSmooth(wind.g.gain,0,.028);setSmooth(flame.g.gain,0,.028);}
  last={wind:0,flame:0};active=false;boost=brake=false;
 }
 function update(input={}){
  const next=flightSoundTargets265(input);last=next;volume=input.volume||'low';
  if(!wind||ctx?.state!=='running'){boost=!!input.boost;brake=!!input.brake;landSerial=input.landSerial??landSerial;launchSerial=input.launchSerial??launchSerial;return;}
  setSmooth(wind.f.frequency,next.windCut);setSmooth(flame.f.frequency,next.flameCut);
  setSmooth(wind.n.playbackRate,next.windRate);setSmooth(flame.n.playbackRate,next.flameRate);
  setSmooth(wind.g.gain,next.wind);setSmooth(flame.g.gain,next.flame+next.skim);
  if(input.active&&input.boost&&!boost)burst('boost',volume);
  if(input.active&&input.brake&&!brake&&input.speed>6)burst('brake',volume);
  if(input.eligible&&input.launchSerial>launchSerial)burst('launch',volume);
  if(input.eligible&&input.landSerial>landSerial)burst('landing',volume);
  active=!!input.active;boost=!!input.boost;brake=!!input.brake;landSerial=input.landSerial??landSerial;launchSerial=input.launchSerial??launchSerial;
 }
 return {unlock,update,silence,metrics:()=>({state:ctx?.state||'locked',active,events,volume,...last,pooled:!!wind&&!!flame?2:0})};
}
