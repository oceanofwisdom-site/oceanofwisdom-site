
\version "2.24.4"
\header { tagline = ##f }
\paper { #(set-paper-size "a4") }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }

global = { \key g \major \time 3/4 \partial 4 }

kords = \chordmode { \global \set midiInstrument = "acoustic guitar (nylon)"
  \override ChordName.font-size = #0 \set chordChanges = ##t
  \repeat volta 2 { s4 | g2. | c | g~ | g2 }
  \alternative { { s4 | g2. | a:7 | d:7~ | d2:7 } { s4 | c2. | d:7 | g | g2 s4 } }
  \repeat volta 2 { g2. | g:7 | c | a:7 | d:7 | d:7 | } \alternative { { g | g } { g~ | g } }
}

melody = \relative g' { \global \set midiInstrument = "trombone"
  \repeat volta 2 { d4 | b' a g | a g e | d b2~ b }
    \alternative { { d4 | b' a g | g fis g | a2.~ | a2 }
      { d,4 | e a g | fis e fis | g2.~ | g2 r4 | } }
  \repeat volta 2 { d2. | g | e | a | fis4 fis fis | fis e fis | }
    \alternative { { g2 a4 | b2. } { g2.~ | g} } \bar "|."
}

verse = \new Lyrics \lyricmode {
  << { My Bon -- nie lies o -- ver the o -- cean.
  My Bon -- nie lies o -- ver the sea. Oh, bring back my Bon -- nie to me. }
  \new Lyrics \lyricmode { My Bon -- nie lies o -- ver the o -- cean.
   } >>
  Bring back, bring back,
  bring back my Bon -- nie to me, to me. me.
}

\score {
  <<
    \new ChordNames \kords
    \new Staff { \melody } \addlyrics { \verse }
  >>
  \layout { }
}

\score { \unfoldRepeats { << \transpose g g, { \kords } \\ \melody >> }
  \midi { \tempo 2.=60
    \context { \Score midiChannelMapping = #'instrument }
    \context { \Staff \remove "Staff_performer" }
    \context { \Voice \consists "Staff_performer" }

  }
}
