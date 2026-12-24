// Actual anatomical surface: physically lit skin, warm/cool pigmentation and
// subtle skin texture; no flat painted facial landmark replacement.
export function applyJohnnyAnatomySkin229(s){
 s.vertexShader='varying vec3 jPhysP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njPhysP=position;');
 s.fragmentShader='varying vec3 jPhysP; uniform float jBlink,jMouth,jSmile,jBrow,jFocus;\nfloat jb(float t,float m,float w){return exp(-pow((t-m)/w,2.));}\nfloat jnoise(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\n'+s.fragmentShader.replace('#include <color_fragment>',[
 '#include <color_fragment>',
 'vec3 p=jPhysP;float x=abs(p.x),fr=smoothstep(.045,.081,p.z);',
 'float warm=jb(x,.060,.023)*jb(p.y,-.015,.030)*fr;',
 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.67,.35,.25),warm*.12);',
 'float micro=jnoise(floor(p*2200.));float poreFade=1.-smoothstep(.9,2.5,length(fwidth(p*2200.)));',
 'diffuseColor.rgb*=1.+(micro-.5)*.055*poreFade;',
 'float u=clamp((x-.018)/.051,0.,1.);',
 'float by=.042+.0082*sin(u*2.77)-.005*u+.002*jBrow-.002*jFocus*(1.-u);',
 'float bw=mix(.0032,.00085,u);',
 'float brow=(1.-smoothstep(bw*.72,bw+max(.00035,fwidth(p.y)),abs(p.y-by)))*smoothstep(.015,.019,x)*(1.-smoothstep(.067,.071,x))*fr;',
 'float strand=.90+.10*sin(x*2210.+p.y*710.);',
 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.105,.045),brow*strand*.94);'].join('\n'));
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','vec3 N=normalize(normal);float edge=pow(1.-clamp(abs(dot(N,normalize(vViewPosition))),0.,1.),4.);outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.025,.970,.95),.30)*(1.-.18*edge);\n#include <opaque_fragment>');
}
export function applyJohnnyAnatomyEyes229(s,u){
 s.uniforms.jBlink=u.blink;s.uniforms.jLook=u.look;s.uniforms.jFocus=u.focus;
 s.vertexShader='varying vec3 jEyeP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njEyeP=position;');
 s.fragmentShader='varying vec3 jEyeP;uniform float jBlink,jFocus;uniform vec2 jLook;\n'+s.fragmentShader.replace('#include <color_fragment>',[
 '#include <color_fragment>',
 'vec3 p=jEyeP;float side=sign(p.x);vec3 center=vec3(side*.03781,.01959,.0763);',
 'vec3 eyeDir=normalize((p-center)/vec3(.0191,.0181,.0164));',
 'vec2 pupilCenter=vec2(jLook.x*.20,jLook.y*.13);vec2 uv=(eyeDir.xy-pupilCenter)/vec2(.44,.44);float r=length(uv);',
 'vec3 sclera=mix(vec3(.92,.88,.81),vec3(.62,.26,.20),smoothstep(.66,.99,abs(eyeDir.x))*.18);',
 'vec3 iris=vec3(.10,.22,.34);float stripes=.5+.5*sin(atan(uv.y,uv.x)*33.+r*13.);iris*=.68+.40*stripes;',
 'iris=mix(iris,vec3(.045,.09,.14),smoothstep(.74,.98,r));',
 'vec3 rgb=mix(sclera,iris,(1.-smoothstep(.93,1.05,r))*smoothstep(.25,.5,eyeDir.z));',
 'rgb=mix(rgb,vec3(.006,.009,.012),(1.-smoothstep(.35,.44,r))*smoothstep(.25,.5,eyeDir.z));',
 'float eyelid=smoothstep(-.0003,.0010,abs(p.y-.0196)-.0085*(1.-jBlink*.95));',
 'rgb=mix(rgb,vec3(.73,.47,.33),smoothstep(.45,.93,jBlink)*eyelid);diffuseColor.rgb=rgb;'].join('\n'));
}
