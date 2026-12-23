"""Original Johnny Storm hair-direction sculpt, Annual 17 pp19,21,22,27,37 and Annual 19 p11. Hair only. Run in Blender headless. No comic scans distributed."""
import bpy, math, struct, base64, json
from pathlib import Path
from mathutils import Vector
PI=math.pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def bell(v,m,s):return math.exp(-((v-m)/s)**2)
def clamp(v,a,b):return min(b,max(a,v))
def mix(a,b,t):return a+(b-a)*t
def interp(rings,y):
 if y<=rings[0][0]:return rings[0][1:]
 if y>=rings[-1][0]:return rings[-1][1:]
 for i,(a,b) in enumerate(zip(rings,rings[1:])):
  if a[0]<=y<=b[0]:
   t=(y-a[0])/(b[0]-a[0]);h=b[0]-a[0];prev=rings[max(0,i-1)];nxt=rings[min(len(rings)-1,i+2)];out=[]
   for k in range(1,len(a)):
    p,q=a[k],b[k];slope=(q-p)/h;sm=(q-prev[k])/(b[0]-prev[0]);sn=(nxt[k]-p)/(nxt[0]-a[0])
    m=0 if slope==0 or sm*slope<=0 else math.copysign(min(abs(sm),3*abs(slope)),slope)
    n=0 if slope==0 or sn*slope<=0 else math.copysign(min(abs(sn),3*abs(slope)),slope)
    out.append((2*t**3-3*t*t+1)*p+(t**3-2*t*t+t)*m*h+(-2*t**3+3*t*t)*q+(t**3-t*t)*n*h)
   return out
def obj(name,v,f):
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def shell(name,rings,n=48,relief=None,spacing=.011):
 v=[];f=[];lo,hi=rings[0][0],rings[-1][0];steps=max(4,math.ceil((hi-lo)/spacing))
 for j in range(steps+1):
  y=mix(lo,hi,j/steps);rx,rz,cx,cz=interp(rings,y)
  for i in range(n):
   a=2*PI*i/n;x=cx+rx*math.sin(a);c=math.cos(a);z=cz+rz*c
   if relief:z+=relief(x,y,c)
   v.append((x,y,z))
 for j in range(steps):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n;f.append((a,b,b+n,a+n))
 f.append(tuple(reversed(range(n))));f.append(tuple(steps*n+i for i in range(n)))
 return obj(name,v,f)
def remesh(parts,name,voxel,target,relax=4):
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=bpy.context.object;o.name=name
 o.data.remesh_voxel_size=voxel;bpy.ops.object.voxel_remesh()
 sm=o.modifiers.new('Surface relax','SMOOTH');sm.factor=.58;sm.iterations=relax;bpy.ops.object.modifier_apply(modifier=sm.name)
 tri=o.modifiers.new('Triangulate','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
 if len(o.data.polygons)>target:
  d=o.modifiers.new('Runtime topology','DECIMATE');d.ratio=target/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier=d.name)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 return o
def lock(name,pts,steps=20,n=12):
 def sample(t):
  u=t*(len(pts)-1);i=min(len(pts)-2,int(u));f=u-i
  p0,p1,p2,p3=pts[max(0,i-1)],pts[i],pts[i+1],pts[min(len(pts)-1,i+2)]
  return [0.5*(2*p1[k]+(-p0[k]+p2[k])*f+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*f*f+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*f*f*f) for k in range(5)]
 v=[];f=[]
 for j in range(steps+1):
  t=j/steps;q=sample(t);p=Vector(q[:3]);tan=Vector(sample(min(1,t+.015))[:3])-Vector(sample(max(0,t-.015))[:3]);tan.normalize()
  outward=Vector((p.x,p.y*.35+.033,p.z));outward.normalize();side=tan.cross(outward);side.normalize();up=side.cross(tan);up.normalize()
  for k in range(n):a=2*PI*k/n;v.append(tuple(p+side*(math.cos(a)*max(.003,q[3]))+up*(math.sin(a)*max(.003,q[4]))))
 for j in range(steps):
  for k in range(n):a=j*n+k;b=j*n+(k+1)%n;f.append((a,b,b+n,a+n))
 f.extend([tuple(reversed(range(n))),tuple(steps*n+k for k in range(n))]);return obj(name,v,f)

