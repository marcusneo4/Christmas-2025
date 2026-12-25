# Soon Family Christmas Lucky Draw 2027

**Last Light Standing**: a suspense-driven lucky draw for the family Christmas party. Every family member (up to 150) is a bulb on the spiral garland of a painted Christmas tree. Press **Space**:

1. The tree powers up along its garland, then lights go out in waves until four are left. Names appear on the tree once 40 or fewer lights remain.
2. A camera zooms in on each of the last four lights in turn.
3. The four drop in as glass baubles. Cracks land on anyone, at random, and grow like real glass (impact point, radial cracks, spider-web rings, glints, chips flaking off). One bauble at a time bursts into shards that follow its crack lines.
4. The final two fight a crack duel. **Cracks are never a tell**: sometimes the bauble hanging by a thread survives and the clean one bursts. A spotlight swings between them and stops at random, then silence, then one bursts.
5. The winner's bauble rises and lights the star.

**The 1st prize is different.** After the duel, *both* baubles burst together, the room goes black and completely silent for about five seconds, then a single ember breathes on the dark tree. It catches, and that bulb is the winner. The light runs along the garland until the whole tree is lit.

The same tree also picks players for party games.

**Live:** https://marcusneo4.github.io/Christmas-2025/

## Running it

- **Online:** open the link above.
- **Offline:** double-click `index.html`, or run `START_SERVER.bat` (uses Python if installed).

The screen is laid out at 1920×1080 and scales to fit any window. Press F11 for full screen on the TV.

## On the night

1. **Setup:** check the names (the family list is pre-filled; paste or upload up to 150) and the prizes.
   - **Prizes are in rank order: the top row is the 1st prize.** Labels (1st, 2nd, 3rd…) fill in automatically. Drag the grip to reorder (or Alt+↑/↓), Enter adds a row, or use **Paste** to type the whole list, one prize per line. Each row has a name and a price; in Paste the format is `iPhone 18 Pro 256GB | $1,899`, and rows copied straight from Excel work too.
   - The draw counts **up from the last prize to the 1st**, so the 1st prize is always the finale. The number of rounds follows the list.
   - **Full show for the top N** prizes (default 5). **The rest**: *Quick* (a short show each), *3 at once* or *5 at once* (one round draws several prizes; the last lights standing win, lowest prize first).
   - The line under the start button shows prizes, names, rounds and an estimated running time.
2. **Rehearse (optional):** *With my list* or *With 150 test names* runs the whole show without saving anything; press **F** to fast-forward ×4.
3. **Start the lucky draw:** the opening line-up shows every prize and the total. **Space** starts the first round, where the prize is unwrapped: a present drops in, rattles and tears open, then the price counts up. Pressing Space early skips straight to the lights.
   Each round's prize is announced first. Press **Space** to light the tree, then **Space** again for the next round.
4. **Not here?** After a round, **Not here? Redraw** (or **R**) marks the winner as absent and redraws that prize. For batch rounds you choose which winner. Absent people are skipped for the rest of the night.
5. **Results:** after the 1st prize, the full winners board appears. Download it as a text file.

| Key | Action |
| --- | --- |
| Space / Enter / → | Light the tree / next round / pick a player |
| R | Redraw (winner not here) |
| S | Draw every remaining prize instantly (asks first) |
| F | Fast-forward ×4 (rehearsal only) |
| Esc | Back to setup |
| M | Sound on/off |

If the page is reloaded mid-draw, setup shows **Resume draw**. Wins already revealed are kept, and a round that was interrupted replays with the same result.

## Fairness

Nobody is chosen in advance. Each winner is picked the moment the host presses Space, using `crypto.getRandomValues`, the browser's cryptographic random number generator; the waves of lights going out are random too. Everything after that is theatre: cracks, near-misses and where the spotlight stops are chosen independently of who wins. Each person can win once. Names that appear twice are counted once, and setup tells you which ones, so add a surname if two different people share a name.

## Editing defaults

Default names and prizes live in `js/data.js`. Prizes are listed 1st prize first.

## Files

