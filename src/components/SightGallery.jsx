import { SIGHTS } from '@/content/sights';
import { useExplorer, useExplorerState } from './ExplorerContext';
import SightImage from './SightImage';

/** Every sight, to jump straight in. */
export default function SightGallery() {
  const explorer = useExplorer();
  const seenSights = useExplorerState(state => state.seenSights);
  const sights = Object.entries(SIGHTS);

  return (
    <section id="sights" className="page-section">
      <h2>
        {sights.length} sights{seenSights.length > 0 && `, ${seenSights.length} seen`}
      </h2>
      <div id="sight-grid" className="three-columns">
        {sights.map(([sightId, sight]) => (
          <button key={sightId} onClick={() => explorer.openSight(sightId, null)}>
            <SightImage sightId={sightId} size="large" />
            <b>{sight.name}</b>
            <span>{sight.time ?? sight.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
