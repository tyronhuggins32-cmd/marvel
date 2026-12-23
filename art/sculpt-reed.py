"""Original Reed Richards sculpt, reference Annual 17 pages 21, 22, 35, 38. Run in Blender headless. No comic scans distributed."""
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
# Tall, lean 1983 Byrne silhouette; V-shaped upper torso, long tapered limbs,
# anatomical collarbone, sternum, deltoids and knee volumes. The original clay
# parts are union-remeshed; no separate body primitives are shipped.
def relief(x,y,c):
 f=max(0,c)**2;r=max(0,-c)**2
 return f*(.020*bell(abs(x),.104,.076)*bell(y,1.397,.09)-.008*bell(x,0,.029)*bell(y,1.39,.10)+.004*bell(abs(x),.055,.05)*bell(y,1.17,.12))-r*(.012*bell(abs(x),.105,.08)*bell(y,1.39,.16)+.012*bell(abs(x),.09,.075)*bell(y,.96,.11))
parts=[shell('Reed long athletic torso',[ 
 (.839,.115,.089,0,-.006),(.905,.169,.116,0,-.009),(.985,.178,.123,0,-.005),(1.063,.154,.107,0,-.001),(1.14,.158,.110,0,0),(1.233,.185,.127,0,0),(1.32,.222,.143,0,-.005),(1.41,.248,.158,0,-.002),(1.487,.252,.139,0,-.005),(1.546,.197,.112,0,-.006),(1.584,.110,.079,0,-.002),(1.606,.068,.066,0,0)],64,relief)]
parts.append(shell('neck collar transition',[(1.565,.080,.072,0,0),(1.62,.066,.063,0,0),(1.681,.057,.054,0,.003),(1.713,.055,.053,0,.004),(1.733,.056,.051,0,.005)],48,spacing=.009))
for s in (-1,1):
 parts.append(shell('deltoid to elbow',[(1.126,.054,.052,s*.277,0),(1.16,.059,.058,s*.270,0),(1.245,.069,.071,s*.261,.002),(1.34,.080,.077,s*.250,-.002),(1.437,.086,.078,s*.239,0),(1.493,.081,.073,s*.230,0),(1.542,.041,.042,s*.216,-.001)],48))
 parts.append(shell('forearm',[(.883,.039,.038,s*.302,.006),(.938,.046,.042,s*.296,.002),(1.016,.059,.054,s*.287,-.003),(1.089,.065,.060,s*.278,-.005),(1.16,.054,.053,s*.271,0)],44))
 parts.append(shell('gloved palm',[(.803,.039,.027,s*.307,.015),(.835,.048,.034,s*.307,.009),(.874,.043,.034,s*.303,.008),(.902,.039,.037,s*.300,.006)],44))
 for i in range(4):
  x=s*(.274+i*.021);length=[.051,.068,.064,.051][i];tip=.817-length
  parts.append(shell('long gloved digit',[(tip,.006,.007,x,.029),(tip+.012,.011,.011,x,.032),(.803,.012,.013,x,.017),(.834,.012,.014,x,.005)],22,spacing=.005))
 parts.append(shell('thumb',[(.804,.008,.010,s*.252,.045),(.820,.014,.014,s*.247,.039),(.854,.017,.016,s*.269,.024),(.882,.014,.015,s*.279,.009)],28,spacing=.005))
 parts.append(shell('hip and long thigh',[(.456,.062,.070,s*.106,.004),(.516,.068,.078,s*.107,.003),(.60,.081,.088,s*.107,-.002),(.724,.096,.095,s*.106,-.010),(.84,.103,.109,s*.104,-.013),(.925,.099,.114,s*.103,-.009),(.986,.073,.090,s*.099,-.002)],48,lambda x,y,c:max(0,c)*.008*bell(abs(x),.108,.06)*bell(y,.71,.13)))
 parts.append(shell('shaped shin and calf',[(.071,.050,.049,s*.108,0),(.132,.048,.050,s*.107,-.003),(.22,.056,.061,s*.107,-.011),(.32,.078,.077,s*.106,-.021),(.416,.074,.072,s*.106,-.013),(.485,.061,.067,s*.106,.007),(.527,.058,.065,s*.106,.005)],48))
 parts.append(shell('white boot anatomical instep',[(.007,.059,.111,s*.108,.041),(.025,.068,.127,s*.108,.045),(.052,.065,.118,s*.108,.038),(.079,.058,.095,s*.108,.026),(.112,.050,.059,s*.108,.004),(.142,.047,.048,s*.108,0)],44))
