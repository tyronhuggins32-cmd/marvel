"""Original mesh sculpt and remesh for Annual 17 Johnny.
Run Blender headless: blender -b --factory-startup -t 4 -P art/sculpt-johnny.py
Coordinates use Three convention Y up, face +Z. Output is quantized mesh data with
skin weights, one continuous manifold body mesh (not assembled primitive drawables).
The reference artwork is not distributed."""
import bpy, math, base64, struct, json, os
from mathutils import Vector
from pathlib import Path
OUT=Path.cwd()/'johnny-sculpt-data.js'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
PI=math.pi
def g(v,m,s):return math.exp(-((v-m)/s)**2)
def clamp(x,a,b):return max(a,min(b,x))
def lerp(a,b,t):return a+(b-a)*t
def smooth(a,b,x):
 t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t)
def interp(rings,y):
 if y<=rings[0][0]:return rings[0][1:]
 if y>=rings[-1][0]:return rings[-1][1:]
 for i in range(len(rings)-1):
  a,b=rings[i],rings[i+1]
  if a[0]<=y<=b[0]:
   t=(y-a[0])/(b[0]-a[0]); return [lerp(a[k],b[k],t) for k in range(1,len(a))]
def obj(name,v,f):
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def shell(name,rings,detail=48,relief=None,spacing=.012):
 # Y-axis anatomical cross sections with sculpted surface relief. Fine resampling
 # allows smooth contours before the volume union and topology rebuild.
 v=[];f=[];lo,hi=rings[0][0],rings[-1][0];steps=max(6,math.ceil((hi-lo)/spacing))
 for j in range(steps+1):
  y=lerp(lo,hi,j/steps);rx,rz,cx,cz=interp(rings,y)
  for i in range(detail):
   a=2*PI*i/detail;x=cx+rx*math.sin(a);z=cz+rz*math.cos(a)
   if relief:z+=relief(x,y,math.cos(a))
   v.append((x,y,z))
 for j in range(steps):
  for i in range(detail):
   a=j*detail+i;b=j*detail+(i+1)%detail;c=a+detail;d=b+detail
   f.append((a,b,d,c))
 f.append(tuple(reversed(range(detail))));f.append(tuple(steps*detail+i for i in range(detail)))
 o=obj(name,v,f)
 return o
def torso_relief(x,y,c):
 front=max(0,c)**2;rear=max(0,-c)**2
 # paired chest, serratus and scapula are sculpted into the silhouette
 pec=.023*g(abs(x),.107,.081)*g(y,1.34,.102)
 stern=-.009*g(x,0,.031)*g(y,1.335,.115)
 abs_=.006*g(abs(x),.058,.065)*sum(g(y,k,.034) for k in (1.09,1.17,1.24))
 scap=.016*g(abs(x),.11,.074)*g(y,1.32,.13)
 return front*(pec+stern+abs_)-rear*scap
