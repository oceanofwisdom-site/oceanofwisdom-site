"""Ocean Studio: join each instrument's note recordings into one file, so a phone makes one request per instrument.

The note files are joined byte for byte, unchanged (no re-encoding, so no loss of quality); samples/index.json
records where each note starts and how long it is, and the page decodes each note from its own byte range.
Run from the repository root:  python3 scripts/bundle_samples.py   (reads studio/samples/<instrument>/*.mp3)
"""
import json, os, shutil, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "studio", "samples")

def main(remove=False):
    index = {}
    for inst in sorted(os.listdir(ROOT)):
        d = os.path.join(ROOT, inst)
        if not os.path.isdir(d):
            continue
        names = sorted((f for f in os.listdir(d) if f.endswith(".mp3")), key=lambda f: (not f[:-4].isdigit(), int(f[:-4]) if f[:-4].isdigit() else 0, f))
        entry, pos, out = {"notes": {}}, 0, bytearray()
        for f in names:
            b = open(os.path.join(d, f), "rb").read()
            entry["notes"][f[:-4]] = [pos, len(b)]
            out += b
            pos += len(b)
        t = os.path.join(d, "tuning.json")
        if os.path.exists(t):
            entry["tuning"] = json.load(open(t))
        open(os.path.join(ROOT, inst + ".mp3"), "wb").write(out)
        index[inst] = entry
        if remove:
            shutil.rmtree(d)
    json.dump(index, open(os.path.join(ROOT, "index.json"), "w"), separators=(",", ":"), sort_keys=True)
    print(len(index), "instruments bundled")

if __name__ == "__main__":
    main(remove="--remove-folders" in sys.argv)
