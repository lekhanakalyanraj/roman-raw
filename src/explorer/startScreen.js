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
    const camera = explorer.recall('start')?.camera ?? [size / 2, size / 2, fillsWindow]; // carry on, or begin
    sky.setCamera(...sky.cameraInsideField(camera[0], camera[1], Math.max(camera[2], fillsWindow)));
    if (prefersReducedMotion()) return;
    const closer = sky.cameraInsideField(...target, fillsWindow * 1.7);
    sky.flyTo(...closer, 40000, { keepsWindowFull: true });
  }

  /** Called on the way out, so coming back is not starting again. */
  explorer.rememberStartScreen = () => {
    const isAtOpeningPlace = explorer.getState().placeId === OPENING_PLACE;
    const camera = isAtOpeningPlace ? [sky.centreX, sky.centreY, sky.zoom] : null;
    explorer.remember('start', { scrollY, camera });
  };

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
