"""Original Annual 17 Sharon sculpt. Blender headless: blender -b -t 4 -P art/sculpt-sharon.py.
A volume-remeshed connected humanoid, separate continuous face and feathered hair sculpt.
Reference: Annual 17 pp.2–4,8,12–13; source artwork is not distributed.
Coordinates body Y up, facing -Z; head components Y up facing +Z.
"""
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
 for a,b in zip(rings,rings[1:]):
  if a[0]<=y<=b[0]:
   t=(y-a[0])/(b[0]-a[0])
   return [mix(a[k],b[k],t) for k in range(1,len(a))]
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
def relief(x,y,c):
 # Torso anatomical surface: collarbone, soft chest and waist with a natural
 # abdomen and back transition, never exaggerated ball geometry.
 f=max(0,c)**2;r=max(0,-c)**2
 return f*(.015*bell(abs(x),.073,.074)*bell(y,1.67,.115)-.009*bell(x,0,.040)*bell(y,1.68,.10)+.006*bell(x,0,.08)*bell(y,1.30,.1))-r*(.013*bell(abs(x),.105,.092)*bell(y,1.69,.18)+.019*bell(abs(x),.09,.085)*bell(y,1.00,.11))
parts=[shell('continuous pelvis torso shoulder contour',[
 (.883,.121,.095,0,-.007),(.945,.188,.123,0,-.012),(1.02,.208,.141,0,-.01),(1.08,.198,.122,0,-.004),(1.16,.159,.10,0,0),(1.27,.144,.105,0,.002),(1.38,.155,.111,0,.002),(1.49,.174,.124,0,.004),(1.60,.201,.144,0,.004),(1.69,.211,.145,0,.002),(1.78,.210,.118,0,0),(1.84,.166,.096,0,-.006),(1.89,.096,.077,0,-.004),(1.92,.067,.061,0,0)],64,relief)]
parts.append(shell('neck and shoulder union',[(1.84,.08,.069,0,0),(1.93,.065,.061,0,0),(2.025,.057,.051,0,.002),(2.07,.056,.051,0,.002)],48))
for s in (-1,1):
 # Long tapered limbs with sculpted shoulder cap, elbow, knee and calf contour.
 parts.append(shell('upper arm',[(1.48,.052,.053,s*.239,0),(1.53,.061,.058,s*.235,0),(1.61,.070,.066,s*.225,0),(1.70,.075,.070,s*.217,0),(1.79,.077,.065,s*.207,0),(1.84,.047,.044,s*.189,0)],48))
 parts.append(shell('forearm',[(1.208,.037,.034,s*.251,.002),(1.27,.040,.037,s*.249,.003),(1.35,.052,.046,s*.244,.004),(1.43,.061,.056,s*.240,0),(1.51,.051,.050,s*.238,0)],44))
 parts.append(shell('relaxed palm',[(1.101,.033,.023,s*.251,.012),(1.139,.046,.030,s*.252,.009),(1.19,.041,.034,s*.251,.004),(1.224,.037,.034,s*.251,.002)],40))
 for i in range(4):
  x=s*(.223+i*.0175);l=[.060,.073,.068,.052][i]
  parts.append(shell('finger',[(1.117-l,.005,.007,x,.025),(1.129-l,.009,.010,x,.027),(1.106,.010,.013,x,.019),(1.143,.011,.013,x,.008)],20))
 parts.append(shell('thumb',[(1.108,.009,.010,s*.207,.030),(1.132,.012,.014,s*.204,.032),(1.17,.014,.016,s*.218,.020),(1.193,.014,.014,s*.231,.005)],24))
 parts.append(shell('hip and thigh',[(.505,.063,.064,s*.124,0),(.56,.072,.071,s*.123,.002),(.65,.086,.082,s*.120,-.003),(.76,.105,.105,s*.118,-.010),(.87,.111,.115,s*.115,-.011),(.965,.107,.116,s*.112,-.008),(1.035,.078,.095,s*.108,-.005)],52,
 lambda x,y,c:.005*max(0,c)*bell(abs(x),.12,.062)*bell(y,.72,.14)))
 parts.append(shell('calf and shin',[(.041,.043,.043,s*.128,0),(.11,.040,.045,s*.128,-.003),(.20,.047,.049,s*.127,-.008),(.31,.070,.073,s*.125,-.019),(.40,.075,.071,s*.124,-.014),(.49,.063,.066,s*.124,.004),(.56,.059,.062,s*.123,.008)],48))
 parts.append(shell('ballet flat with anatomical instep',[(.006,.062,.134,s*.128,.045),(.022,.073,.148,s*.128,.049),(.046,.070,.141,s*.128,.045),(.073,.064,.111,s*.128,.034),(.11,.043,.060,s*.128,.006),(.13,.042,.048,s*.128,0)],48))
