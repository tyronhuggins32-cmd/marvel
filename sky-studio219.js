// Johnny's optional, non-combat sky studio. Scores measured motion only;
// controls, movement physics and the Manhattan campaign remain unchanged.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const horiz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const SITES=[
 {id:'portrait',name:'Skyline postcard',short:'POSTCARD',kind:'hover',x:-25,y:23,z:22,r:8,color:0xffdf9b,goal:2.6,desc:'Hold a steady hover inside the viewfinder.'},
 {id:'lantern',name:'Lantern lift',short:'LANTERN LIFT',kind:'rise',x:34,y:25,z:-18,r:8,low:14,high:39,goal:21,color:0xffb254,desc:'Start near the lower lantern, then rise continuously.'},
 {id:'cloud',name:'Cloud surf',short:'CLOUD SURF',kind:'sink',x:-24,y:25,z:-40,r:10,low:14,high:42,goal:23,color:0x8de8ff,desc:'Enter high at the blue cloud and glide down.'},
 {id:'ribbon',name:'Signature trail',short:'SKY ART',kind:'draw',x:24,y:24,z:40,r:27,low:14,high:35,goal:46,color:0xd3b2fa,desc:'Draw a sweeping curve inside the studio canopy.'},
];
const STARS=[{x:0,y:28,z:0},{x:45,y:31,z:45},{x:-44,y:31,z:-7}];
export const SKY_STUDIO_SITES=Object.freeze(SITES.map(Object.freeze));
export function createSkyStudio219(){
 return {kind:'torch',mode:'sky-studio-219',nodes:SITES.map(s=>({...s,done:false,progress:0,quality:0,samples:0,armed:false,turn:0,lastHeading:null,points:0})),
  bonus:STARS.map((s,i)=>({...s,id:i,found:false})),score:0,index:0,elapsed:0,started:false,complete:false,saved:false,previous:null,active:null,notice:'Choose any of the four sky studios.',noticeAge:0,trail:[],revision:0};
}
function headingDelta(a,b){return Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));}
function finish(s,n,quality){n.done=true;n.progress=n.goal;n.points=100+Math.round(50*clamp(quality,0,1));s.index++;s.score+=n.points;s.notice=n.name+' complete · +'+n.points+' pts';s.noticeAge=2.6;s.revision++;s.complete=s.nodes.every(n=>n.done);}
function clearAttempt(n){n.progress=0;n.quality=0;n.samples=0;n.armed=false;n.turn=0;n.lastHeading=null;}
function quality(n,q,w){n.quality+=q*w;n.samples+=w;}
function inSite(n,p){
 if(n.kind==='hover')return horiz(n,p)<=n.r&&Math.abs(n.y-p.y)<5;
 return horiz(n,p)<=n.r&&p.y>=n.low-3&&p.y<=n.high+3;
}
export function stepSkyStudio219(s,p,dt,{flying=false,selected=true,flame=true,velocity=null}={}){
 if(!s||s.mode!=='sky-studio-219')return false;
 dt=clamp(Number.isFinite(dt)?dt:0,0,.12);s.noticeAge=Math.max(0,s.noticeAge-dt);
 if(!flying||!selected||!flame){s.previous=null;s.active=null;for(const n of s.nodes)if(!n.done)clearAttempt(n);return false;}
 if(!(dt>0))return false;
 const prev=s.previous;s.previous={x:p.x,y:p.y,z:p.z};
 if(!prev)return false;
 const delta=dist(prev,p);if(delta>Math.max(4,125*dt+2)){s.active=null;s.trail=[];for(const n of s.nodes)if(!n.done)clearAttempt(n);return false;}
 const dx=p.x-prev.x,dz=p.z-prev.z,dy=p.y-prev.y;
 // Real flight telemetry from game physics, constrained by measured distance.
 const speed=velocity?Math.hypot(velocity.x,velocity.z):Math.hypot(dx,dz)/dt,vertical=velocity?velocity.y:dy/dt;
 if(!s.complete&&s.started)s.elapsed+=dt;
 const active=s.nodes.filter(n=>!n.done&&inSite(n,p)).sort((a,b)=>horiz(a,p)-horiz(b,p))[0]||null;
 s.active=active?.id||null;
 if(active) s.started=true;
 let changed=false;
 for(const n of s.nodes){
  if(n.done)continue;
  if(n!==active){
   if(n.kind==='hover'){n.progress=Math.max(0,n.progress-dt*1.8);if(!n.progress){n.quality=0;n.samples=0;}}
   else if(n.armed){clearAttempt(n);if(n.kind==='draw')s.trail=[];}
   continue;
  }
  const center=clamp(1-horiz(n,p)/n.r,0,1);
  if(n.kind==='hover'){
   if(speed<=2.6&&Math.abs(vertical)<=1.8&&Math.abs(n.y-p.y)<3.2){
    n.progress+=dt;quality(n,(center+(1-speed/2.6)+(1-Math.abs(n.y-p.y)/3.2))/3,dt);
   }else n.progress=Math.max(0,n.progress-dt*1.3);
   if(n.progress>=n.goal){finish(s,n,n.quality/Math.max(.01,n.samples));changed=true;}
  }else if(n.kind==='rise'||n.kind==='sink'){
   const rise=n.kind==='rise',correct=rise?dy:-dy;
   if(!n.armed&&(rise?p.y<=n.low+4:p.y>=n.high-4)){n.armed=true;n.progress=0;n.quality=0;n.samples=0;}
   if(n.armed&&speed<13){
    if(correct>0){n.progress+=Math.min(correct,velocity?Math.abs(vertical)*dt+1:Infinity);quality(n,(center+clamp(1-speed/13,0,1))/2,correct);}
    else n.progress=Math.max(0,n.progress+correct*1.5);
    if(n.progress>=n.goal&&(rise?p.y>=n.high-3:p.y<=n.low+4)){finish(s,n,n.quality/Math.max(.01,n.samples));changed=true;}
   }else if(n.armed&&speed>=13) n.progress=Math.max(0,n.progress-dt*3);
  }else {
   n.armed=true;
   const step=Math.hypot(dx,dz);
   if(step>.03&&speed>=3&&speed<=33){
    const heading=Math.atan2(dx,dz);
    if(n.lastHeading!==null){const turn=headingDelta(heading,n.lastHeading);if(turn<1.4)n.turn+=turn;}
    n.lastHeading=heading;n.progress=Math.min(n.goal,n.progress+step);quality(n,center,step);
    const last=s.trail.at(-1);if(!last||dist(last,p)>.9){s.trail.push({...s.previous});if(s.trail.length>130)s.trail.shift();}
    if(n.progress>=n.goal&&n.turn>=1.45){finish(s,n,Math.min(1,.6*n.quality/Math.max(.01,n.samples)+.4*clamp(n.turn/3,0,1)));changed=true;}
   }
  }
 }
 for(const b of s.bonus){if(!b.found&&dist(p,b)<3.5){b.found=true;s.started=true;s.score+=35;s.notice='Sky souvenir discovered · +35 pts';s.noticeAge=2;s.revision++;changed=true;}}
 if(changed&&s.complete&&s.noticeAge<=0){s.notice='Sky album completed!';s.noticeAge=2;}
 return changed;
}
export function skyStudioRank219(s){return s.score>=585?'GOLD':s.score>=490?'SILVER':'BRONZE';}
export function skyStudioView219(s,p,selected=true,flying=true){
 const found=s.bonus.filter(b=>b.found).length;
 const current=s.nodes.find(n=>n.id===s.active);
 const nearest=s.nodes.filter(n=>!n.done).sort((a,b)=>dist(a,p)-dist(b,p))[0];
 const n=current||nearest;
 const compass=q=>['N','NE','E','SE','S','SW','W','NW'][((Math.round(Math.atan2(q.x-p.x,-(q.z-p.z))/(Math.PI/4))%8)+8)%8];
 const title=s.complete?'SKY ALBUM · '+skyStudioRank219(s)+' · '+s.score+' PTS':'TORCH · SKY STUDIO '+s.index+'/4 · '+s.score+' PTS';
 let hint=!selected?'Switch to Johnny to continue.':!flying?'Flame On, then launch. Choose any colored sky studio.':s.complete?'Album complete. '+found+'/3 souvenirs collected · Replay from pause.':!current?'Nearest: '+nearest?.name+' · '+compass(nearest)+' '+Math.round(dist(nearest,p))+'m · ALT '+nearest.y:n.desc;
 if(current){
  if(n.kind==='rise')hint=n.armed?'Rise with X · Stay inside the amber plume.':'Descend to the lower lantern first · ALT '+Math.round(p.y);
  if(n.kind==='sink')hint=n.armed?'Glide down with Circle / C · Stay within blue cloud.':'Enter at upper cloud first · ALT '+Math.round(p.y);
  if(n.kind==='draw')hint=n.progress>=n.goal?'Sweep around into a broad curve · '+Math.round(clamp(n.turn/1.45,0,1)*100)+'% curve':'Fly a sweeping curved path at cruise speed.';
 }
 return {title,hint,notice:s.noticeAge>0?s.notice:'',found,active:current?.id||null,nodes:s.nodes.map(n=>({id:n.id,short:n.short,color:n.color,done:n.done,progress:clamp(n.progress/n.goal,0,1),turn:n.turn})),progress:current?(current.kind==='draw'?Math.min(current.progress/current.goal,current.turn/1.45):current.progress/current.goal):0};
}
