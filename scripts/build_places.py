"""Build the Prophecy Engine's place lists from GeoNames (CC BY 4.0, https://www.geonames.org).

Run: python3 scripts/build_places.py <dir with cities500.txt, IN.txt, admin1CodesASCII.txt, admin2Codes.txt>

Writes
  prophecy/data/cities.json      the list the form searches first: the current world list (city-timezones,
                                 MIT) with South Asia replaced by GeoNames - every Indian town with a population
                                 or an administrative seat, and towns of 500+ in Pakistan, Bangladesh, Sri Lanka,
                                 Nepal, Bhutan and the Maldives - sorted by population, with old names (Palghat,
                                 Trivandrum, Calicut ...) searchable.
  prophecy/data/places/in/*.json every other named populated place in India (villages and localities), one small
                                 file per first two letters of the name, fetched only when a visitor types them.
"""
import json, os, re, sys, unicodedata

SRC = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'prophecy', 'data')
SOUTH_ASIA = {'IN': 'India', 'PK': 'Pakistan', 'BD': 'Bangladesh', 'LK': 'Sri Lanka', 'NP': 'Nepal', 'BT': 'Bhutan', 'MV': 'Maldives'}
TOWN_CODES = {'PPLC', 'PPLA', 'PPLA2', 'PPLA3', 'PPLA4'}
VILLAGE_CODES = {'PPL', 'PPLA', 'PPLA2', 'PPLA3', 'PPLA4', 'PPLC', 'PPLL', 'PPLX', 'PPLF', 'PPLS', 'PPLR', 'PPLG'}


def norm(s):
    s = unicodedata.normalize('NFD', s)
    return ''.join(c for c in s if not unicodedata.combining(c)).lower()


def letters(name):
    return re.sub(r'[^a-z]', '', norm(name))


MAX_BYTES = 150000      # a group bigger than this is split by one more letter, so a phone never fetches much


def aka(name, alts):
    out = []
    for a in alts.split(','):
        a = a.strip()
        # old or alternative spellings only: a capitalised name of one or two words, no abbreviations (TVM) or
        # descriptions ('City of ...')
        if (a and a != name and re.fullmatch(r"[A-Z][a-z][A-Za-z'-]{1,24}( [A-Z][A-Za-z'-]{1,20})?", a)
                and not re.match(r'(City|Town|Village|Port|Fort) ', a) and norm(a) != norm(name) and a not in out):
            out.append(a)
    return '|'.join(out[:8])


admin1 = {}
for line in open(os.path.join(SRC, 'admin1CodesASCII.txt'), encoding='utf-8'):
    f = line.rstrip('\n').split('\t')
    admin1[f[0]] = f[1]
admin2 = {}
for line in open(os.path.join(SRC, 'admin2Codes.txt'), encoding='utf-8'):
    f = line.rstrip('\n').split('\t')
    if f[0].startswith('IN.'):
        admin2[f[0]] = re.sub(r'\s+[Dd]istrict$', '', f[1])


def row(f):
    """GeoNames line -> [city, province, country, lat, lon, tz, population, aka]."""
    cc = f[8]
    return [f[1], admin1.get(cc + '.' + f[10], ''), SOUTH_ASIA[cc], round(float(f[4]), 4), round(float(f[5]), 4), f[17],
            int(f[14] or 0), aka(f[1], f[3])]


# 1. South Asian towns: cities500 for every country, plus Indian administrative seats and places with a population
towns, seen = [], set()
for line in open(os.path.join(SRC, 'cities500.txt'), encoding='utf-8'):
    f = line.rstrip('\n').split('\t')
    if f[8] in SOUTH_ASIA and f[0] not in seen:
        seen.add(f[0]); towns.append(row(f))
villages = []
for line in open(os.path.join(SRC, 'IN.txt'), encoding='utf-8'):
    f = line.rstrip('\n').split('\t')
    if f[6] != 'P' or f[0] in seen:
        continue
    if f[7] in TOWN_CODES or int(f[14] or 0) > 0:
        seen.add(f[0]); towns.append(row(f))
    elif f[7] in VILLAGE_CODES:
        villages.append(f)

# 2. The world list: keep city-timezones outside South Asia
old = json.load(open(os.path.join(DATA, 'cities.json'), encoding='utf-8'))
world = [r[:7] + [''] for r in old['rows'] if r[2] not in SOUTH_ASIA.values()]
rows = sorted(world + towns, key=lambda r: -r[6])
out = {'source': 'GeoNames (CC BY 4.0, www.geonames.org) for South Asia; city-timezones 1.3.0 (MIT) for the rest of the world',
       'fields': ['city', 'province', 'country', 'lat', 'lon', 'timezone', 'population', 'aka'], 'rows': rows}
json.dump(out, open(os.path.join(DATA, 'cities.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

# 3. Indian villages and localities, by the first two letters of the name
vdir = os.path.join(DATA, 'places', 'in')
os.makedirs(vdir, exist_ok=True)
for fn in os.listdir(vdir):
    os.remove(os.path.join(vdir, fn))
states, districts, recs = {}, {}, []
for f in villages:
    a1 = 'IN.' + f[10]; a2 = a1 + '.' + f[11]
    states[f[10]] = admin1.get(a1, '')
    if a2 in admin2:
        districts[f[10] + '.' + f[11]] = admin2[a2]
    recs.append((letters(f[1]), [f[1], f[10], f[11] if a2 in admin2 else '', round(float(f[4]), 3), round(float(f[5]), 3)]))


def split(items, n):
    # group by the first n letters; split any group still too big by one more letter (names shorter than n+1
    # letters stay in the group's own file)
    out = {}
    by = {}
    for k, r in items:
        by.setdefault((k + '_' * n)[:n], []).append((k, r))
    for p, its in by.items():
        size = len(json.dumps([r for _, r in its], ensure_ascii=False, separators=(',', ':')).encode())
        if size > MAX_BYTES and n < 6:
            short = [(k, r) for k, r in its if len(k) <= n]
            if short:
                out[p] = [r for _, r in short]
            out.update(split([(k, r) for k, r in its if len(k) > n], n + 1))
        else:
            out[p] = [r for _, r in its]
    return out


groups = split(recs, 2)
for p, g in groups.items():
    g.sort(key=lambda r: norm(r[0]))
    json.dump(g, open(os.path.join(vdir, p + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump({'source': 'GeoNames (CC BY 4.0, www.geonames.org)', 'fields': ['name', 'state code', 'district code', 'lat', 'lon'],
           'timezone': 'Asia/Kolkata', 'country': 'India', 'states': states, 'districts': districts, 'files': sorted(groups)},
          open(os.path.join(vdir, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('main list:', len(rows), 'places (South Asia', len(towns), ');', 'Indian villages and localities:', len(villages), 'in', len(groups), 'files')
