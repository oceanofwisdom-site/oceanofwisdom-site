
% from https://www.liederprojekt.org/lied27784-Weisst-du-wie-viel-Sternlein-stehen.html
\header {tagline = ##f }
\paper { paper-width = 220\mm }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }

global = { \key f \major \time 3/4 \partial 4 \autoBeamOff }

chordNames = \chordmode { \global \set midiInstrument = #"acoustic guitar (nylon)" \transpose c c, {
  \repeat volta 2 { s4 | f2\p c4:7 | f2 fis4:m7.5- | g2:m c4:7 | f2 }
  \repeat volta 2 { s4 | g:7 c c:7 | f2 }
  bes4 | f2 c4:7 | f2 fis4:m7.5- | g2:m c4:7 | f2 } \bar "|."
}

sopranoVoice = \relative f' { \global \set midiInstrument = "flute"
  \repeat volta 2 { f8 g | a4 a bes8 g | d'8[( c)] c4 a8 c | c[( bes)] bes4 c8 bes | a2 } \break
  \repeat volta 2 { c8 a | a[( g)] g4 d'8 bes | bes[( a)] a4 }
  f8 g | a4 a bes8 g | d'4( c) a8 c | c[( bes)] bes4 c8 bes | a2 \bar "|."
}

verse = \lyricmode {
  << { Weißt du, wie viel Ster -- ne ste -- hen
  an dem blau -- en Him -- mels -- zelt? }
  \new Lyrics { Weißt du, wie viel Wol -- ken ge -- hen
  weit -- hin ü -- ber al -- le Welt? } >>
  << { Gott der Herr hat sie ge -- zäh -- let, }
  \new Lyrics { dass ihm auch nicht ei -- nes feh -- let, } >>
  an der gan -- zen gro -- ßen Zahl,
  an der gan -- zen gro -- ßen Zahl.
}

\score {
  <<
    \new ChordNames \chordNames
    \new Staff \sopranoVoice \addlyrics \verse
  >>
  \layout { }
}
\score { \unfoldRepeats { << \chordNames \\ \sopranoVoice >> }
  \midi { \tempo 4=84
    \context { \Score midiChannelMapping = #'instrument }
    \context { \Staff \remove "Staff_performer" }
    \context { \Voice \consists "Staff_performer" }
  }
}
