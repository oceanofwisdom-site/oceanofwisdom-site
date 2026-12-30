% Melody score block 0 from the English Wikipedia article source (consulted 30 December 2026)

\header { tagline = ##f }
\layout { indent = 0\cm
  \context { \Score \remove "Bar_number_engraver" }
  \context { \Voice \remove "Dynamic_engraver" }
}

global = { \key f \major \time 4/4 }

sopranoVoice = \relative c'' {
  \global
  \dynamicUp \autoBeamOff
  a8. a16 a8 a g4 g | f a8 f d e f4 |
  c4 f8. a16 c4 c8 c | c c c4 c8 r8
  f, g | a4 a8 a g4 g | f8 g a f d e f4 |
  c f8. a16 c4 bes8 a | g4 g8 g f4 r4 |
  c' c8. c16 c4 a | f' f8. e16 d4 c |
  c4 c8. c16 d4 c8. c16 | c4 bes8 a g r
  f g | a4 a8 a g4 g | f8 g a f d e f4 |
  c f8. a16 c4 bes8 a | g4 g8 g f4 r \bar "|."
}

verse = \lyricmode {
  Once a jol -- ly swag -- man camped by a bill -- a -- bong
  Un -- der the shade of a coo -- li -- bah tree,
  And he sang as he watched and wai -- ted till his Bil -- ly boiled,
  You'll come a -- waltz -- ing Ma -- til -- da with me.
  Waltz -- ing Ma -- til -- da, waltz -- ing Ma -- til -- da,
  You'll come a -- waltz -- ing Ma -- til -- da with me,
  And he sang as he watched and wai -- ted till his Bil -- ly boiled,
  You'll come a -- waltz -- ing Ma -- til -- da with me.
}

right = \relative c'' {
  \global
  r8 a,\p c f r4 <e c bes> | r <a, c f> r <bes d f> |
  r8 a c f r a, c f | <c a' c>4 <c bes' c> <c a' c>8 r8
  f8 g | r8 a, [c f] r4 <e c bes g>4 | r4 <f c a> r <f d bes> |
  r8 a, c f r <f c a>8 <e c bes>4 | <e c bes g> <e c bes> <f c a> r |
  <c' a> <c a>8. <c a>16 <c a>4 <a f> | <f' a,> <f a,>8. <e c>16 <d bes>4 <c a> |
  <c a> <c a>8. <c a>16 <d bes>4 <c a>8. <c a>16 | <c a>4 <bes g>8 <a f> <g c> r
  f g | r a, c f r4 <e c bes> | r <f c a> r <f d bes> |
  r8 a, c f r a, c f | <e c bes g>4 <e c bes g> <f c a> r \bar "|."
}

left = \relative c {
  \global
  <f f,>4\pp r <c c,> r | <f f,> r <bes, bes,> r |
  <f' f,> r <f f,> r | <f f,> <c c,> <f f,>
  r | <f f,> r <c c,> r | <f f,> r bes, r |
  < f' f,> r <f f,> r8 c | <c c,>4 <c c,> <f f,> r |
  <f f,> <e' c a> <f c a> r | <f, f,> <a c f> <bes d f> <a c f> |
  <f f,> <a c f> <bes d f> <a c> | <c, c,> <g' bes c> <c, c,>8 r8
  r4 | <f f,> r <c c,> r | <f f,> r <bes, bes,> r | <f' f,> r <f f,> r | <c c,> <c c,> <f f,> r \bar "|."
}

sopranoVoicePart = \new Staff \with { midiInstrument = "1 acoustic grand piano"}
 { \sopranoVoice }
 \addlyrics { \verse }

pianoPart = \new PianoStaff <<
  \new Staff = "right" \with { midiInstrument = "1 acoustic grand piano "}
  \right
  \new Staff = "left" \with { midiInstrument = "1 acoustic grand piano" }
  { \clef bass \left }
>>

\score { << \sopranoVoicePart \pianoPart >>
  \layout { }
  \midi { \tempo 4=110 }
}
