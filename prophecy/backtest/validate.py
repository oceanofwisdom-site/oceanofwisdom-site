"""Harness check: Raman's Standard Horoscope (16 Oct 1918, 14:06:16 LMT, 13N, 77E35).

Raman uses his own ayanamsa, about 1 deg 27' smaller than Lahiri, so every printed longitude
should exceed the harness's Lahiri value by roughly the same amount. After removing that one
constant the planets must agree within 4 arc-minutes (Rahu: the book uses a slightly different node).
"""
import datetime as dt
import statistics
import chart

utc = dt.datetime(1918, 10, 16, 14, 6, 16) - dt.timedelta(hours=5, minutes=10, seconds=20)
p = chart.positions(utc)
p["Lagna"] = chart.ascendant(utc, 13.0, 77 + 35 / 60)
book = {"Sun": "180 53 55", "Moon": "311 17 19", "Mars": "229 30 34", "Mercury": "181 31 34",
        "Jupiter": "84 00 49", "Venus": "171 09 56", "Saturn": "124 22 41", "Rahu": "234 23 47", "Lagna": "298 27 0"}
diff = {}
for k, s in book.items():
    d, m, sec = (int(x) for x in s.split())
    diff[k] = ((d + m / 60 + sec / 3600 - p[k] + 180) % 360 - 180) * 60
offset = statistics.median(diff.values())
bad = {k: round(v - offset, 1) for k, v in diff.items() if abs(v - offset) > (8 if k == "Rahu" else 4)}
print(f"ayanamsa offset (Raman - Lahiri): {offset:.1f}'; residuals:", {k: round(v - offset, 1) for k, v in diff.items()})
assert 80 < offset < 95, offset
assert not bad, bad
print("harness OK")
