# Street and number of a company -> its true place, from the city's own list of house numbers (Open Data BCN: carrerer, taula-direle; CC BY 4.0).
# python -I tools/addresses.py <folder with carrerer.csv and direle.csv> <folder with one <id>.json per company>        writes address, floor, level, house, x, z into public/data/companies.json
# A company whose street or number nobody knows keeps its pin and gets the nearest house number there ("near": true). One in another town that is not hiring is left out ("out": true).
import csv, glob, json, math, os, re, sys, unicodedata, difflib
B, OFF = sys.argv[1:3]; LAT0, LON0, KX, KZ = 41.3870, 2.1700, 83641, 111061; D = 'public/data/companies.json'
WAY = r'(carrer|calle|c|cl|avinguda|avenida|av|avda|avgda|passeig|paseo|pg|ps|p|placa|plaza|pl|rambla|rbla|ronda|rda|via|travessera|trav|travesia|travessia|tv|passatge|pasaje|ptge|moll|muelle|cami|camino|ctra|carretera|baixada|parc)'
SAME = {'consejo ciento': 'consell cent', 'consejo de ciento': 'consell cent', 'gran via corts catalanes': 'gran via corts catalanes', 'corts catalanes': 'gran via corts catalanes', 'via corts catalanes': 'gran via corts catalanes', 'paseo gracia': 'gracia', 'caspe': 'casp', 'gerona': 'girona', 'bruch': 'bruc', 'aribau': 'aribau', 'diputacion': 'diputacio', 'provenza': 'provenca', 'rosellon': 'rossello', 'corcega': 'corsega', 'mallorca': 'mallorca', 'valencia': 'valencia', 'cataluna': 'catalunya', 'aragon': 'arago', 'juan borbon': 'joan borbo comte barcelona', 'joan borbo': 'joan borbo comte barcelona', 'juan borbon conde barcelona': 'joan borbo comte barcelona', 'taulat': 'taulat', 'badajoz': 'badajoz', 'almogavares': 'almogavers', 'almogavers': 'almogavers', 'pallars': 'pallars', 'zamora': 'zamora', 'lauria': 'roger lluria', 'roger flor': 'roger flor', 'cartagena': 'cartagena', 'francesc macia': 'francesc macia', 'reina cristina': 'reina cristina', 'enrique granados': 'enric granados', 'balmes': 'balmes', 'ramon turro': 'ramon turro', 'ciudad granada': 'ciutat granada', 'ciudad balaguer': 'ciutat balaguer', 'avila': 'avila', 'moll barcelona': 'barcelona', 'doctor gregorio maranon': 'doctor maranon', 'dr gregorio maranon': 'doctor maranon', 'sant antoni maria claret': 'sant antoni maria claret', 'san antonio maria claret': 'sant antoni maria claret'}


def fold(s): return re.sub(r'[^a-z0-9 ]+', ' ', unicodedata.normalize('NFD', s.lower().replace('·', '').replace('l.l', 'll')).encode('ascii', 'ignore').decode()).strip()


def name(s):
    t = re.sub(r'\s+', ' ', re.sub(r'\b(de|del|dels|d|la|les|el|els|l|las|los|de la|y|i)\b', ' ', fold(s))).strip(); return SAME.get(t, t)


def kind(s):
    t = fold(s).split(' ')[0] if s else ''
    for k, w in dict(C='carrer calle c cl', Av='avinguda avenida av avda avgda', Pg='passeig paseo pg ps p', Pl='placa plaza pl', Rbla='rambla rbla', Rda='ronda rda', Via='via', Trav='travessera trav', Ptge='passatge pasaje ptge', Moll='moll muelle', Camí='cami camino', Ctra='carretera ctra').items():
        if t in w.split(): return k


def split(street):
    """'Carrer de Pere IV' -> ('C', 'pere iv')"""
    s = re.sub(r'^gran v[ií]a (de les |de las )?corts? catalan\w*', 'Gran Via Corts Catalanes', street.strip(), flags=re.I); k = kind(s)
    return ('Gran Via', name(s)) if fold(s).startswith('gran via') else (k, name(re.sub(r'^\S+\s+', '', s)) if k else name(s))


