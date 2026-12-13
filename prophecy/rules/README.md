# Prophecy Engine: core rule library

This is the single rule library behind the Prophecy Engine. The engine reads only from this library: one set of questions, one calculation pass, one Prophecy Report.

## Structure

| Folder | Tradition | Main texts |
|---|---|---|
| `parashara/` | Vedic (Parashari) | Brihat Parashara Hora Shastra; Phaladeepika (Mantreswara); Brihat Jataka (Varahamihira); Muhurta Chintamani (Daivajna Rama) |
| `kp/` | Krishnamurti Paddhati | KP Readers I–VI (K.S. Krishnamurti) |
| `jaimini/` | Jaimini | Jaimini Upadesa Sutras; K.N. Rao's chara dasha method; the Jaimini chapters of BPHS |
| `samudrika/` | Palmistry and Physiognomy literature pages (no readings of a person) | Brihat Samhita (Varahamihira), the chapters on the features of men and women; Hasta Samudrika |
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

## Report levels and safety (all traditions)

Visitors choose **Reserved**, **Candid** or **Explicit** (see `levels.json`):

- **Reserved:** gentle wording; health only as 'take care' periods.
- **Candid:** difficult periods named plainly; illnesses shown as body areas or themes; maraka periods as 'treated with caution'. Requires an 'I understand' tick.
- **Explicit:** the texts' full lists, including the illnesses they name (with a 'see a doctor' note) and maraka periods named as serious periods for health. Requires the warning tick and an 18+ confirmation.
- **Remedies** appear at any level only if the visitor ticks 'Show traditional remedies'.
- **Never, at any level:** predictions, direct or veiled, of the visitor's death, life span or a family member's death. Such rules are recorded as 'not_predicted'. Explicit reports include a general educational panel on what the texts say about longevity (`parashara/maraka.json`), not applied to the visitor's chart.
- All report wording is our own; modern copyrighted translations are never copied.
