// The start page: a full-window sky, with the rest of the page below it.
import { nextFrame, prefersReducedMotion } from '@/browser';

// Stars fill this place from edge to edge, so the window of colour shows wherever you point.
const OPENING_PLACE = 'centre';

export function addStartScreen(explorer) {
  const { sky } = explorer;
  let hasOpened = false;

  /** Open wide, then drift towards the galaxy's central black hole until someone touches the sky. */
  function startOpeningDive() {
    const { size, target } = sky.field;
    const fillsWindow = (Math.max(innerWidth, innerHeight) / size) * 1.04;
    sky.setCamera(size / 2, size / 2, fillsWindow);
    if (prefersReducedMotion()) return;
    const closer = sky.cameraInsideField(...target, fillsWindow * 1.7);
    sky.flyTo(...closer, 40000, { keepsWindowFull: true });
  }

  explorer.showStartScreen = () => {
    explorer.showStage('sky');
    if (!hasOpened && !explorer.getState().sightId) explorer.switchPlace(OPENING_PLACE); // no journey on the first visit
    hasOpened = true;
    explorer.travelTo(OPENING_PLACE, startOpeningDive);
  };

  /** Go to the questions on the start page, from anywhere. */
  explorer.showQuestions = async () => {
    if (explorer.getState().view !== 'start') {
      explorer.openViewAndUrl('start');
      await nextFrame();
    }
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
    document.getElementById('questions')?.scrollIntoView({ behavior });
  };
}
