% Melody score block 0 from the English Wikipedia article source (consulted 29 December 2026)

\header { tagline = ##f }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }
global = { \key c \major \time 2/4 \partial 4 \tempo "Allegretto" }

right = \relative c'' { \global
  \repeat volta 2 { \appoggiatura b16\p a8 gis16 a | c8 r \appoggiatura d16 c8 b16 c | e8
  r8 \appoggiatura f16 e8 dis16 e | \appoggiatura b'16 a8 gis16 a
  \appoggiatura b16 a8 gis16 a | c4 a8 c | \appoggiatura {g!32 a } b8 [<a fis> <g e> <a fis>] |
  \appoggiatura { g32 a } [b8 <a fis> <g e> <a fis>] |
  \appoggiatura { g32 a } [b8 <a fis> <g e> <fis dis>]| e4 }
  <e c>8 <f! d> | <g e> q \appoggiatura a16 g8 f16 e | << {d4} \\ {b8 g} >> <e' c> <f d> |
  <g e> q \appoggiatura a16 g8 f16 e | <d b>4
}

left = \relative c' { \global \clef bass
  \repeat volta 2 {\appoggiatura s16 r4 | a8\p [(<e' c>) q q] | a,8 [(<e' c>) q q] |
  a, [<e' c> a, <e' c>] | \slurDotted a, [(<e' c>) q q] | e, [<e' b> q q] | e, [<e' b> q q] |
  e, [<e' b> b, b'] | e,4 }
  r4 | c8 c' e, e' | g,4 r | c,8 c' e, e' | g,4
}

\score {
  \new PianoStaff
  <<
    \new Staff = "right" \with { midiInstrument = "acoustic grand" } \right
    \new Staff = "left"  \with { midiInstrument = "acoustic grand" } \left
  >>
  \layout { }
}
%{
\score { \unfoldRepeats { << \right \\ \left >> }
  \midi { \tempo 4=126 }
}
%}
