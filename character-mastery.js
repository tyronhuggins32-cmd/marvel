// Character dossiers and accessible control settings. Never modify power or physics values.
export const MASTERY_KEY='ff.legacy.mastery.v1';
export const BINDINGS_KEY='ff.legacy.bindings.v1';
export const HEROES={
 torch:{name:'Human Torch',title:'Manhattan flight dossier',checkpoint:'manhattan',coverAt:'investigation',practiceAt:'lunar',accent:'#ef823e',cover:'Solar gold',coverColor:'#ffd075',practice:'Sky Studio',brief:'Try free-order aerial experiences: steady hover, climbing, controlled descent and sky-trail drawing.'},
 reed:{name:'Mr. Fantastic',title:'King’s Crossing research dossier',checkpoint:'investigation',coverAt:'lunar',practiceAt:'baxter',accent:'#6db7f1',cover:'Laboratory cyan',coverColor:'#79f4ed',practice:'Field laboratory',brief:'Study three fictional signals, extend to distant samples, and solve their shape patterns.'},
 ben:{name:'The Thing',title:'King’s Crossing equipment dossier',checkpoint:'lunar',coverAt:'baxter',practiceAt:'royal',accent:'#edaa69',cover:'Classic amber',coverColor:'#ffc16a',practice:'County Service Run',brief:'Choose service assignments, master carrying different loads and help the town across multiple locations.'},
 sue:{name:'Invisible Woman',title:'Baxter Building force dossier',checkpoint:'baxter',coverAt:'royal',practiceAt:'complete',accent:'#bcafff',cover:'Pearlescent violet',coverColor:'#e1b7ff',practice:'Force studio',brief:'Explore and shape imaginary force constructs in the studio.'}
};
const checkpoints=['opening','manhattan','investigation','lunar','baxter','royal','complete'];
export const KEY_DEFAULTS=Object.freeze({forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',run:'ShiftLeft',recenter:'KeyR',switch:'KeyT',pause:'Escape',bracketLeft:'BracketLeft',bracketRight:'BracketRight',brake:'ControlLeft',interact:'KeyG',ability:'KeyE',special:'KeyF',guard:'KeyQ',flame:'KeyH',aim:'KeyZ',trigger:'KeyU',evade:'KeyV',bulldoze:'KeyB',auxC:'KeyC',auxI:'KeyI',auxJ:'KeyJ',auxK:'KeyK',auxL:'KeyL'});
export const PAD_DEFAULTS=Object.freeze({jump:0,run:10,recenter:11,switch:9,pause:8,interact:1,ability:2,special:3,shoulderL:4,shoulderR:5,contextL:6,contextR:7,dpadUp:12,dpadDown:13,dpadLeft:14,dpadRight:15});
export const ACTION_NAMES={forward:'Move forward',back:'Move back',left:'Move left',right:'Move right',jump:'Jump / ascend',run:'Sprint',recenter:'Recenter camera',switch:'Switch hero',pause:'Pause / resume',bracketLeft:'Previous / shrink / slower',bracketRight:'Next / enlarge / faster',brake:'Fantasticar brake',interact:'Interact / lift / probe / descend',ability:'Primary action',special:'Special action',guard:'Guard',flame:'Torch flame toggle',aim:'Aim / view',trigger:'Torch trigger',evade:'Evade',bulldoze:'Ben bulldoze',auxC:'Torch descend',auxI:'Sue raise',auxJ:'Sue move left',auxK:'Sue lower',auxL:'Sue move right',shoulderL:'Left shoulder action',shoulderR:'Right shoulder action',contextL:'Left trigger action',contextR:'Right trigger action',dpadUp:'D-pad up context',dpadDown:'D-pad down context',dpadLeft:'D-pad left context',dpadRight:'D-pad right context'};
// Presentation names describe the existing context actions in each profile.
const HERO_ACTION_LABELS={
 torch:{jump:'Jump / ascend',interact:'Descend / interact',ability:'Comet cast',special:'Solar bloom',flame:'Flame On / Off',aim:'View / aim',trigger:'Solar ribbon',contextL:'View / aim',contextR:'Solar ribbon',dpadDown:'Flame On / Off',dpadLeft:'Slower flight tier',dpadRight:'Faster flight tier',run:'Sprint / flash boost',recenter:'Air brake / recenter',shoulderL:'Aerial trick',evade:'Aerial trick'},
 ben:{interact:'Lift / release prop',ability:'Primary action',special:'Power panel (rising / cross)',shoulderL:'Left granite sweep',shoulderR:'Right granite sweep',contextL:'Guard / carry view',bulldoze:'Bulldoze'},
 reed:{interact:'Interact / probe',ability:'Stretch',special:'Context special',contextL:'Scientific view',dpadLeft:'Previous wavelength',dpadRight:'Next wavelength'},
 sue:{interact:'Interact / construct',ability:'Explore / force construct',special:'Context special',auxI:'Raise construct',auxK:'Lower construct',auxJ:'Move construct left',auxL:'Move construct right'}
};
const actionLabel=(hero,action)=>HERO_ACTION_LABELS[hero]?.[action]||ACTION_NAMES[action];
export const PAD_NAMES={0:'Cross / A',8:'Share / View',9:'Options / Menu',10:'L3',11:'R3',1:'Circle / B',2:'Square / X',3:'Triangle / Y',4:'L1',5:'R1',6:'L2',7:'R2',12:'D-pad up',13:'D-pad down',14:'D-pad left',15:'D-pad right'};
const keyboardReserved=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Tab','Backspace','Delete','ControlRight','AltLeft','AltRight','MetaLeft','MetaRight']);
const allowedKey=k=>typeof k==='string'&&!keyboardReserved.has(k)&&(/^(Key[A-Z]|Digit[5-9]|Digit0|Space|ShiftLeft|ShiftRight|Escape|Numpad[0-9]|BracketLeft|BracketRight|ControlLeft)$/.test(k));
const plainObject=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
export function createBindings(){return {version:1,keyboard:{...KEY_DEFAULTS},controller:{...PAD_DEFAULTS}};}
export function validateBindings(b){
 if(!plainObject(b)||b.version!==1||!plainObject(b.keyboard)||!plainObject(b.controller))return false;
 const ks=Object.keys(KEY_DEFAULTS),ps=Object.keys(PAD_DEFAULTS);
 return ks.every(k=>allowedKey(b.keyboard[k]))&&new Set(ks.map(k=>b.keyboard[k])).size===ks.length&&ps.every(k=>Object.values(PAD_DEFAULTS).includes(b.controller[k]))&&new Set(ps.map(k=>b.controller[k])).size===ps.length;
}
export function readBindings(storage){try{const b=JSON.parse(storage?.getItem(BINDINGS_KEY));if(validateBindings(b))return b;}catch{}return createBindings();}
export function readProfiles(storage){
 const profiles={};let saved;try{saved=JSON.parse(storage?.getItem(BINDINGS_KEY));}catch{}
 for(const h of Object.keys(HEROES))profiles[h]=validateBindings(saved?.profiles?.[h])?saved.profiles[h]:validateBindings(saved)?JSON.parse(JSON.stringify(saved)):createBindings();
 return profiles;
}
export function assignKey(bindings,action,physical){
 if(!(action in KEY_DEFAULTS)||!allowedKey(physical))return {ok:false,reason:'That key is reserved or unsupported.'};
 const conflict=Object.keys(KEY_DEFAULTS).find(k=>k!==action&&bindings.keyboard[k]===physical);
 if(conflict)return {ok:false,reason:'Already assigned to '+ACTION_NAMES[conflict]+'.'};
 bindings.keyboard[action]=physical;return {ok:true};
}
export function swapPad(bindings,action,physical){
 if(!(action in PAD_DEFAULTS)||!Object.values(PAD_DEFAULTS).includes(physical))return {ok:false,reason:'That button is reserved for another action.'};
 const other=Object.keys(PAD_DEFAULTS).find(k=>k!==action&&bindings.controller[k]===physical);
 if(other)bindings.controller[other]=bindings.controller[action];
 bindings.controller[action]=physical;return {ok:true,swapped:other};
}
export function keyCode(bindings,physical){
 const action=Object.keys(KEY_DEFAULTS).find(k=>bindings.keyboard[k]===physical);
 if(action)return KEY_DEFAULTS[action];
 // A moved default key must no longer invoke its previous action.
 return Object.values(KEY_DEFAULTS).includes(physical)?'':physical;
}
export function remapPad(bindings,pad){
 if(!pad)return pad;
 const buttons=Array.from(pad.buttons||[]);
 for(const a of Object.keys(PAD_DEFAULTS))buttons[PAD_DEFAULTS[a]]=pad.buttons[bindings.controller[a]];
 return {id:pad.id,index:pad.index,connected:pad.connected,mapping:pad.mapping,timestamp:pad.timestamp,axes:pad.axes,buttons};
}
export function readMastery(storage){let s={version:1,rank:0,covers:{}};
 try{const v=JSON.parse(storage?.getItem(MASTERY_KEY));if(v?.version===1&&Number.isInteger(v.rank)){s.rank=Math.max(0,Math.min(checkpoints.length-1,v.rank));if(plainObject(v.covers))for(const h of Object.keys(HEROES))if(v.covers[h]==='earned'&&s.rank>=checkpoints.indexOf(HEROES[h].coverAt))s.covers[h]='earned';}}catch{}return s;
}
export function earnCheckpoint(state,progress){const rank=checkpoints.indexOf(progress?.checkpoint);
 if(rank<0||rank>=3&&!progress.annual17||rank===6&&!progress.annual18)return false;
 if(rank>state.rank){state.rank=rank;return true;}return false;
}
export const heroUnlocked=(state,hero)=>!!HEROES[hero]&&state.rank>=checkpoints.indexOf(HEROES[hero].checkpoint);
export const coverUnlocked=(state,h)=>!!HEROES[h]&&state.rank>=checkpoints.indexOf(HEROES[h].coverAt);
export const practiceUnlocked=(state,h)=>!!HEROES[h]&&state.rank>=checkpoints.indexOf(HEROES[h].practiceAt);
export const keyLabel=k=>String(k).replace(/^Key/,'').replace(/^Digit/,'').replace('ShiftLeft','Left Shift').replace('ShiftRight','Right Shift').replace('Escape','Esc').replace('Numpad','Num ');
function save(storage,key,value){try{storage?.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
export function createMasteryController(storage,progress){
 let state=readMastery(storage),profiles=readProfiles(storage),panel=null,hero='torch',tab='dossier',capture=null,navLatch=false,confirmLatch=true,closeLatch=false,sideLatch=false,focusIndex=0,lastBadge='',lastActiveHero=null;
 const persist=()=>save(storage,MASTERY_KEY,state),persistBindings=()=>save(storage,BINDINGS_KEY,{version:2,profiles});
 function earn(p){if(earnCheckpoint(state,p))persist();}
 earn(progress);
 function close(){if(!panel)return;panel.remove();panel=null;capture=null;api.onClose?.();}
 function refreshBadge(active){
  if(lastActiveHero&&lastActiveHero!==active)api.clearInputs?.();lastActiveHero=active;
  const cover=HEROES[active],earned=state.covers[active]==='earned'&&coverUnlocked(state,active),token=active+earned;
  if(lastBadge===token)return;lastBadge=token;
  const name=document.querySelector('#heroName');if(name){name.style.color=earned?cover.coverColor:'';name.style.textDecoration=earned?'underline':'';name.style.textDecorationColor=earned?cover.coverColor:'';name.dataset.masteryCover=earned?'earned':'classic';}
 }
 function updateStatus(s){const e=panel?.querySelector('[role=status]');if(e)e.textContent=s;}
 function redraw(){
  if(!panel)return;const previous=panel.querySelector('[data-mastery-focus=true]')?.dataset.role;
  panel.innerHTML='';
  const button=(name,action,role,pressed)=>{let b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.role=role;if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));b.onclick=action;return b;};
  const head=document.createElement('header');head.innerHTML='<h2 id="masteryTitle">CHARACTER MASTERY</h2><p>Story milestones · personal controls · optional practice</p>';head.append(button('BACK',close,'back'));panel.append(head);
  const tabs=document.createElement('nav');tabs.setAttribute('aria-label','Mastery sections');tabs.append(button('HERO DOSSIERS',()=>{tab='dossier';capture=null;redraw()},'tab-dossier',tab==='dossier'),button('CONTROL BINDINGS',()=>{tab='controls';capture=null;redraw()},'tab-controls',tab==='controls'));panel.append(tabs);
  const body=document.createElement('main'),bindings=profiles[hero];
  if(tab==='dossier'){
   const heroes=document.createElement('div');heroes.className='mastery-grid';for(const h of Object.keys(HEROES))heroes.append(button(HEROES[h].name+(heroUnlocked(state,h)?' ✓':' •'),()=>{hero=h;redraw()},'hero-'+h,h===hero));body.append(heroes);
   const h=HEROES[hero],unlocked=heroUnlocked(state,hero);
   const card=document.createElement('article');card.className='mastery-card';card.style.setProperty('--accent',h.accent);const title=document.createElement('h3');title.textContent=h.title;card.append(title);
   const progressText=document.createElement('p');progressText.textContent=unlocked?'DOSSIER UNLOCKED':'LOCKED · Reach '+h.checkpoint.toUpperCase()+' in the connected campaign.';card.append(progressText);
   const desc=document.createElement('p');desc.textContent=unlocked?h.brief:'Continue the story to discover this hero’s dossier, collectible cover and practice shortcut.';card.append(desc);
   const earnedRanks=[unlocked,coverUnlocked(state,hero),practiceUnlocked(state,hero)].filter(Boolean).length;
   const meter=document.createElement('p');meter.textContent='MASTERY '+earnedRanks+' / 3 · '+['DOSSIER','COVER','PRACTICE'][Math.min(earnedRanks,2)]+(earnedRanks===3?' COMPLETE':' PREVIEW');card.append(meter);
   if(coverUnlocked(state,hero)){card.append(button('COVER: '+(state.covers[hero]==='earned'?h.cover:'Classic'),()=>{state.covers[hero]=state.covers[hero]==='earned'?'classic':'earned';persist();lastBadge='';refreshBadge(api.getHero());redraw();},'cover'));}
   else{const locked=document.createElement('p');locked.textContent='LOCKED COVER · '+h.cover+' · '+h.coverAt.toUpperCase();card.append(locked);}
   if(practiceUnlocked(state,hero)){card.append(button('PLAY '+h.practice.toUpperCase(),()=>{if(api.tryPractice(hero))close();else updateStatus('This practice needs the selected hero in a safe free-roam or story area.');},'practice'));}
   else{const locked=document.createElement('p');locked.textContent='LOCKED MASTERY SHORTCUT · '+h.practice+' · '+h.practiceAt.toUpperCase();card.append(locked);}

   if(hero==='torch'&&api.openTorchSettings)card.append(button('FLIGHT MASTERY / CAMERA',()=>api.openTorchSettings(),'torch-traversal'));
   body.append(card);
   const footer=document.createElement('p');footer.textContent='TEAM ARCHIVE · '+Object.keys(HEROES).filter(h=>heroUnlocked(state,h)).length+' / 4 dossiers'+(state.rank===6?' · Annuals 17 + 18 complete':'');body.append(footer);
  }else{
   const profileNav=document.createElement('div');profileNav.className='mastery-grid';for(const h of Object.keys(HEROES))profileNav.append(button(HEROES[h].name,()=>{hero=h;capture=null;redraw()},'profile-'+h,h===hero));body.append(profileNav);
   const help=document.createElement('p');help.textContent='Editing '+HEROES[hero].name+' only. Select a keyboard action and press a new key. Controller button rows cycle through a conflict-free swap. D-pad, Cross and Share remain unchanged in pause menus. Applies to the superhero game; Sharon’s embedded chapter retains its own bindings.';body.append(help);
   for(const action of Object.keys(KEY_DEFAULTS)){body.append(button(actionLabel(hero,action)+' · '+(capture===action?'PRESS NEW KEY':keyLabel(bindings.keyboard[action])),()=>{capture=capture===action?null:action;redraw();updateStatus(capture?'Press a keyboard key, or select the same row again to cancel.':'Cancelled.');},'key-'+action));}
   for(const action of Object.keys(PAD_DEFAULTS)){body.append(button('Controller · '+actionLabel(hero,action)+' · '+PAD_NAMES[bindings.controller[action]],()=>{const values=Object.values(PAD_DEFAULTS);const next=values[(values.indexOf(bindings.controller[action])+1)%values.length];const result=swapPad(bindings,action,next);persistBindings();api.clearInputs?.();redraw();updateStatus(result.swapped?'Swapped with '+ACTION_NAMES[result.swapped]+'.':'Saved.');},'pad-'+action));}
   body.append(button('RESET THIS HERO’S CONTROLS',()=>{profiles[hero]=createBindings();capture=null;persistBindings();api.clearInputs?.();redraw();updateStatus('Default bindings restored.');},'reset'));
  }
  panel.append(body);const status=document.createElement('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');panel.append(status);
  const bs=[...panel.querySelectorAll('button')],i=bs.findIndex(b=>b.dataset.role===previous);focusIndex=i>=0?i:Math.min(focusIndex,bs.length-1);markFocus(false);
 }
 function markFocus(scroll=true){const bs=[...panel.querySelectorAll('button')];bs.forEach((b,i)=>b.dataset.masteryFocus=i===focusIndex?'true':'false');if(scroll)bs[focusIndex]?.scrollIntoView({block:'nearest'});}
 function open(){if(panel)return;hero=api.getHero()||'torch';tab='dossier';focusIndex=0;navLatch=false;confirmLatch=true;closeLatch=true;sideLatch=false;capture=null;panel=document.createElement('section');panel.id='characterMastery';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','masteryTitle');document.body.append(panel);redraw();panel.querySelector('button')?.focus();api.clearInputs?.();}
 function handleKey(e){
  if(!panel)return false;
  if(e.type==='keydown'&&!e.repeat){
   if(capture){const result=assignKey(profiles[hero],capture,e.code);if(result.ok){capture=null;persistBindings();api.clearInputs?.();redraw();}updateStatus(result.ok?'Binding saved.':result.reason);e.preventDefault();e.stopImmediatePropagation();return true;}
   if(e.code==='Escape'){close();e.preventDefault();e.stopImmediatePropagation();return true;}
  }
  // Native focus, tab and activation are accessible while gameplay receives no events.
  e.stopImmediatePropagation();return true;
 }
 function updatePad(pad){
  if(!panel)return false;
  const bs=[...panel.querySelectorAll('button')],nav=pad?.buttons[13]?.pressed||pad?.axes[1]>.65?1:pad?.buttons[12]?.pressed||pad?.axes[1]<-.65?-1:0;
  if(nav&&!navLatch){focusIndex=(focusIndex+nav+bs.length)%bs.length;markFocus();}navLatch=!!nav;
  const confirm=!!pad?.buttons[0]?.pressed,back=!!pad?.buttons[1]?.pressed;
  if(back&&!closeLatch){close();return true;}closeLatch=back;
  if(confirm&&!confirmLatch)bs[focusIndex]?.click();confirmLatch=confirm;
  return true;
 }
 const api={earn,open,close,get openNow(){return !!panel;},handleKey,updatePad,refreshBadge,key:physical=>keyCode(profiles[api.getHero()]||profiles.ben,physical),pad:p=>remapPad(profiles[api.getHero()]||profiles.ben,p),getBindings:h=>JSON.parse(JSON.stringify(profiles[h||api.getHero()])),getState:()=>JSON.parse(JSON.stringify(state)),help:()=>{const bindings=profiles[api.getHero()]||profiles.ben;return HEROES[api.getHero()].name+' · '+Object.keys(KEY_DEFAULTS).map(a=>ACTION_NAMES[a]+': '+keyLabel(bindings.keyboard[a])).join(' · ')+' | Controller: '+Object.keys(PAD_DEFAULTS).map(a=>ACTION_NAMES[a]+': '+PAD_NAMES[bindings.controller[a]]).join(' · ');},getHero:()=> 'torch',tryPractice:()=>false,onClose:null,clearInputs:null,openTorchSettings:null};
 return api;
}
