# Roman Raw

**Explore the [Nancy Grace Roman Space Telescope](https://science.nasa.gov/mission/roman-space-telescope/)'s own data.**

See the sky with the telescope's own measurements. Your browser receives brightness values, not pictures, and draws them live.

- **Start**: a full-screen sky, five questions and thirteen stories
- **Lab**: seven places on the sky, and the filters they were seen through
- **Scan**: one day of the telescope's work
- **Detector**: the raw camera feed, cosmic rays included

It needs a computer screen. Phones show a message instead.

## Run it
You need Node 20.9 or newer.

```
npm ci
npm run build
npm run preview
```

Then open http://localhost:3000.

## Is it real?
Yes. Every value comes from [MAST](https://archive.stsci.edu/missions-and-data/roman), [NASA](https://www.nasa.gov/)'s public archive, and each screen links to the exact files behind it.

- **The colours are false.** Nearly all of this light is infrared, which eyes cannot see. Each filter is given a colour, blue for the shortest wavelength and red for the longest.
- **The normal view is smoothed**, and light too faint to tell from noise fades to black. "Show raw archive pixels" in the Lab turns that off.
- **The sky pictures are not raw camera data.** They start from the archive's calibrated, combined files. Only the Detector shows the camera's own readings.
- **The background glow of the sky is subtracted.** Overexposed star centres hold no measurement, so they are filled in from their edges. The site's About page lists every change we make.

Some comments in the code mention files in `data/*.py`, `docs/` or `checks/`. Those are working files and are not part of this repository.

## Credit
Data: [NASA](https://www.nasa.gov/), [STScI](https://www.stsci.edu/), [MAST](https://archive.stsci.edu/). The telescope's data are in the public domain ([MAST data use policy](https://archive.stsci.edu/publishing/data-use)). Not affiliated with [NASA](https://www.nasa.gov/).

Code: MIT. Typeface: Spline Sans Mono, SIL Open Font License.
