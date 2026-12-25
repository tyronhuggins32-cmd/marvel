const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:640,height:460}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.setDefaultTimeout(240000);
 await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/HORROR-STORY226.md',{waitUntil:'commit'});
 await p.evaluate(async()=>{
  document.body.innerHTML='';document.body.style.margin='0';document.body.style.background='#111827';
  const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js'),{createKingsCrossing}=await import('/kings-crossing.js?v=258');
  const scene=new T.Scene();scene.background=new T.Color(0x101a2c);scene.fog=new T.FogExp2(0x182639,.02);scene.add(new T.HemisphereLight(0xaad2ff,0x47536d,1.15));const sun=new T.DirectionalLight(0xcadfff,1.6);sun.position.set(8,16,6);scene.add(sun);
  const player=new T.Group();scene.add(player);const camera=new T.PerspectiveCamera(58,640/460,.1,180),renderer=new T.WebGLRenderer({antialias:false});renderer.setSize(640,460);document.body.append(renderer.domElement);
  let time=0,finish=null,notes=[],objective='';
  const crossing=createKingsCrossing(T,scene,{player,mobile:true,deferStart:true,onUpdate(_i,_n,text){objective=text;},onFinish(p){finish=p;},onObservation(text){notes.push(text);}});
  crossing.beginPartThree();const keys=new Set();
  function step(n=1,edge=false){for(let i=0;i<n;i++){time+=50;crossing.update(.05,time,i===0&&edge,null,keys);}}
  function approach(){const q=crossing.target;if(q)player.position.set(q.x,0,q.z);step(12);}
  function draw(){camera.position.set(player.position.x+3.1,2.65,player.position.z+3.8);camera.lookAt(player.position.x,1.3,player.position.z-.6);renderer.render(scene,camera);return renderer.info.render.calls;}
  window.fixture258={step,approach,draw,choose(){document.querySelector('#townDialogue:not([hidden]) button')?.click();},trial(i){document.querySelectorAll('#horrorTrial258 button')[i]?.click();},state(){return {beat:crossing.beat,mood:crossing.mood,site:crossing.crossingState225(),flow:crossing.part3Flow258(),talking:crossing.talking,finish,notes,objective,pressure:crossing.threatPressure};},inspect(){return crossing.target;}};
 });console.log('ISOLATED REAL WORLD READY');
 const state=()=>p.evaluate(()=>fixture258.state()),act=(...args)=>p.evaluate(a=>fixture258.step(...a),args),approach=()=>p.evaluate(()=>fixture258.approach()),choose=()=>p.evaluate(()=>fixture258.choose());
 fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});const shot=async name=>{const calls=await p.evaluate(()=>fixture258.draw());await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png')});console.log('RENDER',name,calls);};
 await approach();await act(1,true);await choose();await approach();await act(10);await shot('final-room');const s=await state();assert(s.site.horror.cracks);assert.equal(s.site.horror.curtains,2);assert.deepEqual(errors,[]);console.log('PASS final room art actual WebGL render, dream cracks and draping');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
