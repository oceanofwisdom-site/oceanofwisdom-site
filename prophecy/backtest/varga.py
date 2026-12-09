"""Divisional charts (vargas), an independent implementation of BPHS (Santhanam) chapter 6, slokas 5-41, used to
check prophecy/js/varga.js. Written separately on purpose: start-sign tables and whole-zodiac formulas instead of the
JavaScript's case-by-case rules, so a mistake in one shows up as a disagreement.
Run: python3 prophecy/backtest/varga.py   (writes prophecy/tests/varga_reference.json)"""
import json, os, random

SIGNS = 'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split()


def start_sign(n, s):
    """The sign from which the parts of sign s are counted in D-n (None where the rule is not a simple count)."""
    oddsign = s in (0, 2, 4, 6, 8, 10)
    kind = ('movable', 'fixed', 'dual')[s % 3]
    element = ('fire', 'earth', 'air', 'water')[s % 4]
    return {
        7: s if oddsign else (s + 6) % 12,
        10: s if oddsign else (s + 8) % 12,
        12: s,
        16: {'movable': 0, 'fixed': 4, 'dual': 8}[kind],
        20: {'movable': 0, 'fixed': 8, 'dual': 4}[kind],
        24: 4 if oddsign else 3,
        27: {'fire': 0, 'earth': 3, 'air': 6, 'water': 9}[element],
        40: 0 if oddsign else 6,
        45: {'movable': 0, 'fixed': 4, 'dual': 8}[kind],
    }.get(n)


TRIMSAMSA_ODD = [(5, 'Aries'), (10, 'Aquarius'), (18, 'Sagittarius'), (25, 'Gemini'), (30, 'Libra')]
TRIMSAMSA_EVEN = [(5, 'Taurus'), (12, 'Virgo'), (20, 'Pisces'), (25, 'Capricorn'), (30, 'Scorpio')]


def varga(lon, n):
    lon %= 360.0
    s, d = int(lon // 30), lon % 30
    oddsign = s % 2 == 0
    if n == 1:
        return s
    if n == 2:   # BPHS 6.5-6: in odd signs the first half is the Sun's hora (Leo); in even signs, the Moon's (Cancer)
        sun_first = oddsign
        return SIGNS.index('Leo') if (d < 15) == sun_first else SIGNS.index('Cancer')
    if n == 3:   # the 1st, 5th and 9th from the sign
        return (s + 4 * int(d // 10)) % 12
    if n == 4:   # the 1st, 4th, 7th and 10th from the sign
        return (s + 3 * int(d // 7.5)) % 12
    if n == 9:   # equivalent whole-zodiac form: every 3 deg 20 min of the zodiac advances one sign from Aries
        return int(lon // (30 / 9)) % 12
    if n == 30:
        table = TRIMSAMSA_ODD if oddsign else TRIMSAMSA_EVEN
        for upto, name in table:
            if d < upto:
                return SIGNS.index(name)
    if n == 60:
        return (s + int(d * 2) % 12) % 12
    k = min(n - 1, int(d * n // 30))
    return (start_sign(n, s) + k) % 12


NS = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60]

if __name__ == '__main__':
    rnd = random.Random(20261209)
    lons = [rnd.uniform(0, 360) for _ in range(600)]
    # plus every division boundary's neighbourhood in one sign of each kind
    for s in (0, 1, 2, 3):
        for n in NS:
            for k in range(1, n):
                b = s * 30 + 30 * k / n
                lons += [b - 1e-6, b + 1e-6]
    ref = [{'lon': round(l, 8), 'D': {str(n): varga(round(l, 8), n) for n in NS}} for l in lons]
    dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests', 'varga_reference.json')
    json.dump({'note': 'Divisional-chart signs (0 = Aries) from prophecy/backtest/varga.py, an independent implementation of BPHS 6; used by prophecy/tests/varga_test.js.', 'points': ref}, open(dst, 'w'), separators=(',', ':'))
    print(len(ref), 'longitudes x', len(NS), 'vargas written to', os.path.relpath(dst))
