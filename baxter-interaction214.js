// Original fictional comic-book interaction props. Not a real phone-tracing tool.
export const SIGNAL_PATTERNS=Object.freeze([
 [1,2,3,2,1,2,1,3,1], [1,3,1,3,2,1,2,1,3],
 [3,2,1,1,2,3,1,2,3], [2,1,2,3,1,3,2,3,1]
]);
export function createRecorder214(){return {target:[2,0,3],channels:[0,1,1],offsets:[2,4,6],cursor:0,solved:false,attempts:0}}
export function rotateRecorder214(s,index,delta){if(s.solved)return;s.channels[index]=(s.channels[index]+delta+4)%4}
export function shiftRecorder214(s,index,delta){if(s.solved)return;s.offsets[index]=(s.offsets[index]+delta+9)%9}
export function patternRecorder214(s,index){const a=SIGNAL_PATTERNS[s.channels[index]],shift=s.offsets[index];return a.slice(shift).concat(a.slice(0,shift))}
export function checkRecorder214(s){s.attempts++;s.solved=s.channels.every((v,i)=>v===s.target[i]&&s.offsets[i]===0);return s.solved}
export const MAP_ROUTES=Object.freeze([
 {label:'Glen Hollow',stamp:'◇ ≋ ○',description:'Wooded road north of the county'},
 {label:'King’s Crossing',stamp:'○ ≋ ◇',description:'Crossroads near the old farm and hotel'},
 {label:'Willow Brook',stamp:'≋ ◇ ○',description:'Riverside lane to the east'}
]);
export const RECOVERED_STAMP='○ ≋ ◇';
export function createBaxterInteraction214(document){
 const root=document.createElement('div');root.id='baxterInteraction214';root.hidden=true;
 root.innerHTML='<div class="bx214-sheet" role="dialog" aria-modal="true" aria-labelledby="bx214-title"><div class="bx214-kicker">FANTASTIC FOUR · FIELD FILE</div><h2 id="bx214-title"></h2><p class="bx214-description"></p><div class="bx214-body"></div><p class="bx214-status" aria-live="polite"></p><div class="bx214-footer"><button type="button" class="bx214-back">BACK</button><span>TOUCH · ARROWS / ENTER · D-PAD / X</span></div></div>';
 document.body.append(root);const title=root.querySelector('h2'),desc=root.querySelector('.bx214-description'),body=root.querySelector('.bx214-body'),status=root.querySelector('.bx214-status');
 let active=false,kind='',cursor=0,items=[],rec=null,closeCallback=null,complete=null,lastPad={nav:0,x:false,back:false},recordControls=[];
 const focus=()=>{items.forEach((b,i)=>b.classList.toggle('focused',i===cursor));if(kind==='recorder')recordControls.forEach((b,i)=>b.classList.toggle('focused',i===cursor));};
 function close(){if(!active)return;active=false;root.hidden=true;const cb=closeCallback;closeCallback=null;cb?.();}
 function begin(label,copy,type,onBack){active=true;kind=type;cursor=0;items=[];recordControls=[];closeCallback=onBack;lastPad={nav:0,x:true,back:true};title.textContent=label;desc.textContent=copy;body.replaceChildren();status.textContent='';root.hidden=false;}
 function button(label,description,click){
  const b=document.createElement('button');b.type='button';b.className='bx214-option';
  const name=document.createElement('strong');name.textContent=label;const d=document.createElement('small');d.textContent=description||'';b.append(name,d);b.onclick=click;body.append(b);items.push(b);return b;
 }
 function choices(label,copy,options,choose,onBack=null){
  begin(label,copy,'choice',onBack);
  options.forEach((item,i)=>button(item.label,item.description,()=>{const cb=choose;closeCallback=null;close();cb(item,i)}));focus();
 }
 function wave(pattern){const el=document.createElement('span');el.className='bx214-wave';for(const v of pattern){const mark=document.createElement('i');mark.style.setProperty('--height',String(8+v*8)+'px');el.append(mark);}return el}
 function recorder(s,onDone,onBack){
  begin('Reed’s recording console','Restore three fictional comic-pattern strips. Choose their matching motif, then slide the strip into the correct alignment. The whole message only appears once all three strips line up.','recorder',onBack);rec=s;if(!Array.isArray(s.offsets))s.offsets=[2,4,6];complete=onDone;
  const makeRow=i=>{
   const row=document.createElement('div');row.className='bx214-track';const index=document.createElement('b');index.textContent='TRACK '+(i+1);
   const ref=document.createElement('div');ref.className='bx214-reference';ref.append(wave(SIGNAL_PATTERNS[s.target[i]]));
   const board=document.createElement('div');board.className='bx249-strip';
   const current=document.createElement('button');current.type='button';current.className='bx214-current';current.setAttribute('aria-label','Change motif for strip '+(i+1));current.onclick=()=>{cursor=i*2;rotateRecorder214(s,i,1);draw();};
   const slide=document.createElement('button');slide.type='button';slide.className='bx249-slide';slide.setAttribute('aria-label','Shift strip '+(i+1)+' along the pattern');slide.onclick=()=>{cursor=i*2+1;shiftRecorder214(s,i,1);draw();};
   board.append(current,slide);row.append(index,ref,board);body.append(row);recordControls.push(current,slide);
  };for(let i=0;i<3;i++)makeRow(i);
  const verify=document.createElement('button');verify.type='button';verify.className='bx214-submit';verify.textContent='RECONSTRUCT RECORDING';verify.onclick=()=>{cursor=6;if(checkRecorder214(rec)){const done=complete;closeCallback=null;close();done?.();}else{status.textContent='The collage still overlaps. Compare both the motif and the alignment against the archive strip.';draw();}};body.append(verify);recordControls.push(verify);
  function draw(){for(let i=0;i<3;i++){const b=recordControls[i*2],slide=recordControls[i*2+1];b.replaceChildren(wave(patternRecorder214(s,i)));b.dataset.match=String(s.channels[i]===s.target[i]);slide.textContent='↔ SHIFT STRIP '+(s.offsets[i]+1)+'/9';slide.dataset.aligned=String(s.offsets[i]===0);}focus()}
  draw();rec.draw=draw;
 }
 function route(onDone,onBack){
  begin('Baxter map display','The reconstructed fictional call carries this route stamp:  '+RECOVERED_STAMP+'.  Compare it to the three county diagrams.','map',onBack);
  MAP_ROUTES.forEach((item,i)=>button(item.label+'  '+item.stamp,item.description,()=>{cursor=i;if(item.stamp!==RECOVERED_STAMP){status.textContent='The stamp does not match the recovered recording.';focus();return}closeCallback=null;close();onDone(item)}));focus();
 }
 function navigate(amount){cursor=(cursor+amount+(kind==='recorder'?recordControls.length:items.length))%(kind==='recorder'?recordControls.length:items.length);focus();}
 function horizontal(amount){if(kind==='recorder'&&cursor<6){const i=Math.floor(cursor/2);if(cursor%2)shiftRecorder214(rec,i,amount);else rotateRecorder214(rec,i,amount);rec.draw();}else navigate(amount)}
 function confirm(){(kind==='recorder'?recordControls[cursor]:items[cursor])?.click()}
 function key(e){if(!active)return;const actions={ArrowUp:()=>navigate(-1),ArrowDown:()=>navigate(1),ArrowLeft:()=>horizontal(-1),ArrowRight:()=>horizontal(1),Enter:confirm,Space:confirm,Escape:close};if(actions[e.code]){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)actions[e.code]();}}
 globalThis.addEventListener('keydown',key,true);root.querySelector('.bx214-back').onclick=close;
 function stepPad(pad){if(!active||!pad){lastPad={nav:0,x:false,back:false};return;}const b=pad.buttons||[],a=pad.axes||[];const nav=b[12]?.pressed||a[1]<-.65?1:b[13]?.pressed||a[1]>.65?2:b[14]?.pressed||a[0]<-.65?3:b[15]?.pressed||a[0]>.65?4:0;if(nav&&nav!==lastPad.nav){if(nav===1||nav===2)navigate(nav===1?-1:1);else horizontal(nav===3?-1:1)}const x=!!b[0]?.pressed,back=!!b[1]?.pressed;if(x&&!lastPad.x)confirm();if(back&&!lastPad.back)close();lastPad={nav,x,back};}
 return {root,choices,recorder,route,close,stepPad,get active(){return active},get kind(){return kind}};
}
