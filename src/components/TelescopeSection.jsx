import { useExplorer } from './ExplorerContext';
import SightImage from './SightImage';

/** Two ways to see the telescope at work: the scan and the raw detector. */
export default function TelescopeSection() {
  const explorer = useExplorer();

  return (
    <section id="telescope" className="page-section">
      <div className="three-columns">
        <SightImage sightId="day" size="large" />
        <h2>
          Scan
          <br />
          Watch Roman sweep the sky.
        </h2>
        <div>
          <p>
            Eighteen detectors, 96 exposures, one pass on 25 December 2026. They land here in the order they were taken.
          </p>
          <button onClick={() => explorer.openViewAndUrl('scan')}>Replay the scan</button>
        </div>
      </div>
      <div className="three-columns">
        <h2>
          Detector
          <br />
          See it before anyone cleans it up.
        </h2>
        <div>
          <p>Fifteen raw readings of one exposure. Broken pixels and cosmic ray hits are still in.</p>
          <button onClick={() => explorer.openViewAndUrl('detector')}>Open the detector</button>
        </div>
        <SightImage sightId="hit" size="large" />
      </div>
    </section>
  );
}
