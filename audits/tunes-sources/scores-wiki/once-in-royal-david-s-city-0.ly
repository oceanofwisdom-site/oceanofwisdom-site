
\header { arranger = "arr. A. H. Mann" tagline = ##f }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }
global = { \key f \major \time 4/4 \partial 2 }

rightOne = \new Voice = "melody" \relative c' {
  \global \autoBeamOff \voiceOne \set Staff.midiInstrument = "church organ"
  \repeat volta 2 { c4 e | f4. f8 f [(e)] f [(g)] | g4 f f a | c4. a8 a [(g)] f [(e)] | f2 }
  d'4 d | c4. f,8 bes4 bes | a2 d4 d | c4. a8 a [(g)] f [(e)] | f2\bar "|."
}

verse = \new Lyrics \lyricsto "melody" {
  << { Once in roy -- al Da -- vid's ci -- ty
       stood a low -- ly cat -- tle shed, }
       \new Lyrics { Where a moth -- er laid her ba -- by
         in a man -- ger for his bed: }
  >>
  Ma -- ry was that moth -- er mild,
  Je -- sus Christ her lit -- tle child.
}

rightTwo = \relative c' {
  \global
  \repeat volta 2 { c4 e | c c b b | c8 [(bes!)] a4 c f | c c d c | c2 }
  d8 [(e)] f [(g)] | c,4 c d e | f2 d8 [(e)] f [(g)] | c, ([e] f) [f] d4 c | c2 \bar "|."
  
}

leftOne = \relative c' {
  \global \set Staff.midiInstrument = "church organ"
  \repeat volta 2 { a4 bes |c a g f | e f a c | g a8 ([c]) c ([bes]) a ([g]) | a2 }
  f4 bes | a a bes c | c2 bes4 bes | a8 ([bes] c) c c ([bes]) a ([g]) | <a f>2 \bar "|."
}

leftTwo = \relative c' {
  \global
  \repeat volta 2 { a4 g | a f d g, | c f, f' f | e f bes, c | f2 }
  bes,8 ([c]) d ([e]) | f4 a g c, | f2 bes,8 ([c]) d ([e]) | f ([g] a) [f] bes,4 c | f,2 \bar "|."
}

\score {
  \new ChoirStaff <<
    \new Staff = "right"
      << \rightOne \\ \rightTwo >>
      \addlyrics \verse
    \new Staff = "left"
      { \clef bass << \leftOne \\ \leftTwo >> }
  >>
  \layout { }
}
\score { \unfoldRepeats { << \rightOne \\ \rightTwo \\ \leftOne \\ \leftTwo >> }
  \midi { \tempo 4=100 }
}
