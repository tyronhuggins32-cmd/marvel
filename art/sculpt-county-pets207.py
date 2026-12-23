"""Original, reference-led King County cat and dog. Blender -b -P this file.
Continuous organic surfaces and real anatomical joint weights; no scan assets.
Coordinates are Three.js Y-up, Z-forward and metres at rest."""
import bpy, math, json, struct, base64
from mathutils import Vector
from pathlib import Path
PI=math.pi
def clamp(v,a=0,b=1):return max(a,min(b,v))
def mix(a,b,t):return a+(b-a)*t
def smooth(a,b,v):
 t=clamp((v-a)/(b-a));return t*t*(3-2*t)
def bell(v,c,w):return math.exp(-((v-c)/w)**2)
def interp(p,t):
 u=t*(len(p)-1);i=min(len(p)-2,int(u));f=u-i;a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(len(p)-1,i+2)]
 return [.5*(2*b[k]+(-a[k]+c[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(-a[k]+3*b[k]-3*c[k]+d[k])*f**3) for k in range(len(a))]
def obj(name,v,f):
 m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);return o
def sweep(name,points,steps=40,n=44,roll=False):
 v=[];f=[]
 for j in range(steps+1):
  t=j/steps;q=interp(points,t);p=Vector(q[:3]);tan=Vector(interp(points,min(1,t+.004))[:3])-Vector(interp(points,max(0,t-.004))[:3]);tan.normalize()
  u=Vector((1,0,0));u-=tan*u.dot(tan)
  if u.length<.01:u=Vector((0,0,1));u-=tan*u.dot(tan)
  u.normalize();b=tan.cross(u).normalized()
  for i in range(n):
   a=2*PI*i/n;v.append(tuple(p+u*(max(.001,q[3])*math.cos(a))+b*(max(.001,q[4])*math.sin(a))))
 for j in range(steps):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n;f.append((a,b,b+n,a+n))
 f.extend((tuple(reversed(range(n))),tuple(steps*n+i for i in range(n))))
 return obj(name,v,f)
def remesh(parts,name,voxel,target):
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=bpy.context.object;o.name=name
 o.data.remesh_voxel_size=voxel;bpy.ops.object.voxel_remesh()
 sm=o.modifiers.new('Union and anatomical smoothing','SMOOTH');sm.factor=.52;sm.iterations=5;bpy.ops.object.modifier_apply(modifier=sm.name)
 tri=o.modifiers.new('Runtime topology','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
 if len(o.data.polygons)>target:
  d=o.modifiers.new('Game mesh','DECIMATE');d.ratio=target/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier=d.name)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 return o
def distance_segment(p,a,b):
 a,b=Vector(a),Vector(b);d=b-a;t=clamp((p-a).dot(d)/max(1e-9,d.length_squared));return (p-a-d*t).length,t
def enc(t,a):return base64.b64encode(struct.pack('<'+t*len(a),*a)).decode()
def lin(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def blend(a,b,t):return tuple(mix(x,y,t) for x,y in zip(a,b))
def create(species):
 dog=species=='dog';bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 parts=[];bones=[{'name':'body','p':[0,0,0],'parent':-1}];leg_specs=[]
 def bone(n,p,parent):bones.append({'name':n,'p':list(p),'parent':parent});return len(bones)-1
 if dog:
  torso=[(0,.502,-.355,.013,.025),(0,.514,-.323,.091,.110),(0,.523,-.264,.130,.135),(0,.527,-.168,.118,.117),(0,.540,-.080,.105,.104),(0,.531,.025,.120,.140),(0,.516,.151,.145,.173),(0,.530,.235,.128,.153),(0,.550,.296,.080,.098),(0,.559,.332,.012,.015)]
  neck=[(0,.525,.151,.041,.048),(0,.544,.224,.100,.110),(0,.569,.280,.110,.111),(0,.620,.338,.099,.105),(0,.664,.391,.086,.089),(0,.680,.433,.041,.049)]
  skull=[(0,.672,.337,.026,.034),(0,.690,.366,.084,.080),(0,.686,.412,.111,.099),(0,.676,.460,.106,.086),(0,.655,.492,.083,.066),(0,.622,.528,.064,.048),(0,.613,.580,.057,.039),(0,.612,.619,.047,.030),(0,.617,.636,.015,.013)]
  neckP=(0,.545,.24);headP=(0,.632,.37);height=.772
  tail=[(0,.529,-.278,.057,.055),(0,.537,-.352,.055,.052),(0,.565,-.439,.046,.043),(0,.613,-.522,.035,.033),(0,.656,-.597,.025,.024),(0,.665,-.650,.012,.012),(0,.651,-.675,.002,.002)]
  leg_x=.104
  leg_data=[(.514,.198,.286,.176,.081,.202,.026,.229),(.515,-.245,.304,-.166,.092,-.244,.028,-.219)]
 else:
  torso=[(0,.327,-.267,.008,.014),(0,.339,-.244,.063,.085),(0,.344,-.186,.085,.098),(0,.341,-.09,.068,.074),(0,.332,-.008,.066,.073),(0,.327,.092,.083,.099),(0,.348,.159,.075,.084),(0,.355,.197,.043,.049),(0,.357,.218,.01,.012)]
  neck=[(0,.332,.082,.030,.040),(0,.342,.138,.063,.071),(0,.355,.187,.067,.072),(0,.375,.239,.060,.058),(0,.391,.278,.032,.037)]
  skull=[(0,.395,.230,.024,.026),(0,.405,.252,.061,.058),(0,.408,.284,.082,.075),(0,.406,.324,.081,.068),(0,.390,.354,.067,.052),(0,.365,.382,.045,.033),(0,.374,.406,.032,.020),(0,.379,.418,.010,.010)]
  neckP=(0,.342,.155);headP=(0,.384,.249);height=.565
  tail=[(0,.352,-.212,.035,.034),(0,.374,-.280,.036,.034),(0,.430,-.335,.032,.031),(0,.510,-.363,.029,.027),(0,.593,-.368,.024,.022),(0,.657,-.344,.020,.019),(0,.687,-.3,.013,.013),(0,.684,-.269,.002,.002)]
  leg_x=.059
  leg_data=[(.341,.112,.185,.100,.058,.117,.017,.134),(.346,-.173,.200,-.107,.071,-.177,.018,-.157)]
 parts.append(sweep(species+' ribcage and waist',torso,70,52))
 parts.append(sweep(species+' sweeping neck',neck,48,44))
 parts.append(sweep(species+' forehead cheek snout',skull,60,52))
 neck_id=bone('neck',neckP,0);head_id=bone('head',headP,neck_id)
 ear_ids=[]
 for s in [-1,1]:
  if dog:
   # Farm-dog pinnae with tapered lobes. One rests partly folded forward.
   if s<0:ear=[(s*.063,.697,.385,.034,.018),(s*.087,.766,.383,.048,.022),(s*.104,.820,.372,.036,.016),(s*.123,.854,.386,.020,.010),(s*.128,.86,.406,.003,.003)]
   else:ear=[(s*.063,.699,.382,.034,.018),(s*.096,.777,.378,.046,.023),(s*.136,.813,.397,.033,.018),(s*.163,.786,.425,.019,.013),(s*.159,.755,.431,.005,.005)]
  else:
   ear=[(s*.048,.433,.280,.031,.017),(s*.061,.483,.279,.037,.018),(s*.077,.529,.267,.021,.012),(s*.086,.538,.260,.006,.005),(s*.089,.541,.259,.001,.001)]
  parts.append(sweep('pinna '+str(s),ear,34,32));ear_ids.append(bone(('left' if s<0 else 'right')+' ear',ear[0][:3],head_id))
 if not dog:
  # Two broad cheek/lip pads form a subtle muzzle without detached circles.
  for s in [-1,1]:
   cheek=[(s*.022,.369,.346,.031,.032),(s*.028,.367,.367,.032,.026),(s*.028,.367,.388,.021,.017),(s*.022,.368,.401,.008,.008)]
   parts.append(sweep('fused whisker pad',cheek,28,32))
 for side in [-1,1]:
  for kind,a in enumerate(leg_data):
   hy,hz,ky,kz,ay,az,py,pz=a;hip=(side*leg_x,hy,hz);knee=(side*leg_x,ky,kz);ankle=(side*leg_x,ay,az)
   upper=bone(('left' if side<0 else 'right')+(' front' if kind==0 else ' hind')+' upper',hip,0)
   lower=bone('lower',knee,upper);foot=bone('paw',ankle,lower)
   leg_specs.append({'upper':upper,'lower':lower,'foot':foot,'hip':hip,'knee':knee,'ankle':ankle,'side':side,'kind':kind})
   if dog:
    # The rear thigh is rounded; the slender hock blends into the paw.
    thick=.068 if kind==0 else .082
    points=[(side*leg_x*.48,hy+.045,hz,thick*.29,thick*.36),(side*leg_x*.77,hy+.012,hz+.005,thick*.78,thick*.81),(side*leg_x,hy-.042,hz+.008,thick*.98,thick*.91),(side*leg_x,ky+.065,kz,thick*.61,thick*.68),(side*leg_x,ky,kz,.037,.039),(side*leg_x,ay+.055,az-.012,.027,.030),(side*leg_x,ay,az,.029,.030),(side*leg_x,py+.006,pz,.041,.057),(side*leg_x,.014,pz+.012,.024,.040)]
    paw=[(side*leg_x,.037,pz-.044,.016,.011),(side*leg_x,.038,pz-.022,.037,.027),(side*leg_x,.033,pz+.021,.046,.030),(side*leg_x,.030,pz+.049,.035,.025),(side*leg_x,.029,pz+.062,.008,.008)]
   else:
    thick=.043 if kind==0 else .055
    points=[(side*leg_x*.44,hy+.037,hz,thick*.26,thick*.31),(side*leg_x*.76,hy+.010,hz+.004,thick*.78,thick*.80),(side*leg_x,hy-.04,hz+.006,thick*.98,thick*.96),(side*leg_x,ky+.036,kz,thick*.62,thick*.70),(side*leg_x,ky,kz,.025,.026),(side*leg_x,ay+.033,az-.009,.017,.018),(side*leg_x,ay,az,.018,.020),(side*leg_x,py+.005,pz,.024,.033),(side*leg_x,.010,pz+.01,.013,.022)]
    paw=[(side*leg_x,.023,pz-.030,.009,.006),(side*leg_x,.023,pz-.012,.022,.018),(side*leg_x,.021,pz+.016,.026,.019),(side*leg_x,.020,pz+.030,.020,.016),(side*leg_x,.020,pz+.038,.005,.006)]
   parts.append(sweep('integrated tapered limb',points,58,38));parts.append(sweep('rounded paw',paw,24,32))
 parts.append(sweep('continuous tail',tail,68,36))
 tail_ids=[]
 for p in tail[:-1:2]:tail_ids.append(bone('tail '+str(len(tail_ids)),p[:3],tail_ids[-1] if tail_ids else 0))
 if len(tail_ids)<4:tail_ids.append(bone('tail tip',tail[-2][:3],tail_ids[-1]))
 mesh=remesh(parts,species+' continuous anatomical skin',.0033 if dog else .0022,14500 if dog else 12500)
 def weights(p):
  x,y,z=p;ws={0:1.}
  # Tail distance and longitudinal blending preserves the muscular tail root.
  td=[]
  for k in range(len(tail)-1):
   d,t=distance_segment(p,tail[k][:3],tail[k+1][:3]);td.append((d,k,t))
  d,k,t=min(td);tt=(k+t)/(len(tail)-1)
  thresh=.068 if dog else .044
  if d<thresh and z<(-.294 if dog else -.226) and tt>.12:
   w=smooth(.10,.30,tt);u=clamp(tt*len(tail_ids)-.25,0,len(tail_ids)-1)
   lo=min(len(tail_ids)-1,int(u));hi=min(len(tail_ids)-1,lo+1);f=u-lo
   ws={0:1-w,tail_ids[lo]:w*(1-f)}
   ws[tail_ids[hi]]=ws.get(tail_ids[hi],0)+w*f
  elif y>(.725 if dog else .446) and z>(.30 if dog else .21):
   side=0 if x<0 else 1;w=smooth(.724,.79,y) if dog else smooth(.445,.504,y)
   if dog and abs(x)>.119:w=max(w,smooth(.112,.150,abs(x))*.93)
   ws={head_id:1-w,ear_ids[side]:w}
  elif z>(.31 if dog else .208):
   neckw=smooth(.245,.39,z) if dog else smooth(.155,.27,z)
   headw=smooth(.36,.48,z) if dog else smooth(.24,.32,z)
   if y>(.65 if dog else .385):headw=max(headw,smooth(.63,.69,y) if dog else smooth(.37,.42,y))
   ws={0:1-neckw,neck_id:neckw*(1-headw),head_id:neckw*headw}
  elif y<(.48 if dog else .317):
   # Select anatomical limb by side and front/rear location; blend skin into torso.
   l=min(leg_specs,key=lambda L:(x-L['hip'][0])**2+(z-L['hip'][2])**2)
   h,k,a=l['hip'],l['knee'],l['ankle']
   legW=smooth(h[1]+.01,h[1]-(.13 if dog else .080),y)*smooth(.01,.065 if dog else .038,abs(x))
   if y< h[1]-(.17 if dog else .13):legW=1
   low=smooth(k[1]+(.055 if dog else .039),k[1]-(.055 if dog else .039),y)
   paw=smooth(a[1]+(.036 if dog else .023),a[1]-(.014 if dog else .012),y)
   ws={0:1-legW,l['upper']:legW*(1-low),l['lower']:legW*low*(1-paw),l['foot']:legW*low*paw}
  vals=sorted(ws.items(),key=lambda x:x[1],reverse=True)[:4];vals+=[(0,0)]*(4-len(vals));total=sum(w for _,w in vals)
  weights=[round(w/total*255) for _,w in vals];weights[0]+=255-sum(weights);return [i for i,w in vals],weights
 def color(v):
  x,y,z=v;a=abs(x)
  if dog:
   gold=(.68,.43,.222);ochre=(.82,.58,.32);charcoal=(.24,.192,.165);cream=(.94,.80,.58)
   # Saddle drapes naturally over the spine; dark ears and muzzle, tawny legs.
   saddle=smooth(.49,.59,y)*smooth(-.32,-.23,z)*(1-smooth(.13,.25,z))
   fur=blend(gold,charcoal,saddle*.97)
   belly=(1-smooth(.34,.48,y))*(1-smooth(.10,.15,a))*smooth(-.30,-.20,z)*(1-smooth(.23,.29,z))
   chest=smooth(.17,.29,z)*(1-smooth(.48,.60,y))*(1-smooth(.05,.13,a))
   fur=blend(fur,cream,max(belly*.78,chest*.88))
   muzzle=smooth(.495,.60,z)*bell(y,.623,.055)
   fur=blend(fur,(.36,.27,.193),muzzle*.84)
   ear=smooth(.737,.820,y)*smooth(.055,.12,a)
   fur=blend(fur,charcoal,ear*.94)
   fur=blend(fur,ochre,bell(y,.706,.036)*bell(a,.055,.034)*bell(z,.462,.045)*.46)
   fur=blend(fur,cream,(1-smooth(.045,.073,y))*.48)
   if z<-.34:fur=blend(fur,charcoal,smooth(-.34,-.49,z)*.70)
  else:
   base=(.65,.52,.365);dark=(.28,.232,.178);cream=(.89,.82,.68)
   # Natural classic tabby: arcing stripes along ribcage, forehead and tail rings.
   angle=math.atan2(y-.337,max(a,.001))
   stripes=smooth(.56,.91,.5+.5*math.cos(z*90+angle*3.5+math.sin(z*22)*.7))
   torso=(1-smooth(.15,.24,z))*smooth(-.265,-.20,z)*smooth(.24,.32,y)
   fur=blend(base,dark,stripes*torso*.86)
   dorsal=smooth(.36,.414,y)*smooth(-.22,-.11,z)*(1-smooth(.13,.23,z))
   fur=blend(fur,dark,dorsal*.55)
   legStripe=smooth(.65,.96,.5+.5*math.cos(y*86+z*14))*(1-smooth(.229,.30,y))
   fur=blend(fur,dark,legStripe*.65)
   throat=smooth(.13,.26,z)*(1-smooth(.32,.40,y))*(1-smooth(.026,.07,a))
   belly=(1-smooth(.215,.29,y))*(1-smooth(.02,.07,a))
   fur=blend(fur,cream,max(throat,belly)*.9)
   muzzle=smooth(.345,.386,z)*bell(y,.368,.025)
   fur=blend(fur,cream,muzzle*.85)
   fore=smooth(.421,.45,y)*bell(z,.317,.042)*bell(a,.025,.039)
   line=smooth(.64,.94,.5+.5*math.cos(x*133+(y-.43)*23))
   fur=blend(fur,dark,fore*line*.86)
   cheeks=bell(y,.397,.024)*smooth(.04,.073,a)*bell(z,.321,.043)*smooth(.55,.94,.5+.5*math.cos(y*190+z*38))
   fur=blend(fur,dark,cheeks*.70)
   ear=smooth(.458,.53,y)*smooth(.045,.085,a);fur=blend(fur,(.45,.33,.24),ear*.88)
   if z<-.265:
    ring=smooth(.5,.9,.5+.5*math.cos(y*95+z*34));fur=blend(fur,dark,ring*.93)
  noise=.98+.022*math.sin(x*477+y*209+z*341)*math.sin(z*231-x*118)
  return [round(clamp(lin(c*noise))*255) for c in fur]
 def posefit(p):
  x,y,z=p
  return [x,y if dog else y-.035*smooth(.05,.30,y),z]
 ps=[];ix=[];j=[];w=[];cols=[]
 for v in mesh.data.vertices:
  p=v.co;ps.extend(round(q*24000) for q in posefit(p));ji,wi=weights(p);j.extend(ji);w.extend(wi);cols.extend(color(p))
 for b in bones:b['p']=posefit(b['p'])
 for L in leg_specs:
  for key in ('hip','knee','ankle'):L[key]=posefit(L[key])

 for face in mesh.data.polygons:ix.extend(face.vertices)
 return {'vertices':len(mesh.data.vertices),'triangles':len(mesh.data.polygons),'p':enc('h',ps),'i':enc('H',ix),'j':enc('B',j),'w':enc('B',w),'c':enc('B',cols),'bones':bones,'legs':leg_specs,'head':head_id,'neck':neck_id,'ears':ear_ids,'tails':tail_ids,'height':height}
assets={s:create(s) for s in ('cat','dog')}
for k,v in assets.items():print(k,v['vertices'],v['triangles'],len(v['bones']))
out=Path(__file__).resolve().parent.parent/'county-pet-data207.js';out.write_text('// Original King County organic quadrupeds. Generated with art/sculpt-county-pets207.py.\nexport const COUNTY_PET_DATA_207='+json.dumps(assets,separators=(',',':'))+';\n')