S = {}
for r in csv.DictReader(open(B + '/carrerer.csv')):
    k, n = split(r['nom_oficial']); S.setdefault(n, []).append((k, r['codi_via'], r['nom_oficial']))
N = {}
for r in csv.DictReader(open(B + '/direle.csv')):
    if r['longitud_wgs84']: N.setdefault(r['codi_carrer'], []).append((int(r['numpost']), (float(r['longitud_wgs84']) - LON0) * KX, -(float(r['latitud_wgs84']) - LAT0) * KZ, r['llepost'].strip()))
OFFICIAL = {c: o for L in S.values() for _, c, o in L}


def find(street, number, at=None):
    """[street as the city writes it, number, x, z, how many numbers off] or None"""
    k, n = split(street); L = S.get(n) or [q for m in difflib.get_close_matches(n, S, 3, .84) for q in S[m]] or [q for m in S if len(n) > 4 and set(n.split()) <= set(m.split()) for q in S[m]]; L = [q for q in L if q[0] == k] or L; best = None
    for _, code, off in L:
        for num, x, z, let in N.get(code, []):
            d = abs(num - number) + (.3 if (num - number) % 2 else 0) + (.1 if let else 0); far = math.hypot(x - at[0], z - at[1]) if at else 0
            if d <= 14 and (best is None or (d, far) < best[0]): best = ((d, far), [off, num, x, z, d])
    return best and best[1]


def near(x, z):
    q = min(((math.hypot(a - x, b - z), code, num) for code, L in N.items() for num, a, b, _ in L), key=lambda q: q[0]); return OFFICIAL.get(q[1]), q[2], q[0]


def number(s): m = re.search(r'\d+', str(s or '')); return int(m[0]) if m else None


if __name__ == '__main__':
    C = json.load(open(D)); off = []; none = []; guess = []
    for c in C:
        f = f"{OFF}/{c['id']}.json"; q = json.load(open(f)) if os.path.exists(f) else {}; a = q.get('address') or {}; street, no = a.get('street'), number(a.get('number'))
        if not no and c.get('address') and not c.get('near'): m = re.match(r'^(.*?)[ ,]+(?:n\S*\s*)?(\d+)', c['address']); street, no = (m[1], int(m[2])) if m else (street, None)
        at = [c['x'], c['z']]; t = (a.get('town') or 'Barcelona').lower(); r = no and 'barcelona' in t and find(street, no, at); c.pop('near', None); c.pop('out', None)
        if r: off.append((round(math.hypot(r[2] - at[0], r[3] - at[1])), c['id'], f"{r[0]} {no}", round(r[4], 1))); c['x'], c['z'], c['precise'] = round(r[2], 1), round(r[3], 1), True; c['address'] = f"{r[0]} {a.get('number') or no}, {a.get('cp') or ''} Barcelona".replace(',  ', ', ')
        elif no and 'barcelona' not in t and not c['roles']: c['out'] = True; c['address'] = f"{street} {a.get('number') or no}, {a['town']}"; none.append((c['id'], c['address']))
        elif near(*at)[2] > 150: c['out'] = True; none.append((c['id'], 'outside the city'))
        else: s, n, d = near(*at); c['near'] = True; c['precise'] = False; c['address'] = f'{s} {n}, Barcelona'; guess.append((c['id'], c['address'], round(d)))
        for k in ('floor',): c.pop(k, None); a.get(k) and c.update({k: a[k]})
        for k in ('level', 'house'): c.pop(k, None); q.get(k) is not None and c.update({k: q[k]})
    print('moved more than 60 m:', [o for o in sorted(off, reverse=True) if o[0] > 60]); print('number not exact:', [o for o in off if o[3] >= 1]); print('outside the city, not on the map:', none); print('nearest number taken:', guess); print(len(off), 'placed by address,', len(guess), 'by pin,', len(none), 'open')
    if '--dry' not in sys.argv: open(D, 'w').write('[\n' + ',\n'.join(json.dumps(c, ensure_ascii=False, separators=(',', ':')) for c in C) + '\n]\n')
