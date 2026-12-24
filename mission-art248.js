// Period field props and filmic composition. Render only: no objective logic,
// colliders, action inputs, pickup timing, heat or damage rules are changed.
export function createMissionArt248(T){
  const material=(color,roughness=.7,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const paper=material(0xefe4c7),milk=material(0xeeeada,.49),ink=material(0x263c54),blue=material(0x34577b),red=material(0xaf4b3d),glass=material(0xb9d1d0,.25),cap=material(0xb14d45,.42,.12),wood=material(0x957551),stave=material(0x624835),steel=material(0x98a5ab,.48,.4),dark=material(0x35434e,.56,.25),amber=material(0xe4b267,.47);
  const box=(root,w,h,d,m,x=0,y=0,z=0)=>mesh(root,new T.BoxGeometry(w,h,d),m,x,y,z);
  const cyl=(root,r1,r2,h,m,x=0,y=0,z=0)=>mesh(root,new T.CylinderGeometry(r1,r2,h,16),m,x,y,z);
  function mesh(root,geo,m,x=0,y=0,z=0){const p=new T.Mesh(geo,m);p.position.set(x,y,z);p.castShadow=false;p.receiveShadow=true;root.add(p);return p;}
  function label(text,sub,tint='#28516a'){
    const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');
    g.fillStyle='#f3ead0';g.fillRect(0,0,256,256);g.fillStyle=tint;g.fillRect(0,0,256,39);g.fillRect(0,195,256,61);g.strokeStyle=tint;g.lineWidth=3;g.strokeRect(7,7,242,242);
    g.textAlign='center';g.font='bold 26px Georgia';g.fillStyle='#f7edcc';g.fillText('KING COUNTY',128,29);
    g.fillStyle=tint;g.font='bold 45px Georgia';g.fillText(text,128,111);
    g.font='bold 18px sans-serif';g.fillText(sub,128,149);g.fillText('DAIRY CO.',128,174);
    g.fillStyle='#f7edcc';g.font='bold 16px sans-serif';g.fillText('HOMOGENIZED',128,217);g.fillText('KEEP REFRIGERATED',128,239);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
    return new T.MeshStandardMaterial({map:tex,roughness:.72});
  }
  const cartonLabel=label('MILK','GRADE A'),bottleLabel=label('MILK','PINT','#9c4b43');
  function carton(parent,x,y,z,angle=0){
    const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;parent.add(g);
    const w=.27,d=.24,h=.40;
    box(g,w,h,d,paper,0,h/2,0);
    // Gabled folded paper top and folded seam, not primitive cylinder.
    const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(.026,.115);s.lineTo(-.026,.115);s.closePath();
    const roof=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});roof.translate(0,0,-d/2);mesh(g,roof,paper,0,h,0);
    box(g,.052,.024,d+.016,blue,0,h+.115,0);
    mesh(g,new T.PlaneGeometry(w-.012,h-.02),cartonLabel,0,h/2,d/2+.002);
    const back=mesh(g,new T.PlaneGeometry(w-.012,h-.02),cartonLabel,0,h/2,-d/2-.002);back.rotation.y=Math.PI;
    const seam=box(g,w+.006,.012,d+.008,ink,0,.012,0);seam.material=blue;
    return g;
  }
  function bottle(parent,x,y,z){
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);
    const points=[[.0,.015],[.095,.015],[.105,.026],[.11,.065],[.105,.29],[.087,.325],[.055,.368],[.049,.40],[.052,.415]].map(([r,h])=>new T.Vector2(r,h));
    mesh(g,new T.LatheGeometry(points,20),milk);
    cyl(g,.058,.057,.036,cap,0,.426,0);
    cyl(g,.11,.11,.015,glass,0,.05,0);
    const front=mesh(g,new T.CylinderGeometry(.111,.111,.164,20,1,true,-Math.PI*.52,Math.PI*1.04),bottleLabel,0,.18,0);
    const back=mesh(g,new T.CylinderGeometry(.111,.111,.164,20,1,true,Math.PI*.48,Math.PI*1.04),bottleLabel,0,.18,0);
    return g;
  }
  function crate(parent,w,h,d,x=0,y=0,z=0,mark=true){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);
    box(g,w,h,d,wood);
    for(const a of [-1,1]){for(let j=0;j<4;j++){
      const z0=a*(d*.5+.009);box(g,w+.01,.018,.026,stave,0,h*(-.36+j*.24),z0);
      const x0=a*(w*.5+.009);box(g,.026,.018,d+.01,stave,x0,h*(-.36+j*.24),0);
    }
    for(const b of [-1,1]){box(g,.09,h+.05,.08,stave,b*(w*.5-.036),0,a*(d*.5+.016));box(g,.08,h+.05,.09,stave,a*(w*.5+.016),0,b*(d*.5-.036));}}
    for(const k of [-1,1])box(g,w+.05,.075,d+.04,stave,0,k*(h*.5-.035),0);
    if(mark)mesh(g,new T.PlaneGeometry(w*.50,h*.64),cartonLabel,0,0,d*.5+.022);
    return g;
  }
  function sample(index){
    const g=new T.Group();g.name='Field evidence: dairy sample '+(index+1);g.userData.missionArt248='milk';
    // Existing anchor was .3m above the street: keep bottom exactly at its
    // original base with a modest wooden case and clearly labelled contents.
    crate(g,.62,.24,.43,0,-.16,0,false);
    carton(g,-.15,-.037,0,.11*(index-1));
    bottle(g,.15,-.037,.04);
    if(index===1){const q=carton(g,.04,-.037,-.06,-.34);q.scale.setScalar(.82);}
    const tag=box(g,.155,.012,.105,paper,.16,-.02,.29);tag.rotation.y=.17;
    return g;
  }
  function obstruction(core,access=false,variant=0){
    const g=new T.Group();g.name=access?'Plant access · stacked maintenance cargo':'Recovered dairy delivery';g.userData.missionArt248=access?'access':'delivery';core.add(g);
    // Original box is still the unchanged objective anchor. Only its opaque
    // shell is hidden. Child art follows visibility/removal automatically.
    core.material=core.material.clone();core.material.visible=false;
    crate(g,1.22,1.12,1.12,0,-.10,0,!access);
    if(access){
      box(g,1.28,.10,1.18,dark,0,.51,0);
      box(g,.73,.11,.72,steel,0,.61,0);
      for(const x of [-.40,.40])box(g,.08,.11,1.22,amber,x,.61,0);
    }else{
      for(let k=0;k<2;k++)carton(g,-.22+k*.44,.50,-.05,variant*.11);
      bottle(g,.02,.50,.16);
    }
    return g;
  }
  function relay(core){
    const g=new T.Group();g.name='Period industrial utility fixture';g.userData.missionArt248='utility';core.add(g);
    for(const y of [-.34,.34])cyl(g,.41,.41,.08,steel,0,y,0);
    for(const x of [-.31,.31])box(g,.07,.55,.075,dark,x,0,.25);
    box(g,.27,.25,.05,dark,0,.03,.379);
    box(g,.16,.075,.012,amber,0,.09,.410);
    for(const x of [-.07,.07])cyl(g,.025,.025,.012,steel,x,-.045,.416).rotation.x=Math.PI/2;
    return g;
  }
  return {sample,carton,bottle,crate,obstruction,relay};
}

export function liftCinemaWeight248(progress,speed,enabled){
  if(!enabled||!Number.isFinite(progress)||!Number.isFinite(speed))return 0;
  const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
  return smooth(progress/.20)*(1-smooth((progress-.68)/.32))*(1-smooth(speed/1.4));
}
