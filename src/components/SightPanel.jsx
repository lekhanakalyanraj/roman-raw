import { useState } from 'react';
import { detectorSources, SCAN_SOURCES, skySources } from '@/archive';
import { SIGHTS } from '@/content/sights';
import { DEEP_FIELD } from '@/explorer/places';
import { useExplorer, useExplorerState } from './ExplorerContext';
import LinkedText from './LinkedText';
import SightImage from './SightImage';
import SourceLinks from './SourceLinks';

export default function SightPanel() {
  const sightId = useExplorerState(state => state.sightId);
  return <SightStory key={sightId} sightId={sightId} />; // a new key closes the opened parts for the next sight
}

function sourcesFor({ stage, place }, { deepField, otherPlaces }) {
  if (stage === 'scan') return SCAN_SOURCES;
  if (stage === 'detector') return detectorSources(deepField);
  return skySources(place === DEEP_FIELD ? deepField : otherPlaces[place]);
}

function SightStory({ sightId }) {
  const explorer = useExplorer();
  const question = useExplorerState(state => state.question);
  const [waysOnward] = useState(() => explorer.findWaysOnward(sightId, question));
  const sight = SIGHTS[sightId];

  return (
    <section id="sight-panel" className="panel" aria-label="This sight">
      {question && <p id="sight-question">{question.text}</p>}
      <h2>{sight.title}</h2>
      {sight.time && <p id="sight-time">{sight.time}</p>}
      <p id="sight-text">
        <LinkedText>{sight.text}</LinkedText>
      </p>
      <details className="sight-more">
        <summary>Try this</summary>
        <p>
          <LinkedText>{sight.tryThis}</LinkedText>
        </p>
      </details>
      <details className="sight-more">
        <summary>How do we know?</summary>
        <p>
          <LinkedText>{sight.howWeKnow}</LinkedText>
        </p>
        {sight.sources && (
          <p>
            Facts from: <SourceLinks sources={sight.sources} />
          </p>
        )}
        <p>
          Archive files: <SourceLinks sources={sourcesFor(sight, explorer)} />
        </p>
      </details>
      <details className="sight-more">
        <summary>What’s wrong with this picture?</summary>
        <p>
          <LinkedText>{sight.flaws}</LinkedText>
        </p>
      </details>
      <h3>Where next?</h3>
      <div id="next-sights">
        {waysOnward.map(way => (
          <button key={way.sightId} onClick={() => explorer.openSight(way.sightId, way.question)}>
            <SightImage sightId={way.sightId} />
            <span>
              <b>{SIGHTS[way.sightId].name}</b>
              {way.question.text}
            </span>
          </button>
        ))}
      </div>
      <div className="button-row">
        <button onClick={explorer.showQuestions}>All questions</button>
        <button onClick={explorer.openSightInLab}>Open in the lab</button>
      </div>
    </section>
  );
}