body=remesh(parts,'Reed continuous remeshed costume anatomy',.0065,23000,4)
# Skeleton matches annual-models gait handles' exact rest pose.
# root/spine pivots are driven together; hips independent for planted feet.
bn=['Reed body','left shoulder','left elbow','right shoulder','right elbow','left hip','left knee','left ankle','right hip','right knee','right ankle']
rg=bpy.data.armatures.new('Reed rig'); rig=bpy.data.objects.new('Reed connected rig',rg);bpy.context.collection.objects.link(rig)
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT')
def bone(name,h,t,parent=None):
 b=rg.edit_bones.new(name);b.head=h;b.tail=t
 if parent:b.parent=rg.edit_bones[parent]
 return b
bone('Reed body',(0,.90,0),(0,1.62,0))
for s,tag in [(-1,'left'),(1,'right')]:
 bone(tag+' shoulder',(s*.237,1.476,0),(s*.275,1.135,0),'Reed body')
 bone(tag+' elbow',(s*.275,1.135,0),(s*.307,.802,.008),tag+' shoulder')
 bone(tag+' hip',(s*.106,.918,0),(s*.106,.481,0),'Reed body')
 bone(tag+' knee',(s*.106,.481,0),(s*.108,.048,0),tag+' hip')
 bone(tag+' ankle',(s*.108,.048,0),(s*.108,.048,.149),tag+' knee')
bpy.ops.object.mode_set(mode='OBJECT');body.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
weights=[]
for v in body.data.vertices:
 vals=[(bn.index(body.vertex_groups[g.group].name),g.weight) for g in v.groups if body.vertex_groups[g.group].name in bn and g.weight>.004]
 vals=sorted(vals,key=lambda q:q[1],reverse=True)[:4];total=sum(q[1] for q in vals)
 if not total:raise Exception('unweighted Reed vertex')
 weights.append([(i,w/total) for i,w in vals])
# Reference: narrow mature face, high temples, receding forehead curl,
# straight prominent nose, angular cheek plane, strong taper to flat chin.
FACE=[(-.156,.032,.040,0,.023),(-.145,.053,.059,0,.019),(-.123,.070,.071,0,.011),(-.091,.086,.079,0,.001),(-.049,.094,.087,0,-.003),(-.006,.103,.094,0,-.003),(.043,.106,.094,0,-.006),(.085,.105,.093,0,-.007),(.119,.100,.088,0,-.007),(.149,.079,.076,0,-.008),(.168,.035,.038,0,-.008),(.176,.003,.003,0,-.007)]
def face_relief(x,y,c):
 f=max(0,c)**2.7;ax=abs(x)
 cheeks=.014*bell(ax,.065,.029)*bell(y,-.011,.035)
 hollows=-.009*bell(ax,.073,.026)*bell(y,-.067,.028)
 sockets=-.012*bell(ax,.043,.026)*bell(y,.025,.018)
 brow=.011*bell(ax,.044,.028)*bell(y,.052,.018)
 bridge=.024*bell(x,0,.014)*bell(y,.009,.052)
 nose=.017*bell(x,0,.017)*bell(y,-.033,.021)
 wings=.008*bell(ax,.017,.010)*bell(y,-.040,.010)
 lips=.007*bell(x,0,.036)*(bell(y,-.080,.010)+.7*bell(y,-.092,.010))
 chin=.011*bell(x,0,.038)*bell(y,-.123,.023)
 return f*(cheeks+hollows+sockets+brow+bridge+nose+wings+lips+chin)
face_parts=[shell('adult angular face sculpt',FACE,100,face_relief,.0025)]
for s in (-1,1):
 face_parts.append(shell('ear helix',[(-.047,.008,.011,s*.097,-.004),(-.033,.014,.017,s*.103,-.006),(-.010,.017,.021,s*.107,-.007),(.017,.014,.019,s*.105,-.006),(.034,.009,.013,s*.099,-.004),(.044,.004,.004,s*.094,-.003)],38,lambda x,y,c:-max(0,c)*.005*bell(abs(x),.108,.009)*bell(y,.001,.020),.0028))
face=remesh(face_parts,'Reed unified face and ear sculpt',.0022,13500,4)
# Fit eye patches against the *actual* reconstructed surface, not an idealized sphere.
from mathutils.bvhtree import BVHTree
tree=BVHTree.FromObject(face,bpy.context.evaluated_depsgraph_get())
def front(x,y):
 loc,normal,index,d=tree.ray_cast(Vector((x,y,.42)),Vector((0,0,-1)),1.0)
 return loc.z if loc is not None else .07
