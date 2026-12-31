
\header { tagline = ##f }

% LilyPond doesn't easily want to align 4 voices, some with different lengths.
% So we create a print score, using 2 voices with some chords, and a MIDI score of 4 voices.
global = { \key f \major \time 4/4 }
firstP  = \relative c'' { \global \repeat unfold 2 { \stemUp c8 d c bes a4 f } \bar "||" }
secondP = \relative c'' { \global \repeat unfold 2 { \stemDown <a f>4 <bes g c,>  <c f,>2 } }
thirdP  = \relative c'  { \global \repeat unfold 2 { \stemDown s2. f4 } }

first  = \relative c'  { \global \repeat unfold 2 { f4\fff g a f } }
second = \relative c'' { \global \repeat unfold 2 { a4 bes c2 } }
third  = \relative c'' { \global \repeat unfold 2 { c8 d c bes a4 f } }
fourth = \relative c'  { \global \repeat unfold 2 { f4\pppp c f2 } }

kords = \chordmode { \repeat unfold 2 { f4 c:7 f2 } }

\score {
  <<
    \new ChordNames { \kords }
    \new Staff << \firstP \\ \secondP \\ \thirdP >>
  >>
  \layout { }
}

% The MIDI part plays the 4 voices, but not the chords.
\score {
  <<
    \new Staff \with { midiInstrument = "trumpet" } \new Voice \first
    \new Staff \with { midiInstrument = "violin"  } \new Voice \second
    \new Staff \with { midiInstrument = "celesta" } \new Voice \third
    \new Staff \with { midiInstrument = "tuba"    } \new Voice \fourth
  >>
  \midi { \tempo 4=102 }
}
