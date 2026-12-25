"""What the raw GTFS says at some hundred random moments, for tools/transit-check.mjs. Shares no code with tools/transit.py on purpose.
   python3 -I tools/transit_truth.py <raw> <net.json> out.json [moments]"""
import sys, csv, io, json, zipfile, random, datetime
from collections import defaultdict
raw, net, out = sys.argv[1:4]; COUNT = int(sys.argv[4]) if len(sys.argv) > 4 else 300; random.seed(20261225)
kept = {(l['op'], l['id']) for l in json.load(open(net))['lines']}
sec = lambda t: sum(int(v) * m for v, m in zip(t.split(':'), (3600, 60, 1))) if t else None
DAYS = {'weekday': ['20270112', '20270114'], 'saturday': ['20270116'], 'christmas': ['20261225'], 'stephen': ['20261226'], 'after midnight': ['20270112', '20270116', '20261225', '20261226']}
moments = []
for i in range(COUNT):
    k = list(DAYS)[i % len(DAYS)]; d = random.choice(DAYS[k]); moments.append([k, d, random.randint(86400, 90000) if k == 'after midnight' else random.randint(4 * 3600, 86400 + 3600)])
shift = lambda d, n: (datetime.datetime.strptime(d, '%Y%m%d') + datetime.timedelta(n)).strftime('%Y%m%d')
feeds = {}
for op, f in (('tmb', 'gtfs/tmb'), ('fgc', 'gtfs-fgc/fgc'), ('amb', 'gtfs-amb/amb')):
    z = zipfile.ZipFile(f'{raw}/{f}.zip'); R = lambda n: csv.DictReader(io.TextIOWrapper(z.open(n), 'utf-8-sig')) if n in z.namelist() else []
    route = {r['route_id']: r['route_short_name'] for r in R('routes.txt') if (op, r['route_short_name']) in kept and not (op == 'fgc' and r['route_short_name'] == 'L1')}; trips = {t['trip_id']: (route[t['route_id']], t['service_id']) for t in R('trips.txt') if t['route_id'] in route}
    st = defaultdict(list)
    for r in R('stop_times.txt'):
        if r['trip_id'] in trips: st[r['trip_id']].append((int(r['stop_sequence']), r['stop_id'], sec(r['arrival_time']), sec(r['departure_time'])))
    for v in st.values(): v.sort()
    freq = defaultdict(list)
    for r in R('frequencies.txt'): freq[r['trip_id']] += range(sec(r['start_time']), sec(r['end_time']), int(r['headway_secs']))
    cal = list(R('calendar.txt')); ex = defaultdict(list)
    for c in R('calendar_dates.txt'): ex[c['date']].append((c['service_id'], c['exception_type']))
    def on(d, cal=cal, ex=ex):
        w = datetime.datetime.strptime(d, '%Y%m%d').strftime('%A').lower(); a = {c['service_id'] for c in cal if c[w] == '1' and c['start_date'] <= d <= c['end_date']}
        for s, t in ex[d]: (a.add if t == '1' else a.discard)(s)
        return a
    feeds[op] = (trips, st, freq, on)
answer = []; cache = {}
for k, d, s in moments:
    run, dep = [], defaultdict(list)
    for op, (trips, st, freq, on) in feeds.items():
        for n in (-1, 0, 1):
            e = shift(d, n)
            if (op, e) not in cache: cache[op, e] = on(e)
            for t, (line, service) in trips.items():
                if service not in cache[op, e] or len(st[t]) < 2: continue
                v = st[t]
                for add in ([b - v[0][3] for b in freq[t]] if t in freq else (0,)):
                    o = n * 86400 + add
                    if v[0][3] + o <= s < v[-1][2] + o: run.append([op, line, [[q[1], q[2] + o if q[2] is not None else None, q[3] + o if q[3] is not None else None] for q in v]])
                    if v[-1][3] + o >= s and v[0][3] + o < s + 1800:
                        for q in v[:-1]:
                            if q[3] is not None and s <= q[3] + o < s + 1800: dep[op + ':' + q[1]].append([q[3] + o, line])
    some = random.sample(sorted(dep), min(25, len(dep))); answer.append(dict(kind=k, day=d, s=s, runs=run, departures={q: sorted(dep[q]) for q in some}))
json.dump(answer, open(out, 'w')); print(len(answer), 'moments', sum(len(a['runs']) for a in answer), 'runs')
