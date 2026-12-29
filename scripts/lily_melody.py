#!/usr/bin/env python3
"""Read the melody line of a small LilyPond score (the notation Wikipedia uses in its <score> blocks)
and turn it into note events [start, length, midi], counted in quarter notes.

Only what a single melody line needs is understood: \\relative and \\fixed, absolute pitches,
Dutch note names (cis, es, bes ...), octave marks, durations with dots, ties, rests, \\partial,
\\tuplet / \\times, \\repeat volta with \\alternative (played out in full), and chords (the top note is kept).
Grace notes, lyrics, dynamics, articulations, markup and layout commands are skipped.
Only the first voice found is read.

Usage:  python3 scripts/lily_melody.py file.ly    (prints the events as JSON)
"""
import json, re, sys
from fractions import Fraction as Fr

STEP = {"c": 0, "d": 1, "e": 2, "f": 3, "g": 4, "a": 5, "b": 6}
SEMI = [0, 2, 4, 5, 7, 9, 11]
SKIP_BLOCKS = ("\\addlyrics", "\\lyricmode", "\\lyricsto", "\\markup", "\\layout", "\\midi", "\\header", "\\paper",
               "\\grace", "\\acciaccatura", "\\appoggiatura", "\\afterGrace", "\\chordmode", "\\figuremode", "\\drummode")
ARG1 = ("\\key", "\\clef", "\\bar", "\\mark", "\\set", "\\override", "\\once", "\\tempo", "\\time", "\\partial",
        "\\language", "\\include", "\\version", "\\transposition", "\\omit", "\\hide", "\\unset", "\\revert", "\\tweak")

def tokenize(s):
    s = re.sub(r"%\{.*?%\}", " ", s, flags=re.S)
    s = re.sub(r"%[^\n]*", " ", s)
    return re.findall(r'"(?:[^"\\]|\\.)*"|#\'?\([^)]*\)|#"[^"]*"|#[^\s{}]+|\\[A-Za-z]+|<<|>>|\\\\|[{}<>~|\[\]()]|[^\s{}<>~|\[\]()"\\]+', s)

def match_close(toks, i):
    """toks[i] is '{' or '<<'; return index of its partner."""
    open_, close = (toks[i], "}" if toks[i] == "{" else ">>")
    depth = 0
    for j in range(i, len(toks)):
        if toks[j] in ("{", "<<"): depth += 1
        elif toks[j] in ("}", ">>"): depth -= 1
        if depth == 0: return j
    raise ValueError("unbalanced braces")

PITCH = re.compile(r"^([a-g])((?:isis|eses|is|es|s)?)([',]*)(!?\??)((?:\d+)?)(\.*)$")

def parse_pitch_tok(t):
    m = PITCH.match(t)
    if not m: return None
    letter, acc, octs, _, dur, dots = m.groups()
    if acc == "s" and letter not in "ae": return None      # "s" alone is only as/es
    alter = {"": 0, "is": 1, "isis": 2, "es": -1, "eses": -2, "s": -1}[acc]
    oct_ = octs.count("'") - octs.count(",")
    return letter, alter, oct_, dur, dots

