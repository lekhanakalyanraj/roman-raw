import { useLayoutEffect } from 'react';
import { useExplorer } from './ExplorerContext';
import FalseColourSection from './FalseColourSection';
import { GENERAL_CREDIT } from './Footer';
import LinkedText from './LinkedText';
import PageFooter from './PageFooter';
import QuestionList from './QuestionList';
import SightGallery from './SightGallery';
import TelescopeSection from './TelescopeSection';

/** The start page. The live sky fills the first window, and the page slides over it as you scroll. */
export default function StartPage() {
  const explorer = useExplorer();
  useLayoutEffect(() => {
    scrollTo(0, explorer.recall('start')?.scrollY ?? 0); // back where you left off
  }, [explorer]);

  return (
    <div id="start-page">
      <Hero />
      <section className="page-section">
        <p className="statement">
          That was not a photo. Your browser is drawing it right now, from the telescope’s own measurements.
        </p>
      </section>
      <QuestionList />
      <SightGallery />
      <FalseColourSection />
      <TelescopeSection />
      <PageFooter />
    </div>
  );
}

function Hero() {
  const explorer = useExplorer();
  return (
    <section id="hero">
      <div id="hero-text">
        <p>
          <LinkedText>
            This is the crowded middle of our galaxy, measured by NASA’s Nancy Grace Roman Space Telescope. Its camera
            records brightness, not colour. Move your pointer to add false colour.
          </LinkedText>
        </p>
        <div className="button-row">
          <button onClick={explorer.showQuestions}>What are you curious about?</button>
          <button onClick={() => explorer.openViewAndUrl('lab')}>Explore the sky</button>
          <button onClick={() => explorer.setWandering(true)}>Wander</button>
        </div>
      </div>
      <p className="credit">
        <LinkedText>{`Early test picture. ${GENERAL_CREDIT}`}</LinkedText>
      </p>
    </section>
  );
}
