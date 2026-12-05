# Portfolio (sample content)

A static portfolio site with:

- an entry gate that unlocks audio,
- a navy satin WebGL background and a 3D pocket pet in the hero,
- a sticky "Selected work" rail with scrambled text,
- a horizontal timeline of 3D cartridges,
- a 3D macro-pad footer that types "LET'S TALK".

All UI sounds are synthesised with Web Audio, so there are no audio files.

There is no build step: plain HTML, CSS and ES modules. Three.js and Lenis load from jsDelivr.

## Run locally

```bash
python3 -m http.server 8765
# open http://localhost:8765
```

Opening `index.html` directly from the file system will not work, because ES modules and `fetch` need an HTTP server.

## Change the content

Everything lives in `js/data.js`:

- `person`: name, title, city, time zone, email, links
- `projects`: title, the lines used for the big title, summary, meta rows, cover image and CTAs
- `about` and `timeline`: the About copy and the five cartridges (colours included)

Covers are in `assets/covers/`. Any image works; the `object-fit: cover` crop handles the size.
The signature logo is `assets/signature.svg`. Use single-stroke paths so the "writing" animation works.

## Structure

```
index.html        home
case.html         case-study template (?p=<slug>)
css/style.css     tokens, layout, responsive rules
css/case.css      case-study styles
js/main.js        home: DOM, scroll, rail, footer, entry gate
js/text.js        scramble reveal + wdth-axis line fitting
js/sound.js       Web Audio synth + presets
js/silk.js        background shader
js/tama.js        hero 3D pet
js/timeline.js    About timeline (3D cartridges)
js/keyboard.js    footer 3D macro pad
js/case.js        case-study page
```

## Breakpoints

| Width | Layout |
| --- | --- |
| < 640 | phone: stacked hero, single-column work list, vertical timeline, simple contact |
| 640–1023 | tablet: two-column work grid |
| 1024–1279 | desktop chrome, 3D timeline + keyboard, work list with captions |
| ≥ 1280 | sticky work rail with 100vh covers |
| ≥ 1440 | rail text 16/24 |

Sizes are in vw/vh with caps, so the site scales to 4K and 5K displays. Large-screen rendering is capped (shader resolution and pixel ratio ≤ 2).

## Deploy (GitHub Pages)

Push to a GitHub repo, then go to Settings → Pages → Deploy from branch → `main` / root.

Fonts: TikTok Sans, Geist Mono and Departure Mono, all under the SIL Open Font License.
