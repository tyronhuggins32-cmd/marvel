"""Original period town residents, reconstructed from Annual 17 pp 6–11 silhouettes and period workwear. 214 sculpt update. Generate with blender -b -t 4 -P art/sculpt-county-people207.py. No comic imagery included."""
import bpy, math, struct, base64, json
from pathlib import Path
PI=math.pi
ARMS=.49
HIPS=.07
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def bell(v,m,s):return math.exp(-((v-m)/s)**2)
def clamp(v,a=0,b=1):return min(b,max(a,v))
def mix(a,b,t):return a+(b-a)*t
def smooth(a,b,v):
 t=clamp((v-a)/(b-a));return t*t*(3-2*t)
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
def pose(s,angle,x0,y0):
 c=math.cos(angle);sn=math.sin(angle)*s
 return lambda x,y,z:(x0+x*c-y*sn,y0+x*sn+y*c,z)
def shell(name,rings,n=56,relief=None,spacing=.008,transform=None,power=.86):
 v=[];f=[];lo,hi=rings[0][0],rings[-1][0];steps=max(4,math.ceil((hi-lo)/spacing))
 for j in range(steps+1):
  y=mix(lo,hi,j/steps);rx,rz,cx,cz=interp(rings,y)
  for i in range(n):
   a=2*PI*i/n;sv=math.sin(a);cv=math.cos(a);x=cx+rx*math.copysign(abs(sv)**power,sv);z=cz+rz*math.copysign(abs(cv)**power,cv)
   if relief:z+=relief(x,y,cv)
   v.append(transform(x,y,z) if transform else (x,y,z))
 for j in range(steps):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n;f.append((a,b,b+n,a+n))
 f.append(tuple(reversed(range(n))));f.append(tuple(steps*n+i for i in range(n)))
 return obj(name,v,f)
# Foreman, older farmer, chief, hotel clerk, mechanic. Five individually
# proportioned anatomy meshes, dressed silhouettes and distinctive cranial shapes.
DESIGNS=[
 dict(shoulder=.263,chest=.257,belly=.237,hip=.194,arm=.088,thigh=.105,neck=.085,head=.113,depth=.100,jaw=.094,nose=.030,cheek=.005,skin=0xd3a17c),
 dict(shoulder=.208,chest=.196,belly=.177,hip=.167,arm=.064,thigh=.081,neck=.064,head=.093,depth=.091,jaw=.060,nose=.047,cheek=-.007,skin=0xd6af87),
 dict(shoulder=.242,chest=.238,belly=.216,hip=.186,arm=.079,thigh=.095,neck=.083,head=.111,depth=.104,jaw=.089,nose=.037,cheek=.005,skin=0xe1ac86),
 dict(shoulder=.185,chest=.183,belly=.145,hip=.148,arm=.058,thigh=.074,neck=.061,head=.092,depth=.089,jaw=.051,nose=.048,cheek=-.011,skin=0xe1b297),
 dict(shoulder=.235,chest=.222,belly=.184,hip=.171,arm=.072,thigh=.087,neck=.073,head=.103,depth=.096,jaw=.076,nose=.036,cheek=.003,skin=0xc89472),
 dict(shoulder=.189,chest=.189,belly=.142,hip=.182,arm=.059,thigh=.089,neck=.060,head=.101,depth=.093,jaw=.058,nose=.028,cheek=.006,skin=0xe5b597),
]
def encode(fmt,vals):return base64.b64encode(struct.pack('<'+fmt*len(vals),*vals)).decode()
def fused(parts,vox,target,name):
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=bpy.context.object;o.name=name
 o.data.remesh_voxel_size=vox;bpy.ops.object.voxel_remesh()
 sm=o.modifiers.new('Blend anatomical junctions','SMOOTH');sm.factor=.43;sm.iterations=4;bpy.ops.object.modifier_apply(modifier=sm.name)
 tri=o.modifiers.new('Triangulate','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
 if len(o.data.polygons)>target:
  d=o.modifiers.new('Runtime sculpt topology','DECIMATE');d.ratio=target/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier=d.name)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 rem=set(range(len(o.data.vertices)));adj=[[] for _ in rem]
 for e in o.data.edges:
  a,b=e.vertices;adj[a].append(b);adj[b].append(a)
 comps=[]
 while rem:
  seen=set();todo=[next(iter(rem))]
  while todo:
   k=todo.pop()
   if k in seen:continue
   seen.add(k);todo.extend(n for n in adj[k] if n not in seen)
  rem-=seen;comps.append(seen)
 keep=max(comps,key=len)
 if len(comps)>1:print(name,'components',sorted(map(len,comps),reverse=True)[:10])
 return o,keep
