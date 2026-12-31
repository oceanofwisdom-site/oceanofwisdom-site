
\header { tagline = ##f }
\layout { indent = 0
  \context { \Score \remove "Bar_number_engraver" }
  \context { \Voice \remove "Dynamic_engraver" }
}

global = { \key g \major \time 3/8 }

melody = \relative c'' { \global \autoBeamOff \set midiInstrument = "celesta"
  \repeat volta 2 { g8 d' d | d c16 b a g | }
    \alternative { {g8 e' e | e4.| } { c8 b a | g4. } } \bar "|."
}

verse = \new Lyrics \lyricmode {
  << { La -- ven -- der's blue, did -- dle, did -- dle! La -- ven -- der's green; }
  \new Lyrics \lyricmode { When I am king, did -- dle, did -- dle! _ _ _ _ You shall be queen. }
  >>
}

classicalGuitar = \relative c' { \global \clef bass \set midiInstrument = "acoustic guitar (nylon)"
  \repeat volta 2 { g8\pp <d' b> <d b> | g,8 <d' b> <d b> | }
    \alternative { { g,8 <e' c> <e c> | g, <e' c> <e c> | } { fis, d' d, | <b' g>4. } }
}

\score { \new ChoirStaff
  <<
    \new Staff \melody \addlyrics \verse
    \new Staff \classicalGuitar
  >>
  \layout { }
}
\score { \unfoldRepeats { << \melody \\ \classicalGuitar >> }
  \midi { \tempo 8=144
    \context { \Score midiChannelMapping = #'instrument }
    \context { \Staff \remove "Staff_performer" }
    \context { \Voice \consists "Staff_performer" }
  }
}
