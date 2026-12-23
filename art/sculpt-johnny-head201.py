"""Original landmark-led Johnny Storm comic portrait, Annual 17 pp19,21,22,27,37. Head only. Run in Blender headless. No comic scans distributed."""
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
# Front planes and profile intentionally designed separately. The reference's
# flatter cheek surface and pronounced lower jaw remain legible at gameplay scale.
def depth_plane(u):
 # normalized x, normalized forward z
 keys=[(0,1),(.21,.993),(.41,.948),(.60,.861),(.76,.720),(.89,.485),(1,0)]
 for (x,z),(x1,z1) in zip(keys,keys[1:]):
  if x<=u<=x1:return interp([(k,v) for k,v in keys],u)[0]
 return 0
def portrait_surface():
 n=128;steps=148;v=[];f=[]
 for j in range(steps+1):
  y=mix(FACE[0][0],FACE[-1][0],j/steps);rx,rz,cx,cz=interp(FACE,y)
  for i in range(n):
   a=2*PI*i/n;u=math.sin(a);co=math.cos(a);x=rx*u
   z=cz+rz*(depth_plane(abs(u)) if co>=0 else co)
   weight=max(0,co)**1.3
   # Chiseled bridge drops from brow, prominent pointed tip with defined alar
   # wings, steep columella and philtrum, no balloon-like spherical nose.
   nosebase=.024*bell(x,0,.0145)*bell(y,.005,.047)
   nosepeak=.019*bell(x,0,.013)*bell(y,-.033,.013)
   nostrils=.008*bell(abs(x),.0155,.008)*bell(y,-.041,.009)
   nosecut=-.0025*bell(x,0,.018)*bell(y,-.052,.008)
   ridge=.010*bell(abs(x),.066,.024)*bell(y,-.006,.023)
   hollow=-.010*bell(abs(x),.060,.022)*bell(y,-.060,.030)
   sockets=-.017*bell(abs(x),.043,.024)*bell(y,.020,.017)
   brows=.014*bell(abs(x),.042,.028)*bell(y,.044,.013)
   tipchin=.013*bell(x,0,.042)*bell(y,-.120,.018)
   jaw=.007*bell(abs(x),.053,.018)*bell(y,-.098,.024)
   lip1=.0065*bell(x,0,.035)*bell(y,-.071,.006)
   lip2=.006*bell(x,0,.033)*bell(y,-.085,.008)
   lipline=-.0018*bell(x,0,.037)*bell(y,-.078,.0035)
   chincrease=-.0035*bell(x,0,.030)*bell(y,-.100,.0065)
   philtrum=-.004*bell(x,0,.006)*bell(y,-.057,.008)
   z+=weight*(nosebase+nosepeak+nostrils+nosecut+ridge+hollow+sockets+brows+tipchin+jaw+lip1+lip2+lipline+chincrease+philtrum)
   v.append((x,y,z))
 for j in range(steps):
  for i in range(n):
   k=j*n+i;l=j*n+(i+1)%n;f.append((k,l,l+n,k+n))
 f.extend([tuple(reversed(range(n))),tuple(steps*n+i for i in range(n))])
 return obj('Hand-landmarked portrait surface',v,f)
face_parts=[portrait_surface()]
# Fused ear anatomy with distinct helix and recessed concha.
for side in (-1,1):
 face_parts.append(shell('ear helix',[(-.060,.005,.010,side*.091,-.011),(-.048,.011,.016,side*.098,-.009),(-.024,.015,.019,side*.102,-.008),(-.004,.016,.020,side*.103,-.008),(.017,.012,.015,side*.101,-.008),(.030,.008,.010,side*.096,-.009),(.042,.004,.003,side*.092,-.009)],52,lambda x,y,c:-max(0,c)*.008*bell(abs(x),.105,.009)*bell(y,-.012,.022),.0023))
face=remesh(face_parts,'Johnny 201 reference portrait angular skin and ears',.00182,16800,5)
from mathutils.bvhtree import BVHTree
tree=BVHTree.FromObject(face,bpy.context.evaluated_depsgraph_get())
def front(x,y):
 loc,normal,index,d=tree.ray_cast(Vector((x,y,.42)),Vector((0,0,-1)),1)
 return loc.z if loc else .07
# Fitted almond eye patches with recessed eyelid edge and painted iris.
ev=[];ef=[];ec=[]
for side in (-1,1):
 cx=side*.042;cy=.019;N=72;R=20
 base=len(ev)
 for j in range(R+1):
  v=j/R
  for i in range(N+1):
   u=i/N;t=2*u-1;x=cx+t*.0237
   half=.0074*max(0,1-t*t)**.84
   y=cy+(2*v-1)*half+.0035*side*t
   z=front(x,y)+.0021+.0014*max(0,1-t*t)*math.sin(PI*v)
   ev.append((x,y,z))
   rad=math.hypot((x-cx)/.0090,(y-cy)/.0101)
   if rad<.47:col=(.035,.042,.064)
   elif rad<.86:col=(.22,.36,.45)
   elif rad<1.06:col=(.10,.19,.27)
   else:col=(.94,.90,.81)
   if v>.86 and abs(t)<.99:col=(.16,.080,.047)
   if v<.052 and abs(t)<.99:col=(.43,.23,.16)
   if (x-cx+.0023)**2+(y-cy-.003)**2<.00165**2:col=(1,1,1)
   ec.append(col)
 for j in range(R):
  for i in range(N):
   a=base+j*(N+1)+i;ef.append((a,a+1,a+N+2,a+N+1))
