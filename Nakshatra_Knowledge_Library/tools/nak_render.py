import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import nak_data as D

SIGNS = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"]
SIGN_LORD = ["Mars","Venus","Mercury","Moon","Sun","Mercury","Venus","Mars","Jupiter","Saturn","Saturn","Jupiter"]
ELEM = ["fire","earth","air","water"]
PUSHKAR_NAV = {"fire":(7,9),"earth":(3,5),"air":(6,8),"water":(1,3)}
PUSHKAR_BHAGA = {"fire":21,"earth":14,"air":24,"water":7}
SPAN = 40/3  # 13 deg 20 min

def fmt(x):
    x = round(x*60)  # minutes, total
    s, r = divmod(x, 30*60)
    d, m = divmod(r, 60)
    if s == 12: s = 0
    return f"{d}°{m:02d}′ {SIGNS[s]}"

def pada_rows(i):
    rows = []
    for p in range(1,5):
        a = i*SPAN + (p-1)*SPAN/4
        b = a + SPAN/4
        idx = i*4 + p
        nav = (idx-1) % 12
        rasi = int(a // 30)
        flags = []
        if nav == rasi: flags.append("vargottama")
        k = (idx-1) % 9 + 1
        if k in PUSHKAR_NAV[ELEM[rasi % 4]]: flags.append("Pushkar navamsha (RK ch.6 §7.1: strongly benefic)")
        if (i in (8,17,26) and p == 4) or (i in (0,9,18) and p == 1): flags.append("gandanta junction (RK ch.1 §3.3)")
        rows.append((p, f"{fmt(a)} – {fmt(b)}", f"{SIGNS[nav]} ({SIGN_LORD[nav]})", "; ".join(flags) or "–"))
    return rows

def visha(i, name):
    n = D.VISHA[name]
    a = i*SPAN + (n-1)*SPAN/60
    b = a + 4*SPAN/60
    return f"ghatis {n}–{n+3} of the star ≈ {fmt(a)} – {fmt(b)} of the Moon's path"

def pushkar_bhaga(i):
    out = []
    for s in range(12):
        deg = s*30 + PUSHKAR_BHAGA[ELEM[s % 4]] - 0.5
        if i*SPAN <= deg < (i+1)*SPAN:
            n=PUSHKAR_BHAGA[ELEM[s%4]]; out.append(f"Pushkar bhaga: the {n}{'st' if n%10==1 and n!=11 else 'th'} degree of {SIGNS[s]} ({n-1}°–{n}°) (RK ch.6 §7.2)")
    return out

def section(i):
    name = D.NAMES[i]
    lord = D.LORDS[i % 9]
    a, b = i*SPAN, (i+1)*SPAN
    yoni, sex = D.YONI[name]
    enemy = D.YONI_ENEMY.get(yoni, "")
    L = []
    L.append(f"## {i+1}. {name}\n")
    L.append(f"*{fmt(a)} – {fmt(b)}*\n")
    L.append("### 1. Technical attributes\n")
    L.append("| Attribute | Value | Source |")
    L.append("|---|---|---|")
    L.append(f"| Lord (Vimshottari) | {lord} | standard; RK table 1 |")
    L.append(f"| Deity | {D.DEITY_BS[i]} | BS XCVIII.4–5 |")
    L.append(f"| Symbol | {D.SYMBOL[i]} | NR, DV |")
    L.append(f"| Gana | {D.GANA[name]} | MC VI.29–30 |")
    L.append(f"| Yoni | {yoni}, {'male' if sex=='M' else 'female'}; hostile yoni: {enemy} | MC VI.25–26; sex: Raman |")
    L.append(f"| Nadi | {D.NADI[name]} | MC VI.34 (Raman agrees) |")
    L.append(f"| Tatva | {D.tatva(i)} | NR (other schemes exist) |")
    L.append(f"| Guna | {D.GUNA_BY_LORD[lord]} | NR (by star lord) |")
    L.append(f"| Dosha | {D.DOSHA[i]} | RK ch.11 §6 |")
    L.append(f"| Activity class | {D.CLASS[name]} | BS XCVIII.6–11 |")
    L.append(f"| Vishaghati (sensitive span) | {visha(i,name)} | Phaladeepika via RK ch.6 §4.3 |")
    if name in D.EXALT:
        L.append(f"| Exaltation / debilitation | {D.EXALT[name]} | BJ I |")
    for pb in pushkar_bhaga(i):
        L.append(f"| Benefic degree | {pb} | RK |")
    L.append(f"| BS CI class for the birth Moon | {D.BS_CLASS.get(name,'Good')} | BS CI (translator's table) |")
    L.append("")
    L.append("### 2. Classical Janma Nakshatra predictions\n")
    flag = "  ⚠ *Moral or sexual verdict: the engine keeps this reference-only and never shows it to a visitor as a judgement.*" if name in D.BJ_VERDICT else ""
    L.append(f"- **Brihat Jataka XVI** (Iyer 1885, quoted): \"A person born when the Moon passes through the asterism of {name} {D.BJ[name]}\"{flag}")
    if name in D.BS:
        L.append(f"- **Brihat Samhita CI** (Sastri & Bhat 1946, paraphrased): {D.BS[name]}")
    else:
        L.append("- **Brihat Samhita CI**: the pages for this star are missing from the scan. The translator states that the chapter repeats BJ XVI, so the BJ wording stands.")
    L.append(f"- **Hora Sara XXVIII** (Prithuyasas, tr. Sastri 1949, paraphrased): {D.HS[name].replace('! ', '⚠ ')}")
    L.append(f"- **N.V.R.A. Raja** (modern, paraphrased): {D.NR[name][0]}")
    L.append(f"- **Deepak Vishwanathan** (2016, paraphrased): {D.DV[name]}")
    L.append("- **Condition** (BJ XVI closing note): these effects come in full only when the Moon is strong (waxing, well placed, aspected by benefics). A weak Moon gives a partial version.\n")
    L.append("### 3. Applied if-then combinations\n")
    for r in D.APPLIED[name]:
        L.append(f"- {r}")
    L.append(f"- **Career signature** (RK ch.7 §4, from the Dhruva Nadi tradition): IF the 10th lord or 10th cusp is in {name}, OR {name} is the Lagna or Moon star and links to the 10th, THEN: {D.PROF[name]}")
    L.append(f"- **Star-lord rule** (RK ch.2 §8.9): any planet in {name} gives the results of {lord}'s houses (ownership and occupation); the pada (navamsa) lord decides the final outcome." + (" Because the lord is a node, the planet also gives the results of the house the node occupies and of the node's own dispositor (RK ch.2 §5.1)." if lord in ("Rahu","Ketu") else ""))
    L.append("")
    L.append("### 4. Pada 1–4 breakdown\n")
    L.append("| Pada | Span | Navamsa (lord) | Flags | Results (NR, paraphrased) |")
    L.append("|---|---|---|---|---|")
    for (p, span, nav, flags), trait in zip(pada_rows(i), D.NR[name][1]):
        t = trait.replace("X (family-loss line not reproduced)", "*(a family-loss line in the source is not reproduced)*").replace("! ", "⚠ ")
        L.append(f"| {p} | {span} | {nav} | {flags} | {t} |")
    L.append("\n⚠ = a character verdict in the source: reference-only, or a risk factor in a marriage match, never a verdict on a visitor.\n")
    L.append("**How to read a pada** (RK ch.2 §2.4, §8.9; DV): the pada *is* the navamsa. The star lord sets the nature of the result and the pada lord sets the final outcome. A planet in a vargottama or Pushkar pada is strengthened. A planet in a gandanta pada is fragile until other factors support it.\n")
    L.append("### 5. Remedies\n")
    L.append(f"- **Deity** (BS XCVIII; BS XCIX says each deity's work is done on its star): worship of {D.DEITY_BS[i]}, especially on days when the Moon transits {name}.")
    for r in D.REM[name]:
        if r: L.append(f"- {r} *(RK ch.11 §6)*")
    L.append(f"- **Star lord** ({lord}): the standard planetary remedy (that planet's mantra and charity) when the dasha or bhukti of {lord} or of the planets in {name} is running.")
    L.append("- *Engine policy*: remedies are shown only when the visitor opts in. Gem advice is the author's and is never shown without a warning: a gem strengthens a planet, which harms if that planet is a functional malefic for the chart.\n")
    L.append("---\n")
    return "\n".join(L)

FILES = [("01_Nakshatras_01_to_07.md", 0, 7, "Ashwini to Punarvasu"),
         ("02_Nakshatras_08_to_14.md", 7, 14, "Pushya to Chitra"),
         ("03_Nakshatras_15_to_21.md", 14, 21, "Swati to Uttara Ashadha"),
         ("04_Nakshatras_22_to_27.md", 21, 27, "Shravana to Revati")]
HEAD = """# Nakshatras {a} to {b}: {rng}

Part of the Nakshatra Knowledge Library. Read `00_Master_Predictive_Principles.md` first: it has the source key, Tara Bala, dasha triggers, sensitive degrees and the project's reporting policy.

**Source key.**
- **BJ** – Brihat Jataka, tr. Chidambaram Iyer (1885)
- **BS** – Brihat Samhita, tr. Sastri & Bhat (1946)
- **HS** – Hora Sara of Prithuyasas, tr. Sastri (1949)
- **MC** – Muhurta Chintamani (via `prophecy/rules/match/marriage_kuta.json`)
- **RK** – Raj Kumar, *Role of Nakshatra in Astrology* (2013)
- **NR** – N.V.R.A. Raja, *Significance of Nakshatras*
- **DV** – Deepak Vishwanathan, *Secrets of Nakshatras* (2016)

BJ is quoted. Everything else is paraphrased.

Degrees are sidereal (nirayana). Each star spans 13°20′ and each pada 3°20′.

---

"""
if __name__ == "__main__":
    OUT = sys.argv[1]
    for fn, s, e, rng in FILES:
        body = HEAD.format(a=s+1, b=e, rng=rng) + "\n".join(section(i) for i in range(s, e))
        open(os.path.join(OUT, fn), "w", encoding="utf-8").write(body)
        print(fn, len(body))
