import { PictureSources } from './FalseColourStory';
import ExploreFurther from './ExploreFurther';
import { useExplorer } from './ExplorerContext';
import SightImage from './SightImage';

const STRIP = ['centre', 'lens', 'm13', 'hit', 'orion', 'giant'];

export default function PageFooter() {
  const explorer = useExplorer();

  return (
    <section id="page-footer" className="page-section">
      <div className="three-columns">
        <p className="soft">
          Roman Raw
          <br />
          An independent project, not affiliated with NASA. No accounts and no tracking.
        </p>
        <div className="reading-text small">
          <PictureSources />
        </div>
      </div>
      <ExploreFurther />
      <button id="back-to-questions" onClick={explorer.showQuestions}>
        Pick a question
      </button>
      <div id="footer-strip" aria-hidden="true">
        {STRIP.map(sightId => (
          <SightImage key={sightId} sightId={sightId} size="large" />
        ))}
      </div>
    </section>
  );
}
