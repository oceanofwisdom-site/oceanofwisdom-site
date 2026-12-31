
\header { tagline = ##f }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }
\score {
{ \new ChoirStaff <<
    \new Staff = "right" \with { midiInstrument = "accordion" \consists "Merge_rests_engraver" } <<
      \new Voice = "first" \relative c'' { \voiceOne \key es \major \time 3/4 \partial 4 \tempo "Tempo di Valse"
        es,8 f | g4 bes bes | f as g | \tieUp es2.~ | es4 r4 \bar "||"
        \slurDown es8 (f) | g4 bes bes | f as as | g8 (f) es2~ | es bes'4 |
        g bes es | as, c es | bes2.~ | bes2 bes4 |
        es d es | f es c | bes8 (g) es2 |
        \stemDown \teeny bes''8^Whistle [g] es4 \normalsize \stemNeutral \autoBeamOff es,8 f |
        g4 bes bes | f as g | es2.~ | es4 r4 \bar "||" es8^Refrain\f f |
        g4 bes bes | f as as | g8 f es2~ | es2 bes'8 bes |
        g4 bes es | as, c es | bes2.~ | bes2 bes8 bes | es4 d es | f es c | bes8 g es2 |
        \stemDown \teeny bes''8^Whistle [g] es4 \normalsize \stemNeutral es,8 f |
        g4 bes bes | f as g | es2.~ | es4 r4 \bar "|."
      }
      \addlyrics {
  \repeat unfold 9 { \skip 1 }  Fare -- well to Old Eng -- land for -- ev -- er, __ Fare -- well to my old pals as well, __
  Fare -- well to the well -- known Old Bai -- ley \repeat unfold 3 { \skip 1 } where I once used to look such a swell.
  Sing -- ing too -- ral, li -- oor -- al, li -- ad -- di -- ty,
  sing -- ing too -- ral, li -- oor -- al, li -- ay,
  sing -- ing too -- ral, li -- oor -- al, li -- ad -- di -- ty,
  \repeat unfold 2 { \skip 1 } sing -- ing too -- ral, li -- oor -- al, li -- ay.}
      \new Voice ="second" \relative c'' { \voiceTwo \partial 4
        s4 | s2. | s2. | r4 \stemDown <bes, g> <bes g> | <bes g> r4 \bar "||" s4 |
        s2. | s2. | s2. | s2. | s2. | s2. | s2. | s2. | s2. | s2. | s2. | s2. | s2. | s2. |
        r4 <g bes> <g bes> | <g bes> r4 \bar "||" s4 | s2. |s2. | s2. | s2. | s2. | s2. | s2. | s2. | s2. |
        s2. | s2. | s2. | s2. | s2. | r4 <g bes> <g bes> | <g bes> r4 \bar "}."
      }
    \new Staff = "left" \with {midiInstrument = "accordion" } \relative c' { \clef bass \key es \major \time 3/4 \partial 4
      r4 | es,\pp <g bes es> <g bes es> | bes, <as' bes d> <as bes d> | es bes g | es r4 r4 |
           es' <g bes es> <g bes es> | bes, <as' bes d> <as bes d> | es  <g bes> bes, | g'8 f es4 r4 |
           es  <g bes es> <g bes es> | as, <as' c es> <as c es> |
           es  <g bes es> <g bes es> | bes, <g' bes es> <g bes es> |
           es  <g bes es> <g bes es> | as, <as' c es> <as c es> | es  <g bes> <g bes> | es <g bes> r4 |
           es  <g bes es> <g bes es> | bes, <as' bes d> <as bes d> | es bes g | es r4 \bar "||" r4 |
           es' <g bes es> <g bes es> | bes, <as' bes d> <as bes d> | es <g bes> bes, | g'8 f es4 r4 |
           es  <g bes es> <g bes es> | as, <as' c es> <as c es> |
           es  <g bes es> <g bes es> | bes, <g' bes es> r4 |
           es  <g bes es> <g bes es> | as, <as' c es>  <as c es> | es  <g bes> <g bes> | es <g bes> r4 |
           es  <g bes es> <g bes es> | bes, <as' bes d> <as bes d> | es bes g | es r4 \bar "||"
    }
>> >> }
\layout { }
\midi { \tempo 4=160 }
}
