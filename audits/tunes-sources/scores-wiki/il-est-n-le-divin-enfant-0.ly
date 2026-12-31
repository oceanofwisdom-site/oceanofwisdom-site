
\header { tagline = ##f }
\layout { indent = 0 \set Score.tempoHideNote = ##t
  \context { \Score \remove "Bar_number_engraver" }
  \context { \Voice \remove "Dynamic_engraver" }
}

global = { \key g \major \time 2/4 }

chordNamesC = \chordmode { \global \set ChordNames.midiInstrument = #"acoustic guitar (nylon)"
  g2\pp | g | g | g | g |
  g | d | d |
  g | | g | g | g |
  g | g | d:7 | g \bar "||"
}
chordNamesV = \chordmode { \set ChordNames.midiInstrument = #"acoustic guitar (nylon)"
  g2 | g | d:7 | g |
  g | g | g | d:7 |
  g | g | d:7 | g | g| g| d4:7 g | d2:7 \bar "|."
}

sopranoC = \relative c' { \global \autoBeamOff \set Staff.midiPanPosition = -1 \set midiInstrument = "flute"
  d4 g | g b8 g | d4 g | g2 |
  g4 g8 a | b4 c8 b | a4 g4 | a8 [fis] d4 |
  d g | g b8 g | d4 g | g2 |
  g4 a b c8 b | a4 d | g,2
% This works in native LilyPond but not on Wikipedia
%{ \once \override Score.RehearsalMark.break-visibility = #end-of-line-visible
   \once \override Score.RehearsalMark.self-alignment-X = #RIGHT
   \mark "Fine" \bar "||" %}
  ^"Fine" \bar "||"
}
sopranoV = \relative c' { \autoBeamOff \set Staff.midiPanPosition = -1 \set midiInstrument = "flute"
  b'4 c | d c8 b | c4 e | d2 |
  b4 c | d e8 d | c4 b | b a |
  b c | d c8 b | c4 e | d2 |
  b4 c | d e8 d | c4 b | a2
  \once \override Score.RehearsalMark.break-visibility = #end-of-line-visible
  \once \override Score.RehearsalMark.self-alignment-X = #RIGHT
  \mark "D.C. al Fine" \bar "|."
}

altoC = \relative c' { \global \set Staff.midiPanPosition = -0.5 \set midiInstrument = "clarinet"
  b2~ | b2 | b2~ | b2 |
  b4 d | g a8 g | fis4 e | d s |
  b2~ | b |b~ | b |
  b4 d | g a8 g | fis4 fis | d2 \bar "|."
}
altoV = \relative c' { \set Staff.midiPanPosition = -0.5 \set midiInstrument = "clarinet"
  g'4 a | b a8 g | a4 c | b2 |
  g4 a | b c8 b | a4 g | g fis |
  g a | b a8 g | a4 c | b2 |
  g4 a b c8 b | a4 g | fis2 \bar "|."
}

tenorC = \relative c { \global \set Staff.midiPanPosition = 1 \set midiInstrument = "bassoon"
  <d g,>2~\pp | <d g,> | <d g,>2~ | <d g,> |
  g,4 g'8 fis | g2 | \tieDown <a d,>2~ | <c d,> |
  \tieNeutral <d, g,>~ | <d g,> | <d g,>~ | <d g,> |
  g,4 fis' | g a8 b | <c d,>2 | <b g> \bar "||"
}
tenorV = \relative c { \set Staff.midiPanPosition = 1 \set midiInstrument = "bassoon" R2 |
  << { r4 d'~ | \repeat unfold 13 { d d~ | } d c4 } \\
     { g2~ | g~ | g~ | g | g~ | g | d~ | d | g~ | g~ | g~ | g | g~ | g | g } >> \bar "|."
}
verseOne = \lyricmode {
  Il est né le di -- vin En -- fant,
  jou -- ez haut -- bois, ré -- son -- nez mu -- set -- tes!
  Il est né, le di -- vin En -- fant,
  chan -- tons tous son a -- vè -- ne -- ment!

  De -- puis plus de qua -- tre mille ans,
  nous le pro -- met -- taient les pro -- phè -- tes,
  de -- puis plus de qua -- tre mille ans,
  nous at -- ten -- dions cet heu -- reux temps.
}

verseTwo = \new Lyrics \lyricmode {
  He is born, the __4 ho -- ly Child,
  play the __4 o -- boe and bag -- pipes merri -- ly!
  He is born, the __4 ho -- ly Child,
  sing we all of the Sav -- ior mild!

  Through long a -- ges __4 of the past,
  Proph -- ets have fore --4 __ told His com -- ing.
  Through long a -- ges __4 of the past,
  now the time has __4 come at last.
}

\score {
  \new ChoirStaff <<
    \new ChordNames { \chordNamesC \chordNamesV }
    \new Staff
    <<
      \new Voice = "soprano" { \voiceOne \sopranoC \sopranoV }
      \new Voice { \voiceTwo \altoC \altoV }
    >>
    \new Lyrics \lyricsto "soprano" \verseOne
    \new Lyrics \lyricsto "soprano" \verseTwo
    \new Staff
    << \clef bass \new Voice { \tenorC \tenorV } >>
  >>
  \layout { }
}
\score { \unfoldRepeats {
  << \chordNamesC \\ \sopranoC \\ \altoC \\ \tenorC >>
  << \chordNamesV \\ \sopranoV \\ \altoV \\ \tenorV >>
  << \chordNamesC \\ \sopranoC \\ \altoC \\ \tenorC >> }
  \midi {
    \tempo 4. = 102
    \context { \Score midiChannelMapping = #'instrument }
    \context { \Staff \remove "Staff_performer" }
    \context { \Voice \consists "Staff_performer" }
  }
}
