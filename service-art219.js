// Original comic-panel service destination art and a local navigational card.
export function makeServiceArt219(T,scene,c,hud){
 const root=new T.Group();root.name='County Service Run';scene.add(root);
 const materials=[],geometries=[],textures=[],items=[];
 const m=(color,extra={})=>{const x=new T.MeshBasicMaterial({color,...extra});materials.push(x);return x};
 const b=(parent,w,h,d,x,y,z,color)=>{const geo=new T.BoxGeometry(w,h,d);geometries.push(geo);const o=new T.Mesh(geo,m(color));o.position.set(x,y,z);parent.add(o);return o};
 const tile=(parent,w,d,x,z,color,y=.15)=>{const geo=new T.PlaneGeometry(w,d);geometries.push(geo);const o=new T.Mesh(geo,m(color,{side:T.DoubleSide}));o.rotation.x=-Math.PI/2;o.position.set(x,y,z);parent.add(o);return o};
 function sign(parent,title,subtitle,color,x,y,z){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=192;const q=canvas.getContext('2d');
  const ink='#112036',cream='#fff3d0',stripe='#'+color.toString(16).padStart(6,'0');
  q.fillStyle=ink;q.fillRect(0,0,512,192);q.strokeStyle=stripe;q.lineWidth=11;q.strokeRect(9,9,494,174);q.fillStyle=stripe;q.fillRect(14,14,484,26);
  q.fillStyle=cream;q.textAlign='center';q.font='bold 34px system-ui';q.fillText(title.toUpperCase(),256,91,470);q.font='600 27px Georgia';q.fillText(subtitle,256,143,468);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);
  const mat=new T.SpriteMaterial({map:tex,depthWrite:false,transparent:true});materials.push(mat);const sprite=new T.Sprite(mat);sprite.scale.set(3.1,1.16,1);sprite.position.set(x,y,z);parent.add(sprite);return sprite;
 }
 for(const s of c.nodes){
  const pick=new T.Group();pick.position.set(s.crate.x,0,s.crate.z);root.add(pick);
  tile(pick,2.7,2.7,0,0,0x263745,.145);tile(pick,2.46,2.46,0,0,s.color,.15);tile(pick,2.20,2.20,0,0,0x46525a,.153);
  for(let j=0;j<3;j++){tile(pick,.16,.8,-.95+j*.95,-1.02,0xdace95,.157)}
  sign(pick,s.from,s.letter+' · '+s.cargo,s.color,0,2.05,0);
  const drop=new T.Group();drop.position.set(s.pad.x,0,s.pad.z);root.add(drop);
  tile(drop,3.25,3.2,0,0,0x202d38,.145);tile(drop,3.04,2.98,0,0,s.color,.151);tile(drop,2.66,2.64,0,0,0x59606a,.155);
  // Four corner lines make the placement footprint easy to perceive from behind Ben.
  for(const x of [-1,1])for(const z of [-1,1]){
   tile(drop,.07,.42,x*1.14,z*.93,0xfff0ce,.163);tile(drop,.42,.07,x*.93,z*1.14,0xfff0ce,.163);
  }
  tile(drop,.72,.09,0,0,s.color,.165);tile(drop,.09,.72,0,0,s.color,.165);
  const poles=[];
  for(const x of [-1.38,1.38]){poles.push(b(drop,.09,1.30,.09,x,.65,-1.38,0x273445));b(drop,.23,.16,.20,x,1.35,-1.38,s.color)}
  const flag=sign(drop,s.to,s.letter+' · PLACE '+s.cargo,s.color,0,2.24,0);
  // Small recognizable ornament on the receivers; center remains unobstructed.
  if(s.kind==='care'){b(drop,.34,.30,.32,-1.4,.18,1.40,0xece4d6);b(drop,.23,.07,.01,-1.4,.20,1.568,0xc54a50);b(drop,.07,.23,.01,-1.4,.20,1.57,0xc54a50)}
  if(s.kind==='water'){b(drop,.23,.78,.24,1.4,.42,1.4,0x698a92);b(drop,.38,.08,.17,1.21,.69,1.4,s.color)}
  if(s.kind==='install'){for(let i=0;i<3;i++)b(drop,.12,.24,.17,-1.35+i*.26,.15,1.4,s.color);b(drop,.88,.18,.24,-1.1,.30,1.4,0x243747)}
  const done=sign(drop,'SERVICE COMPLETE','THANK YOU, BEN',0x70d5a2,0,1.85,0);done.visible=false;
  let rest=null;
  if(s.rest){rest=new T.Group();rest.position.set(s.rest.x,0,s.rest.z);root.add(rest);tile(rest,2.15,1.75,0,0,0x2a3b43,.15);for(let j=0;j<3;j++)tile(rest,.20,1.5,-.7+j*.7,0,s.color,.161);sign(rest,'REST STATION','Optional · steady bonus',s.color,0,1.6,0)}
  items.push({s,pick,drop,flag,done,rest});
 }
 const card=document.createElement('div');card.id='serviceRunCard219';
 card.style.cssText='margin-top:6px;border-top:1px solid #d7b783;padding-top:5px;font:600 10px system-ui;color:#fae8bb;display:grid;grid-template-columns:34px 1fr;gap:4px 6px;align-items:center;max-width:240px;';
 const arrow=document.createElement('div');arrow.style.cssText='grid-row:1/3;font-size:34px;line-height:30px;text-align:center;color:#f2cf69;transform-origin:center;';arrow.textContent='↑';
 const meter=document.createElement('div');meter.style.cssText='height:6px;background:#17212d;border:1px solid #b7a57e;border-radius:2px;overflow:hidden;';
 const fill=document.createElement('div');fill.style.cssText='height:100%;width:100%;background:#75d7a6';meter.append(fill);
 const label=document.createElement('div');label.style.cssText='font-size:10px;line-height:12px';card.append(arrow,label,meter);hud.append(card);
 function update({selected=true,active=null,p=null,yaw=0,cargo=null,positions=[]}={}){
  card.style.display=selected&&!c.complete?'grid':'none';
  const n=active?.index??-1;
  for(const v of items){
   const s=v.s;v.pick.visible=!s.delivered&&!s.picked&&!c.complete;if(v.pick.visible){const spot=positions[s.index]||s.crate;v.pick.position.set(spot.x,0,spot.z);}v.drop.visible=s.delivered||s.picked||n===s.index;v.flag.visible=!s.delivered;v.done.visible=s.delivered;
   if(v.rest)v.rest.visible=!s.delivered&&!s.bonus&&n===s.index&&!!cargo;
  }
  if(!active||!p||!selected||c.complete)return;
  const target=cargo?active.pad:(positions[active.index]||active.crate),angle=Math.atan2(target.x-p.x,target.z-p.z)-yaw;
  arrow.style.transform='rotate('+(-angle*180/Math.PI)+'deg)';
  arrow.style.color='#'+active.color.toString(16).padStart(6,'0');
  if(cargo){const near=Math.hypot(cargo.x-active.pad.x,cargo.z-active.pad.z)<=active.radius;
   if(near){const fraction=active.settled/active.hold;label.textContent='INSTALL READY '+Math.round(fraction*100)+'%';fill.style.width=(fraction*100)+'%';fill.style.background=fraction>=.999?'#75d7a6':'#efbf66'}
   else{label.textContent=(active.kind==='water'?'SLOSH CONTROL':'CARGO BALANCE')+' '+Math.round(active.level)+'%'+(active.bonus?' · BONUS ✓':'');fill.style.width=active.level+'%';fill.style.background=active.level<48?'#d57e6e':'#75d7a6'}
  }else{label.textContent=active.kind==='care'?'FIRST AID · smooth carry':active.kind==='water'?'WATER · watch momentum':'GENERATOR · careful install';fill.style.width='100%';fill.style.background='#'+active.color.toString(16).padStart(6,'0')}
 }
 function dispose(){root.removeFromParent();card.remove();for(const a of [...materials,...geometries,...textures])a.dispose()}
 return {root,update,dispose};
}
