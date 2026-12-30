import { magnitude } from '@/explorer/catalogue';
import { DEEP_FIELD_FILTERS, FILTERS } from '@/filters';
import BrightnessChart from './BrightnessChart';
import { useExplorer, useExplorerState } from './ExplorerContext';
import LinkedText from './LinkedText';
import OutsideLink from './OutsideLink';

/** Describes the object you tapped. */
export default function ObjectCard() {
  const explorer = useExplorer();
  const object = useExplorerState(state => state.selectedObject);

  const measured = DEEP_FIELD_FILTERS.filter(filter => magnitude(object, filter) !== null);
  const magnitudes = Object.fromEntries(measured.map(filter => [filter, magnitude(object, filter)]));
  const hasOwnPosition = object.ra != null && !object.title;
  const [ra, dec] = hasOwnPosition ? [object.ra, object.dec] : explorer.pixelToSky(object.x, object.y);
  const cautions = describeCautions(object);

  return (
    <aside id="object-card" className="panel" aria-live="polite">
      <button className="close-button" onClick={() => explorer.selectObject(null)}>
        Close
      </button>
      <h2>{describeKind(object)}</h2>
      {cautions && (
        <p>
          <LinkedText>{cautions}</LinkedText>
        </p>
      )}
      {measured.length > 0 && (
        <>
          <BrightnessChart magnitudes={magnitudes} />
          <p>Brighter is higher. Wavelength in microns.</p>
        </>
      )}
      <dl>
        {measured.map(filter => (
          <Fact key={filter} name={`${FILTERS[filter].name} magnitude`} value={magnitudes[filter].toFixed(2)} />
        ))}
        {object.size && <Fact name="Size (semi-major)" value={`${object.size.toFixed(2)}″`} />}
        <Fact name="Position" value={`${ra.toFixed(4)}, ${dec.toFixed(4)}`} />
      </dl>
      <p>
        <OutsideLink href={simbadUrl(ra, dec)}>See if astronomers have named it</OutsideLink>
      </p>
    </aside>
  );
}

function Fact({ name, value }) {
  return (
    <>
      <dt>{name}</dt>
      <dd>{value}</dd>
    </>
  );
}

function describeKind(object) {
  if (object.title) return object.title;
  if (object.isExtended === undefined) return 'Unlisted spot';
  return object.isExtended ? 'Extended object, likely a galaxy' : 'Point of light, a star or something tiny';
}

function describeMissingFilter(object, filter) {
  const { name } = FILTERS[filter];
  if (!object.coveredFilters.includes(filter)) return `${name} did not fully cover this spot.`;
  if (object.ownDetection?.[filter] >= 3) {
    return `The MAST archive lists nothing in ${name}, but there is light here. It is probably blended with a neighbour or too faint to list.`;
  }
  return `No clear light in ${name}.`;
}

function describeCautions(object) {
  const notes = [];
  if (object.title) notes.push('The brightness figures are for the nearest single galaxy in the group.');
  if (object.coveredFilters) {
    const missing = DEEP_FIELD_FILTERS.filter(filter => magnitude(object, filter) === null);
    notes.push(...missing.map(filter => describeMissingFilter(object, filter)));
  }
  if (object.warningFlags) notes.push('The MAST archive flagged this measurement, so treat it with care.');
  return notes.join(' ');
}

/** SIMBAD is a public list of objects that astronomers have named. */
function simbadUrl(ra, dec) {
  const sign = dec >= 0 ? '%2B' : '';
  return `https://simbad.cds.unistra.fr/simbad/sim-coo?Coord=${ra.toFixed(6)}+${sign}${dec.toFixed(6)}&CooFrame=ICRS&Radius=5&Radius.unit=arcsec`;
}
