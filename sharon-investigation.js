// Playable, non-combat scene investigations for Annual 17. The camera explores
// real geometry in the existing world rather than cutting to a generic popup.
export function makeObservationState(ids){
 return {required:new Set(ids),found:new Set(),last:'',complete:false};
}
export function recordObservation(s,id){
 if(!s.required.has(id)||s.found.has(id)||s.complete)return false;
 s.found.add(id);s.last=id;s.complete=s.found.size===s.required.size;return true;
}
export function createInvestigationDirector(T,{camera,canvas,root=document.body}={}){
 const panel=document.createElement('section');panel.className='investigation';panel.hidden=true;
 panel.innerHTML='<header><small>SHARON · FIELD INVESTIGATION</small><strong></strong><span class="investProgress"></span></header><div class="investPaper" hidden></div><div class="investReadout" aria-live="polite"></div><div class="investButtons"><button class="investFocus">EXAMINE</button><button class="investHint">HINT</button><button class="investResume" hidden>CONTINUE</button><button class="investBack" hidden>STEP BACK</button></div><div class="investReticle" aria-hidden="true">⊕</div><div class="investMarkers"></div>';
 root.append(panel);
 const title=panel.querySelector('strong'),progress=panel.querySelector('.investProgress'),readout=panel.querySelector('.investReadout'),paper=panel.querySelector('.investPaper'),reticle=panel.querySelector('.investReticle'),markers=panel.querySelector('.investMarkers'),focusBtn=panel.querySelector('.investFocus'),hint=panel.querySelector('.investHint'),resume=panel.querySelector('.investResume'),back=panel.querySelector('.investBack');
 let active=null,drag=null,padHeld=false,navHeld=false;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function refresh(){const q=active;if(!q)return;progress.textContent=q.spec.kind==='scan'?q.state.found.size+' / '+q.state.required.size+' observations':q.index+' / '+q.spec.questions.length+' resolved';
  const done=q.spec.kind==='scan'?q.state.complete:q.index>=q.spec.questions.length;resume.hidden=!done;focusBtn.hidden=q.spec.kind!=='scan'||done;hint.hidden=done;panel.dataset.complete=String(done);
  if(done){readout.textContent=(q.spec.kind==='scan'&&q.state.last?q.spec.targets.find(t=>t.id===q.state.last)?.message+' ':'')+(q.spec.completeText||'The evidence is clear. Continue when ready.');reticle.hidden=true;markers.replaceChildren();}
 }
 function end(){if(!active)return;const q=active;if(q.spec.kind==='scan'?!q.state.complete:q.index<q.spec.questions.length)return;active=null;panel.hidden=true;panel.dataset.phase='';root.classList.remove('investigating');drag=null;padHeld=false;q.spec.onEnd?.([...q.state?.found||[]]);}
 function observe(id){const q=active;if(!q||q.spec.kind!=='scan'||q.phase!=='scan')return;const target=q.spec.targets.find(t=>t.id===id);if(!target||target.requires&&!target.requires.every(v=>q.state.found.has(v))||!recordObservation(q.state,id))return;readout.textContent=target.message;target.onObserve?.();q.selected=null;q.screen=q.screen.filter(v=>v.id!==id);[...markers.children].find(n=>n.dataset.id===id)?.remove();refresh();}
 function choose(index){const q=active;if(!q||q.spec.kind!=='paper'||q.phase!=='paper')return;const item=q.spec.questions[q.index];if(!item)return;if(item.dial){const digit=String(index);q.dial=(q.dial||'')+digit;readout.textContent='Dialing '+q.dial.replace(/./g,'●');if(q.dial.length<item.dial.length){drawPaper();return;}if(q.dial!==item.dial){q.dial='';readout.textContent='No connection. Match the exchange code in the directory.';drawPaper();return;}q.dial='';}else if(!(Array.isArray(item.answer)?item.answer.includes(index):index===item.answer)){readout.textContent=item.retry||'That does not match the clue. Look again.';return;}q.index++;q.selectedPaper=0;readout.textContent=item.success||'Evidence recorded.';drawPaper();refresh();}
 function drawPaper(){const q=active;paper.replaceChildren();if(!q||q.index>=q.spec.questions.length){paper.hidden=true;return;}const item=q.spec.questions[q.index];paper.hidden=false;
  const over=document.createElement('small');over.textContent=item.heading||'FIELD NOTE';paper.append(over);
  if(item.document){const p=document.createElement('pre');p.textContent=item.document;paper.append(p);}
  if(item.dial){const display=document.createElement('div');display.className='dialReadout';display.textContent=(q.dial||'').padEnd(item.dial.length,'·');paper.append(display);const wheel=document.createElement('div');wheel.className='dialGrid';for(let digit=0;digit<10;digit++){const b=document.createElement('button');b.textContent=String(digit);b.dataset.digit=String(digit);b.onclick=()=>choose(digit);wheel.append(b);}paper.append(wheel);}
  if(item.map){const m=document.createElement('div');m.className='paperMap';m.innerHTML='<div class="mapRoad"></div><div class="mapRiver"></div><strong>YOU ARE HERE</strong>';item.options.forEach((name,i)=>{const b=document.createElement('button');b.className='mapSpot';b.style.left=item.map[i][0]+'%';b.style.top=item.map[i][1]+'%';b.textContent=name;b.onclick=()=>choose(i);m.append(b);});paper.append(m);}
  const p=document.createElement('p');p.textContent=item.prompt;paper.append(p);
  if(!item.map&&!item.dial)item.options.forEach((name,i)=>{const b=document.createElement('button');b.className='paperChoice';b.textContent=name;b.onclick=()=>choose(i);paper.append(b);});
  [...paper.querySelectorAll('button')].forEach((b,i)=>b.classList.toggle('selected',i===q.selectedPaper));
 }
 function start(spec){
  if(active)return false;
  const isScan=spec.kind==='scan', state=isScan?makeObservationState(spec.targets.map(t=>t.id)):null;
  active={spec,state,phase:'intro',age:0,index:0,selectedPaper:0,panX:0,panY:0,desiredX:0,desiredY:0,selected:null,screen:[],from:camera.position.clone(),fromLook:camera.getWorldDirection(new T.Vector3()).multiplyScalar(3).add(camera.position),lastFocus:null};
  panel.hidden=false;panel.dataset.phase='intro';paper.hidden=true;reticle.hidden=true;markers.replaceChildren();root.classList.add('investigating');title.textContent=spec.title;back.hidden=!spec.onCancel;readout.textContent=spec.intro;padHeld=true;navHeld=false;refresh();focusBtn.hidden=true;hint.hidden=true;
  return true;
 }
 function getPose(dt){
  const q=active;if(!q||!q.spec.eye||!q.spec.center)return null;
  const spec=q.spec,eye=new T.Vector3(...spec.eye),center=new T.Vector3(...spec.center),from=q.from,view=center.clone().sub(eye).normalize(),r=new T.Vector3().crossVectors(view,new T.Vector3(0,1,0)).normalize(),up=new T.Vector3().crossVectors(r,view).normalize();
  q.panX+=(q.desiredX-q.panX)*(1-Math.exp(-dt*9));q.panY+=(q.desiredY-q.panY)*(1-Math.exp(-dt*9));const look=center.clone().addScaledVector(r,q.panX).addScaledVector(up,q.panY);
  const t=q.phase==='intro'?clamp(q.age/(spec.introSeconds||1.25),0,1):1,sm=t*t*(3-2*t);
  return {position:from.clone().lerp(eye,sm),focus:q.fromLook.clone().lerp(look,sm)};
 }
 function project(){const q=active;if(!q||q.spec.kind!=='scan'||q.phase!=='scan'||q.state.complete)return;
  camera.updateMatrixWorld();const rect=canvas.getBoundingClientRect();q.screen=[];
  for(const target of q.spec.targets){if(q.state.found.has(target.id)||target.requires&&!target.requires.every(v=>q.state.found.has(v)))continue;const v=new T.Vector3(...target.point).project(camera);if(v.z>=-1&&v.z<=1&&Math.abs(v.x)<=.99&&Math.abs(v.y)<=.99){q.screen.push({id:target.id,x:rect.left+(v.x+1)*rect.width/2,y:rect.top+(1-v.y)*rect.height/2,score:Math.hypot(v.x,v.y)});}}
  const best=[...q.screen].sort((a,b)=>a.score-b.score)[0];q.selected=best&&best.score<.38?best.id:null;
  focusBtn.disabled=!q.selected;reticle.classList.toggle('locked',!!q.selected);
  for(const b of [...markers.children])if(!q.screen.some(v=>v.id===b.dataset.id))b.remove();for(const v of q.screen){let b=[...markers.children].find(n=>n.dataset.id===v.id);if(!b){b=document.createElement('button');b.dataset.id=v.id;b.setAttribute('aria-label','Examine visible detail');b.onclick=()=>observe(v.id);markers.append(b);}b.className='investGlint'+(v.id===q.selected?' selected':'');b.style.left=v.x+'px';b.style.top=v.y+'px';}
 }
 function update(dt,{pad,keys,confirm=false}={}){
  const q=active;if(!q)return;
  if(q.spec.onCancel&&(keys?.has('Escape')||pad?.buttons[1]?.pressed)){cancel();return;}
  q.age+=Math.max(0,Math.min(.15,dt));
  if(q.phase==='intro'&&q.age>=(q.spec.introSeconds||1.25)){q.phase=q.spec.kind==='scan'?'scan':'paper';panel.dataset.phase=q.phase;readout.textContent=q.spec.prompt||'Look around. Examine the unusual details.';reticle.hidden=q.phase!=='scan';if(q.phase==='paper')drawPaper();refresh();}
  if(q.phase==='scan'){
   const axisX=(Math.abs(pad?.axes[2]||0)>.14?pad.axes[2]:0)+(keys?.has('ArrowRight')?1:0)-(keys?.has('ArrowLeft')?1:0);
   // Gamepad Y is negative for up; camera-local up is positive.
   const axisY=(Math.abs(pad?.axes[3]||0)>.14?-pad.axes[3]:0)+(keys?.has('ArrowUp')?1:0)-(keys?.has('ArrowDown')?1:0);
   const span=q.spec.span||1.0;q.desiredX=clamp(q.desiredX+axisX*dt*span*1.6,-span,span);q.desiredY=clamp(q.desiredY+axisY*dt*span*1.4,-span,span);
  }
  if(q.phase==='paper'){
   const nav=(pad?.buttons[13]?.pressed||pad?.buttons[15]?.pressed||keys?.has('ArrowDown')||keys?.has('ArrowRight'))?1:(pad?.buttons[12]?.pressed||pad?.buttons[14]?.pressed||keys?.has('ArrowUp')||keys?.has('ArrowLeft'))?-1:0;
   if(nav&&!navHeld&&q.index<q.spec.questions.length){const n=q.spec.questions[q.index].dial?10:q.spec.questions[q.index].options.length;q.selectedPaper=(q.selectedPaper+nav+n)%n;[...paper.querySelectorAll('button')].forEach((b,i)=>b.classList.toggle('selected',i===q.selectedPaper));}navHeld=!!nav;
  }
  const pressed=confirm||!!pad?.buttons[3]?.pressed||!!keys?.has('KeyE')||!!keys?.has('Enter');
  if(pressed&&!padHeld){if(!resume.hidden)end();else if(q.phase==='scan'&&q.selected)observe(q.selected);else if(q.phase==='paper')choose(q.selectedPaper);}
  padHeld=pressed;
 }
 function cancel(){if(!active?.spec.onCancel)return;const q=active;active=null;panel.hidden=true;panel.dataset.phase='';root.classList.remove('investigating');drag=null;padHeld=false;q.spec.onCancel();}
 back.onclick=cancel;
 focusBtn.onclick=()=>{if(active?.selected)observe(active.selected)};resume.onclick=end;
 hint.onclick=()=>{const q=active;if(!q)return;if(q.spec.kind==='scan'){const t=q.spec.targets.find(t=>!q.state.found.has(t.id)&&(!t.requires||t.requires.every(v=>q.state.found.has(v))));readout.textContent=t?.hint||'Slowly scan the area. Examine one detail at a time.';}else readout.textContent=q.spec.questions[q.index]?.hint||'Read the evidence again.';};
 // Pointer input is normal camera input only while the lens is active.
 canvas.addEventListener('pointerdown',e=>{if(active?.phase!=='scan')return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,total:0};});
 canvas.addEventListener('pointermove',e=>{const q=active;if(!q||!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.total+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;const span=q.spec.span||1,scale=span/Math.max(150,canvas.clientWidth*.5);q.desiredX=clamp(q.desiredX+dx*scale,-span,span);q.desiredY=clamp(q.desiredY-dy*scale,-span,span);});
 canvas.addEventListener('pointerup',e=>{const q=active;if(!q||!drag||drag.id!==e.pointerId)return;if(drag.total<9){const match=q.screen.map(t=>({...t,d:Math.hypot(t.x-e.clientX,t.y-e.clientY)})).sort((a,b)=>a.d-b.d)[0];if(match?.d<38)observe(match.id);}drag=null;});canvas.addEventListener('pointercancel',()=>drag=null);
 return {start,update,getPose,project,get active(){return !!active},get state(){return active?{title:active.spec.title,kind:active.spec.kind,phase:active.phase,found:[...active.state?.found||[]],count:active.state?.required.size??active.spec.questions.length,index:active.index,targets:active.screen,pan:[active.panX,active.panY],desiredPan:[active.desiredX,active.desiredY],complete:active.state?.complete??active.index>=active.spec.questions.length}:null;}};
}
