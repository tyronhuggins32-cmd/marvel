// Annual #17 p.22 portraits: overhanging, slate-like brow, narrow blue
// eyes cut into black sockets, broad angular cheeks, an expressive mouth
// with the white tooth line only when visible. Retain the original head
// envelope and rock atlas. All acting is visual; the simulation is unchanged.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const g=(v,c,w)=>Math.exp(-(((v-c)/w)**2));
const sm=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const pulse=(t,from,to,fade=.55)=>sm(from,from+fade,t)*(1-sm(to-fade,to,t));
export const BEN_FACE_EXPRESSIONS=['smile','concern','browLift','focus','breath','speak','blink'];
export function makeBenFaceMorphs(T,geo){
 const p=geo.attributes.position,arrays=BEN_FACE_EXPRESSIONS.map(()=>new Float32Array(p.count*3));
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x),front=sm(.04,.14,z);
  const brow=g(y,.039,.041)*g(a,.122,.116)*front,inner=g(a,.068,.06)*brow,outer=g(a,.181,.067)*brow;
  const socket=g(y,-.020,.043)*g(a,.116,.071)*front;
  const cheek=g(y,-.105,.045)*g(a,.158,.079)*front,corner=g(y,-.161,.039)*g(a,.123,.067)*front;
  const jaw=g(y,-.20,.033)*g(x,0,.162)*front;
  const lip=g(y,-.157,.019)*g(x,0,.115)*front,chin=g(y,-.214,.029)*g(x,0,.10)*front;
  const put=(m,dx,dy,dz)=>{const o=i*3;arrays[m][o]=dx;arrays[m][o+1]=dy;arrays[m][o+2]=dz};
  // The large cheek plates rise under the eyes in a broad, lopsided grin;
  // separate chin and lip volumes give the mouth mobility without changing
  // the characteristic circumference of the head.
  put(0,Math.sign(x)*corner*.010,corner*.015+cheek*.009,cheek*.007+lip*.003);
  put(1,-Math.sign(x)*corner*.004,-corner*.010+inner*.006,cheek*.004+lip*.004);
  put(2,0,brow*.012+outer*.006,-brow*.004);
  put(3,-Math.sign(x)*inner*.005,-inner*.010-outer*.004,brow*.013+socket*.003);
  put(4,0,-jaw*.003,chin*.002+lip*.002);
  put(5,0,-jaw*.017-lip*.003,-lip*.010+chin*.003);
  put(6,0,-brow*.004,socket*.009);
 }
 geo.morphAttributes.position=arrays.map((data,i)=>{const a=new T.BufferAttribute(data,3);a.name=BEN_FACE_EXPRESSIONS[i];return a});
 // Bake differential normals for each target so the physical stone plates
 // catch light as they move, rather than merely changing the face silhouette.
 if(!geo.attributes.normal)geo.computeVertexNormals();
 const baseN=geo.attributes.normal;
 geo.morphAttributes.normal=arrays.map((delta,k)=>{
  const tmp=new T.BufferGeometry(),positions=new Float32Array(p.array.length);
  for(let i=0;i<positions.length;i++)positions[i]=p.array[i]+delta[i];
  tmp.setAttribute('position',new T.BufferAttribute(positions,3));if(geo.index)tmp.setIndex(geo.index);tmp.computeVertexNormals();
  const n=tmp.attributes.normal.array,result=new Float32Array(n.length);
  for(let i=0;i<n.length;i++)result[i]=n[i]-baseN.array[i];
  const attr=new T.BufferAttribute(result,3);attr.name=BEN_FACE_EXPRESSIONS[k];tmp.dispose();return attr;
 });
 geo.morphTargetsRelative=true;
}
export function createBenFace204(T,{head,face,stone}){
 makeBenFaceMorphs(T,face.geometry);face.updateMorphTargets();face.name="Ben's expressive comic stone face";face.userData.sculptedSurface=true;
 const u={blink:{value:0},look:{value:new T.Vector2()},smile:{value:0},concern:{value:0},brow:{value:0},focus:{value:0},mouth:{value:0},talk:{value:0}};
 face.material=stone.clone();face.material.name="Annual 17 expressive stone portrait";
 const mat=face.material,prior=mat.onBeforeCompile;
 mat.onBeforeCompile=s=>{
  if(prior)prior.call(mat,s);
  for(const [k,v] of Object.entries(u))s.uniforms['benF_'+k]=v;
  s.vertexShader='varying vec3 benF_rest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbenF_rest=position;');
  s.fragmentShader=`varying vec3 benF_rest;
uniform float benF_blink,benF_smile,benF_concern,benF_brow,benF_focus,benF_mouth,benF_talk;
uniform vec2 benF_look;
float benF_bell(float v,float c,float w){float t=(v-c)/w;return exp(-t*t);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 qBen=benF_rest;float axBen=abs(qBen.x),sideBen=sign(qBen.x);
   float frontBen=smoothstep(.065,.145,qBen.z);
   vec3 benInk=vec3(.024,.011,.004),benTooth=vec3(.86,.82,.68),benWhite=vec3(.91,.91,.79),benIris=vec3(.046,.17,.29);
   vec3 benPrinted=diffuseColor.rgb;float benGraphic=0.;
   // Lower contrast along the bridge's central printed crack; retain
   // the surrounding distinct slabs and shallow seam relief.
   float bridgeBen=benF_bell(axBen,0.,.021)*benF_bell(qBen.y,-.062,.042)*frontBen;
   float seamBen=1.-smoothstep(.035,.23,dot(benPrinted,vec3(.2126,.7152,.0722)));
   benPrinted=mix(benPrinted,vec3(.68,.23,.031),bridgeBen*seamBen*.56);
   // Shadow that reads like the classic black comic brow. The eyelid is
   // fitted to the stone, not a hovering ball, and actually occludes iris.
   float exBen=(axBen-.117)/.071;
   float archBen=pow(max(0.,1.-exBen*exBen),.72);
   float eyeYBen=-.022+.009*exBen+.010*benF_brow+(.011*exBen-.003)*benF_focus;
   float broadBen=.026*archBen,lowerSocketBen=.017*archBen;
   float socketBen=smoothstep(eyeYBen-lowerSocketBen-.002,eyeYBen-lowerSocketBen+.001,qBen.y)*(1.-smoothstep(eyeYBen+broadBen-.001,eyeYBen+broadBen+.002,qBen.y))*(1.-smoothstep(.94,1.00,abs(exBen)))*frontBen;
   float lidCoverBen=smoothstep(.15,.92,benF_blink)*(1.-smoothstep(eyeYBen+.004,eyeYBen+.014,qBen.y));
   float inkSocketBen=socketBen*(1.-.92*lidCoverBen);
   benPrinted=mix(benPrinted,benInk,inkSocketBen*.98);benGraphic=max(benGraphic,inkSocketBen*.44);
   // The pointed black overhang deepens under the arch and leaves a
   // distinct cream sclera wedge rather than the previous spherical eye.
   float wxBen=(axBen-.115)/.039;
   float wedgeBen=pow(max(0.,1.-wxBen*wxBen),.77);
   float gapBen=.0105*wedgeBen*max(.025,1.-benF_blink*.96-benF_focus*.28+benF_brow*.16);
   float whiteYBen=eyeYBen-.006+.003*wxBen;
   float lightEyeBen=(1.-smoothstep(max(0.,gapBen-.0013),gapBen+.0005,abs(qBen.y-whiteYBen)))*(1.-smoothstep(.91,1.,abs(wxBen)))*frontBen;
   lightEyeBen*=1.-smoothstep(.76,.98,benF_blink);
   vec2 ipBen=vec2(qBen.x-sideBen*.115-benF_look.x*.012,qBen.y-eyeYBen+.006-benF_look.y*.0042);
   float irisBen=length(ipBen/vec2(.0113,.0117));
   vec3 whiteBen=mix(benWhite,vec3(.025,.051,.080),1.-smoothstep(.91,1.0,irisBen));
   whiteBen=mix(whiteBen,benIris,1.-smoothstep(.72,.82,irisBen));
   whiteBen=mix(whiteBen,vec3(.007,.010,.012),1.-smoothstep(.35,.43,irisBen));
   float gleamBen=1.-smoothstep(.145,.24,length(ipBen/vec2(.0113,.0117)-vec2(-.24,.28)));
   whiteBen=mix(whiteBen,vec3(1.),gleamBen*.85);
   benPrinted=mix(benPrinted,whiteBen,lightEyeBen);benGraphic=max(benGraphic,lightEyeBen*.58);
   // Thin inlaid eyelid crease and lower shadow: always attached to this
   // surface, moving continuously with the mood and blink.
   float lidBen=benF_bell(qBen.y,whiteYBen+gapBen+.0018,.0019+.0012*benF_blink)*wedgeBen*frontBen;
   benPrinted=mix(benPrinted,benInk,lidBen*.76);benGraphic=max(benGraphic,lidBen*.32);
   float noseBen=benF_bell(axBen,.039+.24*abs(qBen.y+.060),.0040)*benF_bell(qBen.y,-.070,.026)*frontBen;
   benPrinted=mix(benPrinted,benInk,noseBen*.50);
   // Dynamic curved cavity. Angular corners, a sculpted raised chin, teeth
   // and a hint of lower inner lip recall the page 22 speech expressions.
   float mouthXBen=qBen.x/(.133+.010*benF_smile);
   float mouthArchBen=pow(max(0.,1.-mouthXBen*mouthXBen),.82);
   float curveBen=mouthXBen*mouthXBen;
   float yMidBen=-.164+(.032*benF_smile-.025*benF_concern)*curveBen+.005*benF_talk;
   float upperBen=yMidBen+mouthArchBen*(.0035+.017*benF_mouth);
   float lowerBen=yMidBen-mouthArchBen*(.0040+.023*benF_mouth);
   float mouthBen=smoothstep(lowerBen-.0012,lowerBen+.0013,qBen.y)*(1.-smoothstep(upperBen-.0005,upperBen+.0015,qBen.y))*(1.-smoothstep(.945,1.,abs(mouthXBen)))*frontBen;
   float gapMouthBen=max(.002,upperBen-lowerBen);
   float toothBen=smoothstep(upperBen-gapMouthBen*.42-.001,upperBen-gapMouthBen*.42+.001,qBen.y)*(1.-smoothstep(upperBen-.003,upperBen-.0005,qBen.y))*(1.-smoothstep(.77,.94,abs(mouthXBen)))*smoothstep(.07,.25,benF_mouth);
   float innerLipBen=(1.-smoothstep(lowerBen+gapMouthBen*.25,lowerBen+gapMouthBen*.47,qBen.y))*mouthArchBen*smoothstep(.24,.5,benF_mouth);
   vec3 mouthColorBen=mix(vec3(.039,.007,.008),vec3(.23,.029,.020),innerLipBen*.84);
   mouthColorBen=mix(mouthColorBen,benTooth,toothBen*.99);
   benPrinted=mix(benPrinted,mouthColorBen,mouthBen);benGraphic=max(benGraphic,mouthBen*.67);
   float lowerInkBen=benF_bell(qBen.y,lowerBen-.006,.0026)*mouthArchBen*frontBen;
   float cornerInkBen=benF_bell(axBen,.129,.014)*benF_bell(qBen.y,yMidBen,.008)*frontBen;
   benPrinted=mix(benPrinted,benInk,max(lowerInkBen*.40,cornerInkBen*.69));
   diffuseColor.rgb=benPrinted;
  `);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,benPrinted*.82,benGraphic);\n#include <opaque_fragment>');
 };
 mat.customProgramCacheKey=()=> 'ben-comic-face-204';
 mat.needsUpdate=true;
 const weights=Array(7).fill(0),eyeState=[0,0];
 let time=0,blinkAt=2.4,blinkIndex=0,expression='relaxed',mouth=.10;
 // Authored idle performance: apprehension -> a genuine grin -> scanning
 // the room -> brief speaking syllables -> pensive frown -> recovery.
 const blinkGaps=[3.7,2.8,4.1,3.2,4.0,2.6,3.5];
 function update(dt,{active=true,effort=0,alert=0,headYaw=head.rotation.y,headPitch=head.rotation.x,speaking=0}={}){
  dt=clamp(Number.isFinite(dt)?dt:0,0,.12);if(!active)return;
  time+=dt;const phase=time%15.6;
  const effortLevel=clamp(.75*effort+.25*alert),alertLevel=clamp(alert);
  const calm=1-clamp(effortLevel*.88+alertLevel*.52);
  while(time>blinkAt+.18){blinkAt+=blinkGaps[(blinkIndex++)%blinkGaps.length]}
  const blink=1-sm(.016,.14,Math.abs(time-blinkAt));
  const smile=pulse(phase,2.2,5.1,.9)*calm;
  const concern=(pulse(phase,10.9,13.3,.68)*.75+.38*alertLevel)*(1-.3*smile);
  const brow=(.72*pulse(phase,5.6,8.2,.65)+.42*pulse(phase,9.0,10.4,.36)+.30*alertLevel)*calm;
  const focus=clamp(effortLevel*.80+alertLevel*.38+.28*pulse(phase,12.4,14.8,.7));
  const breath=.25+.25*Math.sin(time*2.3);
  const mutter=pulse(phase,8.1,10.5,.24)*(.25+.65*(.5+.5*Math.sin(phase*13.9+Math.sin(phase*7.1)*.7)));
  const talk=clamp(Math.max(speaking,mutter*.85*calm)+effortLevel*.19);
  const targets=[smile,concern,brow,focus,breath,talk,blink];
  for(let i=0;i<targets.length;i++)weights[i]=i===6?targets[i]:T.MathUtils.damp(weights[i],clamp(targets[i]),i===5?16:6.5,dt);
  const morph=face.morphTargetInfluences;
  for(let i=0;i<weights.length;i++)morph[i]=weights[i];
  const sx=clamp(.67*Math.sin(time*.81)+.15*Math.sin(time*2.11)+.35*Math.sin(headYaw||0),-1,1);
  const sy=clamp(.49*Math.sin(time*.57+.8)+.14*Math.sin(time*1.99)-(headPitch||0)*.6,-1,1);
  u.look.value.x=T.MathUtils.damp(u.look.value.x,sx,7.5,dt);u.look.value.y=T.MathUtils.damp(u.look.value.y,sy,7.5,dt);
  mouth=T.MathUtils.damp(mouth,clamp(.09+weights[0]*.39+weights[5]*.75+weights[4]*.035+effortLevel*.22),12,dt);
  u.blink.value=weights[6];u.smile.value=weights[0];u.concern.value=weights[1];u.brow.value=weights[2];u.focus.value=weights[3];u.mouth.value=mouth;u.talk.value=weights[5];
  eyeState[0]=weights[3];eyeState[1]=weights[6];
  expression=blink>.64?'blink':weights[3]>.46?'focused':weights[5]>.33?'speaking':weights[0]>.32?'smiling':weights[2]>.32?'curious':weights[1]>.35?'concerned':'relaxed';
 }
 function metrics(){return {expression,time,weights:Object.fromEntries(BEN_FACE_EXPRESSIONS.map((k,i)=>[k,weights[i]])),mouthOpening:mouth,look:u.look.value.toArray(),blink:u.blink.value,faceVertices:face.geometry.attributes.position.count,independent:true};}
 return {update,metrics,eyeState};
}
