
\header { tagline = ##f }

\layout { indent = 0\cm \context { \Score \remove "Bar_number_engraver" } }

global = { \key c \major \time 3/4 \tempo "Mäßig" }

verse = \lyricmode {
  Änn -- chen von Tha -- rau ist, die mir ge -- fällt, sie ist mein Le -- ben, mein Gut und mein Geld.
  Änn -- chen von Tha -- rau, mein Reich -- tum, mein Gut, du mei -- ne See -- le, mein Fleisch und mein Blut!
}

versetwo = \lyricmode {
  Änn -- chen von Tha -- rau hat wie -- der ihr Herz auf mich ge -- rich -- tet in Lieb und in Schmerz.
}

rightOne = \relative c' {
  \global
  \repeat volta 2 {
    <e g>4. <f a>8 <e g>4 | g (c) <e, c'> | d'4. (e8 <f, d'>4) | <e c'>2 r4 |
    <b' g>4 <b g> <b g> | d4. (c8 <b g>4) | a4. (b8 <a f>4) | g2 r4 | }
    g4. g8 a4 | b g a | <b g> <b g> <c e,> | <d f,>2 r4 |
    <c e,> <d f,> \stemDown <e c g> | <f c f,>4. (<e g,>8 <d a>4) | \stemNeutral <c g> <d g,> <b g f> | <c g e>2 r4 \bar "|."
}

rightTwo = \relative c' {
  \global
  \repeat volta 2 {
  s2. | e2 s4 | f2 s4 | s2 r4 | s2. | fis2 s4 | s2. | s2 r4 | }
  s2.*3 | s2 r4 | s2.*3 | s2 r4 |
}

left = \relative c' {
  \global
  \repeat volta 2 {
  c2 c4 | c2 c4 | <b g>2 <b g>4 | <c c,>2 r4 | <d g,> <d g,> <d g,> | <d fis,>2 <d g,>4 | <c d,>2 <c d,>4 | <b g>2 r4 | }
  <b g>4. <b g>8 <c g>4 | <d g> <b g> <c g> | <d g,> <d g,> <c g> | <b g>2 r4 | c b <c bes> | <c g>4. <c g>8 <c f,>4 | <e g,> <f g,> <d g,> | <c c,>2 r4
}

pianoPart = \new PianoStaff <<
  \new Staff = "right" \with {
    midiInstrument = "clarinet" \consists "Merge_rests_engraver"
  } << \rightOne \\ \rightTwo >> \addlyrics { \verse } \addlyrics { \versetwo }
  \new Staff = "left" \with {
    midiInstrument = "cello"
  } { \clef bass \left }
>>

\score { << \pianoPart >> \layout { } }

\score { \unfoldRepeats { << \pianoPart >> }
  \midi {\tempo 4=120 }
}
