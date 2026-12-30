import { OUTSIDE_LINKS } from '@/content/outsideLinks';
import { detectorSources, SCAN_SOURCES, skySources } from '@/archive';
import { DEEP_FIELD, PLACES } from '@/explorer/places';
import { useExplorer } from './ExplorerContext';
import LinkedText from './LinkedText';
import OutsideLink from './OutsideLink';
import SourceLinks from './SourceLinks';

/** Official places to go next, and every archive file this site uses. */
export default function ExploreFurther() {
  const { deepField, otherPlaces } = useExplorer();
  const sourceGroups = [
    ...Object.entries(PLACES).map(([placeId, { name }]) => ({
      name,
      sources: skySources(placeId === DEEP_FIELD ? deepField : otherPlaces[placeId]),
    })),
    { name: 'Scan', sources: SCAN_SOURCES },
    { name: 'Detector', sources: detectorSources(deepField) },
  ];

  return (
    <div id="explore-further" className="grid text-row">
      {OUTSIDE_LINKS.map(({ title, links }) => (
        <div key={title}>
          <h2>
            <LinkedText>{title}</LinkedText>
          </h2>
          <ul>
            {links.map(({ label, href }) => (
              <li key={href}>
                <OutsideLink href={href}>{label}</OutsideLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div>
        <h2>Every file we used</h2>
        <dl>
          {sourceGroups.map(({ name, sources }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                <SourceLinks sources={sources} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
