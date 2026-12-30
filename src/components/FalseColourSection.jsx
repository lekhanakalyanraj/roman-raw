import { FILTERS } from '@/filters';
import { WhatFalseColourIs, WhyRedDots } from './FalseColourStory';
import LinkedText from './LinkedText';

const PICTURES = [
  { file: 'f106', name: 'Shortest, shown blue', detail: `${FILTERS.f106.microns} microns` },
  { file: 'f129', name: 'Middle, shown green', detail: `${FILTERS.f129.microns} microns` },
  { file: 'f213', name: 'Longest, shown red', detail: `${FILTERS.f213.microns} microns` },
  { file: 'together', name: 'All three together', detail: 'What you see on this site' },
];

export default function FalseColourSection() {
  return (
    <section id="false-colour" className="page-section inverted">
      <h2>False colour</h2>
      <p className="statement">
        <LinkedText>
          These are not real colours. The Nancy Grace Roman Space Telescope sees light that your eyes cannot.
        </LinkedText>
      </p>
      <div id="filter-pictures" className="grid">
        {PICTURES.map(({ file, name, detail }) => (
          <figure key={file}>
            <img src={`/data/filters/${file}.webp`} alt={`The same group of galaxies. ${name}.`} loading="lazy" />
            <figcaption>
              <b>{name}</b>
              <span>{detail}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="grid text-row">
        <h3>What you are looking at</h3>
        <div className="reading-text">
          <WhatFalseColourIs />
        </div>
      </div>
      <div className="grid text-row">
        <h3>Why so many red dots?</h3>
        <div className="reading-text">
          <WhyRedDots />
        </div>
      </div>
    </section>
  );
}
