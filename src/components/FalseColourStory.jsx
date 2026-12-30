// The words about false colour, shared by the start page and the "False colour" dialog.

export function WhatFalseColourIs() {
  return (
    <>
      <p>
        This is <b>false colour</b>. Roman took nearly all of these pictures in infrared light, which human eyes cannot
        see. (The exception is the blue in M13, Fornax A and Abell 3128, which is really deep red light.) The camera
        records only brightness, one filter at a time, so we give each filter a colour.
      </p>
      <p>
        Where we have it, a fourth, very wide filter called F146 sets how bright each spot is, because it collects the
        most light. The other three only set the colour. NASA’s own pictures of these places are made this way too.
      </p>
      <p>
        If you floated out there, you would not see these colours. They show real differences in the light, just moved
        to where we can see them.
      </p>
    </>
  );
}

export function WhyRedDots() {
  return (
    <>
      <p>
        <b>Solid red blobs are mostly real.</b> They shine brightest in the longest infrared. Many are probably galaxies
        that are dusty, full of old stars, or very far away.
      </p>
      <p>
        <b>Faint red specks on the black are mostly camera noise.</b> We tested the faint specks that appear only in the
        red filter. There were about as many dark dips as bright dots, which is what noise does. Green and blue have
        specks like these too. To hide more of them, open the Lab and raise “Hide the noise”.
      </p>
    </>
  );
}

export function PictureSources() {
  return (
    <>
      <p>
        This work is based on observations made with the NASA Nancy Grace Roman Space Telescope. Roman is supported by
        NASA’s Science Mission Directorate. The data were obtained from the Mikulski Archive for Space Telescopes at the
        Space Telescope Science Institute, which is operated by the Association of Universities for Research in
        Astronomy, Inc., under NASA contract NAS5-26555 for Roman. These observations are associated with the High
        Latitude Wide Area Survey, PID 1400, and the Commissioning Program, PIDs 1054, 1055, 1060, 1061, 1083 and 1089.
      </p>
      <p>
        Orion, the centre of our galaxy, M13 and NGC 1433 are test pictures from while the telescope was being set up.
        They do not show the best Roman can do. Not affiliated with NASA.
      </p>
    </>
  );
}
