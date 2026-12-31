
\header { tagline = ##f }
global = { \key f \major \time 6/8 }

chordNames = { \set Staff.midiInstrument = #"acoustic guitar (nylon)" \chordmode { \global
  f,2.\p | c,:7 | f, | c,:7 | bes, | f,4. d,:m | f, c,:7 | f,2 s4 \bar "|."
} }

melody = \relative c'' { \global \set Staff.midiInstrument = "vibraphone" \autoBeamOff
  a8 a a a bes c | g g g g f
  g | a4 a8 a bes c | g4.~ g8 r \bar"" \break
  a | bes bes bes bes (c) d | c4 a8 f
  g a | c,4 c8 c d e | f4.~ f8 r8 r \bar "|."
}

verse = \lyricmode {
  Hey! did -- dle, did -- dle,
  the cat and the fidd -- le,
  the cow jumped o -- ver the moon;
  the lit -- tle dog laughed
  to see such sport,
  and the dish ran af -- ter the spoon.
}

\score {
  <<
    \new ChordNames \chordNames
    \melody
    \addlyrics { \verse }
  >>
  \layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }
  \midi { \tempo 4=100 }
}
