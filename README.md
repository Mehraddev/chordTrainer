# chordTrainer

Guitar chords, scales and practice tools.

- Chord finder for every note and 16 chord types
- My chords: save the chords you are learning and quiz yourself
- Keys, progressions, circle of fifths and a capo helper
- Chord change trainer with a metronome, plus CAGED-form practice in C, A, G, E or D shapes (major, minor, 7, m7, maj7 or power chord) across 12 fret positions
- Chords: 83 chord types, each with diagrams for all 12 roots, plus slash chords (any chord over any bass note)
- Tabs: each section opens on its own instead of one long page
- Spider exercise in the Trainer tab: steps through every finger and string with a click
- Daily exercises: a 20-minute routine with timers, a streak counter and ten beginner chord exercises
- Strumming patterns: save your own patterns on the My chords page, make variations, and send them to the trainer
- Type a chord name (G5, Am7, D6/9, C/G) in the Chords tab or My chords instead of using the dropdowns
- Start here tab: how to read chord pictures and tab, a learning path you can tick off, and a plain-English word list
- Four colour themes (light, blue, black, sand) plus one that matches your device

The page is a single `index.html`. To change it, edit the files in `src/` and run `python3 build.py`.

## Checking the chord shapes

`node tools/audit.js` checks every chord shape on the site (all chord types on all 12 notes, plus every slash chord). For each shape it confirms the notes are right, that a human hand can finger it (four fingers, no finger on two frets, no finger over an open string, a reachable stretch), and that it fits in the diagram. It should end with `TOTAL problems: 0`.

## Install it on your phone

The site is an installable web app (manifest, icons and an offline service worker). Open the GitHub Pages link on your phone, then:
- **iPhone (Safari):** Share button → Add to Home Screen.
- **Android (Chrome):** menu (⋮) → Install app (or Add to Home screen).

It then opens full-screen with its own icon and works offline.

## Where the chord shapes come from

`src/shapes.js` holds shapes from two open chord lists (see `THIRD-PARTY.md`). Shapes with a wrong note or an impossible fingering were thrown out. Rare chords that are in neither list are worked out from their notes and marked "calculated" on the site. The easy F and the standard power chords were added by hand.