def linear(x):return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
def face_color(x,y,z):
 f=clamp((z-.023)/.051,0,1);col=[.96,.73,.63]
 # Soft drawn cheek streaks; darker side planes and jaw, sharply curved brow,
 # separated upper/lower lips, two small nostrils and subtle forehead crease.
 jaw=bell(abs(x),.068,.026)*bell(y,-.083,.057)*f
 cheek=bell(abs(x),.077,.020)*bell(y,-.020,.033)*f
 browline=.050+.007*bell(abs(x),.043,.023)-.010*bell(abs(x),.073,.013)
 brow=bell(y,browline,.0055)*bell(abs(x),.044,.030)*f
 nostril=bell(abs(x),.017,.006)*bell(y,-.042,.004)*f
 mouth=bell(y,-.085-.002*bell(x,0,.017),.0025)*bell(x,0,.033)*f
 upper=bell(y,-.080,.006)*bell(x,0,.031)*f
 lower=bell(y,-.092,.005)*bell(x,0,.030)*f
 forehead=bell(y,.078+.010*bell(x,0,.030),.0018)*bell(x,0,.040)*f
 ear=bell(abs(x),.111,.011)*bell(y,.002,.023)
 for target,w in [([.77,.49,.40],jaw*.24),([.83,.56,.43],cheek*.25),([.32,.20,.14],brow*.98),([.40,.19,.15],nostril*.86),([.33,.15,.13],mouth*.98),([.78,.46,.40],upper*.56),([.91,.61,.52],lower*.42),([.74,.46,.36],forehead*.24),([.70,.41,.32],ear*.45)]:
  col=[mix(a,b,w) for a,b in zip(col,target)]
 return [linear(q) for q in col]
# Continuous scalp volume. Brown swept-short curls cover the crown; high
# white side burns taper tightly around each ear into the rear nape. The cap
# silhouette recedes at both temples and leaves the tall forehead uncovered.
hv=[];hf=[];hn=108;hm=44
for j in range(hm+1):
 for i in range(hn):
  a=2*PI*i/hn;si,co=math.sin(a),math.cos(a);fr=max(0,co)
  # Hairline is higher over forehead, low over sideburns/back. Slight widow curl is separate clay then fused.
  tmax=1.78-.90*fr+.17*max(0,-co)+.06*abs(si)
  theta=.016+(tmax-.016)*j/hm
  y=.040+.155*math.cos(theta)
  rx,rz,_,cz=interp(FACE,clamp(y,FACE[0][0],FACE[-1][0]))
  crown=clamp((y-.10)/.09,0,1)
  # low curling waves, not stacked sausage locks or pompadour
  curl=(.0021*math.sin(a*17+theta*15+2.3*math.sin(a*5-theta*8))+.0013*math.cos(a*26-theta*12))*math.sin(theta)**.4
  rx=max(.112*math.sin(theta),rx+.0065+curl+.002*crown)
  rz=max(.115*math.sin(theta),rz+.007+curl+.002*crown)
  z=cz+rz*co
  if co>0:z+=max(0,face_relief(rx*si,y,co))*.8
  hv.append((rx*si,y,z))
for j in range(hm):
 for i in range(hn):a=j*hn+i;b=j*hn+(i+1)%hn;hf.append((a,b,b+hn,a+hn))
N=len(hv);inner=[(x*.965,.041+(y-.041)*.958,-.006+(z+.006)*.965) for x,y,z in hv]
hf += [tuple(N+k for k in reversed(f)) for f in list(hf)]
for j in (0,hm):
 for i in range(hn):a=j*hn+i;b=j*hn+(i+1)%hn;hf.append((a,b,b+N,a+N))
hair_parts=[obj('continuous hair cap with receding temple line',hv+inner,hf)]
# Receding front curl bends down at center-right reference. Short closely
# packed ridges are baked into one mesh, with no detached strand objects.
hair_parts.append(lock('distinct forehead curl',[(.027,.169,.068,.009,.006),(.031,.149,.092,.010,.006),(.019,.134,.105,.009,.005),(.003,.124,.107,.006,.003),(.009,.118,.105,.003,.002)],steps=34,n=14))
for i in range(17):
 x=-.084+i*.0105;y=.176-.035*(abs(x)/.085)**1.5+.0035*math.sin(i*2.1)
 hair_parts.append(lock('short crown curl',[(x*.85,y-.013,.065,.009,.005),(x,y+.006,.037,.012,.006),(x+.005,y+.008,-.003,.010,.006),(x+.006,y-.005,-.040,.009,.005),(x*.94,y-.020,-.067,.004,.003)],steps=19,n=12))
