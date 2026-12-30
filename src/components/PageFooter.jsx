import { PictureSources } from './FalseColourStory';
import ExploreFurther from './ExploreFurther';
import { useExplorer } from './ExplorerContext';
import LinkedText from './LinkedText';
import SightImage from './SightImage';

const STRIP = ['centre', 'lens', 'm13', 'hit', 'orion', 'giant'];

export default function PageFooter() {
  const explorer = useExplorer();

  return (
    <section id="page-footer" className="page-section">
      <div className="grid text-row">
        <div id="about-this-site">
          <h2>Roman Raw</h2>
          <p>
            <LinkedText>An independent project, not affiliated with NASA. No accounts and no tracking.</LinkedText>
          </p>
          <button onClick={explorer.showQuestions}>Pick a question</button>
        </div>
        <div className="reading-text small">
          <PictureSources />
        </div>
      </div>
      <ExploreFurther />
      <div id="footer-strip" className="grid" aria-hidden="true">
        {STRIP.map(sightId => (
          <SightImage key={sightId} sightId={sightId} size="large" />
        ))}
      </div>
    </section>
  );
}
