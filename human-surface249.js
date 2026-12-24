// A bound-space material detail pass for the existing civilian/Julie rigs.
// All texture coordinates originate in authored rest geometry; no extra meshes,
// per-instance canvas textures, silhouette, or skeleton changes.
const declaration = `
float ffAA249(float x){return 1.-smoothstep(.3,2.5,fwidth(x));}
float ffWeave249(vec3 p){
 float u=(p.x+p.z*.38)*520.,v=(p.y-p.z*.24)*570.;
 return sin(u)*sin(v)*ffAA249(u)*ffAA249(v);
}
float ffPores249(vec3 p){
 vec3 q=p*870.;
 float coarse=sin(q.x+sin(q.z*1.1))*sin(q.y+sin(q.z*.87));
 float fine=sin(q.x*1.71+q.z*.64)*sin(q.y*1.49-q.z*.71);
 return coarse*.66*ffAA249(q.x)*ffAA249(q.y)+fine*.34*ffAA249(q.x*1.71)*ffAA249(q.y*1.49);
}
float ffFold249(vec3 p){
 return sin(p.y*36.+sin(p.x*18.+p.z*10.)*1.8)*.55+sin(p.x*33.+p.z*24.+p.y*10.)*.45;
}
vec3 ffBump249(vec3 n,vec3 q,float h){
 vec3 sigmaX=dFdx(q),sigmaY=dFdy(q);
 vec3 r1=cross(sigmaY,n),r2=cross(n,sigmaX);
 float det=dot(sigmaX,r1);
 // Smoothly shut down on degenerate derivatives.
 float epsilon=1e-12;
 vec3 gradient=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
 return normalize(max(abs(det),epsilon)*n-gradient);
}
`;
export function detailHumanSurface249(s,coord,kind,skinMask='0.') {
 const p='ffP249',src=s.fragmentShader;
 const common=`\nvec3 ${p}=${coord};\n`;
 let color, height, rough;
 if(kind==='body'){
  color=`float ffSkin249=clamp(${skinMask},0.,1.);float ffCloth249=1.-ffSkin249;
 float ffWeaveVal249=ffWeave249(${p}),ffPoreVal249=ffPores249(${p}),ffFoldVal249=ffFold249(${p});
 diffuseColor.rgb*=1.+ffCloth249*(ffWeaveVal249*.045+ffFoldVal249*.034)+ffSkin249*ffPoreVal249*.02;`;
  height='(ffWeaveVal249*0.000065+ffFoldVal249*0.00065)*ffCloth249+ffPoreVal249*0.000018*ffSkin249';
  rough='mix(.52,.91,ffCloth249)+ffFoldVal249*.025';
 } else if(kind==='face'){
  color=`float ffPoreVal249=ffPores249(${p});
 float ffTone249=sin(${p}.x*42.+${p}.z*25.)*sin(${p}.y*38.-${p}.z*19.);
 float ffEar249=smoothstep(.07,.105,abs(${p}.x))*(1.-smoothstep(.014,.053,abs(${p}.y)));
 float ffJaw249=smoothstep(.015,.11,-${p}.y)*smoothstep(.018,.07,${p}.z)*smoothstep(.018,.079,abs(${p}.x));
 diffuseColor.rgb*=1.+ffPoreVal249*.027+ffTone249*.035;
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.99,.83,.78),ffEar249*.14);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.84,.88,.94),ffJaw249*.10);`;
  height='ffPoreVal249*0.000027';
  rough='clamp(.61-.12*exp(-pow(ffP249.x/.028,2.))*smoothstep(-.03,.08,ffP249.y)+ffPoreVal249*.04,.40,.72)';
 } else if(kind==='hair'){
  color=`float ffTheta249=atan(${p}.x,${p}.z+.018);
 float ffFlow249=ffTheta249*42.+${p}.y*104.+2.7*sin(ffTheta249*2.+${p}.y*16.);
 float ffStrand249=sin(ffFlow249*3.7+.5*sin(ffFlow249*.4))*ffAA249(ffFlow249*3.7);
 float ffLock249=sin(ffFlow249)*ffAA249(ffFlow249);
 diffuseColor.rgb*=.99+ffStrand249*.095+ffLock249*.09;`;
  height='ffStrand249*0.000035+ffLock249*0.00023';
  rough='clamp(.66+ffLock249*.09+ffStrand249*.065,.50,.82)';
 }else {
  color=`float ffWeaveVal249=ffWeave249(${p});float ffFoldVal249=ffFold249(${p});diffuseColor.rgb*=1.+ffWeaveVal249*.05+ffFoldVal249*.026;`;
  height='ffWeaveVal249*0.00008+ffFoldVal249*0.00045';
  rough='clamp(.8+ffFoldVal249*.06,.6,.92)';
 }
 s.fragmentShader=declaration+src.replace('#include <roughnessmap_fragment>',common+color+'\n#include <roughnessmap_fragment>\nroughnessFactor=clamp('+rough+',.2,1.);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=ffBump249(normal,-vViewPosition,'+height+');');
}
export function fitDetailCoordinates249(s,coord='ffRest249'){
 s.vertexShader='varying vec3 '+coord+';\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+coord+'=position;');
 s.fragmentShader='varying vec3 '+coord+';\n'+s.fragmentShader;
 return coord;
}
