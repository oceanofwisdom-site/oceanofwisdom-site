# Data for the Nakshatra Knowledge Library generator.
# Every entry is paraphrased from the cited source unless marked as a quotation.
# Sources (short codes):
#   BJ  = Brihat Jataka ch. XVI, tr. N. Chidambaram Iyer (1885, public domain) - quoted verbatim
#   BS  = Brihat Samhita, tr. V. Subrahmanya Sastri & M. Ramakrishna Bhat (1946), Adh. XCVIII and CI - paraphrased
#   RK  = Raj Kumar, Role of Nakshatra in Astrology (2013) - paraphrased
#   NR  = Dr N.V.R.A. Raja, Significance of Nakshatras (Stellar) in Jyothisha - paraphrased
#   DV  = Deepak Vishwanathan, Secrets of Nakshatras (2016) - paraphrased
#   MC  = Muhurta Chintamani VI (already in prophecy/rules/match/marriage_kuta.json)
#   PD  = Phaladeepika (already in prophecy/rules/parashara/gochara_effects.json)

NAMES = ["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu",
 "Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra",
 "Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha",
 "Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"]

LORDS = ["Ketu","Venus","Sun","Moon","Mars","Rahu","Jupiter","Saturn","Mercury"]

# BS XCVIII.4-5 (verbatim list order, Ashwini first)
DEITY_BS = ["the Ashvins (divine physicians)","Yama","Agni (Fire)","Prajapati / Brahma (the Creator)",
 "Soma (the Moon)","Rudra","Aditi","Brihaspati (Jupiter)","the Serpents (Sarpa)","the Pitris (Manes)",
 "Bhaga","Aryaman","Savitar","Tvashtar","Vayu (Wind)","Indra-Agni","Mitra","Indra","Nirriti",
 "Apah (the Waters)","the Vishvedevas","Vishnu","the Vasus","Varuna","Aja Ekapad","Ahir Budhnya","Pushan"]

# Symbols: NR / DV (modern compilations of the traditional images); variants kept
SYMBOL = ["horse's head","yoni (DV) / triangle of three stars (NR)","flame / razor; spear (DV)",
 "ox-cart or chariot wheel (DV)","deer's head","teardrop (NR, DV)","bow and quiver","cow's udder (DV); arrow (NR)",
 "coiled serpent","royal throne (DV); plough form (NR)","front legs of a bed / hammock",
 "back legs of a bed","hand / closed fist","bright jewel / pearl","young sprout swaying in the wind (grass shoot)",
 "triumphal arch decked with leaves / potter's wheel","lotus; triumphal arch (DV)","circular amulet / earring / umbrella",
 "bunch of roots tied together","winnowing fan / elephant tusk","elephant tusk / small bed",
 "ear; three uneven footprints","drum (mridanga) / flute","empty circle (a hundred physicians)",
 "front legs of a funeral cot / two-faced man","back legs of a cot / twins","fish (pair of fish)"]

GANA = {}
for n in ["Anuradha","Punarvasu","Mrigashira","Shravana","Revati","Swati","Ashwini","Hasta","Pushya"]: GANA[n]="Deva"
for n in ["Purva Phalguni","Purva Ashadha","Purva Bhadrapada","Uttara Phalguni","Uttara Ashadha","Uttara Bhadrapada","Rohini","Bharani","Ardra"]: GANA[n]="Manushya"
for n in ["Magha","Ashlesha","Dhanishta","Jyeshtha","Mula","Shatabhisha","Krittika","Chitra","Vishakha"]: GANA[n]="Rakshasa"

YONI = {"Ashwini":("Horse","M"),"Shatabhisha":("Horse","F"),"Bharani":("Elephant","M"),"Revati":("Elephant","F"),
 "Pushya":("Ram / sheep","M"),"Krittika":("Ram / sheep","F"),"Rohini":("Serpent","M"),"Mrigashira":("Serpent","F"),
 "Mula":("Dog","M"),"Ardra":("Dog","F"),"Ashlesha":("Cat","M"),"Punarvasu":("Cat","F"),
 "Magha":("Rat","M"),"Purva Phalguni":("Rat","F"),"Uttara Phalguni":("Cow","M"),"Uttara Bhadrapada":("Cow","F"),
 "Swati":("Buffalo","M"),"Hasta":("Buffalo","F"),"Vishakha":("Tiger","M"),"Chitra":("Tiger","F"),
 "Jyeshtha":("Deer (Raman: hare)","M"),"Anuradha":("Deer (Raman: hare)","F"),
 "Purva Ashadha":("Monkey","M"),"Shravana":("Monkey","F"),"Purva Bhadrapada":("Lion","M"),"Dhanishta":("Lion","F"),
 "Uttara Ashadha":("Mongoose (MC); cow (Kalaprakasika)","M")}
YONI_ENEMY = {"Horse":"Buffalo","Buffalo":"Horse","Lion":"Elephant","Elephant":"Lion","Ram / sheep":"Monkey","Monkey":"Ram / sheep",
 "Mongoose (MC); cow (Kalaprakasika)":"Serpent","Serpent":"Mongoose","Deer (Raman: hare)":"Dog","Dog":"Deer","Cat":"Rat","Rat":"Cat","Tiger":"Cow","Cow":"Tiger"}

NADI = {}
for n in ["Ashwini","Ardra","Punarvasu","Uttara Phalguni","Hasta","Jyeshtha","Mula","Shatabhisha","Purva Bhadrapada"]: NADI[n]="Adi (Vata)"
for n in ["Bharani","Mrigashira","Pushya","Purva Phalguni","Chitra","Anuradha","Purva Ashadha","Dhanishta","Uttara Bhadrapada"]: NADI[n]="Madhya (Pitta)"
for n in ["Krittika","Rohini","Ashlesha","Magha","Swati","Vishakha","Uttara Ashadha","Shravana","Revati"]: NADI[n]="Antya (Kapha)"

# NR's tatva table: 1-5 Prithvi, 6-11 Jala, 12-17 Tejas, 18-22 Vayu, 23-27 Akasha
def tatva(i):
    return "Prithvi (earth)" if i<5 else "Jala (water)" if i<11 else "Tejas (fire)" if i<17 else "Vayu (air)" if i<22 else "Akasha (ether)"
# NR guna by star lord
GUNA_BY_LORD = {"Ketu":"Tamasic","Venus":"Rajasic","Sun":"Rajasic","Moon":"Rajasic","Mars":"Tamasic","Rahu":"Tamasic","Jupiter":"Sattvic","Saturn":"Tamasic","Mercury":"Sattvic"}
# RK ch.11 §6: dosha of each nakshatra
DOSHA = ["Vata","Pitta","Kapha","Kapha","Pitta","Vata","Vata","Pitta","Kapha","Kapha","Pitta","Vata","Vata","Pitta",
 "Kapha","Kapha","Pitta","Vata","Vata","Pitta","Kapha","Kapha","Pitta","Vata","Vata","Pitta","Kapha"]
