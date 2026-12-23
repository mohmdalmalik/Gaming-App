# PROGRESS

## Graphics round 3 and how the game moves (2026-12-23, v0.18)

The owner asked for a review of everything from end to end, made better without changing the rules: above all the
graphics, the feel of play, the movements and the camera.
- **Done, movement:** guests round their corners, ease in and out of a walk (which still takes as long), turn to
  the door they open and the drawer they search, face whoever they meet and glance at whoever walks past; a strike, a
  flinch, a fall.
- **Done, camera:** the floor stays under the finger, a pinch zooms on the point between the fingers, a swipe glides on, two
  fingers turned like a dial turn the hotel; every move of the view starts and stops softly; a match opens with the view
  coming in.
- **Done, graphics:** calmer lamp light and brighter lit rooms, a new room's lamps come on as it rises, wall panels in their
  own colour in seven rooms, the lobby's wood lifted, a dark floor with the hotel's plan in brass under everything, mist that
  curls with stepped brass frames, a path that shows on every floor; small reactions in the panel (an action spent, health
  lost). Dark rooms keep their numbers, and the guests' models and outfits are untouched, as the owner asked.
- **Put right:** a room whose download fails stands whole in plain form and is replaced by itself (it stayed half empty
  until a reload).
- **Tests:** the 27 suites without a browser (`node tests/run-fast.mjs`; `motion-check` is new) and the 20 browser suites
  (about 2,400 checks) pass on this version, and GitHub's own run is green; an independent reading of the whole change
  found eight things, all put right. Speed on a real iPad can only be judged on one: the owner's check.
- **Next:** the owner plays it on the iPad and says what they want more or less of; the numbers to turn are named at the end
  of the DECISIONS section. Still open from before: how Co-op opens (`ONLINE.server.open`), the button's name, the phone
  layout, the owner's account steps.
- No rule or rule number changed. Details: docs/DECISIONS.md 'Graphics round 3 and how the game moves'.

## The Co-op server is online (2026-11-22, v0.15)

The owner asked for the simplest way to play online with friends: a website for now (no App Store), and the Co-op
server on Render's free plan.
- **Done:** the owner opened the Render account from `render.yaml` (service `hotel-escape`, free plan). The game points
  at `wss://hotel-escape.onrender.com` (`ONLINE.server.live`). Checked from the cloud before publishing: `/health` is ok;
  the game's own page is let in and another site's is refused (403); two headless devices, playing this tree under its
  real address, made a table on the real server, joined by the invite, started, and played (each its own seat, the
  match running with bots). The 26 fast suites pass.
- **Not done (waiting for the owner):** Co-op is still **Coming soon** to players (`ONLINE.server.open` is false). The
  owner decides how it opens: with today's rules unchanged plus the technical stand-ins (recommended for a first test
  with friends), or after approving the online rule list (D2). Optional: the button's name ("Co-op" or "Play with
  friends"). Phones: most are narrower than the game's 900 px minimum (only the Plus / Pro Max iPhones pass).
- **Next:** the owner's two-device test with `https://mohmdalmalik.github.io/Gaming-App/?coop=preview` (both devices
  open that link; one starts a table, the other types its code); then the decision above; then `server.open` and publish.
- **Security check (v0.16):** the server's per-visitor limits now count the address Cloudflare gives (they counted a
  header Render does not clean); `/health` shows a visitor how it counts them. Everything else checked was fine; the
  owner's account steps (two-step sign-in, Render's GitHub access, a ruleset on `main`, the public repository) are in
  DECISIONS "The security check of the online setup". The owner kept the repository public, all rights reserved
  (`LICENSE`, v0.17).
