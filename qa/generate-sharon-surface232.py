from pathlib import Path
import argparse
import numpy as np, json, collections, base64, re, math
from PIL import Image,ImageDraw,ImageFilter
cli=argparse.ArgumentParser();cli.add_argument('--source',type=Path,required=True,help='Directory of official CC0 MakeHuman source inputs');cli.add_argument('--weights',type=Path,required=True,help='Official CC0 default_weights.mhw');args=cli.parse_args();ref=args.source;v=[];uv=[];groups=collections.defaultdict(list);g=''
for line in (ref/'base.obj').read_text().splitlines():
 a=line.split()
 if not a:continue
 if a[0]=='v':v.append(list(map(float,a[1:4])))
 if a[0]=='vt':uv.append(list(map(float,a[1:3])))
 if a[0]=='g':g=a[1]
 if a[0]=='f':groups[g].append([(int(t.split('/')[0])-1,int(t.split('/')[1])-1 if '/' in t and t.split('/')[1] else 0) for t in a[1:]])
v=np.array(v);uv=np.array(uv)
for line in (ref/'caucasian-female-young.target').read_text().splitlines():
 a=line.split()
 if a and a[0].isdigit():v[int(a[0])]+=np.array(list(map(float,a[1:])))
v[:,2]*=-1
def joint(k):return v[list(set(a for f in groups['joint-'+k] for a,b in f))].mean(0)
faces=[f for f in groups['body'] if min(v[[i for i,u in f],1])<5.62 and max(v[[i for i,u in f],1])<6.04]
ids=sorted(set(i for f in faces for i,u in f));look={i:j for j,i in enumerate(ids)}
packed=json.loads(Path('sharon-body229.js').read_text().split('=',1)[1].rstrip(';\n'));N=packed['vertices'];assert len(ids)==N,(len(ids),N)
dec=lambda k,d:np.frombuffer(base64.b64decode(packed[k]),dtype=d)
p=dec('p','<i2').reshape(-1,3)/10000;oldJ=dec('j','u1').reshape(-1,4);oldW=dec('w','u1').reshape(-1,4)/255
tri=[]
for f in faces:
 for k in range(1,len(f)-1):tri.extend([f[0],f[k+1],f[k]])
assert np.array_equal(np.array([look[i] for i,u in tri]),dec('i','<u2')),'source topology order mismatch'
# Preserve existing original vertex ordering, duplicate only genuine UV seams.
first={}
for i,u in tri:first.setdefault(i,u)
keys={(i,first[i]):j for j,i in enumerate(ids)};source=list(range(N));uvq=[uv[first[i]] for i in ids];ix=[]
for i,t in tri:
 key=(i,t)
 if key not in keys:keys[key]=len(source);source.append(look[i]);uvq.append(uv[t])
 ix.append(keys[key])
# Actual 14 legacy driver rest coordinates, plus anatomical hierarchy.
old=np.array([[0,0,0],[0,1.47,0],[-.206,1.80,0],[-.324,1.497,0],[-.336,1.217,0],[.206,1.80,0],[.324,1.497,0],[.336,1.217,0],[-.117,1.015,0],[-.124,.530,0],[-.128,.045,0],[.117,1.015,0],[.124,.530,0],[.128,.045,0]])
R=old.copy();R[1,1]+=.02
for i,s in [(2,-1),(5,1)]:
 R[i]+=np.array([s*.006,.035,0]);R[i+1]=R[i]+(old[i+1]-old[i])*1.15;R[i+2]=R[i+1]+(old[i+2]-old[i+1])*1.16
for i in [8,11]:R[i,1]+=.075;R[i+1,1]+=.035
rest=list(R);names=['root','chest','left shoulder','left elbow','left wrist','right shoulder','right elbow','right wrist','left hip','left knee','left ankle','right hip','right knee','right ankle']
par=[-1,16,17,2,3,18,5,6,14,8,9,14,11,12]
def add(name,pos,parent):names.append(name);rest.append(np.array(pos));par.append(parent);return len(names)-1
add('pelvis',[0,1.09,0],0);add('abdomen',[0,1.29,0],14);add('spine',[0,1.43,0],15)
add('left clavicle',[-.102,1.745,0],1);add('right clavicle',[.102,1.745,0],1)
add('neck',[0,1.96,0],1);add('head',[0,2.152,0],19)
handMap={};toeMap={}
def handFit(src,k,i):
 W=joint(k+'-hand');F=joint(k+'-finger-3-1');G=joint(k+'-finger-5-1')-joint(k+'-finger-2-1')
 f=F-W;f/=np.linalg.norm(f);a=G-f*np.dot(G,f);a/=np.linalg.norm(a);n=np.cross(f,a);d=src-W
 q=old[i]+np.array([-np.dot(d,n)*.115,-np.dot(d,f)*.106,np.dot(d,a)*.121])
 axis=old[i]-old[i-1];axis/=np.linalg.norm(axis);d=q-old[i];t=np.dot(d,axis)
 return R[i]+axis*t*1.15+(d-axis*t)*1.07
