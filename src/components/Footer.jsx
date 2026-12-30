import { useEffect, useRef } from 'react';
import { detectorSources, SCAN_SOURCES, skySources } from '@/archive';
import { PLACES } from '@/explorer/places';
import { useExplorer, useExplorerState } from './ExplorerContext';
import LinkedText from './LinkedText';
import SourceLinks from './SourceLinks';

export const GENERAL_CREDIT =
  'Drawn live from the Nancy Grace Roman Space Telescope’s public data. NASA, STScI, MAST. False colour. Not affiliated with NASA.';

/** The bottom of every screen: what is showing, and links to the archive files behind it. */
export default function Footer() {
  const { sky } = useExplorer();
  const footer = useRef(null);

  // Long lists of files take more than one line. The panels and the scale bar then move up to make room.
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--footer-height', `${footer.current.offsetHeight}px`);
      sky.redraw();
    });
    observer.observe(footer.current);
    return () => observer.disconnect();
  }, [sky]);

  return (
    <footer id="site-footer" ref={footer}>
      <Credit />
    </footer>
  );
}

function Credit() {
  const { sky, deepField } = useExplorer();
  const view = useExplorerState(state => state.view);
  const placeId = useExplorerState(state => state.placeId);

  if (view === 'lab') {
    return (
      <>
        {PLACES[placeId].name}. Archive files:{' '}
        <SourceLinks sources={skySources(sky.field, sky.slots.filter(Boolean))} />.{' '}
        <LinkedText>Data: NASA, STScI, MAST. False colour.</LinkedText>
      </>
    );
  }
  if (view === 'scan') {
    return (
      <>
        Archive files: <SourceLinks sources={SCAN_SOURCES} />.{' '}
        <LinkedText>Data: NASA, STScI, MAST. Not affiliated with NASA.</LinkedText>
      </>
    );
  }
  if (view === 'detector') {
    return (
      <>
        Archive file, uncalibrated: <SourceLinks sources={detectorSources(deepField)} />.{' '}
        <LinkedText>Data: NASA, STScI, MAST. Not affiliated with NASA.</LinkedText>
      </>
    );
  }
  return <LinkedText>{GENERAL_CREDIT}</LinkedText>;
}
