
\new ChoirStaff <<
\new Staff {
  \time 3/4
  \key g \minor
  \relative c'' {
  <g d> <g d> <fis c> |
  <g d>2 <bes f>4 |
  <a f>2 <g d>4 | <fis d>2. |
  <g d>4 <a f!> <bes f> |
  <c g> <a f>2 <g d>2. ~ <g d>2 <d' f,>4 |
  <c f,>2 <bes d,>4 |
  <a d,>2 <bes bes,>4 |
  <a c,>2
  << { \voiceOne g4 }
  \new Voice { \voiceTwo bes,8 c } >>
  \oneVoice <fis d>2. |
  <g bes,>4 <fis c> <g d> |
  <c ees,> <a d,>2 | <b d,>2. \bar "|."
  }
 }
\new Staff {
  \time 3/4
  \key g \minor
  \clef bass
  <bes g>4 <bes g> <c' a> |
  <bes g>2 <d' d>4 |
  <c' f>2 <bes g>4 |
  <a d>2. | <bes g>4 <c' f> <d' d> |
  <ees' c> <c' f>2 | <bes g>2. ~ <bes g>2 <bes d>4 |
  <a f>2 <bes bes,>4 | <f d>2 <g g,>4 |
  <ees c>( <f d>) <g ees> | <a d>2. |
  <d' bes>4 <c' a> <bes g> | <a c>
  << { \voiceOne g( fis) }
  \new Voice { \voiceTwo d2 } >>
  \oneVoice <g g,>2. \bar "|."
  }
>>