for k,i,side,tag in [('r',4,-1,'R'),('l',7,1,'L')]:
 palm=add(('left' if side<0 else 'right')+' palm',handFit(joint(k+'-hand-2'),k,i),i);handMap[(tag,'palm')]=palm
 for digit in range(1,6):
  q=palm
  for n in range(1,4):
   bone=add(f'{"left" if side<0 else "right"} digit {digit} joint {n}',handFit(joint(f'{k}-finger-{digit}-{n}'),k,i),q)
   handMap[(tag,f'finger{digit}-{n}')]=bone;q=bone
for k,i,side,tag in [('r',10,-1,'R'),('l',13,1,'L')]:
 A=joint(k+'-ankle');F=joint(k+'-foot-1');t=R[i]+(F-A)*np.array([.125,.067,.112]);t[1]=max(.006,t[1]);q=add(('left' if side<0 else 'right')+' toes',t,i);toeMap[tag]=q
# Redistribute existing packed driver weights continuously into actual torso,
# clavicle, neck and official CC0 individual-digit weights. Major limb weights
# stay exactly where the prior 14-driver system used them.
raw=json.load(open(args.weights))['weights'];rawByVert=collections.defaultdict(dict)
for name,entries in raw.items():
 for i,w in entries:rawByVert[i][name]=w
def smooth(a,b,x):
 t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
def split(i,vertex,driver,w):
 x,y,z=p[i];a=abs(x)
 if driver in [0,1]:
  # Smooth shares at anatomical waist, lower spine, chest and neck.
  levels=[(14,1.04),(15,1.26),(16,1.40),(1,1.55),(19,1.91)]
  if y<=levels[0][1]:return {14:w}
  for n in range(1,len(levels)):
   j,lo=levels[n-1];k,hi=levels[n]
   if y<=hi:
    t=smooth(lo,hi,y);return {j:w*(1-t),k:w*t}
  # Neck-head transition only at the inside seam; head itself follows old face driver.
  t=.65*smooth(1.94,2.004,y);return {19:w*(1-t),20:w*t}
 if driver in [2,5]:
  clav=17 if driver==2 else 18
  t=.48*smooth(1.65,1.78,y)*(1-smooth(.16,.235,a))
  return {driver:w*(1-t),clav:w*t}
 if driver in [4,7]:
  tag='R' if driver==4 else 'L';target=collections.defaultdict(float)
  for k,val in rawByVert[vertex].items():
   if not k.endswith('.'+tag):continue
   base=k.split('.')[0]
   if base.startswith('finger') and (tag,base) in handMap:target[handMap[(tag,base)]]+=val
   elif base.startswith('metacarpal'):target[handMap[(tag,'palm')]]+=val
   elif base=='wrist':target[driver]+=val
  den=sum(target.values())
  if den>1e-6:return {a:w*v/den for a,v in target.items()}
  return {driver:w}
 if driver in [10,13]:
  tag='R' if driver==10 else 'L';t=sum(val for k,val in rawByVert[vertex].items() if k.endswith('.'+tag) and k.startswith('toe'));f=sum(val for k,val in rawByVert[vertex].items() if k.endswith('.'+tag) and (k.startswith('toe') or k.startswith('foot')))
  if f>1e-6:return {driver:w*(1-t/f),toeMap[tag]:w*t/f}
 return {driver:w}
