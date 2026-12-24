import numpy as np, math, json, base64, collections
from pathlib import Path
import argparse
parser=argparse.ArgumentParser(description='Rebuild fitted CC0 Johnny anatomical head and eyes')
parser.add_argument('source',type=Path,help='Directory with MakeHuman base.obj and caucasian-male-young.target')
args=parser.parse_args();root=args.source
v=[]; tex=[]; groups=collections.defaultdict(list); groupUV=collections.defaultdict(list); group=''
for line in (root/'base.obj').read_text().splitlines():
 p=line.split()
 if not p:continue
 if p[0]=='v':v.append(list(map(float,p[1:4])))
 if p[0]=='g':group=p[1]
 if p[0]=='vt':tex.append(list(map(float,p[1:3])))
 if p[0]=='f':
  groups[group].append([int(i.split('/')[0])-1 for i in p[1:]])
  groupUV[group].append([int(i.split('/')[1])-1 for i in p[1:]])
v=np.array(v,dtype=float)
for line in (root/'caucasian-male-young.target').read_text().splitlines():
 p=line.split()
 if len(p)==4 and p[0].isdigit():v[int(p[0])]+=np.array(list(map(float,p[1:])))
# One subdivision with Catmull-Clark topology. Keep actual anatomically modeled
# lips, nostrils, eyelids and auricles.
def subdiv(faces,vertices):
 u=sorted(set(sum(faces,[]))); d={k:i for i,k in enumerate(u)};vs=vertices[u];f=[[d[k] for k in face] for face in faces]
 fp=[vs[a].mean(0) for a in f]
 edgef=collections.defaultdict(list);vf=collections.defaultdict(list);ve=collections.defaultdict(set)
 for j,face in enumerate(f):
  for i,a in enumerate(face):
   b=face[(i+1)%len(face)];key=tuple(sorted((a,b)))
   edgef[key].append(j);vf[a].append(j);ve[a].add(key);ve[b].add(key)
 nv=[]
 for k,p in enumerate(vs):
  ed=ve[k];bound=[e for e in ed if len(edgef[e])==1]
  if len(bound)>=2:
   ns=[vs[e[0] if e[1]==k else e[1]] for e in bound];nv.append(.75*p+.25*np.mean(ns,0));continue
  n=len(ed);F=np.mean([fp[j] for j in vf[k]],0);R=np.mean([vs[list(e)].mean(0) for e in ed],0);nv.append((F+2*R+(n-3)*p)/n)
 ei={}
 for key,fs in edgef.items():
  ei[key]=len(nv);nv.append((sum(vs[list(key)])+sum(fp[j] for j in fs))/(2+len(fs)) if len(fs)==2 else vs[list(key)].mean(0))
 fi=[]
 for p in fp:fi.append(len(nv));nv.append(p)
 nf=[]
 for j,face in enumerate(f):
  for i,a in enumerate(face):
   b=face[(i+1)%len(face)];c=face[(i-1)%len(face)];nf.append([a,ei[tuple(sorted((a,b)))],fi[j],ei[tuple(sorted((c,a)))]])
 return np.array(nv),nf
idx=[i for i,f in enumerate(groups['body']) if min(v[f,1])>6.42 and max(abs(v[f,0]))<1.30 or (min(v[f,1])>7.60 and max(abs(v[f,0]))<.98)]
headfaces=[groups['body'][i] for i in idx]
headuv=[groupUV['body'][i] for i in idx]
p,fs=subdiv(headfaces,v)
# Existing game head bone frame: face eye line y=.019; scalp crown y=.158.
# Male facial proportions are kept; use smoothly tapered neck to align with existing model.
def fit(a):
 p=a.copy();x,y,z=a.T
 p[:,0]=x*.129
 p[:,1]=(y-8.2164)*.128+.019
 p[:,2]=(z-.532)*.099
 neck=np.clip((7.14-y)/.30,0,1); neck=neck*neck*(3-2*neck)
 p[:,0]*=(1-.15*neck);p[:,2]-=.006*neck
 # Submerged neck base tapers to the fitted collar.
 qn=np.clip((6.93-y)/.45,0,1);p[:,0]=p[:,0]*(1-qn)+np.clip(p[:,0],-.068,.068)*qn
 p[:,2]=p[:,2]*(1-qn)+np.clip(p[:,2],-.068,.055)*qn
 tuck=np.clip((-p[:,1]-.112)/.052,0,1);tuck=tuck*tuck*(3-2*tuck)
 p[:,0]*=(1-.34*tuck);p[:,2]*=(1-.34*tuck);p[:,2]+=.004*tuck
 # Johnny's distinct slightly stronger, clean-shaven comic jaw and chin.
 front=np.clip((z-.7)/.65,0,1)
 jaw=np.exp(-((y-7.34)/.31)**2)
 p[:,0]*=1+.055*jaw
 p[:,2]+=.004*jaw*np.exp(-((x)/.29)**2)*front
 return p
