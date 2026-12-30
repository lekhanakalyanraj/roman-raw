import { ABOUT_FACTS } from '@/content/about';
import { useExplorer } from './ExplorerContext';
import LinkedText from './LinkedText';

/** What the site is, where its data comes from, and who made it. */
export default function AboutPage() {
  const explorer = useExplorer();

  return (
    <div id="about-page" className="page-section">
      <h2>About Roman Raw</h2>
      <p className="statement">See space through a telescope’s own measurements.</p>
      {ABOUT_FACTS.map(({ title, text, steps, after }) => (
        <section key={title} className="grid text-row">
          <h3>{title}</h3>
          <div className="reading-text">
            <p>
              <LinkedText>{text}</LinkedText>
            </p>
            {steps && (
              <ul>
                {steps.map(step => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            )}
            {after && <p>{after}</p>}
          </div>
        </section>
      ))}
      <button onClick={explorer.showQuestions}>Pick a question</button>
    </div>
  );
}
