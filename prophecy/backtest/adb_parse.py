"""Parse the visible text of Astro-Databank pages (saved by a browser) into birth records."""
import re
import datetime as dt

MONTHS = {m: i for i, m in enumerate(["January", "February", "March", "April", "May", "June", "July", "August",
                                       "September", "October", "November", "December"], 1)}


def _dms(deg, rest):
    """Degrees plus a packed minutes[seconds] string: '05' -> 5', '0546' -> 5' 46"."""
    mins = int(rest[:2]) if rest else 0
    secs = int(rest[2:4]) if len(rest) >= 4 else 0
    return int(deg) + mins / 60 + secs / 3600


def _coord(s):
    m = re.match(r"(\d+)([nsew])(\d*)", s.strip())
    v = _dms(m.group(1), m.group(3))
    return -v if m.group(2) in "sw" else v


def _offset(tz):
    """UT offset in hours from Astro-Databank's zone notation, e.g. 'h5w', 'h1e', 'h5e30', 'm77e35' (LMT)."""
    m = re.search(r"\bh(\d+)([ew])(\d*)", tz)
    if m:
        v = int(m.group(1)) + (int(m.group(3)) / 60 if m.group(3) else 0)
        return v if m.group(2) == "e" else -v
    m = re.search(r"\bm(\d+)([ew])(\d*)", tz)  # local mean time given as the meridian's longitude
    if m:
        lon = _dms(m.group(1), m.group(3))
        return (lon if m.group(2) == "e" else -lon) / 15.0
    raise ValueError("unknown zone: " + tz)


def parse(text):
    born = re.search(r"born on\s+(\d+)\s+(\w+)\s+(\d{4})\s+at\s+(\d+):(\d+)(?::(\d+))?", text)
    place = re.search(r"\nPlace\s+(.+?),\s*(\d+[ns]\d+),\s*(\d+[ew]\d+)", text)
    tz = re.search(r"\nTimezone\s+(.+)", text)
    rr = re.search(r"Rodden Rating\s+([A-Z]{1,2})", text)
    if not (born and place and tz and rr):
        return None
    d, mon, y, hh, mm = int(born.group(1)), MONTHS[born.group(2)], int(born.group(3)), int(born.group(4)), int(born.group(5))
    ss = int(born.group(6) or 0)
    off = _offset(tz.group(1))
    local = dt.datetime(y, mon, d, hh, mm, ss)
    return {
        "local": local.isoformat(),
        "utc_offset_hours": off,
        "utc": (local - dt.timedelta(hours=off)).isoformat(),
        "place": place.group(1).strip(),
        "lat": _coord(place.group(2)),
        "lon": _coord(place.group(3)),
        "zone": tz.group(1).strip(),
        "rodden": rr.group(1),
    }


def _selftest():
    assert abs(_coord("34n0546") - (34 + 5 / 60 + 46 / 3600)) < 1e-9
    assert abs(_coord("118w1740") + (118 + 17 / 60 + 40 / 3600)) < 1e-9
    assert abs(_coord("25n27") - 25.45) < 1e-9
    assert _offset("IST h5e30 (is standard time)") == 5.5
    assert _offset("PDT h7w (is daylight saving time)") == -7
    assert abs(_offset("MMT m80e1730 (is standard time)") - (80 + 17 / 60 + 30 / 3600) / 15) < 1e-9


_selftest()
