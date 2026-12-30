import { useExplorerState } from './ExplorerContext';

export default function PixelReadout() {
  return <output id="pixel-readout">{useExplorerState(state => state.readout)}</output>;
}
