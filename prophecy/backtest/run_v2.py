"""Back-test v2 (PROTOCOL_V2.md): five timing systems x three event types, shuffled-date and random-chart controls."""
import json
import random
import datetime as dt
from pathlib import Path
import chart
import jaimini
import kp

HERE = Path(__file__).parent
WINDOW = {"marriage": (16, 50), "child": (16, 50), "career": (16, 70)}
HOUSE = {"marriage": 7, "child": 5, "career": 10}
KARAKA = {"marriage": "Venus", "child": "Jupiter", "career": "Saturn"}
JAIMINI_KARAKA = {"marriage": "DK", "child": "PK", "career": "AmK"}
KP_SET = {"marriage": {2, 7, 11}, "child": {2, 5, 11}, "career": {2, 6, 10, 11}}
SYSTEMS = ["KN-L", "KN-S", "JCD", "KP", "NJ"]
PERMUTATIONS = 10000
RANDOM_CHARTS = 100

_transit = {}


def transits(when):
    k = when.strftime("%Y-%m")
    if k not in _transit:
        p = chart.positions(when)
        _transit[k] = {pl: chart.sign(p[pl]) for pl in ("Jupiter", "Saturn")}
    return _transit[k]


def infl(planet, s):
    return {s} | chart.aspected_signs(planet, s)


class Natal:
    def __init__(self, utc, lat, lon, gender=None):
        self.utc, self.gender = utc, gender
        self.pos = chart.positions(utc)
        self.lagna = chart.sign(chart.ascendant(utc, lat, lon))
        self.moon = chart.sign(self.pos["Moon"])
        self.vim = chart.vimshottari(utc, self.pos["Moon"], until_years=72)
        self.chara = jaimini.chara_dasha(utc, self.lagna, self.pos, until_years=72)
        self.karakas = jaimini.karakas(self.pos)
        self.ul = jaimini.upapada(self.lagna, self.pos)
        cusps, ay = kp.cusps_kp(utc, lat, lon)
        shift = chart.lahiri(float(__import__("ephem").Date(utc)) + 2415020.0) - ay   # Lahiri -> KP longitudes
        self.pos_kp = {p: (l + shift) % 360.0 for p, l in self.pos.items()}
        self.kp_sig = kp.significations(self.pos_kp, cusps)

    def hs(self, h, ref=None):
        return ((self.lagna if ref is None else ref) + h - 1) % 12

    # --- K.N. Rao ---
    def kn(self, when, event, strict):
        h, kar = HOUSE[event], KARAKA[event]
        maha, ant = chart.period_at(self.vim, when)
        hsign = self.hs(h)
        lord = chart.LORD[hsign]
        ds = {lord, kar} | {p for p, l in self.pos.items() if chart.sign(l) == hsign}
        if not strict:
            ls = chart.sign(self.pos[lord])
            for p, l in self.pos.items():
                s = chart.sign(l)
                if s == ls or (p not in ("Rahu", "Ketu") and hsign in chart.aspected_signs(p, s)):
                    ds.add(p)
            targets = set()
            for ref in (self.lagna, self.moon):
                x = self.hs(h, ref)
                targets |= {x, chart.sign(self.pos[chart.LORD[x]])}
        else:
            targets = {hsign}
        d = maha in ds or ant in ds
        tr = transits(when)
        t = bool(infl("Jupiter", tr["Jupiter"]) & targets) and bool(infl("Saturn", tr["Saturn"]) & targets)
        return d, t

    # --- Jaimini chara dasha ---
    def jcd(self, when, event):
        ms = as_ = None
        for m, a, s, e in self.chara:
            if s <= when < e:
                ms, as_ = m, a
                break
        if ms is None:
            return False, True
        k = self.karakas[JAIMINI_KARAKA[event]]
        ks = chart.sign(self.pos[k])
        good = {ks, self.hs(HOUSE[event])}
        if event == "marriage":
            good.add(self.ul)
        def ok(sg):  # holds the karaka, is the house sign / upapada, or receives the karaka's sign aspect
            return sg in good or sg in jaimini.rashi_drishti(ks)
        d = ok(ms) or ok(as_)
        return d, True

    # --- KP ---
    def kpr(self, when, event):
        maha, ant = chart.period_at(self.vim, when)
        if maha is None:
            return False, True
        need = KP_SET[event]
        d = len(self.kp_sig.get(ant, set()) & need) >= 2 and len(self.kp_sig.get(maha, set()) & need) >= 1
        return d, True

    # --- Nadi Jupiter / Saturn rounds ---
    def nj(self, when, event):
        tr = transits(when)
        if event == "marriage":
            if self.gender not in ("M", "F"):
                return False, False
            k = "Venus" if self.gender == "M" else "Mars"
            return True, tr["Jupiter"] == chart.sign(self.pos[k])
        if event == "child":
            return True, tr["Jupiter"] == chart.sign(self.pos["Jupiter"])
        return True, tr["Saturn"] in {chart.sign(self.pos[p]) for p in ("Jupiter", "Sun", "Venus")}

    def fires(self, system, when, event):
        if system == "KN-L":
            return self.kn(when, event, False)
        if system == "KN-S":
            return self.kn(when, event, True)
        if system == "JCD":
            return self.jcd(when, event)
        if system == "KP":
            return self.kpr(when, event)
        return self.nj(when, event)


