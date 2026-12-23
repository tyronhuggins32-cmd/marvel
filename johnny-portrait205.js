// Original ink-and-color portrait presentation, inspired by the printed
// Annual 17 portraits. Everything is projected onto the actual sculpt;
// no floating face decals or copyrighted panel textures.
export function applyJohnnyPortrait205(s){
 s.vertexShader='varying vec3 jPortraitP; varying vec3 jPortraitN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njPortraitP=position; jPortraitN=normal;');
 s.fragmentShader=`varying vec3 jPortraitP; varying vec3 jPortraitN;
 uniform float jBlink,jMouth,jSmile,jBrow,jFocus;
 float jBell(float x,float m,float w){float t=(x-m)/w;return exp(-t*t);}
 float jInkLine(float v,float width){float aa=max(.00022,fwidth(v));return 1.-smoothstep(width-aa,width+aa,abs(v));}
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 q=jPortraitP;float x=abs(q.x),side=sign(q.x),front=smoothstep(.037,.077,q.z);
  // Preserve the hand-painted anatomical vertex palette rather than
  // flattening every cheek, nose and forehead plane to a uniform clay tint.
  // Procedural broad planes provide comic color blocking without circular blush.
  float temple=smoothstep(.059,.092,x)*smoothstep(-.018,.068,q.y);
  float cheekPlane=smoothstep(.033,.064,x)*(1.-smoothstep(.070,.091,x))*jBell(q.y,-.026,.043);
  float browShelf=jBell(q.y,.048,.020)*(1.-smoothstep(.068,.095,x));
  float chinShelf=jBell(q.y,-.113,.027)*(1.-smoothstep(.035,.079,x));
  float noseBridge=(1.-smoothstep(.012,.026,x))*jBell(q.y,-.014,.053);
  vec3 warmPaper=vec3(.96,.77,.64),warmMid=vec3(.86,.58,.45);
  vec3 printed=mix(diffuseColor.rgb,warmPaper,.24);
  printed=mix(printed,warmMid,.11*cheekPlane+.16*temple);
  printed*=1.+.055*browShelf+.035*noseBridge-.045*chinShelf;
  vec3 darkInk=vec3(.047,.016,.010),softInk=vec3(.19,.064,.043);
  float eyex=(x-.042)/.0216,et=clamp(eyex,-1.,1.);
  float eyeCenter=.019+.0024*et;
  float eyeHalf=.0074*pow(max(0.,1.-et*et),.84);
  float eyeBound=1.-smoothstep(.95,1.04,abs(eyex));
  float openHalf=eyeHalf*max(.035,1.-jBlink*.96-jFocus*.10);
  float eyeTop=eyeCenter+openHalf,eyeBottom=eyeCenter-openHalf;
  float upper=jInkLine(q.y-eyeTop,.00155)*eyeBound*front;
  float lower=jInkLine(q.y-eyeBottom,.00063)*eyeBound*front*(.8-.42*jBlink);
  float crease=jInkLine(q.y-(eyeCenter+.011+.002*et),.00075)*eyeBound*front*.50*(1.-jBlink*.82);
  // Angular brows taper at their temples, with the slightly broken inside
  // ends seen in Johnny's older comic portraits.
  float u=clamp((x-.019)/.052,0.,1.);
  float by=.043+.0095*sin(u*2.65)-.0042*u+.0021*jBrow-.002*jFocus*(1.-u);
  float bw=mix(.0036,.0010,u);
  float brow=jInkLine(q.y-by,bw)*smoothstep(.016,.020,x)*(1.-smoothstep(.069,.074,x))*front;
  printed=mix(printed,vec3(.045,.013,.006),brow*.98);
  printed=mix(printed,darkInk,max(upper*.99,max(lower*.72,crease*.74)));
  // Single directional bridge and alar shadow; not two straight painted
  // lines. Lower planes and the nostril cut carry the profile definition.
  float noseSide=jInkLine(x-(.0127+.12*(q.y+.029)+.0017*sin((q.y+.029)*80.)),.00075)*jBell(q.y,-.026,.015)*front;
  float oneSide=side<0.?1.:.23;
  float alar=jInkLine(q.y-(-.039+.30*(x-.0148)),.0009)*jBell(x,.0148,.0052)*front;
  float nostril=jBell(x,.0127,.0048)*jBell(q.y,-.0445-.22*(x-.0127),.0018)*front;
  float noseShadow=max(noseSide*oneSide*.80,alar*.77);
  float bridgePlane=smoothstep(.008,.012,x)*(1.-smoothstep(.021,.025,x))*smoothstep(-.038,-.026,q.y)*(1.-smoothstep(.000,.012,q.y))*front*step(q.x,0.);
  printed=mix(printed,vec3(.48,.21,.13),bridgePlane*.38);
  printed=mix(printed,darkInk,noseShadow*.84);
  printed=mix(printed,darkInk,nostril*.91);
  // Crisp mouth corners, a curved lip seam and small chin stroke.
  float mu=clamp(x/.039,0.,1.);
  float mouthY=-.078+(.002+.009*jSmile)*mu*mu+.0013*clamp(q.x/.039,-1.,1.);
  float mouthWin=1.-smoothstep(.033,.039,x);
  float seam=jInkLine(q.y-mouthY,.0009+.0033*jMouth)*mouthWin*front;
  float lip=jBell(q.y,mouthY,.006)*jBell(q.x,0.,.035)*front;
  float corner=jBell(x,.036,.0029)*jBell(q.y,mouthY,.0027)*front;
  float chin=jInkLine(q.y+.102,.00073)*jBell(q.x,0.,.021)*front;
  printed=mix(printed,vec3(.57,.24,.17),lip*.21);
  printed=mix(printed,darkInk,max(seam*.92,corner*.69));
  printed=mix(printed,softInk,chin*.45);
  // Short cheek contour ends under the cheekbone, deliberately asymmetric
  // and angular rather than applying a stippled rouge spot.
  float cheek=jInkLine(q.y-(-.038-.46*(x-.065)),.00100)*jBell(x,.070,.011)*front;
  float jaw=jInkLine(q.y-(-.096+.48*(x-.054)),.00085)*jBell(x,.065,.014)*front;
  float cheekWeight=side<0.?.82:.38;
  printed=mix(printed,softInk,max(cheek*.80,jaw*.68)*cheekWeight);
  // Sparse short contour hatches on the far cheek/temple under the ink
  // shadow, rather than covering the skin in generic screen noise.
  float hatchRegion=smoothstep(.060,.070,x)*(1.-smoothstep(.082,.091,x))*jBell(q.y,-.060,.024)*front*step(0.,q.x);
  float hatch=1.-smoothstep(.075,.18,abs(fract((q.y+.62*x)*170.)-.5));
  printed=mix(printed,softInk,hatch*hatchRegion*.30);

  // Outer ear silhouette and inner fold follow the side planes. Only the
  // exposed lateral ear skin receives these narrow strokes.
  float ear=smoothstep(.099,.103,x)*(1.-smoothstep(.117,.123,x));
  vec2 ep=vec2((q.y+.010)/.041,(q.z+.008+.15*(q.y+.010)-.0025*jBell(q.y,-.031,.013))/.0168);
  float er=length(ep);
  float helix=jInkLine(er-.71,.032)*ear*(1.-smoothstep(.40,.76,ep.y))*smoothstep(-.98,-.67,ep.x);
  float concha=(1.-smoothstep(.30,.40,length(vec2(ep.x+.13,(ep.y-.07)*.92))))*ear;
  float antihelix=jInkLine(er-.47,.034)*ear*smoothstep(-.10,.20,ep.y)*(1.-smoothstep(.38,.70,ep.x))*smoothstep(-.60,-.30,ep.x);
  float tragus=jBell(ep.x,-.07,.19)*jInkLine(ep.y-.43,.053)*ear;
  printed=mix(printed,vec3(.52,.23,.15),concha*.72);
  printed=mix(printed,softInk,max(helix*.72,max(antihelix*.74,tragus*.62)));
  diffuseColor.rgb=printed;
 `);
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  // Flat comic color, with a deliberate broad shadow on the far temple
  // and side of the jaw instead of contour-following circular light spots.
  // The actual scene contributes a small amount of shading so the head is
  // still lit by its environment while remaining readable in profile.
  vec3 nLocal=normalize(jPortraitN);vec3 r=jPortraitP;
  float sidePlane=smoothstep(.038,.081,r.x);
  float oppositePlane=smoothstep(.072,.098,-r.x)*.38;
  float underJaw=(1.-smoothstep(-.145,-.102,r.y))*(1.-smoothstep(.055,.083,r.z));
  float backPlane=1.-smoothstep(-.080,.008,r.z);
  float shadow=max(max(sidePlane,oppositePlane),max(underJaw,backPlane*.71));
  shadow*=.78+.22*smoothstep(-.15,.12,-nLocal.y);
  // Three readable light bands preserve sculpted cheek, eye-socket and
  // jaw depth. Replace the old 91% flat poster override that made the
  // rendered mesh resemble wax and removed normal-based facial relief.
  vec3 grade=mix(vec3(1.06,1.01,.97),vec3(.73,.59,.56),shadow*.72);
  vec3 poster=diffuseColor.rgb*grade;
  vec3 ns=normalize(normal);
  vec3 viewDir=normalize(vViewPosition);
  float lit=clamp(dot(ns,normalize(vec3(-.36,.52,.77)))*.5+.5,0.,1.);
  float midBand=smoothstep(.24,.34,lit);
  float highBand=smoothstep(.69,.77,lit);
  poster*=.80+.23*midBand+.17*highBand;
  float viewEdge=abs(dot(ns,viewDir));
  float faceInner=smoothstep(.045,.08,r.z)*(1.-smoothstep(.047,.074,abs(r.x)));
  float contour=(1.-smoothstep(.05,.16,viewEdge))*.83*(1.-.85*faceInner);
  // Keep the scene's actual lighting as an input instead of overwriting it.
  outgoingLight=mix(outgoingLight,poster,.69);
  outgoingLight=mix(outgoingLight,vec3(.067,.025,.017),contour);
  #include <opaque_fragment>`);
}
