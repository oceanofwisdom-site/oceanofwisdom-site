"""Jaimini chara dasha, chara karakas, rashi drishti and upapada, following jaimini/core.json (BPHS 46 / Murthy)."""
import datetime as dt
import chart

OJA = {0, 1, 2, 6, 7, 8}            # Aries, Taurus, Gemini, Libra, Scorpio, Sagittarius (counted forward)
LORDS = dict(chart.LORD)
CO_LORD = {7: "Ketu", 10: "Rahu"}   # Scorpio, Aquarius
EXALT = {"Sun": 0, "Moon": 1, "Mars": 9, "Mercury": 5, "Jupiter": 3, "Venus": 11, "Saturn": 6}
DEBIL = {p: (s + 6) % 12 for p, s in EXALT.items()}
OWN = {p: {s for s, l in LORDS.items() if l == p} for p in EXALT}
KARAKA_ORDER = ["AK", "AmK", "BK", "MK", "PK", "GK", "DK"]


def modality(s):
    return s % 3      # 0 movable, 1 fixed, 2 dual


def rashi_drishti(s):
    """Signs aspected by sign s (Jaimini): movable -> fixed signs except the next; fixed -> movable except the previous; dual -> the other duals."""
    m = modality(s)
    if m == 0:
        return {x for x in range(12) if modality(x) == 1 and x != (s + 1) % 12}
    if m == 1:
        return {x for x in range(12) if modality(x) == 0 and x != (s - 1) % 12}
    return {x for x in range(12) if modality(x) == 2 and x != s}


def karakas(pos):
    seven = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"]
    ranked = sorted(seven, key=lambda p: pos[p] % 30, reverse=True)
    return dict(zip(KARAKA_ORDER, ranked))


def _count(frm, to, forward):
    """Inclusive count of signs from frm to to."""
    return ((to - frm) % 12 if forward else (frm - to) % 12) + 1


def _years_to(sign, lord, pos):
    ls = chart.sign(pos[lord])
    if ls == sign:
        return 12
    y = _count(sign, ls, sign in OJA) - 1
    if lord in EXALT:
        if ls == EXALT[lord]:
            y += 1
        elif ls == DEBIL[lord]:
            y -= 1
    return max(1, min(12, y))


def _sign_strength(s):
    return {2: 3, 1: 2, 0: 1}[modality(s)]   # dual > fixed > movable


def dasha_years(sign, pos, ak):
    lord = LORDS[sign]
    if sign not in CO_LORD:
        return _years_to(sign, lord, pos)
    co = CO_LORD[sign]
    in_own = [p for p in (lord, co) if chart.sign(pos[p]) == sign]
    if len(in_own) == 2:
        return 12
    if len(in_own) == 1:
        other = co if in_own[0] == lord else lord
        return _years_to(sign, other, pos)
    # neither in own sign: the stronger decides (Murthy / BPHS 46.158-166)
    if lord == ak:
        return _years_to(sign, lord, pos)
    with_ = {p: sum(1 for q, l in pos.items() if q != p and chart.sign(l) == chart.sign(pos[p])) for p in (lord, co)}
    if with_[lord] != with_[co]:
        return _years_to(sign, max(with_, key=with_.get), pos)
    st = {p: _sign_strength(chart.sign(pos[p])) for p in (lord, co)}
    if st[lord] != st[co]:
        return _years_to(sign, max(st, key=st.get), pos)
    return max(_years_to(sign, lord, pos), _years_to(sign, co, pos))


def chara_dasha(birth_utc, lagna_sign, pos, until_years=100):
    """Rows of (maha_sign, antar_sign, start, end)."""
    ak = karakas(pos)["AK"]
    forward = ((lagna_sign + 8) % 12) in OJA
    rows, t, k = [], birth_utc, 0
    while (t - birth_utc).days < until_years * chart.CIVIL_YEAR_DAYS:
        s = (lagna_sign + (k if forward else -k)) % 12
        yrs = dasha_years(s, pos, ak)
        sub_fwd = ((s + 8) % 12) in OJA
        sub_days = yrs * chart.YEAR_DAYS / 12
        for j in range(12):
            a = (s + (1 + j if sub_fwd else -(1 + j))) % 12
            rows.append((s, a, t + dt.timedelta(days=j * sub_days), t + dt.timedelta(days=(j + 1) * sub_days)))
        t += dt.timedelta(days=yrs * chart.YEAR_DAYS)
        k += 1
    return rows


def arudha(house_sign, pos):
    lord = LORDS[house_sign]
    ls = chart.sign(pos[lord])
    n = (ls - house_sign) % 12
    pada = (ls + n) % 12
    if pada == house_sign:
        pada = (house_sign + 9) % 12          # lands on the house itself -> 10th from it
    elif pada == (house_sign + 6) % 12:
        pada = (house_sign + 3) % 12          # lands in the 7th from it -> 4th from it
    return pada


def upapada(lagna_sign, pos):
    return arudha((lagna_sign + 11) % 12, pos)


def _selftest():
    # Iranganti method-1 example (stored test 44): Scorpio dasha with Mars in Gemini = 7 years; Libra with Venus in Gemini = 8; Virgo with Mercury in Taurus = 4.
    pos = {"Sun": 30.0, "Moon": 100.0, "Mars": 75.0, "Mercury": 45.0, "Jupiter": 340.0, "Venus": 70.0, "Saturn": 220.0, "Rahu": 260.0, "Ketu": 80.0}
    assert _years_to(6, "Venus", pos) == 8 and _years_to(5, "Mercury", pos) == 4
    assert dasha_years(7, pos, "Moon") == 7   # Scorpio: Mars in Gemini, Ketu in Gemini (equal), years 7 either way
    assert rashi_drishti(0) == {4, 7, 10} and rashi_drishti(1) == {3, 6, 9} and rashi_drishti(2) == {5, 8, 11}


_selftest()
