import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// Handwriting face for the parent's note: Caveat (SIL OFL 1.1, public/fonts/Caveat-OFL.txt).
export const NOTE_FONT = 'CaveatLocal';
let p: Promise<void> | null = null;
export const useNoteFont = () => {
  const [h] = React.useState(() => delayRender('Loading Caveat'));
  React.useEffect(() => {
    if (!p) {
      const f = new FontFace(NOTE_FONT, `url(${staticFile('fonts/Caveat-Medium.woff2')})`, {weight: '500'});
      p = f.load().then((l) => {
        document.fonts.add(l);
      });
    }
    p.then(() => continueRender(h));
  }, [h]);
};