# Sculpt an A-pose underarm gap before the voxel union. Preserve the shoulder
# cap silhouette while separating the moving arm from the torso below it.
for o in parts:
 if not any(o.name.startswith(k) for k in ('upper arm','forearm','relaxed palm','finger','thumb')):continue
 for v in o.data.vertices:
  x,y,z=v.co; t=clamp((1.84-y)/.30,0,1);v.co.x+=math.copysign(.085*t*t*(3-2*t),x)
body=remesh(parts,'Sharon closed anatomical body',.007,21000)
# Rest skeleton at exact coordinates consumed by story pose driver. Build in
# positive Z coordinates for heat binding, then invert Z on serialized body.
bn=['pelvis','chest','leftUpper','leftLower','leftHand','rightUpper','rightLower','rightHand','leftThigh','leftCalf','leftFoot','rightThigh','rightCalf','rightFoot']
rig_data=bpy.data.armatures.new('Sharon bones');rig=bpy.data.objects.new('Sharon deform rig',rig_data);bpy.context.collection.objects.link(rig)
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT')
def bone(n,h,t,p=None):
 b=rig_data.edit_bones.new(n);b.head=h;b.tail=t
 if p:b.parent=rig_data.edit_bones[p]
 return b
bone('pelvis',(0,.94,0),(0,1.25,0));bone('chest',(0,1.25,0),(0,1.91,0),'pelvis')
for s,tag in [(-1,'left'),(1,'right')]:
 bone(tag+'Upper',(s*.206,1.80,0),(s*.324,1.497,0),'chest')
 bone(tag+'Lower',(s*.324,1.497,0),(s*.336,1.217,0),tag+'Upper')
 bone(tag+'Hand',(s*.336,1.217,0),(s*.336,1.075,.02),tag+'Lower')
 bone(tag+'Thigh',(s*.117,1.015,0),(s*.124,.530,0),'pelvis')
 bone(tag+'Calf',(s*.124,.530,0),(s*.128,.045,0),tag+'Thigh')
 bone(tag+'Foot',(s*.128,.045,0),(s*.128,.045,.145),tag+'Calf')
bpy.ops.object.mode_set(mode='OBJECT');body.select_set(True);bpy.context.view_layer.objects.active=rig
try:bpy.ops.object.parent_set(type='ARMATURE_AUTO')
except RuntimeError as error:print(error)
weights=[]
for v in body.data.vertices:
 vals=[(bn.index(body.vertex_groups[g.group].name),g.weight) for g in v.groups if body.vertex_groups[g.group].name in bn and g.weight>.004]
 vals=sorted(vals,key=lambda q:q[1],reverse=True)[:4];total=sum(q[1] for q in vals)
 if not total: raise Exception('Unweighted body vertex')
 weights.append([(i,w/total) for i,w in vals])
