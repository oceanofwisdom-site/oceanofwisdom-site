% Melody score block 0 from the English Wikipedia article source (consulted 30 December 2026)

\header { arranger = "Arr.: Hemi Piripata" tagline = ##f }
\paper { #(set-paper-size "a4") }
\layout { indent = 0\cm
  \context { \Score \remove "Bar_number_engraver" }
  \context { \Voice \remove "Dynamic_engraver" }
}

globalf = { \key f \major \partial 4 \autoBeamOff \time 2/4 }
sopranof = \relative c'' { \globalf
  c,4 | a'8 a g g | f2 | a4
  c,4 | f8 f e4 | d2 | g4
  d8 d | g g f f | e2 | g4
  c, | d8 d e e | f2~ | f4 s4
  \time 3/4 f4 g a | bes2. |
  d,4 f bes | a2. |
  f4 g a | g4. d'8 bes bes | e,4 d c | f2. \bar "|."
}
pianoRH = \relative c' { \globalf
  c4\pp | <c a'> <bes g'> | <a f'>2 | <a a'>4
  <a c> | <c f> <c e> | <bes d>2 | <bes g>4
  <bes d>4 | <b g'> <b f'> | <c e>2 | <e g>4
  c | <c d>8 [bes] <c e> [bes] | <a f'>2~ | <a f'>4 s4 |
  \time 3/4 <c f>4 <d g> <es a> | <d bes'>2. |
  <bes d>4 <d f> <d bes'> | <c a'>2. |
  <a f'>4 <bes g'> <c a'>8 [cis] | <d g>4. d'8 <d, bes'>4 | <bes e> <bes d> <bes c> | <a f'>2. \bar "|."
}
pianoLH = \relative c { \globalf
  c4\pp | <f, c' f> <f c' e> | <f c' f> c' | <f, c' f>
  <f f'> | <a f'> <a f'> | <bes f'> a | <g f'>
  <g f'> | <g d'> <g d'>8 [g'] | <c, g'>4 g | <c g'>
  <a f'> | <bes f'>8 [g] <c a'> [g'] | <f c f,>4 c | <f c f,>4 s4 |
  \time 3/4 <f a>4 <f bes> <f c'> | <bes bes,> f f |
  <bes, f'> <bes' bes,> <bes, f'> | <f' f,> c f |
  <f, f'> <f c'> <f f'> | <bes f'>2 <g f'>4 | <c g'> <c f> <c e> | <f c f,>2. \bar "|."
}

verse = \lyricmode {
  Pō -- ka -- re -- ka -- re a -- na,
  ngā wai o Wai -- a -- pu,
  Whi -- ti a -- tu ko -- e hi -- ne,
  ma -- ri -- no a -- na e. __
  E hi -- ne e,
  ho -- ki mai ra.
  Ka ma -- te a -- hau
  I te a -- ro -- ha e.
}

sopranoVoicePart = \new Staff \with { midiInstrument = "clarinet" }
  { \clef "treble" \sopranof }
  \addlyrics { \verse }
pianoPart = \new PianoStaff <<
  \new Staff = "right" \with { midiInstrument = "acoustic guitar (steel)" } { \clef treble \pianoRH }
  \new Staff = "left"  \with { midiInstrument = "acoustic guitar (steel)" } { \clef bass   \pianoLH }
>>
\score { << \sopranoVoicePart \pianoPart >>
  \layout { }
  \midi { \tempo 4=96 }
}