# BS XCVIII.6-11 activity class
CLASS = {}
for n in ["Uttara Phalguni","Uttara Ashadha","Uttara Bhadrapada","Rohini"]: CLASS[n]="Dhruva / fixed - coronations, planting, foundations, lasting works"
for n in ["Mula","Ardra","Jyeshtha","Ashlesha"]: CLASS[n]="Tikshna / sharp - harsh and forceful acts (classical list is of hostile acts)"
for n in ["Purva Phalguni","Purva Ashadha","Purva Bhadrapada","Bharani","Magha"]: CLASS[n]="Ugra / fierce - confronting opponents, demolition, fire and weapons"
for n in ["Hasta","Ashwini","Pushya"]: CLASS[n]="Kshipra / swift - trade, pleasures, study, ornaments, fine arts, skilled work, medical treatment, travel"
for n in ["Anuradha","Chitra","Revati","Mrigashira"]: CLASS[n]="Mridu / tender - friendships, union, new clothes and ornaments, auspicious rites, music"
for n in ["Krittika","Vishakha"]: CLASS[n]="Mishra / tender-sharp - mixed results"
for n in ["Shravana","Dhanishta","Shatabhisha","Punarvasu","Swati"]: CLASS[n]="Chara / movable - short-term and moving things (travel, vehicles)"
# BS CI translator's classification of the birth-star effects
BS_CLASS = {"Ardra":"Bad","Ashlesha":"Bad","Hasta":"Bad","Vishakha":"Bad","Anuradha":"Bad","Jyeshtha":"Bad","Punarvasu":"Not very good"}
# PD vishaghati via RK ch.6 §4.3: 4 ghatis starting at this ghati from the star's start
VISHA = {"Ashwini":51,"Bharani":25,"Purva Ashadha":25,"Uttara Bhadrapada":25,"Krittika":31,"Punarvasu":31,"Magha":31,"Revati":31,
 "Rohini":41,"Mrigashira":15,"Swati":15,"Vishakha":15,"Jyeshtha":15,"Ardra":22,"Hasta":22,"Pushya":21,"Chitra":21,
 "Purva Phalguni":21,"Uttara Ashadha":21,"Ashlesha":33,"Uttara Phalguni":19,"Shatabhisha":19,"Anuradha":11,"Shravana":11,
 "Dhanishta":11,"Mula":57,"Purva Bhadrapada":17}
# Exaltation / debilitation points (BJ I; standard)
EXALT = {"Ashwini":"Sun exalted (deep point 10 Aries, pada 4)","Krittika":"Moon exalted (deep point 3 Taurus, pada 2)",
 "Dhanishta":"Mars exalted (deep point 28 Capricorn, pada 2)","Hasta":"Mercury exalted (deep point 15 Virgo, pada 2)",
 "Pushya":"Jupiter exalted (deep point 5 Cancer, pada 1)","Revati":"Venus exalted (deep point 27 Pisces, pada 4)",
 "Swati":"Saturn exalted (deep point 20 Libra, end of pada 4); Sun debilitated (deep point 10 Libra, pada 2)",
 "Vishakha":"Moon debilitated (deep point 3 Scorpio, pada 4)","Ashlesha":"Mars debilitated (deep point 28 Cancer, pada 4)",
 "Uttara Bhadrapada":"Mercury debilitated (deep point 15 Pisces, pada 4)","Uttara Ashadha":"Jupiter debilitated (deep point 5 Capricorn, pada 3)",
 "Chitra":"Venus debilitated (deep point 27 Virgo, pada 2)","Bharani":"Saturn debilitated (deep point 20 Aries, start of pada 3)"}

# BJ XVI verbatim (Iyer 1885)
BJ = {
"Ashwini":"will be fond of ornaments, will be of fine appearance, will be popular, skilled in work and intelligent.",
"Bharani":"will be successful at work, truthful, free from diseases, able and free from grief.",
"Krittika":"will be a glutton, fond of the wives of other men, of bright appearance and of wide-spread fame.",
"Rohini":"will be truthful, will not covet the property of other men, will be of cleanly habits, of sweet speech, of firm views, and of fine appearance.",
"Mrigashira":"will be of no firm principles, will be able, timid, of good speech, of active habits, rich and will indulge in sexual pleasures.",
"Ardra":"will be insincere, of irascible temper, ungrateful, troublesome and addicted to wicked deeds.",
"Punarvasu":"will be devout and of patient habits, will live in comfort, will be good-natured, quiet, of wrong views, sickly, thirsty and pleased with trifles.",
"Pushya":"will have a control over his desires, will be generally liked, learned in the Sastras, rich and will be fond of acts of charity.",
"Ashlesha":"will not be attentive to the work of other men, will be a promiscuous eater, will be sinful, ungrateful and skilled in cheating other men.",
"Magha":"will have numerous servants, will worship the Devas and Pitris and will be engaged in important works.",
"Purva Phalguni":"will be of sweet speech, will be liberal in his gifts, of wandering habits and will serve under kings.",
"Uttara Phalguni":"will be generally liked, will earn money by his learning and will live in comfort.",
"Hasta":"will be of active habits, full of resources, shameless, merciless and a thief and a drunkard.",
"Chitra":"will wear cloths and flowers of various colors and will have beautiful eyes and limbs.",
"Swati":"will be of a mild and quiet nature, will control his passion, will be skilled in trade, will be merciful, unable to bear thirst, of sweet speech and disposed to do acts of charity.",
"Vishakha":"will be jealous of another's prosperity, will be a niggard, of bright appearance, of distinct speech, skilled in earning money and disposed to bring about quarrels among men.",
"Anuradha":"will be rich, will live in foreign lands, will be unable to bear hunger and disposed to wander from place to place.",
"Jyeshtha":"will have few friends, will be very cheerful, virtuous, and of irascible temper.",
"Mula":"will be haughty, rich, happy, not disposed to injure other men, of firm views and will live in luxury.",
"Purva Ashadha":"will have an agreeable wife, will be proud and attached to friends.",
"Uttara Ashadha":"will be obedient, will be learned in the rules of virtue, will possess many friends, will be grateful and return favors received and will be generally liked.",
"Shravana":"will be prosperous and learned, will have a liberal-minded wife, will be rich and of wide-spread fame.",
"Dhanishta":"will be liberal in gifts, rich, valiant, fond of music and will be a niggard.",
"Shatabhisha":"will be harsh in his speech, will be truthful, will suffer grief, will conquer his enemies, will thoughtlessly engage in work and will be of independent ways.",
"Purva Bhadrapada":"will suffer from grief, will place his wealth at the disposal of his wife, will be of distinct speech, will be skilled in earning money and will be a niggard.",
"Uttara Bhadrapada":"will be an able speaker, will be happy, will possess children and grand-children, will conquer his enemies and will be virtuous.",
"Revati":"will possess perfect limbs, will be liked by all the people, will be deeply learned, will never covet the property of other men and will be rich."}
BJ_VERDICT = {"Krittika","Mrigashira","Ardra","Ashlesha","Hasta","Vishakha"}  # moral/sexual verdicts -> reference only in engine

# BS CI paraphrase where the 1946 translation differs in wording from Iyer (slokas 3-6 missing in the scan)
BS = {
"Ashwini":"fond of ornaments, lovely, liked by all, clever and intelligent (sl.1).",
"Bharani":"carries a purpose through to the end, truthful, free of illness, clever and happy (sl.1).",
"Krittika":"eats much, drawn to others' spouses, brilliant in appearance, famous (sl.2).",
"Rohini":"truthful, pure, sweet-tongued, settled mind, lovely (sl.2).",
"Uttara Phalguni":"loved by all, earns by own learning, pleasure-loving and happy (sl.7).",
"Hasta":"industrious, impudent, fond of drink, merciless, thievish (sl.7).",
"Chitra":"wears beautiful garments and flowers; beautiful eyes and limbs (sl.8).",
"Swati":"modest, clever in trade, compassionate, sweet in speech, virtuous (sl.8).",
"Vishakha":"envious, covetous, bright, a clever talker, quarrelsome (sl.9).",
"Anuradha":"opulent, lives abroad, cannot endure hunger, roams (sl.9).",
"Jyeshtha":"few friends, contented, virtuous, very irritable (sl.10).",
"Mula":"proud, wealthy, happy, soft-natured, firm-minded, lives in luxury (sl.10).",
"Purva Ashadha":"amiable spouse, proud, firm in friendship (sl.11).",
"Uttara Ashadha":"well-behaved, righteous, many friends, grateful, amiable (sl.11).",
"Shravana":"learned, generous spouse, wealthy, famous (sl.12).",
"Dhanishta":"liberal, wealthy, courageous, fond of music, greedy (sl.12).",
"Shatabhisha":"truthful, unfortunate, conquers enemies, daring, hard to win over (sl.13).",
"Purva Bhadrapada":"afflicted, ruled by the spouse, wealthy and clever, but miserly (sl.13).",
"Uttara Bhadrapada":"clever speaker, happy, has children, overcomes enemies, virtuous (sl.14).",
"Revati":"symmetrical body, liked by all, courageous, clean, wealthy (sl.14)."}