# Independently redrawn portrait landmarks from Annual 17 panels:
# squared, not ball-like forehead; sloping zygomatic/temple planes;
# a broad chin ledge, triangular jaw silhouette and straighter nose.
# At each horizontal elevation we draw explicit front-to-side cross sections
# instead of inflating a round ellipsoid. Values are artist-selected world
# coordinates, not copied or projected comic textures.
FACE=[(-.155,.027,.035,0,.005),(-.146,.039,.044,0,.012),(-.133,.047,.057,0,.014),(-.116,.055,.070,0,.009),(-.097,.067,.080,0,.002),(-.077,.079,.086,0,-.001),(-.052,.086,.090,0,-.004),(-.026,.098,.091,0,-.005),(-.003,.101,.092,0,-.006),(.021,.098,.094,0,-.006),(.043,.096,.092,0,-.007),(.065,.100,.093,0,-.008),(.090,.097,.090,0,-.010),(.116,.086,.080,0,-.010),(.139,.064,.068,0,-.010),(.155,.026,.033,0,-.010),(.161,.004,.004,0,-.010)]
# Closed single-shell golden hairstyle. The broad curved crest follows the
# left forehead and the close-cut sides seen on pages 19, 21 and 27. This
# directly authors the silhouette and root-to-tip wave field, avoiding
# separate tubular curls or gaps between the scalp and forelock.
hv=[];hf=[];N=168;M=76
def scalp(a,t):
 si,co=math.sin(a),math.cos(a)
 front=max(0,co);rear=max(0,-co)
 part=bell(si,.42,.40)*front
 sweep=bell(si,-.55,.44)*front
 theta_max=1.53-.56*front+.47*sweep-.16*part+.50*rear
 theta_max+=.075*math.sin(a*3.0+.8)*front
 theta_max+=(.033+.028*(1-rear))*math.cos(a*15.0+.5)*(.32+.68*(1-front))
 theta_max+=.16*bell(abs(si),.95,.14)*bell(co,.15,.28)-.10*bell(abs(si),1,.10)*bell(co,-.12,.23)
 theta=.012+(theta_max-.012)*t
 y=.023+.160*math.cos(theta)
 rx=.111*math.sin(theta);rz=.115*math.sin(theta);cz=-.010
 if FACE[0][0]<=y<=FACE[-1][0]:
  frx,frz,_,fcz=interp(FACE,y);rx=max(rx,frx+.006);rz=max(rz,frz+.008);cz=fcz
 phase=a*14+theta*13+4.5*math.sin(theta*2.35+a*.85)
 wave=(.5+.5*math.cos(phase))**2
 swell=.013*bell(si,-.46,.65)*bell(theta,.73,.62)*front
 taper=math.sin(theta)**.8
 ridge=(.0020+.0045*front)*wave*taper
 rx+=swell*.45+ridge;rz+=swell+ridge
 y+=.011*bell(si,-.39,.72)*bell(theta,.40,.46)+.005*wave*taper
 return (rx*si,y,cz+rz*co)
for j in range(M+1):
 for i in range(N):hv.append(scalp(2*PI*i/N,j/M))
for j in range(M):
 for i in range(N):
  k=j*N+i;l=j*N+(i+1)%N;hf.append((k,k+N,l+N,l))
# Smooth inner cap welded to the outer rim; narrow tapered edge follows
# the actual forehead with no floating arch. All original model geometry.
inner=[(x*.82,.023+(y-.023)*.82,-.010+(z+.010)*.82) for x,y,z in hv]
n=len(hv);outer=list(hf);hf+=[tuple(n+k for k in reversed(f)) for f in outer]
for j in [0,M]:
 for i in range(N):
  k=j*N+i;l=j*N+(i+1)%N;hf.append((k,l,l+n,k+n))
# Low-relief, individually authored wave ridges, smoothly joined to the
# underlying cap. Their centers follow the actual surface so the forelock
# cannot become a detached arch. Variation at the sides mimics the short hair.
def wave_lock(name,controls):
 path=[]
 for a,t,w,d in controls:
  x,y,z=scalp(a,t);path.append((x,y,z,w,d))
 return lock(name,path,steps=36,n=20)
