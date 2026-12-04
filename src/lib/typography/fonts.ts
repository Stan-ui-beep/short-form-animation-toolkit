// Loads the bundled fonts before any frame renders, so every environment renders identical typography.
//   Chakra Petch 500/600 — in-world and information typography (public/fonts/chakra-petch/OFL.txt)
//   Inter 600            — final messages (public/fonts/inter/OFL.txt)
// Both SIL OFL 1.1. Inter is registered under its own family name so a system-installed Inter can
// never be picked instead of the bundled file.
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';

export const MESSAGE_FONT_FAMILY = '"Inter Bundled", "Inter", sans-serif';

const loaded = new Set<string>();

function loadFaces(key: string, faces: Array<{ family: string; file: string; weight: number }>): void {
  if (loaded.has(key) || typeof document === 'undefined') return;
  loaded.add(key);
  const handle = delayRender(`Loading ${key}`);
  Promise.all(
    faces.map((f) =>
      new FontFace(f.family, `url(${staticFile(f.file)}) format('woff2')`, { weight: String(f.weight) })
        .load()
        .then((face) => (document.fonts as unknown as { add(x: FontFace): void }).add(face)),
    ),
  )
    .then(() => continueRender(handle))
    .catch((err) => cancelRender(err)); // never silently fall back to another font
}

export function ensureDisplayFont(): void {
  loadFaces('Chakra Petch', [500, 600].map((w) => ({
    family: 'Chakra Petch', weight: w, file: `fonts/chakra-petch/chakra-petch-latin-${w}-normal.woff2`,
  })));
}

export function ensureMessageFont(): void {
  loadFaces('Inter Bundled', [{ family: 'Inter Bundled', weight: 600, file: 'fonts/inter/inter-latin-600-normal.woff2' }]);
}
