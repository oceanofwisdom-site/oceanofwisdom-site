
\header { tagline = ##f }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }

global = {
  \key e \minor
  \time 4/4
  \partial 4
  \autoBeamOff
}

soprano = \relative c' { \set Staff.midiInstrument = "brass section"
  \global
  \repeat volta 2 { e4 | e b' b a | g fis e
    d | e fis g a | b2. }
  b4 | c a b c | d e b
  a | g e fis g a2 \bar "||"
  g4 (a) | b2 c4 b | b (a) g fis | e2 g8 fis e4 | a2
  g4 (a) | b (c) d e | b (a) g fis | e2. \bar "|."
}

alto = \relative c' {
  \global
  \repeat volta 2 { e4 | e g fis dis | e d! c
    b | e dis e e | dis2. }
  e4 | e d d g | f e d
  dis | e cis d g | fis2 \bar "||"
  g4 (d) | d2 e4 d | g (fis) e dis | e2 b8 b cis4 | d2
  e4 (fis) g2 g4 g | g (fis) e dis | e2. \bar "|."
}

tenor = \relative c {
  \global
  \repeat volta 2 { e4 | g e fis b | b b g
    g | g b b e, | fis2. }
  gis4 | a a g g | g g g
  fis | g g a d | d (c) \bar "||"
  b4 (a) | g2 g4 g | d' (c) b b | g2 g8 g g4 | fis (a)
  d c | b (g) d' c | d (c) b b | g2. \bar "|."
}

bass = \relative c {
  \global
  \repeat volta 2 { e4 | e e dis b | e b c
    g | c b e c | b2. }
  e4 | a fis g c, | b c g
  b | e e d b | d2 \bar "||"
  e4 (fis) | g2 c,4 g' | g, (a) b b | e2 e8 e e4 | d (c)
  b a | g (e') b c | g (a) b b | e2. \bar "|."
}

verse = \lyricmode {
  << { God rest you mer -- ry, gen -- tle -- men,
  Let noth -- ing you dis -- may, }
  \new Lyrics { For Je -- sus Christ our Sa -- vi -- our
  Was born up -- on this day, } >>
  To save us all from Sa -- tan's power
  When we were gone a -- stray:
  O tid -- ings of com -- fort and joy,
  com -- fort and joy,
  O tid -- ings of com -- fort and joy.
}

\score {
  \new ChoirStaff <<
    \new Staff
    <<
      \new Voice = "soprano" { \voiceOne \soprano }
      \new Voice = "alto" { \voiceTwo \alto }
    >>
    \new Lyrics \lyricsto "soprano" \verse
    \new Staff
    <<
      \clef bass
      \new Voice = "tenor" { \voiceOne \tenor }
      \new Voice = "bass" { \voiceTwo \bass }
    >>
  >>
  \layout { }
}
\score { \unfoldRepeats { << \soprano \\ \alto \\ \tenor \\ \bass >> }
  \midi { \tempo 4=160 }
}