# NR general descriptors (short paraphrase) and NR pada traits (paraphrased; ! = character verdict, X = family-loss line not reproduced)
NR = {
"Ashwini":("very active, tidy, quick; intelligent, learned, religious, ambitious, social.",
  ["restless mind, tale-bearing, ! enjoys at others' cost","religious work, sizes people up, absorbs good qualities","good counsellor, interest in astrology, jovial","truthful, clever, wealthy"]),
"Bharani":("respects parents, comfortable, healthy, talented, keeps promises, appreciated; light sleeper; women career-minded leaders.",
  ["wins over opponents, able body, easily provoked","intelligent, respected, ! weakness for the opposite sex","easily provoked, good stamina, haughty","easily provoked, strong, ! poor company"]),
"Krittika":("clever in trade, honoured by government, wealth by fair means, educated, famous, devout, strong, good eater, helpful.",
  ["kind to animals, weak health, knowledgeable","loses self-control easily, indifferent to ritual, displeases others","lazy, ! bad thoughts, short temper","pensive, quarrelsome yet humble"]),
"Rohini":("attractive eyes, soft-spoken, affectionate to spouse, famous, learned, hard-working, orthodox, charitable, wealthy; can become fault-finding.",
  ["good looks, roams, greedy","speaks well, honest, controls senses","loves songs, likes magic, happy","grateful, pleasure-loving, widely known"]),
"Mrigashira":("strong body, sincere, quick learner, creative; music and drama, travel, timid, rich, healthy, hard-working, succeeds; can be cynical.",
  ["short temper, rich, defeats enemies","! drawn to the opposite sex, mild, envious","jovial, god-fearing, intelligent","clever, easily provoked, passionate"]),
"Ardra":("calm in hardship, travel and foreign work, religious, responsible, artistic, brave, litigious, passionate; learned but can be harsh.",
  ["good heart, ! attracted to the opposite sex, intelligent","tactful, talkative, frank","poor health, tale-bearing, anger","! unclean habits, temper, ! bad mind"]),
"Punarvasu":("good-natured, cultured, helpful, alternating success and failure, truthful, contented, liked by relatives; frequent illness.",
  ["hard of hearing, pleasure-loving, quick temper","pensive, religious, good manners","roams, long-lived, greedy","good deeds, fair, speaks well"]),
"Pushya":("healthy, obedient to parents, affectionate, intelligent, popular, controls passions, learned, wealthy, charitable, meditative; can be litigious.",
  ["intelligent, charitable, likes solitude","preaches, slow to act, rich","clever, loved by kin, jovial","! drawn to the opposite sex, easily provoked, unsympathetic"]),
"Ashlesha":("wanderer, limited resistance to disease, weight gain in middle age; music, adventure, good listener, melancholic, protects elders, fearless, conquers enemies; poor at adjusting.",
  ["rich, jovial, well known","religious, fairly good-looking, uncharitable","slow to act, provokes others, lethargic","! low company, weak health, little ability"]),
"Magha":("friendly, proud of wealth, travels, has servants, patient, law-abiding, magnetic, healthy, charitable, pilgrimages, famous; poor at reckless business.",
  ["reads people, bloodshot eyes, eats well","weak hearing, wastes money, ! liar","! harsh temperament, ! covets others' wealth, strong","skin trouble, dominated by the opposite sex, sweet speech"]),
"Purva Phalguni":("attractive, pleasing manners, government links, skilled with instruments, sweet voice, politics, learned and wealthy, handicrafts; sometimes harsh speech.",
  ["merchant, courageous, lazy","loves plants, clean, unlucky","respected, amiable, ! oversexed","mark on body, sad look, ! sinful"]),
"Uttara Phalguni":("charitable, kind, patient, famous, straightforward, strong, ambitious, princely, popular, earns by learning, healthy, devout.",
  ["pleasing talk, courageous, rich","meat-eater, not wealthy, unsteady mind","loves animals, faithful, knowledgeable","X (family-loss line not reproduced), ! ungrateful, ! sinful"]),
"Hasta":("famous, religious, wealthy; tall and thin; diplomatic, all-round knowledge without formal education, tactful, business mind; wealth comes late.",
  ["fond of domestic animals, ! untruthful, short-tempered","likes dance and song, good-natured","not healthy, business, ! bad-minded","liked by mother, joyful, good status"]),
"Chitra":("defeats enemies, politics, intelligent, healthy, looks younger; slow, hard-hearted, sleepless, thrifty, strong, learned, wealth by trade, easily cheated.",
  ["roams, eye trouble, strong","unsteady mind, loves comfort, poor","courageous, educated, famous","brave, overcomes enemies, cunning"]),
"Swati":("handsome, jolly, wealth from authority; cordial, trader, seeks fame, hard-working, devout, kind-spoken, learned, government links; strong wish for financial success.",
  ["good speaker, courageous, scientific","pleasure-seeking, truthful, acts secretly","famous, harsh, bad temper","intelligent, loves beautiful things, ! bad company"]),
"Vishakha":("religious, ritual-minded, unstable, unfriendly; law-abiding, quarrelsome, talented, miserly yet wasteful, philosophical, convincing speaker; slow long-term gains.",
  ["! business cheats, envious","mirthful, boastful, short","! lacks morals, small frame, happy","good brain, rich, artistic"]),
"Anuradha":("lustrous, famous, enthusiastic, defeats enemies, many arts; faces obstacles; travels abroad, good health, rich, thrifty, harsh speech, protects parents, keeps promises, acquires property.",
  ["truthful, scripture-minded, good deeds","loves song, esteemed, lucky","educated, good-looking, humorous","timid, ! untruthful, mark on body"]),
"Jyeshtha":("lustrous, famous, rich, brave, good talker; hard-hearted, angry, few friends, arts and crafts, fearless speaker, organiser, content.",
  ["writer, arrogant, humorous","poor health, likes songs, clean","rears animals, ! mean-minded, bad temper","! unkind, ! deceives, fights"]),
"Mula":("financially successful, comfortable, philosophical, inquisitive; highly educated, loved, wealthy, sleeps much, selfish, slow and steady, independent, shelters others.",
  ["stomach trouble, dull, arrogant","educated, ! untruthful, strong body","inactive, magician, passionate","well built, conquers, clever"]),
"Purva Ashadha":("intelligent, convincing, proud, influences the masses; princely life, liked by the opposite sex, truthful, loves learning, charitable, happy marriage, frank.",
  ["esteemed, low fertility, brave","narrow-minded, ! lacks morals, sickly","rich, illness, clean","well built, brave, truthful"]),
"Uttara Ashadha":("persistent worker when interested, slow to trust; good habits and character, many friends, famous, grateful, wealth by trade and service, law-respecting.",
  ["charitable, clever, broad-minded","thrifty, tactful, arrogant","bulky, boastful, ! cruel","business, stamina, wealthy"]),
"Shravana":("learned in scripture, many children and friends, defeats enemies; well educated, healthy, economical, philosophical, famous, loving partner, comfortable life.",
  ["big body, clever, virtuous","thrifty, keeps apart, greedy","rich, not healthy, passionate","spends for good causes, ! weak character, charitable"]),
"Dhanishta":("excellent behaviour, practical, rich, powerful, kind; lean and tall, good immunity; music and arts, bold, unsteady mind, promotions, philosophical reading.",
  ["bulky, ! unscrupulous, ! cruel","not rich, ! bad mind, quarrels","truthful, good figure, proud","! guilty conscience, rich, harsh"]),
"Shatabhisha":("brave, clever, defeats enemies; simple and principled; science and research; changeable; famous, learned, government links, family worries, loves family, charitable, acts without forethought.",
  ["beautiful, liberal, happy","short temper, easily provoked, ! sinful","liver trouble, noble acts, rich","good conduct, clever worker, happy"]),
"Purva Bhadrapada":("controls senses, intelligent, artistic, defeats enemies, risk-taker, charming; good personality, law-related, healthy and wealthy, fine orator, dutiful to parents.",
  ["loves spouse, healthy, envious","happy, pious, strong-willed","honoured, joyous, composes songs","beautiful, truthful, miserly"]),
"Uttara Bhadrapada":("rich, famous, virtuous, values knowledge, loving and merciful, fortune far from birthplace, harmonious marriage, children a joy; disciplined, litigant, large family.",
  ["easily provoked, unsteady mind, popular","clever, not rich, good qualities","slow to grasp, anger, religious","short temper, likes songs, envious"]),
"Revati":("amicable, controls senses, wealth by just means, sharp; short-tempered and firm in principle, very religious; famous, rich, brave, landed property, charitable, modest.",
  ["joyous, arrogant, clever","short temper, slender, debts","not rich, not clever, ! poor manners","truthful, beats opponents, clean"])}

