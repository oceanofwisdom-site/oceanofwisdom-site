
\relative c {
	\new PianoStaff <<
		\new Staff {
            \key fis \major
	        \time 2/4
			\set Score.tempoHideNote = ##t
	        \tempo "Vivace" 4 = 140
			\relative c'' {
				<bis eis bis'>8-. <cis gis' cis>-. <b eis b'>8.-> <cis cis'>16 |
				<bis eis bis'>8-. <cis gis' cis>-. <b eis b'>8.-> <cis cis'>16 |

				<bis gisis' bis>8-. <cis ais' cis>-. <ais fis' ais>8.-> <cis cis'>16 |
				<bis gisis' bis>8-. <cis ais' cis>-. <ais fis' ais>8.-> <cis cis'>16 |

				<bis bis'>8-. <cis gis' cis>-. <dis b' dis>8.-> <cis gis' cis>16 |
				<bis bis'>8-. <cis gis' cis>-. <dis b' dis>8.-> <cis cis'>16 |

				<bis gisis' bis>8-. <cis ais' cis>-. <fis ais fis'>8.-> <cis cis'>16 |
				<bis gisis' bis>8-. <cis ais' cis>-. <fis ais fis'>4-> |
			}
		}

		\new Dynamics {
			s4\f
		}

		\new Staff {
			\key fis \major
	        \time 2/4
            \clef bass
			\relative c {
				<gis gis'>8 <gis' cis eis> <cis, cis,> <gis' cis eis> |
				<gis, gis'>8 <gis' cis eis> <cis, cis,> <gis' cis eis> |

				<fis, fis'>8 <ais' cis fis> <cis, cis,> <ais' cis fis> |
				<fis, fis'>8 <ais' cis fis> <cis, cis,> <ais' cis fis> |
				
				<gis, gis'>8 <b' cis eis> <cis, cis,> <b' cis eis> |
				<gis, gis'>8 <b' cis eis> <cis, cis,> <b' cis eis> |
				
				<fis, fis'>8 <ais' cis fis> <cis, cis,> <ais' cis fis> |
				<fis, fis'>8 <ais' cis fis> <cis, cis,> <ais' cis fis> |
			}
		}
	>>
}
