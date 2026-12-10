"""Independent reference for prophecy/tests/swisseph_test.js: Swiss Ephemeris (pyswisseph, Moshier mode, no data
files) sidereal Lahiri positions, instantaneous speeds, ascendant, Placidus cusps and the Lahiri ayanamsa.

Run once in a virtual environment with `pip install pyswisseph`:
    python3 -I scripts/build_swisseph_reference.py prophecy/tests/swisseph_reference.json
Cases: 22 hand-picked edge cases (midnight, leap days, 1800-1888, polar and southern latitudes, the date line) and
280 random instants 1800-2049 at latitudes up to 66 deg. Births after 2049 are left out: the two programs extrapolate
the future Delta-T differently (about 2 minutes by 2100), which no one can settle yet."""
import json, random, sys
import swisseph as swe

random.seed(20261210)
cases = [
    ('midnight Delhi 1950', '1950-03-14T18:30:00', 28.61, 77.21), ('one second before midnight, Mumbai', '1999-12-31T18:29:59', 19.08, 72.88),
    ('leap day 1904', '1904-02-29T06:00:00', 13.08, 80.27), ('leap day 2000', '2000-02-29T12:00:00', 51.51, -0.13),
    ('leap day 2024 Sydney', '2024-02-29T23:59:00', -33.87, 151.21), ('1800 Palakkad', '1800-06-21T04:00:00', 10.77, 76.65),
    ('1820 Palakkad', '1820-01-01T00:00:00', 10.77, 76.65), ('1857 Meerut', '1857-05-10T10:00:00', 28.98, 77.71),
    ('1888 Calcutta', '1888-11-11T03:15:00', 22.57, 88.36), ('Tromso', '1975-07-01T10:00:00', 69.65, 18.96),
    ('Reykjavik', '1980-01-15T15:00:00', 64.15, -21.94), ('Ushuaia', '1990-06-21T20:00:00', -54.80, -68.30),
    ('McMurdo', '2010-12-01T00:00:00', -77.85, 166.67), ('Svalbard', '2015-03-20T09:45:00', 78.22, 15.65),
    ('Quito, equator', '1962-09-23T17:00:00', -0.18, -78.47), ('Honolulu', '1961-08-04T19:24:00', 21.31, -157.86),
    ('Fiji, east of the date line', '2005-01-01T00:00:00', -18.14, 178.44), ('Samoa, west of it', '2005-01-01T00:00:00', -14.27, -170.70),
    ('Buenos Aires', '1986-06-22T19:00:00', -34.60, -58.38), ('New York 1946', '1946-06-14T14:54:00', 40.71, -74.01),
    ('Calcutta 1942', '1942-10-02T03:00:00', 22.57, 88.36), ('Kolkata 2026', '2026-12-10T08:00:00', 22.57, 88.36)]
for k in range(280):
    y, m, d = random.randint(1800, 2049), random.randint(1, 12), random.randint(1, 28)
    cases.append(('random %d' % k, '%04d-%02d-%02dT%02d:%02d:%02d' % (y, m, d, random.randint(0, 23), random.randint(0, 59), random.randint(0, 59)),
                  round(random.uniform(-66, 66), 3), round(random.uniform(-180, 180), 3)))
B = {'Sun': swe.SUN, 'Moon': swe.MOON, 'Mars': swe.MARS, 'Mercury': swe.MERCURY, 'Jupiter': swe.JUPITER, 'Venus': swe.VENUS, 'Saturn': swe.SATURN, 'Rahu': swe.MEAN_NODE}
F = swe.FLG_MOSEPH | swe.FLG_SPEED | swe.FLG_SIDEREAL
swe.set_sid_mode(swe.SIDM_LAHIRI)
out = []
for name, utc, lat, lon in cases:
    y, mo, rest = utc.split('-'); dd, t = rest.split('T'); h, mi, s = map(int, t.split(':'))
    jd = swe.julday(int(y), int(mo), int(dd), h + mi / 60 + s / 3600)
    P, S = {}, {}
    for n, b in B.items():
        r = swe.calc_ut(jd, b, F)[0]; P[n] = round(r[0], 6); S[n] = round(r[3], 5)
    asc = swe.houses_ex(jd, lat, lon, b'E', swe.FLG_SIDEREAL)[1][0]
    row = {'name': name, 'utc': utc, 'lat': lat, 'lon': lon, 'P': P, 'speed': S, 'asc': round(asc, 6),
           'ayanamsa': round(swe.get_ayanamsa_ex_ut(jd, swe.FLG_MOSEPH)[1], 6)}
    if abs(lat) < 66:
        row['placidus'] = [round(x, 6) for x in swe.houses_ex(jd, lat, lon, b'P', 0)[0]]   # tropical
    out.append(row)
json.dump({'note': 'Swiss Ephemeris %s (Moshier), sidereal Lahiri, true ayanamsa; see scripts/build_swisseph_reference.py' % swe.version, 'charts': out},
          open(sys.argv[1], 'w'), separators=(',', ':'))
print(len(out), 'charts')
