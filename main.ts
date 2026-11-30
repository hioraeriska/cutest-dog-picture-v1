import { mkdirSync, copyFileSync, readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  console.error("MAKEFUN_OUTPUT_DIR is not set");
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const target = join(outDir, "entry.png");

function placeEntry() {
  mkdirSync(outDir, { recursive: true });
  copyFileSync(source, target);

  const size = statSync(target).size;
  if (size > MAX_BYTES) {
    console.error(`entry.png is ${size} bytes, over the 1048576 byte cap`);
    process.exit(1);
  }

  const bytes = readFileSync(target);
  if (imageFormat(bytes) === null) {
    console.error("entry.png is neither a PNG nor a JPEG image");
    process.exit(1);
  }
  return size;
}

function imageFormat(bytes) {
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(PNG_MAGIC)) return "PNG";
  if (bytes.length >= 3 && bytes.subarray(0, 3).equals(JPEG_MAGIC)) return "JPEG";
  return null;
}

const placedSize = placeEntry();
console.log(`wrote ${target} (${placedSize} bytes)`);
