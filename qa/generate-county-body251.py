"""MakeHuman CC0 helper clothing topology + exposed anatomical hand/neck cutouts.
The generated game assets contain only fully clothed shells and visible skin
regions, not an export of the original unclothed body. Existing County bones
and story physics remain authoritative. Source/license see COUNTY-BODY251.md.
Usage: python qa/generate-county-body251.py /path/to/official-mh-data
"""
import base64,json,re,sys
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation
src=Path(sys.argv[1]); vertices=[]; faces={}; group=''
for line in (src/'base.obj').open():
 p=line.split()
 if not p:continue
 if p[0]=='v':vertices.append(list(map(float,p[1:4])))
 elif p[0]=='g':group=p[1];faces.setdefault(group,[])
 elif p[0]=='f':faces[group].append([int(x.split('/')[0])-1 for x in p[1:]])
P0=np.array(vertices,float)
def shaped(muscle):
 p=P0.copy()
 for f,k in [('caucasian-male-young.target',1.),('universal-male-young-maxmuscle-averageweight.target',muscle)]:
  for line in (src/f).open():
   q=line.split()
   if len(q)==4 and q[0].isdigit():p[int(q[0])]+=k*np.array(list(map(float,q[1:])))
 return p
def joint(p,key):return p[np.unique(sum(faces['joint-'+key],[]))].mean(0)
def triangulate(group):return np.array([(f[0],f[i],f[i+1]) for f in faces[group] for i in range(1,len(f)-1)],int)
rawbody=triangulate('body'); helper=triangulate('helper-tights')
weights=json.load((src/'default_weights.mhw').open())['weights'];N=len(P0)
W=np.zeros((N,12),np.float64)
for name,ws in weights.items():
 # County hierarchy: torso, head, negative upper+forearm, positive upper+forearm,
 # negative thigh+knee+foot, positive thigh+knee+foot.
 side=name.rsplit('.',1)[-1]
 s=0 if side=='R' else 1
 if name.startswith('upperarm'):b=2+s*2
 elif any(name.startswith(k) for k in ('lowerarm','wrist','finger','metacarpal')):b=3+s*2
 elif name.startswith('upperleg'):b=6+s*3
 elif name.startswith('lowerleg'):b=7+s*3
 elif any(name.startswith(k) for k in ('toe','foot')):b=8+s*3
 else:b=0
 for i,w in ws:W[int(i),b]+=float(w)