newJ=[];newW=[]
for i,id in enumerate(ids):
 ww=collections.defaultdict(float)
 for j,w in zip(oldJ[i],oldW[i]):
  if w>0:
   for b,val in split(i,id,int(j),float(w)).items():ww[b]+=val
 top=sorted(ww,key=ww.get,reverse=True)[:4];ws=np.array([ww[k] for k in top]);ws/=ws.sum()
 quant=np.floor(ws*255).astype(int);quant[0]+=255-int(quant.sum())
 newJ.append(top+[0]*(4-len(top)));newW.append(quant.tolist()+[0]*(4-len(top)))
newJ=np.array(newJ,dtype='u1');newW=np.array(newW,dtype='u1')
enc=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
data=dict(vertices=len(source),sourceVertices=N,source=enc(np.array(source,dtype='<u2')),uv=enc(np.rint(np.array(uvq)*65535).astype('<u2')),i=enc(np.array(ix,dtype='<u2')),j=enc(newJ),w=enc(newW),rest=np.round(np.array(rest),6).tolist(),parents=par,names=names)
Path('sharon-surface232.js').write_text('// CC0 UV seams and source-derived weighted character hierarchy. See SHARON-ART232.md.\nexport const SHARON_SURFACE232='+json.dumps(data,separators=(',',':'))+';\n')
print('body',N,'uv seam vertices',len(source),'bones',len(names),'weighted',len(set(newJ[newW>0].tolist())))
# Strict mask: the visible skin regions of the clothed 1984 reference outfits.
# No source torso/chest/hip intimate region is included in the saved atlas.
aw=np.sum(np.where((oldJ>=2)&(oldJ<=7),oldW,0),1)
visible=(aw>.57)|((p[:,1]>.1)&(p[:,1]<.895)&(aw<.35))|((p[:,1]>=1.207)&(p[:,1]<=1.482)&(aw<.35))|((p[:,1]>=1.749)&(aw<.45))
# Feet can be exposed at the top of flats; retain small foot surface region.
visible|=(p[:,1]<=.1)&(aw<.35)
size=1536;mask=Image.new('L',(size,size),0);draw=ImageDraw.Draw(mask)
for k in range(0,len(tri),3):
 f=tri[k:k+3];vi=[look[a] for a,b in f]
 if all(visible[t] for t in vi):
  coords=[(float(uv[b,0])*(size-1),(1-float(uv[b,1]))*(size-1)) for a,b in f];draw.polygon(coords,fill=255)
# Feather only the boundary pixels within the included islands; no external
# dilation of intimate-adjacent areas. Neutral fill is not source content.
hard=np.asarray(mask,dtype=np.float32)/255
inner=np.asarray(mask.filter(ImageFilter.GaussianBlur(5.0)),dtype=np.float32)/255
# Fade inward inside safe islands only. Never pull source pixels outside
# the garment-visible selection.
mask=Image.fromarray(np.rint(hard*inner*255).astype('uint8'))
src=Image.open(ref/'young_lightskinned_female_diffuse.png').convert('RGB').resize((size,size),Image.Resampling.LANCZOS)
# Calibrate the original CC0 albedo to a unified skin tone. Retain its
# pores, hand/nail color, skin fold and navel details, but limit harsh baked
# AO/tone changes at texture islands. Neutral outside the safe mask is
# authored flat color, not source texture.
anchor=np.array([214,171,142],dtype=np.float32)
arr=np.asarray(src,dtype=np.float32)
calibrated=np.clip(anchor+np.clip((arr-anchor)*.76,[-18,-19,-19],[20,20,20]),0,255).astype('uint8')
neutral=Image.new('RGB',src.size,tuple(anchor.astype(int)));rgba=Image.composite(Image.fromarray(calibrated),neutral,mask).convert('RGBA');rgba.putalpha(mask)
Path('assets').mkdir(exist_ok=True);rgba.save('assets/sharon-visible-skin232.webp','WEBP',quality=88,method=6)
gray=src.convert('L');a=np.asarray(gray,dtype=float);blur=np.asarray(gray.filter(ImageFilter.GaussianBlur(3.5)),dtype=float);detail=np.clip(128+(a-blur)*1.75,108,148).astype('uint8');detail=Image.fromarray(detail);bump=Image.composite(detail,Image.new('L',src.size,128),mask);bump.save('assets/sharon-visible-skin232-bump.webp','WEBP',quality=84,method=6)
print('atlas mask coverage',(np.array(mask)>127).mean(), 'skin median',np.median(np.array(src)[np.array(mask)>220],axis=0))
