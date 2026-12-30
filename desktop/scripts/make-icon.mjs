// Generate a macOS-style medicine capsule icon (1024x1024 PNG)
import { PNG } from 'pngjs';
import fs from 'fs';

const S = 1024;
const png = new PNG({ width: S, height: S });
const cx = S / 2, cy = S / 2;

// soft diagonal gradient: light blue -> teal (macOS wallpaper vibe)
const lerp = (a, b, t) => a + (b - a) * t;
const top = [125, 211, 252];   // sky-300
const bot = [14, 165, 233];    // sky-500

// capsule geometry: rounded rect rotated -45deg
// capsule length ~62% of canvas, radius ~16% 
const L = S * 0.62, R = S * 0.16;
const ang = -Math.PI / 4;
const ca = Math.cos(ang), sa = Math.sin(ang);

function capsuleDist(x, y) {
  // rotate point into capsule space (capsule axis = x-axis)
  const dx = x - cx, dy = y - cy;
  const lx = dx * ca + dy * sa;
  const ly = -dx * sa + dy * ca;
  const hl = L / 2 - R; // straight section half-length
  const qx = Math.max(Math.abs(lx) - hl, 0);
  const qy = Math.abs(ly) - R;
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inside = Math.min(Math.max(qx, qy), 0);
  return outside + inside; // <0 inside capsule
}

// soft shadow offset
function inCapsule(x, y, ox = 0, oy = 0) { return capsuleDist(x + ox, y + oy) < 0; }

for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    const t = (x + y) / (2 * S);
    let r = lerp(top[0], bot[0], t), g = lerp(top[1], bot[1], t), b = lerp(top[2], bot[2], t);

    // subtle radial highlight top-left
    const hx = (x - S * 0.35) / S, hy = (y - S * 0.3) / S;
    const hl = Math.max(0, 1 - Math.hypot(hx, hy) * 1.6);
    r += hl * 30; g += hl * 30; b += hl * 30;

    const d = capsuleDist(x, y);
    if (d < 0) {
      // capsule body: left half white, right half soft red (macOS health style)
      const dx = x - cx, dy = y - cy;
      const lx = dx * ca + dy * sa;
      const ly = -dx * sa + dy * ca;
      // shading: vertical gradient + edge darkening
      const edge = Math.min(1, -d / (R * 0.35));
      const vn = (ly / R) * 0.5 + 0.5;
      if (lx < 0) { // white half
        r = lerp(255, 226, vn * 0.6) - edge * 18;
        g = lerp(255, 232, vn * 0.6) - edge * 18;
        b = lerp(255, 240, vn * 0.6) - edge * 18;
      } else { // coral/red half
        r = lerp(248, 190, vn * 0.6) - edge * 22;
        g = lerp(113, 60, vn * 0.6) - edge * 22;
        b = lerp(113, 70, vn * 0.6) - edge * 22;
      }
      // center seam line
      if (Math.abs(lx) < S * 0.006) { r *= 0.82; g *= 0.82; b *= 0.82; }
      // glossy highlight band
      const spec = Math.exp(-Math.pow((ly / R + 0.45) * 2.2, 2)) * Math.max(0, 1 - Math.abs(lx) / (L * 0.45));
      r += spec * 90; g += spec * 90; b += spec * 90;
    } else if (d < R * 0.18) {
      // soft shadow just outside capsule
      const a = (1 - d / (R * 0.18)) * 0.18;
      r *= 1 - a; g *= 1 - a; b *= 1 - a;
    }

    png.data[i] = Math.max(0, Math.min(255, r));
    png.data[i + 1] = Math.max(0, Math.min(255, g));
    png.data[i + 2] = Math.max(0, Math.min(255, b));
    png.data[i + 3] = 255;
  }
}

fs.writeFileSync('build/icon-source.png', PNG.sync.write(png));
console.log('wrote build/icon-source.png');
