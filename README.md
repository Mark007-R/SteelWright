# Steelwright

A 3D gunsmith bench that runs in the browser. Pick a gun or a throwable, swap its parts, change the finish and the light, and take it apart step by step.

[![The CR-01 carbine on the bench in golden hour light](pictures/small/01-carbine-golden-hour.jpg)](pictures/01-carbine-golden-hour.png)

All 22 guns and 13 throwables are made up for this project. Names like CR-01 and FR-01 are not real products.

## What you can do

- **Pick a gun.** There are 22 guns in six classes: pistols, SMGs, rifles, shotguns, precision rifles and machine guns.
- **Pick a throwable.** A seventh tab holds 13 throwables: grenades, a molotov, a smoke grenade, a flashbang, a sound decoy, signal lights and throwing blades.
- **Customize it.** Each gun has up to eight slots, such as optic, muzzle, barrel, handguard, magazine and stock. There are about 500 part choices in all. The stats (damage, range, accuracy, control, mobility), the weight and the build sheet change as you swap parts. A throwable has three to five slots, such as body, marking band, safety lever and pull ring, with about 150 more part choices. Throwables have their own stats: damage, area, how long the effect lasts, control and throw.
- **Field strip it.** Take the gun apart one step at a time and put it back together. Some parts stay locked until the part in front of them is off. Throwables come apart the same way, under "Take apart".
- **Fill the belt.** The Belt view stands up to four throwables in a row on the mat, each one the way you built it. It shows the weight you carry and how long the row is. Click one to read what it does, or open it on the bench.
- **Spread the parts.** One slider pulls every part away from the others, so you can see how the gun is built.
- **Change the look.** Four lights (Golden hour, Workshop, Studio, Night neon), six finishes (Black, Dark earth, Olive, Tungsten, Stainless, Gold) and a wear slider. The throwables keep a finish of their own, apart from the guns. Some of them have parts that glow, which show best under Night neon.
- **Move the camera.** Drag to turn, scroll to zoom, or use the Side, Angle and Top buttons. Auto-turn spins the gun slowly. Click a part to select it.
- **Save a picture.** "Full view" hides the panels. "Save picture" downloads the current view as a PNG.

## The guns

| Class | Guns |
|---|---|
| Pistols | PS-02 Service pistol, PS-02C Compact pistol, PH-45 Classic .45, RV-357 Revolver |
| SMGs | SM-9 Submachine gun, SM-45 Heavy SMG, MV-9 Machine pistol |
| Rifles | CR-01 Carbine, CR-9K Compact carbine, KR-7 Service rifle, KR-7U Short rifle, BR-7 Battle rifle, BP-21 Bullpup rifle |
| Shotguns | SG-04 Pump shotgun, SA-12 Auto shotgun, DB-2 Double barrel |
| Precision | PR-03 Bolt-action rifle, DM-10 Marksman rifle, AM-50 Heavy rifle |
| Machine guns | LM-46 Light machine gun, MG-60 Machine gun, KR-7L Support rifle |

## The throwables

| Kind | Throwables |
|---|---|
| Lethal | FR-01 Frag grenade, SG-05 Stick grenade, SK-06 Sticky grenade, FI-04 Molotov |
| Tactical | SM-02 Smoke grenade, ST-03 Flashbang, DC-07 Sound decoy, EP-08 Pulse grenade |
| Signal | SF-09 Signal flare, LS-10 Light stick |
| Blade | TK-11 Throwing knife, TA-12 Throwing axe, TS-13 Throwing star |

They are display models, like the guns: shapes to look at, change and take apart. Nothing is thrown and nothing goes off.

## Pictures

