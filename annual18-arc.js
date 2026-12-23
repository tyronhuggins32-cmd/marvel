// Original playable adaptation of the Annual 18 cosmic rivalry and wedding.
// The clues are deliberately fictional, based on alien signals and archive
// symbols rather than real-world suspicion techniques.
export const ARC_SITES=Object.freeze([
 {id:'market',label:'Market · mirrored invitation',color:0xffca79,point:{x:19,z:23},question:'The two invitations carry the same impossible echo. Which symbol appears on both?',evidence:['☾ ◆ ✦','● ◆ ▲'],choices:['☾','◆','●'],correct:1,answer:'Both invitations share a diamond resonance. The duplicate is a cosmic echo.'},
 {id:'technology',label:'Technology gallery · lunar record',color:0x90deff,point:{x:-19,z:39},question:'The archive contains two rival transmissions and a third neutral witness. Which symbol joins the pair?',evidence:['KREE ◆','SKRULL ▲','WITNESS ●'],choices:['▲','☾','●'],correct:2,answer:'The third signature belongs to the neutral Watcher record.'},
 {id:'transit',label:'Transit gallery · delayed message',color:0xcaa4ff,point:{x:19,z:39},question:'An old lunar message echoes the pair of rival empires. Choose the matching sequence.',evidence:['◆ → ▲ → ●'],choices:['◆ ▲ ●','● ◆ ▲','▲ ● ◆'],correct:0,answer:'The old accord has resurfaced. The royal family needs to hear what the team found.'}
]);
export const CITY_DISCOVERIES=Object.freeze([{id:'palace',label:'Royal palace',point:{x:0,z:51}},{id:'residential',label:'Residential gardens',point:{x:-19,z:23}},{id:'market',label:'Market',point:{x:19,z:23}},{id:'technology',label:'Technology gallery',point:{x:-19,z:39}},{id:'transit',label:'Transit gallery',point:{x:19,z:39}},{id:'lunarLookout',label:'Lunar lookout',point:{x:0,z:1}}]);
export function createAnnual18Arc(){return {phase:'investigation',evidence:new Set(),districts:new Set(),met:new Set(),support:new Set(),mistakes:0,active:null,ceremonyAge:0,completed:false,elapsed:0};}
export function discoverDistrict(s,id){if(!CITY_DISCOVERIES.some(q=>q.id===id)||s.districts.has(id))return false;s.districts.add(id);return true;}
export function meetInhuman(s,id){if(!['crystal','karnak','gorgon','triton'].includes(id)||s.met.has(id))return false;s.met.add(id);return true;}
export function requestInhumanHelp(s,id){if(!s.met.has(id)||s.support.has(id))return false;s.support.add(id);return true;}
export function inspectSite(s,id){if(s.phase!=='investigation'||s.evidence.has(id)||!ARC_SITES.some(q=>q.id===id))return false;s.active=id;return true;}
export function resolveSite(s,index){const site=ARC_SITES.find(q=>q.id===s.active);if(!site||s.phase!=='investigation')return false;if(index!==site.correct){s.mistakes++;return false;}s.evidence.add(site.id);s.active=null;if(s.evidence.size===ARC_SITES.length)s.phase='wedding';return true;}
export function startCeremony(s){if(s.phase!=='wedding')return false;s.phase='ceremony';s.ceremonyAge=0;return true;}
export function stepCeremony(s,dt){if(s.phase!=='ceremony')return false;s.ceremonyAge+=Math.min(.2,Math.max(0,dt));if(s.ceremonyAge>=3.0){s.phase='crisis';return true;}return false;}
export function resolveAnnual18Arc(s){if(s.phase!=='crisis')return false;s.phase='resolution';s.completed=true;return true;}
export function arcSnapshot(s){return {phase:s.phase,evidence:[...s.evidence],districts:[...s.districts],met:[...s.met],support:[...s.support],mistakes:s.mistakes,active:s.active,completed:s.completed};}

