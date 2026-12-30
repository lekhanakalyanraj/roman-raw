import { DEEP_FIELD, PLACES } from '@/explorer/places';
import { useExplorer, useExplorerState } from './ExplorerContext';
import LinkedText from './LinkedText';

export default function HuntPanel() {
  const explorer = useExplorer();
  const placeId = useExplorerState(state => state.placeId);
  const hasCatalogue = placeId === DEEP_FIELD;

  return (
    <div id="hunt-panel" className="panel lab-column">
      <section aria-label="Where to look">
        <label id="place-picker">
          <h2>Place</h2>
          <select value={placeId} onChange={event => explorer.visitPlace(event.target.value)}>
            {Object.entries(PLACES).map(([id, place]) => (
              <option key={id} value={id}>
                {place.name}
              </option>
            ))}
          </select>
        </label>
        <div className="button-pair">
          <button onClick={() => explorer.sky.showWholeField()}>Whole field</button>
          <button onClick={() => explorer.setWandering(true)}>Wander</button>
        </div>
      </section>
      {hasCatalogue ? (
        <Hunts />
      ) : (
        <section>
          <button className="wide-button" onClick={() => explorer.visitPlace(DEEP_FIELD)}>
            Hunt in deep space
          </button>
        </section>
      )}
    </div>
  );
}

function Hunts() {
  const explorer = useExplorer();
  const hunt = useExplorerState(state => state.hunt);
  const showAllObjects = useExplorerState(state => state.showAllObjects);

  return (
    <>
      <section>
        <h2>Go hunting</h2>
        <div id="hunt-list">
          {Object.entries(explorer.hunts).map(([huntId, { name }]) => (
            <button
              key={huntId}
              aria-current={hunt?.huntId === huntId || undefined}
              onClick={() => explorer.startHunt(huntId)}
            >
              {name}
            </button>
          ))}
        </div>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={showAllObjects}
            onChange={event => explorer.setShowAllObjects(event.target.checked)}
          />{' '}
          Show every detected object
        </label>
      </section>
      {hunt && <HuntResult hunt={hunt} />}
    </>
  );
}

/** Last in the column, so a longer description never moves the buttons above it. */
function HuntResult({ hunt: { huntId, results, index } }) {
  const explorer = useExplorer();
  const { name, description } = explorer.hunts[huntId];
  const hasMore = results.length > 1;
  const isRanked = hasMore && huntId !== 'surprise';

  return (
    <section id="hunt-result">
      <h2>
        {name}
        {isRanked && ` ${index + 1} of ${results.length}`}
      </h2>
      {hasMore && (
        <div className="button-pair">
          <button onClick={() => explorer.moveInHunt(-1)}>Previous</button>
          <button onClick={() => explorer.moveInHunt(1)}>Next</button>
        </div>
      )}
      <p>
        <LinkedText>{results.length ? description : 'Nothing in this patch matches. Try another hunt.'}</LinkedText>
      </p>
    </section>
  );
}
