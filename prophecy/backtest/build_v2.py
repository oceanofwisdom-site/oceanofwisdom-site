"""Build dataset_v2.json from saved Astro-Databank page texts, as PROTOCOL_V2.md specifies."""
import json
import re
import sys
from pathlib import Path
import adb_parse

MON = "January|February|March|April|May|June|July|August|September|October|November|December"
DATE = re.compile(rf"(?:(\d{{1,2}}) )?({MON}) (\d{{4}})")
CAREER = ("Work : Gain social status", "Work : Prize", "Work : Great Achievement", "Work : New Career")


def _date(s):
    m = DATE.search(s)
    if not m:
        return None
    day = int(m.group(1)) if m.group(1) else None
    month = adb_parse.MONTHS[m.group(2)]
    return f"{int(m.group(3)):04d}-{month:02d}" + (f"-{day:02d}" if day else "")


def events(text):
    lines = [l.replace("\xa0", " ").strip() for l in text.split("\n")]
    i = next((k for k, l in enumerate(lines) if l == "Events"), None)
    ev_lines = []
    if i is not None:
        for l in lines[i + 1:]:
            if l.startswith("Source Notes") or l.startswith("Categories"):
                break
            ev_lines.append(l)
    out = {}
    marr_all = [l for l in ev_lines if l.startswith("Relationship : Marriage")]
    marr = [(_date(l), l) for l in marr_all if _date(l)]
    if marr:
        first = min(marr)
        # change log 1: drop if an earlier marriage is listed with only a year (the dated one is not the first)
        years_only = [int(m.group(1)) for l in marr_all if not _date(l) for m in [re.search(r"Marriage (\d{4})", l)] if m]
        if not any(y < int(first[0][:4]) for y in years_only):
            out["marriage"] = first
    car = [(_date(l), l) for l in ev_lines if l.startswith(CAREER)]
    car = [c for c in car if c[0]]
    if car:
        out["career"] = min(car)
    kids = []
    for l in lines:
        if l.startswith("parent->child relationship with"):
            if re.search(r"adopt|step", l, re.I):
                continue
            m = re.search(r"\(born ([^)]+)\)", l)
            d = _date(m.group(1)) if m else None
            if d:
                kids.append((d, l))
    # change log 2: births recorded only as family events also count
    for l in ev_lines:
        if l.startswith("Family : Change in family responsibilities") and re.search(r"birth|born|child|son|daughter", l, re.I) \
                and not re.search(r"adopt|step|grand", l, re.I):
            d = _date(l)
            if d:
                kids.append((d, l))
    if kids:
        out["child"] = min(kids)
    return out


def gender(text):
    m = re.search(r"Gender: ([MF])", text)
    return m.group(1) if m else None


def main(raw_dir):
    rows, skipped = [], {}
    for f in sorted(Path(raw_dir).glob("*.txt")):
        t = f.read_text(errors="ignore")
        r = adb_parse.parse(t)
        if not r:
            skipped[f.stem] = "no birth data / page not parsed"
            continue
        if r["rodden"] not in ("AA", "A"):
            skipped[f.stem] = f"Rodden {r['rodden']}"
            continue
        ev = events(t)
        if not ev:
            skipped[f.stem] = "no dated events"
            continue
        title = t.split("\n", 1)[0]
        rows.append(dict(r, name=title.split(", birth date")[0].strip() if ", birth date" in title else f.stem,
                         page=f.stem, gender=gender(t),
                         events={k: {"date": v[0], "line": v[1][:160]} for k, v in ev.items()}))
    # Names, page addresses, birthplaces and the quoted event text stay in the local raw folder only:
    # the repository keeps anonymous ids, coordinates, times and event dates.
    anon = [dict({"id": "P%03d" % (i + 1)}, **{k: v for k, v in r.items() if k not in ("name", "page", "place", "events")},
                 events={k: {"date": e["date"]} for k, e in r["events"].items()}) for i, r in enumerate(rows)]
    Path("dataset_v2.json").write_text(json.dumps(anon, indent=1))
    by_reason = {}
    for why in skipped.values():
        by_reason[why] = by_reason.get(why, 0) + 1
    Path("dataset_v2_skipped.json").write_text(json.dumps({"note": "Pages left out of the v2 sample, counted by reason (names are not kept in the repository).", "by_reason": by_reason}, indent=1))
    n = {k: sum(1 for r in rows if k in r["events"]) for k in ("marriage", "child", "career")}
    print(len(rows), "charts;", n, "; skipped", len(skipped))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "/tmp/claude-0/s/505448715036/scratchpad/bt/raw")
