import { useRef } from 'react';
import { PictureSources, WhatFalseColourIs, WhyRedDots } from './FalseColourStory';

/** The "False colour" button and the explanation it opens. */
export default function FalseColour() {
  const dialog = useRef(null);

  return (
    <>
      <button id="false-colour-button" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
        False colour
      </button>
      <dialog id="false-colour-dialog" ref={dialog} aria-labelledby="false-colour-title">
        <h2 id="false-colour-title">These are not real colours</h2>
        <WhatFalseColourIs />
        <ul>
          <li style={{ '--swatch': '#5b86ff' }}>Blue is the shortest wavelength</li>
          <li style={{ '--swatch': '#4fd35f' }}>Green is the middle</li>
          <li style={{ '--swatch': '#ff5b45' }}>Red is the longest</li>
        </ul>
        <h3>Why are there so many red dots?</h3>
        <WhyRedDots />
        <details>
          <summary>Where the pictures come from</summary>
          <PictureSources />
        </details>
        <form method="dialog">
          <button>Got it</button>
        </form>
      </dialog>
    </>
  );
}
