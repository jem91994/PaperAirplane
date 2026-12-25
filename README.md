# Paper Dive

A paper airplane arcade game for one player, in the browser. Steer through the gaps, which get tighter every five seconds. Each obstacle you clear is a point.

Open `index.html` to play. There's nothing to install or build.

| To | Press |
| --- | --- |
| Turn | ← and →, or tap the left or right side |
| Start or try again | Space, or tap the button |
| Pause | P |

## On BoredSquad

[BoredSquad](https://github.com/jem91994/boredsquad) serves this folder itself, so nothing here needs starting. Keep the folder next to BoredSquad's and call it `PaperAirplane`.

Opened from there by someone who's logged in, the game shows their best score and sends new ones to the leaderboard. The site turns away scores that aren't possible. It works those out from the speeds and gaps in `game.js`, so if you change those, change `solo.js` in BoredSquad too.

## Files

- `game.js` is the game.
- `site.js` sends scores to BoredSquad.
