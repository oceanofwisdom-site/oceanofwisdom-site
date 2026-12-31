 
{ \key g \major
\time 2/2
\set Score.tempoHideNote = ##t
\tempo 2=52
\set Staff.midiInstrument = "oboe"
\omit Score.TimeSignature
\override Score.BarNumber  #'transparent = ##t
\relative c'' {
\cadenzaOn g2 g4 fis e d g2 a b \bar"|" b2 b4 b a g c2 b a \bar "|" \break
g2 a4 b a g e2 fis g \bar"|" d'2 b g a4 c b2 a g1 \bar "|." }
\addlyrics {                                     %this matches more or less with the English given earlier:
Vous, saints mi -- ni -- stres du Sei -- gneur,  %Ye, holy ministers of the Lord
Qui, dé -- vou -- és à son hon -- neur,          %Who, dedicated to his honour
Veil -- lez la nuit dans sa mai -- son,          %Watch by night in his abode
Pré -- sen -- tez -- lui votre o -- rai -- son. }  %Present him your oration
}
