"""Adapt the clothed original topology to CC0 MakeHuman anatomical cross-sections.
No raw MakeHuman body is exported. Existing 66-bone game weights are preserved.
"""
import argparse,base64,json,re
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
parser=argparse.ArgumentParser();parser.add_argument('source',type=Path);args=parser.parse_args()
root=args.source
v=[];faces={};g=''
for line in (root/'base.obj').open():
 p=line.split()
 if not p:continue
 if p[0]=='v':v.append(list(map(float,p[1:4])))
 if p[0]=='g':g=p[1];faces.setdefault(g,[])
 if p[0]=='f':faces[g]+=list(int(i.split('/')[0])-1 for i in p[1:])
v=np.array(v)
for file,w in [('caucasian-male-young.target',1.),('universal-male-young-maxmuscle-averageweight.target',.32)]:
 for l in (root/file).open():
  p=l.split()
  if len(p)==4 and p[0].isdigit():v[int(p[0])]+=w*np.array(list(map(float,p[1:])))
def joint(g): return v[np.unique(faces[g])].mean(0)
source=v[np.unique(faces['body'])]
# Restrict profile calculations to clothed anatomical regions. No source mesh
# faces, UVs, source vertex positions, textures or anatomy other than profile
# measurements are saved.
d=json.loads(re.search(r'export const JOHNNY_BODY\s*=\s*(\{.*\});?',Path('johnny-sculpt-data.js').read_text(),re.S).group(1))
def decode(k,dt):return np.frombuffer(base64.b64decode(d[k]),dtype=dt)
orig=decode('p','<i2').reshape((-1,3)).astype(float)/16000
j=decode('j','u1').reshape((-1,4))
w=decode('w','u1').reshape((-1,4)).astype(float)/255
def B(x,c,w):return np.exp(-((x-c)/w)**2)
def S(x,a,b):
 t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
# Reproduce the existing game-side corrective shape so transfer applies to
# its actual skin envelope, not the archived source prior to runtime shaping.
x,y,z=orig.T;a=abs(x)
core=1-S(a,.175,.235);neck=B(y,1.565,.064)*(1-S(a,.065,.125))
waist=B(y,1.015,.12)*core;chest=B(y,1.29,.14)*core
shoulder=B(y,1.405,.067)*B(a,.205,.075);arm=S(a,.205,.265)*B(y,1.245,.15)
leg=B(y,.70,.19)*S(a,.045,.10)*(1-S(a,.19,.24))
P=orig+np.stack([x*(-.055*waist+.035*chest-.035*neck)-np.sign(x)*.004*shoulder,-.006*shoulder+.003*neck,z*(-.085*chest-.045*waist-.045*arm-.025*leg-.025*neck)],1)
def basis(a,b):
 direction=b-a;ln=np.linalg.norm(direction);u=direction/ln
 z=np.array([0.,0.,1.]);z=z-np.dot(z,u)*u;z/=np.linalg.norm(z)
 x=np.cross(u,z);x/=np.linalg.norm(x)
 return u,x,z,ln
def local(A,a,b):
 u,x,z,L=basis(a,b);q=A-a
 return q@u/L,q@x,q@z,x,z
def polar(t,u,v,scale=3.5):
 r=np.hypot(u,v);return np.stack([t*scale,u/(r+1e-9),v/(r+1e-9)],1),r
def fit_radius(t,u,v,st,su,sv,k=10):
 feat,r=polar(t,u,v);sf,sr=polar(st,su,sv)
 if len(sf)<10: raise ValueError('insufficient profile data')
 tree=cKDTree(sf);ds,ix=tree.query(feat,k=min(k,len(sf)))
 W=np.exp(-(ds/.23)**2)/(ds+.05);R=(W*sr[ix]).sum(1)/np.maximum(1e-10,W.sum(1))
 return R,r,ds[:,0]
