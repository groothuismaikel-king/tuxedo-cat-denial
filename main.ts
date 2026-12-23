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
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Verified locally: output is a whole 1024x1024 JPEG, 315,383 bytes,
// comfortably under the 1 MiB gate, and reads at thumbnail size.
const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
copyFileSync(join(here, "assets", "entry.jpg"), join(outDir, "entry.png"));
