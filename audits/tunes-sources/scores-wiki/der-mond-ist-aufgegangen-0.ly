
\header { tagline = ##f }
\paper { paper-width = 170\mm }
\layout { indent = 0 \set Score.tempoHideNote = ##t \context { \Score \remove "Bar_number_engraver" } }

global = { \key f \major \time 4/4 \partial 4 }

chordNames = \chordmode { \global \set midiInstrument = #"acoustic guitar (nylon)"
  \transpose c c, \repeat volta 2
    { f4\pp | c:7 f bes f | bes:6 c:7 f2 | a4:7 d:m bes d:7 | g:m c:7 f2 | d:m g4:m bes | }
    \alternative { { c2. } { c2:7 f4 } } \bar "|."
}

sopranoVoice = \relative c' { \global \set midiInstrument = #"clarinet"
  \repeat volta 2 { f4 | g f bes a | g2 f4 a | a a d c | bes2 a4
  a | a a bes a | } \alternative { { g2.} { \tempo 4 = 81 g4 g f } } \bar "|."
}

verse = \lyricmode { <<
  { Der Mond ist auf -- ge -- gan -- gen,
  die gold -- nen Stern -- lein pran -- gen
  am Him -- mel hell und klar. } \new Lyrics {
  Der Wald steht schwarz und schwei -- get,
  und aus den Wie -- sen stei -- get
  der wei -- ße Ne -- bel "" wun -- der -- bar. } >>
}

\score {
  <<
    \new ChordNames \chordNames
    \new Staff { \sopranoVoice } \addlyrics { \verse }
  >>
  \layout { }
}
\score { \unfoldRepeats { << \chordNames \\ \sopranoVoice >> }
  \midi { \tempo 4=90
    \context { \Score midiChannelMapping = #'instrument }
    \context { \Staff \remove "Staff_performer" }
    \context { \Voice \consists "Staff_performer" }
  }
}
