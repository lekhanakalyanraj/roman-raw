import AboutPage from './AboutPage';
import DetectorView from './DetectorView';
import { useExplorerState } from './ExplorerContext';
import FilterMixer from './FilterMixer';
import Footer from './Footer';
import Header from './Header';
import HuntPanel from './HuntPanel';
import ObjectCard from './ObjectCard';
import PixelReadout from './PixelReadout';
import ScanView from './ScanView';
import SightPanel from './SightPanel';
import StartPage from './StartPage';
import WanderPanel from './WanderPanel';

/** Decides which panels are on screen. */
export default function Screens() {
  const view = useExplorerState(state => state.view);
  const stage = useExplorerState(state => state.stage);
  const stageVisit = useExplorerState(state => state.stageVisit);
  const isWandering = useExplorerState(state => state.isWandering);
  const isChangingPlace = useExplorerState(state => state.isChangingPlace);
  const controlsHidden = useExplorerState(state => state.controlsHidden);
  const cardIsOpen = useExplorerState(state => state.selectedObject !== null);

  const showsLabPanels = view === 'lab' && !isWandering;
  const showsCard = cardIsOpen && stage === 'sky';
  const classes = [`stage-${stage}`, cardIsOpen && 'object-selected', isChangingPlace && 'changing-place'];

  // display: contents. This element only carries classes for the stylesheet.
  return (
    <div className={['screens', ...classes].filter(Boolean).join(' ')} data-view={view}>
      {stage === 'scan' && <ScanView key={stageVisit.number} showControls={view === 'scan'} />}
      {stage === 'detector' && (
        <DetectorView key={stageVisit.number} cosmicRay={stageVisit.cosmicRay} showControls={view === 'detector'} />
      )}

      <Header />
      {view === 'start' && <StartPage />}
      {view === 'about' && <AboutPage />}
      {view === 'sight' && <SightPanel />}
      {isWandering && <WanderPanel />}
      {showsLabPanels && !controlsHidden && <HuntPanel />}
      {showsLabPanels && <PixelReadout />}
      {(showsLabPanels || showsCard) && !controlsHidden && (
        <div id="side-column">
          {showsLabPanels && <FilterMixer />}
          {showsCard && <ObjectCard />}
        </div>
      )}
      {view !== 'start' && view !== 'about' && <Footer />}
    </div>
  );
}