W/=np.maximum(1e-12,W.sum(axis=1,keepdims=True))
def smooth(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def seg(P,A,B,C,D,radial):
 v=B-A;den=np.linalg.norm(v);u=v/den;w=D-C;ln=np.linalg.norm(w);q=w/ln
 axis=np.cross(u,q);si=np.linalg.norm(axis);co=np.dot(u,q)
 M=Rotation.from_rotvec(axis/si*np.arctan2(si,co)).as_matrix() if si>1e-8 else np.eye(3)
 off=P-A;t=off@u;radialpart=(off-t[:,None]*u)@M.T
 return C+t[:,None]*q*(ln/den)+radialpart*radial,t/den
def normals(p,tris):
 n=np.zeros_like(p);a,b,c=p[tris[:,0]],p[tris[:,1]],p[tris[:,2]];v=np.cross(b-a,c-a)
 for k in range(3):np.add.at(n,tris[:,k],v)
 return n/np.maximum(1e-10,np.linalg.norm(n,axis=1)[:,None])
def b64(a,dtype):return base64.b64encode(np.asarray(a,dtype=dtype).tobytes()).decode()
def compact(p,w,faceset):
 # Stable compacted skin weights, no exported vertices outside the chosen mesh.
 if len(faceset)==0:raise ValueError('empty mesh')
 ids=np.unique(faceset);sub=np.full(len(p),-1);sub[ids]=np.arange(len(ids))
 v=p[ids]; f=sub[faceset]; ww=w[ids]; order=np.argsort(-ww,axis=1)[:,:4]; vals=np.take_along_axis(ww,order,axis=1);vals/=np.maximum(1e-12,vals.sum(1,keepdims=True)); quant=np.floor(vals*255).astype(np.int64); rem=255-quant.sum(1)
 for i,j in enumerate(rem):quant[i,np.argmax(vals[i])]+=j
 return dict(vertices=len(v),triangles=len(f),p=b64(np.round(v*16000),'<i2'),i=b64(f,'<u2'),j=b64(order,'u1'),w=b64(quant,'u1'))
def clip_mesh(p,w,tri,margins):
 # Clip every crossed triangle at the exact garment seam, with shared source
 # edge keys so cuffs/waist/hems remain clean, connected and skin-weighted.
 pos=[];skin=[];F=[];remap={}
 def vid(a,b=None,t=0):
  if b is None:
   key=('v',int(a));q=p[a];ww=w[a]
  else:
   if a>b:a,b,t=b,a,1-t
   key=('e',int(a),int(b));q=p[a]*(1-t)+p[b]*t;ww=w[a]*(1-t)+w[b]*t
  if key not in remap:remap[key]=len(pos);pos.append(q);skin.append(ww)
  return remap[key]
 for tri0 in tri:
  poly=[]
  for k in range(3):
   a=int(tri0[k]);b=int(tri0[(k+1)%3]);ma=margins[a];mb=margins[b]
   if ma>=0:poly.append(vid(a))
   if (ma>0)!=(mb>0):
    t=ma/(ma-mb) if ma!=mb else 0
    poly.append(vid(a,b,t))
  if len(poly)>=3:
   for i in range(1,len(poly)-1):
    if len({poly[0],poly[i],poly[i+1]})==3:F.append((poly[0],poly[i],poly[i+1]))
 return compact(np.array(pos),np.array(skin),np.array(F,int))
def fit_collar(data,shape):
 p=np.frombuffer(base64.b64decode(data['p']),dtype='<i2').reshape((-1,3)).astype(float)/16000
 f=np.frombuffer(base64.b64decode(data['i']),dtype='<u2').reshape((-1,3)).astype(int)
 j=np.frombuffer(base64.b64decode(data['j']),dtype='u1').reshape((-1,4));v=np.frombuffer(base64.b64decode(data['w']),dtype='u1').reshape((-1,4)).astype(float)/255
 w=np.zeros((len(p),12));np.add.at(w,(np.arange(len(p))[:,None],j),v)
 edges={}
 for a,b,c in f:
  for x,y in ((a,b),(b,c),(c,a)):
   k=tuple(sorted((x,y)));edges.setdefault(k,[]).append((x,y))
 rim=[e[0] for e in edges.values() if len(e)==1 and min(p[e[0][0],1],p[e[0][1],1])>1.43]
 ids=np.unique(rim);new={};pp=list(p);ww=list(w);ff=list(f)
 for i in ids:
  x,y,z=p[i];phi=np.arctan2(z-.004,x)
  new[i]=len(pp);pp.append([shape['neck']*.68*np.cos(phi),1.467,.004+.034*np.sin(phi)]);q=np.zeros(12);q[0]=.30;q[1]=.70;ww.append(q)
 for a,b in rim:ff.extend([(b,a,new[a]),(b,new[a],new[b])])
 print('collar rim',len(rim))
 return compact(np.array(pp),np.array(ww),np.array(ff,dtype=int))
def relaxed_hands(P):
 # Pose-only curl from actual source finger pivots/weights, collapsed into the
 # existing forearm bone after fitting; no extra simulation bones.
 delta=np.zeros_like(P)
 for side,s,label in [('r',-1,'R'),('l',1,'L')]:
  palm=np.cross(joint(P,side+'-finger-2-1')-joint(P,side+'-finger-5-1'),joint(P,side+'-finger-3-1')-joint(P,side+'-hand'));palm/=np.linalg.norm(palm);palm*=(-s)
  for digit in range(1,6):
   mat=np.eye(3);offset=np.zeros(3)
   for segno,angle in [(1,.18 if digit==1 else .24),(2,.13 if digit==1 else .22),(3,.08 if digit==1 else .16)]:
    q=joint(P,side+f'-finger-{digit}-{segno}');r=joint(P,side+f'-finger-{digit}-{segno+1}')
    u=mat@(r-q);normal=mat@palm;axis=np.cross(u,normal);axis/=max(1e-10,np.linalg.norm(axis));R=Rotation.from_rotvec(axis*angle).as_matrix()
    pivot=mat@q+offset;offset=R@offset+pivot-R@pivot;mat=R@mat
    ww=weights.get(f'finger{digit}-{segno}.{label}',[])
    ids=np.array([int(t[0]) for t in ww],int);v=np.array([float(t[1]) for t in ww])
    delta[ids]+=((P[ids]@mat.T+offset)-P[ids])*v[:,None]
 return P+delta
# Role shapes match existing bone centers. Source muscle/mass deliberately
# differs between broad foreman and older official.
def generate(role,shape,oldbody):
 em=role==0;P=shaped({0:.72,1:.12,2:.30,3:.06,4:.52}[role]);P=relaxed_hands(P)
 # Distinct body proportions preserve the existing County identities.
 ratio={0:1.,1:.85,2:1.,3:.76,4:.94}[role]
 sleeveEnd={0:.11,1:.92,2:.92,3:.92,4:.38}[role]
 bottom=P[np.unique(rawbody)][:,1].min();S=np.zeros((N,12,3))
 # Torso nonuniform longitudinal mapping from real source pelvis/shoulder.
 y=P[:,1];knots=[bottom,-7.457,-3.109,1.152,2.085,3.404,4.779,5.815,7.827,9.300];ty=[0,.055,.43,.82,.948,1.09,1.23,1.36,1.58,1.77]
 targetY=np.interp(y,knots,ty)
 # Garment silhouette uses broad foreman mass or the less massive officer.
 # Make neckline narrower and fit source abdomen/chest by authored data.
 depth=(.124 if em else .112)*ratio
 sx=(.133 if em else .123)*ratio*(1+.04*np.exp(-((y-3.2)/1.5)**2))
 neck=smooth(y,6.1,7.8);sx*=1-.20*neck
 S[:,0]=np.stack([P[:,0]*sx,targetY,(P[:,2]-.16)*depth],1);S[:,1]=S[:,0]
 arm_t=np.zeros(N);arm_w=W[:,2]+W[:,3]+W[:,4]+W[:,5]
 for k,s in enumerate([-1,1]):
  side='r' if s<0 else 'l';A=joint(P,side+'-shoulder');B=joint(P,side+'-elbow');C=joint(P,side+'-hand')
  a=np.array([s*shape['shoulder'],1.36,0.]);u=np.array([s*np.sin(.49),-np.cos(.49),0.]);b=a+u*.266;c=b+u*.248
  S[:,2+2*k],_=seg(P,A,B,a,b,(.134 if em else .119)*ratio)
  S[:,3+2*k],t=seg(P,B,C,b,c,(.115 if em else .106)*ratio)
  if k==0:arm_t=np.where(P[:,0]<0,t,arm_t)
  else:arm_t=np.where(P[:,0]>=0,t,arm_t)
  H=joint(P,side+'-upper-leg');K=joint(P,side+'-knee');F=joint(P,side+'-ankle')
  h=np.array([s*shape['hip']*.57,.82,0.]);q=np.array([s*np.sin(.07),-np.cos(.07),0.]);knee=h+q*.39;ank=knee+q*.38
  legIdx=6+3*k;S[:,legIdx],_=seg(P,H,K,h,knee,(.119 if em else .108)*ratio);S[:,legIdx+1],_=seg(P,K,F,knee,ank,(.111 if em else .103)*ratio)
  off=P-F;S[:,legIdx+2]=ank+off*np.array([(.103 if em else .098)*ratio,.082,.106*ratio])
 out=(S*W[:,:,None]).sum(1);out[:,1]=np.maximum(.007,out[:,1])
 # Existing helper-tights is a separate clothing proxy, not raw skin. Add
 # drape as normal-space ease, stronger around muscular foreman waist and
 # rolled sleeves; leave joints smooth. Keep feet on existing ground plane.
 n=normals(out,helper)
 x,y,z=out.T
 torso=(1-arm_w)*smooth(y,.86,1.03)*(1-smooth(y,1.38,1.49))
 ease=(.0075 if em else .0045)+torso*(.008 if em else .003)
 crease=np.sin(y*62+x*30+z*45)*.0029*np.exp(-((y-.98)/.15)**2)
 cloth=out+n*(ease+crease)[:,None]
 # Loose trousers around knee/calf, broad foreman's drape. Area follows the
 # existing skeleton and does not affect any movement/collision.
 legW=W[:,6:].sum(1)
 trouser=smooth(legW,.45,.90)*smooth(y,.105,.20)*(1-smooth(y,.74,.85))
 for k,s in enumerate([-1,1]):
  m=np.sign(x)==s;center=s*shape['hip']*.57+s*np.sin(.07)*(.82-y)
  cloth[m,0]+=((x-center)*(0.30 if em else .15)*trouser)[m]
 cloth[:,2]+=z*(.24 if em else .13)*trouser
 # Shirt and trousers are independently skinned source garments. Cuff is
 # shaped at the physical sleeve opening rather than painted onto skin.
 sleeves=sleeveEnd-arm_t
 armMask=smooth(arm_w,.23,.64)
 topmargin=(y-.965)*(1-armMask)+(sleeves*.20)*armMask
 # Remove all uncovered head/neck and avoid helper material over hands.
 neckOpening=1.455+.014*smooth(abs(x),.075,.18);topmargin=np.minimum(topmargin,neckOpening-y)
 shirt=clip_mesh(cloth,W,helper,topmargin)
 if role in (1,3,4):shirt=fit_collar(shirt,shape)
 trousermargin=np.minimum(1.005-y,y-.088)*(1-armMask)-armMask
 clothPants=cloth+n*(.003+.004*np.exp(-((y-.98)/.075)**2))[:,None]
 # Smooth baggy crotch and hips of work trousers, avoid skin-tight anatomy.
 pn=normals(clothPants,helper);adj=[set() for _ in range(N)]
 for a,b,c in helper:adj[a].update([b,c]);adj[b].update([a,c]);adj[c].update([a,b])
 smoothZone=np.exp(-((y-.75)/.20)**2)*np.exp(-(x/.15)**2)*(1-armMask)
 for _ in range(4):
  nv=clothPants.copy()
  for a in np.flatnonzero(smoothZone>.015):
   if adj[a]:nv[a]+=.35*smoothZone[a]*(clothPants[list(adj[a])].mean(0)-clothPants[a]);
  clothPants=nv
 # Trousers drape across the front fork; prevent anatomically skin-tight
 # dark pinching in the overalls fabric. Keep all vertices fully clothed.
 front=(clothPants[:,2]>0)*smooth(legW,.1,.5)
 fork=np.exp(-((y-.765)/.085)**2)*np.exp(-(x/.105)**2)*front
 desired=((.120 if em else .115)-.020*(abs(x)/.17)**2)*ratio
 clothPants[:,2]+=np.maximum(0.,desired-clothPants[:,2])*fork*.83
 pants=clip_mesh(clothPants,W,helper,trousermargin)
 shoe=cloth.copy();shoe[:,1]=np.maximum(.004,shoe[:,1]);shoe[:,2]*=.91;shoe[:,2]=np.where(shoe[:,2]>.154,.154+(shoe[:,2]-.154)*.58,shoe[:,2]);shoe[:,1]+=np.exp(-((shoe[:,2]-.175)/.045)**2)*.006
 bootmargin=(.139-y)*smooth(legW,.3,.63)-(1-smooth(legW,.3,.63))
 boots=clip_mesh(shoe,W,helper,bootmargin)
 # Only exposed anatomical arms/hands + neck are included in the skin asset.
 # No unclothed torso, pelvic or legs triangles are exported.
 foreMargin=(arm_t-(max(0.,sleeveEnd-.12)))*armMask-(1-armMask)*2
 # Preserve the approved County 2.50 neck attachment. The male raw
 # exposed skin export contains arms/hands only (never a lower face crop).
 skin=clip_mesh(out,W,rawbody,foreMargin)
 oldp=np.frombuffer(base64.b64decode(oldbody['p']),dtype='<i2').reshape((-1,3)).astype(float)/16000
 oldix=np.frombuffer(base64.b64decode(oldbody['i']),dtype='<u2').reshape((-1,3))
 oldji=np.frombuffer(base64.b64decode(oldbody['j']),dtype='u1').reshape((-1,4));oldww=np.frombuffer(base64.b64decode(oldbody['w']),dtype='u1').reshape((-1,4)).astype(float)/255
 oldW=np.zeros((len(oldp),12)); np.add.at(oldW,(np.arange(len(oldp))[:,None],oldji),oldww)
 ox,oy,oz=oldp.T;f=smooth(oy,1.49,1.545);oldp[:,0]*=1-.23*f;oldp[:,2]*=1-.23*f;oldp[:,1]=np.where(oy>1.49,1.49+(oy-1.49)*.32,oy)
 neckOpen=1.455+.014*smooth(abs(oldp[:,0]),.075,.18);neckmargin=np.minimum.reduce((oldp[:,1]-(neckOpen-.038),1.54-oldp[:,1],shape['neck']*.985-abs(oldp[:,0]),.077-abs(oldp[:,2])))
 # Tuck the lower neck into the independent garment without shoulder flare.
 tuck=1-.25*(1-smooth(oldp[:,1],1.430,1.466));oldp[:,0]*=tuck;oldp[:,2]*=tuck
 neck=clip_mesh(oldp,oldW,oldix,neckmargin)
 def concat_blob(a,b,k,dt):
  u=np.frombuffer(base64.b64decode(a[k]),dtype=dt);v=np.frombuffer(base64.b64decode(b[k]),dtype=dt)
  if k=='i':v=v.astype(np.int64)+a['vertices']
  return b64(np.concatenate((u,v)),dt)
 if role in (0,2):skin=dict(vertices=skin['vertices']+neck['vertices'],triangles=skin['triangles']+neck['triangles'],**{k:concat_blob(skin,neck,k,dt) for k,dt in [('p','<i2'),('i','<u2'),('j','u1'),('w','u1')]})
 print(role,'garments',[(k,v['vertices'],v['triangles']) for k,v in [('shirt',shirt),('pants',pants),('boots',boots),('skin',skin)]])
 return dict(shirt=shirt,pants=pants,boots=boots,skin=skin)
county=(Path('county-people-data207.js').read_text());d=json.loads(re.search(r'export const COUNTY_PEOPLE_DATA\s*=\s*(\[.*\])\s*;',county,re.S).group(1))
out={str(i):generate(i,d[i]['shape'],d[i]['body']) for i in (0,1,2,3,4)}
Path('county-body251-data.js').write_text('// Derived fully clothed County garment shells and visible skin from licensed CC0 MakeHuman. See COUNTY-BODY251.md.\nexport const COUNTY_BODY251='+json.dumps(out,separators=(',',':'))+';\n')
