"""KP helpers: Placidus cusps, KP ayanamsa (library fit), star lords and planet significations (KP Readers)."""
import math
import ephem
import chart

STAR_LORDS = chart.DASHA_ORDER  # Ashwini = Ketu, Bharani = Venus, ...


def kp_ayanamsa(jd):
    year = 2000.0 + (jd - 2451545.0) / 365.25
    return (-246.814 + 0.8362 * year) / 60.0      # degrees; fit stored in kp/core.json


def _obliquity(jd):
    t = (jd - 2451545.0) / 36525.0
    return math.radians(23.4392911 - 0.0130042 * t)


def placidus_tropical(utc, lat, lon):
    """Tropical longitudes (deg) of the 12 Placidus cusps."""
    o = ephem.Observer()
    o.date = ephem.Date(utc)
    o.lat, o.lon = str(lat), str(lon)
    ramc = math.degrees(float(o.sidereal_time()))
    jd = float(o.date) + 2415020.0
    eps = _obliquity(jd)
    phi = math.radians(lat)

    def lam_from_ra(ra):
        r = math.radians(ra)
        return math.degrees(math.atan2(math.sin(r), math.cos(r) * math.cos(eps))) % 360.0

    def cusp(offset_frac, nocturnal):
        lam = (ramc + (90 if not nocturnal else 180)) % 360.0
        for _ in range(60):
            dec = math.asin(math.sin(eps) * math.sin(math.radians(lam)))
            x = math.tan(phi) * math.tan(dec)
            x = max(-1.0, min(1.0, x))
            ad = math.degrees(math.asin(x))             # ascensional difference
            dsa = 90.0 + ad                             # diurnal semi-arc
            nsa = 180.0 - dsa
            if not nocturnal:
                ra = ramc + offset_frac * dsa
            else:
                ra = ramc + 180.0 - offset_frac * nsa
            new = lam_from_ra(ra % 360.0)
            if abs((new - lam + 180) % 360 - 180) < 1e-7:
                lam = new
                break
            lam = new
        return lam

    mc = lam_from_ra(ramc)
    asc = (chart.ascendant(utc, lat, lon) + chart.true_ayanamsa(jd)) % 360.0   # tropical ascendant
    c = [0.0] * 12
    c[0], c[9] = asc, mc
    c[10] = cusp(1 / 3, False)
    c[11] = cusp(2 / 3, False)
    c[1] = cusp(2 / 3, True)
    c[2] = cusp(1 / 3, True)
    for i in (0, 1, 2, 9, 10, 11):
        c[(i + 6) % 12] = (c[i] + 180.0) % 360.0
    return c, jd


def cusps_kp(utc, lat, lon):
    trop, jd = placidus_tropical(utc, lat, lon)
    ay = kp_ayanamsa(jd)
    return [(x - ay) % 360.0 for x in trop], ay


def star_lord(lon):
    return STAR_LORDS[int(lon // (360.0 / 27)) % 9]


def bhava_of(lon, cusps):
    for h in range(12):
        a, b = cusps[h], cusps[(h + 1) % 12]
        span = (b - a) % 360.0
        if (lon - a) % 360.0 < span:
            return h + 1
    return 12


def significations(pos_kp, cusps):
    """houses each planet signifies: occupied and owned by its star lord, occupied and owned by itself; nodes add their sign lord's."""
    occ = {p: bhava_of(l, cusps) for p, l in pos_kp.items()}
    own = {p: set() for p in pos_kp}
    for h, c in enumerate(cusps, 1):
        own.setdefault(chart.LORD[chart.sign(c)], set()).add(h)
    def basic(p):
        return {occ[p]} | own.get(p, set())
    sig = {}
    for p, l in pos_kp.items():
        s = basic(p) | basic(star_lord(l))
        if p in ("Rahu", "Ketu"):
            s |= basic(chart.LORD[chart.sign(l)])
        sig[p] = s
    return sig
