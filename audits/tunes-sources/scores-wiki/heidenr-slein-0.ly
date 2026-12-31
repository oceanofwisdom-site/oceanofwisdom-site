
\new Staff
<<
  \new Voice \relative c' {
    \set Staff.midiInstrument = #"clarinet"
    \autoBeamOff
    \language "deutsch"
    \tempo 4 = 100 \set Score.tempoHideNote = ##t
    \time 6/8 \key d \major
    fis4 fis8 a8. ( g16 ) fis8
    e4 e8 e4. fis4 fis8 g ( a )
    h h4. a4 r8 a4 g8 fis4
    fis8 fis4 e8 d4. d4 d8 d ( e )
    fis g4 fis8 e4 r8
    fis4 fis8 a8. ( g16 ) fis8 fis4. e4 r8
    fis4 a8 h4 h8 a ( h ) cis d4. d4
    h8 a4 fis8 e8. ( fis16 ) e8 d4 r8
    \bar "|."
  }
  \addlyrics {
    Sah ein Knab ein Rös -- lein stehn,
    Rös -- lein auf der Hei -- den,
    war so jung und mor -- gen -- schön,
    lief er schnell, es nah zu sehn,
    sah's mit vie -- len Freu -- den.
    Rös -- lein, Rös -- lein, Rös -- lein rot,
    Rös -- lein auf der Hei -- den.
  }
>>
