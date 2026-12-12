# Dina (marriage match): why Kalaprakasika counts the 2nd as good and avoids the 22nd

Research for the owner, 2026-12-12. Sources are paraphrased; verse and page numbers point to the copies held locally.

## 1. What the engine does now

The South Indian Dina check (prophecy/js/match.js) follows KP Reader IV, the cited source:

- The count runs one way only, from the bride's star to the groom's.
- 4, 6, 9 and their repeats in the later rounds (13, 15, 18; 22, 24, 27) count as best.
- 1, 2, 8 and their repeats count as moderate.
- 3, 5 and 7 are bad, plus KP's quarter rules for the second and third rounds.
- The 27th agrees only when both Moons are in one sign. KP's own rule, added in Phase 3.

## 2. What Kalaprakasika says (Chapters XIII and XXXIII)

- **Chapter XIII, Dina.** Count from the bride's star to the groom's. The nine stars of each round are named:
  - 1 janma (birth)
  - 2 sampat (fortune)
  - 3 vipat (disaster)
  - 4 kshema (well-being)
  - 5 pratyara (obstruction)
  - 6 sadhaka (help)
  - 7 vadha (slaughter)
  - 8 maitra (friendship)
  - 9 parama maitra (close friendship)

  The groom's star should be the 2nd, 4th, 6th or 8th; the 3rd, 5th and 7th disagree. In the second round only one quarter each of those three stars is avoided; the third round has no fault. The 27th is avoided unless both stars are in one sign. **"Another asterism to be avoided is the 22nd, counting from the janma star of either"**, called vadha-vainasika, with its evils "set forth by Sage Kasyapa".
- **Chapter XXXIII, the star classes.**
  - Each round of nine carries the same names.
  - In the second round the bad stars are weaker, and in the third harmless.
  - **Vainasika is the 22nd star from one's birth star; it "indicates ruin".** The 88th star-quarter (pada) from one's birth quarter is also inauspicious. 88 quarters make exactly 22 stars, so this is the last quarter of the 22nd star.

## 3. Why the 22nd: it is the 7th (vadha) seen from the other side

A count of n stars one way is a count of 29 - n stars the other way, inclusive (for n of 2 or more). Worked out for every star:

| Groom from bride | Its class | Bride from groom | Its class |
|---|---|---|---|
| 22 | kshema (round 3) | **7** | **vadha (round 1, fully bad)** |
| 13 | kshema (round 2) | 16 | vadha (round 2, one quarter bad) |
| 4 | kshema (round 1) | 25 | vadha (round 3, no fault) |
| 2 | sampat | 27 | parama maitra |

So "the 22nd from either" means the following.

- **Bride's star 22nd from the groom's.** Then the groom's star is the 7th from hers, which every system already rejects.
- **Groom's star 22nd from the bride's.** Counted one way, the bride to the groom, this is a good star. Counted back, the bride sits on the groom's first-round vadha. This is the one case the rule adds.

The 4th and the 13th are not banned, because their reverse vadha falls in rounds where Kalaprakasika's own rule finds little or no fault. **The 22nd rule is Kalaprakasika's own Dina table applied from the groom's side too.** That is why only the 22nd is singled out.

## 4. The other books

- **KP Reader IV ("Vatham and Vainasikam", pp. 24-25).** The same pair, named the same way: if the groom's star is the 7th from the bride's (vatham), hers is the 22nd from his (vainasikam). KP says "such a combination does not receive the approval of the sages" and refers to Kasyapa's treatment of it, with his list of six star pairs whose union is short. Each of those six pairs is a 7th-star pair. KP applies the idea one way only (groom 7th from bride), so it never bans the groom's 22nd.
- **KP Reader IV also calls the 2nd auspicious:** "Sampath the second, Maithram the 18th are auspicious". It still lists 2, 11 and 20 among its moderate group. The 2nd as "good" is therefore not a real disagreement: KP's words and Kalaprakasika agree, and only KP's table puts it a grade lower.
- **Muhurta Chintamani VI.24, the Tara kuta (the engine's North Indian table).** Count both ways; a remainder of 3, 5 or 7 is bad in either direction. For the groom's star 22nd from the bride's, the reverse count is 7, so **the engine's own Ashtakoota Tara row already marks this pair down (1.5 of 3)**. Only the South Indian Dina row, following KP's one-way count, calls it "good". The two rows of the same report disagree on the same couple.
- **Jataka Parijata IX.78-80 and Phaladeepika (the special stars).** Both name a vainasika star, but as the **23rd**, in a list of special stars used for the birth chart and transits: janma, karma 10th, sanghatika 16th, samudaya 18th, adhana 19th, vainasika 23rd, then jati, desa and abhisheka. This is a different use (malefics on these stars), and the books differ on the number. The muhurta tradition (Kalaprakasika, KP Reader IV) uses the 22nd, and Kalaprakasika's 88th-quarter remark ties it to the 22nd exactly. Popular sites today repeat both numbers.
- **Kasyapa.** Both Kalaprakasika and KP cite the sage Kasyapa for this rule; his text is not held. One modern paper (IJSR, February 2016) reports that Kasyapa also allows exceptions for some pairs. It is not used: that journal appears on predatory-journal warning lists (Beall's list), and no Scopus or Web of Science indexing was found, so it does not meet the owner's rule for secondary sources (peer-reviewed, or a highly cited author).

## 5. Conclusion

- **The 22nd.** The rule is not arbitrary. It is the vadha (7th) star counted from the groom's side, and it stands on three supports:
  - Kalaprakasika's explicit rule, citing Kasyapa;
  - KP Reader IV's own vadha-vainasika passage, citing Kasyapa;
  - Muhurta Chintamani's two-way Tara count, which the engine already uses.

  KP's Dina table omits it only because it counts one way.
- **The 2nd.** Sampat ("fortune") is good in every text, KP's own words included. Showing it as "moderate" is only KP's table grade.
- **The 9th.** Kalaprakasika's list of good stars (2, 4, 6, 8) leaves out the 9th, but its Chapter XXXIII calls the 9th, parama maitra, "easy victory". KP rates it best. It should stay good.

## 6. The owner's decision (2026-12-12)

Keep KP Reader IV's table, with two additions, now in prophecy/js/match.js and tested in prophecy/tests/match_test.js:

1. The 22nd counted from either partner's side is avoided (vadha-vainasika), so the Dina row agrees with the report's
   own Tara row and with KP's own passage on this pair.
2. The 2nd is shown as good.
