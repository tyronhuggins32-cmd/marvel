// Public street graph for Sandbox traffic. No path may enter the plant's private forecourt.
// Pure geometry and routing functions, independent of Three.js and Rapier.
const EPS=0.12;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const axisOf=r=>r.axis||(r.w>=r.d?'x':'z');
const inside=(r,x,z,margin=0)=>Math.abs(x-r.x)<=r.w/2+margin&&Math.abs(z-r.z)<=r.d/2+margin;
export function makeTrafficNetwork(roads,plant,{limit=145}={}){
 const p=plant||{x:0,z:-32,w:27,d:19};
 // Expands past the plant driveway and both service yards. Civilian traffic never enters.
 const exclusion={xmin:p.x-Math.max(19,p.w/2+5),xmax:p.x+Math.max(19,p.w/2+5),zmin:p.z-p.d/2-19,zmax:p.z+p.d/2+4.8};
 const forbidden=(x,z)=>x>exclusion.xmin&&x<exclusion.xmax&&z>exclusion.zmin&&z<exclusion.zmax;
 const rects=roads.filter(r=>r&&r.w>1&&r.d>1&&Math.abs(r.x)<limit+12&&Math.abs(r.z)<limit+12);
 const lines=[];
 for(const r of rects){
  const axis=axisOf(r),c=r[axis==='x'?'z':'x'];
  let intervals=[[r[axis]-r[axis==='x'?'w':'d']/2,r[axis]+r[axis==='x'?'w':'d']/2]];
  const blocked=axis==='x'?c>exclusion.zmin&&c<exclusion.zmax:c>exclusion.xmin&&c<exclusion.xmax;
  if(blocked){
   const lo=axis==='x'?exclusion.xmin:exclusion.zmin,hi=axis==='x'?exclusion.xmax:exclusion.zmax;
   intervals=intervals.flatMap(([a,b])=>[[a,Math.min(b,lo)],[Math.max(a,hi),b]].filter(([u,v])=>v-u>4));
  }
  for(let [a,b] of intervals){a=Math.max(-limit,a);b=Math.min(limit,b);if(b-a>5)lines.push({axis,c,a,b,width:axis==='x'?r.d:r.w})}
 }
 const nodes=[],ids=new Map(),edges=[];
 const node=(x,z)=>{if(forbidden(x,z))return -1;const key=Math.round(x*20)+':'+Math.round(z*20);if(ids.has(key))return ids.get(key);const id=nodes.length;ids.set(key,id);nodes.push({id,x,z,links:[]});return id};
 const entries=lines.map(l=>[{x:l.axis==='x'?l.a:l.c,z:l.axis==='z'?l.a:l.c},{x:l.axis==='x'?l.b:l.c,z:l.axis==='z'?l.b:l.c}]);
 for(let i=0;i<lines.length;i++)for(let j=i+1;j<lines.length;j++){
  const a=lines[i],b=lines[j];
  if(a.axis!==b.axis){const x=a.axis==='x'?b.c:a.c,z=a.axis==='z'?b.c:a.c;
   if(x>= (a.axis==='x'?a.a:b.a)-EPS&&x<=(a.axis==='x'?a.b:b.b)+EPS&&z>=(a.axis==='z'?a.a:b.a)-EPS&&z<=(a.axis==='z'?a.b:b.b)+EPS&&!forbidden(x,z)){entries[i].push({x,z});entries[j].push({x,z})}
  }else if(Math.abs(a.c-b.c)<EPS){
   for(const t of [a.a,a.b])if(t>=b.a-EPS&&t<=b.b+EPS)entries[j].push({x:a.axis==='x'?t:a.c,z:a.axis==='z'?t:a.c});
   for(const t of [b.a,b.b])if(t>=a.a-EPS&&t<=a.b+EPS)entries[i].push({x:a.axis==='x'?t:a.c,z:a.axis==='z'?t:a.c});
  }
 }
 const seen=new Set();
 for(let i=0;i<lines.length;i++){
  const l=lines[i],array=entries[i].sort((a,b)=>a[l.axis]-b[l.axis]);
  for(let j=1;j<array.length;j++){const a=array[j-1],b=array[j],start=node(a.x,a.z),end=node(b.x,b.z);if(start<0||end<0||start===end||dist(a,b)<.55||forbidden((a.x+b.x)/2,(a.z+b.z)/2))continue;
   const key=Math.min(start,end)+':'+Math.max(start,end);if(seen.has(key))continue;seen.add(key);
   const length=dist(a,b);edges.push({a:start,b:end,length});nodes[start].links.push({to:end,length});nodes[end].links.push({to:start,length})
  }
 }
 // Only keep components containing a loop. Dead-end branches remain navigable, but cars
 // are routed between junctions rather than backing up on private driveways.
 const components=[],visited=new Set();
 for(const n of nodes){if(visited.has(n.id)||!n.links.length)continue;const stack=[n.id],members=[];visited.add(n.id);while(stack.length){const id=stack.pop();members.push(id);for(const link of nodes[id].links)if(!visited.has(link.to)){visited.add(link.to);stack.push(link.to)}}if(members.length>=5&&members.reduce((k,id)=>k+nodes[id].links.length,0)>=members.length*2)components.push(members)}
 components.sort((a,b)=>b.length-a.length);
 const usable=new Set(components[0]||[]);
 return {roads:rects,nodes,edges,usable,exclusion,forbidden,valid:(x,z)=>!forbidden(x,z)&&rects.some(r=>inside(r,x,z,.35))};
}
export function shortestTrafficPath(net,start,goal,avoidFirst=-1){
 if(start===goal)return [start];const n=net.nodes.length,best=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),open=new Set([start]);best[start]=0;
 while(open.size){let u=-1,score=Infinity;for(const id of open)if(best[id]<score){score=best[id];u=id}open.delete(u);if(u===goal)break;
  for(const link of net.nodes[u].links){if(!net.usable.has(link.to)||u===start&&link.to===avoidFirst)continue;const v=link.to,nd=score+link.length;if(nd<best[v]){best[v]=nd;prev[v]=u;open.add(v)}}
 }
 if(!isFinite(best[goal]))return null;const out=[];for(let id=goal;id>=0;id=prev[id]){out.push(id);if(id===start)break}return out.reverse();
}
export function pickTrafficPath(net,{origin=null,previous=-1,player={x:0,z:0},random=Math.random}={}){
 const ids=[...net.usable].filter(id=>net.nodes[id].links.length>=2);
 if(ids.length<4)return null;
 const near=ids.filter(id=>{const d=dist(net.nodes[id],player);return d>24&&d<82});
 const far=near.length?near:ids.filter(id=>dist(net.nodes[id],player)>23);
 for(let trial=0;trial<65;trial++){
  const start=origin??(far.length?far:ids)[Math.floor(random()*(far.length?far:ids).length)];
  const ends=ids.filter(id=>dist(net.nodes[id],net.nodes[start])>27);
  if(!ends.length)continue;const dest=ends[Math.floor(random()*ends.length)],path=shortestTrafficPath(net,start,dest,previous);
  if(path&&path.length>=3){const turns=path.slice(1,-1).filter((id,i)=>{const a=net.nodes[path[i]],b=net.nodes[id],c=net.nodes[path[i+2]];return Math.abs((b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x))>.2}).length;if(turns||trial>30)return path}
 }return null;
}
export function trafficLanePath(net,ids,lane=1.1){
 if(!ids||ids.length<2)return null;const p=ids.map(id=>net.nodes[id]);const points=[];
 const unit=(a,b)=>{const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z)||1;return {x:x/d,z:z/d}};
 const shift=(q,d)=>({x:q.x-d.z*lane,z:q.z+d.x*lane});
 const add=q=>{if(!points.length||dist(points[points.length-1],q)>.05)points.push(q)};
 add(shift(p[0],unit(p[0],p[1])));
 for(let i=1;i<p.length-1;i++){
  const incoming=unit(p[i-1],p[i]),outgoing=unit(p[i],p[i+1]),turn=Math.abs(incoming.x*outgoing.z-incoming.z*outgoing.x);
  if(turn<.06){add(shift(p[i],outgoing));continue}
  const radius=Math.min(2.7,dist(p[i-1],p[i])*.22,dist(p[i],p[i+1])*.22);
  const a=shift({x:p[i].x-incoming.x*radius,z:p[i].z-incoming.z*radius},incoming);
  const b=shift({x:p[i].x+outgoing.x*radius,z:p[i].z+outgoing.z*radius},outgoing);
  const control={x:p[i].x-(incoming.z+outgoing.z)*lane*.5,z:p[i].z+(incoming.x+outgoing.x)*lane*.5};
  add(a);for(let k=1;k<=9;k++){const t=k/9,u=1-t;add({x:u*u*a.x+2*u*t*control.x+t*t*b.x,z:u*u*a.z+2*u*t*control.z+t*t*b.z})}
 }
 add(shift(p[p.length-1],unit(p[p.length-2],p[p.length-1])));
 if(points.some(q=>!net.valid(q.x,q.z)))return null;
 const length=[0];for(let i=1;i<points.length;i++)length.push(length[i-1]+dist(points[i-1],points[i]));return {points,length,total:length.at(-1),ids};
}
export function sampleTrafficLane(route,progress){
 if(!route?.points?.length)return null;const d=Math.max(0,Math.min(route.total,progress));let hi=route.length.findIndex(v=>v>=d);if(hi<1)hi=1;const a=route.points[hi-1],b=route.points[hi],den=route.length[hi]-route.length[hi-1],t=den>0?(d-route.length[hi-1])/den:0;return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,heading:Math.atan2(b.x-a.x,b.z-a.z)};
}
