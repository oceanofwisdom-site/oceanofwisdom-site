
\new Staff
<<
  \new Voice \relative c' {
    \autoBeamOff
    \language "deutsch"
    \tempo "Moderato"
    \set Staff.midiInstrument = #"clarinet"
    \set Score.tempoHideNote = ##t
    \tempo 4 = 60
    \key a \major
    \time 2/4 \partial 8
      a'16 h cis8 cis16 e d8 d16 [( fis )] e8 e16 d cis4
      e8\p e16 d cis8 cis16\mf [( e )] d8 d h e cis4 r8
      a16 h cis8 cis16 e d8 d16 fis e8 e16 [(d)] cis4
      e8\p e16 [(d)] cis8 cis16\mf e d8 d h e cis4 r8
    \repeat volta 2 {
      a16 cis h8. cis16 d8 h cis8. d16 e8
      e16 e fis8 fis\< a\! gis16\> [( fis )]\! e4 r8
      a,16 cis e8 e16 fis e8 e16 a
      e8 e16 [( d )] cis4 e8\p e16 [( d )] cis8 cis16\mf e
      d8 d h e cis4 r8
    }
  }

  \addlyrics {
    Muss i denn, muss i denn
    zum Stä -- dte -- le naus,
    Stä -- dte -- le naus,
    und du, mein Schatz, bleibst hier?
    \set ignoreMelismata = ##t
    Wenn i komm, wenn i komm,
    wenn i wie -- drum komm, _ wie -- drum komm, _
    kehr i ein mein Schatz, bei dir.
    Kann i glei' net all -- weil bei dir seyn,
    han i doch mein Freud' an _ dir.
    Wenn i komm, wenn i komm,
    wenn i wie -- drum _ komm, wie -- drum _ komm,
    kehr i ein mein Schatz bei dir.
  }
>>
