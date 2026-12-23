"""Original Johnny Storm facial and swept-hair sculpt, Annual 17 pp 19–22, Annual 18 human costume; head only. Run in Blender headless. No comic scans distributed."""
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

# Youthful Byrne face with a tapered angular lower jaw and prominent cheek
# ridge, clean cheek hollow, narrow straight nose and defined chin.
FACE=[(-.143,.026,.034,0,.021),(-.134,.044,.049,0,.020),(-.115,.060,.061,0,.012),(-.086,.077,.073,0,.003),(-.050,.091,.084,0,-.003),(-.012,.101,.090,0,-.004),(.024,.103,.093,0,-.006),(.062,.101,.093,0,-.008),(.102,.092,.085,0,-.009),(.131,.073,.070,0,-.010),(.151,.040,.046,0,-.010),(.159,.004,.004,0,-.010)]
def face_relief(x,y,c):
 f=max(0,c)**2.7;a=abs(x)
 cheek=.014*bell(a,.063,.033)*bell(y,-.012,.032)
 hollow=-.006*bell(a,.067,.030)*bell(y,-.059,.029)
 socket=-.012*bell(a,.043,.024)*bell(y,.021,.016)
 brow=.012*bell(a,.043,.033)*bell(y,.046,.015)
 bridge=.022*bell(x,0,.014)*bell(y,.003,.047)
 tip=.020*bell(x,0,.017)*bell(y,-.034,.018)
 wings=.007*bell(a,.018,.010)*bell(y,-.043,.011)
 lip=.007*bell(x,0,.037)*(bell(y,-.075,.008)+.60*bell(y,-.085,.009))
 chin=.012*bell(x,0,.035)*bell(y,-.115,.022)
 return f*(cheek+hollow+socket+brow+bridge+tip+wings+lip+chin)
face_parts=[shell('sculpted young angular anatomy',FACE,108,face_relief,.0025)]
for side in (-1,1):
 face_parts.append(shell('ear helix',[(-.053,.008,.011,side*.094,-.009),(-.040,.012,.017,side*.099,-.009),(-.016,.017,.020,side*.102,-.009),(.010,.014,.018,side*.101,-.009),(.031,.009,.011,side*.097,-.009),(.048,.004,.004,side*.092,-.009)],44,lambda x,y,c:-max(0,c)*.005*bell(abs(x),.104,.009)*bell(y,-.014,.022),.0028))
face=remesh(face_parts,'Johnny connected youthful face and ears',.00225,14000,4)
from mathutils.bvhtree import BVHTree
tree=BVHTree.FromObject(face,bpy.context.evaluated_depsgraph_get())
def front(x,y):
 loc,normal,index,d=tree.ray_cast(Vector((x,y,.42)),Vector((0,0,-1)),1)
 return loc.z if loc else .07
# Fitted almond eye patches with recessed eyelid edge and painted iris.
ev=[];ef=[];ec=[]
for side in (-1,1):
 cx=side*.043;cy=.019;N=44;R=14
 base=len(ev)
 for j in range(R+1):
  v=j/R
  for i in range(N+1):
   u=i/N;t=2*u-1;x=cx+t*.0235
   half=.0076*max(0,1-t*t)**.74
   y=cy+(2*v-1)*half+.0015*side*t
   z=front(x,y)+.0019+.0012*max(0,1-t*t)*math.sin(PI*v)
   ev.append((x,y,z))
   rad=math.hypot((x-cx)/.0072,(y-cy)/.0078)
   if rad<.43:col=(.075,.098,.126)
   elif rad<.86:col=(.24,.48,.68)
   elif rad<1.06:col=(.16,.30,.45)
   else:col=(.94,.91,.87)
   if v>.93 and abs(t)<.99:col=(.26,.18,.14)
   if v<.035 and abs(t)<.99:col=(.57,.40,.34)
   if (x-cx+.0023)**2+(y-cy-.003)**2<.00165**2:col=(1,1,1)
   ec.append(col)
 for j in range(R):
  for i in range(N):
   a=base+j*(N+1)+i;ef.append((a,a+1,a+N+2,a+N+1))
eyes=obj('surface fitted almond eyes',ev,ef)
# Real swept asymmetric vintage blond hairstyle, low tapered nape, broad
# W-shaped forelock rolling over left temple and side-part on wearer right.
# All clay waves are union-remeshed into one manifold asset.
hv=[];hf=[];n=112;m=49
for j in range(m+1):
 for i in range(n):
  a=2*PI*i/n;si,co=math.sin(a),math.cos(a)
  frontness=max(0,co);left=max(0,-si);rear=max(0,-co)
  theta_max=1.65-.60*frontness+.30*left*frontness+.43*rear
  theta=.014+(theta_max-.014)*j/m
  y=.027+.154*math.cos(theta)
  fx=.111*math.sin(theta);fz=.111*math.sin(theta)
  if FACE[0][0]<=y<=FACE[-1][0]:
   rx,rz,cx,cz=interp(FACE,y);fx=max(fx,rx+.005);fz=max(fz,rz+.006)
  else:cz=-.010
  trough=.0028*math.sin(a*13+theta*6.6)*math.sin(theta)
  crest=.007*bell(si,-.45,.58)*bell(theta,.73,.40)*bell(co,.72,.7)
  hv.append(((fx+trough+crest)*si,y,(fz+trough+crest)*co+cz))
