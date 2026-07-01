# Bouncer

Bouncer is a self-contained browser learning game based on Ollie's original smiley bounce idea.

## Run Locally

Use any static server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` from the `bouncer` folder.

## Features

- Canvas arcade gameplay with keyboard and touch controls
- Seven playable levels: six themed worlds plus Ollie's sketchbook finale
- Level 1, Lava Leap, is based on Ollie's attached drawing
- Questions appear after collisions and return the player to a nearby checkpoint
- Topic and difficulty selection
- Procedural sound effects and simple music after first interaction
- Local progress, badges, best times, and parent dashboard
- CSV progress export and reset-progress option
- Reduced motion and separate sound/music settings
- Static hosting friendly for GitHub Pages

## Credits

Original game idea by Ollie, age 8.

The included `assets/ollie-level-sketch.jpg` is derived from the drawing Barney shared for this project.
