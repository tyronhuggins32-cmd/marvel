"""Classic rocky four-digit hand, reference-led silhouette revision.
The uneven knuckle line, flat broad fingers and low opposing thumb are
sculpted as one piece. Coordinates remain in the elbow-local bind frame.
"""
import math
# x, y, z, cross-sectional width and depth. Tip rings retain a broad
# flattened pad; they are not cone-shaped. The three digits are nearly
# parallel, with a genuine narrow interdigital web at the base.
CURVES=[
 [(-.096,-.448,.006,.048,.049),(-.098,-.487,.012,.046,.044),(-.101,-.528,.023,.041,.046),(-.103,-.565,.040,.042,.038),(-.104,-.600,.061,.039,.036),(-.104,-.618,.072,.027,.022)],
 [(.000,-.455,.002,.052,.053),(.000,-.498,.008,.048,.047),(.000,-.544,.017,.045,.049),(.000,-.584,.032,.045,.041),(.001,-.624,.052,.042,.039),(.001,-.642,.064,.030,.023)],
 [(.097,-.441,.004,.046,.049),(.099,-.481,.010,.043,.044),(.102,-.522,.019,.040,.045),(.104,-.557,.034,.040,.037),(.105,-.590,.053,.037,.034),(.105,-.607,.064,.026,.021)],
 [(-.097,-.367,.026,.054,.053),(-.133,-.391,.043,.050,.047),(-.160,-.421,.064,.046,.044),(-.175,-.445,.088,.041,.041),(-.175,-.470,.109,.036,.033),(-.168,-.486,.114,.025,.022)]
]
# A flatter dorsal plate, widened metacarpals, lower thumb saddle and
# a narrowed wrist transition. Ends inside the existing cuff.
PALM=[
 (-.492,.097,.043,0,.011),(-.480,.132,.059,0,.012),(-.455,.151,.069,0,.008),
 (-.432,.156,.079,-.001,.006),(-.406,.150,.084,-.002,.006),(-.380,.137,.089,-.004,.003),
 (-.347,.116,.100,0,0),(-.320,.116,.104,0,0),(-.293,.121,.112,0,0)
]
def bell(x,m,s):return math.exp(-((x-m)/s)**2)
def palm_relief(x,y,c):
 # Dorsal metacarpal ridge and broad radial/ulnar pads, shallow central
 # palm dish. Continuous relief, not attached spherical knuckle pieces.
 back=max(0,-c)**1.6;front=max(0,c)**1.6
 knuckles=sum(bell(x,k,.035)*bell(y,v,.032) for k,v in [(-.095,-.444),(0,-.451),(.095,-.438)])
 dorsal=-back*(.015*knuckles+.009*bell(x,0,.117)*bell(y,-.407,.047))
 palm=front*(.015*bell(x,-.091,.048)*bell(y,-.393,.050)+.009*bell(x,.087,.044)*bell(y,-.398,.058)-.012*bell(x,0,.055)*bell(y,-.426,.045))
 return palm+dorsal

# Classic handedness: a neutral-facing palm has its thumb on the radial
# (outer) side in the bind pose. Turning the palm inward then points the
# thumb forward, unlike the previous mirrored hand. Enlarge distal
# anatomy around the fixed wrist rest anchor, never the whole body.
def grow(y):
 return max(0,min(1,(-y-.326)/.075))
def scaleY(y):
 return -.326+(y+.326)*1.12 if y<-.326 else y
CURVES=[[( -x*(1+.13*grow(y)),scaleY(y),z*(1+.10*grow(y)),rx*(1+.13*grow(y)),rz*(1+.10*grow(y))) for x,y,z,rx,rz in c] for c in CURVES]
PALM=[(scaleY(y),rx*(1+.13*grow(y)),rz*(1+.10*grow(y)),-cx*(1+.13*grow(y)),cz*(1+.10*grow(y))) for y,rx,rz,cx,cz in PALM]
_relief210=palm_relief
def palm_relief(x,y,c):
 return _relief210(-x/1.13,-.326+(y+.326)/1.12,c)*1.10
