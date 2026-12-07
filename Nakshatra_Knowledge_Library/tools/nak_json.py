"""Build prophecy/rules/nakshatra/core.json from the same data as the Markdown library.

Usage: python3 -I Nakshatra_Knowledge_Library/tools/nak_json.py prophecy/rules/nakshatra/core.json
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import nak_data as D
import nak_render as R  # reuses the degree, pada and vishaghati maths

OUT = sys.argv[1]


def degrees(x):
    return round(x, 4)


stars = []
for i, name in enumerate(D.NAMES):
    lord = D.LORDS[i % 9]
    yoni, sex = D.YONI[name]
    padas = []
    for (p, span, nav, flags), trait in zip(R.pada_rows(i), D.NR[name][1]):
        padas.append({
            "pada": p,
            "start_deg": degrees(i * R.SPAN + (p - 1) * R.SPAN / 4),
            "end_deg": degrees(i * R.SPAN + p * R.SPAN / 4),
            "navamsa": nav,
            "flags": [] if flags == "–" else flags.split("; "),
            "traits_NR": trait.replace("X (family-loss line not reproduced)", "(family-loss line not reproduced)"),
            "has_verdict": "!" in trait,
        })
    n = D.VISHA[name]
    stars.append({
        "n": i + 1,
        "name": name,
        "start_deg": degrees(i * R.SPAN),
        "end_deg": degrees((i + 1) * R.SPAN),
        "lord": lord,
        "deity_BS": D.DEITY_BS[i],
        "symbol": D.SYMBOL[i],
        "gana": D.GANA[name],
        "yoni": {"animal": yoni, "sex": "male" if sex == "M" else "female", "hostile": D.YONI_ENEMY.get(yoni, "")},
        "nadi": D.NADI[name],
        "tatva_NR": D.tatva(i),
        "guna_NR": D.GUNA_BY_LORD[lord],
        "dosha_RK": D.DOSHA[i],
        "activity_class_BS": D.CLASS[name],
        "vishaghati": {"start_ghati": n, "ghatis": 4,
                       "start_deg": degrees(i * R.SPAN + (n - 1) * R.SPAN / 60),
                       "end_deg": degrees(i * R.SPAN + (n + 3) * R.SPAN / 60),
                       "source": "Phaladeepika via RK; confirmed by Muhurta Chintamani I.48-49 (Kashyapa)"},
        "dignity": D.EXALT.get(name, ""),
        "bs_ci_class": D.BS_CLASS.get(name, "Good"),
        "classical": {
            "BJ_XVI_Iyer_1885": "A person born when the Moon passes through the asterism of %s %s" % (name, D.BJ[name]),
            "BJ_is_verdict": name in D.BJ_VERDICT,
            "BS_CI": D.BS.get(name, "pages missing in the scan; the translator says the chapter repeats BJ XVI"),
            "HS_XXVIII": D.HS[name],
            "HS_has_verdict": "!" in D.HS[name],
            "NR": D.NR[name][0],
            "DV": D.DV[name],
            "condition": "Full effect only when the Moon is strong (BJ XVI note).",
        },
        "applied_rules": D.APPLIED[name],
        "career_RK": D.PROF[name],
        "remedies": {
            "deity": "Worship of %s, especially when the Moon transits %s (BS XCVIII-XCIX)." % (D.DEITY_BS[i], name),
            "RK": [r for r in D.REM[name] if r],
            "policy": "Shown only if the visitor opts in; gem advice always carries a caution.",
        },
        "padas": padas,
    })

out = {
    "title": "Nakshatra (Janma Nakshatra) library: the 27 stars - attributes, classical results, applied rules, padas, remedies",
    "status": "text-verified",
    "generated_from": "Nakshatra_Knowledge_Library/tools/nak_data.py (do not edit by hand; rebuild with tools/nak_json.py)",
    "readable_version": "Nakshatra_Knowledge_Library/compiled_knowledge/ (00 master principles, 01-04 stars)",
    "sources": {
        "BJ": "Brihat Jataka XVI, tr. N. Chidambaram Iyer (1885) - quoted",
        "BS": "Brihat Samhita XCVIII, XCIX, CI, tr. Sastri & Bhat (1946) - paraphrased",
        "RK": "Raj Kumar, Role of Nakshatra in Astrology (2013) - paraphrased",
        "HS": "Hora Sara of Prithuyasas XXVIII, tr. V. Subrahmanya Sastri (1949) - paraphrased; " + D.HS_NOTE,
        "NR": "N.V.R.A. Raja, Significance of Nakshatras (Stellar) in Jyothisha - paraphrased",
        "DV": "Deepak Vishwanathan, Secrets of Nakshatras (2016) - paraphrased",
        "MC": "Muhurta Chintamani VI (gana, yoni, nadi) - match/marriage_kuta.json",
    },
    "use": "SLOW 'Strength' and 'Low' (birth-star nature, pada, career signature, sensitive degrees), 'Opportunity' (activity class of transit stars), the marriage match (gana, yoni, nadi; verdicts only as risk factors) and remedies (opt-in).",
    "policy": "No death, lifespan or family-loss predictions are reproduced. BJ moral and sexual verdicts (BJ_is_verdict) and NR pada traits marked with ! (has_verdict) are reference-only, or risk factors in a marriage match, never verdicts on a visitor.",
    "guna_note": "guna_NR is Raja's fixed guna per star lord; for dasha judgment the engine uses Meena's planet-dependent table (nadi/meena_stellar.json).",
    "stars": stars,
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(out, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(OUT, len(stars), sum(len(s["padas"]) for s in stars))
