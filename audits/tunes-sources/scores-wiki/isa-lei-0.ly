
\header { tagline = ##f }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }

global = { \key c \major \time 4/4 \partial 4 }

verseA = \lyricmode {
  I -- sa! I -- sa! vu -- la -- gi la -- sa di -- na. __
  No -- mu la -- ko, au na ra -- ra -- wa ki -- na, __ }
verseB = \lyricmode {
  ca -- va be -- ka, ko a ma -- i ca --ka -- va? __
  Na ko la -- ko, au na se -- ga ni la -- sa. __ }

verseC = \lyricmode {
  I -- sa Le -- i, __ na no -- qu ra -- rawa, __
  ni ko sa na, vo -- do e -- na ma -- ta -- ka, __
  Bau na -- nu -- ma, __ ti -- ko ga. __
  ma -- i Su -- va na -- nu -- ma ti -- ko ga. __ }

sopranoVoice = \relative c' { \global \autoBeamOff
  \repeat volta 2 {
    e8. f16   g8 g4 g8 a g c8. d16   e8 e4.~ e4
    f8. f16   e8 e4 c8 b c d8. b16   c8 c4.~ c4 }
  \repeat volta 2 {
    d8. c16   b8 a4. a4 c8. a16    a8  g4.~  g4
    a8. g16   g8 g4 e8 f g a8. g16 g8  g4.~  g4
    c8. b16   b8 a4.~ a4 c8. a16   a8 (g4.)~ g4
    c8. d16   e8 e4 c8 b c d8. b16     c2~   c4 }
}

right = \relative c' { \global
  \repeat volta 2 {
    <c e>8. <d f>16 | <e g>8 <e g>4 <e g>8 <f a> <e g> <g c>8. <g d'>16 | <g c e>8 <g c e>4.~ <g c e>4
    <a c f>8. <as c f>16 | <g c e>8 <g c e>4 <e g c>8 <f g b> [<f g c> <f g d'>8. <f g b>16] | <e g c>4 <e g c>8. <e g c>16 <e g c>4 }
  \repeat volta 2 {
    <b' d>8. <a c>16 | <g b>8 <f a> <f a>8. <f a>16 <f a>4 <c f a c>8. <c f a>16 | <c e a>8 <e g> <e g>8. <e g>16 <e g>4
    <f a>8. <e g>16 | <e g>4. <cis e>8 <d f> <e g> <f a>8. <e g>16 | <e g>4 <e g>8. <e g>16 <e g>4
    <a c>8. <g b>16 | <g b>8 <f a> <f a>8. <f a>16 <f a>4 <c f a c>8. <c f a>16 | <c e a>8 <e g> <e g>8. <e g>16 <e g>4
    <e g c>8. <g b d>16 | <g c e>8 <g c e>4 <g c>8 <f g b> <f g c> <f g d'>8. <f g b>16 | <e g c>4 <e g c>8. <e g c>16 <e g c>4 }
}
left = \relative c {
  \global
  \repeat volta 2 {
    r4 | c <e g c> c <e g c>8. <f g b>16 | c4 <e g c>8. <e g c>16 <e g c>4
    r4 | c <e g c> <g, d'>8 g' b g | <c,, c'>4 <e' g c>8. <e g c>16 <e g c>4 }
  \repeat volta 2 {
    r4 | <f, c'> <f' a c>8. <f a c>16 <f a c>4 r | <c, c'> <e' g c>8. <e g c>16 <e g c>4
    r4 | g, <g' bes> g, <g' b> | c, <e g c>8. <e g c>16 <e g c>4
    r4 | <f, c'> <f' a c>8. <f a c>16 <f a c>4 r | <c, c'> <e' g c>8. <e g c>16 <e g c>4
    r4 | c8 <g' c e>4 <e g c>8 <g d> g b g | <c, c,>4 <c e g c>8. <c e g c>16 <c e g c>4 }
}

sopranoVoicePart = \new Staff \with { midiInstrument = "choir aahs" }
  { \sopranoVoice }
  \addlyrics { \verseA \verseC }
  \addlyrics { \verseB }

pianoPart = \new PianoStaff <<
    \new Staff = "right" \with { midiInstrument = "acoustic guitar (nylon)" }
      \right
    \new Staff = "left"
      { \clef bass \left }
>>

\score {
  <<
    \sopranoVoicePart
    \pianoPart
  >>
  \layout { }
}
\score { \unfoldRepeats { << \sopranoVoicePart \\ \pianoPart >> }
  \midi { \tempo 4=60 }
}