body=[]
body.append(shell('athletic torso and pelvis',[(.80,.126,.094,0,-.003),(.87,.164,.113,0,-.004),(.95,.174,.117,0,-.006),(1.03,.153,.108,0,-.006),(1.12,.161,.111,0,0),(1.22,.185,.132,0,-.002),(1.31,.219,.151,0,-.004),(1.40,.236,.142,0,-.004),(1.465,.214,.124,0,-.003),(1.51,.148,.098,0,0),(1.55,.075,.071,0,0)],64,torso_relief))
body.append(shell('smooth neck',[(1.485,.086,.078,0,0),(1.56,.069,.061,0,0),(1.635,.056,.053,0,.002),(1.655,.056,.052,0,.005)],44))
for side in (-1,1):
 # Scapular transition + natural deltoid and arm muscle profile, in a near-rest pose.
 body.append(shell('upper arm contour',[(1.095,.047,.048,side*.254,0),(1.14,.054,.056,side*.249,0),(1.205,.067,.068,side*.239,.002),(1.28,.072,.071,side*.233,.001),(1.36,.083,.077,side*.222,-.003),(1.42,.078,.071,side*.221,-.002),(1.49,.031,.035,side*.21,-.002)],44))
 body.append(shell('forearm contour',[(.841,.034,.032,side*.296,.005),(.90,.042,.038,side*.288,.003),(.975,.055,.049,side*.273,.001),(1.04,.058,.054,side*.26,-.004),(1.122,.046,.047,side*.25,-.006)],40))
 # Anatomical glove palm and the individually sculpted, slightly curved digits.
 body.append(shell('cupped glove palm',[(.757,.040,.028,side*.303,.018),(.79,.048,.035,side*.302,.012),(.835,.036,.034,side*.298,.008),(.855,.032,.032,side*.295,.005)],36))
 for i in range(4):
  x=side*(.271+i*.021);length=[.047,.064,.060,.047][i];tip=.768-length
  body.append(shell('finger',[(tip,.006,.008,x,.027),(tip+.012,.010,.010,x,.029),(.752,.011,.013,x,.013),(.780,.012,.014,x,.005)],24))
 body.append(shell('thumb',[(.751,.008,.011,side*.247,.045),(.774,.014,.015,side*.242,.041),(.81,.016,.017,side*.256,.024),(.837,.015,.014,side*.270,.009)],26))
 # Long leg silhouette, sculpted quadriceps/knee, then sculpted calf and foot.
 body.append(shell('thigh',[(.426,.058,.066,side*.102,.001),(.49,.069,.078,side*.105,.005),(.59,.083,.089,side*.104,-.004),(.69,.098,.101,side*.103,-.004),(.79,.104,.105,side*.099,-.004),(.86,.098,.100,side*.097,-.012),(.915,.076,.084,side*.091,-.005)],48,
  lambda x,y,c:max(0,c)*.009*g(abs(x),.105,.057)*g(y,.69,.115)))
 body.append(shell('calf and shin',[(.085,.048,.056,side*.106,-.004),(.13,.046,.052,side*.104,-.005),(.22,.057,.064,side*.104,-.008),(.32,.073,.079,side*.102,-.018),(.409,.065,.071,side*.101,-.003),(.478,.057,.067,side*.101,.005)],44))
 body.append(shell('boot with long instep',[(.018,.060,.104,side*.107,.048),(.035,.068,.120,side*.107,.045),(.06,.065,.113,side*.106,.036),(.091,.052,.083,side*.106,.024),(.13,.047,.053,side*.105,.001)],44))
