"""Original continuous rock-hand sculpt: three fingers plus thumb.
Run: blender -b --python art/sculpt-ben-hand206.py
Coordinates are the classic Ben elbow-local space; generated file is runtime art only.
"""
import bpy, math, json, struct, base64
from mathutils import Vector
from pathlib import Path
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def obj(name,verts,faces):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def interp(points,t):
 u=t*(len(points)-1);i=min(len(points)-2,int(u));f=u-i
 p0,p1,p2,p3=points[max(0,i-1)],points[i],points[i+1],points[min(len(points)-1,i+2)]
 return [.5*(2*p1[k]+(-p0[k]+p2[k])*f+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*f*f+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*f*f*f) for k in range(len(p1))]
def smooth(a,b,x):
 t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
def sv(v,p=.66):return math.copysign(abs(v)**p,v)
def loft(name,p,n=64,m=40):
 vs=[];fs=[]
 for i in range(m+1):
  y,rx,rz,cz=interp(p,i/m)
  for j in range(n):
   a=2*math.pi*j/n;vs.append((rx*sv(math.cos(a),.78),y,cz+rz*sv(math.sin(a),.78)))
 for i in range(m):
  for j in range(n):
   a=i*n+j;b=i*n+(j+1)%n;fs.append((a,b,b+n,a+n))
 fs+=[tuple(reversed(range(n))),tuple(m*n+k for k in range(n))]
 return obj(name,vs,fs)
parts=[loft('Palm and attached wrist',[(-.302,.124,.126,0),(-.328,.134,.135,0),(-.354,.147,.149,0),(-.378,.165,.140,0),(-.420,.187,.132,.006),(-.460,.183,.123,.012),(-.486,.159,.104,.015),(-.500,.106,.073,.017)])]
# Each curve authors a broad proximal knuckle and two tapering rocky
# phalanges. The base overlaps the palm; separate fingertips are kept.
curves=[]
for x,l,rr in [(-.113,.97,.058),(0,1.0,.061),(.113,.96,.057)]:
 curves.append([(x,-.427,.060,rr*.94,rr*.91),(x,-.470,.108,rr,rr*.91),(x,-.502*l-.046*(1-l),.105,rr*.96,rr*.87),(x,-.533*l-.048*(1-l),.071,rr*.83,rr*.82),(x,-.528*l-.049*(1-l),.024,rr*.69,rr*.70),(x,-.504*l-.050*(1-l),-.013,.010,.010)])
curves.append([(-.130,-.371,.052,.057,.055),(-.154,-.402,.092,.058,.055),(-.139,-.440,.132,.053,.050),(-.107,-.466,.144,.047,.041),(-.076,-.479,.125,.012,.012)])
def sweep(name,p,n=40,m=44):
 vs=[];fs=[]
 for i in range(m+1):
  t=i/m;q=interp(p,t);c=Vector(q[:3]);tan=Vector(interp(p,min(1,t+.005))[:3])-Vector(interp(p,max(0,t-.005))[:3]);tan.normalize()
  u=Vector((1,0,0))-tan*tan.x
  if u.length<.01:u=Vector((0,0,1))-tan*tan.z
  u.normalize();v=tan.cross(u).normalized()
  for j in range(n):
   a=2*math.pi*j/n;vs.append(tuple(c+u*(max(.004,q[3])*sv(math.cos(a),.72))+v*(max(.004,q[4])*sv(math.sin(a),.72))))
 for i in range(m):
  for j in range(n):
   a=i*n+j;b=i*n+(j+1)%n;fs.append((a,b,b+n,a+n))
 fs+=[tuple(reversed(range(n))),tuple(m*n+k for k in range(n))]
 return obj(name,vs,fs)
for i,c in enumerate(curves):parts.append(sweep('Connected carved digit '+str(i),c))
bpy.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join()
o=bpy.context.object;o.name='Ben four-digit continuous sculpt';o.data.remesh_voxel_size=.0031;bpy.ops.object.voxel_remesh()
sm=o.modifiers.new('Relax union and knuckle seams','SMOOTH');sm.factor=.48;sm.iterations=4;bpy.ops.object.modifier_apply(modifier=sm.name)
tri=o.modifiers.new('Triangulate','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
if len(o.data.polygons)>10000:
 dec=o.modifiers.new('Game mesh','DECIMATE');dec.ratio=10000/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier=dec.name)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
# Two bones per digit. Proximal attachment lies within the palm; distal
# joints follow the bent neutral shape. Palm root remains stationary.
bones=[{'name':'palm','parent':-1,'p':[0,-.32,0]}]
for i,c in enumerate(curves):
 bones.append({'name':f'digit {i+1} proximal','parent':0,'p':c[0][:3]})
 bones.append({'name':f'digit {i+1} distal','parent':1+2*i,'p':c[2][:3]})
def distseg(v,a,b):
 a,b=Vector(a),Vector(b);d=b-a;t=max(0,min(1,(v-a).dot(d)/max(1e-9,d.length_squared)));return (v-a-d*t).length,t
def weights(v):
 # Select the closest complete digit curve. Skin transitions across the
 # palm anchor and joint are blended, not isolated rigid knuckle objects.
 ranked=[]
 for i,c in enumerate(curves):
  samples=[distseg(v,c[k][:3],c[k+1][:3]) for k in range(len(c)-1)]
  k=min(range(len(samples)),key=lambda k:samples[k][0]);d,t=samples[k];ranked.append((d,i,(k+t)/(len(c)-1)))
 d,i,t=min(ranked)
 if i==3: strength=smooth(0,.30,t)*smooth(.078,.018,d)
 else: strength=smooth(-.446,-.499,v.y)*smooth(.080,.027,d)
 strength=max(0,min(1,strength))
 distal=smooth(.31,.67,t)
 ws=[1-strength,strength*(1-distal),strength*distal,0]
 ids=[0,1+i*2,2+i*2,0]
 q=[round(x*255) for x in ws];q[0]+=255-sum(q)
 return ids,q
ps=[];ix=[];js=[];ws=[]
for v in o.data.vertices:
 p=v.co;ps.extend(round(k*16000) for k in p);j,w=weights(p);js.extend(j);ws.extend(w)
for f in o.data.polygons:ix.extend(f.vertices)
def enc(t,a):return base64.b64encode(struct.pack('<'+t*len(a),*a)).decode()
out={'vertices':len(o.data.vertices),'triangles':len(o.data.polygons),'p':enc('h',ps),'i':enc('H',ix),'j':enc('B',js),'w':enc('B',ws),'bones':bones}
path=Path(__file__).resolve().parent.parent/'ben-hand-data206.js'
path.write_text('// Original continuous Ben hand, generated by art/sculpt-ben-hand206.py\nexport const BEN_HAND_206 = '+json.dumps(out,separators=(',',':'))+';\n')
print(path,'vertices',out['vertices'],'triangles',out['triangles'])
