import { useSyncExternalStore } from 'react';
import { useExplorer, useExplorerState } from './ExplorerContext';
import FalseColour from './FalseColour';

const VIEWS = [
  { id: 'start', name: 'Start' },
  { id: 'lab', name: 'Lab' },
  { id: 'scan', name: 'Scan' },
  { id: 'detector', name: 'Detector' },
];
const HEADER_HEIGHT = 44;

function subscribeToScroll(notify) {
  addEventListener('scroll', notify, { passive: true });
  return () => removeEventListener('scroll', notify);
}

/** True once the page has slid up under the header. */
const useIsOverPage = () => useSyncExternalStore(subscribeToScroll, () => scrollY > innerHeight - HEADER_HEIGHT);

export default function Header() {
  const explorer = useExplorer();
  const isOverPage = useIsOverPage();
  const view = useExplorerState(state => state.view);
  const stage = useExplorerState(state => state.stage);
  const isWandering = useExplorerState(state => state.isWandering);
  const controlsHidden = useExplorerState(state => state.controlsHidden);
  const currentTab = view === 'sight' ? 'start' : view; // sights belong to the Start tab

  return (
    <header className={isOverPage ? 'over-page' : undefined}>
      <nav aria-label="Views">
        {VIEWS.map(({ id, name }) => (
          <button key={id} aria-pressed={id === currentTab} onClick={() => explorer.openViewAndUrl(id)}>
            {name}
          </button>
        ))}
      </nav>
      <h1>Roman Raw</h1>
      <div id="header-actions">
        {view === 'lab' && !isWandering && (
          <button aria-expanded={!controlsHidden} aria-label="Show or hide controls" onClick={explorer.toggleControls}>
            {controlsHidden ? 'Show' : 'Hide'}
          </button>
        )}
        {stage === 'sky' && <FalseColour />}
      </div>
    </header>
  );
}
