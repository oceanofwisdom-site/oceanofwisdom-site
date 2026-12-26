"""Write audits/SHORT_STORIES_SOURCES.md: for each of the 108 stories, its status, source and copyright basis."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
cat = json.loads((R / "scripts/stories/catalog.json").read_text(encoding="utf-8"))
src = json.loads((R / "scripts/stories/sources.json").read_text(encoding="utf-8"))
rows = ["# Short Stories Around the Globe: sources and copyright", "",
        "Rule: a story is published only if its text, and any translation, is in the public domain in both India "
        "(60 years after the author's or translator's death) and the USA (published before 1931, and not under restored copyright).", "",
        "| # | Story | Status | Source | Translator | Basis |", "|---|---|---|---|---|---|"]
counts = {}
for d in cat:
    s = src.get(d["slug"], {})
    st = s.get("status", "not yet sourced"); counts[st] = counts.get(st, 0) + 1
    srcl = f"[{s.get('label') or s.get('site')}]({s['url']})" if s.get("url") else ""
    basis = (s.get("pd_note") or s.get("reason") or "").replace("|", "/")
    rows.append(f'| {d["n"]} | {d["t"]} ({d["a"]}) | {st} | {srcl} | {s.get("translator", "")} | {basis} |')
rows[2:2] = ["Counts: " + ", ".join(f"{k}: {v}" for k, v in sorted(counts.items())), ""]
(R / "audits/SHORT_STORIES_SOURCES.md").write_text("\n".join(rows) + "\n", encoding="utf-8")
print(counts)
