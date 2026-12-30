// On the start page the sky is black and white, because brightness is all the camera records.
// A window of false colour follows the pointer.

const WINDOW_SHARE = { width: 0.24, height: 0.26 }; // of the browser window

export function addColourWindow(explorer) {
  const { sky, canvas } = explorer;

  function moveTo(x, y) {
    const width = Math.max(260, innerWidth * WINDOW_SHARE.width);
    const height = Math.max(180, innerHeight * WINDOW_SHARE.height);
    sky.colourWindow = { left: x - width / 2, top: y - height / 2, width, height };
    sky.redraw();
  }

  moveTo(innerWidth * 0.7, innerHeight * 0.5); // before the pointer moves
  explorer.listen(canvas, 'pointermove', event => {
    if (explorer.getState().view === 'start') moveTo(event.offsetX, event.offsetY);
  });
  explorer.subscribe(() => sky.setBlackAndWhite(explorer.getState().view === 'start'));
}