| | |
|---|---|
| [![The AM-50 heavy rifle under pink and blue neon light](pictures/small/02-heavy-rifle-night-neon.jpg)](pictures/02-heavy-rifle-night-neon.png) | [![The EP-08 pulse grenade glowing under neon light](pictures/small/11-pulse-grenade-night-neon.jpg)](pictures/11-pulse-grenade-night-neon.png) |
| [![The PS-02 pistol taken apart, with its parts floating above the frame](pictures/small/09-pistol-field-strip.jpg)](pictures/09-pistol-field-strip.png) | [![The FR-01 frag grenade with a grooved body in golden hour light](pictures/small/16-frag-grenade-golden-hour.jpg)](pictures/16-frag-grenade-golden-hour.png) |
| [![Four throwables standing in a row on the bench: a frag grenade, a smoke grenade, a flashbang and a molotov](pictures/small/10-throwables-belt-golden-hour.jpg)](pictures/10-throwables-belt-golden-hour.png) | [![Four glowing throwables under neon light: a sticky grenade, a pulse grenade, a sound decoy and a light stick](pictures/small/15-glow-belt-night-neon.jpg)](pictures/15-glow-belt-night-neon.png) |
| [![The FI-04 molotov in clear glass with a red band](pictures/small/12-molotov-clear-glass-workshop.jpg)](pictures/12-molotov-clear-glass-workshop.png) | [![The ST-03 flashbang taken apart, with its parts floating one above the other](pictures/small/13-flashbang-taken-apart-studio.jpg)](pictures/13-flashbang-taken-apart-studio.png) |

The pictures on this page are smaller copies, so the page loads fast. Click one to open it at full size. All 16 full-size pictures are in the `pictures` folder. They are renders from the page itself, 2400 x 1350 pixels each.

## Run it

There is no build step. The page only needs a local web server, because browsers block its scripts when the file is opened directly.

In the project folder, run:

```
python -m http.server 8765
```

Then open `http://localhost:8765/Main.dc.html`. On macOS and Linux the command may be `python3`.

Use a recent desktop browser. The page was made and tested in a Chromium-based browser.

## How it is built

`Main.dc.html` is the page and its controls. The 3D work is in plain script files under `assets/`. A short loader at the top of `Main.dc.html` fetches them one after another, because a simple local server drops files when many are asked for at once. It asks again for any file that fails. The scripts run in this order:

- `8d8077a52ad58933647a2b2a6cfb51d9.js` is three.js (r159), the 3D library.
- `gs-tex.js` makes every texture in the browser: metal grain, wood, the cutting mat, printed text. There are no texture image files.
- `gs-geo.js` turns short lists of simple shapes (sizes in cm) into rounded, bevelled 3D parts.
- `gs-mat.js` holds the surface finishes (anodised aluminium, blued steel, polymer, walnut and more) with wear, scratches and dust, and the colour finishes. It also holds the see-through bottle glass and the parts that glow.
- `gs-fx.js` holds the camera effects: soft shadows, contact shading, depth of field, glow, film tone and grain.
- `gs-engine.js` is the scene: bench, back wall, tools, lights, the four lighting looks, camera, picking and the take-apart animation. It also stands the items on the belt in a row.
- `gs-armory.js` has the helpers, the attachments every gun shares (sights, muzzle devices, grips, lights), the classes and the list of guns and throwables.
- `gs-arm-*.js` are the guns and the throwables, one file per family. The throwables are in the last three: `gs-arm-throwables.js` (the grenades and the molotov), `gs-arm-gadgets.js` (decoy, pulse grenade, flare and light stick) and `gs-arm-blades.js` (knife, axe and star).

When the camera stops moving, the page keeps refining the still picture over 64 frames. That is where the soft shadows and the smooth edges come from.

The other files:

- `_runtime/` holds React and the small runtime that draws the page.
- `canvas.json` is the design canvas record. It has one artboard, which points at `Main.dc.html`.
- `pictures/` holds the full-size renders. `pictures/small/` holds smaller copies made for this page.

### The page layout

The page is a full-size 3D stage with two glass panels floating on top of it. Add-ons and the take-apart list are on the left. Finish, light, stats and the build sheet are on the right. The page tells the 3D scene how wide the panels are, and the scene keeps the gun in the free middle. In the Belt view the left panel holds the belt and the list of throwables you can add. Below about 1200 px the right panel moves under the stage. Below about 720 px everything becomes one column.

### Add a gun

Each gun is one `GS.ARMORY.add({ ... })` entry in a family file. The entry lists the gun's code, name, class, base stats, slots, field-strip order and parts. Each part is a list of shapes, so a new gun means one new entry. A new family file also needs its name in the loader's list at the top of `Main.dc.html`.

A throwable is the same kind of entry with the class `throw`. It also names its kind (Lethal, Tactical, Signal or Blade) and has a line on what it does.

## Credits and license

The code written for this project is under the MIT License. See `LICENSE`.

The folder also holds files by other authors: three.js and React, both under the MIT License, and the page runtime in `_runtime/support.js`, which came with the design export.
