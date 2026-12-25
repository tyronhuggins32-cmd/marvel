// Original visual memory reconstruction activities for Annual #18's opening.
// No combat simulation: clues, authored staging, observation and an accord.
const cap=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const LUNAR_ACTIVITIES259=Object.freeze({
 kree:Object.freeze({id:'kree',kind:'align',name:'Restore the Kree archive',intro:'Bel-Dann’s memory is fractured. Turn each ring until the emblem is whole.',targets:[2,5,3],initial:[0,2,7],hint:'Rotate a ring to match its illuminated notch. Confirm the alignment.'}),
 skrull:Object.freeze({id:'skrull',kind:'match',name:'Unmask the memory',intro:'Raksor’s archive contains shifting appearances. Match the three original identity marks to their clues.',clues:['The violet garment','The ridged green face','The angular cowl'],choices:[['Violet','◇'],['Green','▤'],['Gold','✹'],['Blue','△'],['Cowl','⌁'],['White','○']],targets:[0,1,4],hint:'Choose the symbol that matches the clue. Incorrect choices can be retried.'}),
 watcher:Object.freeze({id:'watcher',kind:'restore',name:'Reconstruct the neutral record',intro:'Uatu witnessed two rivals stand before him. Rotate the three archive tiles to connect the light circuit.',targets:[1,3,2],initial:[3,1,0],hint:'Rotate the tile until its path matches the two illuminated sides.'})
});
export function lunarActivity259(id){const spec=LUNAR_ACTIVITIES259[id];return spec?{id,spec,step:0,selection:0,turns:spec.initial?[...spec.initial]:[],done:false,attempts:0,feedback:''}:null;}
export function moveLunarChoice259(s,delta){if(!s||s.done)return;if(s.spec.kind==='match')s.selection=(s.selection+delta+s.spec.choices.length)%s.spec.choices.length;else{const n=s.spec.kind==='align'?8:4;s.turns[s.step]=(s.turns[s.step]+delta+n)%n;}s.feedback='';}
export function confirmLunarActivity259(s,index=null){if(!s||s.done)return {ok:false,done:!!s?.done};
 if(index!==null&&s.spec.kind==='match')s.selection=index;
 const current=s.spec.kind==='match'?s.selection:s.turns[s.step];s.attempts++;
 if(current!==s.spec.targets[s.step]){s.feedback='The fragments do not line up yet. Try another position.';return {ok:false,done:false};}
 s.step++;s.feedback='Fragment restored.';if(s.step===s.spec.targets.length){s.done=true;return {ok:true,done:true};}return {ok:true,done:false};}
export function visualLunarActivity259(s){if(!s)return null;const v=s.spec.kind==='match'?s.selection:s.turns[Math.min(s.step,s.spec.targets.length-1)];
 return {id:s.id,kind:s.spec.kind,step:s.step,selected:v,attempts:s.attempts,done:s.done,target:s.spec.targets[Math.min(s.step,s.spec.targets.length-1)],turns:[...s.turns],feedback:s.feedback};}
export function createLunarActivityPanel259(doc,{turn,confirm,cancel}={}){
 const el=doc.createElement('section');el.id='lunarActivity259';el.hidden=true;el.style.cssText='position:fixed;z-index:24;right:max(8px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));width:min(410px,72vw);max-height:66dvh;overflow:auto;padding:12px;background:#101b30f4;color:#f8e8ca;border:1px solid #a7b8d6;border-radius:12px;box-shadow:0 15px 45px #000a;font:14px system-ui;touch-action:pan-y';doc.body.append(el);
 let current=null;
 function render(s){if(!s){el.hidden=true;current=null;return;}el.hidden=false;current=s;const d=s.spec,q=visualLunarActivity259(s);el.replaceChildren();const node=(tag,txt,style='')=>{const o=doc.createElement(tag);o.textContent=txt;o.style.cssText=style;el.append(o);return o;};
 node('small','LUNAR ARCHIVE · '+d.id.toUpperCase(),'color:#90bbec;letter-spacing:.13em;font-size:10px');node('h2',d.name,'font:700 23px Georgia;margin:3px 0 5px');node('p',d.intro,'margin:4px 0;color:#d4deef');
 const progress=node('div','','display:flex;gap:6px;margin:8px 0');for(let i=0;i<3;i++){const c=doc.createElement('span');c.textContent=i<s.step?'✓':String(i+1);c.style.cssText='display:grid;place-items:center;border:1px solid #6e8dad;width:25px;height:25px;border-radius:50%;background:'+(i<s.step?'#245c54':i===s.step?'#685f3d':'#152735');progress.append(c);}
 const controls=node('div','','display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap');
 const button=(name,cb,parent=controls)=>{const b=doc.createElement('button');b.type='button';b.textContent=name;b.style.cssText='color:#f9ebce;background:#203a55;border:1px solid #7493b5;border-radius:7px;padding:9px 13px;min-height:38px;touch-action:manipulation';b.onclick=cb;parent.append(b);return b;};
 if(d.kind==='match'){
   node('p',d.clues[s.step]||'','text-align:center;font:600 17px Georgia;color:#fde1a2');
   for(const [i,[word,glyph]] of d.choices.entries()){const b=button(glyph+' '+word,()=>confirm(i));b.style.borderColor=i===s.selection?'#f6d492':'#7493b5';}
 }else{
  button('↶ Turn',()=>turn(-1));
  const dial=doc.createElement('div');dial.style.cssText='position:relative;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,#20354f 15%,#0b1625 16%,#213f5b 60%,#bbc2c5 61%,#1b283e 66%);border:2px solid #8495b1;box-shadow:inset 0 0 15px #0009';controls.append(dial);
  const n=d.kind==='align'?8:4;for(let j=0;j<n;j++){const a=2*Math.PI*j/n-Math.PI/2,mark=doc.createElement('b');mark.textContent=j===q.target?'◆':'·';mark.style.cssText='position:absolute;left:'+Math.round(53+Math.cos(a)*46)+'px;top:'+Math.round(45+Math.sin(a)*46)+'px;color:'+(j===q.target?'#ffe09a':'#7e97ad')+';font-size:20px';dial.append(mark);}
  const hand=doc.createElement('span');hand.textContent='▲';hand.style.cssText='position:absolute;left:50px;top:47px;color:#70d8ff;font-size:23px;transform:rotate('+q.selected*360/n+'deg) translateY(-21px);transition:transform .2s';dial.append(hand);
  button('Turn ↷',()=>turn(1));button('Confirm',()=>confirm());
 }
 node('p',s.feedback||d.hint,'color:#a9c8e7;min-height:18px;font-size:12px;margin:7px 0');const back=node('button','Return to exploration','color:#bac8de;background:#1b2b3d;border:1px solid #62758a;border-radius:5px;padding:6px 9px');back.onclick=cancel;
 }
 return {el,render,dispose(){el.remove();}};
}