# DV one-line theme (paraphrased)
DV = {
"Ashwini":"Mars-like through Ketu: daring, impulsive starter; healing and fast travel; doctors and surgeons.",
"Bharani":"Mars sign, Venus star: passion and creativity under strain; heavy consequences for small mistakes; carers, counsellors, nurses.",
"Krittika":"cutting, direct, critical; noble leader; in the Taurus part softer, artistic, a fine cook.",
"Rohini":"Moon star in Venus sign: charm, fertility, growth, family; stubborn and luxury-loving (Rahu strong here).",
"Mrigashira":"the searching deer: research, travel, sales, media; fast and restless, sharp in debate.",
"Ardra":"Rahu and Rudra: upheaval that clears the old; sharp, shrewd, material; sorrow that transforms.",
"Punarvasu":"Jupiter and Aditi: return and renewal; optimistic teacher, lucky, resilient, wants little.",
"Pushya":"nourisher; Saturn's discipline with Jupiter exalted: early obstacles, steady rise to the top.",
"Ashlesha":"serpent intensity: memory, intuition, persuasion and control; Mars debilitated here.",
"Magha":"throne of the ancestors: authority, tradition, fame; inwardly humble under Ketu.",
"Purva Phalguni":"Venus in Leo: performers, artists, charisma, enjoyment; risk of indulgence and arrogance.",
"Uttara Phalguni":"Aryaman: friendship, loyalty, duty; government in the Leo part, analysis and healing in the Virgo part.",
"Hasta":"skilled hands, craft, hard work, wit and imagination.",
"Chitra":"the divine architect: design, beauty, people-skills in the Libra part.",
"Swati":"wind and the sprout: independence, trade, flexibility; struggles early, then gains.",
"Vishakha":"goal-driven, diplomacy, judges; long-term gains.",
"Anuradha":"Mitra: friendship, organisation, devotion under Saturn's discipline.",
"Jyeshtha":"the eldest: protective authority, responsibility, intelligence.",
"Mula":"the root: investigation to the bottom, upheaval, research.",
"Purva Ashadha":"the invincible: conviction, persuasion, water and the sea.",
"Uttara Ashadha":"final victory: patient, career-minded, rises with alliances.",
"Shravana":"listening and learning: scholars, historians, travel.",
"Dhanishta":"rhythm and wealth: timing, music, real estate, acquisition.",
"Shatabhisha":"a hundred healers: inventors, scientists, technology, secrecy.",
"Purva Bhadrapada":"two-faced fire: idealism and extremes, transformation.",
"Uttara Bhadrapada":"the deep serpent: hard-working Pisces, compassion, service.",
"Revati":"the nourisher: care, social work, journeys, forgiveness."}

# RK ch.7 §4: career signature (illegal trades in the author's list are omitted)
PROF = {
"Ashwini":"army, police, combat sports, physicians and surgeons, health services, drug manufacture, research, horses and transport, mechanical and metallurgical engineering, iron and copper, speed sports, coaching, music and dance, baking and cooking. Being the first star, the native tends to excel in whatever field is taken up.",
"Bharani":"middle-level administration, agriculture, small industry or leather, automobiles, sport and recreation, acting, music, art, silk, jewellery, advertising, restaurants, tea, coffee or tobacco, criminal law, animal husbandry and veterinary work; for women also obstetrics, eye care and child welfare. Better success to the east. Many ups and downs, including in money.",
"Krittika":"administration, criticism and review, surgery, engineering, drafting, army, police and security, orphanages and old-age homes, tailoring, metallurgy, mining, gold- and ironsmithing, fire and firearms, explosives, chemicals, handicrafts. Slow worker who must speed up; succeeds away from home or abroad.",
"Rohini":"music, recreation and fashion; packaged food and drinks (milk, water), banking, textiles, automobiles, interior decoration, tourism and water transport; agriculture, gardening, floristry, botany and herbs.",
"Mrigashira":"real estate, textiles, fashion, cosmetics, building or farm supplies, music and dance, languages and romantic writing, tourism, teaching (physics); can shine as scholar, teacher, philosopher - but not in partnership business. Changes jobs often until about 32.",
"Ardra":"electrical, electronic and computer engineering, atomic and space work, radar, mathematics and physics, research, foreign languages, philosophy and psychology, anaesthesia and neurology, surgery, lasers, cinema and video, food processing, chemicals, pharmacy, animal handling. Tries to do many things at once.",
"Punarvasu":"business and foreign trade, travel and tourism, hotels, teaching literature, economics, philosophy, psychology, astrology, history, religion and mathematics, priesthood and temple trusts, charities, antiques, agriculture, acting, communication and transport. Shines in all fields except partnership business.",
"Pushya":"farming, dairy, animal husbandry, food production and distribution, hotels, politics, religious teaching, night work, psychology and counselling, ministers, charities, event management, overseas business, fisheries, forest and mineral produce, mining and petroleum, share market and financial management. All auspicious works except marriage succeed when begun in Pushya.",
"Ashlesha":"chemicals, pesticides, petroleum, liquids, tobacco, roots and fruits, diplomacy and confidential work, psychology, mathematics, hypnotism, stage magic, ayurvedic medicine, sales agents and trade counsellors, international trade, music, textiles, literature, art, sport, skilled crafts, stationery, tourism. (The author also lists illegal trades - omitted.)",
"Magha":"big business, politics, bureaucracy, sport, history, astrology, arts and drama, architecture, old and rare articles, heritage buildings. Inherits family property or knowledge; changes between job and business; rewarded by government for hard work.",
"Purva Phalguni":"music, singing, acting, modelling, stage management, recreation, interior decoration, photography, cosmetics, ladies' wear, perfume, jewellery, advertising and gifts, senior administration, diplomacy, textiles, automobiles, cotton, honey or salt, tourism, gynaecology, nursing, secretarial and reception work, matrimonial agencies, zoology, beauty.",
"Uttara Phalguni":"teaching, scientific research, mathematics, engineering, medicine, publishing, journalism, art, music, entertainment, counselling, social work - any public-contact profession. Hard-working and thorough.",
"Hasta":"handicrafts and skilled hand-work, toys, packaging, ceramics, printing and publishing, interior decoration, comedy, news-reading, textiles, farming, small or medium shops. Frequent ups and downs at work and in mood; can be let down by colleagues or family.",
"Chitra":"surgery and plastic surgery, herbal discovery, martial professions, fashion and cosmetics, architecture and vastu, construction, skilled craft, instruments and tools, story writing, printing and publishing, cinema and theatre, music, photography, logistics.",
"Swati":"big business, space, mechanical and aeronautical engineering, research, computers and electronics, pressurised-air or fast-moving instruments, transport, stage management, music (wind instruments), cinema, ready-made garments, reception, teaching and training, wrestling, self-employment, gold and jewellery, travel, cooking. Struggles in the twenties for want of confidence.",
"Vishakha":"big business, politics, high-responsibility posts, banking, oratory and preaching, mathematics, economics, teaching, labour leadership, revenue, excise and customs, art and scholarship, sport, construction, textiles, agriculture. Changes job or profession often.",
"Anuradha":"business, judiciary, trade, management, mining, metal ores and petroleum, diplomacy, research and science, economics and statistics, psychology and counselling, astrology, intelligence services, criminology, music and cinema, tourism and pilgrimage. Starts earning young; in the 10th, reaches goals even with help from rivals.",
"Jyeshtha":"politics, bureaucracy and government, administration and management, commerce bodies, armed forces and police, forests, merchant navy, communications, surgery, security and fire services, chemical and civil engineering, cinema and TV, sport, news-reading, prison administration. Earns by own effort, usually far from birthplace.",
"Mula":"medicine and para-medicine, pharmacy, ayurveda, dentistry, flowers, roots, fruits, herbs and forest produce, psychology, police and army, research, bio-science, ministers, counselling, business, magistracy, wrestling. Frequent job changes; earns better abroad.",
"Purva Ashadha":"navy and merchant navy, sailing, fisheries, water transport, weapons, refining of minerals, oils and chemicals, communication, social welfare, silk, cotton, rubber or sugar, packaging, civil aviation, overseas travel, management, counselling, teaching, stage and dance; also medicine and fine arts. Finds small decisions hard.",
"Uttara Ashadha":"engineering, bureaucracy, politics, military, business and revenue management, spiritual leadership, counselling and psychology, combat sports, animal training, law and judiciary, teaching, mining. Rises gradually and steadily.",
"Shravana":"hotels, restaurants and travel agencies; university teaching, research, translation and education; recording, telephones and sound systems; music instruments; stage management; mechanical and technical work; oil and petroleum; medicine and pharmacy; spiritual healing and preaching; social and charitable work.",
"Dhanishta":"science, physics, computers and electronics, history, banking and finance, intelligence services, law, surgery, house construction and real estate, gold, silver and gems, music, dance and singing, musical instruments, stage, occult sciences, holistic healing, astrology. Relationship problems possible; if afflicted, misused energy.",
"Shatabhisha":"electrical and electronic technology, radar, space and aeronautics, pilots, radio, nuclear physics, laser and robotic surgery, medicines and herbs, petroleum and plastics, waste and recycling, film, music, fashion and modelling, photography, research, invention, intelligence work, motor manufacture, mind games, meditation and yoga teaching.",
"Purva Bhadrapada":"business, banking, government, revenue, teaching, music, acting, writing mysteries and thrillers, psychology, research, surgery, astrology, fire, leather and metal work, welding, forging, baking, gold- and ironsmithing. (The author's list also has violent trades - omitted.)",
"Uttara Bhadrapada":"fine arts, music and poetry, writing, social work, philosophy, research, charity, Vedic study and ritual, meditation, holistic medicine, history, archaeology. Career turns sharply after marriage; may travel far or renounce.",
"Revati":"academic and scientific work, historical and religious research, literature, ancient culture, medicine, poetry, banking and revenue, teaching, acting and art, music, transport and communication, charities. Independent, rises by own effort, settles far away; does not stay long in one job."}

