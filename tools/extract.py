"""Cut the ride area (src/city.js) out of a Geofabrik OSM extract -> pickle of plain python lists.
usage: extract.py cataluna-latest.osm.pbf work/osm.pkl
"""
import sys, pickle, time, osmium
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))   # python -I leaves it out
import city
src, out = sys.argv[1:3]
M=0.004          # degrees round the ride area that still count: long ways and blocks reach in from outside
t=time.time()
def inside(lon,lat,m=0): return city.WEST-m<=lon<=city.EAST+m and city.SOUTH-m<=lat<=city.NORTH+m
def reaches(p):
    """a ring round the ride area touches it even when none of its corners lie inside"""
    x,y=[a for a,_ in p],[b for _,b in p]
    return min(x)<=city.EAST+M and max(x)>=city.WEST-M and min(y)<=city.NORTH+M and max(y)>=city.SOUTH-M
WAYKEYS=('highway','building','building:part','natural','waterway','leisure','landuse','man_made','railway','barrier','amenity','tourism','place','area:highway','shop')
class H(osmium.SimpleHandler):
    def __init__(s):
        super().__init__(); s.nodes=[]; s.ways=[]; s.areas=[]
    def node(s,n):
        if n.tags and inside(n.location.lon,n.location.lat):
            s.nodes.append((n.id,n.location.lon,n.location.lat,dict(n.tags)))
    def way(s,w):
        T=w.tags
        if not any(k in T for k in ('highway','waterway','barrier','railway','natural','man_made')): return
        try: p=[(n.lon,n.lat) for n in w.nodes]; ids=[n.ref for n in w.nodes]
        except osmium.InvalidLocationError: return
        if any(inside(a,b,M) for a,b in p): s.ways.append((w.id,dict(T),p,ids))
    def area(s,a):
        T=a.tags
        if not any(k in T for k in WAYKEYS): return
        rings=[]; hit=False
        try:
            for o in a.outer_rings():
                op=[(n.lon,n.lat) for n in o]
                hit=hit or reaches(op)
                rings.append((op,[[(n.lon,n.lat) for n in i] for i in a.inner_rings(o)]))
        except osmium.InvalidLocationError: return
        if hit: s.areas.append((a.orig_id(),a.from_way(),dict(T),rings))
h=H(); h.apply_file(src,locations=True,idx='flex_mem')
pickle.dump(dict(nodes=h.nodes,ways=h.ways,areas=h.areas),open(out,'wb'))
print('nodes',len(h.nodes),'ways',len(h.ways),'areas',len(h.areas),'%.0fs'%(time.time()-t))