- **The free plan:** the server sleeps after 15 minutes unused (the first device waits up to about a minute: "The
  hotel's switchboard is waking up…"); a restart or a server update ends a match in progress (no disk). Upgrade path:
  Render Starter with a disk (about $7.25 a month), or the owner's Azure VM.

## Graphics round 2 (2026-11-18): every room a floor of its own, the guests look better (v0.13)

The owner asked, graphics only, for rooms that look different from each other, the Switchboard and the Infirmary easier to recognise, and better-looking guests. Pictures made with Higgsfield.
- **Done: a floor of its own for 16 rooms** (14 pictures): the Switchboard's brass telephone dial, the Infirmaries' red cross, the Linen Stores' folded napkin, the Fire Exit's green carpet to its door (v0.14, 19 Nov: the Fire Exit and the Cloakroom floors were replaced with calmer ones at the owner's request), and a carpet, tiles or boards for the Lounge, Ballroom, Dining Room, Library, Kitchen, Cloakroom, Suite 416, Storage, Housekeeping and the Service Stairs. The corridors and the lobby keep their stone. No re-bake, no new shader, no extra draw call (measured: the same draw calls and shader programs as before); each picture is about 240 KB to download and about 5.6 MB of graphics memory.
- **The owner's verdict (19 Nov 2026, after v0.14):** the rooms are fine. The guests stay exactly as they are in v0.14: no more guest changes until the owner asks. Two ideas were shown as pictures and not taken up: a 3D Victor made from the owner's character sheet with Higgsfield's cheapest 3D tool (SAM 3D, 1 credit: the owner did not like it; its face came out soft), and the current guests with heads 1.3 times larger. Neither is in the game. For a later round: Higgsfield's better 3D tools cost 9 to 47.5 credits a guest (rigging 8 more per movement), are not covered by the unlimited allowance, and a guest made that way is one fixed figure the Wardrobe cannot dress. 3.5 credits were left on the owner's account.
- **Done: the guests** have eyes 30% bigger (the red possessed eyes too), warmer, richer colour and more light on the board, and are 10% taller. The menu lobby and the Wardrobe now get the same richer colour (not the board's extra light), so a colour picked in the Wardrobe is the colour seen in a match. The Wardrobe's tile pictures and the six stock portraits were redrawn to show the bigger eyes.
- **Tests:** all 26 fast suites pass; `tests/docs-check.mjs` now checks every floor picture (exists, 1024 x 1024 JPEG, listed in `floors.md`, none on a corridor or the lobby); the browser suites lobby, rooms, practice, reliability and polish were run (results in the lead's report). One pin moved on purpose: the avatar-parts comparison of a guest from pieces against the whole file now gives the file the same eyes and look first (its 0.5 limit is unchanged).
- **Not done:** no new guest models, no wall colours or new furniture, no re-bake. The taller guests' fit through doorways was judged by pictures only. The old whole-guest test path gets the bigger eyes only. Why 3 more textures than before are counted right at the start was not traced.
- **Next:** the owner looks at it on the iPad (rooms side by side; a Switchboard and an Infirmary; the guests in the lobby, on the board and in the Wardrobe) and says which floors to redo; wall colours are the next step for telling rooms apart.
- No rule or rule number changed. Details: docs/DECISIONS.md 'Graphics round 2'; how to change a floor: `tools/room-pipeline/floors.md`.

## v0.12 (2026-11-03): Co-op built and tested, not open yet; Single player through the table

The owner asked for multiplayer: the main menu split into Single player and Co-op, friends each on their own device.
Built from a judged design (`docs/ONLINE_DESIGN.md`) in phases, each merged only with every existing suite green, then
reviewed (security, fairness, the table's life, the screens) and fixed.
- **The main menu** now shows **Single player** ("Play with bots, or practice alone.") and **Co-op** ("A private table
  with friends, each on their own device."). Single player holds Play with bots and Practice alone, unchanged. On the
  live site Co-op says **Coming soon**.
- **Single player plays exactly as before**, but underneath it now runs through the same pieces as Co-op: a table deals
  and runs the match, and the screens show only the player's own view. Checked: every existing suite passes; 600
  all-bot matches identical to v0.11; seeded matches in the real page identical in events, hands, the end screen and
  Your record. The one measurable difference is that a bot's step can land one frame later (about 17 ms on an iPad).
- **Co-op is built**: the server (`server/`, one small Node program), private tables with a 5-letter code and a link,
  the waiting room (lock, remove, Start with a countdown), the match with Away, reconnecting and the server's own
  clock, saving every table after every step so a server restart doesn't end a match, Play again. Each device receives
  only what its own guest may know. Tested end to end against the real server: six devices at one table, a whole
  three-person match with the server killed mid-trade and restarted, a 60-second drop, a polite restart, Play again.
- **The review link** for the owner: `https://mohmdalmalik.github.io/Gaming-App/?friends=demo` plays a whole Co-op
  match on one iPad with two seats (yours and sam's), through the real Co-op screens.
- **Waiting for the owner** (the decisions list handed over with this build; nothing blocks Single player): the
  button's name (D1, recommended "Play with friends"), the online rule list R1-R12 (D2), bot labels (D3), whether
  Co-op counts in Your record and achievements (D4, D5), chat for guests who are out (D6), hosting money and region
  (D7: Render, Singapore), minimum age (D8), the web address (D9), and when Co-op opens (D10). Co-op opens to players
  only after D2 and D7. Until the rule list is approved, a Co-op table plays today's rules plus marked technical
  stand-ins (TP1-TP9); `docs/GAME_RULES.md` is untouched.
- **What to test on the iPad:** (1) Single player as before: Play with bots at 4 and 6 guests, Practice, a meeting you
  walk into and one a bot walks into, a Fire Exit trade, the clock running out while walking, too many cards at the end
  of a turn, Hand Mirror, searching, dying and "Skip to the result", the end screen and Your record. (2) The main menu:
  Single player and Co-op; Co-op says Coming soon. (3) The review link in landscape: Start a table, read the code,
  Show sam's screen, type the code as sam and join, switch back, Start the match, and play on, switching to check that
  each player sees only their own cards.
- No rule or rule number changed. Details: docs/DECISIONS.md 'Co-op (v0.12)' (five sections); how to run the server
  and the page locally, and every new suite: README "Co-op", "Run locally" and "Tests".

## v0.11 (2026-10-23): the owner's iPad check of v0.10

Two notes from the owner: the version number could not be found in Settings, and the floors over the lift were "not
aligned correctly" when the camera pushes in at the start of a game.
- **The version line** is now on the first line of Settings, on the right of "Settings" (it was the last line, under
  Done, 2 px from the bottom edge of a 1024x694 screen, and fell off with Safari's fonts), and at the foot of the Menu
  panel in a match. Settings keeps clear of the iPad's home-indicator strip and scrolls if it ever has to.
- **The lift's floor dial** is redrawn like a 1920s floor indicator: L, 2 ... 20 (no 13) evenly spread on a 150° arc so
  L and 20 sit above the brass base, ticks on their own ring, a faint sunburst mirrored about the 10, the needle's
  pivot on the hub. The needle now leaves L as the doors close and is seen resting between the 12 and the 14 (the
  hidden 13th floor) as the screen fades; before, the screen went black while it was still on L. Same timing.
- Two independent checks after each fix. No rule or rule number changed. Details: docs/DECISIONS.md (v0.11 sections).

## Graphics round 1 (2026-10-21): the owner's picks from the graphics review

The owner asked for an agent to check the graphics quality and suggest improvements. The review (four lenses, A/B pictures, judges)
gave a ranked plan; the owner chose seven items and the lead added three fixes the review found. Published as **v0.10**:
- **Rooms:** lamps, wall lights and lanterns glow (one draw call for the whole hotel); the five dark rooms are darker (x0.72);
  a newly opened room waits under its mist until its model has arrived, so the beige stand-in walls no longer flash (3 s cap);
  the Fire Exit sign reads EXIT instead of mirrored.
- **Interface:** a face-off panel when guests meet; gold titles and lacquer panels on the older screens; the end screen shows
  each guest's face and always fits on the small iPad windows (it scrolls, the buttons stay reachable).
- **Characters:** the guest whose turn it is stands inside its gold ring instead of on top of it; a truer light in the Wardrobe.
- Two independent reviews (the look at iPad sizes against the judges' pictures; code, suites and performance) found no blocker
  or major issue; the fixer fixed the five minor items (soft round wall-light glows, the glow over the active guest, the end-card
  fade, a lighter halo update, a docs wording fix). A last code review found four more small ones, fixed too: a wall light's glow
  no longer shows on the outside of its wall during a camera turn, a lamp hidden by the see-through window no longer leaves its
  glow over the guest, and two docs corrections. No rule or rule number changed. Details: docs/DECISIONS.md (Graphics round 1 sections).

## Wardrobe W1 (2026-10-18 to 2026-10-19): the guests built from pieces, then the new Wardrobe and ten items

The owner asked for a deeper wardrobe (face, hair, moustache, dress...: pick an area, options on the right, hidden items opened by
achievements or buying), with quality, theme and graphics the same or better. Owner decisions: swappable pieces on shared bodies with the
six classic guests as ready-made Looks; achievements and real money only (no game currency), never the same item in both; five
achievement items and five Boutique items, unlocked for testing for now; bots wear unlockables; a "Clearer possessed eyes" setting;
the shared women's body approved; hair passes when the nearer eye shows; no eye-visibility limit on glasses (the interface shows who is
possessed). Published in two steps:
- **v0.8 (part 1):** the six guests rebuilt from pieces on one man's and one woman's body (they look as before and draw much lighter),
  avatar and profile v2 with a lossless migration, two wardrobe bugs fixed, five achievements counted on the end screen, the setting,
  the pieces pipeline (tools/char-pipeline/parts).
- **v0.9 (part 2):** the new Wardrobe screen (areas on the left, the guest in the middle with a close-up camera and drag to turn,
  options on the right, try-on, Undo, Surprise me, Looks with the six classics and 3 saved looks, the Hotel Honours page), the ten new
  items (Monocle, Lantern fob/charm, The Poet/Braided crown, Evening gloves, Black orchid; Smoking jacket, Deco beaded gown, Dalí
  moustache, Marcel waves, Gold frames), Henry's bow tie, the stock portraits redrawn from the pieces, unused pieces released from memory.
  Details: docs/DECISIONS.md (Wardrobe W1 sections).

## Round 4 (2026-10-15): the owner's first iPad feedback, then the approved room, discard and deck rules

Two halves. The screen changes the owner asked for that touch no rule (a bigger guest strip, the turn flow, the lock choice, the
Exit icon, the Cards screen; DECISIONS.md 'Round 4, the guest strip' and 'Round 4, the turn flow, the lock choice'), and then the
rule changes the owner approved on 15 Oct 2026, with their screens. On 16 Oct 2026 the owner approved the card descriptions as written, the
wording of the rule changes in `docs/GAME_RULES.md` (written in), the crimson "Possessed" mark on the guest strip for both sides (for guests
they are certain about), and renamed the starting room the **13th Floor Lobby**. This round is published as **v0.7**.

- **The Infirmaries and the Switchboard are no longer searched.** The room's own action takes the place of the search icon: a cross
  on the Infirmary's cabinet, a headset on the Switchboard's desk, on the same spot as the magnifier. These rooms give no card.
  (A dead guest's cards lying there can still be picked up, and the magnifier shows again beside the room's icon.)
- **Each Infirmary works once per match.** Whoever uses it first spends it for everyone, in public: its icon turns grey with a
  tick ("Already used"), a grey cross hangs over its cabinet and its mark on the map says "used". Still 1 action for 2 health. A guest
  at full health is turned away and nothing is spent.
- **The Switchboard costs 2 actions** and has no once-a-turn limit: ring it as often as you can pay. It still tells the whole table
  how many living guests are possessed, never who.
- **The end-of-turn discard has a time limit.** The 45-second turn clock keeps running while you choose (it used to stand still),
  but you always get at least 10 seconds, shown as a countdown. At zero the game discards random ordinary cards for you (only as many
  as needed, never a Possession card, a Lantern can go), the turn ends, and you are told privately which cards went; the table sees
  nothing. The same happens at once if the 45 seconds run out while you hold more than 6. Practice has no clock, so no limit.
- **16 Lanterns in the deck** (was 14; 50 cards, was 48), to give back what those three rooms no longer find. With the room change
  alone the clean side won 27 / 32 / 40% of all-bot matches at 4 / 5 / 6 guests (33.5 / 38.3 / 47.0 before); with 16 Lanterns 31.2 /
  36.4 / 46.6 (10,000 matches each; bots are not people). The other options measured are in DECISIONS.md 'Round 4, rooms, the
  discard clock and the lobby'.
- **The words.** How to play page 5 and the tips for the Infirmary, the Switchboard, the clock and a full hand say all of this,
  with every number read from `rules.js`; the owner's three sentences are unchanged. `tests/howto-check.mjs` holds the new
  sentences and that the numbers follow a changed copy of the rules.
- **The lobby's lift dial** now reads L, 2, 4 ... 20 (odd floors skipped, no 13), and the needle rests in the gap between the 12 and
  the 14 as the doors shut: the hidden floor the guests are stuck on. The wall clock moved off the pillar.
- **`docs/GAME_RULES.md` is not changed.** The exact old and new lines are a proposal for the owner (eight changed lines, two added).
  Until they approve it the code is ahead of that document, which DECISIONS.md "Read this first" says.
- **What to test on the iPad:** in a match, walk into an Infirmary hurt and tap the cross (2 health, 1 action), then see it grey for
  everyone; tap it at full health (nothing happens, nothing used); ring the Switchboard twice in one turn (2 actions each); end a turn
  with 8 cards and watch the countdown (it never shows less than 10 seconds), then let it run out and read the notice; open How to play
  and read page 5 at both sizes.
- **Waiting for the owner:** approval of the GAME_RULES proposal; whether the clean side should win more often (4 and 5 guests are still
  about 2 points under the old figures); the lift dial's resting gap and whether the Fourth Floor Landing should be renamed to match.

## Round 2 (v0.6): teaching, clearer screens, computer guests, accessibility, documents and tests (2026-10-14)

The owner-approved list from the 13 Oct audit, round 2: F1, F2, F7, G5-G9, G11-G14, G17, G18. No rule and no number
in `src/data/rules.js` changed (two new constants there, `minPlayers` 4 and `maxPlayers` 6, are the table sizes the code
already used), and `docs/GAME_RULES.md` was not touched. Details in docs/DECISIONS.md: 'Round 2, learn', 'Round 2,
polish', 'Round 2, computer guests and sound' and 'Round 2, docs and tests'. The learn items (F1, G6, G11, G17) have their
own entry just below.

- **Computer guests (F2)**: a possessed computer guest no longer gives itself away by what it does. It opens doors in
  the first rounds almost as often as a clean one (the share of possessed among guests with no door opened by round 2
  fell from 86-96% to 47-59%), wanders instead of standing still, guards only now and then, and each guest has a
  "curiosity" so some clean guests are homebodies. The clean side's win rate did not move (46.7 to 47.7, 39.9 to 39.2,
  31.1 to 32.1 percent at 6, 5 and 4 guests; no decision needed). Still a faint sign: a guest inside the Fire Exit is
  clean about 94% of the time.
- **Hand Mirror (G8)**: when a mirror shows no Possession card the screen says so ("No Possession card. A possessed
  guest who has used all their souls shows none."); computer guests treat a mirror-cleared guest as likely clean, not
  certain.
- **Sound loading (G9)**: a failed sound download is tried again after 3 s, then 10 s; the night music starts
  downloading while the table fills up and the end fanfares from round 3, so the lift and the ending do not wait for the
  network.
- **Small text, telling guests apart, keyboard focus, the app icon, a match the browser cut short (G5, G7, G12, G13,
  G14)**: about 30 labels larger (nothing visible under 11 px); every guest's initial in the strip and the plan, more
  separate seat colours and stronger floor rings; focus, Tab and Escape behave on every screen over the game and tall
  pop-ups scroll by touch; a brass-lantern icon and a manifest for Add to Home Screen (a proposal for the owner to
  approve); if the browser cut a match short the next start says so once and counts one "Left early".
- **Documents (F7)**: docs/DECISIONS.md starts with "Read this first: what is current" and every stale early section
  says SUPERSEDED and where the truth is (six wrong facts corrected; nothing moved); the README is up to date, has a
  "Running the tests" section that works from a clean copy, and previews on `127.0.0.1` only; assets/README.md
  no longer says the game has two images.
- **Tests and clean-up (G18)**: new `tests/public-events-check.mjs` (a private fact can never leak into a public event),
  `tests/record-check.mjs` (Your record, the counting, "Left early" and damaged saves, in Node, through an injectable store),
  `tests/docs-check.mjs` (the documents' numbers, file lists and links), `tests/run-fast.mjs` (every fast suite in one
  command); ten long fixed waits in the browser suites wait for what they mean; the old QA scripts moved to
  `tests/old/`; the four room-pipeline tools work again (practice link, `--url`); the Kenney models (423,319 bytes in 48
  files) and their loader, the dead exports and the hot-seat leftovers are gone; the table sizes are in `rules.js`; the
  old card illustrations moved into `tools/card-pipeline/art/` (they are an input of a tool). The three new fast suites
  are in the GitHub Action.
- **Version**: `src/version.js` says v0.6 (14 Oct 2026); `docs/VERSIONS.md` has the v0.6 row with its commit to be written
  in after publishing.
- **Waiting for the owner**: how the possessed computer guests win (found by the review, measured again after it): the clean
  side wins about as often, but the possessed side now wins more by possessing or killing everyone (6 guests: 9 to 14%
  of matches; 4 guests: 26 to 36%) and less by waiting for dawn (45 to 39%; 42 to 30%), and a match runs about a round
  shorter, because possessed guests now try a Possession card at their first trade more often (the table is in
  docs/DECISIONS.md, "Round 2, fixes after review"); whether the clock may run while the Menu is open (today it stands still, as it did when the
  button only asked "Leave the match?"); the Hand Mirror card's own text in `rules.js` (the audit found it "also fits":
  not changed, the file is protected); whether the icon is the one wanted (a Home Screen copy must be removed and added
  again to show a new one); whether the "match cut short" note should be a notice card (as now) or a toast; a "Text size"
  setting (held); a ring shape per seat; whether `tools/` (26 MB) should stay in the published site; and the
  one-line addition to CLAUDE.md proposed in the report ("when a decision changes, edit its DECISIONS section the same
  day": CLAUDE.md is the owner's file, so it was not edited). One change to the computer guests' quick chat was made to
  keep a test honest (the possessed "Meet me at the Fire Exit." is said near the exit, not only beside it): revert it if chat
  must not move at all, and `tests/chat-check.mjs` then fails on that rate.
- **Only a real iPad can say**: how the larger text, the new buttons and the How to play pages feel under a finger;
  Safari's focus ring, Tab order and Escape with a keyboard, and VoiceOver; the icon at true size and whether a Home
  Screen copy opens without Safari's bars; whether Safari ever discards the tab mid-match (the new note is how the owner
  will know); a real network hiccup against the sound retries; and above all how the computer guests now feel to play
  against.
- **Tests**: node: rules-check, logic-check, bots-check, chat-check, profile-check, crash-check, audio-buttons-check,
  audio-load-check, flicker-check, polish-check, howto-check, public-events-check, record-check, docs-check (all 14 run
  by `node tests/run-fast.mjs` and by the GitHub Action); browser: avatar-check, audio-check, browser-learn,
  browser-polish, tips-check, browser-lobby and the rest (README, "Running the tests"). **Run on the final code (14 Oct,
  headless Chromium, software WebGL; all passed):** the 14 fast suites (also from a clean copy of the repo, with
  `npm --prefix tests ci` and a Chromium named by `CHROME_PATH`); audio-check (50 checks), avatar-check,
  browser-lobby (68), browser-practice (205), browser-bots (67), trade-reveal-check (159), browser-polish sections
  reload, scroll and text (90), browser-learn section d; the four room-pipeline tools (walkcheck walked all 3 doorways of
  the library, perf, shoot, vsref). A whole-game network log (menu, a match to the end screen, practice) asked for 247
  files, none of them removed ones, with no 404 and a clean console. **Not run on the final code:** browser-polish
  sections head, focus and seats, browser-learn a, b and c, tips-check, browser-profile, browser-reliability,
  browser-build-fixes, menu-scene-shots. **Not provable here:** the download of Playwright's own Chromium (the
  sandbox's proxy refuses cdn.playwright.dev; the command reaches the download and stops there).
- **browser-bots**: the scripted attack in its section 5 had been failing since the computer guests started to roam (not
  because of anything else in this round: a plain checkout of the last commit passes); the test now sets its scene so it
  no longer depends on where a bot happened to walk (DECISIONS 'Round 2, docs and tests'). It passes (67 checks).

## Round 2, learn: How to play, the Menu panel, the Lanterns count, Victory / Defeat, three tips (2026-10-14)

From the 13 Oct audit (owner-approved list: F1, G17, G6, G11). Interface, tests and docs only; no rule or rule
number changed. Details in docs/DECISIONS.md 'Round 2, learn'.

- **One word for the action budget (F1)**: "1 action" / "3 actions" on the tags, the Move button, the toasts; no
  "AP" or "action points" anywhere the player reads (tests/howto-check.mjs scans for them).
- **How to play (F1)**: five short pages (the goal, your turn, meetings and trades, possession and Lanterns,
  staying alive) with Back / Next / Close, from the main menu (a button beside Settings and Your record) and from
  the Menu in a match. Every word is in src/data/howToPlay.js (the owner's draft), the numbers read from the
  rules. A hint under "Practice alone" until you have finished a match or a practice. The role screen's
  headline is "You are clean" / "You are possessed", its text is 16 px, and one line says how the other side wins.
- **The Menu panel (G17)**: the Menu button opens Resume, Music and Sound effects, How to play and Leave (which
  asks "Leave the match?" as before). The turn clock does exactly what it did when the button asked that
  question: it stands still while the panel (or the question) is open. The owner's decision on pausing is
  still pending; nothing was changed.
- **The Lanterns count and the end screen (G6)**: a small "Lanterns 1/3" chip in your player panel (your own
  count, the same for both sides); the end screen says Victory or Defeat for your side, whether or not you are
  alive or got out, and one recap line ("oakhart was possessed first and possessed ari_v, birch and moth.").
- **Tips (G11)**: the first-meeting tip says both halves of the Lantern dilemma; three new tips (the safe
  zone, pinch and drag, what the round camera buttons do).
- **Tests**: new tests/howto-check.mjs (node) and tests/browser-learn.mjs; tests/tips-check.mjs has a section
  for the new tips; browser-bots and tips-check tap Menu, then Leave.
- **Only a real iPad can say**: the feel of the new buttons and text sizes under a finger, Safari's focus ring,
  and how the new tips sit beside the round buttons at the real size.

## Round 1: accidental taps, flicker and Reduce Motion, the small window, sounds, the Revolver, and the review's fixes (2026-10-14)

From the 13 Oct audit (owner-approved list, round 1: F5, G1-G4, then the review's findings). Interface, tests
and docs only, plus one bug fix in the rules engine (G4); no rule or rule number changed. Details in
docs/DECISIONS.md 'Round 1 build fixes' and 'Round 1 review fixes'.

- **Accidental taps (F5)**: giving a card in a trade is two steps (a tap lifts the card and says what it does;
  the gold button, which names the card, gives it); End turn asks "You still have 3 actions. End turn?" while
  actions are left; Leave and Restart questions put Keep playing in gold.
- **Flicker and Reduce Motion (G1)**: the two spooky corridors flicker more gently (at most 3 flashes a second);
  with the iPad's Reduce Motion on they hold steady, the decorative CSS motion stops and the lobby behind the
  menu stays still (Settings > Menu background shows Animated dimmed, with the reason).
- **The smallest window (G2)**: the found card and the map legend fit at 1024x694.
- **Button sounds (G3)**: Continue and the hand's arrows click instead of playing the long drawer sound;
  choosing a card makes the select sound; tests/audio-buttons-check.mjs keeps it that way.
- **The Revolver (G4)**: a fired-out Revolver no longer comes back from the reshuffle with no shots.
- **The review's fixes**: a Revolver with one shot left says so in its words; the import-map check is a hint
  (a wrong "no" cannot lock a working iPad out); no automatic reload while offline; a Reload button on a loading
  screen that stalls for 30 s; a graphics context that never comes back raises the "Something went wrong" card;
  a narrow window on an iPad held sideways (Split View) asks for a wider window, not for the iPad to be turned;
  README rollback says how to bring the rolled-back work back.
- **Tests**: new tests/audio-buttons-check.mjs, tests/flicker-check.mjs, tests/browser-build-fixes.mjs (sections
  a-e); crash-check and browser-reliability cover the review's fixes; the GitHub Action runs eight fast suites.
- **Only a real iPad can say**: how the two-step pick and the End turn question feel under a finger; whether
  Safari honours Reduce Motion for the CSS and the lobby; what `screen.orientation` and `window.orientation`
  say in Split View; the sounds; the 1024x694 layout with Safari's own bars.

## Reliability round: no silent freeze, clear start-up messages, a way back (2026-10-14)

From the 13 Oct audit (owner-approved list, round 1: F3, F4, F6). Interface, tests and docs only; no rule or
rule number changed. Details in docs/DECISIONS.md 'Reliability' and 'Publishing safety net'.

- **No silent freeze**: every part of a frame runs through a small safety net (src/ui/crash.js), so one failing
  part is skipped and the 3D picture is still drawn. After a part has failed frame after frame (never for a
  one-off) a "Something went wrong" card appears with Back to menu and Reload and the last message in small
  print (version included) for a screenshot. After the graphics are lost and come back (iPad Safari, low
  memory) the portraits are drawn again instead of falling back to the stock pictures.
- **Start-up messages**: a browser too old for the game (iPadOS below 16.4) says "Hotel Escape needs iPadOS 16.4
  or newer."; a real load failure reloads once by itself, then says "The game could not load. Try again." with
  a Reload button (technical text in small print); the 20-second "check the internet" alarm is gone (the
  loading screen and the menu show the real count of files and MB); "Please turn your iPad sideways" only in a
  window taller than wide, "Make this window wider, or reduce page zoom." in a wide small one.
- **Publishing safety net**: a version label (src/version.js: "Version v0.5 · 14 Oct 2026" at the bottom of
  Settings), README 'Publishing and rolling back' (tags v0.N, the exact commands to put the live game back
  on an earlier version without rewriting history), the flaky 150 ms grid-rebuild check made robust, and a
  GitHub Action that runs the fast suites on every push (a warning only; it cannot block a publish).
- **Tests**: node tests/crash-check.mjs (new), browser tests/browser-reliability.mjs (new); logic-check's
  timing check and browser-practice's 860×700 case changed.
- **Only a real iPad can say**: whether iPadOS 16.4+ Safari shows the cards as in Chromium; whether a reload
  after a publish revalidates every file; the real graphics-context loss under memory pressure.

## Players, avatars, chat that talks and listens; the online plan (2026-10-12)

- **The plan for going online** and onto the app stores: docs/ONLINE_PLAN.md (accounts, a server, the
  cosmetics economy, packaging; seven steps). Step 1 is done (below); step 2 (a per-player view inside the
  game: the screens read only your own view, ready for a server) is next.
- **Players, not named guests**: a username sign-up ("Sign the register", Change name later) and a profile
  kept on this device behind an account interface a server can replace (src/account/). Bots are players
  too: their own usernames and random looks.
- **The avatar wardrobe** on the main menu (your profile card · Adjust avatar): Male / Female, six looks,
  skin, hair, eyes, glasses and frames, outfit, accent, jewellery; six locked "Coming soon" items. Every pick
  shows at once on your avatar in the 3D lobby, which boards the lift first. Portraits of every avatar are
  drawn in the game.
- **Chat**: twenty lines in two tabs (Table, Suspicion), lines that name a guest ("Choose a guest"); the
  bots talk from what they know and listen to what is said.
- **Quality round 4** (12 Oct): bots' chat no longer gives roles away (no third guest taking sides, true
  and false accusations with the same timing, turn-start lines only in their own turn, "I trust" and "Who
  has a Lantern?" as often from either side, answers to everyone's small talk); lying in chat no longer gets
  a guest handed Lanterns; profile and name robustness (saved names no longer allowed, newer saves, damaged
  saves, real names the filter caught, role-like names refused); the wardrobe (touch scrolling, the panel
  anchored, the desk out of the way, Change name without the camera flight); portraits (no other look's face
  on the card, no broken pictures, a stand-in figure when a model cannot load, drawn after the lobby and
  ahead of a match). Details in docs/DECISIONS.md 'Quality round 4'.
- **Waiting for the owner**: whether "I trust <name>." right after a trade may hint that a Lantern was
  handed over; whether guests who are out of the match may still chat (and whether bots listen to them).
- **Tests**: rules-check, logic-check, bots-check, chat-check, profile-check, avatar-check,
  trade-reveal-check, tips-check, audio-check, browser-profile, browser-practice, browser-lobby,
  browser-bots, menu-scene-shots.

## Soul cards, quick chat, choose your guest, your record, tips (2026-10-10 / 11)

- **Owner-approved rules** (docs/GAME_RULES.md updated with the approved wording, including the hot-seat
  wording, now gone): the possessed guest starts with 3 Possession cards; **soul cards** — each possessed
  guest's Possession cards are their own souls, with their face; a newly possessed guest's card is used up
  and they get two souls of their own; two souls crossing, or a soul handed to a guest already possessed,
  are used up and both learn the other is possessed.
- **On screen**: trades shown as card scenes (a Lantern burns a soul away, possession smoke, swaps, spent
  souls in crimson), red eyes on the guests a possessed player knows for certain are possessed, music and
  sound effects (Settings: Music, Sound effects).
- **Owner-approved ideas**: quick chat and emotes (bots chat too; Settings: Quick chat), choose your guest
  (Play with bots and practice), your record (main menu: Your record; a line on the end screen), tips
  during your first matches (Settings: Tips, Show tips again).
- **Quality round 3** (11 Oct): no double tap reaches the hotel from the chat panel or a tip, Good game!
  waits out the chat pause, tips that point at the right thing and never come back once obeyed, 44 px
  buttons, a sturdier record, soul faces drawn without hitches, Clara walks round Victor to the lift in
  practice; details in docs/DECISIONS.md 'Quality round 3'.
- **Waiting for the owner** (nothing changed until approved): a guest already possessed who gives a Lantern
  for a soul (GAME_RULES 'Trade' allows two readings); wording in GAME_RULES.md ('Possession ×3 … supply',
  'Results are private', red eyes on known allies, the lobby / Fire Exit safe zones); whether a match left
  early counts in Your record; the always-on test hooks (`window.__game`).
- **Tests**: rules-check, logic-check, bots-check, chat-check, tips-check, trade-reveal-check, audio-check,
  browser-practice, browser-lobby, browser-bots, menu-scene-shots.

## Main menu, play with bots, hot-seat removed (2026-10-09)

At the owner's request; no rule or rule number changed.
- **Main menu** over an animated lobby (reception + concierge, guests seated, chatting and strolling, the
  manager walking by), blurred: Play with bots · Practice alone · Settings. Play: the guests rise and take
  the lift with the manager, the doors close, the screen fades to black, the game opens.
- **Play with bots**: 3-5 computer guests, your role random / clean / possessed, the table filling up with
  online-style names. Bots (`src/bots/`) see only what a person could, are mostly "medium" with some bold
  and some careful, build trust before trying a Possession card, think briefly before each action (faster
  than a person; Settings: Bot speed). Meetings both ways, Fire Exit trades both ways, the feed, the end
  screen with every role, Play again, Main menu, watch or skip to the end when you are out.
- **Hot-seat removed** (pass screens, its tests and the autoplay harness). `?mode=hotseat` links open a
  match against bots.
- **Measured** (all-bot, 2,000 matches per size): clean side wins about 50% at 6 guests, 42% at 5, 34% at 4.
- **Tests**: rules-check, logic-check, bots-check (bots: honesty, 450 matches, determinism, behaviour),
  browser-practice, browser-lobby, browser-bots (menu, settings, the table, the lift, bots' turns, privacy,
  meetings both ways, being attacked, out of the match, end screen, possessed, 3 whole matches),
  menu-scene-shots (the lobby scene).

## Locked doors: open until the end of the opener's turn (2026-09-30)

Owner-approved rule (GAME_RULES, Rooms) implemented end to end; no other rule changed.
- Two locked rooms, each a dead end with one doorway: the **Cloakroom is now a dead end** (model rebuilt
  with the room pipeline; walk-check passes). Deck still 24: 4 crossings, 7 T, 4 straight, 3 corners,
  5 dead ends + the exit.
- A Master Key / Lock Pick opens only that door, until the end of the opener's turn; then it locks again
  (door swings shut, padlocked; map 🔒/🔓; toasts). A guest inside can always walk out; nobody can follow
  in after it re-locks. Card texts reworded.
- Tests: rules-check (locked-door section: only that door, re-lock, no following in, walking out, nobody
  stranded from any spot inside, 400 hotels never closed off and the Fire Exit never behind a lock),
  logic-check (400 hotels: locked rooms are single-door dead ends, never by the lobby), browser: practice
  5a, hot-seat 10f (key → enter → end turn → re-locked → next guest can't enter → guest inside leaves),
  lobby 7b (the door swings shut again).

## Playtest fix round (2026-09-28)

Fixes from the two playtest reports (`tests/qa-visual-report.md`, `tests/autoplay-report.md`). One
owner-approved rule was implemented; no other rule or number changed.

- **Corner-on camera is now standard** (owner-approved): the view is turned 45° like the owner's room
  pictures, both near walls cut away; `?camera=square` keeps the old view. Tall furniture and walls
  between the camera and the guest turn see-through (`src/render/xray.js`); the search icon keeps clear
  of the HUD and the move bar; a padlock marks locked doors; guests get a faint fill light in dark
  rooms. Details: DECISIONS "Corner-on camera and see-through". Comparison:
  `tests/shots/fix-camera/rooms-diagonal.png`.
- Verification: 50 more autoplay matches on the fixed build (212 matches in total across both rounds):
  0 rule violations, 0 console errors. Remaining door-ring tap misses (13 of 50 matches) traced to the
  browser's late "ghost click" after a touch; fixed (src/input.js, src/hud.js), door taps made mid-walk
  are kept, and the camera eases toward the room centre when the guest stops so rings stay clear of
  the cards. 15-match re-run: 0 door-tap notes.
- Owner declined (kept the current rule): topping a newly possessed guest up to 3 Possession cards
  (simulated first: 6 players, clean wins 7% -> 4%).

- **Empty-hand trade soft-lock (blocker).** New rule in GAME_RULES (Trade): if either guest has no
  ordinary card (Possession cards don't count), the trade is skipped. `canTrade` / `skipTrade` in `src/game/actions.js` (a
  server can reuse them); each guest gets a private note saying why, the table sees a neutral "No
  trade — one of them has no ordinary card to give". The card-pick screen can no longer be a dead end.
  The simulator uses the same functions.
- **Trade card row** wraps (all 8 cards, or 8 + 3 Possession cards, reachable at 1024×768–1440×900).
- **Door rings**: the tap zone now covers the whole painted ring (it stopped at 0.85 m of 1.10 m).
- **End turn**: a double tap in practice ends one turn. **Restart practice** asks first; 44 px tall.
- **Portrait / narrow window**: a "Please turn your iPad sideways" card; the clock waits.
- **Hand fan**: a card opens on the finger's release, on the card pressed, even if the fan re-lays
  itself out mid-tap; cards on screen are kept, not rebuilt; the deal-in starts close to its place.
- **Minor**: bodies fall clear of the living and standing spots avoid them; discard (and "make room")
  is tap-to-pick then confirm, both prompts titled "Your hand is full"; the "left the card" toast says
  it goes to the discard pile; practice drops hot-seat words (Lantern text, "Private" labels,
  Switchboard); the top strip shows two readable lines with short room names; Escape is disabled for
  anyone it would not let out, with the same words for all; weapon picker Back; Revolver badge moved
  to the visible corner; start/end screens break into lines; `?stats=1` moved off the strip.
- **Tests**: rules-check (+17), browser checks for each fix (practice section 7b, hot-seat 5b/5c and
  additions in 6 and 7); `tests/autoplay.mjs` taps the new confirm buttons.

## Phase 0 correction pass (2026-09-17, later)

A small correction pass on the Phase 0 build. No Phase 1 work, no new multiplayer features, no
online code. Architecture, visuals, tests and the inactive multiplayer engine all preserved.

**1. Objectives — permanent public team progress.** Recorded against the room, never against a
player. Not a card, never dealt, never in a hand, not offerable, not stealable, never compellable.
`legacyCarriedExitKey: false` isolates the old carried Exit-Key model to the inactive engine.

**2. Exit — a safe end-zone resolved first.** Revealed globally at 3/3, flagged `safe`, arrival
resolved before any meeting or challenge, escape permanent, possessed guests may stand there with
no effect. `requiredEscapees: 1` in practice, `escapeesAtBalanceCount: 2` for six players.

**3. Meetings — pre-committed Offers.** `setOffer` only on your own turn; `resolveMeeting` takes
no callback, so no off-turn player is ever prompted; both Offers cleared on resolution and on
turn end.

**4. Map topology — corrected.**

| | Before | After |
| --- | --- | --- |
| Rooms / doorways | 18 / 21 | 18 / 21 |
| Rooms on every route to the exit | Service Corridor, Service Stairs | none |
| Articulation rooms | hall, corridorW, serviceCorridor, stairs, dining | corridorW, stairs (each cuts off only a dead end) |
| Routes to the Ballroom | Dining Room only | Dining Room or Suite 412 |
| Exit doorways | 1 | 2 |
| Doorway-disjoint routes to the exit | 1 | 2 |
| Dead ends | Ballroom, Housekeeping | Suite 414, Housekeeping |

Changes: the Storage Room was widened east to run beneath the Service Stairs and open onto the
Fire Exit; Suite 412 was deepened south to reach the Ballroom; the Service Stairs and Fire Exit
were deepened so Storage meets them; Suite 414 and Housekeeping became the two dead ends.

**5. Searchable corridors.** Every searchable room declares a `searchPoint` and all wording names
it. A console table was added to the North Corridor so each corridor search point is a real object.

**6. Dark rooms.** Atmosphere only. `darkRoomsRequireLight: false`, no Flashlight card, no gate.
The rules tests exercise the flag both ways so the Phase 1 rule stays covered.

**Tests run — all green**

| Suite | Assertions | Result |
| --- | --- | --- |
| `tests/rules-check.mjs` | 153 | pass |
| `tests/logic-check.mjs` | 67 | pass |
| `tests/browser-practice.mjs` (root) | 84 | pass |
| `tests/browser-practice.mjs` (`/Gaming-App/` sub-path) | 84 | pass |
| `tests/browser-test.mjs` (Phase 1) | — | skips, practice mode on |

Browser suite covers iPad landscape (1180x820), small iPad (1024x768) and desktop (1600x900):
no overlap, nothing off-screen, every control a comfortable touch size, console clean.

**Remaining ambiguity for the owner**
- The Service Corridor still has four doorways and the lobby four. Every other room has two or
  three. Both are deliberate hubs.
- Two rooms remain articulation points (West Corridor, Service Stairs) but each cuts off only a
  dead end, never an objective or the exit. That is what makes the dead ends possible.
- The turn timer itself is not implemented. The rule that a meeting costs the off-turn player no
  time is satisfied structurally (there is nothing to respond to); the timer lands with Phase 1.

**Phase 1 was not started.**


## Phase 0 — single-player practice mode (2026-09-17)

The build is now a **practice mode**: one guest, 18 rooms, 4 action points a turn, searching,
three card types, three objectives and a sealed Fire Exit. The multiplayer rules engine is
untouched and still tested — it is switched off by flags in `src/data/rules.js`, not deleted.

**Changed**
- `src/data/rules.js` — rewritten as the single rules configuration (phase flags, action points
  and costs, hand sizes, room/objective counts, practice seed, card catalogue, two decks).
- `src/data/floor1.js` — 14 → 18 rooms with explicit `role`s; added Ballroom (objective),
  Cloakroom (item), Suite 414 (item), Housekeeping Store (utility); deepened Suite 412 and
  nudged Storage so the new connections fit; moved furniture that blocked new doorways.
- `src/game/floor.js` — carries a room's `role` through to the built floor.
- `src/game/state.js` — practice option, objective tracking, `isRoomOpen` / `exitUnlocked`
  sealing the exit, practice win check.
- `src/game/actions.js` — role-aware `search`, `resolveFullHand`, `useHint`.
- `src/game/cards.js` — `buildDrawDeck(spec)` so practice deals its own three-card deck.
- `src/main.js`, `src/hud.js`, `src/map.js`, `src/overlays.js`, `src/ui/hand.js`,
  `src/ui/fullHand.js` (new), `index.html`, `styles.css` — practice interface.
- `tests/browser-practice.mjs` (new), `tests/rules-check.mjs`, `tests/logic-check.mjs`,
  `tests/browser-test.mjs` (skips while practice mode is on).

**Manual QA checklist — all covered by `tests/browser-practice.mjs` and run green**

| # | Check | Result |
| --- | --- | --- |
| 1 | Lobby → practice transition (Tap to begin) | pass |
| 2 | Movement into discovered rooms (1 AP) | pass |
| 3 | Entering new rooms costs 2 AP, shown before confirming | pass |
| 4 | Insufficient AP: doors stop blinking, Search disabled | pass |
| 5 | Room discovery and map updates | pass |
| 6 | A room can only be searched once | pass |
| 7 | Item-card collection | pass |
| 8 | Six-card hand limit | pass |
| 9 | Full-hand decision (take / use / leave), no silent discard | pass |
| 10 | Hint reveals one adjacent room, costs 1 AP, is consumed | pass |
| 11 | Objective discovery, header reads n / 3 | pass |
| 12 | Exit unlocks after 3 objectives, with a notice | pass |
| 13 | Entering the exit completes the run | pass |
| 14 | End turn refills AP, round advances | pass |
| 15 | Restart practice resets the hotel | pass |
| 16 | Touch interaction at iPad sizes (1180×820, 1024×768) | pass |
| 17 | Desktop layout (1600×900) | pass |
| 18 | GitHub Pages sub-path deployment (`/Gaming-App/`) | pass |

Assertion counts: 102 rules, 53 floor/pathfinding, 70 browser. Console clean.

**Known gaps / for the owner to decide**
- The lobby and the service corridor have four connections each; every other room has two or
  three. The lobby needs four so guests can spread out in Phase 1.
- Three rooms are still flagged `dark`. Phase 0 ignores the flag (there is no Flashlight card),
  so they can be searched normally; the flag returns with Phase 1.
- Objectives are not carried, traded or stolen in this phase, as specified.

# Progress

_Last updated after pass 12b: Victor v2 (designed model), grounded movement, model portraits and the interface pass — presented for the owner's visual review._

## Done
### Pass 12b — Victor v2, grounded movement, portraits from the model, interface pass
Against the owner's cartoon target (measured in `docs/CHARACTER_GUI_CHECKPOINT.md`):
- **Victor v2**: designed skull (jaw, chin, cheeks), hair cap with snapped hairline / side part /
  quiff, tapered brows + moustache, eyes/nose/ears/mouth on the face surface; lofted tailored jacket
  with conforming shirt V + peaked lapels, bow tie, cuffs, mitt hands, shoes; jointed rig (shoulders,
  elbows, hips, knees, ankles). 14,420 tris, 8 materials, 480 KB.
- **Movement**: phased walk (contact / passing / lift, hip bob, opposing arms with elbows); the game
  advances the walk by distance travelled ÷ the clip's measured stride (in the GLB), so feet don't
  slide; smooth Idle↔Walk fades; verified from the real game (`walk_check.mjs`).
- **Portraits** rendered from the model (normal + private possessed) replace the painted ones.
- **Interface**: coordinated bottom bar (no overlap at 1024×768 … 1366×1024 and in portrait), guest
  strip on a dark plate, ≥48 px targets, drawn card icons, map with labels clear of the arrow.
- Automated: all three suites pass; real-game screenshots at 4 rotations and 5 viewports; a
  deterministic 30 fps recording. **Not yet tested on a real iPad.**
- Remaining limitations (honest): hairline shows slight stepping at the temples in close-up; limb
  segmentation (capsule joints) is visible up close; a tiny within-cycle foot slide at
  contact/toe-off (the average is matched); headless captures can't show device frame rate.

### Pass 12 — first real 3D character (Victor, glTF)
Replaced only Victor's placeholder box figure with a real rounded, cartoon-style 3D guest built and
animated headless in Blender (`bpy`) and exported to `assets/characters/victor.glb`.
- **Look**: dark tuxedo, ivory shirt and bow tie, lapels, shaped hair and moustache, rounded hands
  and shoes, expressive brows; head tilted up so the face reads from the game's steep elevated camera.
- **Animation**: subtle **Idle** (breathing/sway) and a smooth in-place **Walk** loop that cross-fades
  by movement speed, with stride matched to speed (existing movement code still drives travel).
- **Integration**: `characterView.js` loads the model for the `tuxedo` outfit only; everything else
  (movement, collision, colours, selection ring/marker, death/restart, camera, rooms, rules, and the
  other four guests' box figures) is unchanged. Feet grounded; fits through doorways.
- **Cost**: 4,420 triangles, 6 materials, ~217 KB. Automated checks (all three suites + headless
  render/screenshots) pass; **not yet tested on a real iPad** — that's the owner's step.
- **Open product choice**: keep the painted portrait or switch to a model-rendered one
  (`assets/portraits/victor-model.jpg`, not wired). Painted stays active until the owner decides.
- Pipeline + preview + screenshot/record scripts live in `tools/char-pipeline/` (not shipped).
- One guest done for review before extending the style to the other four.

### Pass 11c — first real artwork (Victor + Lantern)
Integrated the first supplied art through the existing drop-in support:
- **Victor** now uses painted portraits — `assets/portraits/victor.jpg` (normal) and
  `victor-possessed.jpg` (private possessed look), registered in `PORTRAIT_ART` under his outfit
  (`tuxedo`). His **public strip portrait stays the normal image** regardless of his hidden role;
  only his own active-player panel shows the possessed portrait when he is possessed.
- **Lantern** now uses `assets/cards/lantern.jpg`, registered in `CARD_ART`; it fills the card's
  illustration area inside the ivory/brass frame.
- Supplied images were downscaled to iPad-suitable copies (~768px portraits, 640px card, ~50–70 KB
  each). Portrait cropping is framed with `object-position: 50% 20%` so the face sits well in both
  the square strip cell and the panel.
- Everything else keeps its placeholder. See `assets/README.md` for the naming/registration
  convention and the remaining art needed. Layout, camera, rooms, 3D characters and rules unchanged;
  all three suites pass (portrait assertions updated to accept an image or the SVG placeholder).

### Pass 11b — interface refinement (hand, cards, readability)
Small refinement pass on the new interface:
- **Open hand** balanced: larger cards that centre when the hand is short and scroll horizontally
  by touch when it is long (including extra Possession cards); the selected-card detail stays beside
  them.
- **Cards** match the concept: warm ivory faces, restrained brass borders, larger illustration
  areas, clear serif names (Possession keeps its purple/evil accent on the ivory face). Names,
  descriptions and values are all live text.
- **Lantern** now explains its two functions once each (trade-block, and collect-three-to-escape)
  with no repeated line. A **possessed** player is never shown an unconditional "reach the exit to
  win": the Lantern's escape note and the footer Exit-Key hint are hidden / reworded for them.
- **Readability**: disabled-action reasons and the card detail text are larger and higher-contrast.
  Added responsive rules so on smaller landscape iPads (~1024px) the player panel, hand button and
  action buttons never overlap (the "View hand" label collapses to the fanned backs + count).
- **Image portraits** now honour the possessed state: a dedicated possessed image is used when
  supplied, otherwise the normal image gets a cold wash — the public strip stays neutral. The
  drop-in manifests (`PORTRAIT_ART`, `CARD_ART`) are unchanged.
Camera settings and gestures untouched. All three suites pass; verified hand selection + scrolling,
Bandage use, trading, turn changes and the map at 11" and 1024px landscape.

### Pass 11 — interface redesign (Art Deco player interface)
Rebuilt the on-screen interface toward the two approved concept mockups — an elegant grand-hotel
look in charcoal, ivory and brass with a warm serif for names and labels — as real interactive
controls (not overlays on the mockups). Nothing about the camera, rooms, movement or rules changed.
- **Guest strip**: portrait cards with names, identity-colour underlines and clear *Your turn* /
  *Next* indicators. Possessed roles are never shown here.
- **Active-player panel**: larger portrait, health segments, action pips (+ a numeric count) and a
  *Private details* link. Possession stays private — only the current guest's own panel shows the
  tell (weird-eye portrait + a faint screen tint).
- **Hand**: a collapsible bottom sheet that keeps the room in view. Large illustrated cards; picking
  one shows its description, how it is actually used, and any valid action. Only Bandage is a
  standalone play; Lantern shows the Exit-Key track rather than a "Use" button. Closes on turn change.
- **Buttons**: a clear hierarchy — Search shows its cost, or a plain-language reason when it can't
  be used; the prominent End turn names the next guest; camera controls (rotate + Map) sit in a
  separate cluster. Generous touch targets, no hover-only actions, safe-area spacing.
- **Map**: a clean brass-framed floor plan with serif room names, the current position, searched
  ticks and dashed "unexplored door" marks, plus a legend. Discovery and player-visibility rules
  are unchanged.
- Portraits and card art are **labelled placeholders** (flat vector busts / tinted glyph cards) with
  drop-in support: register a file in `PORTRAIT_ART` (by outfit) or `CARD_ART` (by card type) and the
  image is used automatically. See "Artwork still needed" below.
All three suites pass (two interaction/assertion lines updated for the new hand flow); inspected on
an iPad-size viewport across the strip, panel, hand, trade, map and camera rotation.

#### Artwork still needed (to replace placeholders)
Portraits (head-and-shoulders, ~3:4, transparent or dark ground), one per guest/outfit:
Victor (black tuxedo, dark hair), Eleanor (midnight-blue ballgown), Marcus (navy suit + red tie),
Beatrice (emerald A-line gown), Henry (white dinner jacket, older, silver hair). Drop as
`assets/portraits/<name>.png` and register in `src/ui/portrait.js` → `PORTRAIT_ART`.
Card illustrations (square, ~512px), one per type: lantern, flashlight, knife, revolver, bandage,
possession, masterKey, lockPick, barricade, trinket. Drop as `assets/cards/<type>.png` and register
in `src/ui/cards.js` → `CARD_ART`.

### Pass 10 — starting room craftsmanship refinement
A quality pass over the starting room (hall only), driven by feedback and the hotel reference:
- **Furniture geometry**: the sofa, wing chair, coffee table and console are rebuilt with rounded
  edges (Three's `RoundedBoxGeometry`) — softened cushions, gently reclined curved backs, shaped
  rolled arms, welt/piping seams — and every leg now rises from the floor to the piece it supports
  (no floating gaps). Matte fabric reads clearly as cloth against the wood.
- **Surfaces**: the parquet is much quieter (close warm plank tones, hairline seams instead of
  black gaps, soft lengthwise grain); the rug is a restrained woven burgundy with a simple gold
  border (no busy medallion/chevrons).
- **Brass** now uses a Phong material so it catches a restrained specular highlight from the room's
  warm lights (polished metal) instead of the old flat self-lit look; lamp shades stay self-lit.
- **Grounding**: the seating group sits on the rug, which was hiding its floor contact shadows, so
  each of those pieces gets a soft shadow on the rug surface; legs connect to their furniture.
- **Plants** are rebuilt with recognizable tapered leaf blades in a terracotta pot.
- **Doorway indicators** are softened to a translucent brass-gold glow that fits the palette while
  staying clearly visible (a shared indicator, so this is a subtle change in every room).
Kept lightweight: the whole scene renders in ~350 draw calls / ~28k triangles. Layout, camera,
characters, UI, rules and walking routes are unchanged; the shared model loader and other rooms are
untouched. All three suites pass; inspected at normal and close zoom from all four camera angles.

### Pass 9 — starting room as the craftsmanship benchmark
Elevated the starting room ("Fourth Floor Landing") to be the visual benchmark for the rest of the
game, still entirely from lightweight procedural geometry + small canvas textures (no downloads).
Bespoke upholstered furniture replaces the generic kit for this room only: a camel two-seat sofa
(rolled arms + throw cushions), a green velvet wing chair, a walnut-and-glass coffee table with a
book shelf, and a three-drawer console with brass pulls — with coordinated wood-grain and fabric
textures. Added real architectural relief (walnut skirting, a picture rail, a cream crown cornice)
and refined walnut door surrounds around all four openings, kept clear of the game's gold doorway
markers so there is no flicker and the "leads somewhere" cue still shows. Carefully placed period
objects: a glowing brass table lamp, a rotary telephone, book stacks, a second framed picture (a
warm landscape), a longcase clock and a luggage stack by the lift. The centre and the four doorway
lanes stay clear; collision/walkability is unchanged (it still comes from the same floor1.js
footprints). Everything wall-mounted lowers/hides correctly on camera rotation. Other rooms and the
shared model loader are untouched. All three suites pass; inspected from all four camera angles.
See `docs/DECISIONS.md` → "Starting room — benchmark craftsmanship pass".

### Pass 8 — Art Deco upgrade of the starting room
Recreated the reference concept for the starting room only ("Fourth Floor Landing"), all from
lightweight procedural geometry + small canvas textures (no downloaded assets): ivory upper walls
with walnut lower panelling and brass detailing, walnut parquet, a patterned burgundy rug, brass
wall sconces, a framed Art Deco sunburst, and a proper hotel lift (double doors, decorative
surround, sunburst pediment, floor indicator, call button). Warm lighting keeps wood/cream/brass
distinct. Wall decorations correctly follow the wall cutaway on rotation (nothing floats). Layout,
doorways, furniture, walking paths, characters, interface, camera and rules are unchanged; other
rooms keep their current look. All suites pass; verified movement + cutaway.

Flicker follow-up: the owner reported z-fighting near the doorways and the picture. The doorway
surrounds overlapped the game's own bright exit markers, so they were removed (the panelling and
those markers already frame each opening); the picture and lift pieces were re-layered so no two
visible faces sit at the same depth. Verified in a headless screenshot; no more shimmer.
See `docs/DECISIONS.md` → "Starting room — bespoke Art Deco pass". (Floor is basket-weave parquet;
herringbone is an easy follow-up.)

### Pass 7 — two rule refinements + a furniture placement fix
- **Possession cards & the hand limit**: Possession cards no longer count toward the 6-card
  hand limit (a possessed player is never forced to discard because of them) and are hidden
  from the on-screen card count, so the number others see can't reveal who is possessed. They
  stay fully tradeable. (`countableCount` in cards.js; used by the hand limit, the HUD count and
  the discard prompt.)
- **Starting room is a SAFE ZONE** (`safe: true` in the room data): no forced encounters there,
  no attacks, but players may still trade voluntarily via a new **Trade** button (trade-only,
  cancellable, normal trade rules). Other rooms can be flagged safe the same way later.
- **Furniture placement fix**: Kenney models have off-centre pivots, so pieces were poking
  through or floating off walls. Models are now recentred on load (centred on X/Z, resting on
  the floor) so every piece sits flush and matches its collision box; the hall was re-tidied.
- `docs/GAME_RULES.md` updated for both rule changes. All suites pass (rules/logic/browser), with
  new tests for the possession count, the safe room and voluntary trading.

### Pass 6c — furniture facing fixed + rooms dressed by theme
- **Facing bug fixed**: furniture was placed at the wrong rotation (e.g. the hall sofa faced
  into the wall). Worked out that every Kenney piece faces +Z at yaw 0, and set each piece's
  rotation so it faces into the room.
- **Themed rooms (4 total)**: dressed the **library** (bookcases — where they belong — a reading
  chair, lamp, rug), the **lounge** (two sofas round a coffee table), and the **dining room**
  (round table + chairs + sideboard), in addition to the **hall**. Rooms with no matching
  models (kitchen, storage, corridors, guest suite, stairs) are left greybox on purpose — no
  out-of-place furniture.
- **Pathways verified**: a script moves through every doorway and checks each dressed room is
  fully walkable — all 14 doorways pass, spawns clear, rooms 99–100% navigable.
- **Floor-disappearing bug fixed** (instanced floor was being wrongly culled in far rooms).

### Pass 6b — starting-room furniture refined
Refined the dressed starting room's furniture only (lighting, gameplay, other rooms unchanged):
- **Scale**: furniture is enlarged ≈2–2.6× so it reads at a believable size next to the
  characters (bookcases now clearly taller than a person, a generously sized sofa). Each piece's
  collision footprint was scaled to match.
- **Arrangement**: composed into intentional groupings — a sofa + lounge chair around a glass
  coffee table on a rug (south-west), a reading nook of two bookcases + a chair + a floor lamp
  (north-east), a console with a table lamp + a plant (south-east), and the lift + coat rack +
  plant at the entrance (north-west) — with the centre and all four doorways kept clear.
- Verified spawns, doorways, the central walking area, and piece overlaps before committing.

### Pass 6 — first graphics pass (starting room only)
The **starting room** ("Fourth Floor Landing") is now dressed with real Kenney CC0 glTF models —
a warm, cosy, late-1980s grand-hotel sitting room — as a visual test of the art direction. Every
other room is still greybox and untouched, and all gameplay, rules, camera, controls, characters,
doorways and collision are unchanged.
- **Assets organised** from the loose repo-root upload into `assets/models/furniture/` and
  `assets/models/building/` (texture in `building/Textures/`).
- **Warm walnut / cream / brass** recolour of the neutral kit, warm wood floor, wall panelling,
  polished-brass lift doors, and a seating group (sofa, two lounge chairs, glass coffee table on a
  red-brown rug), bookcases, a console + table lamps, a floor lamp, plants and a coat rack.
- **Warm lamp lighting** via the existing per-room mood system (lights dropped to lamp height,
  emissive lampshades).
- The loader (`src/render/models.js`) and dressing (`src/render/roomDressing.js` + data in
  `src/data/dressing.js`) are room-agnostic, so the same approach can dress other rooms later.
- See `docs/DECISIONS.md` → "Real art — room dressing" for how it fits together.


### Pass 1 — greybox exploration
Dollhouse camera (follow, 90° snap rotation, pinch zoom, two-finger pan), tap-to-walk with
pathfinding, room discovery with glowing doorways, per-room mood lighting, HUD, 2D map.

### Pass 2 — characters and five hot-seat players
Placeholder articulated figures (male/female body types, six outfits by silhouette and
colour), five players taking turns on one device, per-player coloured rings and an active
marker, a 14-room floor around a central landing.

### Pass 5 — interface pass (this pass)
- **Portraits**: placeholder SVG faces (normal + possessed "weird eye"), behind one `makePortrait` call so real faces can replace them later.
- **Bottom-left active-player panel**: portrait, name, three health bars, AP. When the active player is possessed the portrait shows the weird eye and a subtle screen tint appears — both driven by the possessed flag.
- **Top players strip**: small portrait + name per player, active one highlighted with a TURN tag, dead crossed out; portraits never reveal possessed roles.
- **Bottom hand**: the active player's cards face down with a live count badge (updates on trade/search/use/discard); tap to open the full hand.
- **Hand limit 6**: at End turn, over-limit players discard down to 6 (choosing which) before control passes. Value in `src/data/rules.js`.
- Layout keeps AP, turn indicator, rotate, End turn and map, with nothing overlapping and the play area clear.

### Pass 4 — rules refinements
- Entering an **undiscovered** room now costs **2 AP** (1 discover + 1 move); a known room costs 1. Usable-door blink and the confirm bar reflect the real cost.
- **Searching**: only searchable room types (guest suite, lounge, library, kitchen, storage, dining) can be searched — not corridors/landings/stairs — and each room only once. The Search button disables when a room can't be searched.
- **Encounters**: entering a room with several people lets you **choose which one** to trade or attack; only that pair is locked for the round.
- **Death**: a killed character lies on the floor with a blood pool where they fell.

### Pass 3 — the rules
The full Hotel Escape rules from `docs/GAME_RULES.md` play on the greybox:
- **Turn actions** replace free roaming: usable doors blink; tap a door and confirm to move
  (1 AP) and walk to a free spot in the room; free repositioning inside a room; Search (1 AP);
  use a card (Bandage, 1 AP); Attack (1 AP, in an encounter). End turn refills AP to 4 and
  passes to the next living player. AP and whose turn it is are always shown.
- **Cards & hands**: the deck and every card type from the spec; 4 cards dealt per player with
  a guaranteed Lantern; one player secretly possessed and holding the 3 Possession cards; a
  hand panel showing each player's cards, health, the possessed tell, and who they've unmasked.
- **Searching**: 1 AP draws a card; dark rooms need a Flashlight.
- **Forced encounters**: entering a room with someone (first meeting there that round) forces
  Trade or Attack. The trade is a secret two-card exchange with the Lantern-blocks-Possession
  rule, the reveal-on-block, and the per-room-per-round lock, exactly as written. Knife
  (1 HP, reusable), Revolver (2 HP, 2 shots then discarded), Bandage healing.
- **Possession** spreads through successful trades with a private notification.
- **Win conditions**: a clean player with 3 Lanterns reaching the Fire Exit wins for the
  humans; everyone possessed (or all clean dead) wins for the possessed side. A clear end
  screen names the winner, reveals who was possessed, and offers a New game.
- All rule numbers live in `src/data/rules.js`.

- **Victor correction pass 2**: crown diagnosed (hair geometry correct; overexposure of a too-light
  hair albedo under the hall's overhead lights) and fixed in the asset; moustache, nose bridge, brows,
  eyes, ears, collar and bow tie reshaped to the sheet. Awaiting the owner's review.
- **Victor v5 (appearance rebuild to the character sheet)**: measured proportions, hair cap, face
  features, sloping tailoring, bigger splayed shoes, portraits re-rendered; verified in the game at
  four rotations, walk check and recording. Presented for the owner's review — other characters,
  rooms and GUI work stay paused until approved (`docs/CHARACTER_GUI_CHECKPOINT.md`).

## Validation status
- `node tests/rules-check.mjs` (pure rules), `node tests/logic-check.mjs` (floor/grid), and
  `node tests/browser-test.mjs` (headless Chromium: load with no console errors, the full turn
  flow, search + dark rooms, hand + bandage, trade block/reveal, possession spread, attack,
  both win screens, restart) **all pass**. Setup is in each file's header.
- Not yet tested on a real iPad.

## What to test on the iPad (Safari, landscape) — exercising every mechanic
0. **The dressed starting room (new).** Tap to begin: the first room should look like a warm hotel
   sitting room — wood floor, walnut walls, brass lift doors, a sofa/chairs/coffee-table seating
   group on a rug, bookcases, lamps and plants — while everything still plays as before. Walk
   around: you should move freely, not walk through furniture, and all four doorways still work.
   Every other room is still greybox (that's expected — this pass dressed one room only).
1. **Start & tell.** Tap to begin. Open **Hand**: one player each turn will see a purple "You
   are POSSESSED" banner and Possession cards — note who (in hot-seat you can see it). Everyone
   has a Lantern.
2. **Move & search.** On a turn, tap a blinking door → **Move**. Then **Search** for a card.
   Walk to a dark room (Back Stairs Passage, Storage, Service Corridor) and try to Search
   without a Flashlight — it refuses; search one after finding a Flashlight.
3. **Trade — block & reveal.** Send the possessed player and a clean player into the same room
   (move one onto the other). On the forced encounter choose **Trade**: give the Possession
   card as the possessed player, give a **Lantern** as the clean one — possession is blocked,
   the clean player now "knows" the possessed one (check their Hand banner), and the Lantern
   changed hands.
4. **Trade — possession spreads.** Repeat, but have the clean player give a non-Lantern — they
   become possessed and now hold a Possession card (check their Hand).
5. **Attack.** Give a player a turn with a Knife or Revolver in hand, meet someone, choose
   **Attack** — the target loses health (watch the hearts in the turn strip). Two revolver
   shots discard it. Reduce someone to 0 to see them die and be skipped.
6. **Bandage.** After taking damage, open **Hand** and Use a Bandage to heal a bar.
7. **Win — humans.** Collect three Lanterns on one clean player (search / trade for them) and
   walk into the Fire Exit → "The humans escaped!".
8. **Win — possessed.** Let possession spread until no clean player is left → "The hotel keeps
   them", with the possessed revealed. New game reshuffles.
9. **Feel:** rule numbers in `src/data/rules.js`; the floor and dark rooms in
   `src/data/floor1.js`; camera/character feel in `src/config.js`.

## Open items (from the spec §11, deferred)
- Master Key, Lock Pick and Barricade are dealt (deck matches the spec) but have no effect —
  locked/hidden rooms are out of this build. Their cards say so.
- Deck balance, a possessed-side catch-up mechanic, and locked rooms wait for real
  multiplayer testing.
- Player names (Victor, Eleanor, Marcus, Beatrice, Henry) are placeholders.

## Known limitations
- Hot-seat shows all hidden information to the one player — by design for this build.
- Characters still don't path around each other (the active player's route can pass through a
  standing figure). Arrivals now avoid landing on top of someone.
- Three.js loads from a CDN; the first load needs an internet connection.
- Safari edge-swipe can't be blocked in-page; start two-finger drags away from the edges, or
  add to the Home Screen.

## Next steps
(Superseded: the main menu, the lobby, avatars and sound are done; the next steps are docs/ONLINE_PLAN.md
step 2 onward — see the top of this file.)
1. iPad test of the rules; tune numbers and feel from feedback.
2. Decide the deferred items above.
3. Later passes: real art and true multiplayer (where hidden roles finally become hidden).


---

# Phase 1 — hot-seat rules sandbox (SUPERSEDED — see "Rules reset" below; kept for history)

**What it is:** four to six people play the approved rules on one iPad, passing it round. There is
no server and no networking; online multiplayer is not implemented.

## How to start a six-player match
1. Open the preview: https://mohmdalmalik.github.io/Gaming-App/
2. On the start screen tap **Hot-seat · 6 players** (or open
   `https://mohmdalmalik.github.io/Gaming-App/?mode=hotseat&players=6` directly).
3. Tap **Tap to begin**. Each guest in turn is handed the device, reads their secret role alone and
   taps **I understand**.
4. Play. Every turn: a neutral pass screen → that player's private screen (role, news, hand, Offer)
   → their 45-second action phase.

`?players=4` and `?players=5` work too. `?timer=off` plays without the clock. `?seed=123` deals the
same hands and the same Possessor every time, for testing.

## What to test on the iPad
1. **Roles are private.** At the start, six pass-and-reveal screens. Check nothing private shows on
   the neutral pass screen, and that the role screen only appears after Continue.
2. **The public interface.** During a turn, check the top strip shows names, rooms and card counts
   and nothing else; there is no health row, no Trade button, no purple possessed wash.
3. **Offers.** On your private screen tap a card to offer it (or Nothing). Start the turn, then tap
   **Offer** in the bottom bar — it should still be changeable until your first action, and read
   "locked" afterwards.
4. **A meeting.** Walk onto another guest in a corridor. The result card should name both guests and
   say only what the table is allowed to know. If you were the one affected, the private card that
   follows is for you alone.
5. **Being possessed.** If someone converts you, you are told on **your** next private screen, not
   out loud. From then on your private screen offers **Try to POSSESS**.
6. **A Lantern block.** Offer a Lantern, let the Possessor come to you. The table should be told
   only that an attempt was blocked; your own private card names who tried.
7. **The clock.** Watch the bar in the top right. It should stop dead on every pass screen and every
   result card. Let it run out once: your Offer becomes Nothing and the turn ends.
8. **Objectives and the exit.** Find all three, watch the notice, walk a clean guest into the Fire
   Exit. They leave the hotel — check they vanish from the map, the 3D floor and the turn order.
9. **The end.** Either two clean guests get out, or the eighth round passes. The end screen is the
   only place roles are revealed.
10. **Practice is untouched.** Go back to the plain address: one guest, no clock, no pass screens,
    Restart practice still there.

## Balance finding worth your attention (a rules decision, not a bug)

`node tools/balance/hotseat-sim.mjs` plays 400 matches per row through the real rules engine with
simple bots. With the approved numbers it reports:

| Guests keep a Lantern in their Offer | Guests win | Conversions per match | Rounds |
| --- | --- | --- | --- |
| 100% | 100% | 0.51 | 3.0 |
| 50% | 99% | 0.66 | 3.1 |
| 0% | 96% | 0.86 | 3.2 |

**Six guests search the whole hotel in about three of the eight rounds and walk out.** Six players
× 4 action points × 3 rounds is 72 action points; the 16 searchable rooms cost 16 to search plus
the walking. The Lantern barely matters, and the round limit never comes into play.

The reason the possessed side loses is not the Lantern — it is that **they have no way to make a
meeting happen**. A meeting only occurs when a player walks into a room that already holds
someone, and six guests heading for six different unsearched rooms almost never collide. Half a
conversion per match is not a hidden-role game.

These are bots: they never talk, never suspect anybody, never waste a turn and never regroup, so
this is the *fastest* a table could possibly finish rather than a prediction. But the gap is large
enough that it will not be closed by real players being slower.

This is a rules decision and therefore yours. The levers, roughly in order of how little they
change: shorten the round limit (does not help — they win in 3); make the hotel bigger or the
action points fewer; require more clean escapees; give the possessed side something that draws
guests together or lets them follow one. Nothing in this pass has been changed on my own
initiative — the implemented rules are exactly the ones approved.

## Known limitations of this phase
- Online multiplayer is not implemented and no work towards it has been started.
- The voluntary lobby trade is switched off in hot-seat (it would show both hands). Practice and
  the legacy engine still have it.
- Everyone can still see the 3D hotel behind the hand-over screens; only cards, roles and Offers
  are hidden. That is deliberate — where each guest is standing is public information.
- Guest names (Victor, Eleanor, Marcus, Beatrice, Henry, Clara) and all art are still placeholders.
- Receiving a card in a meeting can take a player to seven cards; they are asked to discard at the
  end of their own next turn, not immediately.


---

# Rules reset — the owner's restored ruleset (superseded by the Lantern changes below)

`docs/GAME_RULES.md` is now the owner's design, implemented as written. Health and combat are
back on; Offers, Hint, Distraction, public objectives, the round limit and the two-escape win are
retired (git history keeps them). Practice mode is one guest finding the three key pieces and
escaping; hot-seat is 4-6 guests on one device.

## Test results
| Suite | Checks | Result |
| --- | --- | --- |
| `tests/rules-check.mjs` | 125 | pass |
| `tests/logic-check.mjs` | 67 | pass |
| `tests/browser-practice.mjs` (root and `/Gaming-App/`) | 43 | pass |
| `tests/browser-hotseat.mjs` (root and `/Gaming-App/`) | 70 | pass |

## Simulation — 400 six-player matches (`node tools/balance/hotseat-sim.mjs 400 6`)
Bots that search everything, heal when hurt, bring key pieces to one carrier (standing in for
table talk), always give a Lantern when they have one, and attack only a guest they have unmasked.
The possessed bot gives a Possession card whenever it has one and hunts clean guests.

| | |
| --- | --- |
| Clean guests win | about 60% |
| The hotel wins | 0% |
| No ending (stuck) | about 40% — in 9 of 10 of those a possessed guest is holding a key piece |
| Match length (finished matches) | median 5 rounds; the longest finished 120 |
| Meetings / trades / attacks per match | 19 / 19 / 0.3 |
| Possession attempts / succeeded / blocked by a Lantern | 3.2 / 0.5 / 2.7 |
| Lanterns given in trades | 27 per match |
| Bandages / Master Keys / Lock Picks used | 0.2 / 0.9 / 1.3 |
| Key pieces found | 2.95 of 3 |
| Deck reshuffles | none |

**What looks broken (recommendations only — nothing has been changed):**
1. **A possessed guest holding a key piece can stall the match for ever.** Possession spreads by
   trade, the possessed guest keeps the piece, and there is no round limit and no other way for the
   clean side to get it back except killing them — which needs a weapon, an attack, and knowing
   who to attack. Two-fifths of simulated matches never end for this reason. Possible fixes for
   you to choose between: a converted guest drops their key pieces; a possessed guest cannot hold
   pieces at all; a round limit that hands the match to the hotel; or accept it and rely on table
   talk and weapons (the bots barely attack: 0.3 attacks a match).
2. **The Lantern is too strong as written.** Twelve in a 40-card deck plus one guaranteed each,
   and giving one costs nothing you want, so competent guests give one in nearly every trade:
   27 Lanterns change hands per match and 5 of every 6 possession attempts are blocked. The
   possessed side converts about half a guest per match and never wins.
3. **The hotel never wins.** Follows from 1 and 2: possession does not spread, and the possessed
   guest does not die, so neither of the hotel's two win conditions is ever reached.
4. **Attacks are rare and weapons barely matter** (0.3 attacks a match) because nobody knows whom
   to attack until a Lantern unmasks someone. Real players will accuse and gamble more than bots.
5. **Locked rooms and keys work but rarely bite**: 1.5 rooms opened a match, no match was ever
   stuck for lack of keys.

The remaining stuck cases (about 4% of matches) are bot limitations, not rules problems — pieces
split between two guests who never manage to meet.

## Open questions (placeholders chosen where the rules are silent)
1. A room's card draw is once per room (as before); anything lying on the floor can always be
   picked up. Should searching draw a card every time instead?
2. The two locked rooms are chosen at random each match (never the lobby, its neighbours or the
   exit). Should they be fixed rooms in the floor data?
3. A Master Key or Lock Pick is used from the room next door to the locked room.
4. A Barricade stands until the guest who placed it starts their next turn.
5. A dead guest's Possession cards leave the game; everything else drops. Should Possession cards
   drop too, and what happens when a clean guest picks one up?
6. The exit room cannot hide a key piece (it is not searchable).
7. In hot-seat the possessed tell (portrait + tint) is shown only on the possessed guest's private
   screens, never on the shared screen. Online it can be on the main screen.
8. A found key piece is told privately; an ordinary card draw is still a public toast.
9. The end screen reveals everyone's role and who died.

## What to test on the iPad (hot-seat, two or three of you is enough)
1. **Roles.** Six pass-and-reveal screens; the pass screen shows nothing private; the possessed
   guest's private screen says POSSESSED and shows three Possession cards.
2. **The public screen.** Health hearts in the strip, no purple wash, no "possessed" anywhere.
3. **A trade.** Walk in on a guest in a corridor → Trade → pick a card → pass the device → they
   pick → pass back → you read what you received alone. The table sees only "Trade complete".
4. **Possession and the Lantern.** As the possessed guest, give a Possession card. If the other
   guest gave a Lantern, their private card says it burned; yours says they know. Otherwise they
   are told they are possessed on their next private screen.
5. **An attack.** With a Knife or Revolver, walk in on someone → Attack → pick the weapon → the
   result is public and their hearts drop. Kill someone and search the room: you take their cards.
6. **Dark and locked rooms.** Search says "need a Flashlight" in a dark room; a locked door says
   so when tapped; open it from the hand sheet with a Master Key or Lock Pick.
7. **The key.** Find pieces (a private card each), trade them to one guest, walk that guest into
   the Fire Exit: "The guests got out".
8. **The clock.** Stops on every pass screen and during meetings; running out ends the turn.
9. **Practice.** The plain address: one guest, no clock, find three pieces, escape.


---

# Approved rule changes — Lanterns are the way out (superseded in part by the dawn deadline below)

Applied exactly the owner-approved before/after list: the key pieces are gone and three Lanterns in a
clean guest's hand open the exit; a Lantern moves normally in an ordinary trade but is used up (with
the Possession card) when it blocks; Lanterns are never dealt; all search results are private; the
earlier placeholders are now written rules. Practice: find three Lanterns and reach the exit.

## Test results
| Suite | Checks | Result |
| --- | --- | --- |
| `tests/rules-check.mjs` | 141 | pass |
| `tests/logic-check.mjs` | 67 | pass |
| `tests/browser-practice.mjs` (root and `/Gaming-App/`) | 46 | pass |
| `tests/browser-hotseat.mjs` (root and `/Gaming-App/`) | 76 | pass |

One run of the hot-seat suite from the sub-path failed a single check while the simulator was
running alongside it and competing for the processor; which check was not captured. Five further
runs, including a clean full pass of every suite with nothing else running, all passed. The likely
cause is a timing-sensitive check (the turn clock) under load; watch for it if it recurs.

Found and fixed on the way (interface only, no rule change): the "Your hands are full → which card do
you leave behind?" prompt put six cards in one row that ran off both sides of the box, so some could
not be tapped on an iPad. It now wraps; the practice test checks every card is on screen.

## Simulation — 400 six-player matches per column (`node tools/balance/hotseat-sim.mjs 400 6`)
Only the first column is the game; the other three are comparisons run through the same engine.

| | **Approved:** Lantern burned · found by search only | Burned · 1 dealt each | To possessed · search only | To possessed · 1 dealt each |
| --- | --- | --- | --- | --- |
| Clean guests win | **50%** | 30% | 50% | 29% |
| The hotel wins | **34%** | 40% | 35% | 39% |
| Never ends (100+ rounds) | **16%** | 31% | 15% | 32% |
| … clean side can never reach 3 Lanterns | 16% | 28% | 14% | 29% |
| … Lanterns stuck with the possessed | 8.7 of 12 | 8.1 | 11.6 | 10.7 |
| … and no Possession cards left | 97% of them | 93% | 98% | 91% |
| Rounds when the clean side wins (median) | 3 | 3 | 3 | 3 |
| Rounds when the hotel wins (median) | 3 | 3 | 3 | 3 |
| Meetings per round | 4.2 | 4.5 | 4.3 | 4.4 |
| Possession attempts / succeeded / blocked | 4.3 / 2.5 / 1.8 | 4.9 / 2.9 / 2.0 | 4.3 / 2.5 / 1.9 | 4.8 / 2.8 / 2.0 |
| Lanterns found by searching | 8.0 | 3.6 | 8.0 | 3.6 |
| Lanterns burned | 1.8 | 2.0 | 0 | 0 |
| Attacks / deaths | 0.12 / 0.02 | 0.10 / 0 | 0.12 / 0.01 | 0.11 / 0 |

Bots: clean guests pick a "carrier" (the clean-looking guest holding the most Lanterns) and bring
Lanterns to them, standing in for table talk; anyone else gives a Lantern in every trade when they
have one, because they can't tell who is possessed. The possessed bot gives a Possession card
whenever it can, otherwise an ordinary card, and never gives up a Lantern.

**What still looks broken (recommendations only — nothing has been changed):**
1. **About one match in six can never end.** The hotel has used up every Possession card (blocks burn
   them), so it can't convert anyone else. The possessed guests hold 8–12 of the 12 Lanterns, so the
   clean side can never get three. There's no round limit, and the only way out is killing the
   possessed, which needs a weapon and knowing whom to kill (0.1 attacks a match). Options: a round
   limit (the hotel wins when it runs out); a possessed guest drops their Lanterns when unmasked or
   converted; Lanterns burned in a block go back into the deck; or a clean win when every Possession
   card is gone.
2. **Dealing one Lantern each makes the clean side weaker, not stronger** (50% → 30%). The Possessor
   gets one too and keeps it, only six are left to find, and guests who "defend" by giving their
   Lantern hand it to the possessed guest pretending to trade normally. The approved rule is the
   better of the two.
3. **Whether the blocking Lantern is burned or goes to the Possessor barely matters** (50/34 vs 50/35):
   burned Lanterns are gone, but ones handed to the Possessor are just as lost to the clean side.
4. **Matches are short: about three rounds either way.** With no Lanterns in hand at the start,
   nobody can defend early, so possession cascades fast; and when it doesn't, the 12 Lanterns sit in
   a 16-card deck, so three turn up almost at once. Real players will be slower than bots, but not
   six rounds slower.
5. **The discard pile never reshuffles at six players.** Six hands of four leave exactly 16 cards for
   16 searchable rooms, and each room draws once, so the deck runs out just as the last room is
   searched. Burned Lanterns never come back.
6. **Weapons barely matter** (0.1 attacks a match) — nobody knows whom to attack until a Lantern
   unmasks someone.
7. **Practice with a forced random seed** can be unwinnable about 1 time in 80 (the third Lantern is
   beyond the 16 room draws). The normal practice address uses a fixed deal that is winnable (the
   third Lantern is the fifth draw).

## What to test on the iPad
1. **Practice** (plain address): search rooms; every result says how many Lanterns you hold. Fill
   your hand to six and search again: all six cards fit in the "which card do you leave behind?"
   screen. Carry three Lanterns into the Fire Exit.
2. **Hot-seat** `?mode=hotseat&players=6`: nobody's private screen shows a Lantern at the start.
3. **Search in hot-seat**: the result appears on a private card; the shared screen only says
   "Marcus searched."
4. **Pass a Lantern to a teammate**: in the lobby, Trade, both pick — the Lantern arrives.
5. **A block**: offer a Lantern to the possessed guest's Possession card. Your private card says it
   burned and was used up; afterwards neither of you holds it.
6. **Escape**: a clean guest with three Lanterns walks into the Fire Exit → "The guests got out".
   A possessed guest with three does nothing.
7. **Barricade**: it stays up through everyone else's turn and comes down as your next turn starts.


---

# Approved rule change — the dawn deadline (current)

If no clean guest has escaped when round 8 ends, dawn breaks and the hotel wins
(`rules.roundLimit` = 8). The round reads "Round 3 of 8"; round 8 is marked as the final round in
the header, on the pass-the-device screen and on the private turn screen. Practice has no deadline.
Every other rule is unchanged.

## Simulation — 400 six-player matches, the rules as they stand (`node tools/balance/hotseat-sim.mjs 400 6`)
| | |
| --- | --- |
| Clean guests win | 51% |
| The hotel wins | 49% — 34% by possessing or killing every clean guest, 15% at dawn |
| Matches that never end | 0 |
| Match length, median rounds | 3 (3 when either side wins) |
| Reached dawn | 61 of 400 |
| … already stuck: neither side could have won | 58 (95%) |
| … clean side locked out, hotel could still convert | 1 (2%) |
| … still genuinely in play: three Lanterns within the clean side's reach | 2 (3%) |
| Lanterns at dawn: clean hands / possessed hands / deck / floor | 0.4 / 8.4 / 0.3 / 0 |
| Possession attempts / succeeded / blocked | 4.3 / 2.5 / 1.8 |
| Lanterns found / burned | 7.9 / 1.8 |

"Stuck" means the clean side can't reach three Lanterns (counting their own, the deck and the floor,
but not any held by possessed guests) and the hotel has no Possession cards left.

**Recommendations only — nothing has been changed:**
1. **Dawn fixed the endless matches, but nearly all of them were decided long before round 8.**
   In 95% of dawn matches the board was already a dead end: the possessed held about 8 of the 12
   Lanterns and had no Possession cards left. Those tables sit through up to five pointless rounds
   waiting for dawn. An early end when neither side can win (for example, "the hotel wins at once
   when the clean side can't reach three Lanterns and the hotel has no Possession cards left") would
   save that time. It's a rule change, so it's your call.
2. **Most matches are short.** The median match is three rounds, so the deadline only bites in the
   stuck matches above. The deadline number is not the lever for balance; the Lantern supply is.
3. **The balance is now close to even** (51 / 49), mostly because dawn converts what used to be
   endless matches into hotel wins.

## The flaky hot-seat check — found and fixed
**Which check:** the last one, "no console errors or failed requests". It was not a rules or clock
check.

**How it was found:** a frozen copy of the previous commit was run six times while four busy
processes kept every core loaded, as the simulator did. It failed in two of the first four runs,
each time on the console check only:
- `warning: dressing: could not load furniture/bookcaseClosedWide.glb: Failed to fetch`
- `error: THREE.GLTFLoader: Couldn't load texture Textures/colormap.png`

**Why:** every page load dresses its rooms by downloading furniture models and textures in the
background, after the page is already usable. The test opens a fresh page for each section. On a
busy machine the previous page was still downloading when the test left it, the browser cancelled
those downloads, and the game rightly warned that a model or texture had not loaded. The earlier
"request aborted" filter hid the network half of the same thing; it was treating the symptom.

**Fix:** the game now records when room dressing has finished (`window.__game.dressingDone()`, a
test hook). Before every page change, and before the final console check, both browser suites wait
for it. The "request aborted" filter is removed, so the console check is fully strict again — a
genuinely missing model or texture still fails the test. Nothing in the game's behaviour changed.

**Proof:** the fixed suite was then run four times under the same load — all four passed.

## Test results
| Suite | Checks | Result |
| --- | --- | --- |
| `tests/rules-check.mjs` | 148 | pass |
| `tests/logic-check.mjs` | 67 | pass |
| `tests/browser-practice.mjs` (root and `/Gaming-App/`) | 47 | pass |
| `tests/browser-hotseat.mjs` (root and `/Gaming-App/`) | 90 | pass |

New checks: no dawn during rounds 1–7 or before the last guest's round-8 turn; dawn the moment round 8
ends; an escape during round 8 still wins; dead guests don't lengthen the night; practice has no
deadline; "Round 1 of 8" in the header; the final round marked in the header, on the pass screen and
on the private turn screen; the final-round label never covers the guest strip at any of the three
screen sizes; the "Dawn breaks" end screen.

Found on the way (interface only): the first version of the final-round header label was long
enough to run over the guest strip on an iPad. The header now says "Round 8 of 8 · Final round"; the
full "dawn breaks when it ends" wording is on the pass and turn screens, where there is room.

## What to test on the iPad
1. Start a six-player hot-seat match: the header reads "Round 1 of 8".
2. Play into round 8 (or use `?timer=off` and end turns quickly): the header turns red and reads
   "Round 8 of 8 · Final round"; each pass-the-device screen and private turn screen says "Final
   round — dawn breaks when it ends".
3. Finish round 8 with nobody out: the end screen reads "Dawn breaks" and reveals who was possessed.
4. A clean guest who escapes during round 8 still wins.
5. Practice (the plain address): the header reads "Round 1", with no "of 8", and never ends by itself.


# Lobby art pass — the starting room to the reference's quality (current)

Style target: `docs/art-reference.jpg` (the image previously at `tools/char-pipeline/ref/hotel-reference.jpg`;
copied to the path the brief names). Only the Fourth Floor Landing changed; no rule, number, room size,
doorway, furniture footprint or interface panel changed. Comparison images: `docs/art-pass/`.

## What changed
- The lobby is one model built in Blender from the game's own room data, with soft light, contact
  shadows and warm lamp/sconce pools baked in (`tools/lobby-pipeline/`, loaded by `src/render/bakedRoom.js`).
  Dark walnut raised panelling with brass inlay, crown moulding and a dark cap at one cut height;
  cream stone floor; two burgundy rugs with gold borders; red velvet sofa and armchair; round walnut
  table; walnut console with brass pulls; brass lamps with warm shades; sconces; gilt-framed paintings;
  plants in brass-banded planters; a walnut lift in a brass frame; walnut door casings with brass
  plinths and thresholds. The previous hand-coded lobby (`hallDeco.js`) is gone.
- Walls fold down onto a dark cut cap when the camera looks over them, like a cut architectural model.
- Doorways (whole hotel): the yellow blocks are replaced by a soft glow at the threshold, a faint light
  spill in openings to undiscovered rooms, and a gently pulsing gold ring in front of each usable door.
- Choosing a door draws a dotted gold path from the guest and a tag over the door ("Explore · 1 AP").
- Camera lowered to 42° (was 56°) and slightly closer; `?camera=classic` shows the old view.
- `?stats=1` shows frames per second, the slowest frame, draw calls and triangles, for the iPad.

## Tests
rules-check, logic-check, browser-practice, browser-hotseat and the new browser-lobby (31 checks: model
loaded and matched to the data, walkable start spots, cutaway both ways, door cues, path + tag, cancel/
confirm, camera angles, stats readout, budgets, clean console), from the root and the `/Gaming-App/`
sub-path.

## Performance (headless Chromium, start view; iPad numbers need `?stats=1` on the device)
| | before | after |
|---|---|---|
| Draw calls | 271 | 89 |
| Triangles | 56k | 87k |
| Textures | 29 | 9 |
| Per-pixel lighting on lobby surfaces | Lambert × ~19 point lights | none (baked) |
| CPU time to submit a frame | 2.6 ms | 2.3 ms |
| Lobby download | — | 2.5 MB model + 0.8 MB light maps |

## What still differs from the reference
- The reference is a diagonal (45°) isometric view; the game's camera snaps in 90° steps (a concept
  default), so the lobby is seen square-on. A diagonal default would be a product decision.
- The reference shows neighbouring rooms around the lobby; here they stay dark until discovered (a rule).
- Seating: the reference has a sofa and two armchairs; the lobby keeps its existing footprints (one
  sofa, one armchair) so pathfinding is unchanged.
- The floor reads paler and its tile grid more visible than the reference's warm beige; the walls are a
  little darker overall, the velvet a little brighter.
- No door number plaques; paintings are simple placeholders.
- The characters are unchanged (separate pass), so they are lit live while the room is baked.

## What to test on the iPad
1. Open the preview, tap Begin: the lobby should look like the side-by-side in `docs/art-pass/`.
2. Rotate with ↺ ↻: the wall nearest you folds down to a low dark-capped stub; nothing floats.
3. Tap a gold ring by a door: a dotted path and an "Explore · 1 AP" tag appear; Cancel clears them;
   Move walks you through.
4. Add `?camera=classic` to compare the old angle; add `?stats=1` and note the fps / worst ms.
5. Walk around the furniture and into every doorway: nothing should block where it did not before.


# Approved rule changes — the random hotel map (current; Part 2 below adds rooms with jobs and cards)

**Status: implemented, tested, committed.** One placeholder and the tile mix await the owner's
approval (below). Room art for the new tiles comes after the system is approved; they are grey boxes.

## What changed
- **A new random hotel every match**, built from a shuffled deck of 24 square tiles (8 m, the lobby's
  size) placed as doors are opened (`src/game/hotel.js`, deck in `src/data/hotel.js`). The fixed
  18-room map is retired (git history keeps it).
- **The lobby** keeps its baked look and starts with 3 or 4 open doorways, chosen each match; a
  closed-off side is shown as plain panelled wall (the lobby model now has both versions of each side).
- **The Fire Exit** is shuffled into the last five tiles of the deck.
- **Placement:** a new tile turns to a random orientation that fits (a doorway meets the door that was
  opened, doorway meets doorway and wall meets wall everywhere else). A tile that can't fit goes to the
  bottom of the deck. Until the exit is placed, the hotel can never close itself off.
- **Doors:** unexplored doorways are closed doors (a walnut leaf with a ring in front of it). Opening
  one costs 1 AP and reveals the room behind it; you stay put. Entering is a normal move (1 AP). The door
  swings open and stays open. A new room is empty, so opening never starts a meeting.
- **Practice** uses the random map too (a new hotel on every start and every Restart practice).
- **Locked rooms** are two tiles in the deck, locked from the moment they appear, never next to the lobby.
- Map: closed doors are drawn with a "?", jammed ones as wall.

## For the owner's approval
**Tile mix (24 tiles)** — the four "crossroads" have 4 doorways, "T" 3, "straight"/"corner" 2, dead ends 1:

| Doorways | Tiles |
| --- | --- |
| 4 (crossroads) | Lounge, Ballroom, Grand Corridor, Garden Lounge |
| 3 (T) | Dining Room, Library, Kitchen, East Corridor, West Corridor, **Service Corridor** (dark), **Storage Room** (dark) |
| 2 straight | North Corridor, South Corridor, Guest Suite 418, **Service Stairs** (dark) |
| 2 corner | Corner Corridor, Guest Suite 410, **Back Stairs Passage** (dark), *Cloakroom* (locked) |
| 1 (dead end) | Guest Suite 412, Guest Suite 414, *Guest Suite 416* (locked), **Housekeeping Store** (dark) |
| 1 | Fire Exit (safe, not searchable) |

5 dark rooms of 23 (22%; the old map had 4 of 17). Every room except the lobby and the exit can be
searched once (23 searches available; the old map had 16).

**Placeholder — jammed doors:** if no tile left in the deck can fit behind a door, the door is jammed: it
stays shut for the match and trying it costs nothing. Rare before the exit is placed (about 1 match in
12 in the generator test, 0.01 per simulated match); the never-close-off rule guarantees another way on.

## Tests
rules-check, logic-check (tiles in every orientation; 400 hotels grown to the end: no overlaps, every
room walkable, the exit always reached, never closed off), browser-practice, browser-hotseat,
browser-lobby — all passing, from the root and the `/Gaming-App/` sub-path.

## Performance
Lobby view at the start: 54 draw calls. With 13 rooms revealed: 154 draw calls, 1.3 ms to prepare a frame
(the old fixed map: 271). The light count is fixed (a pool of 8), so no shader rebuilds as the hotel grows.
Rebuilding the walkable grid after a door opens: at most ~30 ms for a full hotel.

## Simulation — 400 six-player matches (`node tools/balance/hotseat-sim.mjs 400 6`)
Bots now open doors. By default clean guests explore whenever the Fire Exit is still hidden (open a door,
go in, search); `--cautious` bots only open doors once nothing known is left to search.

| | |
| --- | --- |
| Clean guests win | 10% |
| The hotel wins | 90% |
| … by possessing or killing every clean guest | 80% |
| … at dawn | 11% |
| Matches that never end | 0 |
| Match length, median rounds (all matches) | 3 |
| … when the clean side wins | 5 |
| … when the hotel wins | 3 |
| Reached dawn | 42 of 400 |
| … no peaceful way left (3 Lanterns only by taking them from the possessed) | 23 (55% of dawn matches) |
| … 3 Lanterns still reachable without a fight | 19 (45% of dawn matches) |
| Lanterns at dawn: clean hands / possessed hands / deck / floor | 0.8 / 8.3 / 1.5 / 0.0 |
| Fire Exit revealed: median round | 4 (never revealed in 309 of 400) |
| … by round 1-2 / 3-4 / 5-6 / 7-8 | 1% / 11% / 9% / 2% |
| Tiles explored per match: median (fewest-most) of 24 | 13 (3-24) |
| Doors opened / jammed per match | 13.30 / 0.01 |
| Meetings per match: median (average) | 15 (18.07) |
| Meetings per round | 5.00 |
| Hotel closed itself off before the Fire Exit | 0 times |
| Possession attempts / succeeded / blocked | 5.84 / 4.41 / 1.44 |
| Lanterns found / burned | 6.28 / 1.44 |
| Attacks / deaths | 0.14 / 0.01 |

With cautious bots the clean side wins 2%. Before this change (fixed map, same bots): clean 50% / hotel
50%, 2.5 possessions per match, 4.4 meetings per round, 7.9 Lanterns found.

**Recommendations only — nothing has been changed:**
1. **The Fire Exit rarely turns up in time.** It appeared in fewer than a quarter of matches. Being in the
   last five of 24 tiles means about 20 doors must be opened first, and a match opens about 13 before
   possession or dawn ends it. Options: shuffle the exit into the second half of the deck instead of the
   last five, use a smaller deck, or make opening + entering cheaper.
2. **Possession now dominates early.** Everyone starts packed in one lobby and the hotel grows a room at a
   time, so guests crowd into the few rooms there are: more forced meetings (5.0 a round, was 4.4) while
   holding fewer Lanterns (exploring costs action points). Possessions that succeed rose from 2.5 to 4.4
   per match and most matches end by round 3. Options: always 4 lobby doors, or the lobby's
   neighbours revealed at the start, or a meeting only when entering a room you did not just open.
3. The never-close-off rule held in every simulated match (0 times), as did the tests.

## What to test on the iPad
1. Open the preview: the lobby should look as before, with 3 or 4 walnut doors; any closed-off side is
   plain panelled wall. Restart practice a few times: the doors change.
2. Tap a door's ring: "Open this door?" with an "Open · 1 AP" tag. Open: the door swings open, a grey room
   appears behind it, you stay in the lobby with 3 AP left.
3. Tap the ring again: "Move · 1 AP" with a dotted path. Move: you walk in.
4. Keep exploring: rooms fit together, doorways always meet doorways, and there is always a closed door
   left somewhere until the Fire Exit appears (it is one of the last five rooms).
5. Map: closed doors show a "?"; a locked room shows a padlock.
6. Hot-seat: opening a door never starts a meeting; walking into a room where someone stands does.
7. With many rooms open, add `?stats=1` and note the fps.


# Approved rule changes — Part 2: rooms with jobs and new cards (current)

**Status: implemented, tested, reviewed, committed.** Recommendations below are for the owner; nothing
was changed beyond the approved list.

## The approved list (applied exactly)
1. Rooms with jobs, in place of ordinary tiles (the deck stays at 24): Linen Store ×2 (first search
   draws 2 cards), Infirmary ×2 (1 AP: restore 2 health, max 3), Switchboard ×1 (1 AP, once per player
   per turn: everyone learns how many guests are currently possessed, not who).
2. New cards: Hand Mirror (1 AP: a guest in your room shows you their whole hand in private; used up)
   and Espresso (free: +2 AP this turn; used up).
3. Deck 40 → 48: Lantern 14, Bandage 7, Flashlight 5, Knife 4, Barricade 4, Lock Pick 4, Hand Mirror 3,
   Espresso 3, Revolver 2, Master Key 2.

## Where the rules were silent — what the game does (tell me if any should differ)
- **Which tiles made way:** Guest Suites 410, 412, 414, 418 and the Garden Lounge. The new rooms take their
  exact doorway shapes: Linen Stores are dead ends, Infirmaries a corner and a straight, the Switchboard a
  crossroads. So the map generator behaves exactly as before.
- **Rooms with jobs can also be searched** once, like every other room (only the Fire Exit can't).
- **Linen Store:** "the first search" = the room's one card draw. Picking up a dead guest's dropped cards
  there doesn't use it up. If the hand is full, each card that doesn't fit gets the usual keep-or-leave
  prompt, one after the other.
- **Infirmary:** can be used again in the same turn while you're still hurt; refused at full health.
- **Switchboard:** counts living guests only. The number is shown to the whole table and written in the log.
- **Hand Mirror:** the table sees who looked at whose hand; what it showed is private to the user. The
  target is told privately on their next screen. It works in the lobby (it isn't a meeting or an attack).
  It can't be used while still walking into a room — the meeting comes first.
- **Espresso:** works at 0 actions; two in one turn stack (8 actions).

## Interface
- A room button next to Search in an Infirmary ("Heal 2 · 1 action") or the Switchboard ("Call · 1
  action"), with a plain reason when it can't be used ("Full health", "Called this turn", "No actions left").
- The Switchboard answer is a public notice the table dismisses: "2 guests are possessed right now — it
  doesn't say who."
- Hand sheet: Espresso "Drink · free" (extra actions show as copper pips); Hand Mirror "Whose hand?" with one
  name button per guest in the room → a private screen with their cards, Possession cards included.
- Linen Store results name both cards. Map marks: ✚ Infirmary, ☎ Switchboard, ≡ Linen Store.
- Drawn icons for the two new cards. Greybox furniture for the new rooms (white beds and cabinet, switchboard
  panels, linen shelves).
- Also fixed: a hand of 7+ cards ran off the start-of-turn private screen (it now wraps).

## Review (independent, four angles; each finding reproduced before fixing)
Fixed: a hand sheet opened while walking stayed readable under the public meeting panel (could show
"POSSESSED" to the table — this existed before Part 2 but the new cards made it likelier); the Hand Mirror
could be used mid-walk before the forced meeting; the mirror target was never told; crowded-lobby mirror
buttons hid below the fold; the action count ran out of its panel on an iPad mini; four simulator issues
(the Lantern carrier ignored what it knew, blind mirror looks in the lobby, a double-counted number, and
unseeded bot choices making runs differ).

## Tests
rules-check (280 checks, +106 for Part 2), logic-check (job tiles in every orientation, 400 hotels),
browser-lobby, browser-practice (Linen Store double draw, chained full-hand prompts), browser-hotseat
(Infirmary, Switchboard notice, Hand Mirror private screen, Espresso pips) — all passing, including the
`/Gaming-App/` sub-path.

## Simulation (`node tools/balance/hotseat-sim.mjs 4000 6 --before`)
Same bots, same seeds, same hotels; "Before" = the 40-card deck and the five job rooms as plain rooms.
4,000 matches (400-match runs vary by ±2 points; the table uses 4,000 so differences are real).

| | Before Part 2 | Part 2 |
| --- | --- | --- |
| Clean guests win | 10% | 6% |
| The hotel wins | 90% | 94% |
| … by possessing or killing every clean guest | 77% | 83% |
| … at dawn | 13% | 11% |
| Match length, median rounds | 3 | 3 |
| Fire Exit revealed: median round (never revealed) | 5 (3039 of 4000) | 4 (3219 of 4000) |
| Tiles explored per match: median | 13 | 12 |
| Meetings per match: median (average) | 15 (19.74) | 14 (18.24) |
| Meetings per round | 5.16 | 5.29 |
| Hotel closed itself off | 0 | 0 |
| Possession attempts / succeeded / blocked | 5.83 / 4.32 / 1.51 | 5.79 / 4.50 / 1.29 |
| Lanterns found / burned | 6.36 / 1.51 | 5.50 / 1.29 |
| Attacks / deaths | 0.13 / 0.01 | 0.15 / 0.01 |

The 400-match run asked for (`400 6 --before`): clean 8% → 7%, hotel 92% → 93%, dawn 14% → 14%, median 3
rounds, exit median round 4, 13 tiles, 15 meetings (5.37 a round), never closed off, 4.38 possessions,
5.92 Lanterns found. Cautious bots (4,000): clean 3% → 3%.

**How often the new rooms and cards get used (per match, 4,000 matches)**

| | Used | On the board / in hand |
| --- | --- | --- |
| Linen Store 2-card searches | 0.95 (in 72% of matches) | at least one on the board in 79%; searched in 90% of those |
| Infirmary treatments | 0.02 (in 2%) | at least one on the board in 81%; used in 3% of those |
| Switchboard calls | 0.46 (in 16%) | on the board in 50%; rung in 33% of those; told someone something new in 7% |
| Hand Mirrors used | 0.62 (in 41%) | held in about every match; 0.44 on a possessed guest, 0.26 saw a Possession card (23% of matches) |
| Espressos drunk | 2.29 (in 98%) | +4.6 actions per match, almost none wasted |

**Recommendations only — nothing has been changed:**
1. **Lanterns got harder to find.** After dealing, Lanterns were 12 of 16 cards left in the deck (75%);
   now 14 of 24 (58%). Found per match 6.4 → 5.5, fewer Lanterns to block possession (1.51 → 1.29), clean
   wins 10% → 6%. The Linen Store only makes up part of it. Options: the new cards replace existing cards
   instead of being added, or a Lantern count of about 16–17 to keep the old share.
2. **The Infirmary is almost never needed** (2% of matches) because fights are rare (0.15 attacks a
   match). It will matter only if combat becomes more common — worth re-checking after real play-tests.
3. **Knowing who is possessed barely helps**, because meetings are forced: bots can't avoid a guest they
   know is possessed. The Mirror unmasks someone in about a quarter of matches, yet wins hardly move.
   The bigger lever is still Part 1's finding (possession spreads fast in the crowded early hotel).
4. **The Switchboard is on the board in only half the matches** (about 12 of 24 tiles get placed). If it
   should matter every match, it could be kept out of the back half of the room deck.

## What to test on the iPad
1. Hot-seat (`?mode=hotseat&players=4`): open doors until an Infirmary (✚ on the map) appears. Get hurt
   (or just check the button): the button next to Search says "Heal 2 · 1 action"; at full health it
   says "Full health".
2. Find the Switchboard (☎): tap it — a notice tells the table how many guests are possessed, never who.
   Tap again: "Called this turn".
3. With a Hand Mirror, stand in a room with another guest, open your hand, tap the mirror, then their
   name: a private screen shows their whole hand. The table only sees who looked at whom; that guest is
   told on their next turn screen.
4. With an Espresso: "Drink · free" — two copper pips appear; the count shows 6. Next turn it's back to 4.
5. Practice: find a Linen Store (≡) and search it — two cards. With a full hand, you'll get two
   keep-or-leave prompts in a row.
6. Open your hand while walking into a room where someone stands: when the meeting starts, the hand
   closes (nobody else should ever see your cards).


# Approved rule change — no trading in the lobby (2026-09-27)
- Owner-approved before/after: "The lobby is a safe zone: no forced meetings, no attacks. Guests there may
  trade voluntarily if both agree…" → "The lobby is a safe zone: no meetings, no trades and no attacks."
- The Fire Exit (also a safe zone) keeps voluntary trades, by the owner's choice.
- Data: the lobby tile has `noTrade: true` (src/data/hotel.js); rule: `canTradeVoluntarily` in
  src/game/state.js (used by the HUD's Trade button and by the trade action). Tests: rules-check
  "meetings", browser-hotseat section 9 (no Trade button in the lobby; the full private trade in the Fire Exit).

# The six guests, modelled to the owner's sheets (2026-09-27) — current

**Status: all six guests are in the game with their own models and portraits; polish rounds continue.**
- Walk: heel-to-toe steps by IK, calmer pace (~3.5 steps/s instead of ~5.7), looser arm swing (all guests).
- Victor rebuilt with the shared kit; Marcus, Henry (suited) and Eleanor, Clara, Beatrice (dress) new.
- Honest similarity to the sheets ~80–88% per view; hair gloss is the common remaining gap (matte
  materials by design). Colours solved for the lobby light (`lineup.mjs` checks all six in the real game).
- Quality round 2 (2026-09-27): every guest re-checked against the sheets and at all four camera
  rotations; the ceiling lamps no longer wash the tops of heads out (guest_kit bake `up_dark`), crisper
  hair locks, Marcus's smile, Beatrice's open forehead, Henry's full back hair, Clara's rolled wave and
  spiral curls, Eleanor's glossy hair bands. Honest estimates ~84–90% per guest.
- Women's faces reworked (owner: "face looks longer, eyes wide and low, eyebrows not accurate"): measured
  on eye-aligned tiles against each sheet — rounder U-shaped chins (no jaw corner), nose raised off the
  mouth, eyes sized/placed to the sheet, thick soft sheet-shaped brows (a small inner lift kept so they
  read friendly, not cross, from the high game camera). Eleanor also got a compact off-centre updo;
  Beatrice a diagonal hairline with stacked S-waves and jaw-level curls. Clara's head sits 3 cm lower
  (height 1.632 m, `modelHeight` 1.63). Men unchanged (owner approved).
- Women round 3 (owner: "still off; portraits not as good as the men"): portraits now frame the whole
  hairdo (portrait_post.py, women only); soft blended noses and closed-smile lips built as relief on the
  skull (dress_kit `soft_nose` / `smile_lips`, opt-in), sheet-sampled lip colours, slimmer necks with an
  earlier shoulder flare. Comparison: tools/char-pipeline/shots/women-portraits-before-after.png.
- Cards: the owner's finished designs are the card faces (assets/cards/face/, CARD_FACE in
  src/ui/cards.js) and the keyhole design is the card back; Lock Pick awaits an owner design (assembled in
  the same style meanwhile, tools/card-pipeline/make_lockpick_face.py).
- How to rebuild / compare: README "Character pipeline", `tools/char-pipeline/README.md`.

# Fix — stuck in front of a locked door (2026-09-26)

**Status: fixed, tested, committed.** Owner report: walked up to a closed door, opened it, the room
behind was locked, and then the guest could not move at all. Cause: the floor just inside a doorway that
cannot be used (a locked room, a barricade) is closed off so no route threads through it — and that
included the spot the guest was already standing on, so every route from there failed (it happened
every time the guest stood within about 1.2 m of the door). Fix (`src/game/moves.js`): a guest standing
on closed-off floor may always walk back out into their own room — never through the doorway, and the
walk stays free. Tests: `rules-check` (1,146 locked/barricaded doors opened from right in front) and
`browser-practice` 5b (the owner's steps with real taps); both fail on the old code.

# Part 3 — escape rule, locked doors, every room in the reference style, card art

**Status: done, tested, committed.**

## What changed
- **Escape costs 1 AP** (approved before/after): walking into the Fire Exit is a normal move; a clean guest
  with three Lanterns then taps **Escape** (1 AP). Arrive with nothing left and you escape on your next turn;
  the exit stays a safe zone; dawn can still win first. Engine `escape()`, rules doc, button, bots, tests.
- **Locked rooms look locked:** a doorway into a locked room keeps a shut oxblood door with iron straps, a
  brass lock plate and a padlock on each face, and a red glow on the floor. Opened with a key or a pick, it
  swings open like any other door.
- **The interface after a possession:** after a voluntary trade in the lobby the device ended with the other
  guest while the game carried on as the active guest's turn. It now asks for the device back first. A guest
  converted mid-trade reads it once (no duplicate line, no second role screen).
- **Every room built like the lobby** (`tools/room-pipeline/`): 24 tiles baked in Blender in the reference's
  style — walnut panelling, wallpaper, glazed tile or painted plaster walls cut at 2.4 m; parquet, stone,
  checker, clinic tile, carpet, planks or linoleum floors; rugs and runners; paintings, sconces, lamps,
  windows, mirrors, clocks; a furniture builder for every footprint (sofas, round tables, bookcases,
  kitchen counters, shelving, crates, trolleys, stairs, beds, wardrobes, coat rails, the switchboard, iron
  beds, medicine cabinets, linen shelves…). Dark rooms are lit by caged bulbs; the two flickering corridors
  flicker. Furniture stands on the game's own footprints, so collision and pathfinding are unchanged.
- **Card art for every card** (`tools/card-pipeline/`), in the style of the painted Lantern; Possession on
  violet.

## Tests and performance
rules-check, logic-check, browser-lobby (incl. locked doors), browser-practice (incl. Escape), browser-hotseat
(incl. Escape and the lobby-trade hand-back), also from the `/Gaming-App/` sub-path — all passing.
Whole hotel revealed (24 rooms + lobby): 130 draw calls (186 zoomed out), ~180–220k triangles, ~1.3 ms to
prepare a frame. Rooms load when first revealed: 18 MB for all of them, ~0.6–0.9 MB each.

## What to test on the iPad
1. Open doors: each new room appears in its own style (lounge, library with green armchair and bookcases,
   kitchen, infirmary, suite with a bed, linen store, dark service rooms with caged bulbs…). Rotate: the near
   wall still folds down.
2. Find a locked room (Cloakroom or Guest Suite 416): its door stays shut, red with a padlock, until opened.
3. Reach the Fire Exit with three Lanterns: walking in does not end the game; tap **Escape**.
4. Hot-seat, lobby: trade with another guest — at the end the device goes back to the guest whose turn it is.
5. Open your hand: every card has its illustration.
6. With many rooms open, add `?stats=1` and note the fps.