# RK ch.11 §6 remedies (paraphrased; gems as printed by the author)
REM = {
"Ashwini":["Mantra: 'Om Gam Ganapataye Namah' (Ganesha, for Ketu); the Moon stotra 'Dadhi-shankha-tusharabham ...'.","Charity: feed a black dog, a blind person, monkeys; give milk, rice, red lentils, sugar or a black-and-white blanket to a child or someone in need.","Gem (author's): cat's eye, 3 ratti, in gold, middle finger, Wednesday or Friday after sunset."],
"Bharani":["Worship Shiva, Mahakali or Yama; japa of 'Om Namah Shivaya'.","Feed a black cow with jowar or green fodder; respect brothers, sisters-in-law and young girls.","Gem (author's): red coral, 9 ratti, in silver, ring finger, Tuesday morning. The author notes these natives should be careful about accidents."],
"Krittika":["Pray to Hanuman; offer water with sugar and a pink flower to the Sun; Gayatri japa.","Wear orange, saffron, red or yellow; feed ants rice, sugar or sesame at sunset.","Gem (author's): ruby in gold, ring finger, Sunday morning."],
"Rohini":["Serve and feed cows; serve artisans.","Japa for Shiva or the Moon; the Gayatri mantra.","Gem (author's): pearl, 6 ratti, in silver, Monday in the waxing Moon, before 6 am or after 7 pm."],
"Mrigashira":["Worship Parvati and Hanuman; the Moon mantra.","Feed monkeys; donate blood.","Gem (author's): red coral 5 or 7 ratti in gold."],
"Ardra":["Worship Shiva and/or Durga; Rudrabhishekam or the Rudrashtakam.","Propitiate Mercury or the planet in the star.","On a Sunday evening release coconut, barley, coal (or a copper pair of snakes) into running water."],
"Punarvasu":["Worship Aditi, Durga, Lakshmi or Kali; propitiate Mercury and Jupiter.","Fast on Thursdays; wear yellow; avoid meat and alcohol; respect elders.","Gem (author's): yellow sapphire (pukhraj) 5 ratti in gold, index finger, Thursday between noon and 3 pm."],
"Pushya":["Jupiter and Moon mantras; Maha Mrityunjaya japa.","Serve cows, teachers and priests; feed fish with flour balls.","Gem (as printed by the author): diamond 3 ratti in gold or platinum, ring finger, Friday 7-10 am - note this is Venus's stone, unusual for Saturn's star; check the chart before using."],
"Ashlesha":["Offer milk to serpent shrines; worship Shiva, 'Om Namah Shivaya' or the Gayatri.","Feed green grass to cows, especially on Wednesdays; help poor students.","Gem (author's): emerald or pearl in silver, little finger, Wednesday morning."],
"Magha":["Remember and honour the ancestors (Pitris) and elders; tarpana.","Gayatri; water to the Sun; 'Om Gam Ganapataye Namah' or 'Om Ghrinih Suryaya Namah'.","Gem (author's): cat's eye 3 ratti in gold, Thursday after sunset."],
"Purva Phalguni":["Worship Shiva-Parvati; Gayatri and the Sun mantra.","Honour and help young women.","Gem (author's): diamond 3 ratti in gold, ring finger, Friday 7-10 am."],
"Uttara Phalguni":["Offer water to the rising Sun; worship Durga or Mahakali.","Wear red, green, white or golden colours; avoid flashy or dull ones.","Gem (author's): emerald 7 ratti in gold, ring finger, Sunday or Wednesday after sunrise."],
"Hasta":["Sun and Moon mantras; water to the Sun at dawn; worship Vishnu in any form.","Wear white, sky-blue, light blue or green.","Gem (author's): emerald or pearl 7 ratti in silver, little finger, Monday evening or Wednesday morning."],
"Chitra":["Worship Durga, Gauri, Mahakali or Hanuman; Durga Saptashati or Hanuman Chalisa.","Wear multicoloured clothes; serve artisans or soldiers.","Gem (author's): red coral 9 ratti in gold, ring finger, Tuesday about noon."],
"Swati":["Worship Saraswati on a bright-half Panchami: 'Om Aim Hrim Klim Sarasvatyai Namah'.","Help poor and needy students; propitiate Venus or the planet in the star; wear very light or white clothes, especially on Fridays.","Gem (author's): diamond 3 ratti in gold, ring finger, Friday 7-10 am."],
"Vishakha":["Gayatri; worship the eight Vasus; Vishnu (for children) and Shiva (for self).","Respect elders, teachers and women.","Gem (author's): yellow sapphire 5 ratti in gold, Thursday noon-3 pm. Wear red, golden yellow or light blue."],
"Anuradha":["Water to the Sun and the Aditya Hridayam; worship Shiva; Gayatri or Mrityunjaya mantra.","A ring of horseshoe or boat-keel iron (a traditional Saturn remedy).","Gem (author's): red coral 11 ratti in copper or silver, ring finger, Tuesday about noon."],
"Jyeshtha":["Worship Vishnu in any form; beeja 'Om Dham' or the Gayatri.","Feed cows green fodder.","Propitiate Mars or the planets in the 3rd/4th pada of the star."],
"Mula":["Worship Shiva or Mahakali; Maha Mrityunjaya and a Ganesha mantra.","Propitiate Jupiter or the planet in the star.","Gem (author's): cat's eye 3 ratti in gold, Thursday after sunset."],
"Purva Ashadha":["Worship Lakshmi or Tripura Sundari; Lakshmi Sahasranama or beeja 'Om Bam'.","Respect and help young women; water a peepal tree and tie a turmeric-dipped cotton thread around it.","Gem (author's): diamond 3 ratti in gold, Friday 7-10 am; light pink, blue or yellow clothes."],
"Uttara Ashadha":["Worship Ganesha (stotra or mantra); beeja 'Om Bham'; Gayatri or the Sun mantra.","Wear orange, golden yellow, light blue or white.","Gem (author's): ruby 5 ratti in gold, ring finger, Sunday about 7 am."],
"Shravana":["Moon or Vishnu mantras.","Look after young children and old or destitute people; white or light-blue clothes.","Gem (author's): pearl 6 ratti in silver, little finger, Monday before 6.30 am or after 7 pm."],
"Dhanishta":["Worship Hanuman, Shiva, Durga or the eight Vasus; Durga Saptashati or Hanuman Chalisa.","Feed birds; pilgrimage to Shiva or Durga shrines.","Gem (author's): red coral 9 ratti in silver or copper, Tuesday about noon."],
"Shatabhisha":["Worship Shiva, Durga and the serpent deities; 'Om Namah Shivaya' or the Saturn beeja.","Avoid meat and alcohol; respect physicians and foreigners; propitiate Saturn, Rahu or the planet in the star.",""],
"Purva Bhadrapada":["Shiva mantra and abhishekam; propitiate Jupiter and Saturn.","Respect elders; light yellow or blue clothes rather than dark ones.","Gem (author's): yellow sapphire 5 ratti in gold, index finger, Thursday morning."],
"Uttara Bhadrapada":["Worship Vishnu and Shiva; Vishnu Sahasranama; Durga Saptashati; pilgrimage.","Beeja 'Om Sham' to strengthen the star.","Gem (author's): blue sapphire 5 ratti in silver or panchadhatu, middle finger, Saturday afternoon - a strong stone; test before wearing."],
"Revati":["Worship Vishnu; Vishnu Sahasranama; pilgrimage.","Help poor and needy students; grass-green or sea-blue colours.","Gem (author's): emerald 7 ratti in gold, Wednesday after sunrise."]}

