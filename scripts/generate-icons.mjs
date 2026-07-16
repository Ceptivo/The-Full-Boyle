import { PNG } from "pngjs";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "..", "public", "icons");

const ROSE = [0x9c, 0x4a, 0x5c];
const CREAM = [0xfa, 0xf6, 0xf1];

// Implicit heart curve: (x^2 + y^2 - 1)^3 - x^2*y^3 <= 0, in a [-1.2, 1.2] frame.
function isInsideHeart(nx, ny) {
  const x = nx * 1.2;
  const y = -ny * 1.2 + 0.35;
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y <= 0;
}

function renderIcon(size, { padding = 0.22 } = {}) {
  const png = new PNG({ width: size, height: size });
  const scale = 1 / (1 - padding);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (size * y + x) << 2;
      const nx = ((x + 0.5) / size) * 2 - 1;
      const ny = ((y + 0.5) / size) * 2 - 1;
      const inside = isInsideHeart(nx * scale, ny * scale);
      const [r, g, b] = inside ? CREAM : ROSE;
      png.data[idx] = r;
      png.data[idx + 1] = g;
      png.data[idx + 2] = b;
      png.data[idx + 3] = 255;
    }
  }

  return png;
}

function write(name, size, opts) {
  const png = renderIcon(size, opts);
  writeFileSync(join(outDir, name), PNG.sync.write(png));
  console.log(`wrote ${name} (${size}x${size})`);
}

write("icon-192.png", 192);
write("icon-512.png", 512);
write("apple-touch-icon.png", 180, { padding: 0.28 });
