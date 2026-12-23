// Render-only, deliberately theatrical comic gestures for an impossible
// energy-powered superhero. These panels do not define hitboxes, damage,
// contact, projectile trajectory, targeting, or practical fighting methods.
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const panel=(shoulder,elbow,spread,yaw,twist,chest,roll,head,glow)=>({shoulder,elbow,spread,yaw,twist,chest,roll,head,glow});
const rest=panel([-.16,-.16],[-.32,-.32],[.09,.09],[0,0],0,0,0,0,0);
const clip=(name,hand,frames)=>({name,hand,frames:[[0,rest],...frames,[1,rest]]});
// Six independent pose tracks: broad arcs, raised palms, a twin flourish,
// and bright extended-arm magic gestures. Pose timings are visual only.
export const COMIC_CASTS=Object.freeze([
 clip('Scarlet comet arc',1,[
  [.16,panel([-.67,.38],[-.79,-.91],[.38,.64],[.15,.58],-.24,.075,-.12,.07,.45)],
  [.39,panel([-.56,-1.49],[-.70,-.16],[.37,.18],[.14,-.13],.15,-.08,.06,-.08,1)],
  [.64,panel([-.28,-1.86],[-.57,-.12],[.24,.13],[.04,-.12],.10,-.03,.015,-.045,.62)],
  [.83,panel([-.20,-.74],[-.43,-.65],[.19,.29],[0,.12],.045,0,0,0,.14)]
 ]),
 clip('Left-hand solar flash',0,[
  [.16,panel([-1.08,-.38],[-1.45,-.44],[.24,.32],[-.28,.02],.12,.06,.04,-.055,.48)],
  [.40,panel([-1.70,-.55],[-.12,-.65],[.16,.32],[.06,.04],.10,-.12,.06,-.12,1)],
  [.65,panel([-1.54,-.24],[-.22,-.52],[.13,.21],[.02,.01],.035,-.025,.025,-.04,.56)],
  [.85,panel([-.70,-.15],[-.66,-.40],[.19,.13],[.04,0],.02,0,0,0,.10)]
 ]),
 clip('Rising flare sweep',1,[
  [.18,panel([-.36,.29],[-.68,-.80],[.50,.77],[.12,.40],-.19,.10,-.11,.075,.45)],
  [.36,panel([-.81,-.79],[-.69,-.44],[.32,.64],[.10,.13],-.07,.045,-.035,.01,.71)],
  [.57,panel([-.56,-2.08],[-.62,-.19],[.35,.20],[.07,-.24],.10,-.11,.06,-.13,1)],
  [.80,panel([-.30,-1.07],[-.46,-.40],[.21,.30],[.02,-.04],.035,-.035,0,-.03,.22)]
 ]),
 clip('Twin star bloom',0,[
  [.18,panel([-.80,-.83],[-1.20,-1.18],[.32,.33],[-.24,-.24],0,.09,0,.065,.54)],
  [.41,panel([-1.65,-1.60],[-.12,-.26],[.18,.23],[0,.02],0,-.14,0,-.11,1)],
  [.65,panel([-1.40,-1.08],[-.25,-.55],[.24,.42],[.08,.14],.035,-.04,.02,-.045,.59)],
  [.84,panel([-.59,-.43],[-.66,-.73],[.24,.25],[.02,.03],0,0,0,0,.15)]
 ]),
 clip('Sunwheel flourish',1,[
  [.14,panel([-.65,-.90],[-.78,-1.02],[.49,.83],[.14,.42],-.10,.04,-.08,.07,.43)],
  [.32,panel([-.97,-1.36],[-.73,-.54],[.45,.74],[.20,.18],-.025,-.03,.10,-.03,.77)],
  [.52,panel([-.70,-1.77],[-.63,-.13],[.26,.16],[.08,-.16],.16,-.10,.08,-.06,1)],
  [.78,panel([-.38,-.86],[-.62,-.43],[.22,.30],[0,-.04],.02,-.025,0,-.02,.22)]
 ]),
 clip('Golden palm burst',0,[
  [.16,panel([-1.1,-.97],[-1.32,-1.02],[.19,.45],[-.14,.08],.08,.10,.035,-.05,.51)],
  [.40,panel([-1.83,-.81],[-.07,-.50],[.11,.39],[.04,.03],.08,-.13,.04,-.14,1)],
  [.69,panel([-1.72,-.37],[-.14,-.52],[.14,.25],[.04,0],.02,-.035,0,-.045,.58)],
  [.86,panel([-.75,-.18],[-.59,-.42],[.13,.16],[0,0],0,0,0,0,.12)]
 ])
]);
export function blendComicPanel(a,b,w){
 const p={};for(const k of Object.keys(rest))p[k]=Array.isArray(a[k])?a[k].map((v,i)=>mix(v,b[k][i],w)):mix(a[k],b[k],w);
 return p;
}
export function sampleComicPanels(frames,t){
 t=clamp(t);if(t===0||t===1)return structuredClone(frames[t===0?0:frames.length-1][1]);let j=1;while(j<frames.length-1&&t>frames[j][0])j++;
 const a=frames[j-1],b=frames[j];return blendComicPanel(a[1],b[1],smooth((t-a[0])/(b[0]-a[0])));
}
export const sampleComicCast=(index,t)=>sampleComicPanels(COMC(index).frames,t);
const COMC=index=>COMIC_CASTS[((index%COMIC_CASTS.length)+COMIC_CASTS.length)%COMIC_CASTS.length];
const fistLeft=clip('Ember fist',0,[
 [.20,panel([-.61,-.36],[-1.14,-.76],[.28,.24],[.08,0],.09,.035,.03,-.02,.77)],
 [.45,panel([-1.51,-.49],[-.34,-.68],[.24,.25],[.10,.06],.07,-.04,.025,-.055,1)],
 [.70,panel([-1.05,-.37],[-.63,-.49],[.23,.22],[.03,0],.02,-.01,0,-.025,.58)],
 [.85,panel([-.48,-.22],[-.63,-.37],[.18,.16],[0,0],0,0,0,0,.24)]
]);
export function createHumanEmber(){return {age:1,count:0,hand:0,active:false,phase:'idle',pose:rest};}
export function flashHumanEmber(s){s.count++;s.hand=s.count%2;s.age=0;s.active=true;}
export function stepHumanEmber(s,dt,enabled){
 s.age+=Math.min(.066,Math.max(0,dt));if(!enabled){s.age=1;s.active=false;}
 const t=clamp(s.age/.52),w=enabled&&s.active?(1-smooth((t-.73)/.27))*smooth((t+.08)/.25):0;
 if(t>=1)s.active=false;
 s.pose=sampleComicPanels(fistLeft.frames,t);
 if(s.hand===1){for(const k of ['shoulder','elbow','spread','yaw'])s.pose[k].reverse();s.pose.twist*=-1;s.pose.roll*=-1;}
 s.phase=w>.02?t<.27?'ember gather':t<.62?'ember flourish':'ember settle':'idle';
 return {...s.pose,weight:w,phase:s.phase,label:w>.02?'Ember fist':'',hand:s.hand,glow:s.pose.glow*w};
}
// Shaped comic fire tracing the visible knuckles/forearm cuff. No impact or
// collision behavior. All animated geometry is childed to the current wrist.
export function createEmberFistArt(T,arms){
 const groups=arms.map(({elbow})=>{
  const g=new T.Group();g.name='Human-form ember coat';g.position.set(0,-.32,.025);elbow.add(g);g.visible=false;
  // A tight animated sleeve of painted energy around the glove, not a
  // floating projectile. The real glove remains visible beneath the tint.
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,uniforms:{clock:{value:0},strength:{value:0}},
   vertexShader:`uniform float clock;varying vec3 vLocal;void main(){vec3 p=position;vLocal=position;
    float f=1.+.065*sin(p.y*28.-clock*9.+p.x*18.);p.xz*=f;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float clock;uniform float strength;varying vec3 vLocal;void main(){
    float ink=.5+.5*sin(vLocal.y*35.-clock*7.+sin(vLocal.x*39.)*.6);
    vec3 c=mix(vec3(1.,.23,.015),vec3(1.,.9,.29),smoothstep(.12,.82,ink));
    gl_FragColor=vec4(c,strength*(.30+.38*ink));}`
  });
  const coat=new T.Mesh(new T.CapsuleGeometry(.099,.085,5,16),material);coat.scale.set(.97,1.06,.90);coat.position.y=-.01;g.add(coat);
  // Short narrow curved yellow licks lift along the cuff. They never
  // become separate balls, impact particles, or gameplay objects.
  const shape=new T.Shape();shape.moveTo(-.026,0);shape.quadraticCurveTo(-.040,.08,.006,.115);shape.quadraticCurveTo(.027,.154,.014,.205);shape.quadraticCurveTo(.070,.143,.034,.087);shape.quadraticCurveTo(.013,.049,.026,0);shape.closePath();
  const geo=new T.ShapeGeometry(shape,8),ribbons=[];
  for(let i=0;i<5;i++){const angle=i*Math.PI*2/5;
   const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:i%2?0xffd94b:0xf78b22,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false}));
   m.position.set(Math.cos(angle)*.077,-.045,Math.sin(angle)*.077);m.rotation.y=Math.PI/2-angle;g.add(m);ribbons.push(m);}
  return {g,material,ribbons};
 });
 let clock=0;return {update(p,dt,enabled){clock+=dt;for(let i=0;i<groups.length;i++){const o=groups[i],w=enabled&&i===p.hand?p.glow:0;o.g.visible=w>.04;o.g.scale.setScalar(.87+.16*w);o.material.uniforms.strength.value=w;o.material.uniforms.clock.value=clock;for(let j=0;j<o.ribbons.length;j++){o.ribbons[j].scale.y=.48+.50*w+.12*Math.sin(clock*15+j*1.9);o.ribbons[j].material.opacity=w*.78;}}},metrics:()=>({visible:groups.filter(x=>x.g.visible).length,groups:groups.length})};
}
