"""Music Lab "Learn a tune": write studio/tunes.json from the reviewed tune sources.

A tune is used only if its melody was read note by note from a named out-of-copyright score
(audits/tunes-sources/*/<slug>.json with melody.type 'western' and its score in audits/tunes-sources/scores/<slug>.ly).
Run from the repository root:  python3 scripts/build_learn_tunes.py
"""
import glob, json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "audits", "tunes-sources")
REGION = {"south-asia": "South Asia", "east-asia": "East and South-East Asia", "middle-east": "Middle East and Central Asia",
          "africa": "Africa", "europe": "Europe", "americas": "The Americas", "oceania": "Oceania and the Pacific"}
EXTRA = os.path.join(SRC, "learn-extra.json")
SOURCES = json.load(open(os.path.join(SRC, "learn-sources.json")))   # further tunes added for Learn a tune, each with its source

def main():
    out = []
    files = glob.glob(os.path.join(SRC, "*.json")) + glob.glob(os.path.join(SRC, "withdrawn", "*.json"))
    for f in sorted(files):
        if os.path.basename(f).startswith("learn-"):
            continue
        d = json.load(open(f))
        m = d.get("melody") or {}
        if m.get("type") != "western" or not m.get("events"):
            continue
        ly = os.path.join(SRC, "scores", d["slug"] + ".ly")
        if not os.path.exists(ly):
            continue
        meta = SOURCES.get(d["slug"])
        if not meta:
            continue
        out.append({"slug": d["slug"], "name": d["name"], "maker": d.get("maker", ""), "year": d.get("year", ""),
                    "region": REGION.get(d.get("region"), d.get("region", "")),
                    "score": meta["score"], "about": meta["about"],
                    "events": [[round(e[0], 3), round(e[1], 3), int(e[2])] for e in m["events"]]})
    if os.path.exists(EXTRA):
        out += json.load(open(EXTRA))
    out.sort(key=lambda t: t["name"].lower())
    json.dump(out, open(os.path.join(ROOT, "studio", "tunes.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print(len(out), "tunes")

if __name__ == "__main__":
    main()