for j in range(m):
 for i in range(n):
  a=j*n+i;b=j*n+(i+1)%n;hf.append((a,a+n,b+n,b))
# Close scalp shell before the union.
inner=[(x*.925,.028+(y-.028)*.925,-.009+(z+.009)*.925) for x,y,z in hv]
N=len(hv);outer=list(hf);hf+=[tuple(N+k for k in reversed(f)) for f in outer]
for j in [0,m]:
 for i in range(n):
  a=j*n+i;b=j*n+(i+1)%n;hf.append((a,b,b+N,a+N))
cap=obj('closed asymmetric scalp clay',hv+inner,hf)
waves=[
# expressive curl over the forehead
[(.051,.147,.046,.014,.008),(.027,.178,.056,.025,.012),(-.011,.182,.074,.029,.015),(-.051,.153,.099,.028,.016),(-.076,.106,.107,.027,.012),(-.071,.065,.100,.020,.011),(-.052,.046,.092,.014,.007),(-.032,.060,.094,.004,.003)],
# crown sweep sweeping backward and toward left temple
[(.057,.142,.017,.013,.008),(.022,.176,.023,.027,.012),(-.021,.185,.032,.030,.013),(-.061,.163,.053,.027,.012),(-.093,.121,.060,.019,.010),(-.109,.069,.047,.012,.006),(-.096,.027,.024,.004,.003)],
[(.065,.139,-.020,.013,.007),(.035,.170,-.023,.022,.012),(-.009,.181,-.024,.026,.013),(-.057,.167,-.044,.023,.011),(-.091,.129,-.066,.020,.010),(-.105,.067,-.066,.015,.006),(-.092,.018,-.065,.005,.003)],
# short right-side tapered sweep from distinct part
[(.058,.146,.065,.010,.005),(.082,.127,.066,.018,.010),(.103,.095,.051,.021,.011),(.112,.057,.032,.016,.009),(.100,.019,.015,.010,.006),(.095,.008,-.009,.003,.002)],
[(.068,.139,.013,.010,.005),(.094,.112,-.009,.019,.010),(.111,.077,-.030,.018,.008),(.109,.039,-.051,.015,.007),(.086,.005,-.079,.006,.003)],
# nape contours - lower and close to head, never spiky
[(.049,.133,-.064,.016,.007),(.007,.151,-.087,.025,.010),(-.032,.131,-.106,.024,.009),(-.065,.083,-.114,.020,.008),(-.060,.017,-.105,.012,.006),(-.036,-.028,-.091,.005,.003)],
[(.068,.104,-.067,.014,.007),(.065,.057,-.103,.021,.010),(.034,.005,-.111,.018,.007),(.013,-.034,-.103,.008,.004)],
[(-.015,.130,-.101,.012,.006),(-.040,.090,-.120,.019,.009),(-.038,.039,-.126,.017,.008),(-.014,-.018,-.113,.010,.005)],
]
def flatten_wave(p,i):
 # Lower broad locks into the scalp instead of looking like separate tubes.
 # The forehead curl keeps its visible terminal flick at the temple.
 return [(x*.972,.028+(y-.028)*(.975 if i==0 else .945),-.009+(z+.009)*(.958 if i==0 else .928),w*(.91 if i==0 else .88),d*.77) for x,y,z,w,d in p]
hair=remesh([cap]+[lock('swept forelock '+str(i),flatten_wave(p,i),steps=32,n=20) for i,p in enumerate(waves)],'Johnny fused golden swept wave',.0023,13500,4)
# Serialize using Johnny original format; no comic refs embedded, no body regeneration.
def linear(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def colorbytes(c):return [round(clamp(linear(q),0,1)*255) for q in c]
def blend(a,b,t):return [mix(x,y,t) for x,y in zip(a,b)]
def face_color(v):
 x,y,z=v;f=clamp((z-.005)/.085,0,1)
 base=(.945,.75,.615)
 warm=bell(abs(x),.067,.034)*bell(y,-.019,.032)*f
 return blend(base,(.91,.64,.50),.25*warm)
def hair_color(v):
 x,y,z=v;a=math.atan2(x,z+.009)
 # Broad golden highlight, warm shadows and restrained grooves.
 groove=.5+.5*math.sin(a*13+y*53+z*23)
 bright=clamp(.58+.18*groove+.21*clamp((y-.035)/.15,0,1),0,1)
 return blend((.47,.245,.025),(1.,.84,.28),bright)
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
data={'face':export(face,face_color),'hair':export(hair,hair_color,largest=True),'eyes':export(eyes,eye=True)}
Path('johnny-head-data.js').write_text('// Original Blender face, hair and fitted eyes; generated from art/sculpt-johnny-head197.py.\nexport const JOHNNY_HEAD='+json.dumps(data,separators=(',',':'))+';\n')
print({k:(v['vertices'],v['triangles']) for k,v in data.items()})
