
\version "2.24.4"
\header { tagline = ##f }
\score {
\new Staff \with { midiInstrument = "trumpet" }
  \relative c'' { \key c \major \time 6/8 \partial 4
  e8 dis | e cis c cis a gis | a e4 r8 cis d | e fis gis a b cis | d b4 r8
  d cis | d b ais b gis g | gis e4 r8 e'8 dis | e fis e d cis b | a r r4 \bar "|" }
  \layout { indent = 0 line-width = 220\mm \context { \Score \remove "Bar_number_engraver" } }
  \midi { \tempo 4. = 120 }
}
