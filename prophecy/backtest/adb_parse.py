"""Parse the visible text of Astro-Databank pages (saved by a browser) into birth records."""
import re
import datetime as dt

MONTHS = {m: i for i, m in enumerate(["January", "February", "March", "April", "May", "June", "July", "August",
                                       "September", "October", "November", "December"], 1)}


def _coord(s):
    m = re.match(r"(\d+)([nsew])(\d+)", s.strip())
    deg, hemi, minute = int(m.group(1)), m.group(2), int(m.group(3))
    v = deg + minute / 60
    return -v if hemi in "sw" else v


def _offset(tz):
    """UT offset in hours from Astro-Databank's zone notation, e.g. 'h5w', 'h1e', 'h5e30', 'm77e35' (LMT)."""
    m = re.search(r"\bh(\d+)([ew])(\d*)", tz)
    if m:
        v = int(m.group(1)) + (int(m.group(3)) / 60 if m.group(3) else 0)
        return v if m.group(2) == "e" else -v
    m = re.search(r"\bm(\d+)([ew])(\d*)", tz)  # local mean time given as longitude
    if m:
        lon = int(m.group(1)) + (int(m.group(3)) / 60 if m.group(3) else 0)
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