# Real volumetric surface union, smooth topology and decimation; one continuous
# skin from soles to neck, with no separate limbs that slide off the torso.
bpy.ops.object.select_all(action='DESELECT')
for o in body:o.select_set(True)
bpy.context.view_layer.objects.active=body[0];bpy.ops.object.join();body=bpy.context.object
body.name='Johnny continuous sculpt - body';body.data.remesh_voxel_size=.0075
bpy.ops.object.voxel_remesh()
sm=body.modifiers.new('Sculpt relax','SMOOTH');sm.factor=.58;sm.iterations=4;bpy.ops.object.modifier_apply(modifier=sm.name)
tri=body.modifiers.new('Triangulate','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
target=22000
if len(body.data.polygons)>target:
 dec=body.modifiers.new('Game topology','DECIMATE');dec.ratio=target/len(body.data.polygons);bpy.ops.object.modifier_apply(modifier=dec.name)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
# Blender's bone-heat bind solves weights on the actual connected remeshed
# anatomy. It replaces heuristic weights at shoulder/hip blends.
bone_names=['root','leftUpper','leftLower','rightUpper','rightLower','leftThigh','leftCalf','rightThigh','rightCalf']
rig_data=bpy.data.armatures.new('Johnny rig');rig=bpy.data.objects.new('Johnny bind rig',rig_data);bpy.context.collection.objects.link(rig)
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT')
def bone(name,h,t,parent=None):
 b=rig_data.edit_bones.new(name);b.head=h;b.tail=t
 if parent:b.parent=rig_data.edit_bones[parent]
 return b
bone('root',(0,.84,0),(0,1.54,0))
for s,tag in [(-1,'left'),(1,'right')]:
 bone(tag+'Upper',(s*.222,1.414,0),(s*.253,1.110,0),'root')
 bone(tag+'Lower',(s*.253,1.110,0),(s*.301,.760,.013),tag+'Upper')
 bone(tag+'Thigh',(s*.103,.885,0),(s*.103,.445,0),'root')
 bone(tag+'Calf',(s*.103,.445,0),(s*.107,.065,.025),tag+'Thigh')
bpy.ops.object.mode_set(mode='OBJECT');body.select_set(True);bpy.context.view_layer.objects.active=rig
try:
 bpy.ops.object.parent_set(type='ARMATURE_AUTO')
except RuntimeError as err:
 print('Heat binding warning',err)
solved=[]
for v in body.data.vertices:
 weights={bone_names.index(body.vertex_groups[g.group].name):g.weight for g in v.groups if body.vertex_groups[g.group].name in bone_names and g.weight>.008}
 if weights:
  ordered=sorted(weights.items(),key=lambda p:p[1],reverse=True)[:4];total=sum(w for _,w in ordered);solved.append([(i,w/total) for i,w in ordered])
 else:solved.append(None)
print('Bone heat weighted vertices',sum(p is not None for p in solved),'/',len(solved))
# Face surface: annual 17 p19, p21; long oval, defined cheekbones, square but narrow
# jaw, compact straight nose bridge, almond eye sockets, and youthful chin.
FACE=[(-.132,.034,.044,0,.010),(-.115,.057,.061,0,.006),(-.088,.078,.073,0,0),(-.048,.089,.084,0,-.005),(-.004,.098,.090,0,-.004),(.042,.099,.092,0,-.006),(.082,.096,.090,0,-.006),(.119,.080,.081,0,-.006),(.143,.052,.060,0,-.006),(.155,.004,.004,0,-.009)]
def face_relief(x,y,c):
 f=max(0,c)**4
 cheek=.006*g(abs(x),.059,.031)*g(y,-.028,.029)
 eye=-.008*g(abs(x),.043,.025)*g(y,.019,.015)
 brow=.008*g(abs(x),.046,.043)*g(y,.044,.013)
 bridge=.012*g(x,0,.014)*g(y,.005,.049)
 nose=.017*g(x,0,.015)*g(y,-.033,.015)
 nostril=.004*g(abs(x),.015,.006)*g(y,-.039,.007)
 lips=.005*g(x,0,.038)*g(y,-.073,.010)
 chin=.007*g(x,0,.041)*g(y,-.108,.016)
 return f*(cheek+eye+brow+bridge+nose+nostril+lips+chin)
def face_front(x,y):
 rx,rz,cx,cz=interp(FACE,y);co=math.sqrt(max(0,1-(x/rx)**2));return cz+rz*co+face_relief(x,y,co)
face=shell('Johnny anatomically sculpted face',FACE,96,face_relief,.0035)
ears=[]
for side in (-1,1):
 ears.append(shell('sculpted ear helix',[
 (-.049,.008,.009,side*.092,-.011),(-.037,.012,.017,side*.096,-.012),
 (-.008,.015,.019,side*.098,-.013),(.015,.012,.016,side*.096,-.012),
 (.031,.003,.007,side*.092,-.011)],36,lambda x,y,c:-max(0,c)*.008*g(abs(x),.103,.009)*g(y,-.010,.024),.005))
bpy.ops.object.select_all(action='DESELECT')
for o in [face]+ears:o.select_set(True)
bpy.context.view_layer.objects.active=face;bpy.ops.object.join();face=bpy.context.object
# Hair is a single sculpted scalp patch: swept crest and a low temple hairline.
# Long broad wave follows Annual 17 artwork; rear tapers tightly at the nape.
hv=[];hf=[];hn=100;hm=42;hair_colors=[]
for j in range(hm+1):
 for i in range(hn):
  a=2*PI*i/hn;si,co=math.sin(a),math.cos(a)
  front=max(0,co);left=max(0,-si)
  theta_max=1.69-.62*front+.46*left*front+.20*max(0,-co)
  theta=.012+(theta_max-.012)*j/hm
  # The sculpted locks follow a side-swept flow and remain outside the scalp.
  # A rounded cap and broad frontal wave replace the old spike silhouette.
  wave=(.0037*math.sin(a*13+theta*9.0)+.0014*math.sin(a*23+theta*5.5))*math.sin(theta)**.5
  crest=.013*g(si,-.47,.58)*g(theta,.70,.40)*g(co,.8,.75)
  radius=.109+wave+crest
  y=.028+(.140+.004*g(theta,.56,.36))*math.cos(theta)
  xr=radius*math.sin(theta);zr=(radius-.001)*math.sin(theta);cz=-.008
  if FACE[0][0]<=y<=FACE[-1][0]:
   rx,rz,_,facecz=interp(FACE,y)
   xr=max(xr,rx+.008+crest*.65)
   zr=max(zr,rz+.010+crest+max(0,co)*max(0,face_relief(xr*si,y,co)))
   cz=facecz
  x=xr*si
  z=cz+zr*co
  hv.append((x,y,z))
  groove=.5+.5*math.sin(a*13+theta*9.0);hair_colors.append(lerp(.40,.91,smooth(.18,.70,groove))*(.97+.03*math.sin(a*23+theta*5.5)))
for j in range(hm):
 for i in range(hn):
  a=j*hn+i;b=j*hn+(i+1)%hn;c=a+hn;d=b+hn;hf.append((a,c,d,b))
# Close the cap into an organic volume, sculpt broad wave ridges into it, then
# voxel-union and relax the entire hairstyle. There are no separate visible
# tube locks in the final mesh; the crown is a single continuous sculpt.
inner=[(x*.94,.026+(y-.026)*.94,-.008+(z+.008)*.94) for x,y,z in hv]
N=len(hv);outer=list(hf);hf+= [tuple(N+k for k in reversed(f)) for f in outer]
for j in (0,hm):
 for i in range(hn):
  a=j*hn+i;b=j*hn+(i+1)%hn;hf.append((a,b,b+N,a+N))
hair=obj('sculpted solid scalp',hv+inner,hf)
def hair_wave(name,points):
 # a flattened tubular swept volume used only as clay before remeshing
 v=[];f=[];segs=22;n=12
 def sample(t):
  u=t*(len(points)-1);i=min(len(points)-2,int(u));f=u-i
  p0=points[max(0,i-1)];p1=points[i];p2=points[i+1];p3=points[min(len(points)-1,i+2)]
  return [0.5*((2*p1[k])+(-p0[k]+p2[k])*f+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*f*f+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*f*f*f) for k in range(5)]
 for j in range(segs+1):
  t=j/segs;v0=sample(t);v1=sample(clamp(t+.01,0,1));v2=sample(clamp(t-.01,0,1))
  p=Vector(v0[:3]);p=Vector((p.x*.96,.026+(p.y-.026)*.96,-.008+(p.z+.008)*.96));tangent=Vector(v1[:3])-Vector(v2[:3]);tangent.normalize()
  normal=Vector((p.x,p.y-.027,p.z+.008));normal.normalize()
  side=tangent.cross(normal);side.normalize();up=side.cross(tangent);up.normalize()
  w=max(.002,v0[3]);dep=max(.002,v0[4]*1.25)
  for k in range(n):
   ang=2*PI*k/n;v.append(tuple(p+side*(math.cos(ang)*w)+up*(math.sin(ang)*dep)))
 for j in range(segs):
  for k in range(n):
   a=j*n+k;b=j*n+(k+1)%n;f.append((a,b,b+n,a+n))
 f.append(tuple(reversed(range(n))));f.append(tuple(segs*n+k for k in range(n)))
 return obj(name,v,f)
waves=[
 [( .053,.140,.055,.011,.006),(.012,.172,.075,.027,.014),(-.043,.156,.093,.029,.014),(-.076,.124,.105,.024,.014),(-.073,.084,.103,.018,.008),(-.047,.082,.094,.007,.003)],
 [( .060,.134,.020,.012,.006),(.025,.165,.033,.022,.013),(-.021,.177,.050,.028,.013),(-.065,.151,.075,.027,.011),(-.097,.090,.063,.015,.006),(-.101,.065,.060,.005,.003)],
 [( .060,.136,-.014,.012,.006),(.023,.166,-.025,.022,.011),(-.041,.157,-.037,.024,.010),(-.091,.105,-.046,.017,.006),(-.102,.056,-.041,.009,.003)],
 [( .053,.132,.071,.010,.005),(.082,.114,.075,.020,.011),(.103,.076,.051,.022,.010),(.100,.042,.032,.010,.004)],
 [( .060,.118,-.064,.013,.005),(.022,.152,-.077,.023,.011),(-.039,.139,-.097,.021,.010),(-.076,.084,-.109,.020,.007),(-.066,.025,-.093,.010,.004)],
 [( .080,.106,-.012,.016,.006),(.108,.071,-.017,.020,.009),(.103,.035,-.035,.017,.005),(.078,.012,-.070,.005,.002)]
]
sculpt_parts=[hair]+[hair_wave('broad swept crest '+str(i),p) for i,p in enumerate(waves)]
bpy.ops.object.select_all(action='DESELECT')
for o in sculpt_parts:o.select_set(True)
bpy.context.view_layer.objects.active=hair;bpy.ops.object.join();hair=bpy.context.object
hair.data.remesh_voxel_size=.0026;bpy.ops.object.voxel_remesh()
relax=hair.modifiers.new('Clay relax','SMOOTH');relax.factor=.62;relax.iterations=4;bpy.ops.object.modifier_apply(modifier=relax.name)
tri=hair.modifiers.new('Triangulate','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
if len(hair.data.polygons)>10500:
 mod=hair.modifiers.new('Hair topology','DECIMATE');mod.ratio=10500/len(hair.data.polygons);bpy.ops.object.modifier_apply(modifier=mod.name)
hair.name='continuous sculpted swept waves'
# Almond eye patches with cornea/iris/pupil surface-painted (not floating eyeballs).
ev=[];ef=[];ec=[]
for side in (-1,1):
 base=len(ev);cx=side*.043;cy=.018
 for j in range(13):
  v=j/12
  for i in range(33):
   u=i/32;t=2*u-1;x=cx+t*.024;half=.0077*max(0,1-t*t)**.78;y=cy+(2*v-1)*half+.002*side*t
   z=face_front(x,y)+.0015+.001*max(0,1-t*t)*math.sin(PI*v)
   ev.append((x,y,z))
   rad=math.hypot((x-cx)/.0073,(y-cy)/.0075)
   if rad<.43:col=(.11,.13,.16)
   elif rad<.92:col=(.34,.52,.65)
   elif rad<1.1:col=(.20,.34,.44)
   else:col=(.91,.88,.82)
   if v>.91 and abs(t)<.98:col=(.33,.26,.23)
   if (x-cx+.002)**2+(y-cy-.0025)**2<.0018**2:col=(1,1,1)
   ec.append(col)
 for j in range(12):
  for i in range(32):
   a=base+j*33+i;ef.append((a,a+1,a+34,a+33))
eyes=obj('surface fitted irises',ev,ef)
# small ears with integrated smooth profile, fused to separate head position; part of facial surface
for side in (-1,1):
 # ear contours will be merged into head mesh using voxel union at higher detail.
 pass
# Mesh serialization. Quantized positions (1/16000 m), indexed triangles, sRGB
# vertex colors stored linear for WebGL. 2-weight arm/leg blending around joins.
def linear(x):return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
def colbytes(c):return [round(clamp(linear(z),0,1)*255) for z in c]
def mixcol(a,b,t):return tuple(lerp(x,y,t) for x,y in zip(a,b))
def body_color(v):
 x,y,z=v;s=abs(x);front=smooth(-.025,.12,z);future=0
 navy=(.055,.092,.15);blue=(.12,.34,.57)
 # highlight planes: solid deep blue/ink on front, brighter blue at side planes
 light=clamp(.14+.60*smooth(.035,.22,s)+.14*smooth(.06,.15,z),0,1)
 base=mixcol(navy,blue,light)
 white=(.94,.95,.91);skin=(.92,.72,.59)
 # one material surface; integrated wide scooped white collar and waist band.
 arm=s>.20 and y<1.43
 leg=y<.86
 collar_edge=1.449-.065*front
 is_collar=s<.235 and y>1.35 and y<1.61
 band=s<.205 and .864<y<.954
 glove=arm and y<1.03
 boot=leg and y<.34
 if is_collar:
  t=smooth(collar_edge-.009,collar_edge+.009,y);base=mixcol(base,white,t)
 if band:
  t=smooth(.864,.875,y)*(1-smooth(.943,.954,y));base=mixcol(base,white,t)
 if glove:base=mixcol(base,white,1-smooth(1.017,1.037,y))
 if boot:base=mixcol(base,white,1-smooth(.329,.348,y))
 if y>1.607:base=mixcol(white,skin,smooth(1.608,1.624,y))
 return base
def face_color(v):
 x,y,z=v;base=(.94,.735,.615)
 front=smooth(.00,.065,z);cheek=g(abs(x),.065,.043)*g(y,-.028,.037)
 base=mixcol(base,(.91,.59,.49),.20*cheek*front)
 # sculpted brow, eyelid slits, mouth and nostrils become inked surface details
 browY=.043+.006*(1-((abs(x)-.044)/.031)**2)
 brow=g(y,browY,.0032)*g(abs(x),.043,.027)
 base=mixcol(base,(.43,.27,.08),brow*.96*front)
 eye=g(y,.018,.0035)*g(abs(x),.044,.026)
 base=mixcol(base,(.23,.17,.13),eye*.6*front)
 mouth_y=-.075-.002*math.cos(x/.04*PI)
 lip=g(y,mouth_y,.006)*g(x,0,.035)
 base=mixcol(base,(.72,.365,.30),lip*.65*front)
 seam=g(y,mouth_y,.0018)*g(x,0,.03)
 base=mixcol(base,(.25,.14,.12),seam*.88*front)
 nost=g(abs(x),.016,.006)*g(y,-.043,.004)
 base=mixcol(base,(.51,.31,.24),nost*.53*front)
 return base
# bones (root, left/right arm chain and legs). Continuous blend, oriented along
# actual animation pivots, so an elbow is never a floating mesh and knees bend.
def skin(v):
 x,y,z=v;s=abs(x);side=1 if x>=0 else 0;upper=1+side*2;lower=upper+1;thigh=5+side*2;calf=thigh+1
 # A continuous anatomical weight field (three-way blend at shoulder and
 # elbow, and between pelvis/thigh/calf). Across the arm/hip gap, use position
 # relative to the actual sculpted volumes, never an abrupt bone switch.
 blend=smooth(1.08,1.38,y)
 low=lerp(.205,.176,blend);high=lerp(.231,.270,blend)
 a=smooth(low,high,s)*smooth(.68,.705,y)*(1-smooth(1.485,1.545,y))
 # Forearm/hand have full elbow weight throughout the glove; the upper arm
 # transitions over the real elbow region without an unweighted fringe.
 e=1-smooth(1.065,1.158,y)
 leg=(1-a)*(1-smooth(.83,.945,y));k=1-smooth(.405,.493,y)
 weights={0:max(0,1-a-leg),upper:a*(1-e),lower:a*e,thigh:leg*(1-k),calf:leg*k}
 ordered=sorted(weights.items(),key=lambda item:item[1],reverse=True)[:4];total=sum(w for _,w in ordered)
 while len(ordered)<4:ordered.append((0,0))
 return [i for i,_ in ordered],[w/max(total,1e-9) for _,w in ordered]
def b64(fmt,data):return base64.b64encode(struct.pack('<'+fmt*len(data),*data)).decode()
def pack(o,colors,skin_fn=None,vertex_colors=None):
 me=o.data;me.calc_loop_triangles();coords=[tuple(v.co) for v in me.vertices];idx=[int(i) for t in me.loop_triangles for i in t.vertices]
 assert len(coords)<65536 and all(math.isfinite(c) for v in coords for c in v)
 positions=[int(round(c*16000)) for v in coords for c in v]
 cols=[];uv=[];joint=[];weight=[]
 for i,v in enumerate(coords):
  cs=vertex_colors[i] if vertex_colors is not None else colors(v)
  cols.extend(colbytes(cs));angle=(math.atan2(v[0],v[2])/(2*PI)+.5)%1
  uv.extend([round(angle*65535),round(clamp((v[1]+.16)/(2 if o==body else .34),0,1)*65535)])
  if skin_fn:
   if solved[i]:
    ow=solved[i]+[(0,0)]*(4-len(solved[i]));b=[j for j,_ in ow];w=[q for _,q in ow]
   else:b,w=skin_fn(v)
   joint.extend(b);q=[round(clamp(v,0,1)*255) for v in w];q[0]+=255-sum(q);weight.extend(q)
 data={'vertices':len(coords),'triangles':len(idx)//3,'p':b64('h',positions),'i':b64('H',idx),'c':b64('B',cols),'uv':b64('H',uv)}
 if skin_fn:data.update(j=b64('B',joint),w=b64('B',weight))
 print(o.name,len(coords),'vertices',len(idx)//3,'triangles')
 return data
# Hair grooves are colored to evoke the golden comic folds rather than helmet/shapes.
def hair_color(v):
 x,y,z=v;a=math.atan2(x,z+.01);groove=.5+.5*math.sin(a*25+y*87+z*20)
 t=.66+.24*smooth(.1,.9,groove)+.07*smooth(.05,.17,y)
 return mixcol((.64,.39,.05),(1,.81,.21),t)
hc=[hair_color(tuple(v.co)) for v in hair.data.vertices]
model={'body':pack(body,body_color,skin),'face':pack(face,face_color),'hair':pack(hair,None,vertex_colors=hc),'eyes':pack(eyes,None,vertex_colors=ec)}
OUT.write_text('// Blender sculpted and retopologized body; generated from art/sculpt-johnny.py\nexport const JOHNNY_BODY='+json.dumps(model['body'],separators=(',',':'))+';\n')
head=Path.cwd()/'johnny-head-data.js'
head.write_text('// Blender sculpted head, hair and eyes; generated from art/sculpt-johnny.py\nexport const JOHNNY_HEAD='+json.dumps({k:model[k] for k in ('face','hair','eyes')},separators=(',',':'))+';\n')
print('OUTPUT',OUT,OUT.stat().st_size,head,head.stat().st_size)
