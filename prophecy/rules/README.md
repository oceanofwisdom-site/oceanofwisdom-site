# Prophecy Engine: core rule library

This is the single rule library behind the Prophecy Engine. The engine reads only from this library: one set of questions, one calculation pass, one Prophecy Report.

## Structure

| Folder | Tradition | Main texts |
|---|---|---|
| `parashara/` | Vedic (Parashari) | Brihat Parashara Hora Shastra; Phaladeepika (Mantreswara); Brihat Jataka (Varahamihira); Muhurta Chintamani (Daivajna Rama) |
| `kp/` | Krishnamurti Paddhati | KP Readers I–VI (K.S. Krishnamurti) |
| `jaimini/` | Jaimini | Jaimini Upadesa Sutras; K.N. Rao's chara dasha method; the Jaimini chapters of BPHS |
| `samudrika/` | Face, palm and thumb | Brihat Samhita (Varahamihira), the chapters on the features of men and women; Hasta Samudrika |
| `nadi/` | Nadi thumb tradition | Pattern classification and an explainer only (the leaves are private manuscripts) |
| `chinese/` | Four Pillars (BaZi) | Yuan Hai Zi Ping; Zi Ping Zhen Quan; Tong Shu almanac |
| `arab/` | Arab–Persian astrology | Kitab al-Tafhim (Al-Biruni); Abu Ma'shar on the revolutions of the years of nativities |
| `western/` | Western | Tetrabiblos (Ptolemy); Christian Astrology (William Lilly) |
| `numerology/` | Lo Shu grid; Indian (Chaldean) numerology | The standard modern methods; Cheiro's Book of Numbers |

## Rule format

Every rule file is JSON. Every rule records where it comes from and how sure we are of it:

- `source`: the book and the chapter or section, where known.
- `status`, one of:
  - `text-verified`: checked against a scan or translation of the book itself.
  - `standard`: a widely published standard rule, taken from general knowledge of the tradition. It still needs checking against the text.
  - `school-choice`: schools disagree. We record the options, which one the engine uses, and why.
  - `popular`: widely practised but not found in the main text. The report says so.
- `uses`: which report sections the rule feeds.

The engine's report only uses rules marked `text-verified`, `standard` or `school-choice`. A rule marked `popular` is shown with a note saying where it comes from.

## Safety rules (all traditions)

- No predictions of death, life span, serious illness, accidents, divorce or pregnancy. Rules about these exist in the texts, but the engine doesn't use them.
- Health appears only as gentle "take care" periods, with advice to see a doctor.
- All wording in the report is our own. We follow the books' rules, but we don't copy modern copyrighted translations.
