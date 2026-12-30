// The stories. To add a sight, add an entry here, a preview picture in public/data/sights/<id>.webp,
// and its id to at least one question below.
//
// Each sight has:
//   name           short label for buttons
//   title, text    the story, in plain words
//   time           optional line about when the light set out
//   tryThis        one thing the visitor can do here. Button names must match the ones on screen
//   howWeKnow      where the facts come from
//   flaws          what is wrong with the picture: early test data, telescope effects, what our drawing changes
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
    tryThis:
      'Open this in the lab. Press “Only this” under F106, then under F213. Longer wavelengths get through more of the dust.',
    howWeKnow:
      'A light year is how far light travels in a year, so looking far away is looking back in time. The distance comes from measuring how the nebula’s stars seem to shift as the Earth goes round the Sun.',
    flaws:
      'In the brightest stars the camera had more light than it could count, so we fill those centres in from their edges. This is an early test picture, taken on 8 October 2026, before the telescope’s last focus adjustment, so newer ones should be sharper.',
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
  cliffs: {
    name: 'Cliffs made of gas',
    title: 'Cliffs seven light years high',
    time: 'Light left here roughly 7,600 years ago',
    text: 'This is the edge of a bubble in the Carina Nebula. Giant young stars, off to the left, blast the gas with radiation and wind, and the glowing ridge is where it is still holding on. The tallest peaks stand about seven light years high.',
    tryThis:
      'Open this in the lab. Press “Only this” under F062, then under F213. Stars hidden inside the wall come into view.',
    howWeKnow:
      'The distance and the height come from NASA, which photographed the same ridge with the James Webb Space Telescope and called it the Cosmic Cliffs. The Nancy Grace Roman Space Telescope made one of its first public images from the same observing programme as ours. The bubble is called Gum 31.',
    flaws:
      'Glowing gas floods the blue layer and hides the wall, so we turned the blue down to about a third. That was our choice, not a measurement. The picture is two archive files joined together. The spikes on the bright stars come from the telescope.',
    place: 'cliffs',
    atKnownTarget: true,
    startWidth: 1100,
    viewWidth: 2900,
    sources: [
      {
        label: 'Distance, height and what carves it, NASA',
        href: 'https://science.nasa.gov/missions/webb/nasas-webb-reveals-cosmic-cliffs-glittering-landscape-of-star-birth/',
      },
      {
        label: 'The bubble Gum 31, NASA',
        href: 'https://science.nasa.gov/missions/roman-space-telescope/nasas-roman-sees-stellar-melting-pot-in-carina-nebula-complex',
      },
    ],
  },
  centre: {
    name: 'Our galaxy’s black hole',
    title: 'The middle of our galaxy',
    time: 'Light left here about 26,000 years ago',
    text: 'Almost every dot is a star. Inside the white circle hides Sagittarius A*, a black hole as heavy as four million Suns. When this light set out, mammoths still walked the Earth.',
    tryThis:
      'Open this in the lab. Press “Only this” under F106, then under F213, and watch stars appear from behind the dust.',
    howWeKnow:
      'Your eyes could never see this. Dust blocks ordinary light from the galaxy’s centre, but infrared slips through. The black hole gives off too little light to pick out here, so the circle marks its known position.',
    flaws:
      'These are early test pictures from 30 September and 12 October 2026. At least the red layer is from before the telescope’s last focus adjustment.',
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
  arches: {
    name: 'A crowd of young giants',
    title: 'Young stars, packed tight',
    time: 'Light left here roughly 27,000 years ago',
    text: 'The Arches cluster lies near the centre of our galaxy, and it is one of the most crowded groups of stars in the Milky Way. It holds as much matter as about 10,000 Suns. Its stars are only two or three million years old. Our Sun is more than a thousand times older.',
    tryThis:
      'Open this in the lab. Press “Only this” under F106, then under F213. The biggest star nearly vanishes, and the cluster lights up.',
    howWeKnow:
      'Astronomers get the mass from how fast the stars move. They get the age from the cluster’s hottest stars, because the biggest ones burn out first.',
    flaws:
      'The blue and green layers were taken in October 2026. The red one is older, from before the telescope’s last focus adjustment, so its stars look a little softer.',
    place: 'arches',
    atKnownTarget: true,
    startWidth: 1900,
    viewWidth: 620,
    sources: [
      { label: 'Age and crowding, Clark and others 2018', href: 'https://arxiv.org/abs/1803.09567' },
      { label: 'Distance and mass, Clarkson and others 2011', href: 'https://arxiv.org/abs/1112.5458' },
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
    tryThis:
      'Zoom in on a bright star until you can see its spikes. Every bright star has them at the same angles, which gives away that the telescope made them.',
    howWeKnow:
      'Astronomers get the age by comparing the colours and brightness of the stars with models of how stars grow old.',
    flaws:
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
  ngc1916: {
    name: 'A star city next door',
    title: 'A ball of stars in another galaxy',
    time: 'Light left here roughly 162,000 years ago',
    text: 'NGC 1916 is a tight ball of ancient stars, like M13. But this one belongs to the Large Magellanic Cloud, a small galaxy beside our own. When this light set out, people were already cooking shellfish.',
    tryThis: 'Zoom in on the edge of the ball. Most of the loose stars around it belong to that other galaxy too.',
    howWeKnow:
      'The distance is that of the Large Magellanic Cloud, measured with pairs of stars that pass in front of each other. The oldest signs we have of people cooking shellfish are about 164,000 years old.',
    flaws: 'In the crowded middle, the stars are too close together to tell apart, so they melt into one glow.',
    place: 'ngc1916',
    atKnownTarget: true,
    startWidth: 1900,
    viewWidth: 850,
    sources: [
      { label: 'Distance, Pietrzyński and others 2019', href: 'https://arxiv.org/abs/1903.08096' },
      { label: 'An old cluster, Olsen and others 1998', href: 'https://arxiv.org/abs/astro-ph/9806023' },
      {
        label: 'Shellfish, Smithsonian',
        href: 'https://humanorigins.si.edu/evidence/human-fossils/species/homo-sapiens',
      },
    ],
  },
  ngc300: {
    name: 'A galaxy, star by star',
    title: 'Almost every speck is a star in another galaxy',
    time: 'Light left here roughly 6 million years ago',
    text: 'NGC 300 is a spiral galaxy, close enough for the telescope to pick out its brightest stars one by one. When this light set out, some of the earliest known members of the human family lived in Africa.',
    tryThis: 'Zoom in anywhere in the glow. It breaks up into separate stars.',
    howWeKnow:
      'Some stars get brighter and dimmer in a steady rhythm, and the rhythm gives away how bright they really are. Comparing that with how bright they look gives the distance. We worked out the light years from the published number.',
    flaws:
      'The few big stars with spikes are in our own galaxy, far in front. Only the brightest stars show up separately. The smooth glow between them is millions of fainter ones. We joined two archive files to make this.',
    place: 'ngc300',
    atKnownTarget: true,
    startWidth: 380,
    viewWidth: 2700,
    sources: [
      { label: 'Distance, Gieren and others 2005', href: 'https://arxiv.org/abs/astro-ph/0503626' },
      { label: 'A spiral galaxy, ESO', href: 'https://www.eso.org/public/images/eso1037a/' },
      {
        label: 'The human family, Smithsonian',
        href: 'https://humanorigins.si.edu/evidence/human-fossils/species/sahelanthropus-tchadensis',
      },
    ],
  },
  ngc1433: {
    name: 'Somebody else’s galaxy',
    title: 'A whole other galaxy',
    time: 'Light left here about 46 million years ago',
    text: 'The core of NGC 1433, a galaxy with billions of stars of its own. The bright ring around the middle is where new stars are forming.',
    tryThis:
      'Open this in the lab. Press “Only this” under F106, then under F213. The dark lanes are dust, and they fade at the longer wavelength.',
    howWeKnow:
      'From this far away, single stars mostly blur together into a glow. That is why a galaxy looks smooth, although it is made of billions of separate points.',
    flaws:
      'The galaxy sits on the edge of an archive file, so this is two files joined together. We matched their background brightness where they overlap.',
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
    tryThis: 'Open this in the lab. Press “Only this” under F062, then under F213. The dust clouds almost disappear.',
    howWeKnow:
      'Astronomers think two spiral galaxies collided here a few billion years ago, partly because of the ages of its star clusters. NASA made one of the Nancy Grace Roman Space Telescope’s first public images from the same observing programme.',
    flaws:
      'The dust is not really yellow. It blocks the shortest wavelengths most, and we show those as blue, so with less blue it looks yellow. The galaxy’s faint outer glow reaches past the edge of this picture, and some of it is lost when we subtract the background.',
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
  ngc1317: {
    name: 'The quiet neighbour',
    title: 'The neighbour that kept its shape',
    time: 'Light left here roughly 65 million years ago',
    text: 'NGC 1317 is the spiral galaxy next to Fornax A. Its big neighbour is a wreck of old collisions, but this one still has a neat ring around its core, where new stars are forming.',
    tryThis:
      'Open this in the lab and slide “Reveal faint light” up. The galaxy is much bigger than its bright middle.',
    howWeKnow:
      'NASA gives one distance for the pair, about 65 million light years, and describes the ring. Both galaxies are in the same observing programme as one of the Nancy Grace Roman Space Telescope’s first public images.',
    flaws:
      'We joined two archive files to make this. The galaxy’s faint outer glow reaches a long way, and some of it is lost when we subtract the background.',
    place: 'ngc1317',
    atKnownTarget: true,
    startWidth: 2300,
    viewWidth: 1000,
    sources: [
      {
        label: 'Distance, ring and neighbour, NASA',
        href: 'https://science.nasa.gov/missions/roman-space-telescope/in-single-new-image-nasas-roman-captures-galaxy-in-flux',
      },
    ],
  },
  abell: {
    name: 'A crowd of galaxies',
    title: 'Hundreds of galaxies, held together',
    time: 'Light left here about 800 million years ago',
    text: 'The big, smooth galaxies most likely belong to one family, the cluster Abell 3128. Gravity keeps a few hundred of them together, and this is one part of it. Most of the small dots are galaxies too, much farther away. When this light set out, there were no trees, no fish and no dinosaurs on Earth.',
    tryThis:
      'Tell the stars from the galaxies. Bright points with spikes are stars. Bright smudges without spikes are galaxies.',
    howWeKnow:
      'NASA gives the distance as about 800 million light years. The telescope looked at this spot for about 35 minutes or more in every filter. NASA made one of the Nancy Grace Roman Space Telescope’s first public images from the same observing programme.',
    flaws:
      'The bright points with long spikes are stars in our own galaxy, far in front. The spikes come from the telescope. We subtract the background glow, and very wide, faint light between the galaxies can go with it.',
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
    tryThis: 'Open this in the lab and click any smudge. You will see what the MAST archive measured for it.',
    howWeKnow:
      'The MAST archive’s software listed 5,621 objects in this one tile, and marks 4,074 of them as wider than a single point of light. The tile is 4.6 arcminutes across, close to a one millimetre grain held 70 centimetres away.',
    flaws:
      'Software did the counting, and it makes mistakes. It can list part of a star’s spike as an object of its own.',
    place: 'patch',
    viewWidth: 5200,
  },
  lens: {
    name: 'Light bent by gravity',
    title: 'Gravity is bending this light',
    time: 'Light left the arc probably more than 9 billion years ago',
    text: 'See the curved arc? It is one distant galaxy, stretched out of shape. The group in front is so heavy that it warps space, and the light follows the curve. When that light set out, the Sun and the Earth did not exist.',
    tryThis: 'Open this in the lab and tick “Show raw archive pixels”. That is the arc before we smooth it.',
    howWeKnow:
      'Astronomers measured the distances by splitting the light into colours. The orange group’s light took about 6 billion years to reach us. The arc is behind it, so its light is older still: two measurements point to about 9.6 billion years, but the team behind the newer one is not certain of it. Either way it is older than the Earth, which is about 4.5 billion years old. We worked out the years from the published redshifts.',
    flaws: 'We smooth the picture a little to hide noise, and that softens the arc too.',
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
    tryThis:
      'Open this in the lab. Press “Only this” under F106, then under F213. It goes from almost nothing to bright.',
    howWeKnow:
      'We sorted every object by the MAST archive’s brightness in each filter, then measured this one again ourselves from the picture and got about 35 times. Dust, old stars or great distance can each make a galaxy this red. We do not know which it is here.',
    flaws: 'Its light in the shortest filter is very faint, so “35 times” is rough.',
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
    tryThis: 'Open this in the lab. Press “Only this” under F129, then under F106, and watch it disappear.',
    howWeKnow:
      'The MAST archive lists no brightness for it at 1.06 microns, and our own check of the pixels found no clear light there.',
    flaws: 'Missing does not mean there is no light at all. It may only be too faint to tell from noise.',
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
    tryThis: 'Open this in the lab and click the tiny smudges around it. Compare their sizes with this one.',
    howWeKnow:
      'We ranked every extended object by its measured size on the sky. Something can look big because it is close, because it is truly large, or both.',
    flaws:
      'A galaxy has no sharp edge. It fades out slowly, so its size depends on where the software decides to stop.',
    place: 'patch',
    hunt: 'biggest',
    startWidth: 2200,
    viewWidth: 420,
  },
  hit: {
    name: 'Something hit the camera',
    title: 'Something just hit the camera',
    text: 'This is the raw feed, before anyone cleans it. The circled dot is not a star. It is almost certainly a cosmic ray: a tiny particle, moving at nearly the speed of light, that struck the Nancy Grace Roman Space Telescope’s detector.',
    tryThis: 'Open this in the lab and press “Next cosmic ray”. Each one makes the same sudden step in the chart.',
    howWeKnow:
      'The Nancy Grace Roman Space Telescope reads its camera again and again during each picture. A star adds light steadily. This pixel stayed flat, jumped once, and went flat again. Software uses the same clue to remove these hits.',
    flaws: 'Nobody can go back and check a single hit, so “almost certainly” is as sure as we can be.',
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
    tryThis: 'Open this in the lab and drag the slider to fly through the nine hours yourself.',
    howWeKnow:
      'Each group of 18 squares is one picture, about five minutes long. We placed all 1,728 squares using the positions in the MAST archive. The telescope’s mirror is the same size as the Hubble Space Telescope’s, but each picture covers an area at least 100 times larger.',
    flaws: 'These are the MAST archive’s small previews, in one filter. The full pictures are far sharper.',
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
    sights: ['orion', 'cliffs', 'm13', 'ngc1916', 'ngc300', 'fornax', 'abell', 'lens'],
  },
  {
    text: 'What is the strangest thing out there?',
    hint: 'Bent light, and an object that vanishes',
    sights: ['lens', 'cliffs', 'fornax', 'dark', 'hit', 'centre'],
  },
  {
    text: 'What can’t my eyes see?',
    hint: 'Things that only show up in infrared',
    sights: ['red', 'centre', 'arches', 'dark', 'sand'],
  },
  {
    text: 'How small are we?',
    hint: 'A grain of sand, and thousands of galaxies',
    sights: ['sand', 'ngc300', 'giant', 'ngc1433', 'ngc1317', 'abell', 'day'],
  },
  {
    text: 'How does the telescope work?',
    hint: 'The raw camera feed, before clean-up',
    sights: ['hit', 'day', 'm13', 'orion'],
  },
];