function createTag(T,text,color){
 const c=document.createElement('canvas');c.width=384;c.height=96;const x=c.getContext('2d');x.fillStyle='#192a4c';x.fillRect(4,4,376,88);x.strokeStyle='#f1d9a2';x.lineWidth=4;x.strokeRect(4,4,376,88);x.fillStyle=color;x.font='bold 25px Georgia';x.textAlign='center';x.textBaseline='middle';x.fillText(text,192,48,356);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));s.scale.set(2.6,.65,1);return s;
}
export function createArcEvidenceArt(T,parent,landmarks={}){
 const root=new T.Group();root.name='Annual 18 fictional records and district discoveries';parent.add(root);
 const visual=ARC_SITES.map(site=>{
  const p=landmarks[site.id]||site.point;const g=new T.Group();g.position.set(p.x,0,p.z);root.add(g);
  const base=new T.Mesh(new T.CylinderGeometry(.47,.59,.13,24),new T.MeshStandardMaterial({color:0x455271,roughness:.61}));base.position.y=.065;g.add(base);
  const core=new T.Mesh(new T.OctahedronGeometry(.29),new T.MeshStandardMaterial({color:site.color,emissive:site.color,emissiveIntensity:.55,roughness:.3}));core.position.y=.84;g.add(core);
  const ring=new T.Mesh(new T.TorusGeometry(.55,.032,8,36),new T.MeshBasicMaterial({color:site.color}));ring.position.y=.84;ring.rotation.x=Math.PI/2;g.add(ring);
  const tag=createTag(T,site.label,'#ffe5b2');tag.position.y=1.72;g.add(tag);
  const ground=new T.Mesh(new T.RingGeometry(.94,1.01,40),new T.MeshBasicMaterial({color:site.color,side:T.DoubleSide,transparent:true,opacity:.55,depthWrite:false}));ground.rotation.x=-Math.PI/2;ground.position.y=.05;g.add(ground);
  return {id:site.id,point:p,g,core,ring,tag};
 });
 // The duplicated stellar signature visibly changes color; this is an
 // overt magical/holographic story effect, not a real-world tell.
 const echo=new T.Group();const market=visual[0].point;echo.position.set(market.x-1.6,0,market.z+.7);root.add(echo);
 const head=new T.Mesh(new T.SphereGeometry(.20,16,12),new T.MeshStandardMaterial({color:0x8ba6bc,emissive:0x47627e,transparent:true,opacity:.58}));head.position.y=1.51;echo.add(head);
 const body=new T.Mesh(new T.CapsuleGeometry(.23,.78,6,16),head.material);body.position.y=.90;echo.add(body);
 const districtLights=CITY_DISCOVERIES.map(q=>{const p=landmarks[q.id]||q.point,g=new T.Group();g.position.set(p.x,0,p.z);root.add(g);const orb=new T.Mesh(new T.SphereGeometry(.13,12,8),new T.MeshBasicMaterial({color:0xc8a6ff,transparent:true,opacity:.8}));orb.position.y=2.75;g.add(orb);const r=new T.Mesh(new T.TorusGeometry(.25,.028,8,24),new T.MeshBasicMaterial({color:0xc8a6ff}));r.position.y=2.75;g.add(r);g.visible=false;return{id:q.id,g,orb,r};});
 let time=0;function update(dt,s,status={}){time+=Math.min(.1,dt);for(const v of visual){v.core.rotation.y+=dt*.9;v.ring.rotation.z+=dt*.25;v.core.position.y=.86+Math.sin(time*2+v.point.x)*.09;v.g.visible=s.phase==='investigation'&&!s.evidence.has(v.id);}const solved=s.evidence.has('market');echo.visible=s.phase==='investigation';head.material.color.setHex(solved?0x7cbd91:0x8294c8);head.material.emissiveIntensity=.3+.22*Math.sin(time*3);head.material.opacity=solved?.15:.52+.11*Math.sin(time*4);for(const d of districtLights){d.g.visible=s.phase==='crisis'||s.phase==='resolution';const restored=!!status[d.id]||s.phase==='resolution';const color=restored?0x8ef2c1:0xcf9bff;d.orb.material.color.setHex(color);d.r.material.color.setHex(color);d.orb.material.opacity=restored?.65:.5+.3*Math.sin(time*3);d.r.rotation.y+=dt*(restored?.3:1.3);}}
 return {root,visual,update};
}

// Dynamic festival state changes as the parallel fictional relief objectives
// resolve. Districts use their own nonviolent shelter/return animations.
export function festivalDistricts(crisis){
 const done={sky:(crisis?.sky?.size||0)>=4,circuit:(crisis?.circuit||0)>=2,guests:(crisis?.rescued||0)>=3,sue:!!crisis?.sueDone};
 return {palace:done.sue,residential:done.guests,market:done.circuit,technology:done.circuit,transit:done.sky,lunarLookout:done.sky};
}

// Optional royal assistance remains a decorative, supportive environmental
// activity. These original game effects do not choose combat targets.
export function createRoyalAssistance(T,parent,cast){
 const root=new T.Group();root.name='Royal family ceremonial assistance';parent.add(root);let age=0;
 const lightMat=(c)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.82,depthWrite:false});
 const mats=[lightMat(0xffd989),lightMat(0x9ddfff),lightMat(0xdaafff),lightMat(0x85e9c5)];
 const visuals=cast.actors.map((actor,i)=>{
  const group=new T.Group();root.add(group);group.visible=false;
  const rings=[];for(let k=0;k<3;k++){const m=new T.Mesh(new T.TorusGeometry(.22+k*.06,.022,8,24),mats[(i+k)%4]);m.rotation.x=Math.PI/2;m.position.y=.3+k*.22;group.add(m);rings.push(m);}
  const glyph=new T.Mesh(new T.OctahedronGeometry(.13),mats[i]);glyph.position.y=1.45;group.add(glyph);
  // Each ally has a different ceremonial motif: prism, mosaic, display
  // stand, or water-like ring. All remain visual and do not block travel.
  return{actor,group,rings,glyph};
 });
 return {root,update(dt,s){age+=Math.max(0,Math.min(.1,dt));for(const [i,q] of visuals.entries()){q.group.visible=s.support.has(q.actor.id);q.group.position.set(q.actor.root.position.x+.66,q.actor.root.position.y,q.actor.root.position.z+.34);for(const [j,r] of q.rings.entries()){r.rotation.z+=dt*(i%2?.75:-.65);r.scale.setScalar(1+.11*Math.sin(age*2+j));}q.glyph.rotation.y+=dt*.8;q.glyph.position.y=1.42+.09*Math.sin(age*2+i);}}};
}
