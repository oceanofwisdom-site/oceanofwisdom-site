
\header { tagline = ##f }
\paper { paper-width = 140\mm }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }

global = { \key as \major \time 6/8 \partial 8 \autoBeamOff }

soprano = \relative c' { \global \set midiInstrument = "flute"
  \repeat volta 2 { es8 | as4 as8 bes4 c8 | es4 c8 bes4 des8 | c4 as8 }
    \alternative { { as4 c8 | bes4 g8 es4 } { as8 bes c bes4. as4 } } \bar "|."
}

alto = \relative c' { \global \set midiInstrument = "flute"
  \repeat volta 2 { es8 | c4 c8 des4 es8 | es4 es8 es4 f8 | es4 es8 }
    \alternative { { es4 es8 es4 es8 es4 } { es8 es es | g4. as4 } }
}

tenor = \relative c { \global \set midiInstrument = "clarinet"
  \repeat volta 2 { es8 | as4 as8 as4 as8 | as4 as8 g4 as8 | as4 c8 }
    \alternative { { c8 (bes) as | g4 bes8 g4 } { c8 bes as | es'4. c4 } }
  
}

bass = \relative c { \global \set midiInstrument = "bassoon"
  \repeat volta 2 { es8 | as4 as,8 as4 as8 | c4 c8 es4 des8 | as'4 as8 }
    \alternative { { as4 as8 | es4 es8 es4 } { as8 g as | es4. as4 } }
}

verse = \new Lyrics \lyricmode
  { \repeat volta 2 \lyricmode { I saw three ships come sail -- ing in on Christ -- mas }
    \alternative { { day, on Christ -- mas day; } { day in the morn -- ing. } }
}

\score {
  \new ChoirStaff <<
    \new Staff
    <<
      \new Voice = "soprano" { \voiceOne \soprano }
      \new Voice = "alto" { \voiceTwo \alto }
    >>
    \new Lyrics
      \lyricsto "soprano" \verse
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
  \midi { \tempo 4=112
    \context { \Score midiChannelMapping = #'instrument }
    \context { \Staff \remove "Staff_performer" }
    \context { \Voice \consists "Staff_performer" }
  }
}
