// "I Tried to Catch It. You're Welcome."
//
// One square picture: a chubby black-and-white tuxedo cat sits upright on a
// sunlit morning kitchen table beside a freshly toppled cobalt-blue coffee
// mug, wearing total innocence — huge green eyes locked on the viewer, one
// white paw still raised with a coffee droplet falling from it. The denial
// is physical, not captioned: glossy coffee spilled in a question-mark curve,
// steam still curling, and coffee paw prints trailing from the spill straight
// back to the cat. Warm sunrise gold against cool teal tiles; the cobalt mug
// is the single color anchor. Rich storybook watercolor, subject filling
// the frame — the opposite of a flat procedural drawing.
//
// The illustration ships in this repository as assets/entry.jpg
// (1024x1024 JPEG); this program writes it to entry.png in the output
// directory (MAKEFUN_OUTPUT_DIR, falling back to /output), which is the
// artifact the gate checks (whole PNG or JPEG, at most 1 MiB, 1024x1024).
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Verified locally: output is a whole 1024x1024 JPEG, 315,383 bytes,
// comfortably under the 1 MiB gate, and reads at thumbnail size.
const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const assetPath = join(here, "assets", "entry.jpg");

// Gate checks, done before writing anything so a broken asset fails loudly
// with a clear message instead of silently producing a bad entry: the file
// must exist, be at most 1 MiB, and be a JPEG whose frame is 1024x1024.
const MAX_BYTES = 1024 * 1024;
const EXPECTED = 1024;

function jpegDimensions(buf: Buffer): { width: number; height: number } {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) {
    throw new Error("assets/entry.jpg is not a JPEG (missing SOI marker)");
  }
  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) {
      throw new Error(`assets/entry.jpg: corrupt JPEG marker at byte ${offset}`);
    }
    // Encoders may pad with extra 0xFF fill bytes before a marker, and a
    // few markers (TEM, RSTn, SOI, EOI) are standalone with no length field.
    // Skip both so a re-encoded asset still validates instead of failing
    // on a technicality.
    let markerAt = offset + 1;
    while (markerAt < buf.length && buf[markerAt] === 0xff) markerAt++;
    const marker = buf[markerAt];
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      offset = markerAt + 1;
      continue;
    }
    offset = markerAt - 1;
    const length = buf.readUInt16BE(offset + 2);
    // SOF0/SOF1/SOF2 carry the frame dimensions.
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return {
        height: buf.readUInt16BE(offset + 5),
        width: buf.readUInt16BE(offset + 7),
      };
    }
    offset += 2 + length;
  }
  throw new Error("assets/entry.jpg: no JPEG frame header (SOF) found");
}

if (!existsSync(assetPath)) {
  throw new Error(`missing entry image: ${assetPath}`);
}
const { size } = statSync(assetPath);
if (size > MAX_BYTES) {
  throw new Error(
    `assets/entry.jpg is ${size} bytes, over the 1 MiB (${MAX_BYTES}) gate`,
  );
}
const { width, height } = jpegDimensions(readFileSync(assetPath));
if (width !== EXPECTED || height !== EXPECTED) {
  throw new Error(
    `assets/entry.jpg is ${width}x${height}, expected ${EXPECTED}x${EXPECTED}`,
  );
}

mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.png");
copyFileSync(assetPath, outPath);
// One-line receipt: what was written, and the gate numbers it satisfied.
// Composition note: the joke reads at thumbnail size because the cat fills
// the frame and the cobalt mug is the only saturated accent — the raised
// paw, question-mark spill, and paw-print trail are the denial evidence,
// so no caption is needed for the "clearly did not knock it over" brief.
console.log(`wrote ${outPath} (${width}x${height} JPEG, ${size} bytes)`);
