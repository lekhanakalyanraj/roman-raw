import { useExplorer, useExplorerState } from './ExplorerContext';

export default function WanderPanel() {
  const explorer = useExplorer();
  const wanderText = useExplorerState(state => state.wanderText);

  return (
    <section id="wander-panel" className="panel" aria-live="polite">
      <p>{wanderText}</p>
      <button onClick={explorer.describeWanderObject}>What is this?</button>
    </section>
  );
}