eyes=obj('surface fitted almond eyes',ev,ef)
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
 theta_max=1.55-.55*front+.45*sweep-.15*part+.56*rear
 theta_max+=.08*math.sin(a*3.0+.8)*front+.045*math.cos(a*12.0)*(.4+.6*front)
 theta=.012+(theta_max-.012)*t
 y=.023+.160*math.cos(theta)
 rx=.114*math.sin(theta);rz=.118*math.sin(theta);cz=-.010
 if FACE[0][0]<=y<=FACE[-1][0]:
  frx,frz,_,fcz=interp(FACE,y);rx=max(rx,frx+.007);rz=max(rz,frz+.010);cz=fcz
 phase=a*11+theta*11+3.6*math.sin(theta*2.0+a*.85)
 wave=(.5+.5*math.cos(phase))**2
 swell=.014*bell(si,-.46,.65)*bell(theta,.73,.62)*front
 taper=math.sin(theta)**.8
 ridge=(.0030+.006*front)*wave*taper
 rx+=swell*.45+ridge;rz+=swell+ridge
 y+=.017*bell(si,-.39,.72)*bell(theta,.40,.46)+.005*wave*taper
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
 [( .66,.35,.009,.005),(.39,.52,.019,.009),(-.17,.57,.023,.011),(-.60,.72,.024,.010),(-.94,.86,.018,.008),(-.65,.98,.012,.006),(-.35,.92,.003,.003)],
 [( .50,.21,.006,.004),(.12,.32,.017,.008),(-.38,.44,.022,.010),(-.88,.57,.021,.010),(-1.14,.75,.016,.009),(-1.18,.93,.007,.004)],
 [( .34,.15,.004,.003),(-.36,.23,.014,.007),(-1.,.41,.020,.009),(-1.47,.61,.017,.007),(-1.65,.83,.009,.004),(-1.65,.97,.003,.002)],
 [( .57,.34,.006,.003),(.91,.48,.015,.008),(1.13,.64,.018,.007),(1.24,.83,.014,.006),(1.21,.97,.005,.003)],
 [( 1.00,.28,.005,.003),(1.39,.48,.015,.007),(1.64,.67,.017,.007),(1.83,.89,.008,.004),(1.93,.98,.003,.002)],
 [( 1.70,.38,.005,.003),(2.17,.59,.013,.007),(2.52,.78,.015,.006),(2.70,.96,.005,.004)],
 [(-1.48,.32,.005,.003),(-1.93,.54,.015,.007),(-2.32,.75,.018,.007),(-2.49,.94,.006,.003)],
 [(-2.20,.30,.004,.003),(-2.63,.54,.015,.006),(-2.86,.79,.016,.007),(-2.94,.97,.004,.003)]
]
hair=remesh([obj('One piece vintage side part',hv+inner,hf)]+[wave_lock('scalp-fitted sweep '+str(i),p) for i,p in enumerate(curves)],'201 golden side part with connected scalp',.0020,16000,3)
# Serialize using Johnny original format; no comic refs embedded, no body regeneration.
def linear(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def colorbytes(c):return [round(clamp(linear(q),0,1)*255) for q in c]
def blend(a,b,t):return [mix(x,y,t) for x,y in zip(a,b)]
def face_color(v):
 x,y,z=v;a=abs(x);f=clamp((z-.018)/.070,0,1)
 base=(.965,.783,.660)
 warmth=.19*bell(a,.064,.035)*bell(y,-.020,.040)*f
 cheekshade=.12*bell(a,.074,.026)*bell(y,-.069,.034)*f
 eye=.13*bell(a,.045,.030)*bell(y,.016,.026)*f
 ear=.30*bell(a,.105,.010)*bell(y,-.016,.022)*bell(z,-.005,.024)
 result=blend(base,(.83,.49,.34),warmth+cheekshade+eye+ear)
 return result
def hair_color(v):
 x,y,z=v;a=math.atan2(x,z+.010);theta=math.acos(clamp((y-.023)/.158,-1,1));phase=a*9+theta*8.5+2.5*math.sin(theta*2.3+a*.65)
 groove=(.5+.5*math.cos(phase))
 light=clamp(.40+.30*groove+.24*clamp((y+.016)/.18,0,1),0,1)
 return blend((.55,.30,.035),(1.,.86,.25),light)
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
data={'face':export(face,face_color,largest=True),'hair':export(hair,hair_color,largest=True),'eyes':export(eyes,eye=True)}
Path('johnny-head-data.js').write_text('// Original landmark-led head and fitted eyes; generated from art/sculpt-johnny-head201.py.\nexport const JOHNNY_HEAD='+json.dumps(data,separators=(',',':'))+';\n')
print({k:(v['vertices'],v['triangles']) for k,v in data.items()})