print('body heat weights',len(weights))
import sys
if '--body-only' in sys.argv:
 def b64(v):return base64.b64encode(v).decode()
 def export(o,mirror=False,color=None,eye=False,weights=None):
  p=[];ix=[];c=[];jo=[];w=[]
  for i,v in enumerate(o.data.vertices):
   x,y,z=v.co
   p.extend([round(x*10000),round(y*10000),round((-z if mirror else z)*10000)])
   if color or eye:c.extend(round(clamp(q,0,1)*255) for q in (ec[i] if eye else color(x,y,z)))
   if weights:
    pairs=weights[i];js=[a for a,b in pairs];ws=[round(b*255) for a,b in pairs];ws[0]+=255-sum(ws)
    jo.extend(js+[0]*(4-len(js)));w.extend(ws+[0]*(4-len(ws)))
  for f in o.data.polygons:
   a=list(f.vertices)
   if mirror:a.reverse()
   for k in range(1,len(a)-1):ix.extend([a[0],a[k],a[k+1]])
  q={'vertices':len(p)//3,'triangles':len(ix)//3,'p':b64(struct.pack('<'+'h'*len(p),*p)),'i':b64(struct.pack('<'+'H'*len(ix),*ix))}
  if c:q['c']=b64(bytes(c))
  if jo:q['j']=b64(bytes(jo));q['w']=b64(bytes(w))
  return q
 p=Path('sharon-sculpt-data.js')
 previous=json.loads(p.read_text().split('export const SHARON_SCULPT=',1)[1].rstrip().rstrip(';'))
 previous['body']=export(body,mirror=True,weights=weights)
 p.write_text('// Original sculpt and baked heat weights. Generated by art/sculpt-sharon.py.\nexport const SHARON_SCULPT='+json.dumps(previous,separators=(',',':'))+';\n')
 sys.exit(0)

# Head features: carefully shaped oval, tapered jaw and chin, almond sockets,
# sculpted cheeks, nose bridge and lips. Head forward is +Z for existing pivot.
# Annual 17 close-ups: cheekbones are soft and broad, chin gently tapered,
# not an angular superhero face. Slightly shorter lower face and defined nose.
FACE=[(-.144,.027,.043,0,.002),(-.132,.049,.059,0,.001),(-.109,.074,.080,0,-.001),(-.076,.089,.089,0,-.004),(-.033,.103,.096,0,-.004),(.014,.105,.097,0,-.006),(.057,.102,.095,0,-.009),(.103,.093,.084,0,-.010),(.144,.069,.068,0,-.010),(.170,.004,.004,0,-.013)]
def face_relief(x,y,c):
 f=max(0,c)**4
 cheeks=.015*bell(abs(x),.060,.034)*bell(y,-.026,.041)
 sockets=-.009*bell(abs(x),.045,.025)*bell(y,.020,.018)
 brow=.009*bell(abs(x),.046,.035)*bell(y,.044,.014)
 nose=.028*bell(x,0,.015)*bell(y,-.031,.019)+.019*bell(x,0,.015)*bell(y,.005,.039)
 nostrils=.004*bell(abs(x),.015,.007)*bell(y,-.040,.008)
 mouth=.008*bell(x,0,.033)*(bell(y,-.075,.006)+.6*bell(y,-.087,.007))
 chin=.005*bell(x,0,.033)*bell(y,-.118,.016)
 return f*(cheeks+sockets+brow+nose+nostrils+mouth+chin)
def front(x,y):
 rx,rz,cx,cz=interp(FACE,y);c=math.sqrt(max(0,1-(x/rx)**2));return cz+rz*c+face_relief(x,y,c)
face_parts=[shell('face',FACE,88,face_relief,.0038)]
for s in (-1,1):
 face_parts.append(shell('ear helix',[(-.052,.007,.009,s*.096,-.009),(-.036,.013,.018,s*.100,-.011),(-.006,.016,.020,s*.104,-.011),(.022,.012,.017,s*.101,-.012),(.038,.005,.009,s*.096,-.012)],32,spacing=.004))
face=remesh(face_parts,'Sharon facial sculpt',.003,8200,3)
def face_color(x,y,z):
 f=clamp((z-.01)/.07,0,1);col=[.80,.52,.415]
 blush=bell(abs(x),.064,.037)*bell(y,-.032,.036)*f;lip=bell(y,-.081,.010)*bell(x,0,.033)*f
 brow=bell(y,.043+.005*(1-bell(abs(x),.042,.02)),.005)*bell(abs(x),.046,.026)*f
 nostril=bell(abs(x),.013,.006)*bell(y,-.042,.004)*f
 mouth=bell(y,-.082-.003*bell(x,0,.012),.0018)*bell(x,0,.028)*f
 for target,w in [([.82,.43,.34],blush*.37),([.61,.25,.23],lip*.58),([.34,.21,.09],brow*.72),([.30,.14,.10],nostril*.86),([.30,.095,.09],mouth*.90)]:
  col=[mix(a,b,w) for a,b in zip(col,target)]
 return col
# Large feathered cut: scalp crown, soft bangs, sides swept backward, and thick
# layered shoulder-length nape. All locks union into one sculpted silhouette.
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
hair_parts=[
 shell('pale-blonde rounded crown',[
  (-.024,.104,.067,0,-.047),(.035,.118,.077,0,-.039),(.105,.120,.085,0,-.025),(.159,.110,.090,0,-.014),(.190,.081,.068,0,-.009),(.208,.043,.041,0,-.007),(.217,.004,.004,0,-.007)],96,spacing=.0038),
 shell('layered rounded nape',[
  (-.224,.046,.026,0,-.075),(-.204,.092,.044,0,-.084),(-.182,.126,.061,0,-.079),(-.113,.123,.071,0,-.073),(-.045,.106,.081,0,-.049),(.068,.094,.081,0,-.028)],80,spacing=.0042)]
# Combed, wispy fringe; the comic underlines individually flowing wisps from a
# shallow off-center part. Wisps overlap along the rounded scalp rather than
# emerge as isolated bulky spikes. Each ends with a softened tapered tip.
for i in range(17):
 t=i/16;x=-.106+t*.212
 tip=.052+.020*math.sin(i*1.27)+.008*math.cos(i*2.73)
 lean=.013*math.sin(i*.53)-.011
 hair_parts.append(lock('fine swept fringe',[
  (x*.27-.010,.198-.017*abs(x)/.106,.027,.014,.010),
  (x*.60-.015,.177+.005*math.sin(i),.076,.018,.012),
  (x*.93+lean,.128,.106-.010*abs(x)/.106,.016,.013),
  (x+lean*.45,.086+.010*math.sin(i*1.31),.106-.008*abs(x)/.106,.012,.008),
  (x+lean,tip,.101-.009*abs(x)/.106,.003,.003)],steps=26,n=14))
# Crown flow originates around the part and fans rearwards in fine grooves,
# leaving a soft fluffy silhouette at the crown, like pp. 3, 8 and 13.
for i in range(20):
 a=2*PI*i/20;dx=math.sin(a);dz=math.cos(a)
 hair_parts.append(lock('crown feather',[
  (.018+dx*.022,.204,-.022+dz*.020,.013,.009),(.013+dx*.064,.195,-.022+dz*.049,.019,.012),(.007+dx*.093,.153,-.024+dz*.080,.021,.012),(dx*.115,.108,-.031+dz*.088,.014,.009),(dx*.114,.080,-.029+dz*.080,.0035,.003)],steps=22,n=14))
for s in (-1,1):
 # Ear remains partly visible in profile. Thick side locks sweep behind the
 # cheekbones; lower locks curl outward softly and taper above the shoulders.
 for i in range(11):
  a=i/10;x=s*(.080+.030*a);z=.009-.118*a
  hair_parts.append(lock('soft feathered side layer',[
   (x*.66,.157,z*.60,.020,.015),(x,.104,z,.024,.019),
   (s*(.116+.006*a),-.032,z-.020,.025,.018),
   (s*(.129+.022*a+.007*math.sin(i*1.65)),-.126-.037*a,z-.012,.024,.016),
   (s*(.146+.024*a+.008*math.sin(i*1.91)),-.180-.048*a+.010*math.sin(i*1.7),z+.011,.0035,.003)],steps=23,n=14))
 for i in range(8):
  x=s*(.013+.016*i);z=-.125+.005*i
  hair_parts.append(lock('curved back feather',[
   (x*.75,.092,z+.039,.021,.016),(x,.000,z,.024,.019),(x*1.12,-.096,z-.014,.026,.019),
   (x*1.16+.005*math.sin(i*1.8),-.176-.006*(i%3),z-.005,.019,.013),
   (x*1.20+.012*math.sin(i*2.2),-.234-.008*(i%4)+.014*math.sin(i*1.46),z+.023,.004,.003)],steps=24,n=14))
hair=remesh(hair_parts,'Sharon continuous rounded feathered groom',.0028,14000,4)
def hair_color(x,y,z):
 # Pale butter blonde, softly contrasted root shadows and long flowing streaks.
 # The tonal field follows the feather direction and uses fine, irregular bands.
 phase=x+math.sin(y*14)*.012+math.cos(z*17)*.006
 ridge=.5+.5*math.sin(phase*300+math.sin(y*41+z*21)*.80)
 broad=.5+.5*math.cos(x*49+y*17+z*11)
 roots=clamp((y+.14)/.37,0,1)
 tone=.55+.22*ridge+.17*broad+.06*roots
 return [mix(.57,.99,tone),mix(.35,.92,tone),mix(.085,.59,tone)]
# Surface-fitted eye patches painted with grey-blue irises and small highlights.
ev=[];ef=[];ec=[]
for s in (-1,1):
 base=len(ev);cx=s*.046;cy=.019
 for j in range(11):
  v=j/10
  for i in range(29):
   t=i/14-1;x=cx+t*.025;half=.0083*max(0,1-t*t)**.65;y=cy+(v*2-1)*half+s*t*.002
   z=front(x,y)+.0018+.001*math.sin(PI*v);ev.append((x,y,z))
   r=math.hypot((x-cx)/.008,(y-cy)/.008)
   c=(.10,.115,.13) if r<.42 else (.29,.43,.51) if r<.92 else (.16,.25,.32) if r<1.1 else (.88,.85,.80)
   if v>.92 and abs(t)<.96:c=(.23,.18,.15)
   if (x-cx+.0025)**2+(y-cy-.0025)**2<.0017**2:c=(1,1,1)
   ec.append(c)
 for j in range(10):
  for i in range(28):
   a=base+j*29+i;ef.append((a,a+1,a+30,a+29))
eyes=obj('surface fitted eyes',ev,ef)
def b64(v):return base64.b64encode(v).decode()
def export(o,mirror=False,color=None,eye=False,weights=None):
 p=[];ix=[];c=[];jo=[];w=[]
 for i,v in enumerate(o.data.vertices):
  x,y,z=v.co
  p.extend([round(x*10000),round(y*10000),round((-z if mirror else z)*10000)])
  if color or eye:c.extend(round(clamp(q,0,1)*255) for q in (ec[i] if eye else color(x,y,z)))
  if weights:
   pairs=weights[i];js=[a for a,b in pairs];ws=[round(b*255) for a,b in pairs];ws[0]+=255-sum(ws)
   jo.extend(js+[0]*(4-len(js)));w.extend(ws+[0]*(4-len(ws)))
 for f in o.data.polygons:
  a=list(f.vertices)
  if mirror:a.reverse()
  for k in range(1,len(a)-1):ix.extend([a[0],a[k],a[k+1]])
 q={'vertices':len(p)//3,'triangles':len(ix)//3,'p':b64(struct.pack('<'+'h'*len(p),*p)),'i':b64(struct.pack('<'+'H'*len(ix),*ix))}
 if c:q['c']=b64(bytes(c))
 if jo:q['j']=b64(bytes(jo));q['w']=b64(bytes(w))
 return q
data={'body':export(body,mirror=True,weights=weights),'face':export(face,color=face_color),'hair':export(hair,color=hair_color),'eyes':export(eyes,eye=True)}
Path('sharon-sculpt-data.js').write_text('// Original sculpt and baked heat weights. Generated by art/sculpt-sharon.py.\nexport const SHARON_SCULPT='+json.dumps(data,separators=(',',':'))+';\n')
print({k:(v['vertices'],v['triangles']) for k,v in data.items()})
