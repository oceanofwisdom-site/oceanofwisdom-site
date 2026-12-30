% Melody score block 0 from the English Wikipedia article source (consulted 30 December 2026)

\header {
  tagline = ##f
}
upper = \relative c'' {
  \clef treble 
  \key g \major
  \time 3/4
  \tempo 2 = 72
  d4 g,8 a b c | d4 g, g | e' c8\mordent d e fis | g4 g, g | c d8\mordent c b a | b4 c8 b a g | fis4 g8 a b g | 
  \grace b8( a2.)
}
lower = \relative c' {
  \clef bass
  \key g \major
  \time 3/4
    < g b d >2 a4 | b2. c2. b2. a2. g2. | d'4 b g | d' d,8 c' b a 
}
\score {
  \new PianoStaff <<
    \set PianoStaff.instrumentName = #"Menuet"
    \new Staff = "upper" \upper
    \new Staff = "lower" \lower
  >>
  \layout {
    \context {
      \Score
      \remove "Metronome_mark_engraver"
    }
  }
  \midi { }
}
