"""The Kids' Corner games: one entry per game page. Used by build_kids.py.

Each entry: slug, name, emoji, cat, ages, card (index text), title and desc (page meta), h1, lead, body (game area),
how (steps), about (for parents and teachers, with its sources). Facts in 'about' must come from the named sources.
"""

CATS = [("board", "Board games"), ("music", "Music"), ("puzzle", "Puzzles"), ("numbers", "Numbers"),
        ("art", "Art and colours"), ("words", "Letters and words"), ("world", "Our world")]


def chips(attr, items, default):
    return ('<div class="kg-row" role="group">' + "".join(
        f'<button type="button" class="kids-chip" data-{attr}="{v}" aria-pressed="{str(v == default).lower()}">{t}</button>' for v, t in items) + "</div>")


def panel(prefix, inner, side=""):
    return (f'<div class="kg{" two" if side else ""}">{side}<div class="kg-panel">{inner}'
            f'<p class="kg-stars" id="kg-stars" aria-label="0 stars"></p><p class="kg-msg" id="kg-msg" aria-live="polite"></p>'
            f'<p class="kg-row" id="{prefix}-tools"></p></div></div>')


def stage(svg_id, vb, label):
    return f'<div class="kg-stage"><svg id="{svg_id}" viewBox="{vb}" role="group" aria-label="{label}"></svg></div>'


WIKI = "Wikipedia, “{}” (consulted 30 December 2026)"

