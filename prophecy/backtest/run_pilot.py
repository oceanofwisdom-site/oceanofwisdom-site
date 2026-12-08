"""Pilot back-test, implementing PROTOCOL.md. Input: pilot_data.json. Output: a report on stdout and results.json."""
import json
import random
import datetime as dt
from pathlib import Path
import chart

HERE = Path(__file__).parent
AGE_MIN, AGE_MAX = 16, 50
RANDOM_CHARTS = 200
PERMUTATIONS = 10000


class Natal:
    def __init__(self, utc, lat, lon):
        self.utc = utc
        self.pos = chart.positions(utc)
        self.lagna = chart.sign(chart.ascendant(utc, lat, lon))
        self.moon_sign = chart.sign(self.pos["Moon"])
        self.dasha = chart.vimshottari(utc, self.pos["Moon"], until_years=AGE_MAX + 2)

    def house_sign(self, h, from_sign=None):
        return ((self.lagna if from_sign is None else from_sign) + h - 1) % 12

    def lord(self, sign_index):
        return chart.LORD[sign_index]

    def dasha_set(self, h, karaka):
        hs = self.house_sign(h)
        lord = self.lord(hs)
        lord_sign = chart.sign(self.pos[lord])
        s = {lord, karaka}
        for p, lon in self.pos.items():
            ps = chart.sign(lon)
            if ps == hs or ps == lord_sign:
                s.add(p)
            if p not in ("Rahu", "Ketu") and hs in chart.aspected_signs(p, ps):
                s.add(p)
        return s

    def dasha_set_strict(self, h, karaka):
        hs = self.house_sign(h)
        s = {self.lord(hs), karaka}
        s |= {p for p, lon in self.pos.items() if chart.sign(lon) == hs}
        return s

    def transit_targets(self, h):
        t = set()
        for ref in (self.lagna, self.moon_sign):
            hs = (ref + h - 1) % 12
            t.add(hs)
            t.add(chart.sign(self.pos[self.lord(hs)]))
        return t


_transit_cache = {}


def transit_signs(month_mid):
    key = month_mid.strftime("%Y-%m")
    if key not in _transit_cache:
        p = chart.positions(month_mid)
        _transit_cache[key] = {"Jupiter": chart.sign(p["Jupiter"]), "Saturn": chart.sign(p["Saturn"])}
    return _transit_cache[key]


def influences(planet, s):
    return {s} | chart.aspected_signs(planet, s)


def months(n):
    """Mid-month datetimes from age AGE_MIN to AGE_MAX."""
    start = n.utc.replace(day=15, hour=12, minute=0, second=0, microsecond=0)
    out = []
    for k in range(AGE_MIN * 12, AGE_MAX * 12 + 1):
        y, m = divmod(start.month - 1 + k, 12)
        out.append(start.replace(year=start.year + y, month=m + 1))
    return out


VARIANT = "library"   # or "strict" (PROTOCOL change log)


def fires(n, when, h, karaka):
    maha, ant = chart.period_at(n.dasha, when)
    tr = transit_signs(when)
    if VARIANT == "strict":
        ds = n.dasha_set_strict(h, karaka)
        targets = {n.house_sign(h)}
    else:
        ds = n.dasha_set(h, karaka)
        targets = n.transit_targets(h)
    d = maha in ds or ant in ds
    t = bool(influences("Jupiter", tr["Jupiter"]) & targets) and bool(influences("Saturn", tr["Saturn"]) & targets)
    return d, t


RULES = {"marriage": (7, "Venus", "first_marriage"), "first_child": (5, "Jupiter", "first_child")}


def mid(d):
    return dt.datetime(d.year, d.month, 15, 12)


def score_person(n, rule):
    h, karaka, _ = RULES[rule]
    flags = {}
    for m in months(n):
        d, t = fires(n, m, h, karaka)
        flags[m.strftime("%Y-%m")] = (d, t)
    return flags


def main():
    data = json.loads((HERE / "pilot_data.json").read_text())
    people = [p for p in data if p["rodden"] in ("AA", "A")]
    results = {}
    report = []
    rng = random.Random(20261208)
    for rule, (h, karaka, field) in RULES.items():
        rows = []
        for p in people:
            if not p.get(field):
                continue
            n = Natal(dt.datetime.fromisoformat(p["utc"]), p["lat"], p["lon"])
            flags = score_person(n, rule)
            ev = dt.date.fromisoformat(p[field])
            key = ev.strftime("%Y-%m")
            if key not in flags:
                continue
            vals = list(flags.values())
            base = {c: sum(v[i] for v in vals) / len(vals) for i, c in enumerate(("D", "T"))}
            base["DT"] = sum(1 for v in vals if v[0] and v[1]) / len(vals)
            d, t = flags[key]
            rows.append({"name": p["name"], "event": p[field], "age_months": (ev.year - n.utc.year) * 12 + ev.month - n.utc.month,
                         "hit": {"D": d, "T": t, "DT": d and t}, "base": base, "flags": flags, "natal": n, "person": p})
        out = {"n_events": len(rows)}
        for c in ("D", "T", "DT"):
            obs = sum(r["hit"][c] for r in rows)
            exp = sum(r["base"][c] for r in rows)
            # Control 1: permute event ages among people (same charts).
            ages = [r["age_months"] for r in rows]
            ge = 0
            for _ in range(PERMUTATIONS):
                rng.shuffle(ages)
                hits = 0
                for r, a in zip(rows, ages):
                    y, mth = divmod(r["natal"].utc.month - 1 + a, 12)
                    k = f"{r['natal'].utc.year + y:04d}-{mth + 1:02d}"
                    f = r["flags"].get(k)
                    if f and ((c == "D" and f[0]) or (c == "T" and f[1]) or (c == "DT" and f[0] and f[1])):
                        hits += 1
                if hits >= obs:
                    ge += 1
            out[c] = {"observed": obs, "expected": round(exp, 2), "lift": round(obs / exp, 2) if exp else None,
                      "perm_p": round((ge + 1) / (PERMUTATIONS + 1), 4)}
        # Control 2: random charts (D+T only), same event dates.
        rand_hits = rand_total = 0
        for r in rows:
            p = r["person"]
            true_utc = dt.datetime.fromisoformat(p["utc"])
            ev = mid(dt.date.fromisoformat(p[field]))
            for _ in range(RANDOM_CHARTS):
                while True:  # keep the event within ages 16-50 of the random birth, as for the real charts
                    u = true_utc + dt.timedelta(days=rng.uniform(-5 * 365.25, 5 * 365.25))
                    if AGE_MIN <= (ev - u).days / 365.25 <= AGE_MAX:
                        break
                rn = Natal(u, p["lat"], p["lon"])
                d, t = fires(rn, ev, h, karaka)
                rand_hits += d and t
                rand_total += 1
        out["random_chart_DT_rate"] = round(rand_hits / rand_total, 4) if rand_total else None
        out["real_chart_DT_rate"] = round(out["DT"]["observed"] / len(rows), 4) if rows else None
        out["people"] = [{"name": r["name"], "event": r["event"], "hit": r["hit"], "base_DT": round(r["base"]["DT"], 3)} for r in rows]
        results[rule] = out
    (HERE / f"results_{VARIANT}.json").write_text(json.dumps(results, indent=2))
    print(json.dumps({k: {kk: vv for kk, vv in v.items() if kk != "people"} for k, v in results.items()}, indent=2))


if __name__ == "__main__":
    import sys
    for v in (sys.argv[1:] or ["library", "strict"]):
        VARIANT = v
        _transit_cache.clear()
        print("=== variant:", v)
        main()
