// Distance-driven locomotion, separate from collision and game rules.
// Each performer has five authored walk intentions and five idle gestures.
const tau=Math.PI*2, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t;
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const walk=(name,step,stance,lift,arm,elbow,lean,roll,twist)=>({name,step,stance,lift,arm,elbow,lean,roll,twist});
const idle=(name,duration,look,nod,shift,lean,left,right,elbow)=>({name,duration,look,nod,shift,lean,left,right,elbow});
export const performances={
 Johnny:{walks:[walk('Easy stride',.62,.61,.105,.32,.24,.025,.035,.10),walk('Confident',.72,.60,.12,.43,.20,-.025,.026,.125),walk('Casual swagger',.59,.64,.075,.24,.37,.035,.048,.13),walk('Alert',.52,.58,.145,.22,.42,.09,.018,.065),walk('Purposeful',.68,.58,.115,.39,.33,.075,.023,.10)],idles:[idle('Easy breathing',4,0,0,0,0,0,0,0),idle('Glance over shoulder',3.3,.58,-.04,.032,-.02,.03,-.07,.03),idle('Adjust glove',3.6,.07,.20,-.025,.05,-.78,-.75,.88),idle('Stretch shoulders',4,.11,-.10,.035,-.065,.47,.42,.35),idle('Hands on hips',4.6,-.15,.025,-.045,-.045,.10,.14,.72)]},
 Reed:{walks:[walk('Measured',.64,.65,.075,.22,.26,.055,.018,.09),walk('Thinking',.50,.69,.065,.13,.5,.09,.020,.06),walk('Laboratory brisk',.71,.58,.12,.34,.22,.055,.025,.095),walk('Careful step',.48,.66,.135,.12,.34,.055,.015,.05),walk('Leader stride',.69,.60,.085,.28,.26,.018,.017,.085)],idles:[idle('Quiet breathing',4.5,0,0,0,0,0,0,0),idle('Consider evidence',4.8,-.21,.22,.025,.04,-.10,-.52,.75),idle('Survey room',4,.62,.02,-.035,.02,.02,.05,.10),idle('Straighten sleeves',3.9,.05,.15,-.02,.05,-.48,-.54,.75),idle('Stand tall',4.5,.12,-.07,.035,-.05,.13,.12,.12)]},
 Sue:{walks:[walk('Graceful',.58,.62,.094,.25,.27,.02,.033,.08),walk('Relaxed',.54,.66,.08,.18,.31,.025,.049,.085),walk('Determined',.67,.58,.11,.31,.37,.065,.023,.10),walk('Cautious',.46,.67,.13,.13,.46,.065,.025,.06),walk('Heroine stride',.65,.59,.10,.34,.26,-.025,.030,.09)],idles:[idle('Quiet breathing',4.3,0,0,0,0,0,0,0),idle('Look around',3.7,-.58,.015,-.035,.015,.04,.025,.10),idle('Brush hair back',3.2,.14,-.07,.032,.025,-.04,-1.05,.85),idle('Fold hands',4.4,.09,.065,-.025,.05,-.55,-.55,.80),idle('Shift weight',4.2,-.22,.01,.055,-.01,.07,.02,.12)]},
 Ben:{walks:[walk('Heavy stride',.71,.68,.065,.22,.22,.08,.023,.072),walk('Easy lumber',.63,.71,.058,.19,.31,.04,.035,.08),walk('Steady march',.77,.65,.092,.31,.30,.07,.018,.085),walk('Careful step',.52,.70,.11,.16,.38,.08,.025,.055),walk('Heroic stride',.75,.63,.084,.34,.27,.035,.025,.09)],idles:[idle('Heavy breathing',4.6,0,0,0,0,0,0,0),idle('Scan horizon',4,-.46,.015,.035,.02,.04,.08,.1),idle('Roll shoulders',3.9,.08,-.07,-.04,-.035,.52,.42,.44),idle('Look down',3.8,.14,.24,.025,.05,-.14,-.10,.28),idle('Rest fists at sides',4.5,.12,-.02,-.045,-.04,.13,.12,.64)]},
 Sharon:{walks:[walk('Natural',.57,.64,.095,.25,.22,.03,.030,.08),walk('Relaxed stroll',.53,.67,.075,.17,.30,.015,.04,.08),walk('Curious',.49,.65,.12,.20,.35,.07,.025,.075),walk('Nervous steps',.44,.60,.13,.12,.48,.09,.018,.05),walk('Determined',.65,.58,.115,.32,.32,.085,.023,.095)],idles:[idle('Breathing',4.3,0,0,0,0,0,0,0),idle('Uneasy glance',3.5,.57,-.04,-.035,.045,.05,.07,.07),idle('Adjust glasses',3.4,.09,.07,.025,.04,-.05,-1.08,.95),idle('Clasp hands',4.2,-.14,.09,.04,.04,-.55,-.51,.74),idle('Listen',4.1,-.38,-.065,-.032,.035,.015,.05,.17)]},
 Civilian:{walks:[walk('Stroll',.53,.65,.08,.21,.24,.02,.025,.06),walk('Brisk',.63,.60,.095,.29,.32,.07,.025,.085),walk('Careful',.44,.68,.11,.11,.42,.04,.018,.05),walk('Relaxed',.57,.69,.065,.17,.21,.015,.033,.07),walk('Purposeful',.62,.62,.09,.25,.28,.035,.025,.06)],idles:[idle('Breathing',4.2,0,0,0,0,0,0,0),idle('Look left',3.5,.50,.02,.025,.03,.04,.06,.08),idle('Look right',3.8,-.55,-.025,-.025,-.015,.02,.05,.07),idle('Rest arms',4.5,.13,.12,.04,.03,-.27,-.33,.50),idle('Shift weight',4.1,-.16,.02,-.05,.02,.11,.035,.10)]}
};
export function createPerformance(name,offset=0){const clips=performances[name]||performances.Civilian;return {clips,maxReach:({Johnny:.34,Reed:.33,Sue:.33,Ben:.39,Sharon:.36,Civilian:.30})[name]||.30,index:Math.floor(offset)%5,previous:Math.floor(offset)%5,blend:1,phase:offset%1,distance:0,idleTime:offset*.6,idleIndex:Math.floor(offset)%5,motion:0,run:0};}
export function stepPerformance(s,dt,speed,grounded=true){
 dt=clamp(dt,0,.10);speed=clamp(speed,0,12);let desired=grounded?clamp(speed/.75):0;
 s.motion=mix(s.motion,desired,1-Math.exp(-10*dt));s.run=mix(s.run,clamp((speed-2.6)/3.8),1-Math.exp(-5*dt));
 if(grounded&&speed>.12){s.distance+=speed*dt;if(s.distance>=4.8){s.distance-=4.8;s.previous=s.index;s.index=(s.index+1)%5;s.blend=0;}s.idleTime=0;}
 else if(grounded){s.idleTime+=dt;const clip=s.clips.idles[s.idleIndex];if(s.idleTime>=clip.duration){s.idleTime-=clip.duration;s.idleIndex=(s.idleIndex+1)%5;}}
 s.blend=Math.min(1,s.blend+dt*2.3);let a=s.clips.walks[s.previous],b=s.clips.walks[s.index],g={name:b.name};for(const key of ['step','stance','lift','arm','elbow','lean','roll','twist'])g[key]=mix(a[key],b[key],ease(s.blend));
 g.step=mix(g.step,1.08,s.run);g.stance=mix(g.stance,.48,s.run);g.lift=mix(g.lift,.205,s.run);g.arm=mix(g.arm,.72,s.run);g.elbow=mix(g.elbow,.82,s.run);g.lean=mix(g.lean,.24,s.run);
 // The cycle distance is bounded by anatomical reach before advancing the phase.
 // This keeps stance-foot velocity matched to the actual ground speed.
 g.step=Math.min(g.step,s.maxReach/g.stance);
 if(grounded)s.phase=(s.phase+speed*dt/(2*g.step))%1;
 const clip=s.clips.idles[s.idleIndex],u=clamp(s.idleTime/clip.duration),w=ease(Math.min(u/.22,(1-u)/.22,1))*(1-s.motion),breath=Math.sin(s.idleTime*2.05)*(1-s.motion);
 const secondary={look:clip.look*w,nod:clip.nod*w,shift:clip.shift*w,lean:clip.lean*w,left:clip.left*w,right:clip.right*w,elbow:clip.elbow*w,breath};
 return {g,secondary,walkName:b.name,idleName:clip.name,phase:s.phase,motion:s.motion,run:s.run};
}
export function sampleFoot(phase,g,amount=1){
 const t=((phase%1)+1)%1,stance=g.stance,reach=g.step*stance,sw=clamp((t-stance)/(1-stance));
 // Constant backward stance speed equals actual root speed; swing eases through toe-off.
 const z=(t<stance?reach*(1-2*t/stance):reach*(2*ease(sw)-1))*amount;
 const lift=(t<stance?0:Math.pow(Math.sin(Math.PI*sw),1.4)*g.lift)*amount;
 const roll=(t<stance?-.13*(1-ease(t/stance/.16))+.21*ease((t/stance-.78)/.22):.18*Math.cos(Math.PI*sw))*amount;
 const arm=-Math.cos(t*tau)*g.arm*amount,elbow=-.13-g.elbow*(.45+.55*Math.max(0,-arm));
 return {z,lift,roll,arm,elbow};
}
export function solveLeg(z,down,L,M){const d=clamp(Math.hypot(z,down),.04,L+M-.003),knee=Math.acos(clamp((d*d-L*L-M*M)/(2*L*M),-1,1));return {hip:-Math.atan2(z,down)-Math.atan2(M*Math.sin(knee),L+M*Math.cos(knee)),knee};}
export function poseSecondary(p){let t=p.phase*tau,w=p.motion,q=p.secondary,g=p.g;return {bob:(.013+.015*p.run)*(1-Math.cos(t*2))*w+.004*q.breath,lean:g.lean*w+q.lean,roll:Math.sin(t)*g.roll*w+q.shift,twist:Math.sin(t)*g.twist*w,headYaw:-Math.sin(t)*g.twist*.45*w+q.look,headPitch:-g.lean*.35*w+q.nod,headRoll:-Math.sin(t)*g.roll*.65*w-q.shift*.45};}
// Lightweight shared adapter for the existing separate-part civilian models.
export function poseCivilian(T,rig,state,dt,speed){const p=stepPerformance(state,dt,speed),b=poseSecondary(p),d=(o,k,v)=>{if(o)o.rotation[k]=T.MathUtils.damp(o.rotation[k],v,16,dt)};for(let i=0;i<2;i++){const l=rig.legs[i],a=rig.arms[i],f=sampleFoot(p.phase+i*.5,p.g,p.motion),h=solveLeg(f.z,.754-f.lift,.39,.38);d(l.leg,'x',h.hip);d(l.knee,'x',h.knee);d(l.foot,'x',-h.hip-h.knee+f.roll);d(a.arm,'x',f.arm+(i?p.secondary.right:p.secondary.left));d(a.elbow,'x',f.elbow-p.secondary.elbow);d(a.arm,'z',(i?1:-1)*(.035+.10*Math.abs(p.secondary.shift)));}rig.root.position.y=b.bob;d(rig.head,'y',b.headYaw);d(rig.head,'x',b.headPitch);d(rig.head,'z',b.headRoll);return p;}
