import { HIGHEST_GAIN } from '@/explorer/filterMixer';
import { FILTERS, WIDE_FILTER } from '@/filters';
import { useExplorer, useExplorerState } from './ExplorerContext';

const SLOT_COLOURS = ['#4f7dff', '#46cf62', '#cfc9dc', '#ff5a44'];
const KEY_STEPS = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1 };

export default function FilterMixer() {
  const explorer = useExplorer();
  const placeId = useExplorerState(state => state.placeId);
  const faintLight = useExplorerState(state => state.faintLight);
  const hideNoise = useExplorerState(state => state.hideNoise);
  const showRawPixels = useExplorerState(state => state.showRawPixels);

  const filters = explorer.sky.slots
    .map((filter, slot) => ({ filter, slot }))
    .filter(({ filter }) => filter)
    .sort((a, b) => FILTERS[a.filter].microns - FILTERS[b.filter].microns);

  return (
    <div id="filter-mixer" className="panel lab-column">
      <section>
        <h2>Infrared filters</h2>
        <div id="filter-list">
          {filters.map(({ filter, slot }) => (
            <FilterControl key={`${placeId}-${filter}`} filter={filter} slot={slot} />
          ))}
        </div>
        {filters.some(({ filter }) => filter === WIDE_FILTER) && (
          <p className="note">F146 sets the brightness. The others set the colour.</p>
        )}
        <button className="wide-button" onClick={explorer.showAllInColour}>
          All in colour
        </button>
      </section>
      <section id="tone-controls" aria-label="Light and noise">
        <label>
          Reveal faint light
          <input
            type="range"
            value={faintLight}
            onChange={event => explorer.setTone({ faintLight: Number(event.target.value), hideNoise })}
          />
        </label>
        <label>
          Hide the noise
          <input
            type="range"
            value={hideNoise}
            disabled={showRawPixels}
            onChange={event => explorer.setTone({ faintLight, hideNoise: Number(event.target.value) })}
          />
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={showRawPixels}
            onChange={event => explorer.setShowRawPixels(event.target.checked)}
          />{' '}
          Show raw archive pixels
        </label>
      </section>
    </div>
  );
}

function FilterControl({ filter, slot }) {
  const explorer = useExplorer();
  const gain = useExplorerState(state => state.filterGain[slot]);
  const isSolo = useExplorerState(state => state.soloSlot === slot);
  const { name, microns } = FILTERS[filter];

  function setFromPointer(event) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    explorer.setFilterGain(slot, ((event.clientX - left) / width) * HIGHEST_GAIN);
  }

  function setFromKey(event) {
    const step = KEY_STEPS[event.key];
    if (!step) return;
    explorer.setFilterGain(slot, gain + step);
    event.preventDefault();
  }

  return (
    <div className="filter" style={{ '--filter-colour': SLOT_COLOURS[slot] }}>
      <div>
        <b>{name}</b>
        <span>{microns} microns</span>
      </div>
      <div
        className="fader"
        role="slider"
        tabIndex={0}
        aria-label={`${name} brightness`}
        aria-valuemin={0}
        aria-valuemax={200}
        aria-valuenow={Math.round(gain * 100)}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setFromPointer(event);
        }}
        onPointerMove={event => event.currentTarget.hasPointerCapture(event.pointerId) && setFromPointer(event)}
        onKeyDown={setFromKey}
      >
        <i style={{ width: `${(gain / HIGHEST_GAIN) * 100}%` }} />
      </div>
      <button aria-pressed={isSolo} onClick={() => explorer.toggleOnlyFilter(slot)}>
        Only this
      </button>
    </div>
  );
}