GAMES = [
    dict(slug="mokshapat", page="own", name="Mokshapat", emoji="🐍", cat="board", ages="Ages 4 and up · 1 to 4 players",
         card="The old Indian game that became Snakes and Ladders. Climb the ladders of kindness and truth, and watch out for the snakes of anger and greed!"),

    dict(slug="pallanguzhi", name="Pallanguzhi", emoji="🫘", cat="board", ages="Ages 6 and up · you and the computer",
         card="Sow the seeds round the 14 pits and win the most. A counting game from South India.",
         title="Pallanguzhi: Play the South Indian Seed and Pit Game", desc="Play Pallanguzhi free: sow seeds round 14 pits and win the most, a mancala game from South India. Against the computer, no ads.",
         h1="Pallanguzhi: the game of many pits", lead="Pick up the seeds from one of your pits and drop them one by one round the board. Who will win the most seeds?",
         body=panel("pg", '<p class="kg-row">You: <strong id="pg-you">0</strong> seeds won · Computer: <strong id="pg-cpu">0</strong></p>' + chips("level", [("easy", "Easy computer"), ("hard", "Clever computer")], "easy") + '<p><button type="button" class="kids-btn alt" id="pg-new">New game</button></p>',
                    stage("pg-board", "0 0 600 300", "Pallanguzhi board: your seven pits along the bottom, the computer's along the top")),
         how=["Every pit starts with 5 seeds. Your pits are the bottom row.", "Tap one of your pits. Its seeds are dropped one by one into the next pits, going round to the right along your row and back along the top.",
              "When the last seed falls, look at the next pit. If it has seeds, they are picked up and dropped in the same way.", "If the next pit is empty, you win all the seeds in the pit just after it, and your turn ends.",
              "Whenever a pit gets exactly four seeds, they are a <em>pasu</em> and go to the player whose row that pit is in.", "When one player has no seeds left to play, each player keeps the seeds still on their side. The most seeds wins."],
         about="<p>Pallanguzhi is a board game of the mancala family played in South India; its name comes from the Tamil words for “many” and “pits”. Boards usually have fourteen pits, played with seeds, cowry shells or pebbles, and there are several sets of rules, which differ from place to place. The rules on this page are one simple set, chosen by us for children.</p>",
         sources=WIKI.format("Pallanguzhi")),

    dict(slug="bagh-chal", name="Tigers and Goats (Bagh-chal)", emoji="🐯", cat="board", ages="Ages 7 and up · you and the computer",
         card="Four tigers, twenty goats. Can the goats trap every tiger before five goats are caught?",
         title="Tigers and Goats (Bagh-chal): Play the Hunt Game from Nepal", desc="Play Bagh-chal free: four tigers against twenty goats on a 5 by 5 board, a hunt game from Nepal. Be the tigers or the goats, against the computer.",
         h1="Tigers and Goats (Bagh-chal)", lead="The tigers want to catch goats. The goats want to trap the tigers so they cannot move. Which side will you be?",
         body=panel("bc", chips("side", [("goat", "I am the goats 🐐"), ("tiger", "I am the tigers 🐯")], "goat") + '<p id="bc-info"></p><p><button type="button" class="kids-btn alt" id="bc-new">New game</button></p>',
                    stage("bc-board", "0 0 600 600", "The 5 by 5 board with its lines")),
         how=["The four tigers start in the corners. The goats come onto the board one at a time, and goats go first.", "Pieces move along a line to the next empty point.",
              "A tiger can jump over one goat, along a line, to the empty point just behind it. That goat is caught.", "Once all 20 goats are on the board, the goats may move too.",
              "The tigers win when they have caught 5 goats. The goats win when no tiger can move."],
         about="<p>Bagh-chal (in Newar, <em>dhun kasa</em>, “tiger game”) is a two-player strategy game that began in Nepal, played on a 5 by 5 grid of points with 4 tigers and up to 20 goats. In South India a related game, called <em>Aadu Puli Attam</em> in Tamil and <em>Puli Meka Ata</em> in Telugu (“goats and tigers”), is played with 3 tigers and 15 goats on a different board. This page uses the Bagh-chal rules described in the first source below; in Bagh-chal a tiger does not have to capture when it can.</p>",
         sources=WIKI.format("Bagh-chal") + "; " + WIKI.format("Lambs and tigers")),

    dict(slug="nine-mens-morris", name="Nine Men's Morris", emoji="⚪", cat="board", ages="Ages 7 and up · you and the computer",
         card="Make a row of three to take one of the computer's pieces. A very old strategy game.",
         title="Nine Men's Morris: Play Free Against the Computer", desc="Play Nine Men's Morris: place nine pieces, make rows of three and take your opponent's pieces. Free, against the computer.",
         h1="Nine Men's Morris", lead="Put your nine pieces on the board and slide them along the lines. Three in a row is a mill: then you take one of the other player's pieces!",
         body=panel("nk", '<p id="nk-info"></p><p><button type="button" class="kids-btn alt" id="nk-new">New game</button></p>', stage("nk-board", "0 0 600 600", "The board of three squares joined by lines")),
         how=["You are red. First, take turns putting your 9 pieces on any empty point.", "Three of your pieces in a straight line along one line of the board make a <em>mill</em>. Then tap one of the computer's pieces to take it away.",
              "When all pieces are placed, take turns sliding a piece along a line to the next empty point.", "If you have only three pieces left, you may jump to any empty point.",
              "A player with fewer than three pieces, or with no move, loses."],
         about="<p>Nine men's morris is a strategy game for two players, played on a board of three squares joined at their middles. It is very old and was played in many countries: boards have been found carved into the stone of old buildings, including Roman buildings and English cathedrals. The rules here are the usual ones, including jumping when a player has three pieces left; some families play without that rule.</p>",
         sources=WIKI.format("Nine men's morris")),

    dict(slug="tower-puzzle", name="Tower Puzzle", emoji="🗼", cat="puzzle", ages="Ages 6 and up · 1 player",
         card="Move the whole tower to the last peg, one disc at a time. Never put a big disc on a small one!",
         title="Tower Puzzle: Move the Discs (the Tower of Hanoi, or Tower of Brahma)", desc="Play the tower puzzle free: move the stack of discs to the last peg, one at a time, never a big disc on a small one. 3 to 6 discs.",
         h1="The Tower Puzzle", lead="Can you move the whole tower from the first peg to the last? Move one disc at a time, and never put a big disc on top of a smaller one.",
         body=panel("tw", chips("n", [("3", "3 discs"), ("4", "4 discs"), ("5", "5 discs"), ("6", "6 discs")], "3") + '<p id="tw-info"></p><p><button type="button" class="kids-btn alt" id="tw-new">Start again</button></p>', stage("tw-board", "0 0 600 330", "Three pegs with discs")),
         how=["Tap a peg to lift its top disc.", "Tap another peg to put the disc on it.", "A big disc may never go on top of a smaller disc.", "Move the whole tower to the last peg. Try to use the fewest moves!"],
         about="<p>This puzzle is often called the Tower of Hanoi, and sometimes the Tower of Brahma. It was invented by the French mathematician Édouard Lucas and first presented in 1883. Its instruction booklet told a story of Brahmins at a temple in Benares (Varanasi) moving a “Sacred Tower of Brahma” of 64 golden discs by the same rules; the source below calls these origins “purported”, that is, claimed by the booklet and not shown to be an old tradition. With <em>n</em> discs the fewest moves needed is 2<sup>n</sup> − 1, so 7 moves for 3 discs.</p>",
         sources=WIKI.format("Tower of Hanoi")),

    dict(slug="sound-memory", name="Sound Memory", emoji="🔊", cat="music", ages="Ages 4 and up · 1 player",
         card="Every card plays a real instrument. Find the two cards that sound the same!",
         title="Sound Memory: Match the Indian Instrument Sounds", desc="A memory game with sounds: every card plays a real recording of an Indian instrument such as the bansuri, tabla or shehnai. Find the pairs.",
         h1="Sound Memory", lead="Turn over two cards and listen. If they sound the same, you have found a pair!",
         body=panel("sm", chips("size", [("6", "6 pairs"), ("8", "8 pairs")], "6") + '<div id="sm-grid"></div><p><button type="button" class="kids-btn alt" id="sm-new">New game</button></p>'),
         how=["Tap a card to hear it.", "Tap another card. If both play the same instrument, they stay open and show the instrument's name.", "If not, they turn back. Remember where each sound was!", "Find all the pairs in as few tries as you can."],
         about="<p>A listening game to help children tell instruments apart. The sounds are real recordings of the bansuri, sitar, shehnai, harmonium, tabla, mridangam, nadaswaram, tanpura, chenda, dhol, shankhu and madal, shared under free licences by the people named on the Music Lab's credits page.</p>",
         credits='<p>Instrument recordings: see the <a href="/studio/samples/CREDITS.txt">Music Lab credits</a>.</p>'),

    dict(slug="guess-the-instrument", name="Guess the Instrument", emoji="🎻", cat="music", ages="Ages 5 and up · 1 player",
         card="Listen to a real recording and pick the instrument's name. Easy and hard levels.",
         title="Guess the Instrument: a Listening Quiz with Real Recordings", desc="Listen to real recordings of instruments from India and the world, and pick the right name. Ten questions, easy or hard. Free, no ads.",
         h1="Guess the Instrument", lead="Listen carefully. Which instrument is playing?",
         body=panel("gi", chips("level", [("easy", "Easy (10 instruments)"), ("hard", "Hard (26 instruments)")], "easy") + '<div id="gi-quiz"></div>'),
         how=["A sound plays. Press “Play the sound again” as many times as you like.", "Tap the name of the instrument you hear.", "Ten questions. Three stars if you get nine or more!"],
         about="<p>A listening game with real recordings from the oceanofwisdom.site Music Lab, including Indian instruments (bansuri, tabla, sitar, shehnai, nadaswaram, mridangam, chenda, tanpura, harmonium, dhol, shankhu, madal) and others from around the world.</p>",
         credits='<p>Instrument recordings: see the <a href="/studio/samples/CREDITS.txt">Music Lab credits</a>.</p>'),

    dict(slug="tabla-echo", name="Tabla Echo", emoji="🥁", cat="music", ages="Ages 5 and up · 1 player",
         card="The tabla plays a pattern. Can you play it back? It gets longer every round.",
         title="Tabla Echo: Repeat the Tabla Pattern", desc="A memory and rhythm game: listen to the tabla play Na, Tin, Ge and Dha, then play the pattern back. Real tabla recordings. Free.",
         h1="Tabla Echo", lead="Listen to the tabla, then play the same strokes back on the pads. Every round adds one more!",
         body=panel("te", '<div id="te-pads" style="max-width:420px"></div><p class="kg-row">Longest pattern: <strong id="te-score">0</strong></p><p><button type="button" class="kids-btn" id="te-go">Start</button></p>'),
         how=["Press Start. The tabla plays one stroke and its pad lights up.", "Tap the same pad.", "Each round the tabla plays the pattern again with one more stroke. Play it all back in order.", "How long a pattern can you remember?"],
         about="<p>Tabla players learn their strokes as spoken syllables called <em>bols</em>, such as <em>Na</em>, <em>Tin</em>, <em>Ge</em> and <em>Dha</em>. The names on the pads follow that custom; the sounds were matched to the names by this page, and a teacher may name some strokes a little differently.</p>",
         credits='<p>Tabla recordings by mmiron, subodh3012 and Sycopation (CC0, Freesound): see the <a href="/studio/samples/CREDITS.txt">Music Lab credits</a>.</p>'),

    dict(slug="rangoli", name="Rangoli Colouring", emoji="🌸", cat="art", ages="Ages 3 and up · 1 player",
         card="Fill a rangoli with colours. Mirror mode colours the whole ring at once, just like a real rangoli.",
         title="Rangoli Colouring: Colour Beautiful Patterns", desc="Colour rangoli patterns on screen: pick a colour and tap the petals. Mirror mode fills a whole ring at once. Save your picture. Free, no ads.",
         h1="Rangoli Colouring", lead="Pick a colour, then tap a petal. Make your own beautiful rangoli!",
         body=panel("rg", '<p><strong>Colours</strong></p><div class="kg-row" id="rg-pal" role="group" aria-label="Colours"></div><p class="kg-row"><label><input type="checkbox" id="rg-mirror" checked> Mirror: colour the whole ring</label></p>'
                    '<p class="kg-row"><button type="button" class="kids-btn alt" id="rg-next">Next pattern</button> <button type="button" class="kids-btn alt" id="rg-clear">Clear</button> <button type="button" class="kids-btn" id="rg-save">Save my picture</button></p>',
                    stage("rg-board", "0 0 600 600", "A rangoli pattern to colour")),
         how=["Tap a colour.", "Tap a petal or a circle to fill it.", "With Mirror on, every matching petal in the ring is filled at once.", "Press “Save my picture” to keep it on this device."],
         about="<p>Rangoli and kolam are patterns made on the ground at the door of a home, with coloured powders, rice flour or flowers, especially at festivals. Designs are often symmetrical, repeating round a centre. The patterns here were drawn by this page in code; they are our own simple designs, not copies of any artist's work.</p>",
         sources=WIKI.format("Rangoli") + "; " + WIKI.format("Kolam")),

    dict(slug="counting", name="Count and Tap", emoji="🪔", cat="numbers", ages="Ages 3 to 6 · 1 player",
         card="How many lamps? How many mangoes? Count the pictures and tap the number.",
         title="Count and Tap: a Counting Game for Young Children", desc="A counting game for young children: count the lamps, mangoes, elephants or lotus flowers and tap the right number. Up to 5, 10 or 20.",
         h1="Count and Tap", lead="Count the pictures, then tap the right number!",
         body=panel("ct", chips("max", [("5", "Up to 5"), ("10", "Up to 10"), ("20", "Up to 20")], "5") + '<div id="ct-quiz"></div>'),
         how=["Look at the pictures and count them. Point at each one as you count.", "Tap the number you counted.", "Ten questions. Choose a harder level when you are ready."],
         about="<p>An early counting game. Pointing at each picture while saying the number helps children match one number to one object.</p>"),

    dict(slug="picture-sudoku", name="Picture Sudoku", emoji="🥭", cat="puzzle", ages="Ages 5 and up · 1 player",
         card="Each row, column and box needs every fruit once. A first sudoku with pictures.",
         title="Picture Sudoku for Kids: 4 by 4 with Fruits", desc="A first sudoku for children: a 4 by 4 grid where every row, column and box has each fruit once. Three levels. Free, no ads.",
         h1="Picture Sudoku", lead="Put a fruit in every empty square, so that each row, each column and each box of four has every fruit once.",
         body=panel("ps", chips("holes", [("4", "Easy"), ("6", "Medium"), ("9", "Hard")], "6") + '<div id="ps-grid"></div><p><strong>Pick a fruit</strong></p><div class="kg-row" id="ps-pal" role="group" aria-label="Fruits"></div><p><button type="button" class="kids-btn alt" id="ps-new">New puzzle</button></p>'),
         how=["Pick a fruit below the grid.", "Tap an empty square to put it there. Tap it again to clear it.", "Every row, every column and every box of four squares must have each fruit once."],
         about="<p>A small version of the number puzzle sudoku, with pictures instead of numbers, so even children who cannot read numbers yet can play. Each puzzle has exactly one answer.</p>"),

    dict(slug="calf-maze", name="Calf Maze", emoji="🐮", cat="puzzle", ages="Ages 4 and up · 1 player",
         card="Help the calf find the way to the hay. A new maze every time.",
         title="Calf Maze: Help the Calf Find the Hay", desc="A maze game for children: help the calf find its way to the hay. A new maze every time, in three sizes. Arrow keys, buttons or swipe.",
         h1="Calf Maze", lead="The calf is hungry! Find the way through the maze to the hay.",
         body=panel("mz", chips("n", [("6", "Small"), ("9", "Medium"), ("12", "Big")], "6") + '<p id="mz-info"></p>'
                    '<div class="kg-row" style="justify-content:center"><button type="button" class="kids-btn" id="mz-up" aria-label="Up">⬆️</button></div><div class="kg-row" style="justify-content:center"><button type="button" class="kids-btn" id="mz-left" aria-label="Left">⬅️</button> <button type="button" class="kids-btn" id="mz-down" aria-label="Down">⬇️</button> <button type="button" class="kids-btn" id="mz-right" aria-label="Right">➡️</button></div>'
                    '<p><button type="button" class="kids-btn alt" id="mz-new">New maze</button></p>', stage("mz-board", "0 0 600 600", "The maze")),
         how=["Move the calf with the arrow buttons, the arrow keys, or by swiping on the maze.", "The calf cannot go through walls.", "Reach the hay in the bottom corner!"],
         about="<p>Mazes help children plan ahead and see a path. Every maze here is made new by this page, and there is always exactly one way between any two places.</p>"),

    dict(slug="dots-and-boxes", name="Dots and Boxes", emoji="🔲", cat="puzzle", ages="Ages 6 and up · you and the computer",
         card="Join the dots. Close a box to win it and go again!",
         title="Dots and Boxes: Play Free Against the Computer", desc="Play dots and boxes free: take turns joining dots, close a box to win it and go again. Against the computer, no ads.",
         h1="Dots and Boxes", lead="Take turns drawing a line between two dots. Close the fourth side of a box and it is yours!",
         body=panel("db", '<p id="db-info"></p><p><button type="button" class="kids-btn alt" id="db-new">New game</button></p>', stage("db-board", "0 0 600 600", "The dots and boxes board")),
         how=["Tap between two dots to draw a line.", "If your line closes a box, the box is yours and you go again.", "Try not to draw the third side of a box: the computer will close it!", "When all 16 boxes are taken, the most boxes wins."],
         about="<p>Dots and boxes is a pencil-and-paper game for two players. It was first published in the 19th century by the French mathematician Édouard Lucas, who called it <em>la pipopipette</em>. It is a good game for learning to think one move ahead.</p>",
         sources=WIKI.format("Dots and boxes")),
    dict(slug="tic-tac-toe", name="Noughts and Crosses", emoji="❌", cat="puzzle", ages="Ages 4 and up · you and the computer",
         card="Three in a row wins. Can you beat the clever computer, or at least get a draw?",
         title="Noughts and Crosses (Tic-tac-toe): Play Free Against the Computer", desc="Play noughts and crosses free against the computer, easy or hard. Three in a row wins. No ads.",
         h1="Noughts and Crosses", lead="Get three of your crosses in a row, across, down or slanting, before the computer does!",
         body=panel("tt", chips("level", [("easy", "Easy"), ("hard", "Hard (never loses)")], "easy") + '<div id="tt-grid"></div><p><button type="button" class="kids-btn alt" id="tt-new">New game</button></p>'),
         how=["You are ❌ and you go first. Tap an empty square.", "The computer plays ⭕.", "Three in a row, across, down or slanting, wins.", "On Hard the computer never loses: a draw is a great result!"],
         about="<p>A first strategy game. Playing the hard level shows children that with careful play every game can end in a draw.</p>"),

    dict(slug="four-in-a-row", name="Four in a Row", emoji="🔴", cat="puzzle", ages="Ages 6 and up · you and the computer",
         card="Drop your discs into the columns. Four in a line wins!",
         title="Four in a Row: Drop the Discs, Play Free Against the Computer", desc="Play four in a row free: drop discs into the columns and make a line of four, across, up or slanting, before the computer does.",
         h1="Four in a Row", lead="Drop your red discs into the frame. Make a line of four before the computer makes one!",
         body=panel("fr", '<p><button type="button" class="kids-btn alt" id="fr-new">New game</button></p>', stage("fr-board", "0 0 700 620", "The frame with seven columns")),
         how=["Tap a column to drop a red disc. It falls to the lowest empty space.", "The computer drops yellow discs.", "Four of your discs in a line, across, up or slanting, wins.", "Watch out for the computer's lines and block them!"],
         about="<p>A connection game for two players on a frame of seven columns and six rows. It practises looking ahead and spotting lines.</p>"),

    dict(slug="reversi", name="Reversi", emoji="⚫", cat="puzzle", ages="Ages 7 and up · you and the computer",
         card="Trap the computer's discs between yours and turn them to your colour.",
         title="Reversi: Play Free Against the Computer", desc="Play reversi free: place your disc to trap the computer's discs between yours and turn them over. The most discs at the end wins.",
         h1="Reversi", lead="Put down a white disc so that black discs are trapped in a line between your discs. The trapped discs turn white!",
         body=panel("rv", '<p id="rv-info"></p><p><button type="button" class="kids-btn alt" id="rv-new">New game</button></p>', stage("rv-board", "0 0 640 640", "The 8 by 8 board")),
         how=["You are white. The small dots show where you can play.", "A move must trap one or more black discs in a straight line between the new disc and another white disc.", "All the trapped discs turn white.", "If a player cannot move, the other goes again. When nobody can move, the most discs wins."],
         about="<p>A strategy game on an 8 by 8 board. Corners are good squares to hold, because a disc there can never be turned over.</p>"),

    dict(slug="lamp-puzzle", name="Light the Lamps", emoji="🪔", cat="puzzle", ages="Ages 6 and up · 1 player",
         card="Tapping a lamp switches it and its neighbours. Can you light every lamp?",
         title="Light the Lamps: a Switch Puzzle for Kids", desc="A switch puzzle: tapping a lamp switches it and the lamps next to it. Light every lamp in as few taps as you can. Three sizes.",
         h1="Light the Lamps", lead="Tap a lamp and it switches, along with the lamps just above, below and beside it. Light them all!",
         body=panel("lo", chips("n", [("3", "3 by 3"), ("4", "4 by 4"), ("5", "5 by 5")], "3") + '<div id="lo-grid"></div><p id="lo-info"></p><p><button type="button" class="kids-btn alt" id="lo-new">New puzzle</button></p>'),
         how=["Tap a lamp. It and its neighbours above, below, left and right switch on or off.", "Light every lamp.", "Every puzzle here can be solved. Try to use few taps!"],
         about="<p>A logic puzzle of the kind often called “Lights Out”. Each puzzle is made by switching lamps from a fully lit board, so it can always be solved.</p>"),

    dict(slug="sliding-picture", name="Sliding Picture", emoji="🦚", cat="puzzle", ages="Ages 6 and up · 1 player",
         card="Slide the tiles to put the peacock picture back together.",
         title="Sliding Picture Puzzle: Put the Peacock Back Together", desc="A sliding tile puzzle: slide the tiles to rebuild the picture of a peacock by a lotus pond. 3 by 3 or 4 by 4.",
         h1="Sliding Picture", lead="The picture is all mixed up! Slide the tiles into the empty space to put it back together.",
         body=panel("sp", chips("n", [("3", "3 by 3"), ("4", "4 by 4")], "3") + '<p id="sp-info"></p><p class="kg-row"><button type="button" class="kids-btn alt" id="sp-peek">Peek at the picture</button> <button type="button" class="kids-btn alt" id="sp-new">Mix it up</button></p>', stage("sp-board", "0 0 600 600", "The sliding puzzle")),
         how=["Tap a tile next to the empty space to slide it there.", "Put every tile back in its place to finish the picture.", "Press “Peek” to see the whole picture for a moment."],
         about="<p>A sliding puzzle trains planning and patience. The peacock and lotus pond picture was drawn by this page in code.</p>"),

    dict(slug="odd-one-out", name="Odd One Out", emoji="🔎", cat="puzzle", ages="Ages 4 and up · 1 player",
         card="Three pictures belong together. Which one does not?",
         title="Odd One Out: a Picture Sorting Game for Kids", desc="Odd one out for children: three pictures belong together and one does not. Fruits, animals, vehicles, birds and more.",
         h1="Odd One Out", lead="Three of these go together. Find the one that does not belong!",
         body=panel("oo", '<div id="oo-quiz"></div>'),
         how=["Look at the four pictures.", "Three are the same kind of thing, such as fruits or animals.", "Tap the odd one out."],
         about="<p>Sorting things into groups is an early thinking skill. The pictures are the emoji of the device, so they look a little different on each phone.</p>"),

    dict(slug="what-comes-next", name="What Comes Next?", emoji="🔁", cat="puzzle", ages="Ages 4 and up · 1 player",
         card="Spot the pattern and pick what comes next.",
         title="What Comes Next? A Pattern Game for Kids", desc="A pattern game for young children: look at the repeating pictures and pick what comes next. Two levels.",
         h1="What Comes Next?", lead="Look at the pattern. Which picture comes next?",
         body=panel("wn", chips("level", [("1", "Easy patterns"), ("2", "Tricky patterns")], "1") + '<div id="wn-quiz"></div>'),
         how=["Look at the row of pictures. It repeats in a pattern.", "Tap the picture that comes next.", "Try the tricky patterns when you are ready."],
         about="<p>Finding and continuing patterns is an early step in mathematics.</p>"),

    dict(slug="adding-mangoes", name="Add and Take Away", emoji="➕", cat="numbers", ages="Ages 4 to 8 · 1 player",
         card="Add two groups of mangoes, or take some away. Pictures help you count.",
         title="Add and Take Away: Picture Sums for Kids", desc="Picture sums for children: add two groups of mangoes or lamps, or take some away. Three levels.",
         h1="Add and Take Away", lead="How many are there now? Count the pictures to help you!",
         body=panel("am", chips("mode", [("add", "Adding"), ("sub", "Taking away"), ("big", "Bigger sums")], "add") + '<div id="am-quiz"></div>'),
         how=["Look at the sum and the pictures.", "Count them all, or count what is left.", "Tap the answer."],
         about="<p>Pictures let young children count to find the answer before they know the sums by heart. The “Bigger sums” level has no pictures.</p>"),

    dict(slug="times-tables", name="Times Tables", emoji="✖️", cat="numbers", ages="Ages 7 and up · 1 player",
         card="Practise one times table, or all of them mixed.",
         title="Times Tables Practice for Kids: 2 to 10", desc="Practise the times tables from 2 to 10: pick a table or mix them all, ten questions at a time. Free, no ads.",
         h1="Times Tables", lead="Pick a table and answer ten questions. How many can you get right?",
         body=panel("tm", '<div class="kg-row" id="tm-pick" role="group" aria-label="Which table"></div><div id="tm-quiz"></div>'),
         how=["Pick a times table, or “All mixed”.", "Tap the right answer.", "If you get one wrong, the answer is shown so you can learn it."],
         about="<p>Short, regular practice helps children learn the tables. The wrong answers offered are near misses, such as one table step away.</p>"),

    dict(slug="tell-the-time", name="Tell the Time", emoji="🕒", cat="numbers", ages="Ages 5 to 9 · 1 player",
         card="Read the clock and pick the time. O'clock, half past, quarter past and more.",
         title="Tell the Time: a Clock Reading Game for Kids", desc="Learn to read a clock: o'clock, half past, quarter past, quarter to, and five-minute times. Three levels.",
         h1="Tell the Time", lead="Look at the clock. What time is it?",
         body=panel("tc", chips("level", [("1", "O'clock"), ("2", "Half and quarter"), ("3", "Every 5 minutes")], "1") + '<div id="tc-quiz"></div>'),
         how=["The short red hand points to the hour.", "The long blue hand points to the minutes.", "Tap the time the clock shows."],
         about="<p>Reading an analogue clock is learned in steps: whole hours, then half and quarter hours, then five-minute times.</p>"),

    dict(slug="letter-pairs", name="Letter Pairs", emoji="🔤", cat="words", ages="Ages 4 to 7 · 1 player",
         card="Match each capital letter with its small letter in this memory game.",
         title="Letter Pairs: Match Capital and Small Letters", desc="A memory game for learning letters: match each capital letter with its small letter. 6 or 8 pairs.",
         h1="Letter Pairs", lead="Find the pairs: a capital letter and its small letter, like A and a.",
         body=panel("lp", chips("size", [("6", "6 pairs"), ("8", "8 pairs")], "6") + '<div id="lp-grid"></div><p><button type="button" class="kids-btn alt" id="lp-new">New game</button></p>'),
         how=["Turn over two cards.", "If they are the capital and small form of the same letter, they stay open.", "Find all the pairs."],
         about="<p>Matching capital and small letters helps children who are starting to read.</p>"),

    dict(slug="sargam-steps", name="Sargam Steps", emoji="🎵", cat="music", ages="Ages 5 and up · 1 player",
         card="Play Sa Re Ga Ma Pa Dha Ni Sa on a real bansuri by following the lit notes.",
         title="Sargam Steps: Play Sa Re Ga Ma on the Bansuri", desc="Learn the sargam: play Sa Re Ga Ma Pa Dha Ni Sa on a real bansuri recording by following the lit notes. Little practice tunes.",
         h1="Sargam Steps", lead="Tap the lit note to play it on the bansuri. Can you go all the way up and down?",
         body=panel("sg", '<div class="kg-row" id="sg-tunes" role="group" aria-label="Practice tunes"></div><div id="sg-keys" style="max-width:520px"></div><p><button type="button" class="kids-btn alt" id="sg-listen">🔊 Listen first</button></p>'),
         how=["Pick a practice tune.", "Press “Listen first” to hear it.", "Tap the note that is lit. The next note lights up.", "Play to the end of the tune!"],
         about="<p>In Indian music the seven notes of the scale are sung as <em>Sa, Re, Ga, Ma, Pa, Dha, Ni</em>, called <em>sargam</em>; the eighth note is Sa again, higher. The practice tunes are simple exercises made by this page, in the major scale (in Hindustani music, Bilawal thaat); they are not taken from any song.</p>",
         credits='<p>Bansuri recordings by PhonosUPF (CC0, Freesound): see the <a href="/studio/samples/CREDITS.txt">Music Lab credits</a>.</p>',
         sources=WIKI.format("Svara")),
]
