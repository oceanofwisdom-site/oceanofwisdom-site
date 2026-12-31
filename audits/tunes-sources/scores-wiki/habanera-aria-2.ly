
\header { tagline = ##f }
\score {
  <<
    \new Voice = "Carmen" { \set Staff.vocalName = \markup \smallCaps Carmen
      \clef treble \time 2/4 \key d \minor
      R2 R2 R2 \relative d'' { \autoBeamOff
        r4 d8 cis | \tupletUp \times 2/3 { c c c } b bes |
        a8 a16 a gis8 g | \times 2/3 { f16([ g f]) } e[([ f])] g8 f | e8
      }
    }
    \new Lyrics \lyricsto Carmen { L'a -- mour est un oi -- seau re -- bel -- le que nul ne peut ap -- pri -- voi -- ser. }
    \new Staff { \set Staff.instrumentName = "Cello"
      \clef bass \time 2/4 \key d \minor
      { \repeat unfold 7 { d,8-. r16 a,( f8-.) a,-. | } d,8-. }
    }
  >>
}