# Applied if-then rules per nakshatra (each line cites its source)
APPLIED = {
"Ashwini":[
 "IF the Sun is in Ashwini (especially pada 4, its deep exaltation at 10 Aries) THEN it is exalted: authority, vitality and recognition rise (BJ I).",
 "IF Mars, the Moon or Venus is in Ashwini THEN RK ch.2 §8.3 lists it as a strongly beneficial placement for that planet.",
 "IF Ashwini is the Lagna or Moon star and the 10th lord links to it THEN the healing, speed and engineering careers below (RK ch.7).",
 "IF the Moon is in pada 1 THEN it is gandanta (the Pisces-Aries junction): a sensitive birth point needing the chart's other supports (RK ch.1 §3.3). Classical family-hardship claims attached to this are not reproduced (project policy).",
 "IF the transit Moon is in Ashwini THEN, as a swift star, it suits trade, study, medical treatment and travel (BS XCVIII.9)."],
"Bharani":[
 "IF Saturn is in Bharani (debilitation point 20 Aries, pada 3) THEN Saturn's results weaken: delays and frustration in Saturn's houses unless cancelled (BJ I).",
 "IF Bharani is the birth star THEN BS CI counts it among the good birth stars for the Moon (Venus-ruled, a benefic).",
 "IF Venus, Bharani's lord, is strong THEN the creative, administrative and hospitality careers listed below; IF weak THEN the 'many ups and downs, including money' warning applies (RK ch.7).",
 "IF the transit Moon is in Bharani THEN, as a fierce star, it suits confronting opponents and demolition, not gentle beginnings (BS XCVIII.8); Kalaprakasika also avoids Bharani for travel (library)."],
"Krittika":[
 "IF the Moon is in Krittika (exalted at 3 Taurus, pada 2) THEN the mind is steady and the BJ promise of 'bright appearance and wide fame' comes in full (BJ XVI note: full effect only with a strong Moon).",
 "IF the Moon or Venus is in Krittika THEN RK §8.3 rates it a beneficial placement.",
 "IF Krittika is in the Aries pada (1) THEN fiery, blunt and critical; IF in the Taurus padas (2-4) THEN softer, artistic, food-loving (DV).",
 "IF the transit Moon is in Krittika THEN it is mixed (tender-sharp): good for furnace, fire and medicine work, poor for gentle rites (BS XCVIII.11)."],
"Rohini":[
 "IF the Moon is in Rohini (its own star, in its exaltation sign) THEN BJ's truthful, clean, sweet-spoken, firm and good-looking person appears in full.",
 "IF Rohini is the birth star AND the native was born on a Friday THEN Yamaghanta yoga (an inauspicious weekday-star combination; RK ch.6).",
 "IF the transit Moon is in Rohini THEN, as a fixed star, it is among the best for foundations, planting, marriage and anything meant to last (BS XCVIII.6).",
 "IF the 10th or the Lagna-star lord links to Rohini THEN agriculture, food and drink, textiles, fashion, music and banking (RK ch.7)."],
"Mrigashira":[
 "IF Mrigashira is the Lagna or Moon star THEN job changes until about 32 and no success in partnership business (RK ch.7): weigh this in business-match reports.",
 "IF Mars, its lord, is strong THEN the able, active, rich side of BJ prevails; IF weak THEN the 'no firm principles, timid' side (BJ XVI).",
 "IF the transit Moon is in Mrigashira THEN, as a tender star, it suits making friends, new clothes, music and auspicious rites (BS XCVIII.10); it is also among BS's ear-piercing and sacrament stars.",
 "IF the native was born in daytime in pada 4 THEN RK's Din-Roga yoga flags health care (ch.6 §4.2)."],
"Ardra":[
 "IF the Moon is in Ardra THEN BS CI's translator classes it as bad for the Moon (a fiery Rudra star for a watery planet) EXCEPT for fiery planets (Sun, Mars), which do well here.",
 "IF the mind-karaka (Moon) and a karaka of wrongdoing are linked AND one is in Ardra THEN RK ch.2 §1.2 warns of rule-breaking tendencies: a character risk factor, never a verdict.",
 "IF the native was born on a Tuesday in Ardra THEN Yamaghanta yoga (RK ch.6).",
 "IF Ardra is the 10th-cusp or Lagna star THEN technology, research, electronics, medicine (anaesthesia, neurology) and media (RK ch.7)."],
"Punarvasu":[
 "IF the Moon is in Punarvasu THEN BS CI classes it 'not very good' for finance, and BJ adds 'sickly' and 'thirsty': flag health and money care.",
 "IF Jupiter, its lord, is strong THEN devout, patient, comfortable and good-natured (BJ XVI).",
 "IF Punarvasu is the Lagna or Moon star THEN success in every field except partnership business (RK ch.7): a caution for business-match reports.",
 "IF the transit Moon is in Punarvasu THEN, as a movable star, it suits travel and vehicles (BS XCVIII.11), and it is one of BS's 'male acts' stars."],
"Pushya":[
 "IF Jupiter is in Pushya (exaltation point 5 Cancer, pada 1) THEN Jupiter is exalted: wisdom, children and fortune strengthened (BJ I).",
 "IF the Sun or Venus is well placed in Pushya THEN RK §8.3 rates it auspicious.",
 "IF Pushya is the birth star THEN DV: early obstacles under Saturn, then a steady rise.",
 "IF an activity begins with the Moon in Pushya THEN all auspicious works succeed EXCEPT marriage (RK ch.7 §4.9); BS XCVIII.9 counts it a swift star, and BS lists it for sacraments and ear-piercing.",
 "Pada-dosha: RK ch.6 §6.2 attaches family-hardship claims to each pada of Pushya and Hasta; these are lifespan and family-loss claims and are not reproduced (project policy)."],
"Ashlesha":[
 "IF Mars is in Ashlesha (debilitation point 28 Cancer, pada 4) THEN Mars is debilitated: impulsive or misdirected energy unless cancelled (BJ I; DV).",
 "IF the Moon is in pada 4 THEN gandanta (the Cancer-Leo junction, RK ch.1 §3.3): a sensitive point; BS CI's translator also calls the end of the 4th sign 'bad for the Moon'.",
 "IF Ashlesha is the birth star THEN BJ's verdicts (ungrateful, deceitful) are kept reference-only; for the engine, read it as 'intense, guarded and persuasive', and use it only as a risk factor in marriage matching.",
 "IF the transit Moon is in Ashlesha THEN a sharp star: avoid new auspicious beginnings and travel (BS XCVIII.7; Kalaprakasika)."],
"Magha":[
 "IF the Moon is in pada 1 THEN gandanta (the Cancer-Leo junction): a sensitive point (RK ch.1 §3.3).",
 "IF the Sun is in Magha THEN RK ch.7 ties it to high office (example: two-term presidency).",
 "IF Magha is the birth star THEN inherited property or knowledge, government recognition for hard work, and switching between job and business (RK ch.7).",
 "IF born on a Sunday in Magha THEN Yamaghanta yoga (RK ch.6).",
 "IF the transit Moon is in Magha THEN a fierce star: honour the ancestors, but avoid new beginnings and travel (BS XCVIII.8; Kalaprakasika)."],
"Purva Phalguni":[
 "IF Venus, its lord, is strong THEN BJ's sweet-spoken, generous person in royal service, and RK's arts, beauty and administration careers.",
 "IF Purva Phalguni is the Lagna star AND the 7th is afflicted THEN read NR's pada-3 'oversexed' tag as a fidelity risk factor in marriage matching only, never as a verdict.",
 "IF the transit Moon is in Purva Phalguni THEN a fierce star: avoid travel and new starts (BS XCVIII.8; Kalaprakasika)."],
"Uttara Phalguni":[
 "IF the Sun is in Uttara Phalguni THEN RK §8.3 rates it auspicious.",
 "IF the Moon is here and strong THEN BJ's 'liked by all, earns by learning, lives in comfort' comes in full.",
 "IF Uttara Phalguni is the 10th or Lagna star AND afflicted THEN RK warns of the dark side of public-facing work (deceit); unafflicted, it gives teaching, science, medicine and journalism.",
 "IF the transit Moon is in Uttara Phalguni THEN a fixed star: best for marriage, foundations and lasting works (BS XCVIII.6; Kalaprakasika wedding list)."],
"Hasta":[
 "IF Mercury is in Hasta (exaltation point 15 Virgo, pada 2) THEN Mercury is exalted: skill, trade and intellect (BJ I).",
 "IF the Moon is in Hasta THEN BS CI's translator classes it bad (the middle of the 6th sign is bad for the Moon); BJ's moral verdicts are reference-only. For the engine: 'resourceful and skilled with the hands; guard against shortcuts'.",
 "IF born on a Saturday in Hasta THEN Yamaghanta yoga (RK ch.6).",
 "IF the transit Moon is in Hasta THEN a swift star: good for trade, medical treatment, crafts and travel; it is one of BS's sacrament stars (BS XCVIII.9, .16)."],
"Chitra":[
 "IF Venus is in Chitra (debilitation point 27 Virgo, pada 2) THEN Venus is debilitated: relationships and comforts need work unless cancelled (BJ I).",
 "IF Chitra is the birth star THEN BS CI counts it good: beautiful eyes and limbs, colourful dress (BJ XVI).",
 "IF the transit Moon is in Chitra THEN a tender star: good for friendship, garments and ornaments, music and rites (BS XCVIII.10; ear-piercing and sacrament lists)."],
"Swati":[
 "IF Saturn is in Swati (exaltation point 20 Libra) THEN Saturn is exalted: discipline and public standing. IF the Sun is in Swati (debilitation point 10 Libra, pada 2) THEN the Sun is debilitated: authority and confidence need building (BJ I).",
 "IF Venus is in Swati THEN RK §8.3 rates it beneficial.",
 "IF Swati is the Lagna or 10th star THEN struggle in the twenties for want of self-confidence, then success in trade, engineering and transport (RK ch.7).",
 "IF the transit Moon is in Swati THEN BS XCVIII.11 calls it movable (good for travel and vehicles) and lists it for sacraments, but Kalaprakasika avoids Swati for travel (unless 14 ghatis have passed): the sources conflict, so the engine follows Kalaprakasika for travel."],
"Vishakha":[
 "IF the Moon is in Vishakha pada 4 (debilitation point 3 Scorpio) THEN the Moon is debilitated: emotional strain; BS CI's translator calls the whole of Scorpio bad for the Moon.",
 "IF Vishakha is the birth star THEN BJ's envy and quarrel verdicts are reference-only; for the engine: 'driven, goal-fixed, competitive'.",
 "IF born on a Monday in Vishakha THEN Yamaghanta yoga (RK ch.6).",
 "IF the transit Moon is in Vishakha THEN mixed (tender-sharp, BS XCVIII.11); avoid travel (Kalaprakasika)."],
"Anuradha":[
 "IF the Sun and Moon are closely conjunct in Anuradha (worse in the 2nd half) THEN Sarpa-shirsha: poor luck and health strain; RK's longevity claim is not reproduced (RK ch.2 §8.5).",
 "IF Mars is in Anuradha THEN RK §8.3: great capacity to do good.",
 "IF the Moon is in Anuradha THEN BS CI's translator classes it bad (Scorpio, the Moon's debilitation sign); BJ: rich, lives abroad, wanders.",
 "IF Anuradha is in the 10th THEN goals are reached even with help from rivals; earns young (RK ch.7).",
 "IF the transit Moon is in Anuradha THEN a tender star: friendship and rites (BS XCVIII.10); NR calls it the best star for auspicious functions."],
"Jyeshtha":[
 "IF the Moon is in pada 4 THEN gandanta (the Scorpio-Sagittarius junction, RK ch.1 §3.3): a sensitive point.",
 "IF the Moon is in Jyeshtha THEN BS CI's translator classes it bad (Scorpio); BJ: few friends, cheerful, virtuous, irritable.",
 "IF Jyeshtha is the Lagna or 10th star THEN authority, uniform services and administration, earned far from home (RK ch.7).",
 "IF the transit Moon is in Jyeshtha THEN a sharp star: avoid new auspicious beginnings and travel (BS XCVIII.7; Kalaprakasika)."],
"Mula":[
 "IF the Moon or Lagna is in pada 1 THEN gandanta (the Scorpio-Sagittarius junction). RK's own example: Sun and Moon together in Sagittarius lagna overrode it (ch.2 §8.4).",
 "IF the Sun is in Mula THEN RK §8.3 rates it auspicious.",
 "IF born on a Wednesday in Mula THEN Yamaghanta yoga (RK ch.6).",
 "IF the transit Moon is in Mula THEN sharp (BS XCVIII.7), but a 'male acts' star (XCVIII.15) and good for weddings in the Kalaprakasika list: the schools differ, so use Kalaprakasika for weddings."],
"Purva Ashadha":[
 "IF Venus, its lord, is strong THEN BJ's 'agreeable spouse, proud, attached to friends' in full: a positive marriage indicator.",
 "IF Purva Ashadha is the Lagna or Moon star THEN finds small decisions hard; suits navy, water, chemicals and medicine (RK ch.7).",
 "IF the transit Moon is in Purva Ashadha THEN a fierce star: avoid travel and new beginnings (BS XCVIII.8; Kalaprakasika)."],
"Uttara Ashadha":[
 "IF Jupiter is in Uttara Ashadha pada 3 (debilitation point 5 Capricorn) THEN Jupiter is debilitated: guidance and fortune weakened unless cancelled (BJ I).",
 "IF Uttara Ashadha is the birth star THEN BJ: obedient, righteous, many friends, grateful, liked - one of the most favourable classical descriptions.",
 "IF the transit Moon is in Uttara Ashadha THEN a fixed star: lasting works and marriage (BS XCVIII.6; Kalaprakasika).",
 "Abhijit: the last quarter of Uttara Ashadha plus the start of Shravana forms the 28th star, Abhijit, used in muhurta (RK ch.1; BS XCVIII.9 counts Abhijit swift)."],
"Shravana":[
 "IF the Moon is in Shravana THEN BJ: prosperous, learned, liberal spouse, rich and famous; BS CI counts it good.",
 "IF Shravana is the 10th or Lagna star THEN education, translation, travel and hospitality, sound and communication (RK ch.7).",
 "IF the transit Moon is in Shravana THEN a movable star: travel (BS XCVIII.11; Kalaprakasika); also a 'male acts' and ear-piercing star."],
"Dhanishta":[
 "IF Mars is in Dhanishta (exaltation point 28 Capricorn, pada 2) THEN Mars is exalted: courage, property and technical success; RK §8.3 agrees.",
 "IF Dhanishta is the birth star THEN BJ: liberal, rich, valiant, musical - yet a niggard; RK adds possible relationship problems.",
 "IF the transit Moon is in Dhanishta THEN a movable star: travel (BS XCVIII.11; Kalaprakasika)."],
"Shatabhisha":[
 "IF Rahu, its lord, links to the 10th THEN technology, aeronautics, medicine and research (RK ch.7).",
 "IF the Moon is in Shatabhisha THEN BJ: harsh-spoken but truthful, grief, conquers enemies, independent.",
 "IF the transit Moon is in Shatabhisha THEN a movable star: travel and vehicles (BS XCVIII.11); also good for medical treatment (Kalaprakasika)."],
"Purva Bhadrapada":[
 "IF the Moon is in Purva Bhadrapada THEN BJ: grief, wealth at the spouse's disposal, clever earner, miserly. BS CI's translator: stars in Saturn's signs do not make the native generous.",
 "IF Jupiter, its lord, is strong THEN NR's honoured, pious and joyous padas (2-3) prevail.",
 "IF the transit Moon is in Purva Bhadrapada THEN a fierce star: avoid travel and new beginnings (BS XCVIII.8; Kalaprakasika)."],
"Uttara Bhadrapada":[
 "IF Mercury is in Uttara Bhadrapada pada 4 (debilitation point 15 Pisces) THEN Mercury is debilitated: speech and calculation need care unless cancelled (BJ I).",
 "IF the Moon is in Uttara Bhadrapada THEN BJ: able speaker, happy, children and grandchildren, conquers enemies, virtuous - strongly positive for family matters.",
 "IF Uttara Bhadrapada is the 10th or Lagna star THEN the career changes sharply after marriage (RK ch.7): use as a timing cue.",
 "IF the transit Moon is in Uttara Bhadrapada THEN a fixed star: marriage and lasting works (BS XCVIII.6; Kalaprakasika)."],
"Revati":[
 "IF Venus is in Revati (exaltation point 27 Pisces, pada 4) THEN Venus is exalted: comfort, art and relationships strengthened (BJ I); RK §8.3 also rates the Sun and Venus here well.",
 "IF the Moon is in pada 4 THEN gandanta (the Pisces-Aries junction): BS CI's translator says Revati, alone among the junction stars, stays good because it is in Jupiter's sign.",
 "IF the transit Moon is in Revati THEN a tender star: friendship, rites, music, travel (BS XCVIII.10; Kalaprakasika); also an ear-piercing and sacrament star."]}

