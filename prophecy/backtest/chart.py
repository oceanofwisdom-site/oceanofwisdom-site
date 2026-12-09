"""Minimal sidereal chart, Vimshottari dasha and transit helpers for back-testing the rules library.

Uses PyEphem (VSOP87-based) for tropical longitudes of date, the Lahiri ayanamsa and the mean lunar node.
Accuracy is about an arc-minute, enough for sign, star and dasha work (not for KP sub-sub lords).
"""
import math
import datetime as dt
import ephem

SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio",
         "Sagittarius", "Capricorn", "Aquarius", "Pisces"]
LORD = {0: "Mars", 1: "Venus", 2: "Mercury", 3: "Moon", 4: "Sun", 5: "Mercury", 6: "Venus",
        7: "Mars", 8: "Jupiter", 9: "Saturn", 10: "Saturn", 11: "Jupiter"}
DASHA_ORDER = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"]
DASHA_YEARS = {"Ketu": 7, "Venus": 20, "Sun": 6, "Moon": 10, "Mars": 7, "Rahu": 18,
               "Jupiter": 16, "Saturn": 19, "Mercury": 17}
YEAR_DAYS = 365.25
BODIES = {"Sun": ephem.Sun, "Moon": ephem.Moon, "Mars": ephem.Mars, "Mercury": ephem.Mercury,
          "Jupiter": ephem.Jupiter, "Venus": ephem.Venus, "Saturn": ephem.Saturn}


def lahiri(jd):
    """Lahiri ayanamsa in degrees: 23 deg 51' 11" at J2000 plus general precession (about 50.29"/yr)."""
    t = (jd - 2451545.0) / 36525.0
    return 23.857092 + (5029.0966 * t + 1.11113 * t * t) / 3600.0


def _jd(d):  # ephem.Date -> Julian day
    return float(d) + 2415020.0


def mean_node(jd):
    t = (jd - 2451545.0) / 36525.0
    return (125.0445479 - 1934.1362891 * t + 0.0020754 * t * t) % 360.0


def positions(utc):
    """Sidereal longitudes (degrees) of the nine grahas at a UTC datetime."""
    d = ephem.Date(utc)
    jd = _jd(d)
    ay = lahiri(jd)
    out = {}
    for name, cls in BODIES.items():
        b = cls(d)
        out[name] = (math.degrees(ephem.Ecliptic(b, epoch=d).lon) - ay) % 360.0
    out["Rahu"] = (mean_node(jd) - ay) % 360.0
    out["Ketu"] = (out["Rahu"] + 180.0) % 360.0
    return out


def ascendant(utc, lat, lon):
    """Sidereal ascendant (degrees) for a UTC datetime and geographic latitude/longitude (east positive)."""
    o = ephem.Observer()
    o.date = ephem.Date(utc)
    o.lat, o.lon = str(lat), str(lon)
    o.pressure = 0
    ramc = float(o.sidereal_time())
    jd = _jd(o.date)
    t = (jd - 2451545.0) / 36525.0
    eps = math.radians(23.4392911 - 0.0130042 * t)
    phi = math.radians(lat)
    asc = math.degrees(math.atan2(math.cos(ramc), -(math.sin(ramc) * math.cos(eps) + math.tan(phi) * math.sin(eps))))
    return (asc - lahiri(jd)) % 360.0


def sign(lon):
    return int(lon // 30)


def house_of(lon, lagna_sign):
    return (sign(lon) - lagna_sign) % 12 + 1


ASPECTS = {"Mars": (4, 7, 8), "Jupiter": (5, 7, 9), "Saturn": (3, 7, 10)}


def aspected_signs(planet, from_sign):
    return {(from_sign + h - 1) % 12 for h in ASPECTS.get(planet, (7,))}


def vimshottari(birth_utc, moon_lon, until_years=100):
    """List of (maha, antar, start, end) datetimes from birth."""
    span = 360.0 / 27
    nak = int(moon_lon // span)
    frac = (moon_lon % span) / span
    first = DASHA_ORDER[nak % 9]
    start = birth_utc - dt.timedelta(days=frac * DASHA_YEARS[first] * YEAR_DAYS)
    i = DASHA_ORDER.index(first)
    rows = []
    t = start
    while (t - birth_utc).days < until_years * YEAR_DAYS:
        maha = DASHA_ORDER[i % 9]
        md_days = DASHA_YEARS[maha] * YEAR_DAYS
        j = DASHA_ORDER.index(maha)
        a_t = t
        for k in range(9):
            ant = DASHA_ORDER[(j + k) % 9]
            ad_days = md_days * DASHA_YEARS[ant] / 120.0
            rows.append((maha, ant, a_t, a_t + dt.timedelta(days=ad_days)))
            a_t += dt.timedelta(days=ad_days)
        t += dt.timedelta(days=md_days)
        i += 1
    return rows


def period_at(rows, when):
    for maha, ant, s, e in rows:
        if s <= when < e:
            return maha, ant
    return None, None
