% Melody score block 0 from the English Wikipedia article source (consulted 30 December 2026)
\header { tagline = ##f }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }

global = { \key g \major \time 4/4 }

introk = \chordmode { \global \set midiInstrument = "acoustic guitar (nylon)"
  g,1\p | d, 2 g,2 | g,2. e,4:m | a,:m d,:7 g,2 \bar "||"
}
versek = \chordmode {
  g,1 | d,2 g,2 | d,1 | d,1 | d,:7 \bar "|."
}
intro = \relative c'' { \global \autoBeamOff \set Staff.midiInstrument = "flute"
  g4. a8 b4 b | a8 g a b g4 d |
  g4. a8 b4 b | a8 g a b g2^"Fine" \bar "||"
}
verse = \relative c'' { \autoBeamOff g8 g g g g b d4 |
  d8 e d c b a g4 |
  d'8^"Repeat as required" d d4 d,8 d d4 | d'8 d d4 d,8 d d4 |
  d'4 (c b a)^"D.C." \bar "|."
}
words = \lyricmode {
  A -- lou -- et -- te, gen -- tille a -- lou -- et -- te,
  a -- lou -- et -- te, je te plu -- me -- rai.

  Je te plu -- me -- rai la tête,
  je te plu -- me -- rai la tête,
  et la tête, et la tête!
  A -- lou -- ette, a -- lou -- ette.
  Ah. __
}
\score {
  <<
    \new ChordNames { \introk \\ \versek }
    \new Voice { \intro \verse }
    \addlyrics { \words }
  >>
  \layout { }
}
\score { { << { \introk \versek \introk } \\ { \intro \verse \intro } >> }
  \midi { \tempo 4=120
  \context { \Score midiChannelMapping = #'instrument }
  \context { \Staff \remove "Staff_performer" }
  \context { \Voice \consists "Staff_performer" }
  }
}