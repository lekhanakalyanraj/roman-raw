import { preloadOnPoint } from '@/views/preload';
import { useExplorer } from './ExplorerContext';
import SightImage from './SightImage';

/** Two ways to see the telescope at work: the scan and the raw detector. */
export default function TelescopeSection() {
  const explorer = useExplorer();

  return (
    <section id="telescope" className="page-section">
      <h2>See the telescope at work</h2>
      <div className="grid">
        <article>
          <SightImage sightId="day" size="large" />
          <h3>Watch it sweep the sky</h3>
          <p className="reading-text">
            Eighteen detectors, 96 exposures, one pass on 25 December 2026. They land here in the order they were taken.
          </p>
          <button onClick={() => explorer.openViewAndUrl('scan')} {...preloadOnPoint('scan')}>
            Replay the scan
          </button>
        </article>
        <article>
          <SightImage sightId="hit" size="large" />
          <h3>See a picture before anyone cleans it up</h3>
          <p className="reading-text">
            Fifteen raw readings of one exposure. Broken pixels and cosmic ray hits are still in.
          </p>
          <button onClick={() => explorer.openViewAndUrl('detector')} {...preloadOnPoint('detector')}>
            Open the detector
          </button>
        </article>
      </div>
    </section>
  );
}
