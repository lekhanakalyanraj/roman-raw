# Roman Raw

**Explore the [Nancy Grace Roman Space Telescope](https://science.nasa.gov/mission/roman-space-telescope/)'s own data, in your browser.**

### [Open the live site](https://roman-raw.lekhanaclicks.workers.dev)

New space telescope data is public, but it arrives as large science files that most people will never open. Roman Raw turns it into a sky anyone can wander through. The browser receives brightness measurements, not pictures, and draws them live on the graphics card.

- **Start**: a full-screen sky, five questions and eighteen stories, each with sources, its flaws and something to try
- **Lab**: twelve places to zoom into, with a mixer for the infrared filters
- **Scan**: a replay of 96 exposures from one day of the telescope's work
- **Detector**: the camera's own readings, before any cleaning

It is made for computer screens. Phones show a message instead.

| <a href="https://roman-raw.lekhanaclicks.workers.dev/#lens"><img src="public/data/sights/large/lens.webp" width="380" alt="A group of galaxies bending the light of one far behind it into an arc"></a> | <a href="https://roman-raw.lekhanaclicks.workers.dev/#orion"><img src="public/data/sights/large/orion.webp" width="380" alt="Bright young stars in blue clouds of gas at the heart of the Orion Nebula"></a> |
|---|---|
| <sub>**Figure 1. Gravity bending light.** A group of galaxies bends the light of one far behind it into an arc. False colour, from infrared filters [F106](https://mast.stsci.edu/search/ui/#/roman_wfi/results?dataset_id=r01400_p_v01073001002017_035m03x31y41_f106&useStore=false), [F129](https://mast.stsci.edu/search/ui/#/roman_wfi/results?dataset_id=r01400_p_v01073001001016_035m03x31y41_f129&useStore=false), [F146](https://mast.stsci.edu/search/ui/#/roman_wfi/results?dataset_id=r01400_p_v01061001002018_035m03x31y41_f146&useStore=false) and [F213](https://mast.stsci.edu/search/ui/#/roman_wfi/results?dataset_id=r01400_p_v01076001001016_035m03x31y41_f213&useStore=false), 23 to 27 December 2026.<br>Courtesy of [NASA](https://www.nasa.gov/), [STScI](https://www.stsci.edu/) and [MAST](https://archive.stsci.edu/missions-and-data/roman). Image processing: Lekhana, Roman Raw.</sub> | <sub>**Figure 2. The heart of the Orion Nebula.** Stars are being born in this cloud of gas and dust, about [1,350 light years](https://arxiv.org/abs/0709.0485) away. False colour, from infrared filters [F106](https://mast.stsci.edu/search/ui/#/roman_wfi/results?dataset_id=r01083_p_v03005001003002_083m06x40y57_f106&useStore=false), [F158](https://mast.stsci.edu/search/ui/#/roman_wfi/results?dataset_id=r01083_p_v03005001004007_083m06x40y57_f158&useStore=false) and [F213](https://mast.stsci.edu/search/ui/#/roman_wfi/results?dataset_id=r01083_p_v03005001001002_083m06x40y57_f213&useStore=false), 8 October 2026. An early test picture, taken before the telescope's last focus adjustment.<br>Courtesy of [NASA](https://www.nasa.gov/), [STScI](https://www.stsci.edu/) and [MAST](https://archive.stsci.edu/missions-and-data/roman). Image processing: Lekhana, Roman Raw.</sub> |

## Engineering highlights

| Problem | What I built |
|---|---|
| Zooming through 284 million measurements without waiting | Tiles at several levels of sharpness, like an online map. Three web workers fetch and unpack them, so movement never waits |
| Showing data, not a finished photo | A WebGL 2 shader reads 16-bit brightness values and does the colour, contrast and noise smoothing live, so every slider responds at once |
| Seams, broken pixels and overexposed stars | Tiles share borders with their neighbours. Broken pixels are skipped and star centres are filled in, and the Lab can switch that off |
| A slow first visit to Scan | I traced it to hidden downloads competing for the connection, then paused them. The first picture went from 2 to 6 seconds, sometimes much longer, to about 2 |
| Running safely and for free | A static site with no server, database, accounts or tracking. The build writes a strict Content Security Policy that allows each inline script by its hash |
| Being trustworthy | Distances, ages and masses link to published sources, uncertain ones say so, and every screen links to the archive files behind it |

**Built with:** JavaScript, React 19, Next.js 16 (static export), WebGL 2 and GLSL, Web Workers, Python and NumPy for preparing the data, Cloudflare Workers for hosting.

**Tested with:** 19 drawing tests that compare rendered pixels with known answers, plus scans for secrets, unsafe code and vulnerable packages. I run these on my computer before each release.

**In progress:** a daily Python job that finds new observations, picks promising objects, drafts captions from measured facts and checks them. It never publishes: a person approves everything. It is a working prototype and is not running on the live site.

## How it fits together

```
MAST, NASA's public archive
   │   Python: download, measure, cut into tiles
   ▼
public/data/      brightness values, object lists, previews
   │   fetched and unpacked by web workers
   ▼
src/sky/          draws the values with WebGL 2
src/explorer/     what you can do: travel, zoom, search, open a story (no React)
src/views/        draws the Scan and Detector screens
src/components/   what you see: panels, buttons, pages (React)
src/content/      every story, question and source
```

Good places to start reading: [`SkyViewer.js`](src/sky/SkyViewer.js) (tiles and camera), [`shaders.js`](src/sky/shaders.js) (brightness to colour), [`createExplorer.js`](src/explorer/createExplorer.js) (state and actions) and [`write_headers.mjs`](build-steps/write_headers.mjs) (security headers).

## Run it

You need Node 20.9 or newer, and Python 3 for the preview server.

```bash
npm ci
npm run build
npm run preview
```

Then open http://localhost:3000.

This repository holds what the live site needs. The data scripts, tests and daily job are kept separately, so `npm run lint` and the `check:` commands do not work here.

## Is it real?

Yes. The measurements come from [MAST](https://archive.stsci.edu/missions-and-data/roman), [NASA](https://www.nasa.gov/)'s public archive.

- **The colours are false.** Nearly all of this light is infrared, which eyes cannot see. The shortest wavelength is shown blue and the longest red.
- **The sky pictures are not raw camera data.** They start from the archive's calibrated, combined files. Only the Detector shows the camera's own readings.
- **They are processed.** The background glow is subtracted, noise is smoothed and overexposed star centres are filled in from their edges. The site's [About page](https://roman-raw.lekhanaclicks.workers.dev/#about) lists every change.

No astronomer has reviewed the site yet. If you spot a mistake, please open an issue.

## Who made it

I'm **Lekhana**, an AI full-stack engineer in Sydney. I designed and built Roman Raw in an evening and a morning, working with an AI coding agent, after a post about the telescope's new data made me curious.

[Portfolio](https://www.lekhanakraj.com/) · [GitHub](https://github.com/lekhanakalyanraj)

## Credit

Data: [NASA](https://www.nasa.gov/), [STScI](https://www.stsci.edu/), [MAST](https://archive.stsci.edu/). The telescope's data are in the public domain ([MAST data use policy](https://archive.stsci.edu/publishing/data-use)). Not affiliated with [NASA](https://www.nasa.gov/).

Code: [MIT](LICENSE). Typeface: Spline Sans Mono, SIL Open Font License.
