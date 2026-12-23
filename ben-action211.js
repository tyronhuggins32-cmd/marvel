// Presentation-only UI/art helpers for Ben's existing comic actions.
// Neither helper chooses targets, calculates contact, moves an object,
// changes a gameplay state or alters the existing controller configuration.
export function handGesture211({active=false,sweep=false,side=0,hand=0,pet=false}={}){
 if(pet)return 'pet';
 if(active&&hand===side)return sweep?'comic-sweep':'comic-fist';
 return 'relaxed';
}
export function createBenReticle211(doc){
 const el=doc.createElement('div');el.id='ben-reticle211';el.setAttribute('aria-hidden','true');
 el.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:48px;height:48px;z-index:20;pointer-events:none;display:none;filter:drop-shadow(0 1px 2px #161015)';
 // Static illustrated stone insignia, centered exactly like the original
 // crosshair. No range, lead, locking, tracking or target data.
 el.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><g fill="none" stroke-linejoin="round"><path d="M5 17V7h12M31 7h12v10M43 31v10H31M17 41H5V31" stroke="#221719" stroke-width="5"/><path d="M5 17V7h12M31 7h12v10M43 31v10H31M17 41H5V31" stroke="#ffe3a7" stroke-width="2.4"/><path d="m24 15 9 4 1 10-10 6-10-6 1-10z" fill="#a65d25" fill-opacity=".34" stroke="#e6ae64" stroke-width="1.5"/><path d="m24 23 2 1.7-.75 2.8h-2.5L22 24.7z" fill="#fff7d6" stroke="#40251c" stroke-width=".8"/></g></svg>';
 doc.body.append(el);return {element:el,update(visible){el.style.display=visible?'block':'none'}};
}
