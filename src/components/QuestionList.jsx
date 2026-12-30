import { useState } from 'react';
import { QUESTIONS } from '@/content/sights';
import { useExplorer, useExplorerState } from './ExplorerContext';
import SightImage from './SightImage';

/** Big questions to pick from. Pointing at one shows a picture from its story. */
export default function QuestionList() {
  const [shownQuestion, setShownQuestion] = useState(QUESTIONS[1]);

  return (
    <section id="questions" className="page-section three-columns">
      <div id="question-picture">
        <h2>What are you curious about?</h2>
        <SightImage sightId={shownQuestion.sights[0]} size="large" />
      </div>
      <div id="question-list">
        {QUESTIONS.map(question => (
          <QuestionButton key={question.text} question={question} onPointAt={() => setShownQuestion(question)} />
        ))}
      </div>
    </section>
  );
}

function QuestionButton({ question, onPointAt }) {
  const explorer = useExplorer();
  const seenSights = useExplorerState(state => state.seenSights);
  const { sights } = question;
  const seenCount = sights.filter(sightId => seenSights.includes(sightId)).length;
  const firstUnseen = sights.find(sightId => !seenSights.includes(sightId)) ?? sights[0];

  return (
    <button onClick={() => explorer.openSight(firstUnseen, question)} onPointerEnter={onPointAt} onFocus={onPointAt}>
      <b>{question.text}</b>
      <span>{question.hint}</span>
      <span className="count">
        {seenCount} of {sights.length} seen
      </span>
    </button>
  );
}
