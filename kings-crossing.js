import {createStoryNpc267} from './story-npc267.js?v=268';
import {refineNpcSurfaces267} from './npc-fidelity267.js?v=267';
import {createHorrorFlow258,beginHorrorTrial258,chooseHorrorTrial258,stepHorrorFlow258,resetHorrorGrace258,horrorFlowState258,createHorrorTrialUI258,createOptionalHorrorClues258,stepOptionalHorrorClue258} from './horror-play258.js?v=258';
import {TOWN_EXCHANGES227,JULIE_CALL227,BAXTER_CALL227,renderExchange227} from './comic-dialogue227.js?v=227';
import {createHorrorPlans226,createHorrorArt226} from './horror-story226.js?v=258';
import {createCrossingPlans225,createCrossingSite225,beginCrossingSite225,currentCrossingPoint225,stepCrossingSite225,crossingSiteState225,cancelCrossingSite225,uneasyIdle225,crossingMorph225,createCrossingMorphArt225,createCrossingSiteArt225} from './crossing-sites225.js?v=258';
import {createHouseAmbient223} from './house-ambient223.js?v=223';
import {makeCountyLandscape223,createCountyGrounding223} from './county-landscape223.js?v=223';
import {createCommunityVitals} from './character-vitals213.js?v=213';
import {createCountyPerson207} from './county-people207.js?v=268';
import {createCountyPet207} from './county-pets207.js?v=268';
import {createCountyAmbient207,stepCountyAmbient207,countyStreetHeight207} from './county-ambient207.js?v=268';
import {createInkArchitecture} from './ink-architecture200.js?v=266';
import {createContextPresentation,startContext,stepContext} from './cinematic-motion.js?v=161';
import {createPerformance,stepPerformance,sampleFoot,solveLeg,poseSecondary} from './motion-quality.js?v=215';
import {buildTrafficVehicle,buildSharonRoadster,PERIOD_TRAFFIC} from './vehicle-models.js?v=262';
import {steerBody,clearMotion} from './movement-physics.js?v=156';
import {stepCrowd268,crowdAllows268} from './npc-contact268.js?v=268';
import {createHorrorAtmosphere} from './horror-atmosphere.js?v=180';
import {createSharonDread} from './sharon-dread.js?v=258';
import {createPursuitResident255,createPursuitReadout255,stepPursuitReadout255,residentPose255} from './pursuit-presentation255.js?v=268';
import {createSharedTownWorld,SHARED_TOWN_WORLD_ID,KINGSCROSSING_GARAGE_SITE} from './shared-town-world.js?v=265';
import {createAdvancedNPCBehavior} from './advanced-npc-behavior.js?v=157';
// Annual 17, pp. 7–18. Both Sharon's chapters and the hero world use these anchors.
// All dimensions are in world metres, X is east/west, negative Z heads toward the outskirts.
export const KINGSCROSSING_LAYOUT=Object.freeze({
  police:{x:-14,z:7,w:10,d:9,height:6},
  hotel:{x:14.8,z:7,w:10.2,d:12,height:6},
  cafe:{x:14,z:-7,w:10,d:9,height:6},
  garage:KINGSCROSSING_GARAGE_SITE,
  general:{x:-14,z:-7,w:10,d:9,height:6},
  hardware:{x:20.6,z:-29,w:12,d:9,height:6},
  post:{x:-14,z:26,w:10,d:9,height:6},
  dry:{x:14,z:26,w:10,d:9,height:6},
  phone:{x:7.7,z:-61.5},arrival:{x:0,z:5},room:{x:17.8,z:7},culvert:{x:4.7,z:-51.5}
});
export const KINGSCROSSING_BUILDINGS=Object.freeze(Object.values(KINGSCROSSING_LAYOUT).filter(b=>b.w&&b.d).map(b=>Object.freeze({...b})));
export function overlapsKingsCrossing(x,z,w,d,padding=.25){
 return KINGSCROSSING_BUILDINGS.some(b=>Math.abs(x-b.x)<(w+b.d)/2+padding&&Math.abs(z-b.z)<(d+b.w)/2+padding);
}
export const FF17_PART3_SAVE_KEY='ff17.chapter1.part3';
export const FF17_PART3_MESSAGE='ff17Part3Complete';

