// Original subtle, synthesized ambient sound only (no voice imitation or external samples).
// Web Audio starts from the player's interaction; a failed/unsupported audio context
// never stops the chapter. The caller owns pause/resume and the optional mute control.
export function createHorrorAtmosphere(){
 let ctx=null,master=null,wind=null,hum=null,mode='day',muted=false,paused=false,time=0,stepAt=0,pulseAt=0,uneaseAt=0,windBuffer=null;
 function gain(value=.1){const g=ctx.createGain();g.gain.value=value;return g;}
 function tone(freq,duration,peak,type='sine',delay=0){
  if(!ctx||muted||paused)return;
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=gain(0);
  o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+.025);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g).connect(master);o.start(t);o.stop(t+duration+.02);
 }
 function noiseBurst(duration,peak,freq=1500,delay=0){
  if(!ctx||muted||paused||!windBuffer)return;
  const t=ctx.currentTime+delay,s=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=gain(.0001);
  s.buffer=windBuffer;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.8;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  s.connect(filter).connect(g).connect(master);s.start(t,(time*.17)%2);s.stop(t+duration+.02);
 }
 function start(){
  if(ctx){ctx.resume?.().catch(()=>{});return;}
  try{
   const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;ctx=new AC();
   master=gain(muted||paused?0:.38);master.connect(ctx.destination);
   windBuffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
   const data=windBuffer.getChannelData(0);let seed=5973,filtered=0;
   for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;filtered=.90*filtered+.10*(seed/2147483648-1);data[i]=filtered;}
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();source.buffer=windBuffer;source.loop=true;filter.type='lowpass';filter.frequency.value=520;
   wind=gain(0);source.connect(filter).connect(wind).connect(master);source.start();
   const oscillator=ctx.createOscillator();oscillator.type='sine';oscillator.frequency.value=57;hum=gain(0);oscillator.connect(hum).connect(master);oscillator.start();
   setMode(mode);ctx.resume?.().catch(()=>{});
  }catch{ctx=null;master=null;}
 }
 function setMode(value){mode=value;if(!ctx)return;const t=ctx.currentTime,n=mode!=='day';wind.gain.setTargetAtTime(n?(mode==='pursuit'?.28:mode==='dream'?.12:.07):.025,t,.4);hum.gain.setTargetAtTime(mode==='pursuit'?.029:mode==='dream'?.045:mode==='call'?.035:0,t,.4);}
 function update(dt, {pace=0, crowd=0}={}){
  if(!ctx||muted||paused)return;
  dt=Math.max(0,Math.min(.05,dt));time+=dt;
  const stride=pace>.3?Math.max(.24,.65-pace*.076):Infinity;
  if(pace>.3&&time>=stepAt){stepAt=time+stride;noiseBurst(.11,.08+Math.min(pace,4)*.012,650+pace*70);tone(65,.09,.017,'sine');}
  if(mode!=='day'&&time>=uneaseAt){uneaseAt=time+(mode==='pursuit'?2.9:4.8)+Math.sin(time*.83)*.85;noiseBurst(.75,.05,420+Math.sin(time)*70);tone(72,.85,.043,'sine');tone(112,.65,.022,'triangle',.13);}
  if((mode==='dream'||mode==='pursuit')&&time>=pulseAt){pulseAt=time+Math.max(.65,1.32-Math.max(crowd,pace*.18)*.28);tone(53,.15,.060);tone(59,.12,.042,'sine',.17);if(crowd>0)noiseBurst(.22,.023,1100,.30);}
 }
 function cue(kind){
  if(kind==='phone'){tone(435,.31,.05,'sine');tone(490,.31,.034,'sine',.05);noiseBurst(.28,.028,1800,.48);}
  else if(kind==='knock'){tone(83,.12,.09,'triangle');tone(72,.14,.085,'triangle',.19);noiseBurst(.21,.04,650,.45);}
  else if(kind==='cut'){noiseBurst(.32,.07,2300);tone(95,.18,.035,'triangle');}
  else if(kind==='dream'){tone(75,.85,.040,'sine');tone(91,.65,.022,'triangle',.22);noiseBurst(.70,.035,290,.3);}
  else if(kind==='window'){noiseBurst(.48,.055,750);}
  else if(kind==='water'){noiseBurst(.42,.048,1300);tone(80,.12,.025);}
  else if(kind==='vines'){noiseBurst(.68,.05,380);tone(62,.45,.032,'sine',.16);}
 }
 function setMuted(value){muted=!!value;if(ctx)master.gain.setTargetAtTime(muted||paused?0:.38,ctx.currentTime,.10);}
 function setPaused(value){paused=!!value;if(ctx){master.gain.setTargetAtTime(muted||paused?0:.38,ctx.currentTime,.10);if(!paused)ctx.resume?.().catch(()=>{});}}
 function dispose(){try{ctx?.close?.().catch(()=>{});}catch{}ctx=null;master=null;}
 return {start,setMode,update,cue,setMuted,setPaused,dispose,get muted(){return muted;}};
}