# Hora Sara (Prithuyasas), Adhyaya XXVIII 'Nakshatra Seela', tr. V. Subrahmanya Sastri (1949) - paraphrased.
# The scan drops some star names; slokas are in order 1-27 (Ashwini-Revati) and assigned by number.
# '!' marks a moral/sexual verdict (reference-only). Death and family-loss lines are omitted.
HS = {
"Ashwini":"learned, resolute, skilful, dutiful, important in the family, self-respecting, eats sparingly, highly respected, of moderate means (sl.1)",
"Bharani":"loved by siblings, proud, energetic, helpful to friends; few children (sl.2; partly illegible)",
"Krittika":"sound judgment, strong body, changeable, eats anything, brilliant appearance, truthful, owns houses, talkative (sl.3)",
"Rohini":"many attendants, rich and learned; ! the text adds deceit and friction with the mother (sl.4; name lost in the scan)",
"Mrigashira":"wavering, broad-bodied, troubles and ill health in early years, persevering, many rivals (sl.5)",
"Ardra":"changeable, ! crafty in speech, boastful and proud, few children, long-lived, gains from government (sl.6)",
"Punarvasu":"generous, happy, gentle, content with little, sickly and thirsty (sl.7) - agrees with BJ",
"Pushya":"quick-tempered, intelligent, courageous, talkative, learned in many subjects, helps relatives, wealthy (sl.8)",
"Ashlesha":"eloquent, a leader, intelligent, earns in many ways through constant effort, few children (! deceitful) (sl.9)",
"Magha":"learned, well-behaved, praised by good people, many servants, wealthy, devoted to gods and ancestors (sl.10)",
"Purva Phalguni":"sweet-spoken, heavy expenses, obedient staff, famous, favoured by authority; timid in conflict (sl.11)",
"Uttara Phalguni":"amiable, a leader, learned, earns through authority, noble-minded, talkative (! several partners) (sl.12)",
"Hasta":"clever, eloquent, rich, travels abroad, fights rivals well (! lustful, thievish) (sl.13)",
"Chitra":"beautiful clothes, lives abroad, happy (! quarrelsome, poor company) (sl.14; name lost)",
"Swati":"mild, happy, compassionate, sweet-spoken, virtuous, does well abroad; debts; few children; distant from relatives (sl.15; name lost)",
"Vishakha":"learned, devoted, lives with family, wealthy; not generous; eye care needed (! unpleasant manner, talkative) (sl.16)",
"Anuradha":"compassionate, virtuous, wandering, lives abroad; hunger and thirst (sl.17)",
"Jyeshtha":"contented, virtuous, many children and friends, head of the family; worries through relatives; angry temper (sl.18)",
"Mula":"learned, happy, wealthy, attractive, the eldest; prone to illness; unsettled mind (! thievish) (sl.19)",
"Purva Ashadha":"firm in friendship, gentle, many children, leader of the clan, intelligent, enjoys life with the spouse, favoured by authority (sl.20)",
"Uttara Ashadha":"cheerful, well-behaved, superior intellect, merciful, travels; many rivals and some distress (! several partners) (sl.21)",
"Shravana":"learned in sacred knowledge, lives abroad, excellent spouse, wealthy and famous, heavy expenses, few children (sl.22)",
"Dhanishta":"generous, courageous, travels abroad, talkative, fond of dance and song (the text's spouse-loss line omitted) (sl.23)",
"Shatabhisha":"talkative, rich but changeable, defeats rivals (! deceitful, miserly; the text's family-loss line omitted) (sl.24)",
"Purva Bhadrapada":"restless, hard to win over, wealth through authority, dutiful, long-lived, miserly (! drawn to pleasures) (sl.25)",
"Uttara Bhadrapada":"clever speaker, happy, has children, virtuous; many rivals; timid and hoarding (sl.26; partly illegible)",
"Revati":"liked by all, self-respecting, proud, spirited and energetic; dominated by the spouse (sl.27)"}
HS_NOTE = "Hora Sara XXVIII.28: the birth-star results come in full when the star is joined or aspected by benefics. Slokas 29-30 (stars 'to be avoided' for girls, and parents' stars) carry death and family-loss claims and are not reproduced."