hair=remesh(hair_parts,'Reed fused chestnut short curls and white temple cap',.0021,12000,3)
def hair_color(x,y,z):
 # silver temple wraps around the rear but never into the brown crown.
 side=abs(x);edge=.085+.018*bell(z,.066,.045)-.006*math.cos(z*30)
 feather=clamp((edge-y)/.013+.5,0,1)*clamp((side-.065)/.027,0,1)
 feather=max(feather,clamp((.062-y)/.017+.4,0,1)*clamp((-z-.035)/.044,0,1))
 grain=.5+.5*math.sin(x*210+z*160+math.sin(y*43+x*26)*2.3)
 curls=.5+.5*math.cos(x*85+z*67+y*110)
 t=.25+.50*grain+.25*curls
 brown=[mix(.23,.54,t),mix(.12,.33,t),mix(.06,.19,t)]
 white=[mix(.88,.99,t),mix(.90,.99,t),mix(.91,.99,t)]
 return [linear(mix(a,b,feather)) for a,b in zip(brown,white)]
# Surface-fitted eyes have adult narrower almond shape, lined lids and grey-blue irises.
ev=[];ef=[];ec=[]
for s in (-1,1):
 base=len(ev);cx=s*.044;cy=.024
 for j in range(15):
  v=j/14
  for i in range(37):
   t=i/18-1;x=cx+t*.026;half=.0089*max(0,1-t*t)**.72;y=cy+(v*2-1)*half+s*t*.0014
   z=front(x,y)+.0013+.0012*math.sin(PI*v);ev.append((x,y,z))
   r=math.hypot((x-cx)/.0078,(y-cy)/.0082)
   c=(.07,.075,.08) if r<.43 else (.34,.47,.55) if r<.92 else (.19,.30,.38) if r<1.08 else (.96,.93,.89)
   if v>.89 and abs(t)<.97:c=(.21,.13,.105)
   if (x-cx+.0024)**2+(y-cy-.0025)**2<.0017**2:c=(1,1,1)
   ec.append([linear(q) for q in c])
 for j in range(14):
  for i in range(36):a=base+j*37+i;ef.append((a,a+1,a+38,a+37))
eyes=obj('surface fitted eyes and dark lids',ev,ef)
# Quantized original geometry and bone heat weights (~.1mm precision).
def b64(v):return base64.b64encode(v).decode()
def export(o,color=None,eye=False,weights=None,largest=False):
 p=[];ix=[];c=[];jo=[];w=[]
 keep=set(range(len(o.data.vertices)))
 if largest:
  adj=[set() for _ in o.data.vertices]
  for e in o.data.edges:
   a,b=e.vertices;adj[a].add(b);adj[b].add(a)
  remaining=keep.copy();comps=[]
  while remaining:
   todo=[next(iter(remaining))];seen=set()
   while todo:
    k=todo.pop()
    if k in seen:continue
    seen.add(k);todo.extend(adj[k]-seen)
   remaining-=seen;comps.append(seen)
  keep=max(comps,key=len)
 indexes={old:new for new,old in enumerate(sorted(keep))}
 for i,v in enumerate(o.data.vertices):
  if i not in keep:continue
  x,y,z=v.co;p.extend([round(x*10000),round(y*10000),round(z*10000)])
  if color or eye:c.extend(round(clamp(q,0,1)*255) for q in (ec[i] if eye else color(x,y,z)))
  if weights:
   pairs=weights[i];js=[a for a,b in pairs];ws=[round(b*255) for a,b in pairs];ws[0]+=255-sum(ws);jo.extend(js+[0]*(4-len(js)));w.extend(ws+[0]*(4-len(ws)))
 for f in o.data.polygons:
  a=list(f.vertices)
  if any(n not in keep for n in a):continue
  a=[indexes[n] for n in a]
  for k in range(1,len(a)-1):ix.extend([a[0],a[k],a[k+1]])
 q={'vertices':len(p)//3,'triangles':len(ix)//3,'p':b64(struct.pack('<'+'h'*len(p),*p)),'i':b64(struct.pack('<'+'H'*len(ix),*ix))}
 if c:q['c']=b64(bytes(c))
 if jo:q['j']=b64(bytes(jo));q['w']=b64(bytes(w))
 return q
data={'body':export(body,weights=weights),'face':export(face,color=face_color),'hair':export(hair,color=hair_color,largest=True),'eyes':export(eyes,eye=True)}
Path('reed-sculpt-data.js').write_text('// Original Blender sculpt and baked heat weights; see art/sculpt-reed.py.\nexport const REED_SCULPT='+json.dumps(data,separators=(',',':'))+';\n')
print({k:(v['vertices'],v['triangles']) for k,v in data.items()})
