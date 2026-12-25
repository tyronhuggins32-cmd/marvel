const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true});p.setDefaultTimeout(120000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/visual-quality.js',{waitUntil:'commit'});
 const q=await p.evaluate(async()=>{const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js'),{applyVisualQuality,qualityFrame262}=await import('/visual-quality.js'),{createAnnualComicRenderer}=await import('/annual-comic-render.js'),{createComicBurst246}=await import('/comic-burst246.js');
  const r=new T.WebGLRenderer({antialias:false});r.setSize(844,390);const scene=new T.Scene();scene.background=new T.Color(0x91c9ef);const sun=new T.DirectionalLight(0xffe3ba,2.2);sun.position.set(-8,12,9);scene.add(sun,new T.HemisphereLight(0xffffff,0x526242,1.2));const c=new T.PerspectiveCamera(44,844/390,.1,90);c.position.set(6,4,7);c.lookAt(0,.7,0);
  const floor=new T.Mesh(new T.PlaneGeometry(50,50),new T.MeshStandardMaterial({color:0x546d53}));floor.rotation.x=-Math.PI/2;scene.add(floor);
  const car=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(2,1,4),new T.MeshStandardMaterial({color:0x9e5b41}));mesh.position.y=.6;car.add(mesh);scene.add(car);const fx=createComicBurst246(T,scene,{mobile:true});fx.spawn(car);car.visible=false;fx.update(.27,c);
  const cr=createAnnualComicRenderer(T,r,{style:'illustrated',detail:true,mobile:true});
  function render(){cr.render(scene,c);r.getContext().finish();return {buffer:[r.domElement.width,r.domElement.height],scene:cr.targetSize,stats:cr.stats};}
  r.setPixelRatio(1.60);const previous=render();
  const state=applyVisualQuality(r,sun,'cinematic',true,2);
  const initial=render();for(let i=0;i<60;i++)qualityFrame262(state,1/25,r,cr);const underLoad=render();
  const metrics=fx.metrics();return {previous,initial,underLoad,metrics,ratio:state.ratio};});
 assert(q.initial.stats.pixels<q.previous.stats.pixels*.60);assert(q.underLoad.stats.pixels<q.initial.stats.pixels);assert(q.metrics.maxDrawCallsPerEffect===4);assert.deepEqual(errors,[]);
 console.log('PASS actual WebGL targets preserve illustrated render and cut pixel work under pressure',JSON.stringify(q));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
