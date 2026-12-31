
\header { tagline = ##f }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }
global = { \key d \minor \time 4/4 \numericTimeSignature \partial 4 \autoBeamOff }
% from https://www.franzdorfer.com/s/shalom-chaverim
sopranoVoice = \relative c' { \global
  a4^"1." | d d8 e f4 d | f f8 g a4 a^"2." | d2 c | a2.
  a4^"3." | d a8 ([g]) f4 g | a f8 ([e]) d4 a^"4." | d2. e8 ([f]) | d2. \bar "|."
}
verse = \lyricmode { % chaverim = male friends, chaverot = female friends
  Sha -- lom cha -- ve -- rim, sha -- lom cha -- ve -- rot! Sha -- lom, sha -- lom!
  Le -- hit -- ra -- ot, le -- hit -- ra -- ot,
  sha -- lom, sha -- lom!
}
\score {
  \new Staff \with { midiInstrument = "clarinet" } { \sopranoVoice }
  \addlyrics { \verse }
  \layout { }
  \midi { \tempo 4=144 }
}
