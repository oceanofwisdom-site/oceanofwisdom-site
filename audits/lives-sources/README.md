# Lives That Light the Way: source files

Each JSON file here is one biography page, built into /lives/<slug>.html by `python3 scripts/build_lives.py`,
which also rebuilds the hub /lives/. Edit the JSON, never the built HTML.

Series rules (agreed with the owner, 24 Dec 2026):
- Only people who are no longer living; each with a real low point, a real turn and a lasting achievement.
- Every claim rests on a named source; quotes only word for word from a named source, with its page.
- Quotation marks otherwise only for names, titles, nicknames and legal charges; everything else is paraphrased (owner check, 28 Dec 2026).
- No AI-made faces of real people. Only public-domain or openly licensed photos, verified and credited.
- A "myth and fact" section on every page.
- Balance across regions, genders and fields; no ranking of people or communities.

## Where each life is shown (owner's plan, 24 Dec 2026)
Each life keeps its one page under /lives/ (one address per person, for search) and is shown as a card on the
single page where its story fits best, set in the JSON's `home` field. The /lives/ hub lists every life.
- Scientists and engineers: the Environment & Industrial Microbiology, Metallurgy or Building Simulator engine pages.
- Writers, artists, singers, actors, social workers and political leaders: the World Ancient Languages (Bhasha) engine page or its culture pages.
- Mathematicians: the mathematics tool pages under /tools/.
- Healers and doctors: the Healing Traditions engine page. Musicians: World Music Scales. Economists: World Economic Power.
- Famous prophecy makers: the Jyotish guide, not the Astrology Engine's questionnaire page. Told as what they claimed and what actually happened, with a strong myth-and-fact section, so the site never vouches for a prediction.
