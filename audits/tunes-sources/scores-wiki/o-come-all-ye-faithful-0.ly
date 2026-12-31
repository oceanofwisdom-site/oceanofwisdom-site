
<< <<
\new Staff { \clef treble \time 4/4 \partial 4 \key g \major \set Staff.midiInstrument = "church organ" \set Score.tempoHideNote = ##t \override Score.BarNumber #'transparent = ##t
\relative c''
<< { g4 | g2 d4 g | a2 d, | b'4 a b c | b2 a4 g4 | g2 fis4 e | \break
fis4( g) a b | fis2( e4.) d8 | d1 | d'2 c4 b | c2 b | \break
a4 b g a | fis2 d4 \breathe \bar"||" g4 | g fis g a | g2 d4 b' | b a b c | \break
b2 a4 b | c b a g | fis2 g4( c) | b2( a4.) g8 | g1 \bar"|." } \\
{ d4 | d2 d4 d | e2 d | d4 d d e | d2 d4 b | b( cis) d cis |
d2 d4 d | d2( cis4.) d8 | d1 | d2 e8( fis) g4 | g fis g2 |
d4 d e e | d2 d4 s4 | \small d1~ | d2. \normalsize d4 | d d d d |
d2 d4 g | fis g d d8( cis) | d2 d4( e) | d2~ d4. b8 | b1 }
>>
}
\new Staff { \clef bass \key g \major \set Staff.midiInstrument = "church organ"
\relative c'
<< { b4 | b2 b4 b | c2 a | g4 a g g | g2 fis4 g | g2 a4 a |
a( g) fis d | a'2( g4.) fis8 | fis1 | b2 c4 d | c2 d |
d4 g, b c | a2 fis4 \small b4 | b a b c | b2. \normalsize g4 | g fis g a |
g2 fis4 d' | d d a a | a2 g | g2( fis4.) g8 | g1 } \\
{ g4 | g2 g4 g | g2 fis | g4 fis g c, | d2 d4 e | e2 d4 a |
d( b) fis g | a2~ a4. d8 | d1 | b'2 a4 g | a2 g |
fis4 g e c | d2 d4 r | r1 | r1 | r1 |
r2 r4 g4 | a g fis e | d( c) b( c) | d2~ d4. g,8 | g1 } >>
}
>> >>
\layout { indent = #0 }
\midi { \tempo 4 = 90 }