def legarm(A,sa,sb,ta,tb,kind):
 st,su,sv,*_=local(source,sa,sb);r=np.hypot(su,sv)
 ax=abs(source[:,0])
 # Radius limits avoid adjacent body regions; source sampling includes the
 # anatomical cross-section but not torso overlap or non-body helpers.
 mask=(st>-.12)&(st<1.15)&(r<(.98 if kind in ('thigh','upperArm') else .76))
 if kind=='upperArm':mask&=(ax>1.55)&(source[:,1]>3.)
 if kind=='foreArm':mask&=(ax>3.0)&(source[:,1]>1.9)
 if kind=='thigh':mask&=(ax>.24)&(source[:,1]<1.4)&(source[:,1]>-3.9)
 if kind=='calf':mask&=(ax>.65)&(source[:,1]<-2.7)
 t,u,v,tx,tz=local(A,ta,tb)
 target_len=np.linalg.norm(tb-ta);src_len=np.linalg.norm(sb-sa)
 # Limb cross section comes from realistic anatomy. Preserve skeleton and
 # adjust modestly for pre-existing stylized comic character scale.
 scale=(target_len/src_len)*({'upperArm':1.04,'foreArm':1.02,'thigh':1.02,'calf':1.04}[kind])
 R,old,dist=fit_radius(t,u,v,st[mask],su[mask]*scale,sv[mask]*scale)
 ratio=np.clip(R/np.maximum(.012,old),.72,1.15)
 strength=(.76 if kind in ('upperArm','thigh') else .67)
 # Joint ends blend to unchanged neighbor geometry.
 start=S(t, -.08,.20);end=1-S(t,.82,1.12)
 edge=start*end
 if kind=='calf':edge*=S(A[:,1],.15,.31)
 if kind=='foreArm':edge*=S(A[:,1],.85,.96)
 if kind=='thigh':edge*=1-S(A[:,1],.87,.98)
 # Avoid seam/axis anomalies and far extrapolation
 strength*=edge*(1-S(dist,.25,.63))*S(old,.016,.035)
 du=(ratio-1)*strength*u;dv=(ratio-1)*strength*v
 return du[:,None]*tx+dv[:,None]*tz
# Torso CC0 actual section profiles in normalized joint height.
# Map hip/chest/shoulder/neck directly to game anatomical joint heights.
sy=np.array([.72,1.15,2.8,4.5,5.815,6.864])
ty=np.array([.82,.885,1.04,1.23,1.414,1.549])
s=source.copy();sx=np.abs(s[:,0]);ys=s[:,1]
torso=(ys>.65)&(ys<6.9)&(sx<(1.56+.45*S(ys,4.7,5.9)))
st=np.interp(ys[torso],sy,ty)
# Physical chest/abdominal shape; center depth around source neck/pelvis
# axis so the fitted costume stays on the existing spine.
su=s[torso,0]*.116;sv=(s[torso,2]-.12)*.106
t=(P[:,1]-.82)/.73;us=P[:,0];vs=P[:,2]
R,old,dist=fit_radius(t,us,vs,(st-.82)/.73,su,sv,16)
ratio=np.clip(R/np.maximum(.018,old),.75,1.17)
# Do not squeeze shoulders into the spine: blend torso data only up to
# the deltoid and keep collar/head coordinates identical.
strength=.74*S(P[:,1],.82,.94)*(1-S(P[:,1],1.45,1.55))*(1-S(abs(P[:,0]),.175,.208))*(1-S(dist,.25,.65))
torsoD=np.stack([(ratio-1)*strength*us,np.zeros(len(P)),(ratio-1)*strength*vs],1)
D=[torsoD]
for sign,g in [(-1,'r'),(1,'l')]:
 sa=joint('joint-'+g+'-shoulder');sb=joint('joint-'+g+'-elbow');sc=joint('joint-'+g+'-hand')
 ta=np.array([sign*.222,1.414,0]);tb=np.array([sign*.331,1.110,0]);tc=np.array([sign*.373,.85,.005])
 D.extend([legarm(P,sa,sb,ta,tb,'upperArm'),legarm(P,sb,sc,tb,tc,'foreArm')])
for sign,g in [(-1,'r'),(1,'l')]:
 sa=joint('joint-'+g+'-upper-leg');sb=joint('joint-'+g+'-knee');sc=joint('joint-'+g+'-ankle')
 ta=np.array([sign*.103,.885,0]);tb=np.array([sign*.103,.445,0]);tc=np.array([sign*.103,.065,0])
 D.extend([legarm(P,sa,sb,ta,tb,'thigh'),legarm(P,sb,sc,tb,tc,'calf')])
