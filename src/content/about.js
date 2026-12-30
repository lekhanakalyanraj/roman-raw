// The words on the About page. Sources named here become links, see sourceNames.js.
export const ABOUT_FACTS = [
  {
    title: 'What it is',
    text: 'A place to explore a new space telescope’s measurements, not finished photos. Your browser draws the sky as you move through it. The colours are false colour.',
  },
  {
    title: 'Where the data comes from',
    text: 'NASA’s Nancy Grace Roman Space Telescope took it. The Space Telescope Science Institute shares it with everyone through the MAST archive. We name the files we use and link to them.',
  },
  {
    title: 'Is it really raw?',
    text: 'The Detector is: it shows the camera’s own readings, before any cleaning. The sky pictures are not. They start from files that were already calibrated and combined from several exposures before they reached the MAST archive. We work from the brightness values in those files, not from finished photos.',
  },
  {
    title: 'How we make these pictures',
    text: 'Between the archive’s numbers and your screen, we change the sky pictures in these ways:',
    steps: [
      'We subtract the background glow of the sky. Very wide, faint glows can go with it.',
      'We skip single broken pixels, and fill overexposed star centres in from their edges.',
      'We smooth away noise. Light too faint to tell from noise fades to black.',
      'We give each filter a colour, balance the colours and tone them down a little.',
      'We lift faint light more than bright light, so both show. Twice as bright on screen is not twice the light.',
    ],
    after:
      'To see it with less done to it, open the Lab and tick “Show raw archive pixels”. That turns off the smoothing, the fading and the filling in. The background is still subtracted, and the colours are still false.',
  },
  {
    title: 'Where the facts come from',
    text: 'Distances, ages and masses in the stories come from published research or from NASA. Open “How do we know?” in any story for the links. Where astronomers are not sure, we say so. No astronomer has reviewed this site yet.',
  },
  {
    title: 'Who is behind it',
    text: 'This is an independent project, made out of curiosity. It is not affiliated with NASA. There are no accounts and no tracking.',
  },
];