def serialize(o,keep,weight=None):
 p=[];ix=[];jo=[];weights=[]
 ids={v:k for k,v in enumerate(sorted(keep))}
 for k in sorted(keep):
  v=o.data.vertices[k].co;p.extend(round(x*16000) for x in v)
  if weight:
   pairs=weight(v);ws=[round(w*255) for _,w in pairs];ws[0]+=255-sum(ws)
   jo.extend([k for k,_ in pairs]+[0]*(4-len(pairs)));weights.extend(ws+[0]*(4-len(ws)))
 for f in o.data.polygons:
  if all(k in keep for k in f.vertices):
   v=[ids[k] for k in f.vertices];ix.extend(v[:3])
 data={'vertices':len(p)//3,'triangles':len(ix)//3,'p':encode('h',p),'i':encode('H',ix)}
 if weight:data.update(j=encode('B',jo),w=encode('B',weights))
 return data
def make_body(d,idx):
 ch,be,hi,sh,ar,th,ne=(d[k] for k in ['chest','belly','hip','shoulder','arm','thigh','neck'])
 def chest(x,y,c):
  f=max(0,c)**1.4;back=max(0,-c)**1.4;a=abs(x)
  # Chest and shoulder fabric planes, small belly profile, shoulderblade.
  return f*((.030 if idx==5 else .012)*bell(a,.080 if idx==5 else .11,.064 if idx==5 else .10)*bell(y,1.28,.11)+.010*bell(x,0,.18)*bell(y,1.00,.16)-.008*bell(x,0,.025)*bell(y,1.28,.09)+.004*math.sin(41*y+24*a)*bell(y,1.02,.09)+.0032*math.sin(50*y-21*a)*bell(a,ch*.74,.09)*bell(y,1.18,.14)) + back*(.012*bell(a,.12,.08)*bell(y,1.30,.12)+.004*math.sin(y*44+a*26)*bell(y,1.04,.11))
 parts=[shell('Continuous fitted torso',[(.745,hi*.63,.080,0,0),(.79,hi*.95,.096,0,.014),(.87,hi,.111,0,.009),(.934,be*.98,.119,0,.006),(.979,be,.125,0,.008),(1.06,be*.97,.123,0,0),(1.17,ch*.96,.131,0,0),(1.28,ch,.139,0,.006),(1.36,sh*.98,.113,0,0),(1.391,sh*.92,.099,0,0),(1.435,sh*.64,.080,0,0),(1.475,ne,.068,0,0),(1.54,ne*.9,.067,0,0),(1.59,ne*.88,.064,0,0)],60,chest,.011)]
 for side in [-1,1]:
  tr=pose(side,ARMS,side*sh,1.36)
  # One arm surface: shoulder, triceps, elbow, forearm, wrist and
  # hand. Small crease relief and a flexed thumb on the inside.
  def sleeve(x,y,c):
   return (max(0,c)**2*.003*math.sin(y*95+x*20)*bell(y,-.26,.045)+max(0,-c)**2*.004*bell(x,0,.06)*bell(y,-.19,.09))
  # Folded fabric sleeves terminate at a sculpted cuff; relaxed hand
  # palms face inward with distinct fingers curling toward the palm.
  cuff=[-.20,-.34,-.435,-.25,-.43,-.32][idx]
  cuffy=cuff-.014
  armrings=[(-.548,.026,.037,-side*.003,.004),(-.525,.030,.043,-side*.003,.008),(-.500,.033,.042,0,.009),(-.474,.031,.030,0,0),(-.449,.035,.033,0,0),(-.415,.044,.044,0,0),(-.365,.048,.048,0,0),(-.303,.046,.045,0,0),(-.266,.050,.051,0,0),(-.210,ar*.81,ar*.82,0,0),(-.12,ar*.97,ar*.95,0,0),(-.045,ar*.97,ar*.94,-side*.004,0),(.025,ar*.73,ar*.74,-side*.018,0),(.060,.035,.038,-side*.026,0)]
  # Cuff roll and sleeve body build real silhouette separation.
  crx,crz,cx,cz=interp(armrings,cuffy)
  for off,k in [(-.018,1.02),(-.012,1.12),(.004,1.12),(.017,1.04)]:
   yy=cuffy+off
   if not any(abs(q[0]-yy)<.002 for q in armrings):armrings.append((yy,crx*k,crz*k,cx,cz))
  armrings.sort(key=lambda q:q[0])
  parts.append(shell('Sleeved continuous arm',armrings,44,sleeve,.0075,tr))
  # Four individually rounded fingertips, staggered length and unequal
  # widths. At .004 m remesh, the webbing is fused but tips remain separate.
  for k,(zc,length,r) in enumerate([(-.028,.046,.009),(-.010,.066,.010),(.010,.070,.010),(.030,.058,.011)]):
   top=-.523;tip=top-length
   fr=[(tip,.0045,.0045,-side*.020,zc+.002),(tip+.008,r*.88,r*.86,-side*.020,zc+.001),(tip+length*.47,r,r,-side*.013,zc),(top-.009,r*1.03,r*1.06,-side*.005,zc),(top+.010,r*.69,r*.79,-side*.001,zc)]
   parts.append(shell('Palm articulated finger '+str(k),fr,22,None,.0038,tr,1.0))
  parts.append(shell('Curved opposable thumb',[(-.553,.005,.006,-side*.027,.049),(-.544,.011,.013,-side*.035,.050),(-.527,.014,.016,-side*.039,.043),(-.505,.014,.016,-side*.030,.026),(-.477,.009,.013,-side*.016,.015)],28,None,.0045,tr))
  lx=side*hi*.57
  lp=pose(side,HIPS,lx,.82)
  def trousers(x,y,c):
   f=max(0,c)**2;b=max(0,-c)**2
   return f*(.006*bell(x,0,.021)*bell(y,-.23,.15)+.005*math.sin(y*60+x*20)*bell(y,-.39,.075)+.004*math.sin(y*83+x*20)*bell(y,-.69,.045)) +b*.005*math.sin(y*77+x*15)*bell(y,-.43,.065)
  parts.append(shell('Tailored continuous trousers',[(-.77,th*.59,.064,0,0),(-.71,th*.60,.065,0,0),(-.62,th*.71,.067,0,-.005),(-.53,th*.83,.078,0,-.006),(-.445,th*.72,.071,0,0),(-.39,th*.75,.078,0,.003),(-.32,th*.83,.091,0,0),(-.23,th*.92,.104,0,.006),(-.13,th,.108,0,.004),(-.02,th,.108,0,0),(.095,th*.77,.087,0,0),(.13,th*.58,.071,0,0)],48,trousers,.010,lp))
  parts.append(shell('Fused boot foot',[(-.818,.056,.120,0,.054),(-.810,.067,.138,0,.061),(-.798,.068,.140,0,.062),(-.788,.064,.133,0,.061),(-.768,.063,.132,0,.060),(-.74,.060,.118,0,.047),(-.70,.057,.085,0,.025),(-.64,.052,.062,0,0)],40,None,.009,lp,.73))
 o,keep=fused(parts,.0040,9200,'County person '+str(idx))
 def weights(pos):
  x,y,z=pos;s=1 if x>=0 else -1;a=abs(x)
  dx=x-s*sh;dy=y-1.36;ay=dy*math.cos(ARMS)-dx*s*math.sin(ARMS)
  # Shoulder span is designed in the A pose. Along the distal line
  # weights are entirely arm-local and cannot snag the pants.
  cutoff=sh+mix(-.038,.037,1-smooth(1.17,1.36,y))
  arm=smooth(cutoff-.035,cutoff+.055,a)*smooth(.68,.83,y)*(1-smooth(1.43,1.50,y))
  arm=max(arm,smooth(sh+.045,sh+.12,a)*smooth(.64,.77,y)*(1-smooth(1.16,1.31,y)))
  fore=1-smooth(-.31,-.20,ay)
  qx=x-s*hi*.57;qy=y-.82;ly=qy*math.cos(HIPS)-qx*s*math.sin(HIPS)
  leg=(1-arm)*(1-smooth(.69,.91,y));knee=1-smooth(-.46,-.31,ly);foot=1-smooth(-.79,-.68,ly);neck=(1-arm-leg)*smooth(1.49,1.58,y)
  up=2+(s>0)*2;lo=up+1;thb=6+(s>0)*3;cab=thb+1;ftb=thb+2
  w=[(0,max(0,1-arm-leg-neck)),(1,neck),(up,arm*(1-fore)),(lo,arm*fore),(thb,leg*(1-knee)),(cab,leg*knee*(1-foot)),(ftb,leg*knee*foot)]
  vals=sorted([q for q in w if q[1]>1e-7],key=lambda q:q[1],reverse=True)[:4];total=sum(z for _,z in vals)
  return [(k,w/total) for k,w in vals]
 return serialize(o,keep,weights)
def make_head(d,idx):
 hw,dep,jaw,nose,cheek=(d[k] for k in ['head','depth','jaw','nose','cheek'])
 heights=[(-.145,jaw*.44,dep*.44,0,.021),(-.132,jaw*.74,dep*.65,0,.017),(-.111,jaw*.96,dep*.81,0,.012),(-.080,jaw*1.02,dep*.88,0,.006),(-.045,hw*.93,dep*.94,0,.002),(0,hw,dep,0,0),(.040,hw*.94,dep*.96,0,-.002),(.078,hw*.96,dep*.96,0,-.006),(.114,hw*.88,dep*.89,0,-.008),(.149,hw*.63,dep*.64,0,-.010),(.174,.004,.005,0,-.012)]
 def relief(x,y,c):
  f=max(0,c)**1.8;a=abs(x);eye=.043*(hw/.103)
  bro=(.012 if idx in [0,2,4] else .007)*bell(a,eye,.034)*bell(y,.050,.021)+.003*bell(x,0,.020)*bell(y,.050,.023)
  socket=-.010*bell(a,eye,.026)*bell(y,.022,.018)-.003*bell(a,eye+.027,.015)*bell(y,.032,.029)
  cheekbone=(.015+cheek*.55)*bell(a,.067*(hw/.103),.030)*bell(y,-.010,.025)
  hollow=cheek*bell(a,.070*(hw/.103),.020)*bell(y,-.056,.030)
  bridge=nose*.71*bell(x,0,.014)*bell(y,-.003,.044)
  tip=nose*.58*bell(x,0,.017 if idx!=0 else .022)*bell(y,-.034+(idx==3)*-.003,.015)
  ala=.011*bell(a,.019,.010)*bell(y,-.039,.010)-.004*bell(a,.018,.005)*bell(y,-.049,.0035)
  mouth=.008*bell(x,0,.039)*bell(y,-.077,.008)+.007*bell(x,0,.032)*bell(y,-.095,.006)-.0038*bell(x,0,.038)*bell(y,-.086,.003)-.002*bell(x,0,.006)*bell(y,-.065,.009)
  chin=(.013 if idx in [0,2,4] else .009)*bell(x,0,.037)*bell(y,-.116,.016)
  return f*(bro+socket+cheekbone+hollow+bridge+tip+ala+mouth+chin-.003*bell(a,.034+.28*max(0,-y-.047),.006)*bell(y,-.068,.025)-.004*bell(a,.032,.032)*bell(y,-.107,.005))
 parts=[shell('Individual facial sculpt',heights,80,relief,.0048,power=.91 if idx!=0 else .79)]
 for s in [-1,1]:
  # Rounded pinna with concha relief, fused to the temple.
  ex=s*hw*.96
  def ee(x,y,c):
   return -.005*max(0,c)*bell(x,ex,.012)*bell(y,-.004,.018)
  parts.append(shell('Fused ear', [(-.044,.008,.013,ex,-.006),(-.030,.016,.020,ex+s*.006,-.008),(-.010,.020,.024,ex+s*.005,-.010),(.019,.019,.021,ex+s*.003,-.009),(.038,.013,.016,ex+s*.001,-.009),(.047,.005,.006,ex,-.010)],40,ee,.004))
 o,keep=fused(parts,.0025,5900,'Distinct face '+str(idx))
 return serialize(o,keep)
out=[]
for i,d in enumerate(DESIGNS):
 body=make_body(d,i)
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 face=make_head(d,i)
 out.append(dict(body=body,head=face,shape=d))
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 print('MODEL',i,body['vertices'],face['vertices'])
Path('county-people-data207.js').write_text('// County NPC sculpt 214: individually shaped clothes, relaxed digits and facial relief; generated by art/sculpt-county-people207.py.\nexport const COUNTY_PEOPLE_DATA='+json.dumps(out,separators=(',',':'))+';\n')