```
index.html        screens: setup, draw, results
css/styles.css    the night-time tree look
js/data.js        default names and prizes
js/store.js       saving to the browser + fair randomness
js/audio.js       synthesized soundscape: heartbeat, bells, sleigh bells, power-downs
js/fx.js          confetti, glass shards, chips and glitter
js/glass.js       crack engine: impact, radial cracks, spider-web rings, shard cells
js/stage3d.js     live 3D engine for the top-3 scenes (marble.js 3rd, rail.js 2nd, santa.js + rooms.js 1st; toys in models/, built by tools/toys.py; music by tools/music/)
js/scene.js       painted fir tree, spiral garland, drifting bokeh, falling snow (canvas)
js/prizes.js      prize names, prices and pictures (which picture goes with which name)
prizes/           product pictures
js/tree.js        the show: canvas lights, waves, roll-call, crack duel, spotlight, 1st-prize finale
js/draw.js        rounds, batch rounds, redraws, rehearsal, results
js/draw.js        prize rounds, game-player picks, results
js/app.js         setup screen, keyboard, screen switching
fonts/            Big Shoulders Display and Archivo (self-hosted)
vendor/gsap.min.js  GSAP 3.13 animation library (local copy, works offline)
```

## Pacing and speed

- The show is now slower and more suspenseful at ×1: the lights power up in a ~5s chase, each bulb fades out slowly with a flicker, and near-miss bulbs almost go out before recovering.
- Names are on the tree from the start when 70 or fewer are in (with 150, they appear at the 64 mark).
- Speed ×1 / ×1.5 / ×2 / ×3: corner button or keys 1–4, any time. The default is remembered and the time estimate follows it.
- Each prize is announced with a drumroll and the name building in.

## Look and photos

- Photos: copy pictures into the `photos` folder and list them in `photos/photos.js` (instructions inside). Until then, drawn placeholders are used. Polaroids drift in and out around the tree during the draw (and pause for the final four and the reveal), and form a soft collage behind the results.
- Prize pictures: known products get a picture from `prizes/` by name (see `ART` in `js/prizes.js`), cash shows real notes adding up to the amount (`js/cash.js`), anything else a present. In setup, the small photo button on each prize row adds an optional picture that shows on that prize's winner card.
- The tree has no ornaments (only the cracking baubles in the finale), a faceted star, wrapped presents, and snow on the branches, ground and in the air.
- Lights are re-spread only for the first two cuts; after that they stay put. Cuts are quicker, and each round opens with a title card and (final four) a spotlight sweep.

## Phone spectator mode

- The TV shows a "Watch on your phone" card (QR code and room code **888**). Guests scan it, or open `watch.html` on the site and type 888.
- Phones only watch, they cannot control the draw. They see the live count, prize, tree, names, cracking baubles, the reveal and the results.
- Find my name pins your own light and buzzes (Android) when it goes out. The results card can be screenshotted.
- Rehearsals are broadcast too (with a REHEARSAL badge) so you can test beforehand. Everything needs internet on the TV and the phones.
- Live updates go through a free Supabase Realtime channel (project `christmas-draw-relay`, settings in `js/config.js`). The code is not secret, which is fine for family use.
- Late joiners get the current state straight away; nothing is sent before it happens on the TV, so there are no spoilers.

## Final four to baubles

- When four lights are left, a stage spotlight finds each of the four bulbs on the tree in turn.
- Then each finalist's light lifts off its branch as a glowing orb and cools into a glass bauble. The baubles float in a gentle arc in front of the darkened tree (no strings), bobbing slowly. Phones show the same moment.
- The spotlight (soft cone, dust motes, a pool of light) visits each bauble, follows every crack as it lands and decides nothing; the bauble it rests on lights up, the others dim.
- Baubles are drawn in SVG: garnet, emerald, sapphire and amethyst glass with a window reflection and rim light, and the name in gold leaf on the glass.

## Photos

- Photos fade in and out around the tree, and more drift slowly down behind the tree and the results (they keep their own pace at any speed and dim during the tense moments).
- Until you add your own, drawn placeholders are used. To add yours: copy the pictures into the `photos` folder and list them in `photos/photos.js`.

## Pacing and motion

- Measured at x1 (Space to winner): quick round about 33s, full round about 60s, 1st prize about 85s. Every timed beat lives in one `PACE` table at the top of the cut-down code in `js/tree.js`.
- Cut-downs start brisk and slow down near the end. In full shows each of the last four lights gets a spotlit close-up; quick shows get a spotlight sweep over the tree. The lights then lift off into baubles and the spotlight goes straight to the cracks.
- Between prizes the winner card, shards and confetti fade, then the next prize is unwrapped over a dimmed tree.
- In the final two the prize hangs between the baubles, the edges of the screen pulse red with the heartbeat, and the winner's name lands a beat before the prize and price. Space lights the tree straight away.
- The show always runs with full animation, even if the computer has animations turned off. Setup has a Motion switch (Full / Reduced) if calmer movement is needed.
- The phone QR card is big between rounds and shrinks to the corner while the draw runs.