q=fit(p)
# Vertex painting derived from this anatomy, rather than pasted face lines.
def B(v,c,w):return np.exp(-((v-c)/w)**2)
x,y,z=p.T
front=np.clip((z-.85)/.54,0,1);amp=np.clip((z-.1)/1.5,0,1)
base=np.tile([.77,.49,.34],(len(p),1)); # linear RGB
def add(col,alpha):
 global base
 base=base*(1-alpha[:,None])+np.array(col)*alpha[:,None]
# Warm ear cartilage, cheeks, tip of nose and translucent lips.
add([.68,.325,.225], .24*B(abs(x),.51,.31)*B(y,7.91,.34)*front)
add([.56,.25,.17], .34*B(abs(x),.79,.14)*B(y,8.05,.31))
add([.88,.55,.39],.20*B(x,0,.18)*B(y,7.84,.16)*front)
add([.48,.20,.14],.63*B(y,7.49,.095)*B(x,0,.27)*np.clip((z-1.47)/.11,0,1))
# Natural mouth cavity and nostrils darkened from anatomical depth.
add([.13,.045,.035], .78*B(y,7.51,.033)*B(x,0,.27)*np.clip((1.59-z)/.11,0,1)*np.clip((z-1.41)/.09,0,1))
add([.13,.048,.031], .75*B(y,7.74,.043)*B(abs(x),.10,.065)*np.clip((1.66-z)/.13,0,1)*np.clip((z-1.40)/.10,0,1))
# Eye sockets and lower jaw receive mild cool tint without stubble.
add([.58,.34,.27], .24*B(abs(x),.29,.18)*B(y,8.16,.14)*front)
add([.66,.43,.34],.18*B(y,7.18,.23)*front)
colors=(np.clip(base,0,1)*255).astype(np.uint8)
def data(q,fs,col,uvs=None):
 # Position and original UV layout remapped to cylindrical flame-safe UV.
 x,y,z=q.T
 uv=np.stack([(np.arctan2(x,z-.025)+np.pi)/(2*np.pi),np.clip((y+.17)/.35,0,1)],1)
 if uvs is not None:uv=uvs
 triangles=[]
 for a,b,c,d in fs:triangles.extend([a,b,c,a,c,d])
 def enc(a):return base64.b64encode(a.tobytes()).decode()
 assert len(q)<65536
 return dict(vertices=len(q),p=enc(np.rint(q*16000).astype('<i2')),i=enc(np.array(triangles,dtype='<u2')),c=enc(col),uv=enc(np.rint(uv*65535).astype('<u2')))
# Eye helper meshes are actual eyeball anatomy. One more subdivision preserves round shape.
ep,efs=subdiv(groups['helper-l-eye']+groups['helper-r-eye'],v);eq=fit(ep)
# Expand corneal front by 0.45mm to catch light while staying seated.
eq[:,2]+=np.maximum(0,eq[:,2]-.076)*.025
edata=data(eq,efs,np.tile([255,255,255],(len(eq),1)).astype(np.uint8))
# Keep the source face UVs: duplicate only where original UV seam differs.
# Interpolate subdivision corner UVs from each original polygon.
tex=np.array(tex)
uvcoords=[]
for f in headuv:
 t=tex[f];n=len(t);center=t.mean(0)
 for i in range(n):
  uvcoords.append([t[i],(t[i]+t[(i+1)%n])*.5,center,(t[(i-1)%n]+t[i])*.5])
assert len(uvcoords)==len(fs)
newq=[];newcolors=[];newuv=[];newfs=[];seen={}
for f,tu in zip(fs,uvcoords):
 nf=[]
 for j,u in zip(f,tu):
  key=(j,int(round(u[0]*1000000)),int(round(u[1]*1000000)))
  if key not in seen:
   seen[key]=len(newq);newq.append(q[j]);newcolors.append(colors[j]);newuv.append(u)
  nf.append(seen[key])
 newfs.append(nf)
o=dict(face=data(np.array(newq),newfs,np.array(newcolors),np.array(newuv)),eyes=edata)
print('UV seam vertices',len(newq))
print('face',len(q),'verts',len(fs)*2,'tris',q.min(0),q.max(0),'eyes',len(eq),eq.min(0),eq.max(0))
Path('johnny-anatomy229-data.js').write_text('// MakeHuman CC0 hm08 young male anatomy, subdivided and retopologized for Johnny. See JOHNNY-ANATOMY229.md.\nexport const JOHNNY_ANATOMY229='+json.dumps(o,separators=(',',':'))+';\n')