class Reader:
    def __init__(self):
        self.ev = []; self.t = Fr(0); self.dur = Fr(1); self.rel = None; self.scale = Fr(1); self.tie = False
        self.time = (4, 4); self.vars = {}; self.last_chord = None

    def has_notes(self, name):
        r = Reader(); r.vars = self.vars; r._fixed = 0
        try: r.music(self.vars[name], 0, len(self.vars[name]))
        except Exception: return False
        return bool(r.ev)

    def length(self, dur, dots):
        if dur: self.dur = Fr(4, int(dur)) if dur != "0" else Fr(8)
        d = self.dur; add = d
        for _ in dots: add /= 2; d += add
        return d * self.scale

    def pitch(self, letter, alter, oct_):
        if self.rel is None:                       # absolute: c = C3 (midi 48), c' = 60
            step_abs = (3 + oct_) * 7 + STEP[letter]
        else:
            ref = self.rel
            cand = (ref // 7) * 7 + STEP[letter]
            best = min((cand - 7, cand, cand + 7), key=lambda x: abs(x - ref))
            step_abs = best + 7 * oct_
        o, st = divmod(step_abs, 7)
        midi = 12 * (o + 1) + SEMI[st] + alter
        return step_abs, midi

    def add(self, midi, d):
        st = getattr(self, "steal", 0)
        if st: d = max(d - st, d / 4); self.steal = 0
        if self.tie and self.ev and self.ev[-1][2] == midi:
            self.ev[-1][1] += d
        else:
            self.ev.append([self.t, d, midi])
        self.t += d; self.tie = False

    def music(self, toks, i, j):
        """Read toks[i:j]."""
        while i < j:
            t = toks[i]
            if t == "\\appoggiatura" and toks[i + 1] not in ("{", "<<", "<"):
                core = re.match(r"^[a-g](?:isis|eses|is|es|s)?[',]*[!?]?\d*\.*", toks[i + 1]); p = parse_pitch_tok(core.group(0)) if core else None
                if p:
                    letter, alter, oct_, dur, dots = p
                    if self.rel is None: oct_ += getattr(self, "_fixed", 0)
                    sa, mi = self.pitch(letter, alter, oct_)
                    if self.rel is not None: self.rel = sa
                    saved = self.dur; g = self.length(dur, dots); self.dur = saved
                    self.ev.append([self.t, g, mi]); self.t += g; self.steal = g
                i += 2; continue
            if t in ("\\grace", "\\acciaccatura", "\\appoggiatura", "\\slashedGrace"):
                k = i + 1
                if toks[k] in ("{", "<<"): i = match_close(toks, k) + 1
                elif toks[k] == "<": 
                    while toks[k] != ">": k += 1
                    i = k + 2 if k + 1 < j and re.fullmatch(r"\d+\.*", toks[k + 1]) else k + 1
                else: i = k + 1
                continue
            if t == "\\afterGrace":
                i += 1; continue
            if t in SKIP_BLOCKS:
                k = i + 1
                while k < j and toks[k] not in ("{", "<<"): k += 1
                i = match_close(toks, k) + 1 if k < j else k; continue
            if t == "\\with":
                i = match_close(toks, i + 1) + 1; continue
            if t[1:] in self.vars and t.startswith("\\"):
                vt = self.vars[t[1:]]
                if vt: self.music(vt, 0, len(vt))
                i += 1; continue
            if t == "\\relative":
                k = i + 1; start = None
                if k < j and toks[k] not in ("{", "<<"):
                    p = parse_pitch_tok(toks[k]); start = p; k += 1
                saved = self.rel
                if start:
                    self.rel = (3 + start[2]) * 7 + STEP[start[0]]
                else:
                    self.rel = 3 * 7 + STEP["f"] + 7     # LilyPond default: relative to f
                e = match_close(toks, k); self.music(toks, k + 1, e); self.rel = saved; i = e + 1; continue
            if t == "\\fixed":
                p = parse_pitch_tok(toks[i + 1]); k = i + 2
                e = match_close(toks, k)
                sub = Reader(); sub.dur = self.dur
                base = p[2]
                # shift every absolute pitch by the fixed octave
                saved = (self.rel,); self.rel = None; self._fixed = base
                self.music(toks, k + 1, e); self._fixed = 0; self.rel = saved[0]; i = e + 1; continue
            if t in ("\\tuplet", "\\times"):
                frac = toks[i + 1].split("/"); a, b = int(frac[0]), int(frac[1])
                f = Fr(b, a) if t == "\\tuplet" else Fr(a, b)
                k = i + 2
                if re.fullmatch(r"\d+", toks[k] or ""): k += 1
                e = match_close(toks, k); old = self.scale; self.scale = old * f
                self.music(toks, k + 1, e); self.scale = old; i = e + 1; continue
            if t == "\\repeat":
                kind = toks[i + 1]; n = int(toks[i + 2]); k = i + 3
                e = match_close(toks, k)
                alts = []
                nxt = e + 1
                if nxt < j and toks[nxt] == "\\alternative":
                    a0 = nxt + 1; ae = match_close(toks, a0); q = a0 + 1
                    while q < ae:
                        if toks[q] == "{":
                            qe = match_close(toks, q); alts.append((q + 1, qe)); q = qe + 1
                        else: q += 1
                    nxt = ae + 1
                # relative pitches follow the written order: body, then each alternative once
                def state(): return (self.rel, self.dur)
                def dry(a, b, st):
                    r = Reader(); r.vars = self.vars; r._fixed = getattr(self, "_fixed", 0); r.rel, r.dur = st; r.scale = self.scale
                    r.music(toks, a, b); return (r.rel, r.dur)
                s0 = state(); sB = dry(k + 1, e, s0); sA = []; cur = sB
                for a in alts: sA.append(cur); cur = dry(a[0], a[1], cur)
                s_end = cur
                for rr in range(n):
                    self.rel, self.dur = s0
                    self.music(toks, k + 1, e)
                    if alts:
                        idx = max(0, min(len(alts) - 1, rr - (n - len(alts))))
                        if rr >= n - len(alts):
                            self.rel, self.dur = sA[idx]; self.music(toks, alts[idx][0], alts[idx][1])
                self.rel, self.dur = s_end
                i = nxt; continue
            if t == "\\time":
                m = re.match(r"(\d+)/(\d+)", toks[i + 1]);
                if m: self.time = (int(m.group(1)), int(m.group(2)))
                i += 2; continue
            if t == "\\tempo":
                k = i + 1
                if k < j and toks[k].startswith('"'): k += 1
                if k < j and re.fullmatch(r"\d+\.?", toks[k] or ""):
                    k += 1
                    if k < j and toks[k] == "=": k += 1
                    if k < j and re.fullmatch(r"[\d-]+", toks[k] or ""): k += 1
                elif k < j and re.fullmatch(r"\d+\.?=\d+", toks[k] or ""): k += 1
                i = k; continue
            if t in ("\\key",):
                i += 3; continue
            if t in ARG1:
                i += 2; continue
            if t in ("\\new", "\\context"):
                k = i + 2
                if k < j and toks[k] == "=": k += 2
                i = k; continue
            if t == "<<":
                e = match_close(toks, i)
                k = i + 1
                while k < e:
                    if toks[k] == "\\new" or toks[k] == "\\context":
                        k += 2
                        if toks[k] == "=": k += 2
                        continue
                    if toks[k] == "\\with": k = match_close(toks, k + 1) + 1; continue
                    if toks[k] in ("{", "<<"):
                        ke = match_close(toks, k); self.music(toks, k, ke + 1)
                        if self.rel is not None:          # later voices still move the relative reference
                            q = ke + 1
                            while q < e:
                                if toks[q] == "{":
                                    qe = match_close(toks, q)
                                    r = Reader(); r.vars = self.vars; r._fixed = 0; r.rel, r.dur = self.rel, self.dur
                                    r.music(toks, q + 1, qe); self.rel, self.dur = r.rel, r.dur; q = qe + 1
                                else: q += 1
                        break
                    if toks[k] in ("\\relative", "\\fixed"):
                        kk = k + 1
                        while toks[kk] != "{": kk += 1
                        self.music(toks, k, match_close(toks, kk) + 1); break
                    if toks[k].startswith("\\") and toks[k][1:] in self.vars and self.has_notes(toks[k][1:]):
                        self.music(toks, k, k + 1); break
                    if toks[k] in ("\\time", "\\key", "\\tempo", "\\clef", "\\set", "\\override", "\\partial"):
                        self.music(toks, k, k + 1 if toks[k] in () else k + 2); k += 2; continue
                    k += 1
                i = e + 1; continue
            if t == "{":
                e = match_close(toks, i); self.music(toks, i + 1, e); i = e + 1; continue
            if t == "<":                              # chord: keep the top note
                k = i + 1; notes = []
                while toks[k] != ">":
                    p = parse_pitch_tok(toks[k])
                    if p: notes.append(p)
                    k += 1
                k += 1
                m = re.match(r"^(\d*)(\.*)", toks[k] if k < j else "")
                durtok = ""
                if k < j and re.fullmatch(r"\d+\.*", toks[k]): durtok = toks[k]; k += 1
                mm = re.match(r"^(\d*)(\.*)$", durtok)
                d = self.length(mm.group(1), mm.group(2))
                first_rel = None; top = None
                for n_, p in enumerate(notes):
                    sa, mi = self.pitch(p[0], p[1], p[2] + getattr(self, "_fixed", 0) if self.rel is None else p[2])
                    if n_ == 0: first_rel = sa
                    if self.rel is not None: self.rel = sa
                    top = mi if top is None else max(top, mi)
                if self.rel is not None and first_rel is not None: self.rel = first_rel
                if top is not None: self.add(top, d); self.last_chord = top
                i = k; continue
            if t == "~":
                self.tie = True; i += 1; continue
            if t in ("|", "[", "]", "(", ")", ">", "}") or t.startswith("#") or t.startswith('"'):
                i += 1; continue
            if t.startswith("\\"):
                i += 1; continue
            m = re.match(r"^([rRs])(\d*)(\.*)(?:\*(\d+)(?:/(\d+))?)?", t)
            if m and not parse_pitch_tok(t) and re.match(r"^[rRs]\d*\.*(\*\d+(/\d+)?)?$", t):
                d = self.length(m.group(2), m.group(3)) * (int(m.group(4)) if m.group(4) else 1)
                if m.group(5): d /= int(m.group(5))
                self.t += d; self.tie = False; i += 1; continue
            mq = re.match(r"^q(\d*)(\.*)$", t)
            if mq and self.last_chord is not None:
                self.add(self.last_chord, self.length(mq.group(1), mq.group(2))); i += 1; continue
            core = re.match(r"^[a-g](?:isis|eses|is|es|s)?[',]*[!?]?\d*\.*", t)
            p = parse_pitch_tok(core.group(0)) if core else None
            if p:
                letter, alter, oct_, dur, dots = p
                if self.rel is None: oct_ += getattr(self, "_fixed", 0)
                sa, mi = self.pitch(letter, alter, oct_)
                if self.rel is not None: self.rel = sa
                mul = re.search(r"\*(\d+)$", t)
                self.add(mi, self.length(dur, dots) * (int(mul.group(1)) if mul else 1))
                if t.endswith("~"): self.tie = True
                i += 1; continue
            i += 1

ENTRY = ("melody", "Melody", "melodie", "tune", "soprano", "sopranoMusic", "soprano_music", "right", "rightHand", "rh", "upper",
         "violinI", "ViolinI", "violin", "flute", "voice", "voiceOne", "music", "notes", "theme")

def read(src, entry=None):
    toks = tokenize(src)
    # top-level assignments:  name = { ... } | \relative p { ... } | << ... >> | "text" | #scheme
    vars_, rest, i, depth = {}, [], 0, 0
    while i < len(toks):
        if toks[i] in ("{", "<<"): depth += 1
        elif toks[i] in ("}", ">>"): depth -= 1
        if depth == 0 and i + 2 < len(toks) and re.fullmatch(r"[A-Za-z][A-Za-z_]*", toks[i]) and toks[i + 1] == "=":
            k = i + 2
            if toks[k] in ("{", "<<"):
                e = match_close(toks, k); vars_[toks[i]] = toks[k:e + 1]; i = e + 1; continue
            if toks[k] in ("\\relative", "\\fixed", "\\transpose", "\\new", "\\context"):
                kk = k
                while toks[kk] not in ("{", "<<"): kk += 1
                e = match_close(toks, kk); vars_[toks[i]] = toks[k:e + 1]; i = e + 1; continue
            vars_[toks[i]] = []; i = k + 1; continue
        rest.append(toks[i]); i += 1
    r = Reader(); r._fixed = 0; r.vars = vars_
    if entry:
        body = vars_[entry]
    else:
        body = rest
        # inside \score { ... }, if present
        if "\\score" in rest:
            k = rest.index("\\score") + 1; e = match_close(rest, k); body = rest[k + 1:e]
        if not any(parse_pitch_tok(x) for x in body if not x.startswith("\\")) and not any(x.startswith("\\") and x[1:] in vars_ for x in body):
            for name in ENTRY:
                if name in vars_: body = vars_[name]; break
    r.music(body, 0, len(body))
    if not r.ev:                                  # fall back to the first variable with notes
        for name in vars_:
            if r.has_notes(name):
                r = Reader(); r._fixed = 0; r.vars = vars_; r.music(vars_[name], 0, len(vars_[name])); break
    return {"time": r.time, "events": [[float(a), float(b), c] for a, b, c in r.ev]}

if __name__ == "__main__":
    print(json.dumps(read(open(sys.argv[1], encoding="utf-8").read())))
