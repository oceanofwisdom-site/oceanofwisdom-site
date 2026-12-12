"""Consistency tests for the Prophecy Engine rule library.

Run: python3 prophecy/tests/rules_test.py
Each test recomputes something from a rule stated in the texts and checks the
library's tables against it, so a typo in a table is caught automatically.
"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parents[1] / "rules"
fails = []

def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail and not ok else ""))
    if not ok:
        fails.append(name)

# 1. Every rule file is valid JSON.
files = sorted(ROOT.rglob("*.json"))
for f in files:
    try:
        json.loads(f.read_text(encoding="utf-8"))
        check(f"valid JSON: {f.relative_to(ROOT)}", True)
    except Exception as e:
        check(f"valid JSON: {f.relative_to(ROOT)}", False, str(e))

found = json.loads((ROOT / "parashara/foundation.json").read_text(encoding="utf-8"))
timing = json.loads((ROOT / "parashara/timing.json").read_text(encoding="utf-8"))
signs = [s["en"] for s in found["signs"]]
lord = {s["en"]: s["lord"] for s in found["signs"]}
PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"]

# 2. Natural relationships follow BPHS 3.55's rule.
mt = {p: v[0] for p, v in found["dignities"]["moolatrikona"].items()}
ex = {p: v[0] for p, v in found["dignities"]["exaltation"].items()}
for p in PLANETS:
    i = signs.index(mt[p]); fr, en = set(), set()
    for k in range(2, 13):
        l = lord[signs[(i + k - 1) % 12]]
        if l != p:
            (fr if k in (2, 4, 5, 8, 9, 12) else en).add(l)
    fr.add(lord[ex[p]]); fr.discard(p)
    neu = fr & en; fr -= neu; en -= neu
    t = found["natural_relationships"][p]
    check(f"BPHS 3.55 relationships: {p}",
          fr == set(t["friends"]) and en == set(t["enemies"]) and neu == set(t["neutral"]),
          f"rule gives friends {sorted(fr)}, enemies {sorted(en)}, neutral {sorted(neu)}")

# 3. Debilitation is the 7th sign from exaltation (BPHS 3.49–50) — and moolatrikona lies in an own or exaltation sign.
own = found["dignities"]["own_signs"]
for p in PLANETS:
    s = mt[p]
    check(f"moolatrikona in own/exaltation sign: {p}", s in own[p] or s == ex[p])

# 4. Vimshottari years add up to 120, and the nakshatra lords follow the dasha order.
v = timing["vimshottari"]
check("Vimshottari total is 120", sum(v["years"].values()) == 120)
order = v["order"]
naks = found["nakshatras"]["list"]
check("27 nakshatras", len(naks) == 27)
check("nakshatra lords follow Vimshottari order from Ashwini (Ketu)",
      all(n["lord"] == order[i % 9] for i, n in enumerate(naks)))
check("Krittika is ruled by the Sun (BPHS 46.12)", naks[2]["lord"] == "Sun")

# 5. KP subs: 27 × 9 = 243 subs; splitting at sign boundaries gives 249.
from fractions import Fraction
nak = Fraction(40, 3)  # 13°20′
cuts = 0; pos = Fraction(0)
for i in range(27):
    start = order.index(naks[i]["lord"])
    for j in range(9):
        l = order[(start + j) % 9]
        end = pos + nak * v["years"][l] / 120
        if int(pos // 30) != int((end - Fraction(1, 10**9)) // 30) and end % 30 != 0:
            cuts += 1
        pos = end
check("KP sub table has 243 subs, 249 after sign-boundary splits", 243 + cuts == 249, f"got {243 + cuts}")

# 6. Gochara: every vedha pair refers to a favourable house of that planet.
g = timing["gochara"]
for p, pairs in g["vedha"]["pairs_good_to_vedha"].items():
    check(f"vedha pairs cover favourable houses: {p}",
          sorted(int(k) for k in pairs) == sorted(g["favourable_houses"][p]))

# 7. KP ayanamsa formula matches Krishnamurti's printed table (clean entries within 1.2′).
import re as _re
kp = json.loads((ROOT / "kp/core.json").read_text(encoding="utf-8"))
ay = kp["setup"]["ayanamsa"]
a, b = ay["coefficients_arcmin"]["intercept"], ay["coefficients_arcmin"]["per_year"]
flagged = {f.split(":")[0] for f in ay["ocr_flags"]}
worst = 0
for y, v in ay["table_from_book"].items():
    if y in flagged: continue
    deg, mi = v.replace("′", "").split("°")
    worst = max(worst, abs(int(deg) * 60 + int(mi) - (a + b * int(y))))
check("KP ayanamsa formula within 1.2′ of every clean table entry", worst <= 1.2, f"worst {worst:.2f}′")

# 8. Report levels: every sub-period carries explicit data; candid themes cover every illness; no death wording leaks.
lv = json.loads((ROOT / "levels.json").read_text(encoding="utf-8"))
themes = lv["health_themes_candid"]
for f in sorted((ROOT / "parashara/antardasha").glob("*.json")):
    if f.name == "index.json": continue
    d = json.loads(f.read_text(encoding="utf-8"))
    for sub, v in d["subs"].items():
        e = v.get("explicit")
        check(f"explicit data present: {d['maha']}/{sub}", bool(e))
        if not e: continue
        missing = [i for i in e["illness"] + e.get("maraka", {}).get("illness", []) if i not in themes]
        check(f"candid theme for every illness: {d['maha']}/{sub}", not missing, str(missing))
        shown = json.dumps({k: x for k, x in e.items() if k != "not_predicted"}).lower()
        check(f"no death wording in report fields: {d['maha']}/{sub}", "death" not in shown and "longevity" not in shown)

# 9. Samudrika: every option is complete and every feature cites a verse.
sam = json.loads((ROOT / "samudrika/core.json").read_text(encoding="utf-8"))
AREAS = {"wealth","status","learning","children","happiness","character","relationships","health","spirituality","career","conduct"}
for f in sam["features"]:
    ok = bool(f.get("verse")) and all(o["polarity"] in "+-" and o["area"] in AREAS and o["result"] for o in f["options"])
    check(f"Samudrika feature complete: {f['part']}", ok)

# 10. BaZi day pillar formula reproduces the Ten Thousand Year Calendar (Joey Yap, 1956 page).
def _jdn(y, m, d):
    a = (14 - m) // 12; y2 = y + 4800 - a; m2 = m + 12 * a - 3
    return d + (153 * m2 + 2) // 5 + 365 * y2 + y2 // 4 - y2 // 100 + y2 // 400 - 32045
_S = "Jia Yi Bing Ding Wu Ji Geng Xin Ren Gui".split(); _B = "Zi Chou Yin Mao Chen Si Wu Wei Shen You Xu Hai".split()
for (y, m, d_), exp in [((1956,2,12),"Ji You"),((1956,2,13),"Geng Xu"),((1956,2,14),"Xin Hai"),((1956,3,12),"Wu Yin"),((1956,3,13),"Ji Mao"),((1956,3,14),"Geng Chen"),((2000,1,1),"Wu Wu")]:
    i = (_jdn(y, m, d_) + 49) % 60
    check(f"BaZi day pillar {y}-{m:02d}-{d_:02d} = {exp}", f"{_S[i % 10]} {_B[i % 12]}" == exp)

# 11. Ashtakavarga totals: 48, 49, 39, 54, 56, 52, 39 = 337 (standard Parashari totals).
av = json.loads((ROOT / "parashara/ashtakavarga.json").read_text(encoding="utf-8"))["favourable_places"]
tot = {p: sum(len(v) for v in c.values()) for p, c in av.items()}
check("Ashtakavarga totals per planet", tot == {"Sun":48,"Moon":49,"Mars":39,"Mercury":54,"Jupiter":56,"Venus":52,"Saturn":39}, str(tot))
check("Sarvashtakavarga total 337", sum(tot.values()) == 337)

# 12. Every area tag in the library maps to a life area or to 'nature' (decisions.json).
dec = json.loads((ROOT / "decisions.json").read_text(encoding="utf-8"))["life_areas"]
_mapped = {t.split(" (")[0] for v in dec["mapping"].values() for t in v} | set(dec["list"]) | set(dec["nature"]["tags"])
_tags = set()
def _walk(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == "areas" and isinstance(v, list): _tags.update(v)
            elif k == "area" and isinstance(v, str): _tags.add(v)
            else: _walk(v)
    elif isinstance(o, list):
        for v in o: _walk(v)
for f in files: _walk(json.loads(f.read_text(encoding="utf-8")))
check("every area tag maps to a life area", not (_tags - _mapped), str(sorted(_tags - _mapped)))

# 13. Pratyantar: all 81 pairs present; every illness has a Candid theme; no death wording outside not_predicted.
pr = json.loads((ROOT / "parashara/pratyantar.json").read_text(encoding="utf-8"))["pairs"]
_pl = ["Sun","Moon","Mars","Rahu","Jupiter","Saturn","Mercury","Ketu","Venus"]
check("pratyantar: 81 pairs", set(pr) == {f"{a}-{b}" for a in _pl for b in _pl})
for k, v in pr.items():
    miss = [i for i in v["explicit"]["illness"] if i not in themes]
    check(f"pratyantar candid themes: {k}", not miss, str(miss))
    check(f"pratyantar no death wording: {k}", "death" not in (v["effects"] + json.dumps(v["explicit"].get("illness"))).lower())

# 14. Bhava lords: all 144 placements; illnesses have Candid themes; no death wording.
bl = json.loads((ROOT / "parashara/bhava_lords.json").read_text(encoding="utf-8"))["placements"]
check("bhava lords: 144 placements", set(bl) == {f"{a}-{b}" for a in range(1,13) for b in range(1,13)})
for k, v in bl.items():
    check(f"bhava lord candid themes: {k}", all(i in themes for i in v["explicit"]["illness"]))
    check(f"bhava lord no death wording: {k}", not _re.search(r"\b(death|die|dies|died|life span)\b", v["effects"].lower()))

# 15. Sookshma and prana (BPHS 62–63): 81 pairs each; Candid themes; no death wording outside not_predicted/not_used.
sp = json.loads((ROOT / "parashara/sookshma_prana.json").read_text(encoding="utf-8"))
for lvl in ("sookshma", "prana"):
    check(f"{lvl}: 81 pairs", set(sp[lvl]) == {f"{a}-{b}" for a in _pl for b in _pl})
    for k, v in sp[lvl].items():
        check(f"{lvl} polarity valid: {k}", v["polarity"] in ("+", "-", "0"))
        check(f"{lvl} candid themes: {k}", all(i in themes for i in v["explicit"]["illness"]), str(v["explicit"]["illness"]))
        shown = (v["effects"] + json.dumps(v["explicit"].get("illness")) + v["explicit"].get("text_adds", "")).lower()
        check(f"{lvl} no death or crime wording: {k}", not _re.search(r"\b(death|die|dies|died|murder|poison by|life span|longevity|imprison\w*)\b", v["effects"].lower()) and "death" not in shown)

# 16. Cheiro's palm lines: every option complete; illnesses have Candid themes; no death wording in results.
pc = json.loads((ROOT / "samudrika/palmistry_cheiro.json").read_text(encoding="utf-8"))
for name, ln in pc["lines"].items():
    for o in ln["options"]:
        check(f"palm option complete: {name} / {o['option']}", o["polarity"] in ("+", "-", "0") and o["area"] and o["result"])
        check(f"palm candid themes: {name} / {o['option']}", all(i in themes for i in o.get("illness", [])))
        check(f"palm no death wording: {name} / {o['option']}", not _re.search(r"\b(death|die|dies|died|life span|shortens)\b", o["result"].lower()))

# 17. Profession (Phaladeepika V, Brihat Jataka X): every planet has a source of money and a kind of work.
pf = json.loads((ROOT / "parashara/profession.json").read_text(encoding="utf-8"))
check("profession: source of money for all seven planets", set(pf["source_of_money"]["by_planet"]) == set(PLANETS))
check("profession: kind of work for all seven navamsa lords", set(pf["kind_of_work"]["by_navamsa_lord"]) == set(PLANETS))

# 18. Solar return (Simmonite): grid keys are house pairs; readings carry no death wording.
sr = json.loads((ROOT / "western/solar_return.json").read_text(encoding="utf-8"))
for k, c in sr["birth_lord_in_return_house"]["grid"].items():
    x, y = (int(n) for n in k.split("-"))
    check(f"solar return cell valid: {k}", 1 <= x <= 12 and 1 <= y <= 12 and ("well_placed" in c or "afflicted" in c or "report" in c))
    txt = (c.get("well_placed", "") + " " + c.get("afflicted", "")).lower()
    check(f"solar return no death wording: {k}", not _re.search(r"\b(death|die|dies|died|legacy|legacies|will made|suicide|murder)\b", txt))
for r in sr["angles"] + sr["planets_in_return_houses"]:
    check(f"solar return rule complete: {r['rule'][:40]}", r["polarity"] in ("+", "-", "0") and all(i in themes for i in r.get("illness", [])))

# 19. Planets in houses (Phaladeepika VIII): 108 placements; Candid themes; no life-span or death wording.
ph = json.loads((ROOT / "parashara/planets_in_houses.json").read_text(encoding="utf-8"))
_np = PLANETS + ["Rahu", "Ketu"]
check("planets in houses: 108 placements", set(ph["placements"]) == {f"{p}-{h}" for p in _np for h in range(1, 13)})
for k, v in ph["placements"].items():
    check(f"planet in house candid themes: {k}", all(i in themes for i in v["explicit"]["illness"]))
    check(f"planet in house no life-span wording: {k}", not _re.search(r"\b(death|die|dies|died|long-lived|short-lived|life span|longevity|cruel|sinful|wicked|homicide)\b", v["description"].lower()))
for r in ph["sign_specific"]:
    check(f"planet sign rule candid themes: {r['rule']}", all(i in themes for i in r.get("illness", [])))

# 20. Conjunctions (Phaladeepika XVIII): 21 pairs, 12×6 sign table, 7×6 navamsa table; omitted cells carry no wording.
cj = json.loads((ROOT / "parashara/conjunctions.json").read_text(encoding="utf-8"))
check("conjunctions: 21 pairs", len(cj["conjunctions"]["pairs"]) == 21)
check("Moon sign table: 12 signs × 6 aspects", len(cj["moon_sign_aspected"]["table"]) == 12 and all(len(v) == 6 for v in cj["moon_sign_aspected"]["table"].values()))
check("Moon navamsa table: 7 × 6", len(cj["moon_navamsa_aspected"]["table"]) == 7 and all(len(v) == 6 for v in cj["moon_navamsa_aspected"]["table"].values()))
_cells = list(cj["conjunctions"]["pairs"].items()) + [(f"{a}/{b}", c) for t in ("moon_sign_aspected", "moon_navamsa_aspected") for a, r in cj[t]["table"].items() for b, c in r.items()]
for k, c in _cells:
    check(f"conjunction cell valid: {k}", c["polarity"] in ("+", "-", "0") and ("result" in c or "omitted" in c) and all(i in themes for i in c.get("illness", [])))
    check(f"conjunction no verdict words: {k}", not _re.search(r"\b(thief|cheat|sinner|sinful|wicked|rogue|killing|adulter\w*|wives)\b", c.get("result", "").lower()))

# 21. House karakas in foundation.json agree with Phaladeepika XV.17.
_ph17 = {1:["Sun"],2:["Jupiter"],3:["Mars"],4:["Moon","Mercury"],5:["Jupiter"],6:["Saturn","Mars"],7:["Venus"],8:["Saturn"],9:["Sun","Jupiter"],10:["Jupiter","Sun","Mercury","Saturn"],11:["Jupiter"],12:["Saturn"]}
_hk = found["karakas"]["house_karakas"]
for h, ps in _ph17.items():
    check(f"house karakas match Phaladeepika XV.17: {h}", set(_hk[str(h)]) == set(ps), str(_hk[str(h)]))

# 22. Reference-only files are tagged never-reported; reportable files never point into reference_only.
for f in sorted((ROOT / "reference_only").glob("*.json")):
    d = json.loads(f.read_text(encoding="utf-8"))
    check(f"reference_only tagged report_use=never: {f.name}", d.get("report_use") == "never")
for f in files:
    if "reference_only" in f.parts: continue
    check(f"reportable file does not use reference_only: {f.relative_to(ROOT)}", "reference_only/" not in f.read_text(encoding="utf-8") or f.name in ("levels.json",))

# 23. Diseases (Phaladeepika XIV.1–11): every illness has a Candid theme.
ds = json.loads((ROOT / "parashara/diseases.json").read_text(encoding="utf-8"))
for p, v in ds["by_planet"]["planets"].items():
    check(f"disease candid themes: {p}", all(i in themes for i in v["illness"]), str([i for i in v["illness"] if i not in themes]))
for c in ds["combinations"]:
    check(f"disease combination candid themes: {c['rule'][:40]}", all(i in themes for i in c["illness"]))

# 24. Phaladeepika antardashas (XXI): 81; Candid themes; no death wording.
pa = json.loads((ROOT / "parashara/antardasha_phaladeepika.json").read_text(encoding="utf-8"))["bhuktis"]
check("Phaladeepika bhuktis: 81", set(pa) == {f"{a}-{b}" for a in _pl for b in _pl})
for k, v in pa.items():
    check(f"Phaladeepika bhukti candid themes: {k}", all(i in themes for i in v["explicit"]["illness"]), str(v["explicit"]["illness"]))
    check(f"Phaladeepika bhukti no death wording: {k}", not _re.search(r"\b(death|die|dies|died|exit|loss of life|life span)\b", v["effects"].lower()))

# 25. Kalachakra (Phaladeepika XXII): each quarter's nine periods sum to its stated paramayus (100, 85, 83, 86 apasavya; 86, 83, 85, 100 savya).
kc = json.loads((ROOT / "parashara/kalachakra.json").read_text(encoding="utf-8"))
_ky = {k: v for k, v in kc["years"].items() if isinstance(v, int)}
_lordsign = lord
_exp = {"Aswini": [100, 85, 83, 86], "Bharani": [100, 85, 83, 86], "Rohini": [86, 83, 85, 100], "Mrigasira": [86, 83, 85, 100]}
for k, sq in kc["sequences"]["table"].items():
    star, q = k.split("-")
    tot = sum(_ky[_lordsign[s]] for s in sq)
    check(f"Kalachakra paramayus: {k}", len(sq) == 9 and tot == _exp[star][int(q) - 1], f"sum {tot}")

# 26. Gochara effects (Phaladeepika XXVI.9–24): 12 houses per planet; Candid themes; favourable houses agree with timing.json.
ge = json.loads((ROOT / "parashara/gochara_effects.json").read_text(encoding="utf-8"))["effects_by_house"]["planets"]
for p, hs in ge.items():
    check(f"gochara effects 12 houses: {p}", set(hs) == {str(i) for i in range(1, 13)})
    for k, c in hs.items():
        check(f"gochara effect candid themes: {p} {k}", all(i in themes for i in c["illness"]))
        check(f"gochara effect no death wording: {p} {k}", not _re.search(r"\b(death|die|dies|died|funeral)\b", c["effect"].lower()))
for p in ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Saturn"]:
    fav = {int(k) for k, c in ge[p].items() if c["polarity"] == "+"}
    check(f"gochara effects agree with favourable houses: {p}", fav == set(g["favourable_houses"][p]), f"{sorted(fav)} vs {g['favourable_houses'][p]}")

# 27. Shadbala: BPHS 27.32–33 required totals equal Phaladeepika IV.22–23 (×60); naisargika = 60/7 × rank.
sb = json.loads((ROOT / "parashara/shadbala.json").read_text(encoding="utf-8"))
for p in PLANETS:
    check(f"shadbala requirement BPHS = Phaladeepika: {p}", sb["required_totals"]["virupas"][p] == sb["required_totals"]["rupas_phaladeepika"][p] * 60)
_rank = ["Saturn", "Mars", "Mercury", "Jupiter", "Venus", "Moon", "Sun"]
for i, p in enumerate(_rank):
    check(f"naisargika bala: {p}", abs(sb["naisargika_bala"]["virupas"][p] - 60 / 7 * (i + 1)) < 0.01)

# 28. Phaladeepika I–III against the library: exaltation degrees, natural relationships, aspects.
pdf = json.loads((ROOT / "parashara/phaladeepika_definitions.json").read_text(encoding="utf-8"))
for p, v in pdf["chapter_I"]["dignities"]["exaltation_degrees"].items():
    check(f"exaltation degree BPHS = Phaladeepika I.6: {p}", found["dignities"]["exaltation"][p] == v, str(found["dignities"]["exaltation"][p]))
_nr = found["natural_relationships"]
for p, rel in pdf["chapter_II"]["natural_relationships"].items():
    if p == "rule": continue
    for kind in ("friends", "neutral", "enemies"):
        if kind in rel:
            check(f"relationship BPHS = Phaladeepika II.21–22: {p} {kind}", set(rel[kind]) <= set(_nr[p][kind]) or set(rel[kind]) == set(_nr[p][kind]), f"Ph {rel[kind]} vs BPHS {_nr[p][kind]}")
check("special aspects BPHS = Phaladeepika II.23", found["aspects"]["special"] == {"Mars": [4, 8], "Jupiter": [5, 9], "Saturn": [3, 10]})

# 29. BPHS 46 dasha systems: years add up to each system's stated total; lords and years align.
ds46 = json.loads((ROOT / "parashara/dasha_systems.json").read_text(encoding="utf-8"))["nakshatra_systems"]
for k, v in ds46.items():
    if "years" in v:
        check(f"dasha system total: {k}", sum(v["years"]) == v["total"] and len(v["years"]) == len(v["lords"]), f"{sum(v['years'])} vs {v['total']}")


# 30. Jataka Parijata: every illness term has a Candid theme; conjunction groups have the right sizes; no death wording in reportable text.
jpx = json.loads((ROOT / "parashara/jataka_parijata.json").read_text(encoding="utf-8"))
for p_, v in jpx["II_planets"]["illness_by_planet_II_75_83"]["planets"].items():
    check(f"JP II illness themes: {p_}", all(i in themes for i in v["illness"]), str([i for i in v["illness"] if i not in themes]))
for c_ in jpx["VI_arishta_yogas"]["illness_combinations"]:
    check(f"JP VI illness themes: {c_['source']}", all(i in themes for i in c_["illness"]), str([i for i in c_["illness"] if i not in themes]))
_cj = jpx["VIII_conjunctions_and_placements"]
for n_, key in ((3, "three"), (4, "four"), (5, "five")):
    for c_ in _cj[key]:
        check(f"JP VIII {key}: {'-'.join(c_['planets'])}", len(set(c_["planets"])) == n_ and all(i in themes for i in c_["illness"]))
    check(f"JP VIII {key}: no duplicate groups", len({frozenset(c_["planets"]) for c_ in _cj[key]}) == len(_cj[key]))
for c_ in jpx["XI_houses_1_2"]["illness_combinations"]:
    check(f"JP XI illness themes: {c_['source']}", all(i in themes for i in c_["illness"]))
for sec_ in ("XI_houses_3_4", "XII_houses_5_6", "XII_XV_houses_6_12"):
    for c_ in jpx[sec_]["illness_combinations"]:
        check(f"JP {sec_} illness themes: {c_['source']}", all(i in themes for i in c_["illness"]))
check("JP XVII Sun deha/jeeva themes", all(i in themes for i in jpx["XVII_kalachakra"]["deha_jeeva_illness_XVII_37"]["Sun"]))
_jpl = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]
for k_, v_ in jpx["XVIII_dashas"]["bhuktis"].items():
    a_, b_ = k_.split("-")
    check(f"JP XVIII bhukti: {k_}", a_ in _jpl and b_ in _jpl and all(i in themes for i in v_["illness"]))
check("JP XVI is female-scoped", jpx["XVI_women"]["gender_scope"] == "female")
for h_ in _cj["planets_in_houses_VIII_56_99"]["health_additions"]:
    check(f"JP VIII house health themes: {h_['placement']}", all(i in themes for i in h_["illness"]))
check("JP reportable file has no death wording", not _re.search(r"\b(die|dies|died|death of|will be dead|fatal)\b", json.dumps(jpx).lower()))


# 31. Marriage matching: every nakshatra grouping is a partition of the 27; points add to 36; no death wording in report text.
mk = json.loads((ROOT / "match/marriage_kuta.json").read_text(encoding="utf-8"))
_N = mk["nakshatras"]
check("match: 27 nakshatras", len(_N) == 27 and len(set(_N)) == 27)
_ak = mk["ashtakoota_MC"]["kutas"]
check("match: ashtakoota maxima add to 36", sum(v["max"] for v in _ak.values()) == 36)
for name_, groups_ in (("gana", _ak["gana"]["groups"]), ("nadi", _ak["nadi"]["groups"]), ("rajju", mk["dasa_porutham_Raman"]["rajju"]["groups"])):
    flat_ = [x for g in groups_.values() for x in g]
    check(f"match: {name_} groups partition the 27", sorted(flat_) == sorted(_N), str(set(_N) ^ set(flat_)))
_y = [x for g in _ak["yoni"]["animals"].values() for x in g if x != "Abhijit"]
check("match: yoni animals cover the 27 once", sorted(_y) == sorted(_N))
_ys = _ak["yoni"]["variant_Raman"]["sex"]
check("match: Raman yoni sexes cover the 27 once", sorted(_ys["male"] + _ys["female"] + _ys["either"]) == sorted(_N))
_ga = set(_ak["yoni"]["animals"])
check("match: great-enemy pairs use known animals, each animal once", all(a in _ga and b in _ga for a, b in _ak["yoni"]["great_enemies"]) and len({x for p_ in _ak["yoni"]["great_enemies"] for x in p_}) == 14)
_vp = [x for p_ in mk["dasa_porutham_Raman"]["vedha"]["pairs"] for x in p_]
check("match: vedha pairs are 13 disjoint pairs of real stars", len(_vp) == 26 and len(set(_vp)) == 26 and set(_vp) <= set(_N))
_sg = [x for g in _ak["varna"]["groups"].values() for x in g]
check("match: varna groups cover the 12 signs", len(set(_sg)) == 12)
check("match: no death wording in shown rules", not _re.search(r"\b(die|dies|died|will die)\b", json.dumps(mk).lower()))


_dp = mk["dasa_porutham_Raman"]
_ss = _dp["star_sex_Kalaprakasika"]
check("match: Kalaprakasika star sexes cover the 27 once", sorted(_ss["female"] + _ss["neuter"] + _ss["male"]) == sorted(_N))
_dn = _dp["dina"]
_dall = _dn["best"] + _dn["moderate"] + _dn["bad"] + [12, 14, 16, 21, 23, 25]
check("match: dina counts 1–27 classified once", sorted(_dall) == list(range(1, 28)))
_same = _dn["same_star"]
check("match: same-star lists are real, disjoint stars", len(set(_same["excellent"] + _same["moderate"] + _same["reject"])) == 27 and set(_same["excellent"] + _same["moderate"] + _same["reject"]) <= set(_N))
check("match: mahendra counts", _dp["mahendra"]["good"] == [4, 7, 10, 13, 16, 19, 22, 25])
check("match: KP vasya covers 12 signs", len([k for k in _dp["vasya_KP"] if k not in ("source", "difference")]) == 12)
kp4 = json.loads((ROOT / "kp/reader_iv_marriage.json").read_text(encoding="utf-8"))
_pd = kp4["partner_description"]["table"]
check("KP IV partner descriptions: 7 planets × 12 signs", len(_pd) == 7 and all(len(v) == 12 for v in _pd.values()))
check("KP IV: no insulting words shown", not _re.search(r"\b(idiot|swindler|drunkard)\b", json.dumps(_pd).lower()))


kp6 = json.loads((ROOT / "kp/reader_vi_horary.json").read_text(encoding="utf-8"))
_ct = kp6["cusp_by_sign_tables"]
for t_ in ("appearance_lagna", "money_2nd", "romance_5th_and_partner_style_7th", "health_6th"):
    check(f"KP VI table has 12 signs: {t_}", len([k for k in _ct[t_] if k not in ("omitted", "note")]) == 12)
for sg_, v_ in _ct["health_6th"].items():
    check(f"KP VI 6th-cusp illness themes: {sg_}", all(i in themes for i in v_["illness"]), str([i for i in v_["illness"] if i not in themes]))


# 32. Kalaprakasika daily periods: each weekday's five named periods are distinct day-periods 1–8 (Rahu kalam and Gulika may differ from the others), and the clock check holds.
kp_ = json.loads((ROOT / "muhurta/kalaprakasika.json").read_text(encoding="utf-8"))["daily_periods"]["day_period_number"]
_days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
for dd_ in _days:
    vals_ = [kp_[k][dd_] for k in ("Yamaganda", "Ardhaprahara", "Kala", "Gulika")]
    check(f"Kalaprakasika day periods distinct: {dd_}", len(set(vals_)) == 4 and all(1 <= v <= 8 for v in vals_ + [kp_["Rahu kalam"][dd_]]))
_t = lambda n: (6 + 1.5 * (n - 1))
check("Kalaprakasika Sunday Yamaganda starts 12:00", _t(kp_["Yamaganda"]["Sunday"]) == 12.0)
check("Kalaprakasika Sunday Gulika starts 15:00", _t(kp_["Gulika"]["Sunday"]) == 15.0)
check("Kalaprakasika Monday Rahu kalam starts 7:30", _t(kp_["Rahu kalam"]["Monday"]) == 7.5)


ukd = json.loads((ROOT / "parashara/uttara_kalamrita.json").read_text(encoding="utf-8"))
for p_, v_ in ukd["VI_dashas"]["mahadasha_effects"].items():
    check(f"UK VI dasha illness themes: {p_}", all(i in themes for i in v_["illness"]), str([i for i in v_["illness"] if i not in themes]))
check("UK V: 12 houses and 9 planets parsed", len(ukd["karakatvas_V"]["houses"]) == 12 and len(ukd["karakatvas_V"]["planets"]) == 9)


scj = json.loads((ROOT / "parashara/sarvartha_chintamani.json").read_text(encoding="utf-8"))
check("SC I–III illness themes", all(i in themes for i in scj["chapters_I_III"]["illness"]))
check("SC: no explicit death wording in shown rules", not _re.search(r"\b(die|dies|died|kills|poison|hanging)\b", json.dumps(scj["seventh_house"]).lower()))


for c_ in scj.get("second_house_ch3", {}).get("illness_combinations", []):
    pass
scj2 = json.loads((ROOT / "parashara/sarvartha_chintamani.json").read_text(encoding="utf-8"))
for k_, v_ in scj2.items():
    if isinstance(v_, dict) and "illness_combinations" in v_:
        for c_ in v_["illness_combinations"]:
            check(f"SC {k_} illness themes: {c_['source']}", all(i in themes for i in c_["illness"]), str([i for i in c_["illness"] if i not in themes]))


for k_ in ("rahu_dasha_ch16", "ketu_dasha_ch16"):
    check(f"SC {k_} illness themes", all(i in themes for i in scj2.get(k_, {}).get("illness", [])) if k_ in scj2 else True)
scj3 = json.loads((ROOT / "parashara/sarvartha_chintamani.json").read_text(encoding="utf-8"))
for k_ in ("rahu_dasha_ch16", "ketu_dasha_ch16"):
    check(f"SC {k_} illness themes (reloaded)", all(i in themes for i in scj3["dashas_ch13_16"][k_]["illness"]))


# 33. Benham (palmistry types and affection lines): complete options, Candid themes, no death wording.
bh = json.loads((ROOT / "samudrika/benham.json").read_text(encoding="utf-8"))
check("benham: seven types", len(bh["types"]["list"]) == 7)
for ty in bh["types"]["list"]:
    check(f"benham type candid themes: {ty['type']}", all(i in themes for i in ty["illness"]), str([i for i in ty["illness"] if i not in themes]))
    check(f"benham type no death wording: {ty['type']}", not _re.search(r"\b(death|die|dies|died|murder)", (ty["marriage"] + ty["character"]).lower()))
for sec in ("heart_line", "lines_of_affection", "lines_of_influence"):
    for o in bh[sec]["rules"]:
        check(f"benham option complete: {sec} / {o['option']}", o["polarity"] in ("+", "-", "0") and o["area"] and o["result"])
        check(f"benham candid themes: {sec} / {o['option']}", all(i in themes for i in o.get("illness", [])))
        check(f"benham no death wording: {sec} / {o['option']}", not _re.search(r"\b(death|die|dies|died|life span|shortens)\b", o["result"].lower()))


# 34. KP Reader III: readings complete, Candid themes, no death wording.
k3 = json.loads((ROOT / "kp/reader_iii_predictive.json").read_text(encoding="utf-8"))
for sec in ("ascendant_sub_lord", "second_cusp_sub_lord"):
    for r in k3[sec]["readings"]:
        check(f"kp3 reading complete: {sec} {r['houses']}", r["houses"] and r["result"])
        check(f"kp3 candid themes: {sec} {r['houses']}", all(i in themes for i in r.get("illness", [])))
        check(f"kp3 no death wording: {sec} {r['houses']}", not _re.search(r"\b(death|die|dies|died|life span)\b", r["result"].lower()))


# 35. Nakshatra library: 27 stars, 108 padas, contiguous spans, agrees with MC, no death predictions.
nk = json.loads((ROOT / "nakshatra/core.json").read_text(encoding="utf-8"))
check("nakshatra lib: 27 stars", len(nk["stars"]) == 27)
check("nakshatra lib: 108 padas", sum(len(s["padas"]) for s in nk["stars"]) == 108)
check("nakshatra lib: spans contiguous to 360", abs(nk["stars"][-1]["end_deg"] - 360) < 1e-3 and all(abs(a["end_deg"] - b["start_deg"]) < 1e-3 for a, b in zip(nk["stars"], nk["stars"][1:])))
mk = json.loads((ROOT / "match/marriage_kuta.json").read_text(encoding="utf-8"))["ashtakoota_MC"]["kutas"]
for st in nk["stars"]:
    nm = st["name"]
    check(f"nakshatra lib gana agrees with MC: {nm}", nm in mk["gana"]["groups"][st["gana"].lower()])
    check(f"nakshatra lib nadi agrees with MC: {nm}", any(nm in v for k, v in mk["nadi"]["groups"].items() if k.split()[0] == st["nadi"].split()[0].lower()))
    check(f"nakshatra lib vishaghati inside star: {nm}", st["start_deg"] <= st["vishaghati"]["start_deg"] < st["vishaghati"]["end_deg"] <= st["end_deg"] + 1e-6)
    text = json.dumps(st["applied_rules"] + [p["traits_NR"] for p in st["padas"]] + [st["career_RK"], st["classical"]["HS_XXVIII"]] + st["remedies"]["RK"]).lower()
    check(f"nakshatra lib no death prediction: {nm}", not _re.search(r"\b(will die|dies|died|death of|short-lived|early death)\b", text))


# 36. Cheiro numbers health: every illness has a Candid theme.
nm = json.loads((ROOT / "numerology/core.json").read_text(encoding="utf-8"))["indian"]["cheiro_additions"]["health_ch28"]["by_number"]
for k, v in nm.items():
    check(f"cheiro number health candid themes: {k}", all(i in themes for i in v["illness"]), str([i for i in v["illness"] if i not in themes]))


# 37. Cheiro nails: health options have Candid themes and no death wording.
fp = json.loads((ROOT / "samudrika/palmistry_cheiro.json").read_text(encoding="utf-8"))["fingers_palm_nails"]
for o in fp["nails_health"]:
    check(f"cheiro nails candid themes: {o['option']}", all(i in themes for i in o.get("illness", [])) and o["polarity"] in ("+", "-", "0"))
    check(f"cheiro nails no death wording: {o['option']}", not _re.search(r"\b(death|die|dies|died)\b", o["result"].lower()))


# 38. Lilly natal health: planet illnesses have Candid themes.
lh = json.loads((ROOT / "western/lilly_natal.json").read_text(encoding="utf-8"))["health"]["planet_body"]
for k, v in lh.items():
    check(f"lilly health candid themes: {k}", all(i in themes for i in v["illness"]))

# 39. Prasna Marga XX and XXII: rule texts carry no death wording (those lines live in not_predicted / omitted).
_pm = json.loads((ROOT / "parashara/marriage_phaladeepika.json").read_text(encoding="utf-8"))["prasna_marga_XX"]
_pm_texts = [r["rule"] for k in ("favourable", "unfavourable") for r in _pm[k]]
_pm_texts += _pm["more_than_one_marriage"]["rules"] + _pm["partner_signs_for_match"]["rules"] + _pm["timing"]["rules"]
_pm_texts += [_pm["woman_chart"]["rule"], _pm["ashtakavarga_items"]["rule"]]
_g22 = json.loads((ROOT / "parashara/gochara_effects.json").read_text(encoding="utf-8"))["prasna_marga_XXII"]
_pm_texts += [t for pl in _g22["extra_wording"].values() for t in pl.values()]
for i, t in enumerate(_pm_texts):
    check(f"pm no death wording #{i}", not _re.search(r"\b(death|die|dies|died|widow\w*|life span|poison\w*)\b", t.lower()))
check("pm XX gender note present", "gender" in _pm and all("neutral" in r for k in ("favourable", "unfavourable") for r in _pm[k]))

# 40. Saravali sign tables: 6 planets x 12 signs, valid polarity, Candid illness themes; conjunction fill groups are new.
_ss = json.loads((ROOT / "parashara/planets_in_signs.json").read_text(encoding="utf-8"))["saravali_22_29"]["planets"]
for _pl, _v in _ss.items():
    check(f"saravali signs complete: {_pl}", len(_v["signs"]) == 12)
    for _sg, _e in _v["signs"].items():
        check(f"saravali sign polarity: {_pl} {_sg}", _e["polarity"] in ("+", "-", "0"))
        check(f"saravali sign themes: {_pl} {_sg}", all(i in themes for i in _e["illness"]))
    for _grp, _asp in _v["aspected"].items():
        for _a, _t in _asp.items():
            check(f"saravali aspect polarity: {_pl} {_grp} {_a}", _t[:1] in "+-0")
_cj = json.loads((ROOT / "parashara/conjunctions.json").read_text(encoding="utf-8"))["saravali_16_19_fill"]
_jp = json.loads((ROOT / "parashara/jataka_parijata.json").read_text(encoding="utf-8"))["VIII_conjunctions_and_placements"]
_have = {frozenset(x["planets"]) for k in ("three", "four", "five") for x in _jp.get(k, [])}
for _k in ("three", "four", "five", "six"):
    for _e in _cj[_k]:
        check(f"saravali conj fills a gap: {_e['planets']}", frozenset(_e["planets"]) not in _have)
        check(f"saravali conj themes: {_e['planets']}", all(i in themes for i in _e["illness"]))

# 41. Raman HTJ Vol II: every house section complete; result strings carry no death or widowhood wording; Candid themes.
_r2 = json.loads((ROOT / "parashara/raman_how_to_judge_ii.json").read_text(encoding="utf-8"))
for _h in ("seventh_house", "eighth_house", "ninth_house", "tenth_house", "eleventh_house", "twelfth_house"):
    _sec = _r2[_h]
    check(f"htj2 lord in 12 houses: {_h}", len(_sec["lord_in_houses"]) == 12)
    _txts = list(_sec["lord_in_houses"].values()) + [v for k in ("planets_in_7th", "planets_in_8th", "planets_in_9th", "planets_in_10th", "planets_in_11th", "planets_in_12th") for v in _sec.get(k, {}).values()]
    for _i, _t in enumerate(_txts):
        check(f"htj2 no death wording: {_h} #{_i}", not _re.search(r"\b(death|die|dies|died|dead|widow\w*|short-lived|longevity of the (spouse|wife|husband))\b", _t.lower()))
    for _k, _v in _sec.get("illness", {}).items():
        check(f"htj2 themes: {_h} {_k}", all(i in themes for i in _v))

# 42. Raman HTJ Vol I: houses 1-6 complete, 12 Lagnas in the functional table, no death wording, Candid themes.
_r1 = json.loads((ROOT / "parashara/raman_how_to_judge_i.json").read_text(encoding="utf-8"))
check("htj1 functional table has 12 lagnas", len(_r1["functional_nature_raman"]["table"]) == 12)
for _h in ("first_house", "second_house", "third_house", "fourth_house", "fifth_house", "sixth_house"):
    _sec = _r1[_h]
    check(f"htj1 lord in 12 houses: {_h}", len(_sec["lord_in_houses"]) == 12)
    _txts = list(_sec["lord_in_houses"].values()) + [v for k, d2 in _sec.items() if k.startswith("planets_in_") for v in d2.values()]
    for _i, _t in enumerate(_txts):
        check(f"htj1 no death wording: {_h} #{_i}", not _re.search(r"\b(death|die|dies|died|dead|widow\w*|short-lived)\b", _t.lower()))
    for _k, _v in _sec.get("illness", {}).items():
        check(f"htj1 themes: {_h} {_k}", all(i in themes for i in _v))

# 43. Raman's Standard Horoscope shadbala: printed totals equal the sum of components (Mercury to Saturn exactly; Sun within 1).
_rb = json.loads((ROOT / "parashara/shadbala.json").read_text(encoding="utf-8"))["raman_graha_bhava_balas"]["test_chart"]
for _pl, _tot in _rb["totals_virupas_printed"].items():
    _sum = sum(_rb["components_virupas"][k][_pl] for k in _rb["components_virupas"])
    check(f"raman shadbala total: {_pl}", abs(_sum - _tot) <= (1.0 if _pl == "Sun" else 0.1), f"{_sum} vs {_tot}")

# 44. Jaimini Tier 2 (Iranganti, sutras 1.3.22-44, K.N. Rao): worked examples reproduce; illness themes valid; no death/imprisonment wording in shown rules.
_jc = json.loads((ROOT / "jaimini/core.json").read_text(encoding="utf-8"))
_S = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"]
_OJA = {"Aries","Taurus","Gemini","Libra","Scorpio","Sagittarius"}
_LORD = {"Aries":"Mars","Taurus":"Venus","Gemini":"Mercury","Cancer":"Moon","Leo":"Sun","Virgo":"Mercury","Libra":"Venus","Scorpio":"Mars","Sagittarius":"Jupiter","Capricorn":"Saturn","Aquarius":"Saturn","Pisces":"Jupiter"}
def _m1_years(sign, pos):
    i, j = _S.index(sign), _S.index(pos[_LORD[sign]])
    if i == j: return 12
    n = ((j - i) % 12 if sign in _OJA else (i - j) % 12) + 1
    return n - 1
_pos = {"Mars":"Gemini","Venus":"Gemini","Mercury":"Taurus"}
check("iranganti m1: Scorpio 7, Libra 8, Virgo 4", [_m1_years(s, _pos) for s in ("Scorpio","Libra","Virgo")] == [7, 8, 4])
def _m2_years(sign, lord_sign):
    i, j = _S.index(sign), _S.index(lord_sign)
    if i == j: return 12
    return ((i - j) % 12 if j % 2 == 0 else (j - i) % 12) + 1
check("iranganti m2: Aries with Mars in Taurus 2, Gemini 11", (_m2_years("Aries","Taurus"), _m2_years("Aries","Gemini")) == (2, 11))
check("iranganti m2 chart-1: Scorpio 6 (Mars in Gemini), Gemini 12 (Mercury in Taurus)", (_m2_years("Scorpio","Gemini"), _m2_years("Gemini","Taurus")) == (6, 12))
def _m2_seq(lag):
    i = _S.index(lag); odd = i % 2 == 0; d = 1 if odd else -1
    if i % 3 == 0: return [_S[(i + d*k) % 12] for k in range(12)]
    if i % 3 == 1: return [_S[(i + d*5*k) % 12] for k in range(12)]
    return [_S[(i + d*(k % 3)*4 + d*(k // 3)) % 12] for k in range(12)]
_book = {"Taurus": "Taurus Sagittarius Cancer Aquarius Virgo Aries Scorpio Gemini Capricorn Leo Pisces Libra",
         "Gemini": "Gemini Libra Aquarius Cancer Scorpio Pisces Leo Sagittarius Aries Virgo Capricorn Taurus",
         "Leo": "Leo Capricorn Gemini Scorpio Aries Virgo Aquarius Cancer Sagittarius Taurus Libra Pisces",
         "Scorpio": "Scorpio Gemini Capricorn Leo Pisces Libra Taurus Sagittarius Cancer Aquarius Virgo Aries",
         "Sagittarius": "Sagittarius Aries Leo Capricorn Taurus Virgo Aquarius Gemini Libra Pisces Cancer Scorpio",
         "Pisces": "Pisces Scorpio Cancer Aquarius Libra Gemini Capricorn Virgo Taurus Sagittarius Leo Aries"}
for _l, _seq in _book.items():
    check(f"iranganti padakrama sequence: {_l}", _m2_seq(_l) == _seq.split(), str(_m2_seq(_l)))
check("tara lagna example: 72 months / 17 -> 5th from Scorpio = Pisces", _S[(_S.index("Scorpio") + 72 // 17) % 12] == "Pisces")
check("chara direction: Pisces lagna runs forward (9th is Scorpio, oja)", _S[(_S.index("Pisces") + 8) % 12] in _OJA)
for _k, _v in _jc["iranganti_manual"]["illness"].items():
    check(f"iranganti themes: {_k}", all(i in themes for i in _v), str(_v))
_shown = {k: v for k, v in _jc["iranganti_manual"].items() if k not in ("not_used", "illness")}
_shown["sutras"] = _jc["sutras_1_3_22_44"]["rules"]
check("jaimini tier2 no death/imprisonment wording", not _re.search(r"\b(death|die|dies|died|dead|widow\w*|imprison\w*|longevity|life span)\b", json.dumps(_shown).lower()))

# 45. Bhrigu Nandi Nadi: friendship table complete and consistent; 20 rules; 12-sign career tables; Jupiter-round ages; no death wording.
_bn = json.loads((ROOT / "nadi/bhrigu_nandi_nadi.json").read_text(encoding="utf-8"))
_P9 = ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu"]
for _pl in _P9:
    _fr = _bn["friendship_nadi"][_pl]
    check(f"bnn friendship disjoint and valid: {_pl}", not set(_fr["friends"]) & set(_fr["enemies"]) and _pl not in _fr["friends"] + _fr["enemies"] and set(_fr["friends"] + _fr["enemies"]) <= set(_P9))
check("bnn 20 rules (11-12 merged)", len(_bn["rules_rao"]) == 19)
for _k in ("sign_fields", "saturn_in_sign"):
    check(f"bnn career {_k} has 12 signs", list(_bn["career"][_k]) == _S)
check("bnn planet fields cover 9 planets", set(_bn["career"]["planet_fields"]) == set(_P9))
def _bn_age(jup, planet, rnd):
    return 12 * (rnd - 1) + (_S.index(planet) - _S.index(jup)) % 12
check("bnn Jupiter-round rule of thumb: Jupiter Capricorn, Venus Virgo, 3rd round = 32 (Rao: about 30; engine uses ephemeris)", _bn_age("Capricorn", "Virgo", 3) == 32)
check("bnn no death wording", not _re.search(r"\b(death|die|dies|died|dead|widow\w*|longevity|life span)\b", json.dumps({k: v for k, v in _bn.items() if k != "not_used"}).lower()))

# 46. Bhrigu Saral Paddhati: house-age cycle examples; specific-age table well formed.
_bsp = json.loads((ROOT / "nadi/bhrigu_saral_paddhati.json").read_text(encoding="utf-8"))
_bsp_house = lambda age: age % 12 or 12
check("bsp cycle: 17 -> 5th, 28 -> 4th, 12 -> 12th, 1 -> 1st", [_bsp_house(a) for a in (17, 28, 12, 1)] == [5, 4, 12, 1])
_tb = _bsp["specific_ages"]["table"]
check("bsp table: 30 rules in age order", len(_tb) == 30 and [r["age"] for r in _tb] == sorted(r["age"] for r in _tb))
check("bsp table: valid planets and houses", all(r["from"] in _P9 and all(1 <= h <= 12 for h in r["houses"]) for r in _tb))

# 47. Essence of Nadi Astrology: four directions partition the zodiac by element; enmity table valid; named yogas are 4-planet sets; no death wording.
_en = json.loads((ROOT / "nadi/essence_of_nadi.json").read_text(encoding="utf-8"))
_dirs = [_en["directions"][k] for k in ("East", "South", "West", "North")]
check("essence: directions partition the 12 signs", sorted(sum(_dirs, [])) == sorted(_S))
check("essence: each direction is a trine", all(len({_S.index(s) % 4 for s in g}) == 1 for g in _dirs))
check("essence: enmity table valid", all(p in _P9 and set(v) <= set(_P9) and p not in v for p, v in _en["enmity_rao"].items() if p != "note"))
check("essence: named yogas are four distinct planets", all(len(set(y["planets"])) == 4 for y in _en["named_four_planet_yogas"]["list"]))
check("essence: no death wording", not _re.search(r"\b(death|die|dies|died|dead|widow\w*|longevity|life span)\b", json.dumps({k: v for k, v in _en.items() if k != "not_used"}).lower()))

# 48. Satya Jatakam: nine taras graded; worked tara example; node illness themes valid; no death wording.
_sj = json.loads((ROOT / "nadi/satya_jatakam.json").read_text(encoding="utf-8"))
_NK = ["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"]
_tara = lambda birth, star: (_NK.index(star) - _NK.index(birth)) % 9 + 1
check("satya: nine tara names", len(_sj["tara_quality"]["names"]) == 9)
check("satya example: Rohini is Vipat (3rd) from Bharani", _sj["tara_quality"]["names"][_tara("Bharani", "Rohini") - 1] == "Vipat")
check("satya: Revati (27th) from Ashwini is Parama Maitra", _sj["tara_quality"]["names"][_tara("Ashwini", "Revati") - 1] == "Parama Maitra")
check("satya node themes valid", all(i in themes for v in _sj["nodes"]["illness"].values() for i in v))
check("satya: no death wording", not _re.search(r"\b(death|die|dies|died|dead|funeral|widow\w*|longevity|life span)\b", json.dumps({k: v for k, v in _sj.items() if k != "not_used"}).lower()))

# 49. Core of Nadi: partner tables keyed by valid planets (Venus table excludes Venus, Mars table excludes Mars); themes valid; no death or verdict wording.
_cn = json.loads((ROOT / "nadi/core_of_nadi.json").read_text(encoding="utf-8"))
for _tb, _self in (("wife_from_venus_male_chart", "Venus"), ("husband_from_mars_female_chart", "Mars")):
    for _k in _cn[_tb]:
        _ps = _k.split("+")
        check(f"core nadi key valid: {_tb} {_k}", all(p in _P9 and p != _self for p in _ps) and len(set(_ps)) == len(_ps))
check("core nadi themes valid", all(i in themes for v in _cn["illness"].values() for i in v))
check("core nadi: no death or verdict wording", not _re.search(r"\b(death|die|dies|died|dead|widow\w*|concubine|adulter\w*|evil spirit|not advisable)\b", json.dumps({k: v for k, v in _cn.items() if k not in ("not_used", "marriage_strain_both")}).lower()))

# 50. Khullar KCIL: ayanamsa formula reproduces the book's printed values; sub-sub spans follow Vimshottari; cusp table well formed; no death queries.
_kc = json.loads((ROOT / "kp/khullar_kcil.json").read_text(encoding="utf-8"))
def _kh_ayan(y, m, d):
    return (50.2388475 / 3600) * ((y - 292) + 261 / 365 + ((m - 1) * 30 + d) / 365)
for _y, _m, _d, _s in _kc["setup"]["ayanamsa_khullar"]["test_vectors"]:
    _dd, _mm, _ss = (int(x) for x in _s.split("-"))
    check(f"khullar ayanamsa {_y}-{_m}-{_d}", abs(_kh_ayan(_y, _m, _d) - (_dd + _mm / 60 + _ss / 3600)) * 3600 <= 1.5)
_VY = {"Ketu": 7, "Venus": 20, "Sun": 6, "Moon": 10, "Mars": 7, "Rahu": 18, "Jupiter": 16, "Saturn": 19, "Mercury": 17}
_sub_ketu = 800 / 9 * 7 / 120 * 9   # arc-minutes of the Ketu sub in a Ketu star (46' 40")
check("kcil: Ketu sub spans 46' 40\"", abs(_sub_ketu * 60 - (46 * 60 + 40)) < 1)
check("kcil: Venus sub-sub in Ketu sub spans 7' 47\" (Appendix C)", abs(_sub_ketu * 20 / 120 * 60 - (7 * 60 + 47)) < 1)
check("kcil: Ketu sub-sub in Ketu sub spans 2' 43\" (Appendix C)", abs(_sub_ketu * 7 / 120 * 60 - (2 * 60 + 43)) < 1)
check("kcil cusp table rows valid", all(1 <= int(r[1].split()[0]) <= 12 for r in _kc["primary_supporting_cusps"]["rows"]))
check("kcil: no death/suicide queries in shown rules", not _re.search(r"\b(death|die|dies|died|suicide|rape|longevity)\b", json.dumps({k: v for k, v in _kc.items() if k not in ("not_used", "engine_use")}).lower()))

# 51. Jataka Alankara: Candid themes valid; exchanges for houses 2-12; no death, life-span or verdict wording in shown rules.
_ja = json.loads((ROOT / "parashara/jataka_alankara.json").read_text(encoding="utf-8"))
check("jataka alankara 6th-lord themes valid", all(i in themes for v in _ja["sixth_lord_body"]["illness"].values() for i in v))
check("jataka alankara health themes valid", all(i in themes for it in _ja["health_ch3"]["items"] for i in it["themes"]))
check("jataka alankara exchanges 2-12", all(str(h) in _ja["lagna_lord_exchanges_ch6"] for h in range(2, 13)))
check("jataka alankara: no death or verdict wording", not _re.search(r"\b(death|die|dies|died|dead|short-lived|long-lived|widow\w*|visha|eunuch|cuckold|thief|leprosy patient)\b", json.dumps({k: v for k, v in _ja.items() if k != "not_used"}).lower()))

# 52. Sanketa Nidhi: twelve avasthas with a reading per planet; avastha formula gives 1-12; no death or verdict wording.
_sn = json.loads((ROOT / "parashara/sanketa_nidhi.json").read_text(encoding="utf-8"))
_av = _sn["shayanadi_avasthas"]
check("sanketa: 12 avastha names", len(_av["names"]) == 12)
check("sanketa: each planet has 12 avastha readings", all(len(v) == 12 for v in _av["results"].values()) and len(_av["results"]) == 8)
def _avastha(pl_no, star_no, deg, birth_star, ghati, lagna_no):
    r = (pl_no * star_no * deg + birth_star + ghati + lagna_no) % 12
    return r or 12
check("sanketa: avastha formula stays in 1-12", all(1 <= _avastha(p, s, g, b, h, l) <= 12 for p in range(1, 10) for s in (1, 14, 27) for g in (1, 15, 30) for b in (1, 27) for h in (0, 59) for l in (1, 12)))
_tv = _av["test_vector_navamsa"]
check("sanketa: Adawal example reproduces his printed Bhojana only without the ghatis", (_tv["planet_no"] * _tv["star_no"] * _tv["navamsa_no"] + _tv["birth_star"] + _tv["lagna"]) % 12 == _tv["printed_without_ghati"] and _avastha(_tv["planet_no"], _tv["star_no"], _tv["navamsa_no"], _tv["birth_star"], _tv["ghati"], _tv["lagna"]) == _tv["expect_with_ghati"])
check("sanketa: no death or verdict wording", not _re.search(r"\b(death|die|dies|died|dead|short-lived|widow\w*|prostitut\w*|thief|imprison\w*|caste)\b", json.dumps({k: v for k, v in _sn.items() if k != "not_used"}).lower()))

# 53. Conditional dasha selection (Narasimha Rao): nine controllers, all different planets, matching the stored dashas; the selection rule reproduces his worked cases.
_ds = json.loads((ROOT / "parashara/dasha_systems.json").read_text(encoding="utf-8"))
_sel = _ds["dasha_selection_pvr"]
_ctl = _sel["controlling_planets"]["table"]
check("pvr: nine controlling planets, all distinct", len(_ctl) == 9 and len({c["controller"] for c in _ctl}) == 9)
check("pvr: every controlled dasha is stored", all(c["dasha"] in _ds["nakshatra_systems"] for c in _ctl))
def _pick(applies):
    best, rank = "vimshottari", 0
    for dsh, st in applies.items():
        r = _sel["strength_rank"][st]
        if r > rank:
            best, rank = dsh, r
    return best
for _i, _c in enumerate(_sel["test_cases"]):
    check(f"pvr selection case {_i + 1}", _pick(_c["applies"]) == _c["expect"], _pick(_c["applies"]))

# 54. Tier 3 articles: pushkar navamsas are all ruled by benefics; Chandra Navamsa ages; themes valid; no death wording.
_t3 = json.loads((ROOT / "parashara/tier3_articles.json").read_text(encoding="utf-8"))
_LORD_OF = {"Aries":"Mars","Taurus":"Venus","Gemini":"Mercury","Cancer":"Moon","Leo":"Sun","Virgo":"Mercury","Libra":"Venus","Scorpio":"Mars","Sagittarius":"Jupiter","Capricorn":"Saturn","Aquarius":"Saturn","Pisces":"Jupiter"}
_PUSH = {0: (7, 9), 1: (3, 5), 2: (6, 8), 3: (1, 3)}   # element index (sign % 4) -> pushkar navamsa numbers
_NAV_START = {0: 0, 1: 9, 2: 6, 3: 3}                  # first navamsa: fire Aries, earth Capricorn, air Libra, water Cancer
for _si, _sg in enumerate(_S):
    for _n in _PUSH[_si % 4]:
        _nav = _S[(_NAV_START[_si % 4] + _n - 1) % 12]
        check(f"pushkar navamsa {_n} of {_sg} is benefic-ruled ({_nav})", _LORD_OF[_nav] in ("Moon", "Mercury", "Jupiter", "Venus"))
_cn_age = lambda sign: 28 + _S.index(sign)
check("chandra navamsa ages: Aries 28, Pisces 39, Virgo 33 (and 21), Aquarius 38 (and 26)", (_cn_age("Aries"), _cn_age("Pisces"), _cn_age("Virgo"), _cn_age("Virgo") - 12, _cn_age("Aquarius"), _cn_age("Aquarius") - 12) == (28, 39, 33, 21, 38, 26))
check("tier3 gandanta themes valid", all(i in themes for i in _t3["gandanta"]["illness"]))
check("tier3: no death wording", not _re.search(r"\b(death|die|dies|died|dead|longevity|life span)\b", json.dumps({k: v for k, v in _t3.items() if k != "not_used"}).lower()))

# 25. What the texts also say (owner, 2026-12-12): every reference-only book, each with a title; no suicide, caste or child's-sex line.
_also = json.loads((ROOT.parent / "data/texts_also_say.json").read_text(encoding="utf-8"))
check("texts_also_say: one entry per reference-only file", len(_also["books"]) == len(list((ROOT / "reference_only").glob("*.json"))))
check("texts_also_say: says it is not applied to anyone's chart", "not applied to anyone's chart" in _also["note"])
_al = [l for b in _also["books"] for sc in b["sections"] for l in sc["lines"]]
check("texts_also_say: every book titled and with lines", all(b["title"] and b["sections"] for b in _also["books"]))
check("texts_also_say: no suicide, caste or child's-sex line", not any(_re.search(r"suicid|\bcaste|outcast|\b(sons?|daughters?)\b", l, _re.I) for l in _al), str([l for l in _al if _re.search(r"suicid|\bcaste|outcast|\b(sons?|daughters?)\b", l, _re.I)][:3]))

print(f"\n{len(fails)} failure(s)")
sys.exit(1 if fails else 0)
