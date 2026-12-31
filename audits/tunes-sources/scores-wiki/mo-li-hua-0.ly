
\header { tagline = ##f }
\layout { indent = 0 \context { \Score \remove "Bar_number_engraver" } }
melody = \relative c' { \key c \major \time 2/2
 \repeat volta 2 {e4 e8 g a( c) c a |
   g4 g8( a) g4 r | }
 g g g e8( g) |
 a4 a g2 |
 e4 d8( e) g4 e8( d) |
 c4 c8( d) c2 |
 e8( d) c( e) d4. e8 |
 g4 a8( c) g2 |
 d4 e8( g) d( e) c( a) |
 g2 a4 c |
 d4. e8 c( d) c( a) |
 g2 r \bar ".|"
 }
\score {
  \melody
  \addlyrics {
 好 一 朵 美 丽 的 茉 莉 花
 芬 芳 美 丽 满 枝 桠
 又 香 又 白 人 人 夸
 让 我 来 将 你 摘 下
 送 给 别 人 家
 茉 莉 花 呀 茉 莉 花
 }
  \addlyrics {
 hǎo yī duǒ měi lì de mò li huā
 fēn fāng měi lì mǎn zhī yā
 yòu xiāng yòu bái rén rén kuā
 ràng wǒ lái jiāng nǐ zhāi xià
 sòng gěi bié rén jiā
 mò li huā ya mò li huā
 }
 \layout { }
}
\score { \unfoldRepeats { \melody } \midi { \tempo 4 = 106 } }
