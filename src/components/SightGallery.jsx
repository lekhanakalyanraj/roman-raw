import { SIGHTS } from '@/content/sights';
import { useExplorer, useExplorerState } from './ExplorerContext';
import SightImage from './SightImage';

/** Every sight, to jump straight in. */
export default function SightGallery() {
  const explorer = useExplorer();
  const seenSights = useExplorerState(state => state.seenSights);
  const sights = Object.entries(SIGHTS);
  const [featuredId] = sights[0]; // the first one is shown larger, with the start of its story

  return (
    <section id="sights" className="page-section">
      <h2>
        {sights.length} sights{seenSights.length > 0 && `, ${seenSights.length} seen`}
      </h2>
      <div id="sight-grid" className="grid">
        {sights.map(([sightId, sight]) => (
          <button key={sightId} onClick={() => explorer.openSight(sightId, null)}>
            <SightImage sightId={sightId} size="large" />
            <span className="caption">
              <b>{sight.name}</b>
              <span>{sight.time ?? sight.title}</span>
              {sightId === featuredId && <span className="story">{sight.text}</span>}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
