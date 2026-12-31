
\language "deutsch"
\header { tagline = ##f}
\paper { paper-width = 225\mm }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }

global = { \key f \major \time 2/4 \autoBeamOff }

chordNames = \chordmode { \global \set midiInstrument = "acoustic guitar (nylon)"
  \repeat volta 2 { f,2\pp | c,:7 | } \alternative { { f, | f, | } { f,4 c,:7 | f, s4 | } }
  c,2 | c,:7 | f, | f, |
  f, | c,:7 | f,4 c,:7 | f,2 \bar "|."
}

sopranoVoice = \relative c'' { \global \set midiInstrument = "vibraphone"
  \repeat volta 2 { c8 a a4 | b8 g g4 | }
    \alternative { { f8 g a b | c c c4 | } { f,8 a c c | f,4 r | } }
  g8 g g g | g a b4 | a8 a a a | a b c4 |
  c8 a a4 | b8 g g4 | f8 a c c | f,2 \bar "|."
}

verse = \lyricmode {
  << { Häns -- chen klein ging al -- lein
  in die wei -- te Welt hi -- nein. } \new Lyrics \lyricmode {
  Stock und Hut stehn ihm gut, \repeat unfold 7 { "" }
  ist gar wohl -- ge -- mut. } >>
  A -- ber Mut -- ter wei -- net sehr,
  hat ja nun kein Häns -- chen mehr.
  Da be -- sinnt sich das Kind,
  läuft nach Haus ge -- schwind.
}

\score {
  <<
    \new ChordNames { \set chordChanges = ##t \chordNames }
    \new Staff \sopranoVoice
    \addlyrics \verse
  >>
  \layout { }
}
\score { \unfoldRepeats { << \chordNames \\ \sopranoVoice >> }
  \midi { \tempo 4=100
  \context { \Score midiChannelMapping = #'instrument }
  \context { \Staff \remove "Staff_performer" }
  \context { \Voice \consists "Staff_performer" }
  }
}
