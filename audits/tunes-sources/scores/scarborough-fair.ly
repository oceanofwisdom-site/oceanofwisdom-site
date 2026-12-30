% Melody score block 0 from the English Wikipedia article source (consulted 29 December 2026)

\header { tagline = ##f
  arranger = \markup { "One Hundred English Folk Songs" }
  opus =  "Cecil J. Sharp (1916, no. 74, p. 167–169)"
}
global = { \key g \minor \time 6/8 }

sopranoVoice = \relative c'' { \global \autoBeamOff \set Staff.midiInstrument = "clarinet"
  R2. | R | g8\ff a g f g a | bes8. c16 bes8 a4 r8 |
  g4 a8 bes ([a]) g | g bes c d4
  g,8 | d'4 d8 e d c | d g, g f ([g])
  a | bes ([c]) bes a a g | \time 3/8 d e fis | g4. \bar "|."
}

verse = \lyricmode {
  Where are you go -- ing? To Scar -- bo -- rough Fair?
  Pars -- ley, sage, rose -- ma -- ry and thyme,
  re -- mem -- ber me to a bon -- ny lass there,
  for once she was a true lov -- er of mine.
}

rightOne = \relative c' { \global \mergeDifferentlyDottedOn
  d8 (g a bes c d) | d, (c d~) d (e fis) | bes,\pp (d g) a, (d f) | d (f bes) f (a d) |
  bes (d e) r g (e) | r d (bes) r <a d,> (<g bes,>) |
  r f (a) e (c' e) | d, (g4) f
  c'8( | bes4. c) | \time 3/8 d,8 (g a bes4.) \bar "|."
}

rightTwo = \relative c' { \global
  d4.~ d | g, g4 c8 | bes4.\pp a | d f |
  bes r8 bes4 | r8 g4 r8 s4 |
  r8 a,4 e'4. | d4 c8 f8 (c4) |
  bes'8 f g a f e | \time 3/8 d4. | bes' \bar "|."
}

leftOne = \relative c { \global \mergeDifferentlyDottedOn
  d8 e fis g a bes | g, a bes <c c,>4 <a d,>8 | g\pp (bes g') d, (a' d) | bes4. d8 ( f a) |
  g (bes d \stemDown e4 d8 | bes4 g8 f4 e8) |
  \stemUp d4 f8 c (g' c) | r bes e, r c f |
  s4. f4 g8 | \time 3/8 d e fis | g4. \bar "|."
}

leftTwo = \relative c { \global
  d4.~ d | g,4. s4. | g4.\pp d |
  bes'8 (d bes') d,4. |
  g4. s4. | s2. | d4. c | bes a | d8 d' bes f a, c | \time 3/8 d4. | g \bar "|."
}

\score {
  <<
    \new Staff \sopranoVoice \addlyrics \verse
    \new PianoStaff \with { midiInstrument = "acoustic grand" }
      <<
        \new Staff = "right" \with { \consists "Merge_rests_engraver" }
        << \rightOne \\ \rightTwo >>
        \new Staff = "left"
        { \clef bass << \leftOne \\ \leftTwo >> }
      >>
  >>
  \layout { indent = 0
  \context { \Score \remove "Bar_number_engraver" }
  \context { \Voice \remove "Dynamic_engraver" }
}
  \midi { \tempo 4. = 45 }
}
