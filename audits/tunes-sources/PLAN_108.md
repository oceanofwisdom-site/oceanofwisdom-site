# 108 Famous Tunes of the World: plan (draft for the owner, 29 Dec 2026)

Status: DRAFT. Nothing here is built or live. The owner approves the rules, the page design and the list
before the first batch is written.

## 1. Rules (HOW applied to music)

1. **Public domain only.** A tune goes in only if its melody is free to use:
   - traditional (no known composer), or
   - by a composer who died long enough ago that the melody is out of copyright both in its home
     country and in the United States, where the site is hosted.
   No film songs, no modern arrangements, no recordings. Where an old tune's lyrics or a famous later
   arrangement is still protected (for example Paul Simon's words for El Cóndor Pasa), the page uses the
   original melody only and says so.
2. **No copied audio.** Every tune is played in the browser by the site's own tone generator. It is the
   same engine that already plays the scales on World Music Scales. Each note is typed in by us from a
   named public-domain printed score. No recording is downloaded, copied or imitated.
3. **Two sources for every tune.**
   - Wikipedia, for the history.
   - At least one independent source: a public-domain printed score or songbook (Project Gutenberg,
     Internet Archive), a reference work (Encyclopedia.com, Baker's, Grove where reachable), or for
     anthems the government's own published text.
   The notes we play must come from a named printed score. If no score can be found, the tune waits.
4. **Melodies that vary are labelled.** Folk and devotional tunes are sung many ways. The page says
   which printed version we followed and that other versions exist.
5. **Myth and fact on every page.** Examples:
   - whether Mozart wrote Twinkle Twinkle (he did not; he wrote variations on a French song);
   - who really wrote Now Is the Hour;
   - how the oldest known melody, the Hurrian Hymn, is reconstructed in several ways.
6. **Quotation rule as for Lives.** Quotation marks only for titles and names, or for words checked word
   for word in a source with its page. Lyrics are shown only if they are in the public domain, and then
   only a short line; otherwise they are described.
7. **Respect sacred and restricted music.** No Aboriginal Australian sacred songs, no closed ceremonial
   music, and nothing a community has asked outsiders not to perform. Devotional pieces are presented
   with care, never as entertainment only.
8. **AI label.** The footer says the page was drafted with an AI assistant and checked against the named
   sources. It also says the sound is the site's own tone generator, not a recording.

## 2. What each tune page has

- Title, place and date; one-paragraph answer (what it is, who made it, why it is loved).
- **Play button**, with a slower speed for learning. The notes are shown in Western letter names and,
  for Indian pieces, sargam (Sa Re Ga).
- **The story**: where it came from and how it travelled. Where the maker's life had a hard time and a
  turn, that is told too, as in Lives (for example Hard Times Come Again No More and Stephen Foster's
  poverty).
- **How it is built**: scale or raga, metre or tala, a short plain-language note. It links to World
  Music Scales where the scale is explained.
- Myth and fact; sources; related tunes and related Lives (for example Mirabai, Tagore, Beethoven,
  Hildegard, Harriet Tubman).

Built like Lives: one JSON file per tune in `audits/tunes-sources/`, built into `/tunes/<slug>.html`
plus a hub `/tunes/`, with a card on the best-fitting page (mostly World Music Scales and the culture
pages).

## 3. The 108 (proposed)

Balance: South Asia 18 · East and South-East Asia 14 · Middle East and Central Asia 10 · Africa 12 ·
Europe 30 · the Americas 16 · Oceania and the Pacific 8. The Europe share is larger because so much old
music there was written down and is free to use. The list is open to change.

### South Asia (18)
1. Jana Gana Mana (Tagore, 1911)
2. Amar Shonar Bangla (Tagore, 1905)
3. Ekla Chalo Re (Tagore, 1905)
4. Purano Sei Diner Kotha (Tagore, set to the Auld Lang Syne air)
5. Raghupati Raghava Raja Ram (bhajan)
6. Om Jai Jagdish Hare (Shardha Ram Phillauri, 1870s)
7. Vatapi Ganapatim (Muthuswami Dikshitar)
8. Endaro Mahanubhavulu (Tyagaraja)
9. Bhavayami Raghuramam (Swathi Thirunal)
10. Omanathinkal Kidavo (Irayimman Thampi, Malayalam lullaby)
11. Pibare Rama Rasam (Sadasiva Brahmendra)
12. Chinnanchiru Kiliye (Subramania Bharati)
13. Moko Kahan Dhundhe Re Bande (Kabir)
14. Payoji Maine Ram Ratan Dhan Payo (Mirabai)
15. Resham Firiri (Nepali folk song)
16. Khachar Bhitor Ochin Pakhi (Lalon)
17. Dama Dam Mast Qalandar (Sufi qawwali, traditional)
18. Chaap Tilak (attributed to Amir Khusrau)

### East and South-East Asia (14)
19. Sakura Sakura (Japan)
20. Kōjō no Tsuki (Rentarō Taki, 1901)
21. Furusato (Teiichi Okano, 1914)
22. Arirang (Korea)
23. Doraji Taryeong (Korea)
24. Mo Li Hua, Jasmine Flower (China)
25. Gao Shan Liu Shui, High Mountains and Flowing Water (guqin, China)
26. Shi Mian Mai Fu, Ambush from Ten Sides (pipa, China)
27. Bahay Kubo (Philippines)
28. Rasa Sayange (Malay world)
29. Lao Duang Duean (Thailand)
30. Trống Cơm (Vietnam)
31. A Mongolian long song (urtyn duu, piece to be chosen from a printed source)
32. Kimigayo (Japan, 1880 melody)

### Middle East and Central Asia (10)
33. Hurrian Hymn No. 6 (Ugarit, about 1400 BCE, the oldest known melody)
34. Tala' al-Badru 'Alayna (traditional)
35. Lamma Bada Yatathanna (Andalusian muwashshah)
36. Salma Ya Salama (Sayed Darwish, Egypt)
37. Hava Nagila (Hasidic melody)
38. Ma'oz Tzur (Hanukkah hymn)
39. Üsküdar'a Gider İken (Turkey)
40. Krunk (Armenia, collected by Komitas)
41. Sari Gelin (Caucasus)
42. Adai (Kurmangazy, Kazakhstan)

### Africa (12)
43. Nkosi Sikelel' iAfrika (Enoch Sontonga, 1897)
44. Shosholoza (South Africa)
45. Siyahamba (Zulu hymn)
46. Senzeni Na (South African freedom song)
47. Thula Baba (Zulu lullaby)
48. Tizita (Ethiopia)
49. A chant in the style of Saint Yared's zema (Ethiopian Orthodox; piece to be chosen from a printed source)
50. Kaira (Mande, West Africa)
51. Jarabi (Mande love song)
52. Nhemamusasa (mbira, Zimbabwe)
53. Tue Tue (Ghana)
54. Che Che Kule (Ghana)

### Europe (30)
55. Ode to Joy (Beethoven)
56. Für Elise (Beethoven)
57. Eine kleine Nachtmusik (Mozart)
58. Rondo alla Turca (Mozart)
59. Ah! vous dirai-je, maman (the Twinkle Twinkle tune)
60. Canon in D (Pachelbel)
61. Air on the G String (Bach)
62. Hallelujah chorus (Handel)
63. Spring, from The Four Seasons (Vivaldi)
64. Greensleeves
65. Sumer Is Icumen In (13th century)
66. O virtus Sapientiae (Hildegard of Bingen)
67. Dies Irae (chant)
68. Silent Night (Franz Gruber, 1818)
69. Brahms' Lullaby
70. Hungarian Dance No. 5 (Brahms)
71. The Blue Danube (Johann Strauss II)
72. Swan Lake theme (Tchaikovsky)
73. Morning Mood (Grieg)
74. Clair de Lune (Debussy)
75. Gymnopédie No. 1 (Satie)
76. Nocturne in E-flat, Op. 9 No. 2 (Chopin)
77. Ave Maria (Schubert)
78. Habanera, from Carmen (Bizet)
79. William Tell Overture, finale (Rossini)
80. Va, pensiero (Verdi)
81. La Marseillaise (Rouget de Lisle)
82. Londonderry Air (the Danny Boy tune)
83. Auld Lang Syne
84. Kalinka (Ivan Larionov, 1860)

### The Americas (16)
85. Amazing Grace (the New Britain tune)
86. Swing Low, Sweet Chariot
87. Go Down, Moses
88. Wade in the Water
89. Shenandoah
90. Hard Times Come Again No More (Stephen Foster)
91. The Entertainer (Scott Joplin)
92. Maple Leaf Rag (Scott Joplin)
93. Yankee Doodle
94. La Cucaracha (Mexico)
95. Las Mañanitas (Mexico)
96. El Cóndor Pasa (Daniel Alomía Robles, 1913; original melody only)
97. Tico-Tico no Fubá (Zequinha de Abreu, 1917)
98. La Cumparsita (Gerardo Matos Rodríguez, 1916)
99. Day-O, the Banana Boat Song (Jamaican folk melody only)
100. O Canada (Calixa Lavallée, 1880)

### Oceania and the Pacific (8)
101. Waltzing Matilda (tune by Christina Macpherson, 1895)
102. Advance Australia Fair (Peter Dodds McCormick, 1878)
103. Pōkarekare Ana (New Zealand)
104. Now Is the Hour, Haere Rā (authorship disputed)
105. God Defend New Zealand (John Joseph Woods, 1876)
106. Aloha ʻOe (Queen Liliʻuokalani, 1878)
107. Hawaiʻi Ponoʻī (Henri Berger, 1874)
108. Isa Lei (Fiji)

## 4. Checks before each tune is written

- Melody's copyright position checked and noted, for the home country and the US. If in doubt, the tune
  is left out and replaced.
- A printed score found and named; our notes typed from it and played back to check.
- Second source found; disagreements stated on the page.
- Same release routine as Lives: build, layout check, site audit, browser tests, owner's yes for each
  batch before main.

## 5. Batches

Nine batches of 12, region by region, starting with South Asia. Tunes without a printed score or a clear
copyright position are swapped out and reported, as with the four lives replaced on 29 Dec 2026.