curves=[
 # Primary folded wave curving over the forehead and back into the temple.
 [(.64,.40,.005,.004),(.45,.58,.013,.009),(.04,.67,.017,.012),(-.38,.77,.019,.011),(-.75,.89,.017,.009),(-.83,.97,.013,.006),(-.57,.99,.008,.004),(-.43,.93,.003,.002)],
 # Nested wave ridges underneath and above, not parallel rigid spikes.
 [(.63,.30,.005,.003),(.38,.42,.011,.007),(-.02,.48,.017,.010),(-.46,.57,.018,.010),(-.86,.71,.016,.008),(-1.04,.86,.010,.006),(-.86,.96,.003,.003)],
 [(.55,.20,.004,.003),(.22,.30,.010,.006),(-.18,.35,.015,.009),(-.62,.44,.017,.009),(-1.02,.60,.014,.008),(-1.28,.77,.008,.004),(-1.20,.96,.004,.003)],
 [(.34,.10,.004,.003),(-.13,.20,.010,.007),(-.66,.30,.014,.008),(-1.10,.45,.015,.007),(-1.47,.65,.010,.005),(-1.47,.88,.004,.003)],
 # Three fine side swept tiers on the short right side of the part.
 [(.56,.38,.003,.002),(.96,.49,.012,.006),(1.19,.65,.015,.007),(1.20,.80,.008,.005),(1.08,.93,.004,.002)],
 [(.86,.28,.003,.002),(1.25,.45,.010,.006),(1.48,.65,.012,.006),(1.49,.87,.006,.004),(1.37,.98,.003,.002)],
 [(1.11,.23,.003,.002),(1.56,.43,.009,.005),(1.78,.65,.011,.006),(1.76,.87,.006,.004),(1.63,.98,.003,.002)],
 # Tapered temple tufts around both ears, distinct from crown waves.
 [(-1.16,.66,.005,.003),(-1.40,.79,.012,.006),(-1.47,.93,.008,.005),(-1.34,.99,.003,.002)],
 [(-1.51,.70,.005,.003),(-1.64,.85,.010,.005),(-1.67,.97,.004,.003),(-1.55,.99,.003,.002)],
 [(1.32,.70,.005,.003),(1.46,.85,.009,.005),(1.43,.99,.003,.002)],
 [(1.64,.72,.005,.003),(1.73,.88,.009,.005),(1.64,.99,.003,.002)],
 # Crown to nape: narrow grouped arcs curl toward a natural cowlick.
 [(1.85,.28,.004,.003),(2.11,.47,.010,.005),(2.37,.67,.011,.006),(2.46,.85,.008,.004),(2.37,.99,.003,.002)],
 [(2.17,.25,.004,.003),(2.46,.47,.010,.006),(2.72,.69,.012,.006),(2.81,.88,.006,.004),(2.78,.99,.003,.002)],
 [(2.53,.18,.003,.002),(2.87,.40,.009,.005),(3.04,.65,.011,.006),(3.13,.84,.006,.004),(3.10,.98,.003,.002)],
 [(-1.57,.34,.003,.002),(-1.88,.49,.010,.006),(-2.08,.68,.013,.006),(-2.13,.90,.006,.003),(-2.03,.99,.003,.002)],
 [(-1.92,.28,.003,.002),(-2.17,.46,.010,.006),(-2.43,.67,.011,.006),(-2.45,.88,.006,.004),(-2.39,.99,.003,.002)],
 [(-2.28,.23,.003,.002),(-2.58,.44,.009,.005),(-2.79,.65,.010,.006),(-2.90,.87,.006,.004),(-2.86,.99,.003,.002)]
]
hair=remesh([obj('One piece vintage side part',hv+inner,hf)]+[wave_lock('scalp-fitted sweep '+str(i),p) for i,p in enumerate(curves)],'202 layered era-correct golden hairstyle',.00185,18000,4)
# Serialize using Johnny original format; no comic refs embedded, no body regeneration.
def linear(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def colorbytes(c):return [round(clamp(linear(q),0,1)*255) for q in c]
def blend(a,b,t):return [mix(x,y,t) for x,y in zip(a,b)]
def hair_color(v):
 x,y,z=v;a=math.atan2(x,z+.010);theta=math.acos(clamp((y-.023)/.160,-1,1));phase=a*14+theta*13+4.5*math.sin(theta*2.35+a*.85)
 groove=.5+.5*math.cos(phase)
 light=clamp(.54+.22*groove+.24*clamp((y+.016)/.18,0,1),0,1)
 return blend((.69,.39,.018),(1.,.92,.20),light)
def b64(fmt,data):return base64.b64encode(struct.pack('<'+fmt*len(data),*data)).decode()
def export(o,color=None,eye=False,largest=False):
 me=o.data;me.calc_loop_triangles();keep=set(range(len(me.vertices)))
 if largest:
  adj=[set() for _ in me.vertices]
  for e in me.edges:a,b=e.vertices;adj[a].add(b);adj[b].add(a)
  remaining=keep.copy();best=set()
  while remaining:
   todo=[next(iter(remaining))];seen=set()
   while todo:
    k=todo.pop()
    if k in seen:continue
    seen.add(k);todo.extend(adj[k]-seen)
   remaining-=seen
   if len(seen)>len(best):best=seen
  keep=best
 indexes={old:new for new,old in enumerate(sorted(keep))};p=[];idx=[];uv=[];c=[]
 for i in sorted(keep):
  x,y,z=me.vertices[i].co;p.extend(round(q*16000) for q in (x,y,z))
  c.extend(colorbytes(ec[i] if eye else color((x,y,z))))
  angle=(math.atan2(x,z)/(2*PI)+.5)%1;uv.extend([round(angle*65535),round(clamp((y+.17)/.39,0,1)*65535)])
 for tri in me.loop_triangles:
  a=list(tri.vertices)
  if any(i not in keep for i in a):continue
  idx.extend(indexes[i] for i in a)
 return {'vertices':len(p)//3,'triangles':len(idx)//3,'p':b64('h',p),'i':b64('H',idx),'c':b64('B',c),'uv':b64('H',uv)}
previous=Path('johnny-head-data.js').read_text()
old=json.loads(previous[previous.index('export const JOHNNY_HEAD=')+len('export const JOHNNY_HEAD='):].rstrip().rstrip(';'))
old['hair']=export(hair,hair_color,largest=True)
Path('johnny-head-data.js').write_text('// Original 201 landmark-led face and 202 layered hair; generated from art/sculpt-johnny-hair202.py.\nexport const JOHNNY_HEAD='+json.dumps(old,separators=(',',':'))+';\n')
print({k:(v['vertices'],v['triangles']) for k,v in old.items()})
