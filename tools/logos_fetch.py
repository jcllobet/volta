# The icon each company shows on its own site: tools/logos_fetch.py companies.json outfolder
import json,os,re,sys,ssl,html,urllib.request,urllib.parse,concurrent.futures as cf
L=json.load(open(sys.argv[1])); out=sys.argv[2]; os.makedirs(out,exist_ok=True)
H={'User-Agent':'Mozilla/5.0 (compatible; icon-fetch/1.0)','Accept':'*/*','Accept-Language':'en'}
def get(u,n=3_000_000,t=12):
    r=urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=t); return r.geturl(),r.headers.get('content-type',''),r.read(n)
def size(tag):
    m=re.search(r'sizes\s*=\s*["\']?(\d+)',tag,re.I); return int(m[1]) if m else 0
def one(c):
    try: base,ct,b=get(c['site'],1_500_000)
    except Exception as e: base,b=c['site'],b''; err=str(e)[:60]
    t=b.decode('utf-8','replace'); C=[]
    for tag in re.findall(r'<link\b[^>]*>',t,re.I):
        rel=re.search(r'rel\s*=\s*["\']?([^"\'>]*)',tag,re.I); hr=re.search(r'href\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s>]+))',tag,re.I)
        if not rel or not hr or 'icon' not in rel[1].lower() or 'mask' in rel[1].lower(): continue
        u=urllib.parse.urljoin(base,html.unescape(next(x for x in hr.groups() if x))); s=size(tag)
        if u.startswith('data:'): continue
        score=(400 if 'apple' in rel[1].lower() else 0)+(300 if '.svg' in u.lower() else 0)+min(s or 32,256)
        C.append((score,u))
    C.sort(reverse=True); root='{0.scheme}://{0.netloc}'.format(urllib.parse.urlparse(base)); C+=[(0,root+'/apple-touch-icon.png'),(0,root+'/favicon.ico')]
    for _,u in C[:6]:
        try: f,ct,b=get(u)
        except Exception: continue
        k='svg' if b'<svg' in b[:3000] else 'png' if b[:4]==b'\x89PNG' else 'jpg' if b[:2]==b'\xff\xd8' else 'webp' if b[8:12]==b'WEBP' else 'ico' if b[:4]==b'\0\0\1\0' else 'gif' if b[:3]==b'GIF' else None
        if not k or len(b)<100: continue
        open(os.path.join(out,c['id']+'.'+k),'wb').write(b); return c['id'],k,f
    return c['id'],None,base
with cf.ThreadPoolExecutor(24) as ex: R=list(ex.map(one,L))
json.dump(R,open(os.path.join(out,'..','found.json'),'w'),indent=0); print(sum(1 for r in R if r[1]),'of',len(R)); print('without:',[r[0] for r in R if not r[1]])