// No comic art embedded. Town streets and interiors use the same camera/rig as Stranded.
export function createKingsCrossing(T, scene, {player=new T.Group(), mobile=false, mode='story', baseWorld=null,deferStart=false, onUpdate=()=>{}, onFinish=()=>{}, onResponse, onObservation, onDialogue, onDialogueEnd, onChallenge, onPart3, onMood, onTransition, onAtmosphere}={}) {
  const inkArt=createInkArchitecture(T);
  const heroes=mode==='heroes';
  const town = new T.Group(); scene.add(town);
  const baseRoot=new T.Group();
  if(!baseWorld){town.add(baseRoot);baseWorld=createSharedTownWorld(T,baseRoot,{mobileRender:mobile,heroFeatures:false});makeCountyLandscape223(T,baseWorld.ground,baseWorld.cityGround);}
  const houseAmbience223=createHouseAmbient223(T,{coreHomes:baseWorld.townHomes,mobile});
  const grounding223=!heroes?createCountyGrounding223(T,baseRoot,{coreHomes:baseWorld.townHomes,mobile}):null;
  town.userData.sharedWorldId=baseWorld.id||SHARED_TOWN_WORLD_ID;
  const mats = new Map(), solids = [], actors = [], landmarks = [];
  const storyCommunity=createCommunityVitals(globalThis.localStorage);let wellnessClock=0,saveClock=0;
  // The hero engine owns this same registry already. The story scene shares
  // the exact physical obstacles, but never creates duplicate colliders.
  const baseSolids=baseWorld.obstacles;
  // Presentation-only support surface for Sharon's feet/whole-body pose.
  // Do not alter the shared physical collision registry or navigation.
  const sharonSupports229=[...(baseWorld.streetSurfaces||[]).map(r=>({...r,top:.065})),...(baseWorld.streetFinishPlan||[]).filter(r=>r.surface==='street-concrete'||r.surface==='street-curb').map(r=>({...r,top:r.y+r.h*.5}))];
  // Register only existing walkable floor/threshold meshes, not furniture,
  // arbitrary props or collision surfaces. This is a visual foot support
  // query, and cannot change story movement, obstacles, or mission positions.
  const addSharonFloor232=o=>{sharonSupports229.push({x:o.position.x,z:o.position.z,w:o.scale.x,d:o.scale.z,top:o.position.y+o.scale.y*.5});return o;};
  const sharonGroundHeight229=(x,z)=>{let top=0;for(const r of sharonSupports229)if(Math.abs(x-r.x)<=r.w*.5&&Math.abs(z-r.z)<=r.d*.5)top=Math.max(top,r.top);return top;};

  let started=heroes||!deferStart,hotelGrace=0,threatPressure=0;
  const m = (c, rough=.83) => {const k=c+':'+rough;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:rough}));return mats.get(k)};
  const boxGeo = new T.BoxGeometry(1,1,1), sphere = new T.SphereGeometry(1,12,8);
  function place(parent,geo,mat,x,y,z,sx=1,sy=1,sz=1){
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=!mobile;o.receiveShadow=true;parent.add(o);return o;
  }
  const box=(p,w,h,d,mat,x,y,z)=>place(p,boxGeo,mat,x,y,z,w,h,d);
  const ell=(p,x,y,z,rx,ry,rz,mat)=>place(p,sphere,mat,x,y,z,rx,ry,rz);
  function wall(w,h,d,mat,x,y,z){const o=box(town,w,h,d,mat,x,y,z);solids.push({x,z,w,d,h:y+h/2,mesh:o,fixed:true});return o;}
  function fits(x,z,r=.27,y=0){const collides=b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r&&y<(b.h??1.1)-.06;return !solids.some(collides)&&!baseSolids.some(collides);}
  function pat(base,kind){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,128,128);let a=31;const r=()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296};for(let i=0;i<1300;i++){ctx.fillStyle=r()>.5?'#ffffff14':'#00000013';ctx.fillRect(r()*128,r()*128,1+r()*5,1+r()*3)}if(kind==='tile'){ctx.strokeStyle='#645c56';ctx.lineWidth=2;for(let x=0;x<=128;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,128);ctx.stroke();ctx.beginPath();ctx.moveTo(0,x);ctx.lineTo(128,x);ctx.stroke()}}if(kind==='brick'||kind==='stone'){ctx.strokeStyle=kind==='brick'?'#665349':'#837658';ctx.lineWidth=2;for(let y=0;y<128;y+=16){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(128,y);ctx.stroke();for(let x=(y%32)*2;x<128;x+=32){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+16);ctx.stroke()}}}if(kind==='siding'){for(let y=0;y<128;y+=11){ctx.fillStyle='#312f252a';ctx.fillRect(0,y,128,2);ctx.fillStyle='#fff3da35';ctx.fillRect(0,y+2,128,1);}}
    if(kind==='wood'){for(let x=0;x<128;x+=9){ctx.fillStyle='#201b1433';ctx.fillRect(x,0,1,128);ctx.fillStyle='#edd49e22';ctx.fillRect(x+1,0,2,128);}}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,3);tex.anisotropy=4;return new T.MeshStandardMaterial({map:tex,roughness:.94});}
  const asphalt=pat('#666764','asphalt'),walk=m(0xb8afa0),brick=pat('#a66d54','brick'),cream=m(0xd4b984),trim=m(0x384b53),glass=m(0x6c9caf,.35),wood=m(0x79503f),green=m(0x8c9a7d),floor=pat('#ae9f86','tile'),dark=m(0x252c37);
  // Streets, terrain, shops, house interiors and outskirts come exclusively
  // from the shared free-roam factory, in both hero and civilian modes.
  function textSign(text,w,h,bg,fg,x,y,z,rotation=0){
    const c=document.createElement('canvas');c.width=512;c.height=128;
    const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);ctx.strokeStyle=fg;ctx.lineWidth=5;ctx.strokeRect(8,8,496,112);
    ctx.fillStyle=fg;ctx.font='bold 48px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64,482);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    const o=place(town,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),x,y,z);o.rotation.y=rotation;return o;
  }
  // Orient each facade toward Main Street. Ground-level entry has real collidable
  // jambs and a clear doorway; roofs and the street-facing wall lift inside.
  const interiors=[];
  function building({x,z,w=12,d=9,height=6,label,facade,interior,signColor='#55402d',frontSide=1,backOpening=null}){
    const frontWalls=[],doors=[];const f=frontSide, entrance=x-f*d/2, group=new T.Group();town.add(group);
    const B=(a,b,c,ma,X,Y,Z)=>box(group,a,b,c,ma,X,Y,Z);
    const A=(a,b,c,ma,X,Y,Z,axis=null,side=1)=>{const o=wall(a,b,c,ma,X,Y,Z);if(axis){const faces=Array(6).fill(ma);faces[axis==='x'?(side>0?0:1):(side>0?4:5)]=facade;o.material=faces;}return o;};
    const wallH=3.1,half=(w-2.1)/2;
    addSharonFloor232(box(town,d,.13,w,floor,x,.04,z));
    if(backOpening!==null){
      // Full back wall except the actual hotel window/exit opening. Its waist-high
      // sill does not obstruct the scripted story transition through the window.
      const low=z-w/2,high=z+w/2,l=backOpening-1.05-low,r=high-(backOpening+1.05);
      A(.24,wallH,l,interior,x+f*d/2,wallH/2,low+l/2,'x',f);
      A(.24,wallH,r,interior,x+f*d/2,wallH/2,high-r/2,'x',f);
      A(.24,.8,2.1,interior,x+f*d/2,.4,backOpening,'x',f);
      B(.28,.13,2.1,trim,x+f*d/2,.88,backOpening);
      B(.26,.14,2.1,trim,x+f*d/2,2.43,backOpening);
    }else A(.24,wallH,w,interior,x+f*d/2,wallH/2,z,'x',f);
    for(const s of [-1,1]){A(d,wallH,.24,interior,x,wallH/2,z+s*w/2,'z',s);frontWalls.push(A(.28,wallH,half,interior,entrance,wallH/2,z+s*(1.05+half/2),'x',-f));}
    B(.31,1.0,w,facade,entrance,3.55,z);
    B(d,height-wallH,w,facade,x,(height+wallH)/2,z);
    B(d+.45,.24,w+.45,trim,x,height+.12,z);
    addSharonFloor232(B(.35,.12,2.2,wood,entrance-f*.1,.12,z));
    for(const s of [-1,1]){
      for(let y=1;y<height-.6;y+=2.4){B(.035,1.12,1.7,glass,entrance-f*.17,y+.6,z+s*w*.32);B(.07,1.2,.09,trim,entrance-f*.19,y+.6,z+s*w*.32);B(.06,.08,1.8,trim,entrance-f*.19,y+.6,z+s*w*.32);}
    }
    for(let k=0;k<6;k++)for(const side of [-1,1])B(.05,.035,half-.1,wood,entrance-f*.17,.45+k*.48,z+side*(1.05+half/2));
    // The new illustrated front panel supplies the lettering.
    // Period storefront double doors. The hero and story scenes share this
    // same geometry; the visible closed panels turn aside on approach.
    for(const side of [-1,1]){
      const hinge=new T.Group();hinge.position.set(entrance-f*.04,0,z+side*1.03);group.add(hinge);
      const doorColor=label.includes('HOTEL')?m(0x587b94):label==='CAFÉ'?m(0x8e6954):trim;
      box(hinge,.13,2.18,1.0,doorColor,0,1.09,-side*.50);
      box(hinge,.145,1.16,.78,glass,0,1.50,-side*.50);
      box(hinge,.15,.055,.80,doorColor,0,1.5,-side*.5);box(hinge,.15,1.17,.055,doorColor,0,1.5,-side*.5);
      box(hinge,.15,.42,.73,doorColor,0,.38,-side*.5);
      ell(hinge,-f*.10,1.06,-side*.83,.035,.06,.038,m(0xc3a568,.43));doors.push({hinge,side});
    }
    // Interior view avoids camera clipping by hiding upper floor and facade accents.
    const roofGroup=group;
    interiors.push({x,z,d,w,roofGroup,frontWalls,entrance,f,doors});
    return {x,z,d,w,height,label,entrance,front:f,insideX:x+f*1.7,group,facade};
  }
  // Annual 17 p7's ochre brick street, pp8 police sash windows, pp9 hotel's
  // dark green-masonry exterior, pp10 café yellow sign and glazed front,
  // p11 weathered garage. Original procedural materials, no copied art.
  const L=KINGSCROSSING_LAYOUT;
  const policeMasonry=pat('#c8a35d','stone'),hotelMasonry=pat('#a96e69','brick'),cafeMasonry=pat('#d0a461','brick'),garageSiding=pat('#899d99','siding');
  const brass=m(0xb29559,.48),windowTrim=m(0xceb991),roofCap=m(0x655b48);
  const cafeYellow=m(0xe3bd56),cafePurple=m(0x774652);
  const police=building({...L.police,label:'CHIEF OF POLICE',facade:policeMasonry,interior:green,frontSide:-1});
  const hotel=building({...L.hotel,backOpening:L.hotel.z+2.7,label:"LORD'S HOTEL",facade:hotelMasonry,interior:m(0xafa18a),signColor:'#293f44',frontSide:1});
  const cafe=building({...L.cafe,label:'CAFÉ',facade:cafeMasonry,interior:green,signColor:'#c4a044',frontSide:1});
  const garage=building({...L.garage,label:"STRZLTSKI'S GARAGE",facade:garageSiding,interior:m(0x92938b),signColor:'#76623b',frontSide:-1});
  for(const [site,label] of [[L.general,'GENERAL STORE'],[L.hardware,'HARDWARE'],[L.post,'POST OFFICE'],[L.dry,'DRY GOODS']]){
    const side=Math.sign(site.x),b=building({...site,label,facade:brick,interior:cream,frontSide:side});
    const z=site.z;
    // Optional walk-in stores, with perimeter furniture rather than a wall
    // across their entry. They do not alter story objective progression.
    detailFacade(b,'retail');inkArt.civic(b,'retail',label);
    const shelfX=site.x+side*(site.d/2-.60);
    for(const end of [-1,1]){box(town,.42,1.74,2.56,wood,shelfX,.94,z+end*2.6);for(let r=0;r<4;r++){box(town,.48,.07,2.58,trim,shelfX,.19+r*.53,z+end*2.6);for(let k=0;k<5;k++)box(town,.26,.24,.29,m([0xab8d59,0x8e9981,0xb0aa91,0x916e60][(k+r)%4]),shelfX,.35+r*.53,z+end*2.6+(k-2)*.40);}}
    furniture(b,1.10,.90,2.25,wood,side*2.3,-2.1);

  }
  // Period storefront depth and actual framed glazing preserve entrance geometry.
  function detailFacade(b,kind){
    const {x,z,d,w,height:h,entrance:e,front:f,group:g}=b;
    const put=(a,b,c,ma,X,Y,Z)=>box(g,a,b,c,ma,X,Y,Z);
    const sash=kind==='hotel'?m(0x496062):windowTrim;
    const wallGlass=m(kind==='police'?0x5f97af:0x617d8c,.27);
    // Horizontal belt courses, thick lintels, sandstone sill and roof coping.
    for(const edge of [-1,1]){
      const ex=x+edge*(d/2+.025);
      put(.24,.16,w+.15,roofCap,ex,h+.05,z);
      for(const end of [-1,1])put(.24,h,.21,sash,ex,h*.5,z+end*(w/2+.025));
    }
    for(const end of [-1,1]){
      const ez=z+end*(w/2+.035);
      put(d+.2,.22,.15,roofCap,x,h+.05,ez);
      for(const wy of h>5?[1.78,4.45]:[1.72]){
        for(let j=0;j<Math.max(2,Math.floor(d/2.7));j++){
          const px=x-d*.5+1.5+j*(d-3)/(Math.max(2,Math.floor(d/2.7))-1);
          put(1.42,1.53,.065,sash,px,wy,ez);
          put(1.25,1.36,.085,wallGlass,px,wy,ez+end*.065);
          put(.075,1.39,.10,sash,px,wy,ez+end*.12);
          put(1.25,.075,.10,sash,px,wy,ez+end*.12);
          put(1.62,.15,.24,sash,px,wy-.79,ez+end*.09);
        }
      }
    }
    for(const y of [.25,3.08,h-.33])put(.18,.13,w+.15,sash,e-f*.13,y,z);
    for(const end of [-1,1]){
      const wz=z+end*w*.29;
      const ww=kind==='cafe'?Math.min(2.5,w*.29):Math.min(1.67,w*.24),wh=kind==='cafe'?1.85:1.65;
      put(.09,wh+.18,ww+.20,sash,e-f*.20,1.78,wz);
      put(.13,wh,ww,wallGlass,e-f*.24,1.78,wz);
      for(const offset of [-ww/4,0,ww/4])put(.17,wh,.055,sash,e-f*.31,1.78,wz+offset);
      put(.18,.07,ww,sash,e-f*.31,1.78,wz);
      put(.38,.12,ww+.22,sash,e-f*.19,.85,wz);
      if(h>5){put(.08,1.42,1.35,sash,e-f*.20,4.55,wz);put(.12,1.24,1.17,wallGlass,e-f*.24,4.55,wz);put(.14,1.24,.07,sash,e-f*.30,4.55,wz);put(.14,.07,1.22,sash,e-f*.30,4.55,wz);}
    }
    for(const side of [-1,1]){put(.34,2.27,.13,sash,e-f*.18,1.135,z+side*1.09);put(.36,.18,2.35,sash,e-f*.17,2.28,z);}
    put(.9,.11,2.4,roofCap,e-f*.35,.07,z);
    if(kind==='hotel'){
      // Recessed transom, vertical canopy posts and masonry entrance; room window remains actual opening.
      for(const side of [-1,1]){put(.13,2.7,.13,m(0x64554b),e-f*1.05,1.35,z+side*1.45);put(.13,.16,.30,brass,e-f*.35,2.4,z+side*1.08);}
      put(1.55,.18,3.4,roofCap,e-f*.72,2.77,z);put(.8,.12,2.55,sash,e-f*.4,.14,z);
    }
    if(kind==='cafe'){
      // Annual p10 yellow projecting sign and canvas shop canopy.
      const canopy=put(1.13,.15,w*.91,cafeYellow,e-f*.63,2.97,z);canopy.rotation.z=f*.09;
      for(let j=0;j<8;j++)put(.10,.22,w*.91/8,cafePurple,e-f*1.17,2.78,z-w*.91/2+(j+.5)*w*.91/8);
      // Lettering comes from the new café-specific front panel.
    }
    if(kind==='garage'){
      // Corrugated workshop sign frame, fuel islands and prominent sliding bay door silhouette without blocking walk-in.
      const fascia=put(.17,.32,w*.95,m(0x786351),e-f*.16,h-.32,z);
      for(const side of [-1,1]){put(.09,2.0,.095,roofCap,e-f*.26,1.11,z+side*1.13);put(.42,.15,.42,brass,e-f*.55,2.6,z+side*w*.35);}
      for(let i=0;i<8;i++)put(.035,.03,w*.36,roofCap,e-f*.29,1.15+i*.25,z+w*.25);
    }
  }
  for(const [b,kind] of [[police,'police'],[hotel,'hotel'],[cafe,'cafe'],[garage,'garage']]){detailFacade(b,kind);inkArt.civic(b,kind,b.label);}
  // Police interview room, hotel desk and staircase, café seating, lift/workbench.
  function furniture(b,w,h,d,mat,dx,dz,solid=true){const x=b.x+dx,z=b.z+dz,o=box(town,w,h,d,mat,x,h/2+.1,z);if(solid)solids.push({x,z,w,d,h:h+.1,mesh:o,fixed:true});return o;}
  const deskClaret=pat('#844537','wood');
  furniture(police,1.2,.95,3.4,deskClaret,-2.2,0);
  for(const z of [-1.25,0,1.25]){box(town,.055,.72,.92,m(0x653629),police.x-1.56,.54,police.z+z);box(town,.07,.06,.68,m(0xaf8355),police.x-1.53,.70,police.z+z);}
  // Tall sash windows visible from the chief's desk, plus wall trim and molding.
  for(const q of [-1,1]){for(const k of [-1,1]){box(town,.07,1.6,1.16,windowTrim,police.x-4.35,1.9,police.z+q*2.3+k*.52);box(town,.09,1.43,.98,m(0x7fafbd,.31),police.x-4.28,1.9,police.z+q*2.3+k*.52);}}

  for(let i=0;i<3;i++)furniture(police,.9,1.6,1.0,m(0x8b9b9a),-3.7,-3+i*1.15);
  furniture(police,.65,.6,.65,wood,1,-2);
  for(const q of [-1,1])box(town,.035,.68,1.05,trim,police.x-1.58,.55,police.z+q);
  box(town,.37,.12,.53,dark,police.x-2.18,1.11,police.z-.9);
  box(town,.32,.025,.42,cream,police.x-2.18,1.12,police.z+.6);
  for(let i=0;i<3;i++)box(town,.9,.05,.65,trim,police.x-3.7,1.45-i*.43,police.z-3);
  // Lobby and guest room share the hotel shell. The partition has a door-sized opening.
  const partitionX=14.65,roomDoorZ=hotel.z+2.3,hotelMinZ=hotel.z-hotel.w/2,hotelMaxZ=hotel.z+hotel.w/2;
  const lo=roomDoorZ-1.05-hotelMinZ,hi=hotelMaxZ-roomDoorZ-1.05;
  wall(.18,2.9,lo,green,partitionX,1.45,hotelMinZ+lo/2);
  wall(.18,2.9,hi,green,partitionX,1.45,hotelMaxZ-hi/2);
  box(town,.20,.14,2.1,wood,partitionX,2.32,roomDoorZ);
  const lobbyWood=pat('#855b3c','wood');
  furniture(hotel,.9,1.12,2.45,lobbyWood,-2.2,-1.20);
  // Banister at lobby far wall (visual only) recalls the p9 staircase.
  for(let i=0;i<7;i++){
    const stepZ=hotel.z-4.55+i*.23,stepY=.18+i*.18;
    box(town,1.15,.17,.31,lobbyWood,hotel.x-4.75,stepY,stepZ);
    box(town,.07,.64,.07,wood,hotel.x-4.11,stepY+.37,stepZ);
  }
  const banister=box(town,.09,.10,2.18,wood,hotel.x-4.11,1.13,hotel.z-3.9);banister.rotation.x=-.59;
  for(let j=0;j<6;j++)box(town,.05,.05,.62,brass,hotel.x-1.72,.25+j*.13,hotel.z-1.2);

  box(town,.42,.07,.72,m(0xeee3bb),hotel.x-2.2,1.27,hotel.z-1.0);
  for(let i=0;i<8;i++)box(town,.035,.34,.24,wood,hotel.x-.4,1.45+Math.floor(i/4)*.4,hotel.z-2+(i%4)*.37);
  furniture(hotel,1.7,.64,.7,m(0x967578),-4.0,3.9);
  furniture(cafe,1.0,.99,5,wood,2.4,0);
  const chrome=m(0xbac9c8,.28),dinerRed=m(0x9a4d47),tileBlack=m(0x5b6060),tileCream=m(0xd8d1bf);
  // Checkerboard café floor and rounded chrome-edge counter, from pp10–11.
  for(let ix=0;ix<9;ix++)for(let iz=0;iz<10;iz++)box(town,.98,.008,.98,(ix+iz)%2?tileCream:tileBlack,cafe.x-4+ix,.113,cafe.z-4.5+iz);
  box(town,1.06,.075,5.10,chrome,cafe.x+2.4,1.15,cafe.z);
  for(const z of [-1.8,-.6,.6,1.8]){const stool=place(town,new T.CylinderGeometry(.27,.27,.10,20),dinerRed,cafe.x+1.15,.76,cafe.z+z);place(town,new T.CylinderGeometry(.19,.23,.05,16),chrome,cafe.x+1.15,.15,cafe.z+z);}

  for(let i=0;i<5;i++){box(town,.035,.65,.75,trim,cafe.x+1.88,.6,cafe.z-2+i);box(town,.22,.23,.18,cream,cafe.x+2.05,1.12,cafe.z-2+i);}
  box(town,.55,.8,1.8,m(0xa7b7af),cafe.x+4.0,.65,cafe.z-2.8);
  for(let i=0;i<4;i++){
    const x=cafe.x+1.15,z=cafe.z-1.8+i*1.2;box(town,.50,.1,.5,m(0x8a4340),x,.74,z);box(town,.11,.7,.11,trim,x,.36,z);solids.push({x,z,w:.5,d:.5,h:.8,fixed:true});
  }
  for(let z= -10;z<=-4;z+=3){box(town,1.1,.75,1.0,cream,cafe.x-2.6,.5,z);box(town,.9,.8,.6,m(0x914743),cafe.x-2.6,.42,z-1);solids.push({x:cafe.x-2.6,z,w:1.1,d:1,h:.9,fixed:true});}
  furniture(garage,1.1,.95,4,wood,-3.7,-2);
  for(let k=0;k<3;k++){box(town,.8,.08,2.7,wood,garage.x-4.4,1.15+k*.52,garage.z+1);for(let n=0;n<4;n++)box(town,.20,.25,.28,m(n%2?0x8a4436:0x677a6b),garage.x-4.4,1.32+k*.52,garage.z+.1+n*.48);}
  for(let i=0;i<3;i++)box(town,.7,.22,1.4,dark,garage.x-3.5,.3+i*.23,garage.z+4);
  const pumpX=garage.entrance+2.1;for(const z of [garage.z-3,garage.z+1]){wall(.64,1.6,.6,m(0xc3a35b),pumpX,.8,z);box(town,.67,.37,.63,cream,pumpX,1.38,z);box(town,.69,.05,.65,dark,pumpX,1.59,z);}
  // Street lights, period parked vehicles and storefront details.
  const cyl=new T.CylinderGeometry(.05,.07,1,8),streetLamps=[];
  const lampM=m(0xffe7a1,.38);lampM.emissive.setHex(0xffa849);lampM.emissiveIntensity=0;
  // Same core lamps in both worlds, but legacy index keeps its own road and traffic.
  for(const side of [-1,1])for(let z=-51;z<=51;z+=17){
    const x=side*6.3;place(town,cyl,trim,x,2.1,z,1,4.2,1);
    box(town,.43,.17,.43,cream,x,4.27,z);const glow=box(town,.39,.075,.39,lampM,x,4.15,z);
    streetLamps.push({x,z,glow});
  }
  function parked(x,z,color,scale=1,type=1){
    const garageCar=color===0xd5b83d,g=garageCar?buildSharonRoadster(T,color,{hoodOpen:false}):buildTrafficVehicle(T,PERIOD_TRAFFIC[type],color);
    town.add(g);g.position.set(x,0,z);g.scale.setScalar(scale);
    solids.push({x,z,w:garageCar?2:PERIOD_TRAFFIC[type].width*scale,d:garageCar?4:PERIOD_TRAFFIC[type].length*scale,h:1.6,mesh:g,fixed:true});return g;
  }
  const storyRoadster225=parked(garage.x,garage.z+3,0xd5b83d,.82);
  if(!heroes){storyRoadster225.position.y=.24;
   box(town,1.85,.20,3.8,m(0x535c62),garage.x,.14,garage.z+3);
   for(const side of [-1,1])box(town,.26,.27,3.46,m(0x947555),garage.x+side*.67,.08,garage.z+3);
  }
  // Continuous silhouette mesh for town civilians, with rigged limbs and different
  // hairstyles/uniform details drawn from Annual 17 pp.7–11.
  function profile(parent,rings,mat,segments=22){
    const v=[],idx=[];for(const [y,rx,rz,cx=0,cz=0] of rings)for(let i=0;i<segments;i++){const a=i/segments*Math.PI*2;v.push(cx+Math.cos(a)*rx,y,cz+Math.sin(a)*rz)}
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<segments;i++){const a=j*segments+i,b=j*segments+(i+1)%segments,c=a+segments,d=b+segments;idx.push(a,c,b,b,c,d);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();const o=new T.Mesh(geo,mat);o.castShadow=!mobile;o.receiveShadow=true;parent.add(o);return o;
  }
  function npc(name,x,z,shirt,skin=0xd5a18b,scale=1){
    const root=new T.Group();root.position.set(x,0,z);root.scale.setScalar(scale);if(heroes)return {name,root,baseX:x,baseZ:z,arms:[],legs:[]};town.add(root);
    // The named civic figures use the actual Annual 17 silhouettes and
    // the five individually modeled County residents. Keep child and
    // cook-specific costumes, and the scripted crowd, as separate art.
    const silent=name==='Silent resident';
    const design=name==='Emmett'?1:name==='Chief Rollins'?2:name==='Barney White'?3:name==='Garage mechanic'?4:name==='Resident'?[0,1,5][actors.length%3]:null;
    const special=name==='Café cook'?'cook':name==='Watching child'?'child':null;
    if(design!==null||silent||special){
      const rig=special?createStoryNpc267(T,root,special):silent?createPursuitResident255(T,root,actors.length):createCountyPerson207(T,root,design);if(!silent&&!special)root.userData.countyDesign=design;else if(special)root.userData.storyNpc267=special;else{root.userData.pursuit255=true;root.name='Silent resident '+actors.length;}
      const a={name,root,trunk:rig.root,head:rig.head,arms:rig.arms.map(v=>v.arm),elbows:rig.arms.map(v=>v.elbow),legs:rig.legs.map(v=>v.leg),knees:rig.legs.map(v=>v.knee),feet:rig.legs.map(v=>v.foot),baseX:x,baseZ:z,performance:createPerformance("Civilian",Math.abs(x+z)%5),context:createContextPresentation(),lastPosition:null,countyRig:rig};
      actors.push(a);return a;
    }
    const trunk=new T.Group();root.add(trunk);const cloth=m(shirt),sk=m(skin),hair=m(name==='Chief Rollins'?0x978377:0x302c29),slacks=m(name==='Chief Rollins'?0x2c536e:0x45464a);
    profile(trunk,[[.79,.14,.095],[.86,.18,.12],[1.0,.17,.12],[1.16,.21,.14],[1.31,.24,.137],[1.40,.22,.11],[1.49,.075,.075]],cloth,24);
    profile(trunk,[[1.42,.071,.069],[1.52,.065,.065]],sk,18);
    const head=new T.Group();head.position.y=1.65;trunk.add(head);
    profile(head,[[-.145,.047,.055,0,.025],[-.113,.077,.072,0,.015],[-.07,.10,.092],[.015,.112,.102],[.078,.105,.095],[.133,.076,.070],[.16,.005,.005]],sk,28);
    for(const side of [-1,1]){
      ell(head,side*.108,-.015,0,.017,.030,.022,sk);
      ell(head,side*.043,.023,.096,.021,.008,.006,cream);
      ell(head,side*.043,.022,.101,.007,.007,.003,dark);
      ell(head,side*.043,.047,.096,.024,.006,.003,hair);
    }
    ell(head,0,-.018,.104,.018,.028,.022,sk);ell(head,0,-.071,.086,.032,.006,.005,m(0x854f47));
    if(name==='Chief Rollins'){for(const side of [-1,1])ell(head,side*.096,.047,-.024,.025,.065,.079,hair);}
    else if(name==='Café cook'){profile(head,[[.118,.105,.09],[.152,.118,.108],[.23,.12,.103],[.25,.025,.025]],cream,24);}
    else {profile(head,[[.052,.113,.101,0,-.012],[.105,.117,.110,0,-.018],[.154,.093,.094,0,-.02],[.174,.041,.041,0,-.018],[.18,.002,.002]],hair,24);if(name==='Barney White')ell(head,.026,.113,.052,.09,.049,.053,m(0x45494b));}
    if(name==='Chief Rollins'){for(const side of [-1,1])box(trunk,.13,.026,.10,trim,side*.16,1.405,.008);box(trunk,.048,.055,.012,m(0xd7bf77),-.12,1.27,.145);}
    if(name==='Barney White'){box(trunk,.16,.42,.012,cream,0,1.26,.14);box(trunk,.045,.24,.014,dark,0,1.30,.154);}
    if(name==='Café cook')box(trunk,.31,.52,.025,cream,0,1.08,.142);
    if(name==='Garage mechanic'){for(const side of [-1,1])box(trunk,.14,.095,.017,m(0x40593b),side*.105,1.23,.146);}
    for(let j=0;j<3;j++)ell(trunk,0,1.10+j*.10,.145,.010,.010,.004,dark);
    const legs=[],arms=[],knees=[],feet=[],elbows=[];
    for(const side of [-1,1]){
      const leg=new T.Group();leg.position.set(side*.096,.83,0);root.add(leg);
      profile(leg,[[-.405,.071,.074],[-.30,.087,.09],[-.12,.10,.10],[.03,.10,.095]],slacks,20);
      const knee=new T.Group();knee.position.y=-.395;leg.add(knee);knees.push(knee);
      profile(knee,[[-.34,.057,.059],[-.24,.064,.068],[-.045,.071,.072],[.035,.074,.074]],slacks,20);
      const foot=new T.Group();foot.position.y=-.375;knee.add(foot);feet.push(foot);
      profile(foot,[[-.06,.065,.105,0,.03],[-.02,.073,.113,0,.028],[.045,.065,.066,0,0]],dark,20);legs.push(leg);
      const arm=new T.Group();arm.position.set(side*.222,1.36,0);trunk.add(arm);
      profile(arm,[[-.28,.055,.055],[-.14,.073,.074],[-.01,.081,.077],[.04,.054,.052]],cloth,20);
      const elbow=new T.Group();elbow.position.y=-.275;arm.add(elbow);elbows.push(elbow);
      profile(elbow,[[-.235,.041,.044],[-.155,.049,.049],[-.009,.055,.059],[.023,.056,.056]],name==='Café cook'?sk:cloth,20);
      profile(elbow,[[-.315,.037,.029],[-.275,.048,.035],[-.225,.041,.044]],sk,16);
      arm.rotation.z=side*.10;arms.push(arm);
    }
    const a={name,root,trunk,legs,arms,head,knees,feet,elbows,baseX:x,baseZ:z,performance:createPerformance("Civilian",Math.abs(x+z)%5),context:createContextPresentation(),lastPosition:null};actors.push(a);return a;
  }
  const chief=npc('Chief Rollins',police.x-3.1,police.z,0x35668e);
  const emmett225=npc('Emmett',police.x-2.9,police.z+2.35,0xc18437);
  const clerk=npc('Barney White',hotel.x-1.45,hotel.z-1.2,0xb1b0b6);
  const cook=npc('Café cook',cafe.x+3.3,cafe.z,0xe2ded3);
  const mechanic=npc('Garage mechanic',garage.x-2.5,garage.z-1.9,0x5e7541);
  npc('Resident',-7.5,1,0x968064);npc('Resident',7.5,-18,0x627781);npc('Resident',-7.5,32,0x805a5e);
  const child=npc('Watching child',7.5,8,0xd8bf62,0xdbad91,.62);
  const dog=new T.Group();town.add(dog);dog.visible=false;
  // The existing comic transformation keeps exactly the same story timing
  // and movement; only its displayed dog model is replaced. Old art was -Z.
  const dogArt=heroes?null:createCountyPet207(T,'dog',{phase:2.5});
  if(dogArt){dog.userData.vitals={health:60,maxHealth:60,stamina:100};dog.add(dogArt.root);dogArt.root.rotation.y=Math.PI;refineNpcSurfaces267(dogArt.root,'surface');}
  const ambientAnimals=[];
  if(!heroes){
    for(const [species,phase,candidates] of [['cat',1.7,[[9.1,-9.3],[7.4,-4],[7.4,-13],[6.3,-12]]],['dog',3.5,[[-12.1,-23.2],[-7.4,-20],[-7.4,-12],[-6.3,-25]]]]){
      const radius=species==='cat'?.19:.32;
      const spot=candidates.find(([x,z])=>fits(x,z,radius)&&actors.every(a=>Math.hypot(x-a.root.position.x,z-a.root.position.z)>1.4));
      if(spot)ambientAnimals.push(createCountyAmbient207(T,town,species,{x:spot[0],z:spot[1],phase,radius,heading:phase}));
    }
  }
  // Part 3 hotel room is now inside the same landmark as its lobby, not a
  // floating unrelated room. Walk through the internal partition and back.
  const room=L.room,roomFloor=m(0x55746e),bedX=18.9,bedZ=5.35;
  box(town,1.75,.32,2.9,wood,bedX,.23,bedZ);
  box(town,1.68,.26,2.78,m(0xc6d3cd),bedX,.52,bedZ);
  box(town,1.70,.13,1.85,m(0x486b58),bedX,.72,bedZ+.35);
  box(town,.70,.11,.47,cream,bedX,.73,bedZ-1);
  const bedHead=m(0x426356,.58);
  // Floral wallpaper stripes, green metal headboard, framed wall picture and
  // p14 narrow window curtains; no colliders added to the walkable room.
  const wallpaper=pat('#87978c','siding');
  addSharonFloor232(box(town,5.95,.009,7.2,m(0x78928b),17.74,.114,7.05));
  box(town,.04,2.78,5.0,wallpaper,14.82,1.55,5.0);
  box(town,.055,2.0,.12,windowTrim,14.89,1.7,4.22);
  box(town,.07,.66,.95,wood,14.93,1.85,5.15);box(town,.08,.49,.75,m(0xb4b8a1),14.99,1.85,5.15);
