import {TORCH_SETTINGS265,FLIGHT_RANKS265,readTorchSettings265,saveTorchSettings265,cycleTorchSetting265,chooseTraversalCosmetic265} from './torch-experience265.js?v=265';
export function createTorchSettings265(storage,progress,{clearInputs=()=>{},onChange=()=>{},onClose=()=>{},onOpen=()=>{}}={}){
 let settings=readTorchSettings265(storage),dialog=null,focus=0,tab='camera',navLatch=false,sideLatch=false,confirmLatch=true,closeLatch=true;
 const cycle=(key,direction)=>{settings=saveTorchSettings265(storage,cycleTorchSetting265(settings,key,direction));onChange(settings);render(key);};
 function btn(text,action,id,pressed){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.dataset.torchOption=id;if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));b.onclick=action;return b;
 }
 function render(restore){
  if(!dialog)return;const prev=restore||dialog.querySelector('[data-selected="true"]')?.dataset.torchOption;
  dialog.replaceChildren();
  const header=document.createElement('header'),h=document.createElement('h2');h.id='torchSettingsTitle265';h.textContent='HUMAN TORCH · FREEFLOW';header.append(h,btn('BACK',close,'back'));dialog.append(header);
  const nav=document.createElement('nav');nav.append(btn('FLIGHT CAMERA & AUDIO',()=>{tab='camera';render('camera')},'camera',tab==='camera'),btn('TRAVERSAL MASTERY',()=>{tab='mastery';render('mastery')},'mastery',tab==='mastery'));dialog.append(nav);
  const content=document.createElement('main');
  if(tab==='camera'){
   const desc=document.createElement('p');desc.textContent='Personalize the chase camera and velocity effects. These options do not change collision, speed, aiming or story controls.';content.append(desc);
   for(const [key,row] of Object.entries(TORCH_SETTINGS265)){
    const label=document.createElement('span');label.textContent=row.label;const b=btn(settings[key].toUpperCase(),()=>cycle(key,1),key);b.setAttribute('aria-label',row.label+': '+settings[key]);const line=document.createElement('div');line.className='torchOptionRow265';line.append(label,b);content.append(line);
   }
   const hint=document.createElement('small');hint.textContent='Motion blur is optional and affects the edges only. OFF gives the lightest rendering load. Device reduced-motion preference takes priority.';content.append(hint);
   content.append(btn('RESTORE DEFAULTS',()=>{settings=saveTorchSettings265(storage,null);onChange(settings);render('defaults')},'defaults'));
  }else{
   const d=progress.data,rank=FLIGHT_RANKS265[d.rank],next=FLIGHT_RANKS265[d.rank+1],title=document.createElement('h3');title.textContent=rank.name.toUpperCase()+' · '+d.xp.toLocaleString()+' XP';content.append(title);
   const bar=document.createElement('progress');bar.max=next?next.xp-rank.xp:1;bar.value=next?Math.min(bar.max,d.xp-rank.xp):1;bar.setAttribute('aria-label','Traversal rank progress');content.append(bar);
   const nextLabel=document.createElement('p');nextLabel.textContent=next?'Next rank: '+next.name+' · '+(next.xp-d.xp)+' XP to go':'Maximum traversal rank';content.append(nextLabel);
   const stats=document.createElement('p');stats.textContent=[d.tricks+' tricks',d.landings+' controlled landings',d.roofs.length+' rooftops',d.landmarks.length+' landmarks',d.riverRuns+' river runs',d.precision+' precision glides'].join(' · ');content.append(stats);
   const stats2=document.createElement('p');stats2.textContent=(d.distance/1000).toFixed(2)+' km flight distance · '+d.flows+' sustained flights'+(d.riverBest===null?'':' · River best '+d.riverBest.toFixed(1)+'s');content.append(stats2);
   content.append(btn('AERIAL FLOURISH: '+FLIGHT_RANKS265[d.flourish].flourish.toUpperCase(),()=>{chooseTraversalCosmetic265(progress,'flourish',1);render('flourish')},'flourish'));
   content.append(btn('NOVA TRAIL: '+FLIGHT_RANKS265[d.trail].trail.toUpperCase(),()=>{chooseTraversalCosmetic265(progress,'trail',1);onChange(settings);render('trail')},'trail'));
   const unlock=document.createElement('div');unlock.className='torchUnlocks265';
   FLIGHT_RANKS265.forEach((r,i)=>{const p=document.createElement('p');p.textContent=(d.rank>=i?'✓ ':'• ')+r.name+' · '+r.xp+' XP · '+r.flourish+' / '+r.trail;unlock.append(p);});content.append(unlock);
   const basic=document.createElement('small');basic.textContent='All 80 base flight animations, controls and story abilities are available immediately. Ranks unlock optional aerial pose flourishes and comic trail colors; nothing affects combat or speed.';content.append(basic);
  }
  dialog.append(content);const footer=document.createElement('footer');footer.textContent='PS5: ↑ / ↓ Select · ← / → Adjust · X Confirm · Circle Back';dialog.append(footer);
  const buttons=[...dialog.querySelectorAll('button')];const old=buttons.findIndex(b=>b.dataset.torchOption===prev);focus=old<0?clamp(focus,0,buttons.length-1):old;mark(false);
 }
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function mark(scroll){const bs=[...dialog.querySelectorAll('button')];bs.forEach((b,i)=>b.dataset.selected=String(i===focus));if(scroll)bs[focus]?.scrollIntoView({block:'nearest'});}
 function open(tabName='camera'){
  if(dialog)return;tab=tabName==='mastery'?'mastery':'camera';focus=0;navLatch=sideLatch=false;confirmLatch=closeLatch=true;
  dialog=document.createElement('section');dialog.id='torchSettings265';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','torchSettingsTitle265');document.body.append(dialog);clearInputs();onOpen();render();dialog.querySelector('button')?.focus();
 }
 function close(){if(!dialog)return;dialog.remove();dialog=null;clearInputs();onClose();}
 function move(dir){const bs=[...dialog.querySelectorAll('button')];focus=(focus+dir+bs.length)%bs.length;mark(true);}
 function adjust(dir){const b=dialog.querySelectorAll('button')[focus],key=b?.dataset.torchOption;if(TORCH_SETTINGS265[key])cycle(key,dir);else if(['flourish','trail'].includes(key)){chooseTraversalCosmetic265(progress,key,dir);onChange(settings);render(key);}}
 function activate(){dialog?.querySelectorAll('button')[focus]?.click();}
 function updatePad(pad){if(!dialog)return false;const down=pad?.buttons[13]?.pressed||pad?.axes[1]>.65,up=pad?.buttons[12]?.pressed||pad?.axes[1]<-.65,nav=down?1:up?-1:0;
  const side=pad?.buttons[15]?.pressed||pad?.axes[0]>.65?1:pad?.buttons[14]?.pressed||pad?.axes[0]<-.65?-1:0,confirm=!!pad?.buttons[0]?.pressed,back=!!pad?.buttons[1]?.pressed||!!pad?.buttons[8]?.pressed;
  if(nav&&!navLatch)move(nav);if(side&&!sideLatch)adjust(side);navLatch=!!nav;sideLatch=!!side;
  if(back&&!closeLatch){close();return true;}closeLatch=back;if(confirm&&!confirmLatch)activate();confirmLatch=confirm;return true;
 }
 function handleKey(e){if(!dialog)return;if(e.type==='keydown'&&!e.repeat){
  if(e.code==='Escape'){close();}
  else if(e.code==='ArrowUp'||e.code==='ArrowDown')move(e.code==='ArrowUp'?-1:1);
  else if(e.code==='ArrowLeft'||e.code==='ArrowRight')adjust(e.code==='ArrowLeft'?-1:1);
  else if(e.code==='Enter'||e.code==='Space')activate();else if(e.code==='Tab')return;
  e.preventDefault();
 }e.stopImmediatePropagation();}
 window.addEventListener('keydown',handleKey,true);window.addEventListener('keyup',handleKey,true);
 return {open,close,updatePad,get openNow(){return !!dialog},get settings(){return settings;},get mode(){return tab;}};
}
