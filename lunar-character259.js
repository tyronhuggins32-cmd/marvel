import {refineNpcSurfaces267,applyNpcMaterial267} from './npc-fidelity267.js?v=267';
// Annual 18 prologue cast. Reference-led original apparel and alien morphs,
// using the existing project-licensed connected MakeHuman anatomical rigs.
// No behavior, damage, weapon, target or movement physics logic.
import {createCivilian249} from './civilian-cast249.js?v=267';
import {createPerformance,poseCivilian} from './motion-quality.js?v=215';
import {reducedHeadGeometry252} from './npc-head-lod252.js?v=252';

export const LUNAR_CHARACTERS259=Object.freeze({
 watcher:Object.freeze({name:'Uatu the Watcher',role:3,skin:0xd9b999,hair:0x302926,shirt:0x1475a1,pants:0x244c79,w:1.25,h:1.29}),
 kree:Object.freeze({name:'Colonel Bel-Dann',role:0,skin:0xd5a17c,hair:0x1d466a,shirt:0x1889c6,pants:0xe7edf1,w:1.10,h:1.09}),
 skrull:Object.freeze({name:'Warlord Raksor',role:0,skin:0x83af39,hair:0x33451d,shirt:0x9d216e,pants:0x8d1b68,w:1.13,h:1.06}),
 wolverine:Object.freeze({name:'Wolverine',role:0,skin:0xd2a078,hair:0x242128,shirt:0xe6b827,pants:0xe6ba2c,w:1.10,h:.91})
});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),g=(x,c,r)=>Math.exp(-(((x-c)/r)**2));
const rgb=(T,c)=>{const a=new T.Color(c);return 'vec3('+[a.r,a.g,a.b].map(v=>v.toFixed(6)).join(',')+')';};
function material(T,name,color,rough=.7,metal=0){const m=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal});m.name=name;return m;}
function mesh(T,p,geo,mat,name){const q=new T.Mesh(geo,mat);q.name=name;q.castShadow=q.receiveShadow=true;p.add(q);return q;}
function tube(T,p,pts,r,m,name,n=20){return mesh(T,p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),n,r,7,false),m,name);}
function geom(T,p,ix,uv=null){const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(p,3));if(uv)m.setAttribute('uv',new T.Float32BufferAttribute(uv,2));m.setIndex(ix);m.computeVertexNormals();m.computeBoundingSphere();return m;}
function grid(T,n,k,f){const p=[],ix=[],uv=[];for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){p.push(...f(i/n,j/k));uv.push(i/n,j/k);}for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j,b=a+k+1;ix.push(a,b,a+1,b,b+1,a+1);}return geom(T,p,ix,uv);}
function rings(T,sections,n=64){return grid(T,sections.length-1,n,(u,v)=>{const a=sections[Math.round(u*(sections.length-1))],ang=v*Math.PI*2;return [a[3]+Math.sin(ang)*a[1],a[0],a[4]+Math.cos(ang)*a[2]];});}
function inkCloth(T,name,color,rough=.78){
 const m=material(T,name,color,rough);m.side=T.DoubleSide;
 m.onBeforeCompile=s=>{s.vertexShader='varying vec3 lcloth;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlcloth=position;');s.fragmentShader='varying vec3 lcloth;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float weave=sin(lcloth.x*1180.+lcloth.z*514.)*sin(lcloth.y*1130.-lcloth.z*318.);diffuseColor.rgb*=1.+.028*weave*(1.-smoothstep(.7,3.,fwidth(lcloth.y*1100.)));
 `);};m.customProgramCacheKey=()=>name;return m;
}
function bodyArtMaterial(T,id,kind,spec){
 const m=material(T,id+' '+kind+' fitted original wardrobe',0xffffff,kind==='skin'?.66:.81,0);
 const skin=rgb(T,spec.skin),blue=rgb(T,0x147ebc),darkBlue=rgb(T,0x174972),white=rgb(T,0xedf0ea),magenta=rgb(T,0xa02976),plum=rgb(T,0x531e53),yellow=rgb(T,0xf2c82b),black=rgb(T,0x202331),red=rgb(T,0xb72a31);
 const arm=kind==='skin'||kind==='shirt'?'float arm=smoothstep(.13,.74,armW);float along=(1.36-p.y)*.882+max(0.,x-.196)*.471;':'float arm=0.;float along=0.;';
 let body='';
 if(id==='kree'){
  if(kind==='shirt')body=`float shoulder=smoothstep(1.245,1.274,p.y);float star=float(p.y>1.17+.48*x&&x<.044+.04*(1.32-p.y));float armBand=smoothstep(.285,.303,along);vec3 torso=mix(${white},${blue},max(shoulder,star));vec3 armColor=mix(p.x<0.? ${skin}:${white},${blue},armBand);armColor=mix(armColor,${blue},1.-smoothstep(.068,.082,along));col=mix(torso,armColor,arm);float seam=L(along-.302,.003)*arm;col*=1.-.19*seam;`;
  if(kind==='skin')body=`col=mix(${skin},${blue},smoothstep(.236,.255,along)*arm);col=mix(col,${blue},(1.-arm)*smoothstep(1.39,1.42,p.y));`;
  if(kind==='pants')body=`col=mix(${blue},${white},smoothstep(.355,.385,p.y));float seam=L(x-.102,.0035)*smoothstep(.425,.5,p.y)*front;col*=1.-.12*seam;`;
  if(kind==='boots')body=`col=${blue};`;
 }else if(id==='skrull'){
  body=`col=${magenta};float panel=L(x-(.085+.13*(p.y-1.09)),.024)*smoothstep(1.0,1.12,p.y)*front*(1.-arm);float sides=smoothstep(.133,.18,x)*(1.-arm)*smoothstep(.98,1.14,p.y);col=mix(col,${plum},clamp(panel*.64+sides*.30,0.,.68));`;
  if(kind==='skin')body=`col=mix(${skin},${magenta},arm*smoothstep(.22,.24,along));col=mix(col,${plum},arm*.20);`;
  if(kind==='pants'||kind==='boots')body=`col=${magenta};float boot=smoothstep(.24,.32,p.y);col=mix(${plum}*.87,col,boot*.65);col*=1.-.10*L(x-.105,.005)*front;`;
 }else if(id==='watcher'){
  if(kind==='shirt')body=`col=mix(${blue},${darkBlue},L(x,.11)*.18);float flesh=arm*smoothstep(.065,.09,along);col=mix(col,${skin},flesh);col=mix(col,${darkBlue},(1.-arm)*L(p.y-1.405,.025)*.7);`;
  if(kind==='skin')body=`col=${skin};float sleeve=arm*smoothstep(.32,.39,along)*step(0.,p.x);col=mix(col,${white},sleeve);`;
  if(kind==='pants')body=`col=mix(${white},${blue},smoothstep(.415,.49,p.y));`;
  if(kind==='boots')body=`col=${white};`;
 }else{
  if(kind==='shirt')body=`float stripe1=L(p.y-(1.29-.65*x),.030)*smoothstep(.065,.10,x);float stripe2=L(p.y-(1.135-.65*x),.021)*smoothstep(.056,.085,x);float stripe3=L(p.y-(1.03-.6*x),.017)*smoothstep(.072,.10,x);vec3 torso=mix(${yellow},${black},max(max(stripe1,stripe2),stripe3));vec3 sleeve=mix(${skin},${blue},max(1.-smoothstep(.06,.08,along),smoothstep(.27,.30,along)));col=mix(torso,sleeve,arm);`;
  if(kind==='skin')body=`col=mix(${skin},${blue},arm*smoothstep(.27,.30,along));`;
  if(kind==='pants')body=`col=mix(${blue},${yellow},smoothstep(.33,.37,p.y));col=mix(col,${blue},smoothstep(.72+.39*x,.75+.39*x,p.y));col=mix(col,${black},L(x-.153,.012)*smoothstep(.34,.39,p.y)*(1.-smoothstep(.71,.78,p.y)));`;
  if(kind==='boots')body=`col=${blue};`;
 }
 const v='varying vec3 lcpos; varying float armW;\n';
 m.onBeforeCompile=s=>{
  s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 lcpos=position;vec4 ai=step(vec4(1.5),skinIndex)*(1.-step(vec4(5.5),skinIndex));armW=dot(ai,skinWeight);`);
  s.fragmentShader=v+'float L(float d,float w){return 1.-smoothstep(w,w+.005,abs(d));}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=lcpos;float x=abs(p.x),front=smoothstep(.025,.085,p.z);vec3 col=vec3(.36); ${arm} ${body}
 float weave=sin(p.x*1250.+p.z*671.)*sin(p.y*1230.-p.z*540.);float fade=1.-smoothstep(.7,3.1,length(fwidth(p*1000.)));col*=1.+.023*weave*fade;float chestline=L(p.y-(1.235-.045*cos(x*19.)),.008)*front*(1.-arm);float pectoral=exp(-pow((x-.093)/.080,2.))*exp(-pow((p.y-1.276)/.085,2.))*front*(1.-arm);float absLine=exp(-pow(x/.012,2.))*exp(-pow((p.y-1.10)/.11,2.))*front*(1.-arm);col*=1.-.105*chestline+.034*pectoral-.043*absLine;
 ${kind==='boots'?'col*=1.-.48*(1.-smoothstep(.025,.047,p.y));':''}
 diffuseColor.rgb=col;`);
 };
 m.customProgramCacheKey=()=>`lunar259-${id}-${kind}`;return m;
}
function tailoredGeometry(T,source,id){
 if(id==='watcher')return source;
 const geo=source.clone(),p=geo.attributes.position,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=0;
  for(let k=0;k<4;k++){const j=si.array[i*4+k];if(j>=2&&j<=5)a+=sw.array[i*4+k];}
  const arm=clamp(a),body=1-arm,waist=g(y,.985,.17),chest=g(y,1.265,.13),hip=g(y,.84,.12);
  x*=1+body*(-.07*waist-.035*hip+.018*chest);z*=1+body*(-.055*waist+.05*chest);
  const fr=clamp(z/.085),pec=g(Math.abs(x),.098,.075)*g(y,1.265,.062)*fr*body,abs=g(Math.abs(x),.043,.035)*g(y,1.105,.084)*fr*body;
  z+=.009*pec+.004*abs*(.7+.3*Math.cos((y-1.1)*70));
  const along=(1.36-y)*.882+Math.max(0,Math.abs(x)-.196)*.471;
  z+=Math.sign(z)*arm*(.008*g(along,.150,.086)+.005*g(along,.365,.055))*clamp(Math.abs(z)/.055);
  p.setXYZ(i,x,y,z);
 }
 p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();return geo;
}
function skinGeometry(T,rig,id){
 const old=rig.face.geometry,g0=old.clone(),p=g0.attributes.position;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(id==='watcher'){
   const crown=clamp((y-.005)/.16),a=crown*crown,bulge=g(y,.104,.060);x*=1+.22*bulge;z*=1+.13*bulge;y+=.023*a;
   const cheek=Math.abs(x);z-=.006*g(cheek,.071,.027)*g(y,-.032,.044)*clamp(z/.10);
  }else if(id==='skrull'){
   const front=clamp((z-.025)/.064),jaw=g(y,-.093,.037),brow=g(Math.abs(x),.043,.032)*g(y,.047,.017),cheek=g(Math.abs(x),.066,.018)*g(y,-.029,.032);x*=1+.18*jaw+.08*cheek;
   const flutes=g(y,-.110,.024)*g(x,0,.078);z+=front*(.011*jaw+.0075*flutes*Math.cos(x*149.)+.011*brow-.008*cheek);
   y-=.022*jaw*g(x,0,.071)+.005*brow*front;
  }else if(id==='kree'){
   x*=1+.033*g(y,-.077,.054);z+=.008*g(y,-.087,.041)*g(x,0,.041)*clamp(z/.07);y-=.010*g(y,-.113,.020)*g(x,0,.035);
  }
  p.setXYZ(i,x,y,z);
 }
 p.needsUpdate=true;g0.computeVertexNormals();const normal=g0.attributes.normal,sums=new Map(),keys=[];for(let i=0;i<p.count;i++){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e6)).join(',');keys.push(key);const q=sums.get(key)||new T.Vector3();q.x+=normal.getX(i);q.y+=normal.getY(i);q.z+=normal.getZ(i);sums.set(key,q);}for(const q of sums.values())q.normalize();for(let i=0;i<p.count;i++){const q=sums.get(keys[i]);normal.setXYZ(i,q.x,q.y,q.z);}normal.needsUpdate=true;g0.computeBoundingBox();g0.computeBoundingSphere();rig.face.geometry=g0;return g0;
}
function faceSkin(T,id,spec){
 const m=material(T,id+' sculpt skin and pigmentation',spec.skin,.64);m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 lp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlp=position;');
  const green=id==='skrull'?`float chin=G(y,-.119,.033)*front*G(x,0.,.077);float ridge=.55+.45*cos(lp.x*149.);col*=1.-.35*chin*ridge;float socket=G(x,.043,.026)*G(y,.032,.024)*front;col*=1.-.24*socket;`:id==='kree'?`float beard=smoothstep(.075,.091,-y)*front;float strands=.74+.26*sin(x*920.+y*530.+2.0*sin(y*170.));col=mix(col,${rgb(T,0x17466e)}*strands,beard*.92);`:id==='watcher'?`float furrow=G(y,.079+.003*cos(x*50.),.0018)*G(x,0.,.052)*front;float fold=G(x,.022+.5*max(0.,-.029-y),.003)*G(y,-.039,.028)*front;col*=1.-.20*furrow-.20*fold;`:'';
  s.fragmentShader='varying vec3 lp;float G(float v,float m,float w){return exp(-pow((v-m)/w,2.));}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float x=abs(lp.x),y=lp.y,front=smoothstep(.03,.079,lp.z);vec3 col=diffuseColor.rgb;
 float micro=sin(dot(lp,vec3(2127.,1608.,1391.)))*sin(dot(lp,vec3(728.,921.,1721.)));float mf=1.-smoothstep(.7,2.8,length(fwidth(lp*1400.)));col*=1.+.034*micro*mf;
 float nostril=G(x,.015,.007)*G(y,-.037,.010)*front;float lip=G(y,-.061,.004)*G(x,0.,.033)*front;col*=1.-.19*nostril-.20*lip;
 float eyebrow=G(x,.040,.027)*G(y,.044-.003*cos(x*48.),.0024)*front;col*=1.-.50*eyebrow;
 ${green} diffuseColor.rgb=col;`);
 };m.customProgramCacheKey=()=>`lunar-face259-${id}`;return m;
}
function helmetMaterial(T,id){
 const color=id==='kree'?0x148bcb:id==='skrull'?0x951a6c:0xe6b826,mat=material(T,id+' removable fitted cowl',color,.48,.10);
 mat.side=T.DoubleSide;
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 lhelm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlhelm=position;');
  const rule=id==='kree'?`float eye=length(vec2((x-.039)/.029,(y-.018-.10*(x-.039))/.013));float edge=.048+.019*exp(-pow((y+.045)/.043,2.));float cover=max(smoothstep(.029+.008*cos(x*38.),.038+.008*cos(x*38.),y),smoothstep(edge,edge+.011,x)*smoothstep(-.119,-.108,y));cover=max(cover,1.-smoothstep(.008,.024,z));cover=max(cover,(1.-smoothstep(.015,.024,x))*smoothstep(-.006,.004,y));if(cover<.48||(eye<1.08&&z>.052))discard;col*=1.-.22*exp(-pow((eye-1.12)/.09,2.))*front;`:id==='skrull'?`float cover=max(smoothstep(.103-.016*cos(x*41.),.110-.016*cos(x*41.),y),1.-smoothstep(.008,.027,z));cover=max(cover,smoothstep(.086,.106,x)*smoothstep(-.036,-.020,y));if(cover<.52)discard;col=mix(col,col*.45,smoothstep(.045,.070,y)*front*.28);`:`float eye=length(vec2((x-.039)/.030,(y-.018)/.014));float cover=max(smoothstep(-.023,-.014,y),smoothstep(.071,.083,x)*smoothstep(-.111,-.09,y));cover=max(cover,1.-smoothstep(.005,.024,z));if(cover<.50||(eye<.99&&z>.052))discard;float mask=max(smoothstep(.016,.031,x)*exp(-pow((y-.025)/.046,2.)),1.-smoothstep(.036,.061,z));col=mix(col,${rgb(T,0x152331)},clamp(mask*1.7,0.,1.));`;
  s.fragmentShader='varying vec3 lhelm;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float x=abs(lhelm.x),y=lhelm.y,z=lhelm.z,front=smoothstep(.03,.080,z);vec3 col=diffuseColor.rgb;${rule}
  col*=1.+.012*sin(x*680.+y*450.)*sin(z*750.);diffuseColor.rgb=col;`);
 };
 mat.customProgramCacheKey=()=>`lunar259-cowl-${id}`;return mat;
}
function loftFin(T,parent,points,mat,name){
 // Tapered, curved cloth/leather crest with a real bevel and thickness.
 const p=[],ix=[],n=16;for(let i=0;i<points.length;i++){
  const [x,y,z,w,d]=points[i];for(let j=0;j<n;j++){const a=j/n*Math.PI*2;p.push(x+Math.cos(a)*w,y+Math.sin(a)*w*.65,z+Math.sin(a)*d);}
 }
 for(let i=0;i<points.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}
 return mesh(T,parent,geom(T,p,ix),mat,name);
}
function pointedEar(T,parent,side,skin){
 const p=[],ix=[],n=24,rows=16;
 // Tapered helix with flared top, recessed concha and narrow attachment.
 for(let i=0;i<=rows;i++){const t=i/rows,center=side*(.092+.093*t),y=-.020+.13*t,z=-.006-.011*t,rad=.031*Math.sin(Math.PI*t)**.9+.002;
  for(let j=0;j<n;j++){const an=j/n*Math.PI*2,yy=y-Math.cos(an)*rad*.63,xx=center+side*Math.cos(an)*rad*.77,zz=z+Math.sin(an)*rad*.48;p.push(xx,yy,zz);}
 }
 for(let i=0;i<rows;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}
 const rim=mesh(T,parent,geom(T,p,ix),skin,'Skrull pointed anatomical pinna');
 tube(T,parent,[[side*.097,-.019,.013],[side*.112,.014,.015],[side*.143,.063,.004],[side*.176,.096,-.004]],.0045,material(T,'Ear inner fold',0x4d711e,.77),'Curved inner ear cartilage',18);
 return rim;
}
function fittedHelmet(T,rig,id,faceGeometry){
 if(id==='watcher')return [];
 const reduced=reducedHeadGeometry252(T,faceGeometry);const q=(reduced||faceGeometry).clone(),p=q.attributes.position,n=q.attributes.normal;
 for(let i=0;i<p.count;i++){const y=p.getY(i),d=id==='skrull'?.0045:.0065;p.setXYZ(i,p.getX(i)+n.getX(i)*d,y+n.getY(i)*d,p.getZ(i)+n.getZ(i)*d);}
 q.morphAttributes={};q.computeVertexNormals();q.computeBoundingSphere();
 const helmet=mesh(T,rig.head,q,helmetMaterial(T,id),id==='kree'?'Seated blue Kree helmet with face opening':id==='skrull'?'Skrull magenta close-fit cowl':'Wolverine yellow and black cowl');
 const parts=[helmet];
 if(id==='kree'){
  const m=material(T,'Kree sculpt crest blue',0x126ba7,.56,.12),dark=material(T,'Kree ear cover dark inset',0x123c61,.56,.15),rim=material(T,'Kree molded ear rim',0x229ccf,.50,.12);
  // Continuous crest sweeps backward across the crown: no floating spheres.
  parts.push(loftFin(T,rig.head,[[0,.106,.091,.014,.010],[0,.167,.063,.019,.012],[0,.223,.019,.018,.014],[0,.218,-.031,.017,.015],[0,.172,-.085,.015,.013],[0,.112,-.108,.008,.007]],m,'Curved shoulder-to-crown crest'));
  for(const side of [-1,1]){let disk=mesh(T,rig.head,new T.CylinderGeometry(.025,.029,.012,32),rim,side*.111,.027,-.008);disk.rotation.z=Math.PI/2;parts.push(disk);disk=mesh(T,rig.head,new T.CylinderGeometry(.016,.020,.016,28),dark,side*.119,.027,-.008);disk.rotation.z=Math.PI/2;parts.push(disk);}
 }else if(id==='skrull'){
  const s=material(T,'Green sculpted alien ear skin',0x82af38,.70);for(const side of [-1,1])parts.push(pointedEar(T,rig.head,side,s));
 }else{
  const dark=material(T,'Wolverine pointed black cowl wings',0x152331,.54);
  for(const side of [-1,1])parts.push(loftFin(T,rig.head,[[side*.067,.009,.060,.039,.020],[side*.091,.049,.061,.030,.017],[side*.118,.094,.041,.020,.011],[side*.133,.142,.016,.009,.006],[side*.145,.176,-.018,.0015,.0015]],dark,'Tapered cowl wing'));
 }
 return parts;
}
function fittedBelt(T,p,color,y,width=.23,depth=.162){
 const belt=mesh(T,p,rings(T,[[y-.027,width,depth,0,0],[y-.021,width+.008,depth+.008,0,0],[y+.023,width+.008,depth+.008,0,0],[y+.027,width,depth,0,0]],64),inkCloth(T,'Separate shaped utility belt',color,.66),'Belt shell');
 const clasp=mesh(T,p,new T.BoxGeometry(.063,.052,.019,2,2,1),material(T,'Molded belt clasp',color,.48,.15),'Belt clasp');clasp.position.set(0,y,depth+.015);
 return [belt,clasp];
}
function watcherCloth(T,rig,mobile){
 const p=rig.skeleton.bones[0],blue=inkCloth(T,'Uatu sculpted pleated blue tunic',0x167eae,.84),white=inkCloth(T,'Uatu separate cream-white draped ceremonial cape',0xf0eee4,.85),
 gold=material(T,'Uatu cast golden brooch',0xd5ad36,.40,.37),navy=material(T,'Uatu ink-dark medallion center',0x183b56,.49,.15);
 const cloth=[];const attach=(geo,m,n)=>{const o=mesh(T,p,geo,m,n);cloth.push({mesh:o,base:geo.attributes.position.array.slice()});return o;};
 // Layered pleats over the anatomical legs; folds are genuine geometry.
 const tunic=grid(T,40,mobile?64:96,(v,u)=>{const a=u*Math.PI*2,pleat=.009*Math.sin(a*24+.45*v)+.005*Math.sin(a*48);const rx=.224+v*.094+pleat,rz=.183+v*.063+pleat;return [Math.sin(a)*rx,.965-v*.52+.010*Math.cos(a*6)*v,Math.cos(a)*rz];});
 attach(tunic,blue,'Continuous blue pleated ceremonial hem');
 // Front sash bunches on the raised clasp, then drapes diagonally across
 // the chest. Pleats soften near hem, with width-dependent curvature.
 const sash=grid(T,42,24,(t,u)=>{const a=u-.5,wide=.095+.210*Math.sin(Math.PI*t*.80),x=.152-.358*t+a*wide*.67,y=1.432-.435*t-a*wide*.74;const surface=.154+.021*g(y,1.25,.14)-.023*clamp(Math.abs(x)/.235)**2;const z=surface+.007*Math.cos(11*Math.PI*u+.5*t)+.006*Math.max(0,1-4*a*a);return [x,y,z];});
 attach(sash,white,'Asymmetric diagonally draped chest sash');
 const cape=grid(T,mobile?28:46,40,(v,u)=>{const a=Math.PI*.49+Math.PI*1.02*u,spread=.174+.234*v;const rx=spread+.010*Math.sin(u*23*Math.PI+v*1.6),rz=.125+.125*v+.012*Math.cos(u*25*Math.PI+v*1.8);
  return [.07*(1-v)+Math.sin(a)*rx,1.425-v*1.08+.10*(1-v)*Math.sin(a),Math.cos(a)*rz-.038-v*.059];});
 attach(cape,white,'Full layered back cape with deep vertical folds and independent hem');
 const trim=mesh(T,p,rings(T,[[.962,.166,.12,0,0],[.973,.167,.121,0,0]],72),gold,'Thin gold waist binding');
 const med=mesh(T,p,new T.CylinderGeometry(.043,.047,.014,40),gold,'Gold sun brooch rim');med.rotation.x=Math.PI/2;med.position.set(.153,1.416,.180);
 const center=mesh(T,p,new T.CylinderGeometry(.031,.033,.017,40),navy,'Enamel brooch face');center.rotation.x=Math.PI/2;center.position.copy(med.position);center.position.z+=.006;
 const crest=mesh(T,p,new T.CylinderGeometry(.013,.013,.018,16),gold,'Raised brooch sun');crest.rotation.x=Math.PI/2;crest.position.copy(center.position);crest.position.z+=.011;
 const rays=[];for(let j=0;j<8;j++){const a=j*Math.PI/4;let r=mesh(T,p,new T.BoxGeometry(.004,.013,.006),gold,'Brooch ray');r.position.set(crest.position.x+Math.sin(a)*.021,crest.position.y+Math.cos(a)*.021,crest.position.z+.008);r.rotation.z=-a;rays.push(r);}
 return {cloth,parts:[...cloth.map(a=>a.mesh),trim,med,center,crest,...rays]};
}
export function createLunarCharacter259(T,parent,id,{mobile=false}={}){
 const d=LUNAR_CHARACTERS259[id]||LUNAR_CHARACTERS259.watcher;if(!LUNAR_CHARACTERS259[id])id='watcher';
 const root=new T.Group();root.name='Annual 18 • '+d.name;parent.add(root);
 const rig=createCivilian249(T,root,{...d,style:d.role},false);rig.root.name=d.name+' anatomical figure';rig.root.position.set(0,0,0);
 // Existing authorized skinned geometry is retained, not replaced by spheres.
 rig.wardrobe.visible=false;rig.wardrobe.castShadow=false;if(rig.hair){rig.hair.visible=false;rig.hair.castShadow=false;}
 for(const q of rig.head.children)if(q.name==='Hair contour'){q.visible=false;q.castShadow=false;}
 const kinds=['shirt','pants','boots','skin'];const pieces=rig.garments;
 for(let i=0;i<pieces.length;i++){pieces[i].geometry=tailoredGeometry(T,pieces[i].geometry,id);pieces[i].material=bodyArtMaterial(T,id,kinds[i]||'skin',d);pieces[i].name=d.name+' separately skinned '+kinds[i];}
 const headGeometry=skinGeometry(T,rig,id);const oldFaceMat=rig.face.material,skinMat=faceSkin(T,id,d);skinMat.bumpMap=oldFaceMat.bumpMap;skinMat.bumpScale=.00047;rig.face.material=skinMat;rig.face.name=d.name+' remapped anatomical portrait';
 const lod=rig.face.parent;if(lod?.isLOD){const alt=lod.levels[1]?.object,low=reducedHeadGeometry252(T,headGeometry);if(alt&&low){alt.geometry=low;alt.material=skinMat;}else if(alt)alt.geometry=headGeometry,alt.material=skinMat;}
 // Head LOD proxy uses source geometry and texture; hide it rather than switch
 // to an unrelated human face while orbiting the hero.
 rig.head.traverse(q=>{if(q!==rig.face&&q.name?.includes('LOD'))q.visible=false;});
 const detail=fittedHelmet(T,rig,id,headGeometry),cl=id==='watcher'?watcherCloth(T,rig,mobile):{cloth:[],parts:[]};
 const pivot=rig.skeleton.bones[0];
 if(id==='kree')detail.push(...fittedBelt(T,pivot,0x136eaa,.943,.230,.165));
 if(id==='wolverine')detail.push(...fittedBelt(T,pivot,0xb72a31,.943,.227,.159));
 if(id==='skrull'){
  // Narrow dark yoke and belt follow the reference's fitted uniform.
  detail.push(...fittedBelt(T,pivot,0x631b5d,.946,.221,.160));
 }
 const state=createPerformance('Civilian',id==='watcher'?.8:id==='kree'?1.7:id==='skrull'?2.1:3.2);let age=0,settle=0,lastSpeed=0,clothClock=0;
 function update(dt=0,{speed=0,mood='idle',look=0,gesture=0}={}){
  dt=clamp(Number.isFinite(dt)?dt:0,0,.08);speed=clamp(Number.isFinite(speed)?speed:0,0,6);age+=dt;
  const p=poseCivilian(T,rig,state,dt,speed);rig.updateArt(dt);
  settle+=(clamp((lastSpeed-speed)*.04,-.15,.15)-settle)*(1-Math.exp(-dt*4));lastSpeed=speed;
  const damp=(o,k,v,n=9)=>{o.rotation[k]=T.MathUtils.damp(o.rotation[k],v,n,dt);};
  const talking=mood==='talk'||mood==='dialogue'||mood==='accord',idle=1-clamp(speed/.9);
  damp(rig.head,'y',clamp(look,-.65,.65)+.04*Math.sin(age*.68),6);
  if(talking){
   damp(rig.head,'x',-.025+.030*Math.sin(age*3.4),8);
   const s=clamp(gesture,0,1),f=(.25+.1*Math.sin(age*2.7)+.28*s)*idle;
   damp(rig.arms[1].arm,'x',-.34*f,8);damp(rig.arms[1].elbow,'x',-.70*f,8);
  }
  if(id==='watcher'&&idle>.6){damp(rig.arms[1].arm,'z',.11*idle,7);damp(rig.arms[1].arm,'x',-.16*idle,7);damp(rig.arms[1].elbow,'x',-.48*idle,7);}
  clothClock+=dt;if(clothClock>=1/24||dt===0){clothClock=0;for(const [j,c] of cl.cloth.entries()){const a=c.mesh.geometry.attributes.position,b=c.base;
   for(let i=0;i<a.count;i++){const x=b[3*i],y=b[3*i+1],z=b[3*i+2],w=clamp((1.35-y)/1.0);const wind=.012*Math.sin(age*2.0+x*12+j)*w*w,drag=clamp(speed/4,0,1)*w*w*(j===2?-.062:.008);a.setXYZ(i,x+wind+settle*w*.025,y,z+drag+wind*.45);}
   a.needsUpdate=true;c.mesh.geometry.computeVertexNormals();
  }}
  rig.root.updateWorldMatrix(true,true);rig.skeleton.update();return p;
 }
 function metrics(){const r=rig.metrics();let triangles=0,meshes=0;root.traverse(o=>{if(o.isMesh&&o.visible){meshes++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});return {...r,id,name:d.name,bones:rig.skeleton.bones.length,triangles,meshes,cloth:cl.cloth.length,costumePieces:pieces.length+detail.length+cl.parts.length,headVertices:headGeometry.attributes.position.count,connected:true};}
 refineNpcSurfaces267(root,'surface');update(0);return {root,rig,update,metrics};
}
