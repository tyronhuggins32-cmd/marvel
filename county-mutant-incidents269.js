// The County incidents reuse the six articulated Annual 17 sighting models.
// They are independent from the optional sighting journal and combat roster.
import {createAnnualSighting256} from './annual-enemies.js?v=268';
import {steerBody,stepHeight} from './movement-physics.js?v=156';
const rows=[
 ['azure-window','Ripples at the shop window',0,[1,2,3],'observe',5,'A shopkeeper sees a blue, rippling figure watching its own reflection.','Reed recorded its unusual reflection and the storefront reopened.'],
 ['azure-bus','Confused commuter',0,[3,4,2],'reassure',7,'A commuter claims a blue figure seems frightened by the noise.','The frightened resident calmed down near the quiet curb.'],
 ['azure-carton','A strange dairy carton',0,[0,1,2],'scan',8,'Someone notices a blue figure lingering beside a discarded milk carton.','Reed logged a fictional mutation signature and collected the clue.'],
 ['azure-lane','Lost at the crossing',0,[2,3,1],'guide',9,'A witness sees a bewildered blue resident wandering near the crossing.','The resident followed a safe route to the waiting team.'],
 ['azure-pavement','Ripple on Main Street',0,[3,4,1],'clear',8,'Shoppers report a surprising blue creature occupying the pavement.','The pavement was cleared and the resident was offered help.'],
 ['violet-garden','Purple visitor in the flowerbeds',1,[0,4,2],'observe',6,'A gardener sees an enormous purple rosette bending over flowerbeds.','The harmless pattern was observed and the garden protected.'],
 ['violet-crowd','Rosette in a nervous crowd',1,[1,3,4],'reassure',8,'A witness reports a purple resident flinching at a gathering crowd.','Officers gave the resident space and the crowd settled.'],
 ['violet-delivery','Delivery stop anomaly',1,[0,2,4],'scan',9,'A delivery clerk reports a violet figure standing by an abandoned crate.','Reed catalogued the rosette pattern and marked the crate for review.'],
 ['violet-shelter','Seeking a quiet shelter',1,[4,2,3],'guide',10,'A purple creature appears lost beside the houses.','The team guided it to a quiet assistance point.'],
 ['violet-yard','A crowded forecourt',1,[0,1,3],'clear',9,'A large rosette-shaped resident has halted a forecourt gathering.','The forecourt reopened after the resident was helped away.'],
 ['olive-tracks','Tail marks by the verge',2,[0,4,2],'observe',6,'A pedestrian sees a long-tailed olive creature leaving odd impressions.','The team documented the creature and its unusual trail.'],
 ['olive-puddle','Crawler by a puddle',2,[1,2,0],'reassure',7,'A resident sees a nervous, scaled crawler investigating rainwater.','The crawler settled after officers gave it a quiet patch of pavement.'],
 ['olive-drain','Unfamiliar scales',2,[0,1,4],'scan',8,'A maintenance worker reports an olive figure examining a drain.','Reed identified its comic-book mutation pattern and marked the location.'],
 ['olive-detour','Crawler at a driveway',2,[4,3,1],'guide',10,'An olive resident wanders into a driveway and seems unable to find the verge.','The team helped the resident find an open pedestrian route.'],
 ['olive-street','Unexpected tail in the walkway',2,[2,3,4],'clear',8,'People notice a long curved tail obstructing a walkway.','The walkway was reopened and the crawler left peacefully.'],
 ['crimson-shadow','Scarlet silhouette overhead',3,[1,3,0],'observe',5,'A witness spots a narrow red figure casting an unfamiliar shadow.','Johnny confirmed the winged resident and reported its location.'],
 ['crimson-awning','Frightened sail',3,[2,3,1],'reassure',7,'A shopkeeper reports a winged figure startled by an awning.','The resident folded its wings and settled on the ground.'],
 ['crimson-membrane','Membrane reading',3,[0,1,4],'scan',8,'A witness sees a scarlet creature testing the air with its membranes.','Reed collected an imaginary membrane reading for his lab.'],
 ['crimson-green','Scarlet visitor looking for open space',3,[4,0,2],'guide',9,'A winged resident appears uncomfortable beside the houses.','The team guided the visitor to an open clearing.'],
 ['crimson-stop','Wings at the bus stop',3,[3,2,4],'clear',8,'Waiting passengers report broad scarlet wings occupying the stop.','The bus stop reopened after the wings folded and the resident moved.'],
 ['amber-reflection','A golden mane in a reflection',4,[1,3,2],'observe',5,'The diner owner sees an unfamiliar golden crest in the window.','The team identified the amber-mane resident and recorded its appearance.'],
 ['amber-dog','Amber visitor and a barking dog',4,[4,0,3],'reassure',8,'A witness sees a shaggy figure startled by a barking pet.','The dog and transformed visitor were given separate quiet spaces.'],
 ['amber-milk','Golden crest near a milk crate',4,[0,2,1],'scan',8,'A shop assistant links an amber figure with an unusual dairy delivery.','Reed recorded a second fictional milk-related clue.'],
 ['amber-walk','A visitor searching for home',4,[4,2,3],'guide',10,'The amber resident walks in circles, as if looking for a familiar house.','Volunteers guided the resident to an assistance point.'],
 ['amber-stall','Mane by the market stall',4,[3,1,4],'clear',9,'The market reports a large golden visitor holding up the footway.','The market stall reopened and the resident received support.'],
 ['slate-bench','Stone-like visitor at the bench',5,[4,2,0],'observe',6,'A passerby notices a slate-plated creature resting beside a bench.','Ben observed the unusual plates and confirmed that the visitor was safe.'],
 ['slate-rattle','Rattling shells near the road',5,[0,1,2],'reassure',8,'A local reports a shell-covered figure rattling anxiously at road noise.','The resident settled when the surroundings quieted.'],
 ['slate-pattern','A patterned shell',5,[1,4,0],'scan',9,'A student notices a new pattern among the gray shell plates.','Reed recorded the fictional plate pattern in his field notes.'],
 ['slate-porch','Shell visitor at a porch',5,[4,2,3],'guide',10,'A shell-covered resident appears unsure which direction to walk.','The team walked with the visitor to an open assistance area.'],
 ['slate-path','Heavy shell in the pedestrian path',5,[2,3,0],'clear',9,'Several people report a large gray figure on the pedestrian path.','The path was cleared without injuring the transformed resident.']
];
export const MUTANT_INCIDENTS269=Object.freeze(rows.map(([id,title,kind,sites,activity,duration,report,resolved],i)=>Object.freeze({id:'mutant-'+id,title,category:'mutant',kind,model:kind,sites:Object.freeze(sites),activity,duration,report,resolved,phaseOffset:i*1.73,motion:i%3})));
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const damp=(o,key,value,dt)=>{if(o?.rotation)o.rotation[key]+=(value-o.rotation[key])*(1-Math.exp(-dt*7));};
const paceByKind=[.55,.34,.58,.49,.51,.35];
const colors={observe:0x81cce5,reassure:0x96dac4,scan:0x84d8fe,guide:0xffe49a,clear:0xb5d5cf};
export function createMutantIncidentActor269(T,parent,entry,position){
 const q=createAnnualSighting256(T,entry.kind);
 q.g.name='Mutant dispatch · '+entry.title;
 q.g.position.set(position.x,position.y??0,position.z);
 q.g.rotation.y=entry.phaseOffset%6.283;
 q.rig.index=q.kind; // compatible with existing dispatch actor model metrics.
 parent.add(q.g);
 const marker=new T.Group();marker.name='Activity indicator';q.g.add(marker);
 const ring=new T.Mesh(new T.TorusGeometry(.95,.022,6,42),new T.MeshBasicMaterial({color:colors[entry.activity],transparent:true,opacity:.58,depthWrite:false}));
 ring.rotation.x=-Math.PI/2;ring.position.y=.08;marker.add(ring);marker.visible=false;
 return {...q,entry,anchor:{x:position.x,z:position.z},age:0,phaseAge:0,phase:'',motion:{speed:0,vx:0,vz:0},marker,ring};
}
export function stepMutantIncidentActor269(actor,dt,{phase='observed',site=actor.anchor,clear=()=>true,heightAt=()=>0,player=null}={}){
 dt=clamp(Number(dt)||0,0,.05);
 if(!dt)return {speed:actor.motion.speed,done:false};
 if(actor.phase!==phase){actor.phase=phase;actor.phaseAge=0;}
 actor.age+=dt;actor.phaseAge+=dt;
 const {g,rig:q,entry}=actor,a=actor.age,theta=entry.phaseOffset,kind=entry.kind;
 const calming=phase==='conversation'||phase==='escort'||phase==='custody'||phase==='resolved';
 const tx0=site?.x??actor.anchor.x,tz0=site?.z??actor.anchor.z;
 const response=phase==='escort'||phase==='custody'||phase==='resolved';
 const pace=paceByKind[kind];
 let tx=tx0,tz=tz0,wish=pace;
 if(response){tx+=entry.motion===1?.45:entry.motion===2?-.45:0;tz-=2.0;wish=pace*.85;}
 else if(entry.activity==='observe'){tx+=.4*Math.sin(a*.35+theta);tz+=.24*Math.cos(a*.27+theta);wish=pace*.6}
 else if(entry.activity==='reassure'){tx+=.36*Math.sin(a*.92+theta)*(calming?.08:1);tz+=.3*Math.cos(a*.61+theta)*(calming?.08:1);wish=pace*.55}
 else if(entry.activity==='scan'){tx+=.18*Math.sin(a*.44+theta);tz+=.22*Math.cos(a*.44+theta);wish=pace*.4}
 else if(entry.activity==='guide'){tx+=.30*Math.sin(a*.9+theta);tz+=.60*Math.sin(a*.32+theta);wish=pace*.8}
 else{tx+=.35*Math.sin(a*.65+theta);tz+=.62*Math.cos(a*.43+theta);wish=pace*.72}
 const can=(x,z)=>clear(x,z)&&(!player||Math.abs(player.y-g.position.y)>2||Math.hypot(x-player.x,z-player.z)>1.15||Math.hypot(g.position.x-player.x,g.position.z-player.z)<=Math.hypot(x-player.x,z-player.z));
 actor.motion=steerBody(g,dt,tx,tz,wish,.055,can,{acceleration:2.1,braking:4.1,maxSpeed:pace,turnRate:2.8});
 const h=Number(heightAt(g.position.x,g.position.z));
 if(Number.isFinite(h))stepHeight(g,dt,h,8,1.6);
 q.clock+=dt;q.skeletal?.update(dt,q.clock);
 const gait=q.clock*(kind===1||kind===5?2.5:3.8),w=clamp(actor.motion.speed/pace),breath=Math.sin(a*1.5+theta);
 const alert=calming?.15:entry.activity==='reassure'?.75:entry.activity==='clear'?.55:.35;
 damp(q.body,'x',[.055,.20,.13,.02,.10,.15][kind]+.035*breath+alert*.04,dt);
 damp(q.body,'z',.028*Math.sin(gait)*w,dt);
 q.body.position.y=(kind===3?.021:.013)*breath+.012*Math.abs(Math.sin(gait))*w;
 damp(q.head,'x',-.04*breath+(entry.activity==='scan'?.08:0),dt);
 damp(q.head,'y',.16*Math.sin(a*.55+theta)*(1-alert*.35),dt);
 damp(q.head,'z',.05*Math.sin(a*.72+theta),dt);
 for(let i=0;i<2;i++){
  const side=i?1:-1,s=Math.sin(gait+i*Math.PI);
  damp(q.arms[i],'x',.025+.15*s*w-(kind===1?.18:.05)-.05*alert,dt);
  damp(q.arms[i],'z',side*(.14+.02*breath+.045*alert),dt);
  damp(q.forearms[i],'x',-.30-.055*breath-(kind===1?.12:0)-.06*alert,dt);
  damp(q.legs[i],'x',-.13*s*w,dt);damp(q.knees[i],'x',.12*Math.max(0,s*w),dt);
 }
 if(q.tail)damp(q.tail,'y',.16*Math.sin(a*1.4+theta),dt);
 q.wings?.forEach((o,i)=>{const side=i?1:-1;damp(o,'y',side*(.64+.12*Math.sin(a*1.3)+.2*alert),dt);damp(o,'z',-side*(.29+.06*breath),dt)});
 if(kind===1&&q.features[0])q.features[0].scale.setScalar(.98+.025*breath);
 actor.marker.visible=phase==='response'||phase==='conversation'||phase==='escort';
 actor.ring.scale.setScalar(1+.06*Math.sin(a*2.8));
 const done=response&&(Math.hypot(g.position.x-tx,g.position.z-tz)<.3||actor.phaseAge>entry.duration+2);
 return {speed:actor.motion.speed,done,kind,activity:entry.activity};
}
export function disposeMutantIncidentActor269(actor){
 if(!actor)return;
 actor.rig?.skeleton?.dispose();
 const gs=new Set(),ms=new Set();
 actor.g.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)ms.add(m)});
 for(const g of gs)g.dispose();
 for(const m of ms)m.dispose();
 actor.g.removeFromParent();
}
