
\header { arranger = "arr. Charles Wood" tagline = ##f }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }
global = { \key bes \major \time 4/4 }

soprano = \relative c'' { \set Staff.midiInstrument = "vibraphone"
  \global
  \repeat volta 2 { bes4 bes c8 [bes] a [g] | f2. f4 g bes bes a | bes2 bes | }
  f'4. (es8 d es f d | es4. d8 c d es c | d4. c8 bes c d bes | c4. bes8 a bes c a | bes4. a8 g a bes g |a4.) g8 f4
  f | g bes bes a | bes2 bes \bar "|."
}

alto = \relative c' {
  \global
  \repeat volta 2 { f4 f g8 [g] es [es] | c2. f4 | f es c f | f2 f | }
  r4 f2 (bes4~ | bes8 a g f g f es4) | r4 f8 (es d4 f | g8 f es d es d c4) | r4 d8 (c bes4 d | c bes c)
  d | f es c f | f2 f2 \bar "|."
}

tenor = \relative c' {
  \global
  \repeat volta 2 { d4 bes g8 [g] c [bes] | a2. bes4 | bes bes c c | d2 d2 }
  r4 c (d bes | c bes2 c4) | r4 a (bes g | a g2 a4) | r4 f (g2 f4) bes c
  d | bes bes c c | d2 d2 \bar "|."
}

bass = \relative c {
  \global
  \repeat volta 2 { bes4 d es8 [es] c [c] | f2. d4 | es g f f | bes,2 bes | }
  r4 a' (bes d, | c d es8 d c4) | r4 f (g bes, | a bes c8 bes a4) | r4 d (es c | f) g a
  bes | es, g f f | bes,2 bes \bar "|."
}

verse = \lyricmode {
  << { Ding dong! Mer -- ri -- ly on high,
  In heav'n the bells are ring -- ing: }
  \new Lyrics { Ding dong! Ve -- ri -- ly the sky
  Is riv'n with an -- gel sing -- ing, } >>
  Glo -- ri -- a, Ho -- san -- na in ex -- cel -- sis!
}

\score {
  \new ChoirStaff <<
    \new Staff
    <<
      \new Voice = "soprano" { \voiceOne \soprano }
      \new Voice = "alto" { \voiceTwo \alto }
    >>
    \new Lyrics \lyricsto "soprano" \verse
    \new Staff \with { \consists "Merge_rests_engraver" }
    <<
      \clef bass
      \new Voice = "tenor" { \voiceOne \tenor }
      \new Voice = "bass" { \voiceTwo \bass }
    >>
  >>
  \layout { }
}
\score { \unfoldRepeats { << \soprano \\ \alto \\ \tenor \\ \bass >> }
  \midi { \tempo 4=144 }
}
