import { useSyncExternalStore } from 'react';
import { prefersReducedMotion } from '@/browser';
import { useExplorer, useExplorerState } from './ExplorerContext';
import FalseColour from './FalseColour';
import { preloadOnPoint } from '@/views/preload';

const VIEWS = [
  { id: 'start', name: 'Start' },
  { id: 'lab', name: 'Lab' },
  { id: 'scan', name: 'Scan' },
  { id: 'detector', name: 'Detector' },
  { id: 'about', name: 'About' },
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

  /** The title opens the top of the start page. The Start tab goes back to where you left off. */
  function goHome() {
    if (view === 'start') return scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    explorer.remember('start', { ...explorer.recall('start'), scrollY: 0 });
    explorer.openViewAndUrl('start');
  }

  function open(id) {
    if (id === 'start' && view === 'start') goHome();
    else if (id !== view) explorer.openViewAndUrl(id);
  }

  return (
    <header className={isOverPage || view === 'about' ? 'over-page' : undefined}>
      <nav aria-label="Views">
        {VIEWS.map(({ id, name }) => (
          <button key={id} aria-pressed={id === currentTab} onClick={() => open(id)} {...preloadOnPoint(id)}>
            {name}
          </button>
        ))}
      </nav>
      <h1>
        <button onClick={goHome} title="Home page">
          Roman Raw
        </button>
      </h1>
      <div id="header-actions">
        {view === 'lab' && !isWandering && (
          <button aria-expanded={!controlsHidden} aria-label="Show or hide controls" onClick={explorer.toggleControls}>
            {controlsHidden ? 'Show' : 'Hide'}
          </button>
        )}
        {stage === 'sky' && view !== 'about' && <FalseColour />}
      </div>
    </header>
  );
}
