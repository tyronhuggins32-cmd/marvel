// Bold, printed-comic flame profiles. Existing thermal physics controls
// centerlines; these pure functions control graphic silhouette and color.
export const COMIC_FIRE_PALETTE=Object.freeze({
  ink:0x451615,outer:0xae2717,mid:0xf24a12,gold:0xffaa23,core:0xfff0a3,
  smoke:0x40373e
});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
const smooth=(a,b,v)=>{const x=clamp((v-a)/(b-a));return x*x*(3-2*x)};
export function comicFireProfile(u,time,seed,smoke=false){
  u=clamp(u);
  const phase=time*(smoke?.8:2.8)+seed*2.39996;
  // Each plume gets a distinct, thick central belly and asymmetric whiplash tip.
  const bulge=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.64);
  const fork=Math.sin(u*8.5+phase)*Math.sin(Math.PI*u)**2;
  const tipCurl=smooth(.48,.97,u)*(Math.sin(phase*.7+u*5.2)*.25);
  const thickness=(smoke?.65:1)*(1-u)*(.48+.79*bulge)*(1+.24*fork);
  const curl=tipCurl+u*u*Math.sin(phase+u*7.1)*.12;
  const lift=smoke?u*.04:0;
  return {thickness:Math.max(0,thickness),curl,lift};
}
export function comicFireColorBand(u,k,smoke=false){
  u=clamp(u);
  if(smoke)return k===0||k===3?COMIC_FIRE_PALETTE.ink:COMIC_FIRE_PALETTE.smoke;
  // Hard-edged four-color print palette, not smooth translucent gradients.
  if(k===0||k===3)return COMIC_FIRE_PALETTE.ink;
  if(k===1)return u>.58?COMIC_FIRE_PALETTE.outer:COMIC_FIRE_PALETTE.mid;
  return u<.38?COMIC_FIRE_PALETTE.core:COMIC_FIRE_PALETTE.gold;
}
export function comicFireFlicker(t,seed){
  const beat=Math.sin(t*7+seed*2.1),secondary=Math.sin(t*12.5+seed*5.8);
  return .84+.12*beat+.055*secondary;
}
