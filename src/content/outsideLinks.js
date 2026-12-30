// Where to go next, outside this site. All official pages from NASA or the Space Telescope Science Institute.
const NASA = 'https://science.nasa.gov/mission/roman-space-telescope';
const ROMAN_DOCS = 'https://roman-docs.stsci.edu';

export const OUTSIDE_LINKS = [
  {
    title: 'Explore NASA',
    links: [
      { label: 'The Nancy Grace Roman Space Telescope', href: `${NASA}/` },
      { label: 'Who was Nancy Grace Roman?', href: `${NASA}/who-is-nancy-grace-roman/` },
      { label: 'Explore the telescope', href: `${NASA}/explore-roman/` },
      { label: 'The camera', href: `${NASA}/wide-field-instrument/` },
      { label: 'Pictures', href: `${NASA}/images/` },
      { label: 'Videos', href: `${NASA}/videos/` },
      { label: 'Mission blog', href: 'https://science.nasa.gov/blogs/roman/' },
    ],
  },
  {
    title: 'Get the data yourself',
    links: [
      { label: 'Search the telescope’s data in MAST', href: 'https://mast.stsci.edu/search/ui/#/roman_wfi' },
      { label: 'About the MAST archive', href: 'https://archive.stsci.edu/missions-and-data/roman' },
      { label: 'How to get data', href: `${ROMAN_DOCS}/roman-news-hub/roman-data-access-faq` },
      { label: 'The early test pictures', href: `${ROMAN_DOCS}/roman-news-hub/roman-commissioning-datasets` },
      { label: 'Known problems in the data', href: `${ROMAN_DOCS}/roman-news-hub/known-issues` },
      { label: 'The telescope’s handbook, from STScI', href: `${ROMAN_DOCS}/` },
    ],
  },
];
