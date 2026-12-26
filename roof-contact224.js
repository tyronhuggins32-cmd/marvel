import {roofHeight240} from './residence-shape240.js?v=265';
// Solid roof presentation geometry is mapped to the existing physics sweep.
// Roofs are static level surfaces: no damage, demolition, attack or vehicle
// behavior changes. Render cutaways never turn collision off.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const line=(p,x)=>{for(let i=1;i<p.length;i++)if(x<=p[i][0]){let [a,y]=p[i-1], [b,z]=p[i];return y+(z-y)*clamp((x-a)/(b-a),0,1);}return p.at(-1)[1];};
export function makeTownRoofs224({core=[],outer=[],shops=[],civic=[],plant=[]}={}){
 const out=[];
 for(const h of core){
  if(h.roofSpec240){out.push({...h.roofSpec240,id:h.id,kind:'sculpted240',home:h});for(const [i,q] of (h.extraRoofSpecs240||[]).entries())out.push({...q,id:h.id+':extension:'+i,kind:'sculpted240',home:h});}
  else out.push({id:h.id,x:h.x,z:h.z,w:7.24,d:6.88,kind:'core',base:3.4,barn:h.decor?.userData?.residentialCraft221===4,home:h});
 }
 for(const h of outer){if(h.roofSpec240)out.push({...h.roofSpec240,id:h.id,kind:'sculpted240',outerHome:h});else out.push({id:h.id,x:h.x,z:h.z,w:h.w+.63,d:h.d+.63,kind:'outer',base:h.h,style:h.style,outerHome:h});}
 for(const h of shops)out.push({id:h.name,x:h.x,z:h.z,w:h.w+.36,d:h.d+.34,kind:'flat',base:3.35,top:3.735});
 for(const h of civic)if(h.w&&h.d&&h.height)out.push({id:'civic:'+h.x+':'+h.z,x:h.x,z:h.z,w:h.d+.45,d:h.w+.45,kind:'flat',base:3.10,top:h.height+.24});
 for(const h of plant)out.push({id:'plant:'+h.x,x:h.x,z:h.z,w:7.22,d:13.10,kind:'plant',base:5.375});
 return out;
}
export function roofPoint224(roof,x,z){
 const dx=x-roof.x,dz=z-roof.z;
 if(Math.abs(dx)>roof.w*.5||Math.abs(dz)>roof.d*.5)return null;
 let top,bottom;
 if(roof.kind==='sculpted240'){top=roof.base+roofHeight240(roof,dx,dz);bottom=roof.baseBottom??(roof.filled?roof.base-.035:top-.13);}
 else if(roof.kind==='core'){
  const p=roof.barn?[[0,1.48],[2.35,.98],[3.44,-.04]]:[[0,1.48],[1.72,.72],[3.44,-.04]];
  top=roof.base+line(p,Math.abs(dz));bottom=top-.13;
 }else if(roof.kind==='outer'){
  const u=Math.abs(dx)/roof.w,v=Math.abs(dz)/roof.d;
  if(roof.style===3)top=roof.base+.95+1.9*line([[0,.50],[.18,.43],[.38,.13],[.5,-.5]],u);
  else if(roof.style===1)top=roof.base+1.9*Math.max(0,Math.min(1-u*2,(.5-v)/.19));
  else top=roof.base+1.9*(1-u*2);
  // An extruded, filled outer roof has its base at the wall top.
  bottom=roof.base-.035;
 }else if(roof.kind==='plant'){
  top=roof.base+.325;
  if(Math.abs(dx)<2.20&&Math.abs(dz+.10)<5.95)top=roof.base+2.12-.37*Math.abs(dx)/2.2+.025;
  bottom=roof.base;
 }else{top=roof.top;bottom=roof.base;}
 return {top,bottom};
}
export function roofSpan224(roof,x,z,radius=0){
 const samples=[[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius]].map(([u,v])=>roofPoint224(roof,x+u,z+v)).filter(Boolean);
 if(!samples.length)return null;
 const center=roofPoint224(roof,x,z);
 return {top:center?.top??Math.max(...samples.map(q=>q.top)),high:Math.max(...samples.map(q=>q.top)),bottom:Math.min(...samples.map(q=>q.bottom))};
}
export function nearRoofs224(roofs,x,z,r,enabled=()=>true){
 return roofs.filter(q=>Math.abs(x-q.x)<q.w/2+r+2&&Math.abs(z-q.z)<q.d/2+r+2&&enabled(q));
}
export function roofHorizontalClear224(roofs,{x,z,nextX,nextZ,y,height,radius,grounded}){
 for(const roof of roofs){
  const next=roofSpan224(roof,nextX,nextZ,radius*.72);if(!next)continue;
  if(y>=next.top-.025||y+height<=next.bottom+.035)continue;
  const prev=roofSpan224(roof,x,z,radius*.72);
  // Grounded slope travel can rise by one sweep-sized step. This is not
  // extra flight or walking speed; the normal floor resolver seats the feet.
  if(grounded&&prev&&y>=prev.top-.10&&Math.abs(next.top-y)<.17)continue;
  return false;
 }
 return true;
}
export function roofVertical224(roofs,{x,z,y,nextY,vy,height,radius,floor=0,grounded=false}){
 let ceiling=Infinity,chosen=null;
 for(const roof of roofs){
  const r=roofSpan224(roof,x,z,radius*.72);if(!r)continue;
  if(vy<=0&&(y>=r.top-.10||grounded&&Math.abs(y-r.top)<.17)){if(r.top>floor){floor=r.top;chosen=roof.id;}}
  if(vy>0&&y<r.top-.05&&y+height<=r.bottom+.14&&nextY+height>=r.bottom-.025){ceiling=Math.min(ceiling,r.bottom-.035-height);chosen=roof.id;}
 }
 const hitCeiling=Number.isFinite(ceiling);
 return {floor,nextY:hitCeiling?Math.min(nextY,Math.max(y,ceiling)):nextY,hitCeiling,roof:chosen};
}
