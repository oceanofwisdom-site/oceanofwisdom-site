
\header { tagline = ##f }
\layout { indent = 0
  \context { \Score \remove "Bar_number_engraver" }
  \context { \Voice \remove "Dynamic_engraver" }
}

global = { \key a \minor \time 4/4 }

melody = \relative c' { \global \autoBeamOff \set midiInstrument = "clarinet"
  e4 e c' c8 b | b a gis ([a]) e4 gis8 gis | a a b4 c <d b> | <e c>2.
  c8 ([d]) | e4 f8 e d4 e8 d | c4 d8 c b4 c8 d | e4 a,8 a c ([b]) a ([gis)] a2 r2 |
  a8 ([gis]) a ([b]) c4 b8 ([c]) | d ([c]) b ([a]) gis gis e e | a ([gis]) a b c ([b]) c d | <e c>2.
  c8 d | e4 f8 ([e]) d4 e8 ([d]) | c4 d8 ([c]) b4 c8 d | e4 a,8 a c ([b]) a ([gis]) a1 \bar "|."
}

verse = \new Lyrics \lyricmode {
  Old King Cole was a mer -- ry old soul,
  and a mer -- ry old soul was he;
  he called for his pipe, and he called for his bowl,
  and he called for his fid -- dlers three.
  Ev -- 'ry fid -- dler had a fid -- dle,
  and a ve -- ry fine fid -- dle had he;
  oh, there's none so rare, as can com -- pare,
  with King Cole and his fid -- dlers three.
}

guitar = \relative c' { \global \clef bass \set midiInstrument = "acoustic guitar (nylon)"
  <c a e>2\pp <c a e>2 | <c a e>4 <c a e>4 <c a e>4 d | c b a g | c g8 (e) c4
  r4 | c' r <b g> r | a r <gis e> r | <a c,> f d e | a e8 c a4 r |
  a'1 | f4 d e d | c c8 gis a4 e'8 b | c4 g!8 e c4
  r | c'2 b | a gis4 <gis' e> | <a c,> f d e | a e8 c a4 r4 \bar "|."
}

\score { \new ChoirStaff
  <<
    \new Staff \melody \addlyrics \verse
    \new Staff \guitar
  >>
  \layout { }
}
\score { \unfoldRepeats { << \melody \\ \guitar >> }
  \midi { \tempo 4=120
    \context { \Score midiChannelMapping = #'instrument }
    \context { \Staff \remove "Staff_performer" }
    \context { \Voice \consists "Staff_performer" }
  }
}