D=np.array(D)
delta=(D[j,np.arange(len(P))[:,None]]*w[...,None]).sum(1)
# Hand shaping: preserve existing individually rigged finger trajectories.
# Refine palm-side tissue and tapered glove fingers relative to their exact
# joint paths. Hand topology remains the existing properly articulated model.
paths=np.array([[[.419,.829,.014],[.439,.796,.033],[.446,.771,.044]],[[.415,.787,.012],[.417,.755,.025],[.418,.723,.033]],[[.394,.787,.012],[.395,.751,.030],[.395,.714,.040]],[[.372,.787,.012],[.369,.753,.027],[.368,.718,.034]],[[.351,.787,.012],[.347,.759,.024],[.345,.732,.030]]])
Q=P.copy();Q[:,0]=abs(Q[:,0]);y=Q[:,1];which=np.full(len(P),np.inf);digitVec=np.zeros_like(Q);digitParam=np.zeros(len(P));digitId=np.zeros(len(P),int)
for n,path in enumerate(paths):
 for k in range(2):
  a,b=path[k:k+2];u=b-a;t=np.clip((Q-a)@u/(u@u),0,1);closest=a+t[:,None]*u;vec=Q-closest;dist=np.linalg.norm(vec,axis=1);take=dist<which;which[take]=dist[take];digitVec[take]=vec[take];digitParam[take]=(k+t[take])/2;digitId[take]=n
handMask=S(abs(P[:,0]),.29,.33)*(1-S(P[:,1],.835,.864))*S(P[:,1],.665,.697)
fingerMask=np.where(digitId==0,1-S(y,.819,.842),1-S(y,.795,.817))*S(which,.001,.005)*(1-S(which,.018,.037))
taper=.22+.14*digitParam+np.where(digitId==0,.08,0.)
fingerD=-digitVec*taper[:,None]*fingerMask[:,None]
fingerD[:,0]*=np.sign(P[:,0])
# Palm shape taper and wrist transitions, preserving finger bind centers.
palmMask=B(y,.808,.038)*(1-fingerMask)*handMask
palmD=np.stack([np.sign(P[:,0])*(-.18*(Q[:,0]-.382)*palmMask),np.zeros(len(P)),-.20*(Q[:,2]-.012)*palmMask],1)
delta+=handMask[:,None]*fingerD+palmD
# A smaller radius/ulna wrist and smooth metacarpal transition. This conforms
# the glove to the actual wrist and palm bind lines instead of a gauntlet.
wr=B(y,.860,.047)*S(abs(P[:,0]),.28,.33)
wx=.373-.042*np.clip((y-.85)/.26,0,1)
delta[:,0]-=np.sign(P[:,0])*.18*(Q[:,0]-wx)*wr
delta[:,2]-=.18*(Q[:,2]-.005)*wr

# Smooth displacement along original manifold, preventing narrow folds and
# preserving anatomical mesh continuity.
tri=decode('i','<u2').reshape((-1,3));neighbors=[set() for _ in P]
for a,b,c in tri:
 neighbors[a].update((b,c));neighbors[b].update((a,c));neighbors[c].update((a,b))
for _ in range(3):
 avg=np.array([delta[list(n)].mean(0) if n else delta[i] for i,n in enumerate(neighbors)])
 delta=.72*delta+.28*avg
# Keep feet and collar completely anchored; no bone or movement changes.
delta*=S(P[:,1],.12,.25)[:,None]*(1-S(P[:,1],1.49,1.56))[:,None]
# Stronger profile correction on torso/upper limbs, retaining original bind joints.
scale=np.take(np.array([1.32,1.42,1.30,1.42,1.30,1.22,1.17,1.22,1.17]),j)
scale=(scale*w).sum(1)
delta*=scale[:,None]
delta=np.clip(delta,-.032,.032)
quant=np.rint(delta*24000).astype('<i2')
Path('johnny-body230-data.js').write_text('// Original clothed topology correction using CC0 MakeHuman anatomical profiles. No raw source mesh.\nexport const JOHNNY_BODY230=\''+base64.b64encode(quant.tobytes()).decode()+'\';\n')
print('vertices',len(P),'mean mm',np.linalg.norm(delta,axis=1).mean()*1000,'max mm',np.linalg.norm(delta,axis=1).max()*1000)
for r,mask in [('torso',j[:,0]==0),('upper arm',np.isin(j[:,0],[1,3])),('forearm and hand',np.isin(j[:,0],[2,4])),('thigh',np.isin(j[:,0],[5,7])),('calf',np.isin(j[:,0],[6,8]))]:
 print(r,round(np.linalg.norm(delta[mask],axis=1).mean()*1000,2),round(np.linalg.norm(delta[mask],axis=1).max()*1000,2))