def mid(ym):
    y, m = int(ym[:4]), int(ym[5:7])
    return dt.datetime(y, m, 15, 12)


def month_keys(n, lo, hi):
    out = []
    for k in range(lo * 12, hi * 12 + 1):
        y, m = divmod(n.utc.month - 1 + k, 12)
        out.append(f"{n.utc.year + y:04d}-{m + 1:02d}")
    return out


def main():
    data = json.loads((HERE / "dataset_v2.json").read_text())
    rng = random.Random(20261208)
    natal = {r["page"]: Natal(dt.datetime.fromisoformat(r["utc"]), r["lat"], r["lon"], r.get("gender")) for r in data}
    results = {}
    for event in ("marriage", "child", "career"):
        lo, hi = WINDOW[event]
        cases = []
        for r in data:
            if event not in r["events"]:
                continue
            n = natal[r["page"]]
            key = r["events"][event]["date"][:7]
            age = (int(key[:4]) - n.utc.year) + (int(key[5:7]) - n.utc.month) / 12
            if not (lo <= age <= hi):
                continue
            cases.append((r, n, key))
        results[event] = {"n_events": len(cases)}
        for system in SYSTEMS:
            flags_all, hits, exp, rows = [], {"D": 0, "T": 0, "DT": 0}, {"D": 0.0, "T": 0.0, "DT": 0.0}, []
            for r, n, key in cases:
                fl = {k: n.fires(system, mid(k), event) for k in month_keys(n, lo, hi)}
                vals = list(fl.values())
                for c, f in (("D", lambda v: v[0]), ("T", lambda v: v[1]), ("DT", lambda v: v[0] and v[1])):
                    exp[c] += sum(1 for v in vals if f(v)) / len(vals)
                ev = fl.get(key) or n.fires(system, mid(key), event)
                hits["D"] += ev[0]; hits["T"] += ev[1]; hits["DT"] += ev[0] and ev[1]
                flags_all.append((n, fl, key))
                rows.append({"name": r["name"], "date": r["events"][event]["date"], "hit": bool(ev[0] and ev[1]),
                             "base": round(sum(1 for v in vals if v[0] and v[1]) / len(vals), 3)})
            # shuffled-date control (full rule)
            offs = [(int(k[:4]) - n.utc.year) * 12 + int(k[5:7]) - n.utc.month for n, fl, k in flags_all]
            ge = 0
            for _ in range(PERMUTATIONS):
                rng.shuffle(offs)
                h = 0
                for (n, fl, k), o in zip(flags_all, offs):
                    y, m = divmod(n.utc.month - 1 + o, 12)
                    v = fl.get(f"{n.utc.year + y:04d}-{m + 1:02d}")
                    if v and v[0] and v[1]:
                        h += 1
                if h >= hits["DT"]:
                    ge += 1
            # random-chart control (full rule)
            rh = rt = 0
            for r, n, key in cases:
                ev_dt = mid(key)
                for _ in range(RANDOM_CHARTS):
                    while True:
                        u = n.utc + dt.timedelta(days=rng.uniform(-5 * 365.25, 5 * 365.25))
                        if lo <= (ev_dt - u).days / 365.25 <= hi:
                            break
                    rn = Natal(u, r["lat"], r["lon"], r.get("gender"))
                    v = rn.fires(system, ev_dt, event)
                    rh += v[0] and v[1]
                    rt += 1
            results[event][system] = {
                "observed": hits["DT"], "expected": round(exp["DT"], 2),
                "lift": round(hits["DT"] / exp["DT"], 2) if exp["DT"] else None,
                "perm_p": round((ge + 1) / (PERMUTATIONS + 1), 4),
                "real_rate": round(hits["DT"] / len(cases), 3) if cases else None,
                "random_chart_rate": round(rh / rt, 3) if rt else None,
                "components": {"D": [hits["D"], round(exp["D"], 2)], "T": [hits["T"], round(exp["T"], 2)]},
                "people": rows,
            }
            print(event, system, {k: v for k, v in results[event][system].items() if k != "people"}, flush=True)
    (HERE / "results_v2.json").write_text(json.dumps(results, indent=1))


if __name__ == "__main__":
    main()
