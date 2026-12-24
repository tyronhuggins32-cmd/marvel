// Woven-looking directional golden strand maps; original artwork. Every
// broad wave is already geometry, this map reveals fine hairs inside it.
export function makeJohnnyGroom231(T){
 const c=document.createElement('canvas');c.width=512;c.height=512;const p=c.getContext('2d');
 p.fillStyle='#f0f0f0';p.fillRect(0,0,512,512);
 let seed=913;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 // A typical groom uses many anisotropic parallel streaks of different width
 // and value. The UV v axis follows each guide from root to curled tip.
 for(let i=0;i<290;i++){
  const x=rand()*512,w=.45+rand()*1.25,jitter=(rand()-.5)*2.9,v=rand(),shade=Math.round(135+109*rand());
  p.strokeStyle='rgb('+shade+','+shade+','+shade+')';p.lineWidth=w;p.globalAlpha=.14+.32*rand();
  p.beginPath();p.moveTo(x,-12);p.bezierCurveTo(x+jitter,150,x-jitter*.4,327,x+jitter*.54,526);p.stroke();
  if(v>.81){p.strokeStyle='#ffffff';p.globalAlpha=.26;p.lineWidth=.6;p.beginPath();p.moveTo(x+1,-12);p.bezierCurveTo(x+1+jitter,150,x+1-jitter*.4,327,x+1+jitter*.54,526);p.stroke();}
 }
 p.globalAlpha=1;
 const diffuse=new T.CanvasTexture(c);diffuse.colorSpace=T.SRGBColorSpace;diffuse.anisotropy=4;diffuse.wrapS=T.RepeatWrapping;
 const bump=new T.CanvasTexture(c);bump.anisotropy=4;bump.wrapS=T.RepeatWrapping;
 return {diffuse,bump};
}
