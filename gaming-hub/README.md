# Gaming Hub — Christmas Edition

A browser gaming platform with twelve original games. The homepage has a festive
Christmas look; every game has its own, completely non-seasonal design.

## Run it locally

Open `index.html` in any modern browser — no build step, server or installs needed.
(Serving the folder with `python3 -m http.server` also works.)

## Games

| Game | Category | Controls |
| --- | --- | --- |
| Neon Drift | Racing | A/D or ←/→ steer, W/↑ accelerate, S/↓ brake |
| Block Breaker | Arcade | Mouse or ←/→ move, click/Space launch |
| Shadow Ops | Action | WASD move, mouse aim, click/hold fire, Space dash |
| Mindshift | Puzzle | Click arrows or drag tiles; arrows + WASD; H hint |
| Skybound | Adventure | A/D or ←/→ run, W/↑/Space jump |
| Pulse Pong | Sports · Multiplayer | W/S player 1, ↑/↓ player 2 (or mouse vs CPU) |
| Orbit Lab | Simulation | Drag to aim and set speed, release to launch; Space time ×3; X clear |
| Bastion | Strategy | 1/2/3 pick tower, click grass to build, click tower then U/S; Space next wave; F fast |
| Serpentine | Arcade | WASD/arrows or swipe |
| Stackline | Strategy · Multiplayer | Click a column, or ←/→ + Enter, or keys 1–7; U undo vs CPU |
| Swish | Sports | Drag back from the ball and release; or ←/→ angle, ↑/↓ power, Space |
| Starbreak | Action | A/D rotate, W thrust, Space fire, Shift/H hyperspace |

P pauses every game. Each game page has Restart, Pause, Fullscreen and Back buttons,
plus current and best score. Best scores, Mindshift progress, sound, snowfall and sort
preferences are saved in the browser's `localStorage`.

## Structure

```
index.html            Christmas homepage
css/style.css         homepage styles
css/games.css         shared game-page shell + one visual skin per game
js/games.js           game catalogue, storage, sound synth, GameShell (HUD, pause, fullscreen…)
js/search.js          search ranking + the "/" search palette
js/main.js            homepage rendering, snow, lights, filters, navigation
js/icons.js           inline SVG icon sprite
games/*.html          one page per game (game code inline)
assets/images/*.svg   cover artwork
.nojekyll             tells GitHub Pages to serve the files as-is
```

- Icons live in `js/icons.js` because browsers block external SVG sprites when a page is
  opened straight from disk.
- Sounds are synthesised with the Web Audio API, so there are no audio files.

To add a game: add an entry to `games` in `js/games.js`, a cover in `assets/images/`,
and a page in `games/` that creates a `GameShell`. The homepage picks it up automatically.

---

## Publish on GitHub (free website with GitHub Pages)

### Option A — in the browser, no tools needed

1. Sign in at github.com and click **+ → New repository** (top right).
2. Name it, e.g. `gaming-hub`, set it to **Public**, leave "Add a README" **unticked**,
   and click **Create repository**.
3. On the empty repository page, click **uploading an existing file**.
4. Unzip `gaming-hub.zip` on your computer, open the `gaming-hub` folder, select
   **everything inside it** (`index.html`, `css`, `js`, `games`, `assets`, `README.md`,
   `.nojekyll`) and drag it onto the upload area. Folders upload with their contents.
   - `index.html` must end up at the top level of the repository, not inside a
     `gaming-hub/` subfolder.
   - `.nojekyll` is hidden on Mac and Linux. Press Cmd+Shift+. in Finder to show it, or
     skip it — the site works without it.
5. Click **Commit changes**.
6. Go to **Settings → Pages** (in the "Code and automation" section of the sidebar).
7. Under **Build and deployment → Source**, choose **Deploy from a branch**. Set the
   branch to **main** and the folder to **/ (root)**, then click **Save**.
8. Wait a minute or two and refresh the Pages settings. Your site's address appears
   at the top: `https://YOUR-USERNAME.github.io/gaming-hub/`

### Option B — with Git on the command line

```bash
cd gaming-hub                      # the unzipped folder
git init
git add .
git commit -m "Gaming Hub: Christmas Edition"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/gaming-hub.git
git push -u origin main
```

Create the empty repository on github.com first (steps 1–2 above), then run the commands,
then turn on Pages (steps 6–8).

### Updating the site later

- **Browser:** open the file on GitHub, click the pencil icon to edit (or **Add file →
  Upload files** to replace it), then **Commit changes**.
- **Git:** `git add . && git commit -m "Update" && git push`

The live site refreshes about a minute after each commit.

### Good to know

- GitHub Pages is free for **public** repositories. Private repositories need a paid plan.
- High scores are stored in each visitor's own browser. They aren't shared between
  players or devices.
- If the page shows "404", check that `index.html` sits at the top of the repository
  and that Pages is set to the **main** branch and **/ (root)**.
