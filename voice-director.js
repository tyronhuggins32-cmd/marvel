// Recording-only playback. Missing assets stay silent; subtitles are independent.
// No native/browser speech engine and no generic substitute line.
const ALIASES={
 'mr fantastic':'reed','mr. fantastic':'reed','reed richards':'reed','the thing':'ben','thing':'ben','ben grimm':'ben',
 'human torch':'johnny','johnny storm':'johnny','invisible woman':'sue','sue storm':'sue',
 'sharon selleck':'sharon','sharon selick':'sharon','chief rollins':'rollins','chief of police':'rollins',
 'barney white':'barney','hotel clerk':'barney','julie angel':'julie','baxter building operator':'operator',
 'garage mechanic':'mechanic','garage notice':'mechanic','the cook':'cook','silent resident':'civilian','resident':'civilian'
};
export const resolveSpeaker=name=>{const v=String(name||'').trim().toLowerCase();return ALIASES[v]||v.replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'civilian';};
export const normalizeLine=text=>String(text||'').normalize('NFKC').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim().toLowerCase();
export const recordingKey=(speaker,text)=>resolveSpeaker(speaker)+'|'+normalizeLine(text);
const validPath=path=>typeof path==='string'&&/^[a-z0-9][a-z0-9/_-]*\.(mp3|ogg|wav|m4a)$/i.test(path)&&!path.includes('..');
export class VoiceDirector {
 constructor({baseUrl='./audio/voices/',manifest=[],audioFactory=()=>new Audio(),onState=()=>{},onCaption=()=>{},clock=()=>performance.now()}={}){
  this.baseUrl=baseUrl;this.recordings=new Map();this.factory=audioFactory;this.onState=onState;this.onCaption=onCaption;this.clock=clock;this.current=null;this.queue=[];this.enabled=true;this.volume=.9;this.recent=new Map();this.missing=new Set();this.paused=false;
  for(const take of manifest)this.register(take);
 }
 register(take){if(!take?.speaker||!take?.text||!validPath(take.file))return false;this.recordings.set(recordingKey(take.speaker,take.text),Object.freeze({...take}));return true;}
 resolveSpeaker(name){return resolveSpeaker(name)}
 get busy(){return !!this.current||this.queue.length>0}
 get available(){return this.recordings.size}
 chooseTake(speaker,text){return this.recordings.get(recordingKey(speaker,text))||null}
 setVolume(value){this.volume=Math.max(0,Math.min(1,Number(value)||0));if(this.current)this.current.audio.volume=this.volume*this.current.gain;}
 stop(){this.queue=[];if(this.current){const q=this.current;this.current=null;q.audio.onended=q.audio.onerror=null;try{q.audio.pause();q.audio.currentTime=0}catch{}}this.onState(false)}
 setEnabled(value){this.enabled=!!value;if(!this.enabled)this.stop();}
 setPaused(value){this.paused=!!value;if(this.paused)this.stop();}
 play(name,text,{volume=1,caption=true,priority='story',repeat=false}={}){
  const speaker=resolveSpeaker(name),line=String(text||'').trim();if(!line)return false;
  const key=recordingKey(speaker,line),now=this.clock(),previous=this.recent.get(key);
  if(!repeat&&previous!==undefined&&now-previous<2500)return false;
  this.recent.set(key,now);if(this.recent.size>200)this.recent.delete(this.recent.keys().next().value);
  if(caption)this.onCaption({speaker,text:line,priority,recorded:!!this.chooseTake(speaker,line)});
  const take=this.chooseTake(speaker,line);
  if(!take){this.missing.add(key);return false;}
  if(!this.enabled||this.paused)return false;
  if(priority==='story'&&this.current?.priority==='ambient')this.stop();
  if(priority==='ambient'&&this.busy)return false;
  this.queue.push({take,gain:Math.max(0,Math.min(1,volume)),priority});if(this.queue.length>64)this.queue.splice(64);
  this.pump();return true;
 }
 pump(){if(this.current||!this.enabled||this.paused||!this.queue.length)return;const q=this.queue.shift();let audio;
  try{audio=this.factory();audio.preload='auto';audio.src=this.baseUrl+q.take.file;audio.volume=this.volume*q.gain;}catch{this.pump();return;}
  const active={...q,audio};this.current=active;this.onState(true);
  const finish=()=>{if(this.current!==active)return;this.current=null;this.onState(false);this.pump();};
  audio.onended=finish;audio.onerror=finish;try{Promise.resolve(audio.play()).catch(finish);}catch{finish();}
 }
 metrics(){return {registered:this.recordings.size,busy:this.busy,queued:this.queue.length,missing:this.missing.size,enabled:this.enabled,paused:this.paused};}
}
