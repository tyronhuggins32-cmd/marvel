// Original black-ink / golden-hair illustration guides. No reference pixels
// included. The paths follow the scalp UVs from Annual 17 and Annual 19
// side and rear silhouettes. They are hand-authored, not straight stripes.
export function makeJohnnyGroomInk(T){
 const c=document.createElement('canvas');c.width=c.height=1024;const p=c.getContext('2d');p.fillStyle='#fff';p.fillRect(0,0,1024,1024);
 const S=1024,X=u=>u*S,Y=y=>(1-(y+.17)/.39)*S;
 function draw(path,width,shade,alpha=1){
  // Repeat over the rear seam; each path stays connected around the scalp.
  for(const shift of [-1,0,1]){
   p.beginPath();p.moveTo(X(path[0][0]+shift),Y(path[0][1]));
   for(let i=1;i<path.length;i++){const [a,b,c,d,e,f]=path[i];p.bezierCurveTo(X(a+shift),Y(b),X(c+shift),Y(d),X(e+shift),Y(f));}
   p.strokeStyle=shade;p.globalAlpha=alpha;p.lineWidth=width;p.lineCap='round';p.lineJoin='round';p.stroke();
  }
  p.globalAlpha=1;
 }
 // Reference: interlocking C-shaped wave over left brow, darker separating
 // folds with fine parallel strands inside the broad golden highlights.
 const front=[
 [[.602,.145],[.577,.183,.514,.187,.484,.160],[.446,.129,.387,.107,.335,.125],[.313,.135,.317,.148,.325,.149]],
 [[.581,.133],[.552,.161,.515,.164,.486,.137],[.445,.102,.381,.088,.341,.104],[.323,.115,.323,.125,.327,.128]],
 [[.557,.117],[.531,.143,.501,.140,.471,.111],[.440,.083,.389,.072,.354,.085],[.335,.091,.329,.105,.334,.110]],
 [[.533,.104],[.503,.126,.479,.115,.455,.094],[.428,.071,.386,.060,.359,.072],[.346,.078,.342,.088,.347,.094]],
 [[.560,.173],[.529,.190,.470,.180,.429,.162],[.383,.141,.327,.139,.301,.163]],
 [[.463,.184],[.408,.178,.366,.160,.322,.145],[.295,.132,.277,.128,.257,.131]]
 ];
 front.forEach((q,i)=>{draw(q,i===1||i===2?3.8:3.0,'#594321',.83);for(let j=1;j<=3;j++){const step=j*.0017;const a=q.map((v,k)=>k===0?[v[0]+step*1.9,v[1]+step]:v.map((x,i)=>i%2?x+step:x+step*1.9));draw(a,1.45,'#8b713b',.47);}});
 // Short sideburns and temple brushed waves. Strokes curve naturally around
 // ears and are deliberately shorter than the crown-to-nape strokes.
 for(let j=0;j<13;j++){
  const f=j/12;
  draw([[.64+f*.115,.158-f*.022],[.677+f*.10,.132-f*.011,.713+f*.08,.090-f*.018,.726+f*.054,.053-f*.027]],1.6+(j%4===0?1.1:0),'#755d32',.40+(j%3)*.075);
  draw([[.30-f*.10,.141-f*.015],[.267-f*.085,.115,.245-f*.065,.075-f*.023,.232-f*.052,.036-f*.019]],1.6+(j%4===0?1.1:0),'#755d32',.42+(j%3)*.07);
 }
 // Annual 19 p11: a crown whorl followed by tapered downward comb lines at
 // the rear, with lighter narrow highlights rather than thick ridged strips.
 for(let j=0;j<42;j++){
  const u=.80+j*.40/41,phase=Math.sin(j*.72),endY=-.009+.004*phase;
  const startY=.158+.009*Math.sin(j*.20),startU=u-.046;
  draw([[startU,startY],[u-.068,.121+phase*.006,u-.034,.083+phase*.003,u+.003,.050],[u+.020,.022,u+.008,.003,u-.006,endY]],1.5+(j%6===0?1.25:0),'#70552a',.29+(j%5)*.052);
 }
 // Short strokes on the tapered neck edge are continuations of the same
 // directional comb field, not crossing the longer crown lines.
 for(let j=0;j<25;j++){
  const u=.875+j*.25/24;
  draw([[u-.006,-.011],[u-.005,-.024,u-.001,-.029,u+.001,-.046+Math.sin(j*.68)*.004]],1.5,'#70552a',.34);
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.wrapS=T.RepeatWrapping;map.wrapT=T.ClampToEdgeWrapping;return map;
}
