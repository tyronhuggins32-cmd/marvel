// Annual 17 pp12–18: fictional, accessible psychological-horror activities.
// The puzzle changes observations and presentation only; no new threat AI.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const HORROR_TRIALS258=Object.freeze({
 'night-mirror':Object.freeze({id:'reflection',title:'The room is lying',subtitle:'Compare what Sharon just saw. Choose the detail that could not be real.',clue:'One detail behaved differently from Sharon. Recall the objects in the room.',hint:'The image moved after Sharon stopped.',choices:[['Clock','The clock was quiet.'],['Reflection','The reflection moved late.'],['Lamp','The lamp stayed lit.']],sequence:[1],success:'I moved first. The reflection moved afterward.'}),
 'second-mirror':Object.freeze({id:'memory',title:'Put the memory back together',subtitle:'Reconstruct the three details in the order Sharon discovered them.',clue:'Recall the order of the three objects in the first nightmare.',hint:'The light first; then the mirror; finally the bed.',choices:[['Reflection','The delayed mirror image'],['Bed','The place I awoke'],['Lamp','The light that never went out']],sequence:[2,0,1],success:'The room is familiar. The things happening in it are not.'}),
 'baxter-receiver':Object.freeze({id:'telephone',title:'Find a clear connection',subtitle:'Turn the fictional exchange dial through the three remembered clues. Select one symbol at a time.',clue:'Exchange card: a source of light → a delayed image → a voice. Match the symbols on the dial.',hint:'Lamp → mirror → telephone. This is a fictional connection puzzle.',choices:[['☾','Night'],['◉','Lamp'],['▣','Mirror'],['✦','Star'],['☎','Telephone'],['◇','Window']],sequence:[1,2,4],success:'A clear voice comes through the static.'})
});
export function createHorrorFlow258(){return {optional:[],optionalFocus:null,optionalDwell:0,trial:null,completed:[],attempts:0,accepted:0,composure:1,exposure:0,damagePressure:0,tension:0,grace:0};}
export function createOptionalHorrorClues258(L,fits){
 const defs=[
  {id:'register-echo',name:'Same handwriting',note:'The hotel register has perfectly repeated handwriting on successive entries.',points:[[L.hotel.x-3.1,L.hotel.z-.75],[L.hotel.x-3.45,L.hotel.z-1.2]]},
  {id:'garage-echo',name:'The endless service slip',note:'The garage service slip still promises tomorrow. Nothing on the counter has changed.',points:[[L.garage.x-2.65,L.garage.z-1.1],[L.garage.x-1,L.garage.z-1.9]]},
  {id:'cafe-echo',name:'A meal left waiting',note:'There is another untouched place setting. It looks exactly like the last one.',points:[[L.cafe.x-2.0,L.cafe.z-2.65],[L.cafe.x+.35,L.cafe.z-.25]]}
 ];return defs.map(q=>{const p=q.points.find(([x,z])=>fits(x,z,.31,0));return p?{...q,x:p[0],z:p[1]}:null;}).filter(Boolean);
}
export function stepOptionalHorrorClue258(s,clues,dt,{x,z,speed=0,paused=false}={}){
 if(!s.optional||paused){s.optionalFocus=null;s.optionalDwell=0;return null;}
 const q=clues.find(k=>!s.optional.includes(k.id)&&Math.hypot(x-k.x,z-k.z)<1.45&&speed<1.5);
 if(!q){s.optionalFocus=null;s.optionalDwell=0;return null;}
 if(s.optionalFocus!==q.id){s.optionalFocus=q.id;s.optionalDwell=0;}
 s.optionalDwell+=clamp(dt,0,.1);if(s.optionalDwell<.65)return null;
 s.optional.push(q.id);s.optionalDwell=0;s.optionalFocus=null;return q;
}
export function beginHorrorTrial258(s,key){const spec=HORROR_TRIALS258[key];if(!spec||s.completed.includes(key)||s.trial)return false;s.trial={key,spec,step:0,selected:0,feedback:'',mistakes:0};return true;}
export function chooseHorrorTrial258(s,index){const q=s.trial;if(!q)return {active:false,done:false};
 index=Number(index);if(!Number.isInteger(index)||index<0||index>=q.spec.choices.length)return {active:true,done:false};
 s.attempts++;q.selected=index;if(q.spec.sequence[q.step]!==index){q.mistakes++;q.feedback=q.spec.hint+' You can retry without penalty.';return {active:true,done:false,correct:false};}
 s.accepted++;q.step++;q.feedback='That detail fits.';if(q.step<q.spec.sequence.length)return {active:true,done:false,correct:true};
 s.completed.push(q.key);s.trial=null;return {active:false,done:true,correct:true,note:q.spec.success};}
