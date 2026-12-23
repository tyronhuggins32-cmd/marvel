// Lightweight, bounded thermal-plume solver for the Fantastic Four world.
// Fixed-step integration approximates buoyancy, drag, vortex shedding and
// entrainment; this is not computational fluid dynamics or a combustion solver.
// It only animates meshes. Gameplay ignition and damage stay elsewhere.
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(x)?x:0));
const hash=n=>{const x=Math.sin(n*127.1+73.7)*43758.5453;return x-Math.floor(x);};
export function createThermalPlumes(count,steps,{smoke=false,seed=0}={}){
 if(!Number.isInteger(count)||count<1||count>64||!Number.isInteger(steps)||steps<3||steps>40)
  throw new RangeError('Invalid plume count or segment count');
 const span=steps+1,total=count*span;
 const position=new Float32Array(total*3),velocity=new Float32Array(total*3);
 const starts=new Float32Array(count*3);
 const TWO_PI=Math.PI*2;
 let ready=false,accumulator=0,clock=0,integrated=0;
 const fixed=1/90;
 function reset(height=1){
  position.fill(0);velocity.fill(0);
  for(let i=0;i<count;i++)for(let j=0;j<span;j++)
   position[(i*span+j)*3+1]=j/steps*height;
  ready=true;accumulator=0;
 }
 function tick(h,windX,windZ,sourceX,sourceZ,height,width,time){
  const rise=height/steps;
  for(let i=0;i<count;i++){
   const phase=seed+i*2.399963+hash(i+seed)*3;
   for(let j=1;j<span;j++){
    const n=(i*span+j)*3,l=n-3,u=j/steps;
    const temp=Math.exp(-u*(smoke?.85:1.8));
    const vortex=Math.sin(time*(smoke?1.65:3.4)+phase+u*9.4);
    const vortex2=Math.cos(time*(smoke?2.2:4.1)-phase*.7+u*12.1);
    const entrain=smoke?1.3:1.0;
    // A chain of warm air parcels: heat makes them rise, while turbulent
    // eddies and wind bend the upper plume more strongly than its root.
    const spring=smoke?10:18,drag=smoke?3.1:5.5;
    const lift=(smoke?2.7:5.3)*temp;
    const g=smoke?.68:1.38;
    const dx=(position[l]-position[n])*spring+
      windX*(1.4+2.8*u)*entrain-sourceX*.85+
      width*(vortex*2.2+vortex2*.7)*(.34+u);
    const dz=(position[l+2]-position[n+2])*spring+
      windZ*(1.4+2.8*u)*entrain-sourceZ*.85+
      width*(vortex2*2.15-vortex*.65)*(.34+u);
    const dy=(position[l+1]+rise-position[n+1])*spring+
      lift-g+width*vortex*.14;
    velocity[n]=clamp((velocity[n]+dx*h)*Math.exp(-drag*h),-6,6);
    velocity[n+1]=clamp((velocity[n+1]+dy*h)*Math.exp(-drag*h),-6,6);
    velocity[n+2]=clamp((velocity[n+2]+dz*h)*Math.exp(-drag*h),-6,6);
    // Bounding prevents stalls or absurd mesh spikes after dropped frames.
    const maxOffset=Math.max(.25,width*2.1)+u*height*.47;
    position[n]=clamp(position[n]+velocity[n]*h,-maxOffset,maxOffset);
    position[n+1]=clamp(position[n+1]+velocity[n+1]*h,
      Math.max(0,position[l+1]+rise*.08),Math.min(height*2.8,position[l+1]+rise*3.6));
    position[n+2]=clamp(position[n+2]+velocity[n+2]*h,-maxOffset,maxOffset);
   }
  }
  integrated++;
 }
 return {
  advance(dt,{windX=0,windZ=0,sourceX=0,sourceZ=0,height=1,width=1}={}){
   const d=clamp(dt,0,.05),h=clamp(height,.05,8),w=clamp(width,.05,3);
   if(!ready)reset(h);
   if(!d)return;
   // Do not accumulate a hidden wall-clock backlog after tab suspension.
   accumulator=Math.min(accumulator+d,fixed*4);
   while(accumulator>=fixed-1e-8){
    accumulator-=fixed;clock+=fixed;
    tick(fixed,clamp(windX,-6,6),clamp(windZ,-6,6),
      clamp(sourceX,-20,20),clamp(sourceZ,-20,20),h,w,clock);
   }
  },
  sample(i,j,out){
   const n=(i*span+j)*3;
   if(!out)out={x:0,y:0,z:0};
   out.x=position[n];out.y=position[n+1];out.z=position[n+2];
   return out;
  },
  metrics(){return {plumes:count,segments:steps,ticks:integrated,time:clock,finite:position.every(Number.isFinite)&&velocity.every(Number.isFinite)};},
  reset
 };
}
