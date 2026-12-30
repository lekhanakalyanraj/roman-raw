// The stories. To add a sight, add an entry here, a preview picture in public/data/sights/<id>.webp,
// and its id to at least one question below.
//
// Each sight has:
//   name           short label for buttons
//   title, text    the story, in plain words
//   time           optional line about when the light set out
//   howWeKnow      where the facts come from
//   sources        pages or papers that state the facts we did not measure ourselves. Every distance, age and
//                  mass needs one. Leave it out only when everything comes from the archive's data
//
// and says what to show, either:
//   stage          'detector' or 'scan', for the two special views
// or a spot on the sky:
//   place          a key of PLACES in explorer/places.js
//   hunt           point at the first result of this hunt (a key of explorer.hunts in explorer/hunts.js), or
//   atKnownTarget  point at the place's known target. With neither, point at the middle.
//   viewWidth      how many Roman pixels fit in the view when the camera arrives
//   startWidth     the same, when the camera sets off (optional)
//   showRing       circle the object

export const SIGHTS = {
  orion: {
    name: 'Where stars are born',
    title: 'Stars are being born here',
    time: 'Light left here around the year 680',
    text: 'The heart of the Orion Nebula, a cloud of gas and dust about 1,350 light years away. On a clear night you can find it yourself: it is the fuzzy spot in Orion’s sword.',
    howWeKnow:
      'A light year is how far light travels in a year, so looking far away is looking back in time. The shortest wavelength is shown as blue, the middle one as green and the longest as red. In the brightest stars the camera had more light than it could count, so we fill those centres in from their edges. This is an early test picture, taken on 8 October 2026, before the telescope’s last focus adjustment, so newer ones should be sharper.',
    place: 'orion',
    atKnownTarget: true,
    startWidth: 700,
    viewWidth: 1900,
    sources: [
      { label: 'Distance, Menten and others 2007', href: 'https://arxiv.org/abs/0709.0485' },
      {
        label: 'Test pictures and focus dates, STScI',
        href: 'https://roman-docs.stsci.edu/roman-news-hub/roman-commissioning-datasets',
      },
    ],
  },
  centre: {
    name: 'Our galaxy’s black hole',
    title: 'The middle of our galaxy',
    time: 'Light left here about 26,000 years ago',
    text: 'Almost every dot is a star. Inside the white circle hides Sagittarius A*, a black hole as heavy as four million Suns. When this light set out, mammoths still walked the Earth.',
    howWeKnow:
      'Your eyes could never see this. Dust blocks ordinary light from the galaxy’s centre, but infrared slips through. The black hole gives off too little light to pick out here, so the circle marks its known position. These are early test pictures from 30 September and 12 October 2026. At least the red layer is from before the telescope’s last focus adjustment.',
    place: 'centre',
    atKnownTarget: true,
    startWidth: 1900,
    viewWidth: 520,
    sources: [
      {
        label: 'Distance and mass, NASA',
        href: 'https://www.nasa.gov/universe/nasa-animation-sizes-up-the-universes-biggest-black-holes/',
      },
      {
        label: 'Infrared and the galaxy’s centre, NASA',
        href: 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/what-is-the-center-of-our-galaxy-like/',
      },
      {
        label: 'Test pictures and focus dates, STScI',
        href: 'https://roman-docs.stsci.edu/roman-news-hub/roman-commissioning-datasets',
      },
    ],
  },
  m13: {
    name: 'A city of ancient stars',
    title: 'A city of ancient stars',
    time: 'Light left here roughly 24,000 years ago',
    text: 'This is M13, a ball of several hundred thousand stars, about 12 billion years old. In 1974 people beamed a radio message towards it. It has about 24,000 years still to go.',
    howWeKnow:
      'Bright stars show spikes. They are not real: light bends around the supports inside the telescope. These are test pictures. The red layer, from 2 October 2026, was taken before the telescope’s last focus adjustment, and the others in November.',
    place: 'm13',
    atKnownTarget: true,
    startWidth: 420,
    viewWidth: 1950,
    sources: [
      {
        label: 'Distance, Baumgardt and others',
        href: 'https://people.smp.uq.edu.au/HolgerBaumgardt/globular/fits/ngc6205.html',
      },
      { label: 'Age, VandenBerg and others 2013', href: 'https://arxiv.org/abs/1308.2257' },
      {
        label: 'Radio message and number of stars, SETI Institute',
        href: 'https://www.seti.org/research/seti-101/arecibo-message/',
      },
      {
        label: 'Test pictures and focus dates, STScI',
        href: 'https://roman-docs.stsci.edu/roman-news-hub/roman-commissioning-datasets',
      },
    ],
  },
  ngc1433: {
    name: 'Somebody else’s galaxy',
    title: 'A whole other galaxy',
    time: 'Light left here about 46 million years ago',
    text: 'The core of NGC 1433, a galaxy with billions of stars of its own. The bright ring around the middle is where new stars are forming.',
    howWeKnow:
      'From this far away, single stars mostly blur together into a glow. That is why a galaxy looks smooth, although it is made of billions of separate points.',
    place: 'ngc1433',
    atKnownTarget: true,
    startWidth: 1950,
    viewWidth: 1300,
    sources: [
      {
        label: 'Distance, NASA',
        href: 'https://science.nasa.gov/asset/webb/webb-and-hubbles-views-of-spiral-galaxy-ngc-1433',
      },
      { label: 'Star-forming ring, Maoz and others 1996', href: 'https://arxiv.org/abs/astro-ph/9604012' },
    ],
  },
  fornax: {
    name: 'A galaxy that ate another',
    title: 'This galaxy swallowed others',
    time: 'Light left here roughly 65 million years ago',
    text: 'The heart of Fornax A. The yellow smudges are clouds of dust, most likely left over from galaxies it pulled in and tore apart. The smooth glow is billions of stars, too far away to see one by one.',
    howWeKnow:
      'Astronomers think two spiral galaxies collided here a few billion years ago, partly because of the ages of its star clusters. Dust blocks the shortest wavelengths most. We show those as blue, so with less blue the dust looks yellow. The telescope looked for well over an hour in every filter, so this is far less noisy than our other pictures. NASA made one of the Nancy Grace Roman Space Telescope’s first public images from the same observing programme.',
    place: 'fornax',
    atKnownTarget: true,
    startWidth: 2900,
    viewWidth: 1100,
    sources: [
      { label: 'Distance, NASA', href: 'https://science.nasa.gov/mission/roman-space-telescope/first-images/' },
      { label: 'Age of the collision, Goudfrooij and others 2001', href: 'https://arxiv.org/abs/astro-ph/0010275' },
      { label: 'Dust, NASA', href: 'https://science.nasa.gov/asset/hubble/the-dusty-galaxy-ngc-1316/' },
    ],
  },
  abell: {
    name: 'A crowd of galaxies',
    title: 'Hundreds of galaxies, held together',
    time: 'Light left here about 800 million years ago',
    text: 'The big, smooth galaxies most likely belong to one family, the cluster Abell 3128. Gravity keeps a few hundred of them together, and this is one part of it. Most of the small dots are galaxies too, much farther away. When this light set out, there were no trees, no fish and no dinosaurs on Earth.',
    howWeKnow:
      'The bright points with long spikes are stars in our own galaxy, far in front. The spikes come from the telescope. NASA gives the distance as about 800 million light years. The telescope looked at this spot for about 35 minutes or more in every filter. NASA made one of the Nancy Grace Roman Space Telescope’s first public images from the same observing programme.',
    place: 'abell',
    startWidth: 900,
    viewWidth: 2050,
    sources: [
      {
        label: 'Distance and size, NASA',
        href: 'https://science.nasa.gov/missions/roman-space-telescope/nasas-roman-reveals-cosmic-confetti-sprinkled-in-distant-galaxy-cluster/',
      },
    ],
  },
  sand: {
    name: 'A grain of sand of sky',
    title: 'Hold a grain of sand at arm’s length',
    text: 'It would cover about this much of the sky. A patch that looks empty to you holds more than 5,000 objects that the Nancy Grace Roman Space Telescope could detect. Most of the smudges are entire galaxies.',
    howWeKnow:
      'The MAST archive’s software listed 5,621 objects in this one tile, and marks 4,074 of them as wider than a single point of light. The tile is 4.6 arcminutes across, close to a one millimetre grain held 70 centimetres away.',
    place: 'patch',
    viewWidth: 5200,
  },
  lens: {
    name: 'Light bent by gravity',
    title: 'Gravity is bending this light',
    time: 'Light left the arc probably more than 9 billion years ago',
    text: 'See the curved arc? It is one distant galaxy, stretched out of shape. The group in front is so heavy that it warps space, and the light follows the curve. When that light set out, the Sun and the Earth did not exist.',
    howWeKnow:
      'Astronomers measured the distances by splitting the light into colours. The orange group’s light took about 6 billion years to reach us. The arc is behind it, so its light is older still: two measurements point to about 9.6 billion years, but the team behind the newer one is not certain of it. Either way it is older than the Earth, which is about 4.5 billion years old. We worked out the years from the published redshifts.',
    place: 'patch',
    hunt: 'lens',
    startWidth: 2600,
    viewWidth: 330,
    sources: [
      { label: 'Both distances, Jaelani and others 2020', href: 'https://arxiv.org/abs/2002.01611' },
      { label: 'Newer measurement and its doubt, He and others 2026', href: 'https://arxiv.org/abs/2509.03858' },
      { label: 'Age of the Earth, NASA', href: 'https://science.nasa.gov/earth/facts/' },
    ],
  },
  red: {
    name: 'A galaxy you could not see',
    title: 'A galaxy hiding from your eyes',
    text: 'This one is dozens of times brighter in the Nancy Grace Roman Space Telescope’s longest infrared filter than in its shortest. In light we can see, it could be close to invisible.',
    howWeKnow:
      'We sorted every object by the MAST archive’s brightness in each filter, then measured this one again ourselves from the picture and got about 35 times. Its light in the shortest filter is very faint, so that number is rough. Dust, old stars or great distance can each make a galaxy this red. We do not know which it is here.',
    place: 'patch',
    hunt: 'reddest',
    startWidth: 900,
    viewWidth: 170,
    showRing: true,
  },
  dark: {
    name: 'The one that vanishes',
    title: 'Now you see it, now you don’t',
    text: 'This object shows up in three of the Nancy Grace Roman Space Telescope’s filters and is missing from the fourth. Some things that do this are extremely far away. Others are just faint or dusty. Nobody has told us which this is.',
    howWeKnow:
      'The MAST archive lists no brightness for it at 1.06 microns, and our own check of the pixels found no clear light there. Open the lab and press “Only this” under F106 to watch it disappear.',
    place: 'patch',
    hunt: 'missingInBluest',
    startWidth: 900,
    viewWidth: 170,
    showRing: true,
  },
  giant: {
    name: 'The biggest galaxy here',
    title: 'The biggest thing in this patch',
    text: 'Out of thousands of objects in this patch, the MAST archive measured this one as the largest. Look around its edges: many of the tiny smudges are galaxies too, most of them probably much farther away.',
    howWeKnow:
      'We ranked every extended object by its measured size on the sky. Something can look big because it is close, because it is truly large, or both.',
    place: 'patch',
    hunt: 'biggest',
    startWidth: 2200,
    viewWidth: 420,
  },
  hit: {
    name: 'Something hit the camera',
    title: 'Something just hit the camera',
    text: 'This is the raw feed, before anyone cleans it. The circled dot is not a star. It is almost certainly a cosmic ray: a tiny particle, moving at nearly the speed of light, that struck the Nancy Grace Roman Space Telescope’s detector.',
    howWeKnow:
      'The Nancy Grace Roman Space Telescope reads its camera again and again during each picture. A star adds light steadily. This pixel stayed flat, jumped once, and went flat again. Software uses the same clue to remove these hits.',
    stage: 'detector',
    sources: [
      {
        label: 'How software finds cosmic rays, STScI',
        href: 'https://roman-docs.stsci.edu/data-handbook-home/roman-data-pipelines/exposure-level-pipeline',
      },
    ],
  },
  day: {
    name: 'One day of work',
    title: 'All this took one day',
    text: 'On Christmas Day 2026, the Nancy Grace Roman Space Telescope photographed all of this in about nine hours. The little white square is the grain of sand. The circle at the top right is the size of the full Moon.',
    howWeKnow:
      'Each group of 18 squares is one picture, about five minutes long. We placed all 1,728 squares using the positions in the MAST archive. The telescope’s mirror is the same size as the Hubble Space Telescope’s, but each picture covers an area at least 100 times larger.',
    stage: 'scan',
    sources: [
      {
        label: 'Mirror and field of view, NASA',
        href: 'https://science.nasa.gov/mission/roman-space-telescope/frequently-asked-questions/',
      },
    ],
  },
};

/** Questions string sights together, in this order. */
export const QUESTIONS = [
  {
    text: 'How far back can we see?',
    hint: 'From the year 680 to before the Earth existed',
    sights: ['orion', 'm13', 'centre', 'fornax', 'abell', 'lens'],
  },
  {
    text: 'What is the strangest thing out there?',
    hint: 'Bent light, and an object that vanishes',
    sights: ['lens', 'fornax', 'dark', 'hit', 'centre'],
  },
  {
    text: 'What can’t my eyes see?',
    hint: 'Things that only show up in infrared',
    sights: ['red', 'centre', 'dark', 'sand'],
  },
  {
    text: 'How small are we?',
    hint: 'A grain of sand, and thousands of galaxies',
    sights: ['sand', 'giant', 'ngc1433', 'abell', 'day'],
  },
  {
    text: 'How does the telescope work?',
    hint: 'The raw camera feed, before clean-up',
    sights: ['hit', 'day', 'm13', 'orion'],
  },
];
