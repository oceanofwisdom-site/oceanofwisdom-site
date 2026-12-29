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
   Owner's decision (29 Dec 2026): where no printed score can be found, a page may instead play a freely
   licensed or public-domain recording from Wikimedia Commons, credited by name with its licence, after
   checking that the tune itself is free to use.
   Owner's decision (29 Dec 2026): where neither a printed score nor a free recording exists, the site may
   set the song's own words to a melody it composes in the raga a named source gives for that song (or,
   if no source names one, in a raga we choose and say we chose). Nobody today knows exactly how the old
   poet-saints sang, so this is honest provided the page says plainly: a melody set for this site, with an
   AI assistant, in raga X; the words as printed in a named source; not a claim about how the song was
   first sung or how it is usually sung today. Words must be public domain and checked against that
   source. An old printed setting (such as Paluskar's 1921 notations) is always preferred to composing.
4. **The popular melody, on every page (owner's rule, 29 Dec 2026).** Every one of the 108 pages plays
   the song's well-known melody, the one people recognise, because without it a visitor cannot tell
   what the song or its raga sounds like. A raga or scale player may be added as an extra, never instead
   of the melody. No page goes live with only a scale. Folk and devotional tunes are sung many ways; the
   page follows the most widely known version that a public-domain printed score supports, and says so.
   If the popular melody of a song is still protected, that song is not given a melody-less page: the
   page links to the rights-holder's own official recording (owner's decision, 29 Dec 2026), after the link
   is checked to be the rights-holder's own channel or site.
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
9. **US copyright for Indian songs.** Many Indian works still protected in India in 1996 had their US
   copyright restored. So a melody must be free in India and in the US, where the site is hosted; for
   example Tagore's songs of 1905 and 1911 are free in both, but a tune by a composer who died in the
   1950s may be free in India and still protected in the US. Each page records this check.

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

## 3. The 108 (revised 29 Dec 2026 to the owner's choices)

Balance: South Asia 30 · East and South-East Asia 14 · Middle East and Central Asia 10 · Africa 12 · Europe 18 · The Americas 16 · Oceania and the Pacific 8. South Asia was enlarged to take the owner's choices; Europe was cut from 24 to 18 and Yankee Doodle gave way to Jingle Bells. The list is open to change.

### South Asia (30)
1. Seetha Kalyana Vaibhogame (Tyagaraja, Telugu)
2. Endaro Mahanubhavulu (Tyagaraja, Telugu)
3. Paluke Bangaramayena (Bhadrachala Ramadasu, Telugu)
4. Brahmam Okkate (Annamacharya, Telugu; see copyright note)
5. Bhagyada Lakshmi Baramma (Purandara Dasa, Kannada)
6. Aadisidaleshoda Jagadoddharana (Purandara Dasa, Kannada)
7. Baagilanu Teredu (Kanaka Dasa, Kannada)
8. Enna Thavam Seithanai (credited to Papanasam Sivan; see copyright note)
9. Achamillai Achamillai (Subramania Bharati; see copyright note)
10. Jana Gana Mana (Tagore, 1911)
11. Ekla Chalo Re (Tagore, 1905)
12. Omanathinkal Kidavo (Irayimman Thampi, Malayalam lullaby)
13. Beet Gaye Din Bhajan Bina Re (Kabir; Paluskar 1921)
14. Payoji Maine Ram Ratan Dhan Payo (Mirabai)
15. Bullha Ki Jana Main Kaun (Bulleh Shah's kafi; replaces Dama Dam Mast Qalandar, whose sung words and tune date from the 1950s and may still be protected)
16. Ek Onkar, the Mul Mantar (Guru Nanak)
17. Aigiri Nandini, the Mahishasura Mardini Stotram
18. Hanuman Chalisa (Tulsidas; the traditional Mishra Khamaj melody)
19. Vatapi Ganapatim (Muthuswami Dikshitar)
20. Bhavayami Raghuramam (Swathi Thirunal)
21. Amar Shonar Bangla (Tagore, 1905)
22. Khachar Bhitor Ochin Pakhi (Lalon)
23. Resham Firiri (Nepali folk song)
24. Aathichudi (Avvaiyar, Tamil; owner's choice)
25. Gayatri Mantra (Rig Veda 3.62.10, set by its Vedic accents)
26. Shiva Tandava Stotram
27. Vishnu Sahasranamam (opening verses)
28. Lalitha Sahasranamam (opening verses)
29. Kanakadhara Stotram (credited to Adi Shankara)
30. Sri Suktam (Vedic hymn, set by its accents)

### East and South-East Asia (14)
31. Sakura Sakura (Japan)
32. Kōjō no Tsuki (Rentarō Taki, 1901)
33. Furusato (Teiichi Okano, 1914)
34. Arirang (Korea)
35. Doraji Taryeong (Korea)
36. Mo Li Hua, Jasmine Flower (China)
37. Gao Shan Liu Shui, High Mountains and Flowing Water (guqin, China)
38. Shi Mian Mai Fu, Ambush from Ten Sides (pipa, China)
39. Bahay Kubo (Philippines)
40. Rasa Sayange (Malay world)
41. Lao Duang Duean (Thailand)
42. Trống Cơm (Vietnam)
43. A Mongolian long song (urtyn duu, piece to be chosen from a printed source)
44. Kimigayo (Japan, 1880 melody)

### Middle East and Central Asia (10)
45. Hurrian Hymn No. 6 (Ugarit, about 1400 BCE, the oldest known melody)
46. Tala' al-Badru 'Alayna (traditional)
47. Lamma Bada Yatathanna (Andalusian muwashshah)
48. Salma Ya Salama (Sayed Darwish, Egypt)
49. Hava Nagila (Hasidic melody)
50. Ma'oz Tzur (Hanukkah hymn)
51. Üsküdar'a Gider İken (Turkey)
52. Krunk (Armenia, collected by Komitas)
53. Sari Gelin (Caucasus)
54. Adai (Kurmangazy, Kazakhstan)

### Africa (12)
55. Nkosi Sikelel' iAfrika (Enoch Sontonga, 1897)
56. Shosholoza (South Africa)
57. Siyahamba (Zulu hymn)
58. Senzeni Na (South African freedom song)
59. Thula Baba (Zulu lullaby)
60. Tizita (Ethiopia)
61. A chant in the style of Saint Yared's zema (Ethiopian Orthodox; piece to be chosen from a printed source)
62. Kaira (Mande, West Africa)
63. Jarabi (Mande love song)
64. Nhemamusasa (mbira, Zimbabwe)
65. Tue Tue (Ghana)
66. Che Che Kule (Ghana)

### Europe (18)
67. Ode to Joy (Beethoven)
68. Für Elise (Beethoven)
69. Eine kleine Nachtmusik (Mozart)
70. Ah! vous dirai-je, maman (the Twinkle Twinkle tune)
71. Canon in D (Pachelbel)
72. Air on the G String (Bach)
73. Hallelujah chorus (Handel)
74. Spring, from The Four Seasons (Vivaldi)
75. Greensleeves
76. O virtus Sapientiae (Hildegard of Bingen)
77. Silent Night (Franz Gruber, 1818)
78. The Blue Danube (Johann Strauss II)
79. Clair de Lune (Debussy)
80. Nocturne in E-flat, Op. 9 No. 2 (Chopin)
81. Ave Maria (Schubert)
82. La Marseillaise (Rouget de Lisle)
83. Londonderry Air (the Danny Boy tune)
84. Auld Lang Syne

### The Americas (16)
85. Amazing Grace (the New Britain tune)
86. Swing Low, Sweet Chariot
87. Go Down, Moses
88. Wade in the Water
89. Shenandoah
90. Hard Times Come Again No More (Stephen Foster)
91. Jingle Bells (James Lord Pierpont, 1857; owner's choice)
92. The Entertainer (Scott Joplin)
93. Maple Leaf Rag (Scott Joplin)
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

### Copyright notes on the owner's choices (checked 29 Dec 2026)

- **Enna Thavam Seithanai** is credited to Papanasam Sivan, who died on 1 October 1973 (Wikipedia). In India his music is protected until the end of 2033, and so are his words. Because every page must play the popular melody, a scale-only page is no longer an option. Owner's decision (29 Dec 2026): the page tells the song's story and meaning and links to the rights-holder's own official recording, so visitors hear the real tune there. The site does not play or copy the tune or reproduce the protected words.
- **Annamacharya (Brahmam Okkate):** the words are 500 years old and free, but the tune everyone knows comes from a 20th-century musician; Wikipedia credits Annamacharya tunes to musicians such as Nedunuri Krishnamurthy (died 2014), so it is protected. Same as Enna Thavam (owner's decision): link to the rights-holder's official recording.
- **Vande Mataram:** dropped (owner's decision, 29 Dec 2026). The tune people know is protected, and the National Song must not be set to a different melody.
- **Achamillai Achamillai:** Bharati's words (he died in 1921) are free. A public-domain printed tune must be found and checked against the tune people sing today.
- **Hanuman Chalisa**: the famous 1974 and 1992 recordings are protected, but Wikipedia says they follow traditional melodies in raga Mishra Khamaj. The page will play only that traditional melody, from a public-domain printed source, and will not imitate any recording.
- **Ek Onkar (Mul Mantar)** and **Aigiri Nandini** are sacred texts. They will be presented with care, as worship rather than entertainment, using the traditional melody people know, from a printed source.
- **Telugu and Kannada:** Tyagaraja's kritis are in Telugu, so Seetha Kalyana Vaibhogame and Endaro Mahanubhavulu count as Telugu songs. Ramadasu, Purandara Dasa and Kanaka Dasa have traditional tunes. Famous Telugu and Kannada poems that are recited rather than sung, such as Vemana's verses and Basavanna's vachanas, could be added as spoken-poem pages if the owner wishes.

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


## Owner's rule, 29 December 2026: no made-up melodies

The owner judged that melodies composed for this site are not close to the real tunes and must not be published. The 14 composed pages were taken off the live site; their source files are kept in audits/tunes-sources/withdrawn/ for their checked words and sources only. From now on a tune page plays a melody only if it is the real tune, typed note by note from an old printed notation (or, like the Gayatri Mantra, read from the text's own accent marks), or if it uses a free recording from Wikimedia Commons. Protected recordings are never copied onto the site, with or without a credit line: a courtesy credit does not give permission. For protected tunes the page links to, or embeds through the rights-holder's own official channel, the rights-holder's own recording, with a credit to them. The builder now refuses composed melodies.
