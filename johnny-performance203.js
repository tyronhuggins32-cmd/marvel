// Original comic portrait performance. This module affects visual surfaces
// only; character motion, collision, controls and all gameplay stay unchanged.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export const JOHNNY_EXPRESSIONS=['smile','focus','breath','browLift','blink','curiosity','softOpen'];
export function makeJohnnyFaceMorphs(T,geo){
 const p=geo.attributes.position,arrays=JOHNNY_EXPRESSIONS.map(()=>new Float32Array(p.count*3));
 function set(k,i,x,y,z){arrays[k][i*3]=x;arrays[k][i*3+1]=y;arrays[k][i*3+2]=z}
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x),f=smooth(.018,.090,z);
  const mouth=bell(y,-.077,.027)*bell(x,0,.052)*f,corner=bell(a,.032,.017)*mouth,cheek=bell(a,.057,.030)*bell(y,-.031,.035)*f;
  const brows=bell(y,.044,.023)*bell(a,.043,.033)*f,inner=bell(a,.025,.018)*brows;
  const nearEye=bell(a,.042,.026)*bell(y,.019,.017)*f;
  const lower=bell(y,-.103,.035)*bell(x,0,.046)*f,upper=bell(y,-.066,.014)*bell(x,0,.039)*f;
  set(0,i,Math.sign(x)*corner*.0045,corner*.010+cheek*.0035,mouth*.0015);
  set(1,i,-Math.sign(x)*inner*.0015,-(.007*inner+.002*brows),brows*.0015);
  set(2,i,0,-lower*.004,lower*.0020);
  set(3,i,0,brows*.009,brows*.0012);
  set(4,i,0,-.0030*nearEye*clamp((y-.019)/.015,-1,1),nearEye*.0017);
  set(5,i,Math.sign(x)*cheek*.001,.0055*brows*(x<0?1:.33),cheek*.002);
  set(6,i,0,-lower*.007+upper*.0018,lower*.0013+upper*.0018);
 }
 geo.morphAttributes.position=arrays.map((data,k)=>{const a=new T.BufferAttribute(data,3);a.name=JOHNNY_EXPRESSIONS[k];return a});
 geo.morphTargetsRelative=true;
}
export function createJohnnyFacePerformance(T,face,eyeMaterial,skinMaterial){
 const u={blink:{value:0},look:{value:new T.Vector2()},focus:{value:0},mouth:{value:0}};
 const clock={elapsed:0,blinkAt:2.4,serial:0,scan:0,expression:'relaxed',weights:Array(7).fill(0)};
 eyeMaterial.onBeforeCompile=s=>{
  s.uniforms.jBlink=u.blink;s.uniforms.jLook=u.look;s.uniforms.jFocus=u.focus;
  s.vertexShader='varying vec3 jEyeRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njEyeRest=position;');
  s.fragmentShader='varying vec3 jEyeRest; uniform float jBlink; uniform vec2 jLook; uniform float jFocus;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float side=sign(jEyeRest.x);
   float ex=jEyeRest.x-side*.042,tx=clamp(ex/.0237,-1.,1.);
   float center=.019+.0035*side*tx;
   float h=.0074*pow(max(0.,1.-tx*tx),.84);
   float gap=max(.00065,h*(1.-jBlink*.94-jFocus*.11));
   if(abs(jEyeRest.y-center)>gap+.00030)discard;
   vec2 ip=vec2(ex-jLook.x*.0050,jEyeRest.y-.019-jLook.y*.0025);
   float r=length(ip/vec2(.0088,.0100));
   vec3 white=vec3(.90,.83,.72),iris=vec3(.052,.17,.29),rim=vec3(.014,.035,.064),pupil=vec3(.004,.007,.012);
   vec3 color=mix(white,rim,1.-smoothstep(.98,1.08,r));
   color=mix(color,iris,1.-smoothstep(.78,.88,r));
   color=mix(color,pupil,1.-smoothstep(.43,.49,r));
   float gleam=1.-smoothstep(.14,.22,length(ip/vec2(.0088,.0100)-vec2(-.26,.30)));
   color=mix(color,vec3(1.),gleam*.94);
   float lash=smoothstep(gap*.75,gap+.0002,jEyeRest.y-center);
   color=mix(color,vec3(.035,.012,.008),lash*.86);
   color=mix(color,vec3(.055,.018,.012),smoothstep(.72,.97,jBlink));
   diffuseColor.rgb=color;
  `);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb*.91,.46);\n#include <opaque_fragment>');
 };
 eyeMaterial.customProgramCacheKey=()=>'johnny-eye-acting-203';
 // Skin ink is rendered on the sculpt itself. Existing onBeforeCompile
 // is composed, preserving the portrait's original painted features.
 const prior=skinMaterial.onBeforeCompile;
 skinMaterial.onBeforeCompile=s=>{
  prior(s);s.uniforms.jBlink=u.blink;s.uniforms.jMouth=u.mouth;
  s.fragmentShader='uniform float jBlink; uniform float jMouth;\n'+s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>');
  s.fragmentShader=s.fragmentShader.replace('float mouthY=-.078','float mouthY=-.078');
  s.fragmentShader=s.fragmentShader.replace('float seam=jfBell(q.y,mouthY,.00165)','float seam=jfBell(q.y,mouthY,.00165+jMouth*.0040)');
  s.fragmentShader=s.fragmentShader.replace('float underEye=jfBell(q.y,.006+.002*sign(q.x),.002)*jfBell(x,.048,.014)*f;',`float underEye=jfBell(q.y,.006+.002*sign(q.x),.002)*jfBell(x,.048,.014)*f;
   float lid=jfBell(q.y,.019+.0035*sign(q.x)*clamp((q.x-sign(q.x)*.042)/.0237,-1.,1.),.00155)*smoothstep(.018,.022,x)*(1.-smoothstep(.062,.068,x))*smoothstep(.66,.93,jBlink)*f;
   float cheekInk=jfBell(q.y,-.042+(x-.058)*.45,.0019)*jfBell(x,.071,.011)*f;
   float noseInk=jfBell(x,.016+.13*(q.y+.041),.0019)*jfBell(q.y,-.027,.018)*f;
   float chinInk=jfBell(q.y,-.109,.00155)*jfBell(q.x,0.,.027)*f;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.055,.035),max(cheekInk*.30,max(noseInk*.43,chinInk*.24)));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.014,.008),lid*.85);`);
 };
 skinMaterial.customProgramCacheKey=()=>'johnny-illustrated-performer-203';
 function update(dt,active=true,state={}){
  dt=clamp(Number.isFinite(dt)?dt:0,0,.08);clock.elapsed+=dt;
  if(clock.elapsed>clock.blinkAt+.15){clock.serial++;clock.blinkAt=clock.elapsed+2.35+1.95*(.5+.5*Math.sin(clock.serial*4.71));}
  const blink=active?Math.pow(Math.max(0,1-Math.abs(clock.elapsed-clock.blinkAt)/.13),.7):0;
  const exertion=clamp(state.exertion||0),interest=clamp(state.interest||0),t=clock.elapsed;
  const mood=(t%15.0);
  const smile=active?(.05+.48*bell(mood,3.7,1.35)+.25*interest)*(1-.45*exertion):0;
  const focus=active?clamp(exertion*.70+.17*interest+.40*bell(mood,10.0,1.5)):0;
  const brow=active?clamp(.10+.48*bell(mood,6.7,1.0)+interest*.21):0;
  const breath=active?(.30+.55*exertion)*(.5+.5*Math.sin(t*(2.5+exertion*2.4))):0;
  const curiosity=active?clamp(.58*bell(mood,12.0,1.1)+interest*.3):0;
  const softOpen=active?clamp(.12*breath+.38*bell(mood,6.9,.75)+exertion*.28):0;
  const next=[smile,focus,breath,brow,blink,curiosity,softOpen];
  for(let k=0;k<next.length;k++){clock.weights[k]=k===4?blink:T.MathUtils.damp(clock.weights[k],next[k],k===6?9:5,dt);if(face.morphTargetInfluences)face.morphTargetInfluences[k]=clock.weights[k]}
  const glance=active?clamp((state.headYaw||0)*1.8+Math.sin(t*.72)*.22+Math.sin(t*.25)*.14,-1,1):0;
  const elevation=active?clamp((state.headPitch||0)*-1.8+.20*Math.sin(t*.43),-1,1):0;
  u.look.value.x=T.MathUtils.damp(u.look.value.x,glance,10,dt);u.look.value.y=T.MathUtils.damp(u.look.value.y,elevation,10,dt);u.blink.value=blink;u.focus.value=clock.weights[1];u.mouth.value=clock.weights[6];
  clock.expression=!active?'hidden':blink>.55?'blink':focus>.45?'focused':curiosity>.36?'curious':brow>.32?'alert':smile>.34?'smiling':'relaxed';
 }
 return {update,metrics:()=>({expression:clock.expression,weights:Object.fromEntries(JOHNNY_EXPRESSIONS.map((n,i)=>[n,+clock.weights[i].toFixed(4)])),blink:+u.blink.value.toFixed(4),look:[+u.look.value.x.toFixed(4),+u.look.value.y.toFixed(4)]})};
}
// Quantised key-light and colored shadows keep the live material impression
// close to a printed panel instead of wax or clay. Local to Johnny's materials.
export function inkJohnnyLight(s,strength=.80,kind='skin'){
 const warm=kind==='skin'?'vec3(1.04,.94,.93)':kind==='hair'?'vec3(1.0,.82,.40)':'vec3(.73,.87,1.0)';
 const shade=kind==='skin'?'vec3(.88,.69,.74)':kind==='hair'?'vec3(.62,.40,.13)':'vec3(.39,.56,.90)';
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    float jLum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    float jIllum=dot(outgoingLight,vec3(.2126,.7152,.0722))/max(.006,jLum);
    float jBand=${kind==='skin'?'.77+.20*smoothstep(.39,.74,jIllum)+.24*smoothstep(.80,1.13,jIllum)+.25*smoothstep(1.29,1.64,jIllum)':'.48+.35*smoothstep(.60,.72,jIllum)+.46*smoothstep(1.09,1.24,jIllum)+.45*smoothstep(1.75,1.91,jIllum)'};
    vec3 jTint=mix(${shade},${warm},smoothstep(.52,1.28,jIllum));
    jTint=mix(jTint,vec3(1.0),smoothstep(1.3,2.0,jIllum));
    vec3 jPrint=diffuseColor.rgb*jBand*jTint;
    float jEdge=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),4.0);
    outgoingLight=mix(outgoingLight,jPrint,${Number(strength).toFixed(2)})*(1.-jEdge*0.24);
    #include <opaque_fragment>`);
}