export function stepHorrorFlow258(s,dt,{chase=false,visible=0,pressure=0,mood='day',paused=false}={}){
 const d=clamp(Number.isFinite(dt)?dt:0,0,.1);if(paused){s.damagePressure=0;return s;}
 s.grace=Math.max(0,s.grace-d);const presence=chase&&visible>0?clamp(pressure):0;
 s.exposure=presence>.14?Math.min(10,s.exposure+d):0;
 s.tension+=(Math.max(mood==='dream'?.7:mood==='call'?.66:mood==='night'?.26:0,presence)*(1-.24*s.composure)-s.tension)*(1-Math.exp(-d*2.1));
 s.composure=clamp(s.composure+d*(presence>.14?-.035:.075),.20,1);
 // Retain the existing abstract dramatic pressure, but give it a generous
 // readable warning window and reduce the old attrition substantially.
 s.damagePressure=s.grace<=0&&s.exposure>=3.5&&presence>.14?presence*.42:0;
 return s;}
export function resetHorrorGrace258(s,seconds=9){s.grace=Math.max(s.grace,seconds);s.exposure=0;s.damagePressure=0;s.composure=1;}
export function horrorFlowState258(s){return {trial:s.trial?{key:s.trial.key,step:s.trial.step,selected:s.trial.selected,choices:s.trial.spec.choices.length,mistakes:s.trial.mistakes}:null,completed:[...s.completed],optional:[...s.optional],attempts:s.attempts,accepted:s.accepted,composure:s.composure,exposure:s.exposure,damagePressure:s.damagePressure,tension:s.tension,grace:s.grace};}
export function createHorrorTrialUI258(doc,state,{onChoose}={}){
 const el=doc.createElement('section');el.id='horrorTrial258';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','Sharon investigation activity');
 el.style.cssText='position:fixed;z-index:32;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(540px,88vw);max-height:78dvh;overflow:auto;touch-action:pan-y;background:#0d1728f5;color:#ece7dc;border:1px solid #93a3b8;border-radius:12px;padding:12px;box-shadow:0 14px 50px #000b;font:14px system-ui';
 doc.body.append(el);
 function render(){
  const q=state.trial;el.hidden=!q;if(!q)return;el.replaceChildren();
  const node=(tag,text,style='')=>{const v=doc.createElement(tag);v.textContent=text;v.style.cssText=style;el.append(v);return v;};
  node('small','CASE NOTES · CHAPTER ONE / PART THREE','letter-spacing:.13em;color:#b6a5e5;font-size:10px');
  node('h2',q.spec.title,'margin:6px 0;font:700 21px Georgia');
  node('p',q.spec.subtitle,'margin:3px 0 8px;color:#d2ddea');
  node('p',q.spec.clue,'background:#26364a;padding:9px;border-left:3px solid #d0b584;font:14px Georgia;margin:5px 0 10px');
  const progress=node('div','','display:flex;gap:6px;margin:7px 0 10px');for(let i=0;i<q.spec.sequence.length;i++){const chip=doc.createElement('span');chip.textContent=i<q.step?'✓':String(i+1);chip.style.cssText='display:grid;place-items:center;border-radius:50%;width:30px;height:30px;border:1px solid #8496ab;background:'+(i<q.step?'#28574d':i===q.step?'#685d40':'#152235');progress.append(chip);}
  const dial=q.spec.id==='telephone';const grid=node('div','',dial?'position:relative;margin:4px auto;width:230px;height:230px;border-radius:50%;border:9px double #9ba9b9;background:radial-gradient(circle,#262f3d 18%,#111d30 19%,#3b4b61 62%,#1f2b3c 63%);box-shadow:inset 0 0 18px #000a':'display:grid;grid-template-columns:repeat('+Math.min(3,q.spec.choices.length)+',minmax(0,1fr));gap:7px');if(dial){const hand=doc.createElement('span');hand.textContent='▲';hand.style.cssText='position:absolute;left:calc(50% - 10px);top:calc(50% - 10px);font-size:20px;color:#e8c889;transform:rotate('+q.selected*60+'deg) translateY(-23px);transition:transform .24s;';grid.append(hand);}
  q.spec.choices.forEach(([label,caption],i)=>{const b=doc.createElement('button');b.type='button';b.style.cssText='min-height:54px;color:#f2eee3;background:'+(i===q.selected?'#45586d':'#213044')+';border:1px solid '+(i===q.selected?'#e8c889':'#63748b')+';border-radius:6px;padding:7px;display:grid;gap:3px;place-items:center;touch-action:manipulation';const title=doc.createElement('strong');title.textContent=label;title.style.fontSize=q.spec.id==='telephone'?'24px':'16px';const desc=doc.createElement('small');desc.textContent=caption;b.append(title,desc);if(dial){const a=i*Math.PI/3-Math.PI/2;b.style.cssText+=';position:absolute;width:61px;height:61px;min-height:0;border-radius:50%;left:calc(50% + '+Math.round(Math.cos(a)*78)+'px - 30px);top:calc(50% + '+Math.round(Math.sin(a)*78)+'px - 30px);padding:3px;';desc.style.fontSize='9px';}b.onclick=()=>onChoose(i);grid.append(b);});
  node('p',q.feedback||'D-pad / arrow keys to select · Triangle / E to confirm','min-height:16px;margin:9px 0 0;color:#b8c7dd;font-size:12px');
 }
 return {render,el};}
