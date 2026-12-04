// Loads the bundled display font (Chakra Petch, SIL OFL 1.1 — public/fonts/chakra-petch/OFL.txt)
// before any frame renders, so every environment renders identical typography.
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';

const FAMILY = 'Chakra Petch';
const WEIGHTS = [500, 600] as const;
let requested = false;

export function ensureDisplayFont(): void {
  if (requested || typeof document === 'undefined') return;
  requested = true;
  const handle = delayRender(`Loading ${FAMILY}`);
  Promise.all(
    WEIGHTS.map((w) =>
      new FontFace(FAMILY, `url(${staticFile(`fonts/chakra-petch/chakra-petch-latin-${w}-normal.woff2`)}) format('woff2')`, {
        weight: String(w),
      })
        .load()
        .then((face) => (document.fonts as unknown as { add(f: FontFace): void }).add(face)),
    ),
  )
    .then(() => continueRender(handle))
    .catch((err) => cancelRender(err)); // never silently fall back to another font
}