for(let k=0;k<5;k++)box(town,.08,.75,.08,bedHead,bedX-.7+k*.35,.54,bedZ-1.39);
  box(town,1.73,.085,.12,bedHead,bedX,1,bedZ-1.39);
  const bedside=box(town,.68,.72,.72,wood,19.95,.37,4.8);
  box(town,.10,.38,.1,trim,19.95,.91,4.8);
  const bedsideShade=place(town,new T.CylinderGeometry(.16,.31,.28,14),cream,19.95,1.16,4.8);
  const telephoneDesk=box(town,.65,.69,.74,wood,19.65,.36,8.25);
  box(town,.41,.16,.29,dark,19.65,.80,8.25);
  box(town,.43,.07,.09,m(0x334651),19.65,.92,8.21);
  const windowZ=hotel.z+2.7,windowX=hotel.x+hotel.d/2;
  const windowGlass=box(town,.024,1.52,1.72,glass,windowX-.14,1.61,windowZ);
  const curtains=m(0x596678);for(const z of [windowZ-.82,windowZ+.82])box(town,.08,1.65,.30,curtains,windowX-.23,1.67,z);
  const roomLamp=new T.PointLight(0xffcb80,0,8,1.8);roomLamp.position.set(19.95,1.30,4.8);if(!heroes)town.add(roomLamp);
  const alleyLamp=new T.PointLight(0x5c92b8,0,8,1.8);alleyLamp.position.set(22.1,2.5,windowZ);if(!heroes)town.add(alleyLamp);
  solids.push({x:bedX,z:bedZ,w:1.75,d:2.9,h:.82,fixed:true},{x:bedside.position.x,z:bedside.position.z,w:.68,d:.72,h:.76,mesh:bedside,fixed:true},{x:telephoneDesk.position.x,z:telephoneDesk.position.z,w:.65,d:.74,h:.72,mesh:telephoneDesk,fixed:true});
  // Back alley props are at the same location in the hero scene.
  for(const z of [windowZ-2.7,windowZ+1.7]){
    const bin=place(town,new T.CylinderGeometry(.29,.27,.72,12),trim,21.6,.38,z);
    place(town,new T.CylinderGeometry(.31,.31,.05,12),dark,21.6,.77,z);
    solids.push({x:21.6,z,w:.62,d:.62,h:.8,mesh:bin,fixed:true});
  }
  const phoneX=L.phone.x,phoneZ=L.phone.z,booth=new T.Group();town.add(booth);booth.position.set(phoneX,0,phoneZ);
  const glassTrans=new T.MeshStandardMaterial({color:0x9ad5e0,roughness:.22,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide});
  box(booth,1.55,.12,1.55,trim,0,.1,0);box(booth,1.62,.18,1.62,trim,0,2.47,0);
  for(const x of [-.73,.73])for(const z of [-.73,.73])box(booth,.08,2.4,.08,wood,x,1.25,z);
  for(const x of [-.72,.72]){box(booth,.02,1.7,1.4,glassTrans,x,1.42,0);for(const y of [.63,1.45,2.26])box(booth,.07,.07,1.5,wood,x,y,0);}
  box(booth,1.48,1.7,.02,glassTrans,0,1.42,-.72);box(booth,1.52,.1,.09,wood,0,1.45,-.72);
  box(booth,.46,.75,.18,dark,0,1.31,-.58);
  const dial=place(booth,new T.CylinderGeometry(.12,.12,.016,16),cream,0,1.36,-.47);dial.rotation.x=Math.PI/2;
  box(booth,.10,.42,.11,trim,-.28,1.36,-.47);
  textSign('TELEPHONE',1.42,.32,'#3b4851','#ffe4a2',phoneX,2.27,phoneZ+.78);
  for(const side of [-1,1])solids.push({x:phoneX+side*.73,z:phoneZ,w:.08,d:1.5,h:2.4,fixed:true});
  solids.push({x:phoneX,z:phoneZ-.73,w:1.5,d:.08,h:2.4,fixed:true});
  const boothLamp=new T.PointLight(0xe9d095,0,11,1.7);boothLamp.position.set(phoneX,2.2,phoneZ+.18);if(!heroes)town.add(boothLamp);
  const nightStreetLights=[new T.PointLight(0xffbd78,0,14,1.7),new T.PointLight(0xffbd78,0,14,1.7)];if(!heroes)for(const light of nightStreetLights)town.add(light);
  // The road beyond the storefronts returns to countryside in both scenes.
  // The water and culvert echo page 16 and lead visually to the phone in page 17.
  const ditch=L.culvert,ditchWater=m(0x344d62,.31);
  box(town,5.8,.045,1.95,ditchWater,ditch.x,-.012,ditch.z);
  for(const side of [-1,1]){
    box(town,6.1,.17,.36,m(0x6c7364),ditch.x,.05,ditch.z+side*1.1);
    const woodRail=box(town,2.1,.29,.10,wood,ditch.x+side*2.25,.43,ditch.z-.85);
    solids.push({x:woodRail.position.x,z:woodRail.position.z,w:2.1,d:.1,h:.58,mesh:woodRail,fixed:true});
  }
  const culvertPipe=place(town,new T.CylinderGeometry(.64,.64,1.33,24,1,true),trim,ditch.x+2.8,.52,ditch.z);
  culvertPipe.rotation.z=Math.PI/2;
  const pipeFace=place(town,new T.CircleGeometry(.56,20),dark,ditch.x+2.12,.51,ditch.z);pipeFace.rotation.y=-Math.PI/2;
  for(let i=0;i<13;i++)for(const side of [-1,1]){
    const x=side*(8.7+i*.74),z=-55-(i%3)*1.5;
    box(town,.09,.85,.10,wood,x,.43,z);
    if(i<12)box(town,.78,.11,.11,wood,x+side*.36,.66,z);
  }
  // Closed garage notice from page 12; appears only after Sharon's first night.
  const garageNotice=textSign('CLOSED · GONE FISHING',2.8,.65,'#d8cbb2','#3c352c',garage.entrance+.20,1.55,garage.z,Math.PI/2);
  garageNotice.visible=false;
  // Animated surreal foliage is a fictional visual event, never a real-world hazard.
  const vines=new T.Group();booth.add(vines);vines.visible=false;
  const vineGreen=m(0x34664d),tips=m(0x52835d);
  for(let j=0;j<9;j++){
   const x=(j%3-1)*.6,z=.65-((j/3)|0)*.72;
   const curve=new T.CatmullRomCurve3([new T.Vector3(x,0,z),new T.Vector3(x+.3,.7,z-.1),new T.Vector3(x-.16,1.3,z+.18),new T.Vector3(x+.4,2.2,z)]);
   const strand=new T.Mesh(new T.TubeGeometry(curve,18,.026,7,false),vineGreen);vines.add(strand);
   for(let k=1;k<=4;k++){const at=curve.getPoint(k/5);ell(vines,at.x+.05,at.y,at.z,.065,.045,.11,tips);}
  }
  const crowd=[];function ensurePursuitCrowd255(){if(crowd.length)return;for(let i=0;i<(heroes?0:mobile?8:12);i++){const person=npc('Silent resident',-5+(i%5)*2.3,43+Math.floor(i/5)*2.0,[0x786f63,0x546f70,0x6e6476,0x416577][i%4]);person.root.visible=false;crowd.push(person);}}
  function updateScenery(p=player,dt=.016){
    baseWorld.stepTreeWind?.(dt);
    const pos=p.position||p;grounding223?.update(pos,dt);houseAmbience223.update(pos,dt);
    baseWorld.updatePlantVisibility?.(pos);
    if(!heroes)baseWorld.updateCivilianHomes(pos);
    for(const it of interiors){
      const inside=Math.abs(pos.x-it.x)<it.d/2+.2&&Math.abs(pos.z-it.z)<it.w/2&&Math.abs(pos.y||0)<3.1;
      it.roofGroup.visible=true;it.frontWalls.forEach(w=>w.visible=true);
      const near=Math.hypot(pos.x-it.entrance,pos.z-it.z)<2.6&&Math.abs(pos.y||0)<2.6;
      for(const q of it.doors)q.hinge.rotation.y=T.MathUtils.damp(q.hinge.rotation.y,near?-q.side*it.f*Math.PI/2:0,8,.016);
    }
  }
  if(heroes){
    // The index engine owns actor rigs, controls, missions and traffic. No duplicate
    // actors, dialogs, player relocation or audio nodes are created in this mode.
    garageNotice.visible=true;batchArchitecture();
    return {town,solids,landmarks:KINGSCROSSING_LAYOUT,updateScenery,fits,houseAmbience223:houseAmbience223.metrics,sharedWorldId:baseWorld.id,sharedHomes:baseWorld.townHomes.length};
  }
  const sound=createHorrorAtmosphere(),dread=createSharonDread(T,town,{mobile});
  // Preserve the concurrent perception-based NPC implementation for ambient
  // townspeople. Named story actors and the scripted night crowd stay on their
  // own interactions so a moving NPC cannot remove a required dialogue.
  const npcBehavior=createAdvancedNPCBehavior({actors:actors.filter(a=>a.name==='Resident'),player,canOccupy:(x,z)=>fits(x,z,.24),onStateChange:(actor,from,to)=>{actor.root.userData.npcState=to;},onSignal:(type,x,z)=>{town.userData.lastNPCSignal={type,x,z,time:performance.now()};}});

  const crossingPlans225=createCrossingPlans225(L,fits),crossingSite225=createCrossingSite225(),crossingArt225=createCrossingSiteArt225(T,town,crossingPlans225,L),crossingMorphArt225=createCrossingMorphArt225(child.root,dog);
  const horrorPlans226=createHorrorPlans226(L,fits),horrorArt226=createHorrorArt226(T,town,L,{mobile});
  let crossingFinish225=null,morphNoted225=false,callStage226=0;
  const horrorFlow258=createHorrorFlow258(),optionalHorror258=createOptionalHorrorClues258(L,fits);let horrorTrialDone258=null,horrorNav258=0,horrorConfirm258=false;
  const horrorUI258=createHorrorTrialUI258(document,horrorFlow258,{onChoose:chooseTrial258});
  function chooseTrial258(i){const result=chooseHorrorTrial258(horrorFlow258,i);horrorUI258.render();if(!result.done)return;onObservation?.(result.note);resetHorrorGrace258(horrorFlow258,3);const done=horrorTrialDone258;horrorTrialDone258=null;done?.();objective();}
  function openTrial258(id,done){if(!beginHorrorTrial258(horrorFlow258,id))return false;horrorTrialDone258=done;horrorNav258=0;horrorConfirm258=true;sound.cue(id==='baxter-receiver'?'phone':'dream');horrorUI258.render();return true;}
  let investigationOpen=false;let beat=0,responseOpen=false,selected=0,lastNav=0,lastConfirm=false,morph=-1,finish=false,night=false,part3=false;
  let mood='day',transition=null,chase=false,creep=0,lastMoodStamp=0,previousPosition=player.position.clone(),vineTime=0;
  const pursuitReadout255=createPursuitReadout255();let visibleResidents255=[];
  function reportPursuitFrame255(camera){
    // The render camera is used only to suppress invisible pressure. No
    // actor steering, navigation or collision decision depends on it.
    visibleResidents255=[];if(!chase||!camera)return;camera.updateMatrixWorld(true);
    for(const a of crowd){if(!a.root.visible)continue;const point=a.root.position.clone().add(new T.Vector3(0,1.25,0)),p=point.clone().project(camera);
      if(!Number.isFinite(p.x)||p.z<-1||p.z>1||Math.abs(p.x)>.91||Math.abs(p.y)>.88)continue;
      const start=camera.position,offset=point.clone().sub(start),distance=offset.length();if(distance>24)continue;
      let clear=true;for(let j=1,n=Math.min(12,Math.max(2,Math.ceil(distance/.75)));j<n;j++){const test=start.clone().addScaledVector(offset,j/n);if(!fits(test.x,test.z,.025,test.y)){clear=false;break;}}
      if(clear)visibleResidents255.push(a);
    }
  }
  const reducedMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function moveTo(x,z,angle=0){player.position.set(x,0,z);player.rotation.y=angle;clearMotion(player);previousPosition.copy(player.position);onTransition?.({x,z,angle});}
  function setMood(value){mood=value;night=value!=='day';sound.setMode(value);onMood?.(value);onAtmosphere?.({mood,chase,transition:!!transition});}
  function cinematic(seconds,action,cue=null){
    if(cue)sound.cue(cue);
    transition={left:seconds,action};onAtmosphere?.({mood,chase,transition:true});
  }
  function beginPursuit(){
    ensurePursuitCrowd255();chase=true;resetHorrorGrace258(horrorFlow258,12);setMood('pursuit');visibleResidents255=[];Object.assign(pursuitReadout255,createPursuitReadout255());
    // Reveal behind corners and along the route, but keep them as real actors with
    // momentum and physical collisions. They stop a safe distance from Sharon.
    const positions=[[22.5,10.4],[23.9,13.9],[18.3,16.7],[15.7,16.1],[-2.5,18.9],[0,20.4],[2.6,17.9],[-5.8,19.9],[-5.4,24.9],[4.9,20.1],[5.9,22.4],[-2.1,24.6]];
    crowd.forEach((a,i)=>{const [x,z]=positions[i];a.root.visible=true;a.root.position.set(x,0,z);clearMotion(a.root);});
    chief.root.visible=false;clerk.root.visible=false;cook.root.visible=false;mechanic.root.visible=false;emmett225.root.visible=false;
    dog.visible=false;
  }
  const hotelTarget={x:hotel.x-3.45,z:hotel.z-1.2};
  const events=[
    {name:'Police station',page:'07–08',actor:chief,x:police.x-0.4,z:police.z,objective:'Meet Chief Rollins at the police station.',speech:'You crossed a private fence. Why are you in King’s Crossing?',choices:[['Explain the breakdown','Rollins offers to recover the roadster and sends you to the hotel.'],['Ask about the crop','Rollins changes the subject and offers to recover your car.'],['Mention the band and the lost bag','Rollins makes a note of Sharon’s name and promises to have her bag delivered.']]},
    {name:'Hotel register',page:'09',actor:clerk,...hotelTarget,objective:'Walk across the street to Lord’s Hotel and register.',speech:'A room is available. Sign the register and we can settle the bill later.',choices:[['Ask about food','The hotel kitchen is closed. Barney directs Sharon to the café.'],['Ask about payment','Barney says to settle the bill when she leaves.'],['Ask about other guests','The clerk avoids the question and pushes the register toward Sharon.']]},
    {name:'The café',page:'10–11',actor:cook,x:cafe.x+.85,z:cafe.z+2.4,objective:'Visit the café. Someone is watching from the sidewalk.',speech:'We have eggs, toast and milk. The menu is out of date.',choices:[['Order eggs and water','The cook prepares eggs and toast, then offers milk again.'],['Ask about the old menu','The cook says it is outdated and only a few foods are available.'],['Ask for tea','The cook refuses. Sharon asks for water instead.']]},
    {name:'Garage',page:'11',actor:mechanic,x:garage.x-1.0,z:garage.z-1.9,objective:'Find your recovered roadster at the garage.',speech:'The fuel pump is broken. I can’t get the part today.',choices:[['Ask for a repair estimate','He tells you to come back tomorrow.'],['Ask about the oil','The mechanic insists the problem is something else.'],['Ask for another way to travel','The mechanic repeats that the car will not be ready until tomorrow.']]},
    {name:'Return to the hotel',page:'11',actor:clerk,...hotelTarget,objective:'Return to the hotel to get a room.',speech:'Your room is ready. It’s through the lobby.',choices:[['Check in for the night','The hotel seems completely deserted. Find the guest-room doorway around the end of the lobby.']],after(){part3=true;onPart3?.();setMood('night');}},
    {name:'Nightmare',page:'12',actor:{name:'Sharon'},x:17.45,z:6.45,objective:'Enter your hotel room through the lobby and approach the bed.',speech:'There is no sound from the other rooms. The light over the bed falters.',choices:[['Try to rest','Something waits in the dark.']],after(){garageNotice.visible=true;mechanic.root.visible=false;setMood('day');}},
    {name:'Closed garage',page:'12–13',actor:{name:'Garage notice'},x:garage.entrance+1.15,z:garage.z-.55,objective:'Walk back to the same garage and check the notice.',speech:'The sign says the garage is closed. The cars are still here, but nobody answers.',choices:[['Read the sign','No repairs today. Ask Chief Rollins about getting out of town.']]},
    {name:'Police station',page:'13',actor:chief,x:police.x-.4,z:police.z,objective:'Ask Chief Rollins for a ride out of town.',speech:'The Chief claims his own vehicle is unavailable and tells you to wait.',choices:[['Ask about his vehicle','He insists you must wait.'],['Ask him to telephone someone','He says there is nothing he can do.']]},
    {name:'The café again',page:'13',actor:cook,x:cafe.x+.85,z:cafe.z+2.4,objective:'Return to the café while the day passes.',speech:'The same menu. The same people. The cook stares as if he has been waiting here all day.',choices:[['Leave for the hotel','As evening settles, a strange unease returns. Call Julie from your room.']],after(){setMood('night');}},
    {name:'Hotel telephone',page:'14',actor:{name:'Julie Angel'},x:18.55,z:8.25,objective:'Return to your hotel room and call Julie Angel.',speech:'The room is quiet again. Sharon needs to reach someone outside town.',choices:[['Try to call Julie','Sharon takes a moment to collect herself.']],after(){setMood('night');sound.cue('cut');sound.cue('knock');}},
    {name:'Hotel window',page:'15',actor:{name:'Sharon'},x:19.45,z:9.70,objective:'Find the window in your room; leave the hotel before anyone returns.',speech:'The night air feels cold. The street below is still.',choices:[['Climb out of the hotel window','Sharon steps into the back alley and heads toward Main Street.']],after(){windowGlass.visible=false;cinematic(1.05,()=>{moveTo(22.2,9.7,-Math.PI/2);beginPursuit();},'window');}},
    {name:'Empty main street',page:'15–16',actor:{name:'Sharon'},x:0,z:-42,objective:'Reach the outskirts. Silent figures seem to be following you.',speech:'Their faces are expressionless and their footsteps keep the same slow rhythm. The streets have become strangely still.',choices:[['Keep going','The road opens onto fields and a shallow culvert.']]},
    {name:'Culvert',page:'16–17',actor:{name:'Sharon'},x:L.culvert.x,z:L.culvert.z+1.8,objective:'Cross the roadside ditch and search for a working phone.',speech:'The splash of cold water proves it is no dream. A dim telephone sign glows in the distance.',choices:[['Head for the telephone','There may still be a working line out of town.']],after(){sound.cue('water');}},
    {name:'Public telephone',page:'17–18',actor:{name:'Baxter Building operator'},x:phoneX,z:phoneZ+.32,objective:'Reach the public telephone booth and call the Fantastic Four.',speech:'The telephone still has a dial tone. Sharon recognizes the number for the Baxter Building.',choices:[['Tell the operator about King’s Crossing','The operator hears the town name. Then the line cuts out.']],after(){chase=false;vines.visible=true;vines.scale.setScalar(.04);vineTime=.01;sound.cue('vines');setMood('call');callStage226=0;cinematic(11.5,()=>{finish=true;onDialogueEnd?.();sound.cue('cut');sound.setPaused(true);onFinish({chapter:1,part:3,layout:'kings-crossing-157',destination:'kings-crossing',arrival:{...L.arrival},phone:{...L.phone},checkpoint:FF17_PART3_SAVE_KEY});});}}
  ];
  const marker=new T.Group();town.add(marker);marker.visible=false;
  const ring=place(marker,new T.TorusGeometry(.65,.042,8,32),new T.MeshBasicMaterial({color:0xf4ca73,transparent:true,opacity:1,depthWrite:false}),0,.15,0);ring.rotation.x=-Math.PI/2;
  const markerGem=place(marker,new T.OctahedronGeometry(.18),new T.MeshBasicMaterial({color:0xffdf9e}),0,1.8,0);
  const dialog=document.createElement('section');dialog.id='townDialogue';dialog.hidden=true;
  dialog.style.cssText='position:fixed;z-index:30;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,81vw);max-height:78dvh;overflow:auto;touch-action:pan-y;background:#172537f5;color:#eee;border:1px solid #e9c88c;border-radius:8px;padding:10px;box-shadow:0 10px 30px #0008';document.body.append(dialog);
  function objective(){if(!started)return;const e=events[beat],part=beat>=5?3:2,begin=part===3?5:0,total=part===3?events.length-5:5;if(horrorFlow258.trial){marker.visible=false;onUpdate(beat-begin,total,horrorFlow258.trial.spec.title+' · Review the evidence.',e?.page||'18',part);return;}if(transition&&mood==='dream'){marker.visible=false;onUpdate(0,total,'Something is in the room. Try to wake up.','12',3);return;}if(transition&&mood==='call'){marker.visible=false;onUpdate(total,total,'Stay on the line. Something is moving outside.','18',3);return;}const site=currentCrossingPoint225(crossingSite225);
    if(site){marker.visible=true;marker.position.set(site.x,0,site.z);onUpdate(beat-begin,total,site.name+(site.mode==='observe'?' · Look closely.':' · Approach and interact.'),e.page,part);return;}
    marker.visible=!!e;if(e)marker.position.set(e.x,0,e.z);onUpdate(Math.min(total,beat-begin),total,e?.objective||'Chapter One · Part 3 complete. The Fantastic Four have received Sharon’s message.',e?.page||'18',part);}
  function choose(i){if(!responseOpen||investigationOpen)return;const e=events[beat];const c=e?.choices[i];if(!c)return;onDialogueEnd?.();const finishChoice=(alreadyAnswered=false)=>{investigationOpen=false;dialog.hidden=true;responseOpen=false;crossingFinish225=null;beat++;sound.start();e.after?.();if(!alreadyAnswered)onResponse?.(c[1]);if(beat===1&&chief.context)startContext(chief.context,"telephone");if(beat===2)morph=0;if(beat>=5)resetHorrorGrace258(horrorFlow258,4);objective();};
    if(beat<4&&beginCrossingSite225(crossingSite225,beat,crossingPlans225)){responseOpen=false;dialog.hidden=true;investigationOpen=false;crossingFinish225=()=>finishChoice(true);onResponse?.(c[1]);if(beat===2)crossingArt225.showMeal();objective();return;}
    if(beat>=5&&beginCrossingSite225(crossingSite225,beat,horrorPlans226)){responseOpen=false;dialog.hidden=true;investigationOpen=false;crossingFinish225=()=>finishChoice(true);
      if(beat===5||beat===9){setMood('dream');sound.cue('dream');}
      if(beat===8)crossingArt225.showMeal();
      if(beat!==5&&beat!==9&&beat!==13)onResponse?.(c[1]);objective();return;}
    if(beat<5&&onChallenge){investigationOpen=true;dialog.hidden=true;if(onChallenge(e,finishChoice))return;investigationOpen=false;}finishChoice();}
  function open(){if(responseOpen||finish||transition)return;const e=events[beat];if(!e)return;sound.start();if(e.name.includes('telephone'))sound.cue('phone');responseOpen=true;selected=0;if(e.actor?.context)startContext(e.actor.context,'converse');dialog.replaceChildren();const heading=document.createElement('strong'),p=document.createElement('p');heading.textContent=e.actor.name+' · PAGE '+e.page;p.textContent=e.speech;dialog.append(heading);const lines=TOWN_EXCHANGES227[beat];if(lines?.length){dialog.append(renderExchange227(document,lines));onDialogue?.(lines,{kind:'conversation'});}else dialog.append(p);e.choices.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c[0];b.style.cssText='display:block;width:100%;margin-top:8px;padding:10px';b.onclick=()=>choose(i);dialog.append(b)});dialog.hidden=false;drawChoice();if(part3&&!lines?.length&&e.choices.length===1&&[5,6,8,9,10,12,13].includes(beat))choose(0);}
  function drawChoice(){[...dialog.querySelectorAll('button')].forEach((b,i)=>{b.style.borderColor=i===selected?'#f6d287':'#ffffff60';b.style.background=i===selected?'#4b637b':'#253e58'});}
  function update(dt,t,interactEdge,pad,keys){
    if(!started){updateScenery();return '';}
    hotelGrace=Math.max(0,hotelGrace-dt);
    dt=Math.max(0,Math.min(.05,dt));updateScenery(player,dt);if(!night&&!transition&&!responseOpen)npcBehavior.update(dt,t);
    wellnessClock+=dt;saveClock+=dt;if(wellnessClock>=.5){actors.forEach((a,i)=>{if(!a.root.visible)return;const pos=a.root.position,old=a.wellnessPos, moving=old?Math.hypot(pos.x-old.x,pos.z-old.z)>.12:false;a.wellnessPos={x:pos.x,z:pos.z};storyCommunity.update("story:resident:"+i,wellnessClock,{moving,unsettled:night});});wellnessClock=0;}if(saveClock>12){storyCommunity.save();saveClock=0;}
    // Bounded two nearest streetlights, ambient lamps for the same room and booth,
    // and a gentle faltering glow. No fast flashes.
    const p=player.position;
    const uncanny=dread.update(dt,t,{mood,beat,p,grace:hotelGrace,talking:responseOpen||!!transition,roomApparitions:true});
    horrorArt226.update(dt,mood,beat,vineTime);
    if(mood==='call'&&transition){const next=vineTime>=4.5?3:vineTime>=2.5?2:vineTime>=.6?1:0;
      if(next>callStage226){callStage226=next;onResponse?.(['','The Baxter operator is listening.','The telephone crackles. The line fades.','There is no answer from inside the booth.'][next]);}}
    for(const pet of ambientAnimals){stepCountyAmbient207(pet,dt,p,(x,z,r)=>fits(x,z,r)&&!actors.some(a=>a.root.visible&&Math.hypot(x-a.root.position.x,z-a.root.position.z)<r+.25),{quiet:night,heightAt:countyStreetHeight207});}
    const nearLamps=[...streetLamps].sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z));
    const flicker=reducedMotion?1:.92+.08*Math.sin(t*.0018)*Math.sin(t*.00064);
    lampM.emissiveIntensity=night?flicker*.8:0;
    for(let i=0;i<nightStreetLights.length;i++){const at=nearLamps[i],light=nightStreetLights[i];light.position.set(at.x,3.86,at.z);light.intensity=night?flicker*(mood==='pursuit'?7:12):0;}
    roomLamp.intensity=night&&Math.hypot(p.x-room.x,p.z-room.z)<11?(mood==='dream'?4.2:8)*flicker:0;
    alleyLamp.intensity=night&&Math.hypot(p.x-22.1,p.z-windowZ)<13?9*flicker:0;
    boothLamp.intensity=night?(mood==='call'?3:10)*flicker:0;
    if(!responseOpen&&!transition&&!chase&&!horrorFlow258.trial)stepCrowd268(actors.map(actor=>({actor,mobile:actor.name==='Resident',radius:actor.root.scale.x<.8?.23:.33})),p,dt,{canOccupy:(_,x,z,r)=>fits(x,z,r),heightAt:countyStreetHeight207,playerRadius:.36});
    const pace=p.distanceTo(previousPosition)/Math.max(dt,.001);previousPosition.copy(p);
    if(part3&&beat<11){const side=stepOptionalHorrorClue258(horrorFlow258,optionalHorror258,dt,{x:p.x,z:p.z,speed:pace,paused:responseOpen||!!transition||!!horrorFlow258.trial});if(side){sound.cue('cut');onObservation?.(side.note);}}
    function animateResident(a,speed){a.countyRig?.updateArt?.(dt);const p=stepPerformance(a.performance,dt,speed),b=poseSecondary(p),context=stepContext(a.context,dt,speed<.30),d=(o,k,v)=>{if(o)o.rotation[k]=T.MathUtils.damp(o.rotation[k],v,13,dt)};
      for(let j=0;j<2;j++){const f=sampleFoot(p.phase+j*.5,p.g,p.motion),q=solveLeg(Math.max(-.30,Math.min(.30,f.z)),.73-f.lift,.395,.375);d(a.legs[j],'x',q.hip);d(a.knees[j],'x',q.knee);d(a.feet[j],'x',-q.hip-q.knee+f.roll);d(a.arms[j],'x',f.arm+(night?0:j?p.secondary.right:p.secondary.left)+(j?context.right:context.left));d(a.elbows[j],'x',f.elbow-(night?0:p.secondary.elbow)-context.elbow);}
      const y=night?b.bob*.42:b.bob; a.trunk.position.y=y;d(a.trunk,'z',night?b.roll*.3:b.roll);d(a.trunk,'y',night?b.twist*.3:b.twist);d(a.head,'y',(night?Math.sin(t*.0006+a.baseX)*.12:b.headYaw)+context.look);d(a.head,'x',(night?-.035:b.headPitch)+context.nod);d(a.trunk,'x',context.lean);
      if(beat<5&&!night&&speed<.32&&a!==child){const u=uneasyIdle225(t*.001,a.baseX,beat);d(a.head,'y',u.headYaw+context.look);d(a.head,'x',u.headPitch+context.nod);d(a.head,'z',u.headRoll);d(a.trunk,'z',u.torsoRoll);}else d(a.head,'z',0);
    }
    let closest=Infinity;for(const a of actors){
      if(!a.root.visible)continue;
      const d=p.clone().sub(a.root.position),distance=d.length();
      if(a.name!=='Silent resident'&&distance<8){const target=Math.atan2(d.x,d.z);const turn=Math.atan2(Math.sin(target-a.root.rotation.y),Math.cos(target-a.root.rotation.y));a.root.rotation.y+=Math.max(-dt*1.6,Math.min(dt*1.6,turn));}
      const speed=a.lastPosition?Math.hypot(a.root.position.x-a.lastPosition.x,a.root.position.z-a.lastPosition.z)/Math.max(.001,dt):0;a.lastPosition={x:a.root.position.x,z:a.root.position.z};
      if(!chase||!crowd.includes(a))animateResident(a,speed>8?0:speed);
    }
    if(morph>=0&&!chase&&beat<10){if(morph>0||Math.hypot(p.x-child.root.position.x,p.z-child.root.position.z)<11)morph+=dt;
      if(morph>0){const q=crossingMorph225(morph);crossingMorphArt225(q);
       child.root.visible=q.childVisible;child.root.scale.setScalar(q.childScale);child.trunk.rotation.x=q.childPitch;
       child.legs.forEach((leg,i)=>{leg.rotation.x=-q.childCrouch;child.knees[i].rotation.x=q.childCrouch*1.35;child.feet[i].rotation.x=-q.childCrouch*.65;});
       child.arms.forEach((arm,i)=>{arm.rotation.x=-q.childCrouch*.74;child.elbows[i].rotation.x=-q.childCrouch*.62;});
       if(q.dogVisible&&!dog.visible){dog.position.copy(child.root.position);dog.visible=true;}
       if(dog.visible)dog.scale.setScalar(q.dogScale);
       if(q.complete){if(!morphNoted225&&Math.hypot(p.x-child.root.position.x,p.z-child.root.position.z)<12){morphNoted225=true;onObservation?.('The child is gone. A dog stands in the very same spot.');}
        const motion=steerBody(dog,dt,p.x,p.z,2.25,3.5,(x,z)=>fits(x,z,.16),{acceleration:6,braking:8,facingOffset:Math.PI});dogArt?.update(dt,{speed:motion.speed,alert:.45,look:0});}
      }
    }
    if(chase){for(let i=0;i<crowd.length;i++){
      const a=crowd[i],d=Math.hypot(p.x-a.root.position.x,p.z-a.root.position.z);closest=Math.min(closest,d);
      const allowed=(x,z)=>fits(x,z,.24)&&!crowd.some(b=>b!==a&&Math.hypot(x-b.root.position.x,z-b.root.position.z)<.47);
      const motion=steerBody(a.root,dt,p.x,p.z,1.55+(i%3)*.08,6.8,allowed,{acceleration:2.2,braking:5.1,turnRate:1.8,maxSpeed:1.9});
      animateResident(a,motion.speed);
      // Uncanny actor-specific expressions and restrained body accents.
      const q=residentPose255(t*.001,i,motion.speed),poseDamp=(o,k,v)=>o.rotation[k]=T.MathUtils.damp(o.rotation[k],v,8,dt);
      poseDamp(a.head,'x',q.headPitch);poseDamp(a.head,'y',q.headYaw);poseDamp(a.head,'z',q.headRoll);poseDamp(a.trunk,'x',q.torsoPitch);poseDamp(a.trunk,'z',q.torsoRoll);
      for(let j=0;j<2;j++)poseDamp(a.arms[j],'z',(j?1:-1)*(.09+q.armSway));
      a.root.userData.pursuitPose255=q.pose;
    }}
    // Existing abstract resident pressure only, and only while there is
    // an actual readable figure on-screen. The old afterimage pressure
    // was invisible damage; afterimages now contribute atmosphere alone.
    const visibleClosest=visibleResidents255.reduce((n,a)=>a.root.visible?Math.min(n,Math.hypot(p.x-a.root.position.x,p.z-a.root.position.z)):n,Infinity);
    const rawPressure=chase&&hotelGrace<=0&&!(p.x>hotel.x+.2&&p.x<hotel.x+hotel.d/2-.25&&Math.abs(p.z-hotel.z)<hotel.w/2-.35)&&!responseOpen&&!transition?T.MathUtils.clamp(1-(visibleClosest-2.4)/6.5,0,1):0;
    stepPursuitReadout255(pursuitReadout255,dt,{active:chase,visible:visibleResidents255.length,existingPressure:rawPressure,paused:responseOpen||!!transition||hotelGrace>0});
    stepHorrorFlow258(horrorFlow258,dt,{chase,visible:pursuitReadout255.visible,pressure:pursuitReadout255.pressure,mood,paused:responseOpen||!!transition||!!horrorFlow258.trial});
    threatPressure=part3?horrorFlow258.damagePressure:pursuitReadout255.pressure;
    sound.update(dt,{pace:Math.min(pace,6.5),crowd:chase?Math.max(0,1-(closest-6.8)/22):0});
    creep=T.MathUtils.damp(creep,Math.max(uncanny.veil,chase?Math.max(.21,Math.min(.46,1-(closest-7)/52)):night?.34:0),1.9,dt);
    if(t-lastMoodStamp>95){lastMoodStamp=t;onAtmosphere?.({mood,chase,creep,transition:!!transition});}
    if(vines.visible){vineTime+=dt;vines.scale.setScalar(Math.min(1.35,.07+vineTime*.64));vines.rotation.z=reducedMotion?0:Math.sin(t*.0016)*.028;}
    if(transition){transition.left-=dt;if(transition.left<=0){const q=transition;transition=null;q.action?.();onAtmosphere?.({mood,chase,creep,transition:false});objective();}return '';}
    markerGem.visible=mood!=='dream'&&mood!=='pursuit'&&mood!=='call';
    ring.material.color.setHex(mood==='day'?0xf4ca73:0xb8d3e1);ring.material.opacity=mood==='dream'?.45:mood==='pursuit'?.58:1;
    ring.scale.setScalar(mood==='dream'?.78:1);
    markerGem.rotation.y+=dt;markerGem.position.y=1.65+Math.sin(t*.003)*.2;
    if(horrorFlow258.trial){
      const q=horrorFlow258.trial,nav=(keys.has('ArrowRight')||keys.has('ArrowDown')||pad?.buttons[15]?.pressed||pad?.buttons[13]?.pressed)?1:(keys.has('ArrowLeft')||keys.has('ArrowUp')||pad?.buttons[14]?.pressed||pad?.buttons[12]?.pressed)?-1:0;
      if(nav&&!horrorNav258){q.selected=(q.selected+nav+q.spec.choices.length)%q.spec.choices.length;horrorUI258.render();}horrorNav258=nav;
      if(interactEdge&&!horrorConfirm258)chooseTrial258(q.selected);horrorConfirm258=interactEdge;return '';
    }
    if(investigationOpen)return '';
    if(responseOpen){const nav=keys.has('ArrowDown')||pad?.buttons[13]?.pressed?1:keys.has('ArrowUp')||pad?.buttons[12]?.pressed?-1:0;if(nav&&!lastNav){selected=(selected+nav+events[beat].choices.length)%events[beat].choices.length;drawChoice();}lastNav=nav;if(interactEdge&&lastConfirm===false)choose(selected);lastConfirm=interactEdge;return '';}
    if(crossingSite225.active){
      const result=stepCrossingSite225(crossingSite225,dt,{x:p.x,z:p.z,speed:pace,interact:interactEdge,radius:part3?1.48:1.02,maxSpeed:part3?1.9:1.25});
      if(result.recorded){crossingArt225.record(result.recorded);
        if(result.recorded.id==='second-mirror')setMood('night');
        if(result.recorded.id==='julie-phone')onDialogue?.(JULIE_CALL227,{kind:'call'});
        if(result.recorded.id==='night-lamp')sound.cue('knock');
        if(result.recorded.id==='repeated-meal')crossingArt225.record({id:'meal'});
        onObservation?.(result.recorded.note);
        const afterTrial=()=>{if(result.recorded.id==='baxter-receiver')onDialogue?.(BAXTER_CALL227,{kind:'call'});if(result.complete){const done=crossingFinish225;done?.();}objective();};
        if(part3&&openTrial258(result.recorded.id,afterTrial)){objective();return '';}
        if(result.recorded.id==='baxter-receiver')onDialogue?.(BAXTER_CALL227,{kind:'call'});
        objective();}
      if(result.complete){const done=crossingFinish225;done?.();return '';}
      return result.near?(result.point.mode==='observe'?'Observing · ':'E / △ · ')+result.point.name:'';
    }
    lastConfirm=false;const e=events[beat];if(!e)return '';const dist=Math.hypot(player.position.x-e.x,player.position.z-e.z);if(dist<(part3?(e.name==='Public telephone'?1.75:2.10):(e.name==='Public telephone'?1.05:1.60))){if(interactEdge)open();return 'E / △ · '+e.name;}return '';
  }
  // Static architecture is batched by material and nearby block, retaining UVs.
  // Do not batch facade cutaways, signage, cars or articulated actors.
  function batchArchitecture(){
    const excluded=new Set([...interiors.flatMap(it=>it.frontWalls),...solids.map(o=>o.mesh).filter(Boolean),...streetLamps.map(a=>a.glow),bedsideShade,windowGlass,garageNotice]),parts=new Map();
    for(const o of town.children){if(!o.isMesh||excluded.has(o)||!o.visible||Array.isArray(o.material)||o.material.transparent||o.material.isMeshBasicMaterial)continue;
      const key=o.material.uuid+':'+Math.floor(o.position.x/22)+':'+Math.floor(o.position.z/22);let list=parts.get(key);if(!list)parts.set(key,list=[]);list.push(o);
    }
    for(const list of parts.values()){
      if(list.length<3)continue;const pos=[],norm=[],uv=[];
      for(const o of list){o.updateMatrix();const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrix);if(!geo.attributes.normal)geo.computeVertexNormals();const p=geo.attributes.position.array,n=geo.attributes.normal.array,u=geo.attributes.uv?.array;for(let j=0;j<p.length;j++){pos.push(p[j]);norm.push(n[j]);}if(u){for(const value of u)uv.push(value)}else for(let j=0;j<p.length/3;j++)uv.push(0,0);geo.dispose();town.remove(o);}
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeBoundingSphere();const mesh=new T.Mesh(geo,list[0].material);mesh.castShadow=!mobile;mesh.receiveShadow=true;town.add(mesh);
    }
  }
  batchArchitecture();
  function beginStory({preservePosition=false}={}){
    if(started&&marker.visible)return;
    started=true;
    if(!preservePosition){player.position.set(-7.4,0,L.police.z);player.rotation.y=Math.PI/2;}
    clearMotion(player);previousPosition.copy(player.position);objective();
  }
  function beginPartThree(){beginStory({preservePosition:true});cancelCrossingSite225(crossingSite225);crossingFinish225=null;beat=5;part3=true;resetHorrorGrace258(horrorFlow258,9);onPart3?.();setMood("night");moveTo(17.45,7.65,Math.PI/2);objective();}
  function recoverAtHotel(){
    if(!started)beginStory({preservePosition:true});
    investigationOpen=false;responseOpen=false;dialog.hidden=true;onDialogueEnd?.();lastNav=0;lastConfirm=false;
    const interrupted=transition;transition=null;
    if(beat===6&&mood==='dream'){garageNotice.visible=true;mechanic.root.visible=false;setMood('day');}
    if(beat===11&&!chase)beginPursuit();
    if(beat>=events.length&&interrupted){interrupted.action?.();return {x:player.position.x,z:player.position.z};}
    hotelGrace=12;resetHorrorGrace258(horrorFlow258,12);threatPressure=0;creep=0;visibleResidents255=[];Object.assign(pursuitReadout255,createPursuitReadout255());for(const a of actors){clearMotion(a.root);a.lastPosition=null;}
    let safe={x:17.45,z:7.65};if(!fits(safe.x,safe.z,.3,0))safe={x:16.8,z:9.3};
    // A hotel wake-up preserves the current story beat and all earned clues.
    // The next dialogue stays available; an abstract recovery grace prevents
    // repeated immediate blackout.
    moveTo(safe.x,safe.z,Math.PI/2);onAtmosphere?.({mood,chase,creep,transition:false});objective();
    return {...safe};
  }
  if(!deferStart){started=false;beginStory();}
  return {canWalk268(from,x,z){return crowdAllows268([...actors.filter(a=>a.name!=='Silent resident'),...ambientAnimals.map(actor=>({actor,radius:actor.radius,height:.50}))],from,x,z,{radius:.30,height:1.54});},streetSurfaces260:baseWorld.streetSurfaces||[],lampAnchors260:streetLamps.map(l=>({x:l.x,y:4.15,z:l.z})),fits,update,reportPursuitFrame255,get pursuitReadout255(){return pursuitReadout255},pursuitState255:()=>({...pursuitReadout255,crowd:crowd.filter(a=>a.root.visible).map(a=>({name:a.root.name,design:a.countyRig?.index,position:a.root.position.toArray(),pose:a.root.userData.pursuitPose255||'still',geometry:a.countyRig?.metrics()})),afterimages:dread.visibleFigures}),preparePursuit255(){if(typeof location==='undefined'||!new URLSearchParams(location.search).has('qa'))return false;beginStory({preservePosition:true});cancelCrossingSite225(crossingSite225);crossingFinish225=null;beat=11;part3=true;onPart3?.();moveTo(22.2,9.7,-Math.PI/2);beginPursuit();objective();return true;},npcBehavior,sharonGroundHeight229,updateScenery,houseAmbience223:houseAmbience223.metrics,communityState:()=>storyCommunity.summary("story:"),countyArtState:()=>({actors:actors.filter(a=>Number.isInteger(a.root.userData.countyDesign)).map(a=>({name:a.name,design:a.root.userData.countyDesign,position:a.root.position.toArray(),visible:a.root.visible})),pets:ambientAnimals.map(q=>({species:q.species,visible:q.g.visible,position:q.g.position.toArray(),health:q.health,maxHealth:q.maxHealth,stamina:q.stamina,animation:q.animation,metrics:q.actor.metrics()}))}),landmarks:L,solids,sharedSolids:baseSolids,sharedWorldId:baseWorld.id,sharedHomes:baseWorld.townHomes.length,encounterSites:events.map(e=>({name:e.name,x:e.x,z:e.z,radius:e.name==='Public telephone'?1.05:1.60})),beginStory,beginPartThree,recoverAtHotel,get started(){return started},get threatPressure(){return threatPressure},get dreadState(){return {visibleFigures:dread.visibleFigures,age:dread.age,...dread.state}},setPaused:sound.setPaused,setMuted:sound.setMuted,get muted(){return sound.muted},get talking(){return responseOpen||!!transition||!!horrorFlow258.trial},get dialogueOpen(){return responseOpen||!!horrorFlow258.trial},part3Flow258:()=>horrorFlowState258(horrorFlow258),get dialogueActor(){return responseOpen?events[beat]?.actor?.root||null:null},get beat(){return beat},get finished(){return finish},get part(){return beat>=5?3:2},get mood(){return mood},get chase(){return chase},get target(){return currentCrossingPoint225(crossingSite225)||events[beat]},indoorAt225(x,z){return interiors.some(it=>Math.abs(x-it.x)<it.d/2-.13&&Math.abs(z-it.z)<it.w/2-.13);},indoorBounds225(x,z){const it=interiors.find(b=>Math.abs(x-b.x)<b.d/2-.13&&Math.abs(z-b.z)<b.w/2-.13);return it?{minX:it.x-it.d/2+.42,maxX:it.x+it.d/2-.42,minZ:it.z-it.w/2+.42,maxZ:it.z+it.w/2-.42}:null;},crossingState225:()=>({...crossingSiteState225(crossingSite225),art:crossingArt225.metrics(),horror:horrorArt226.metrics(),morph}),town};
}
