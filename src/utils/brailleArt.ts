export interface BraillePreset {
  id: string;
  category: 'cute' | 'hearts' | 'nature';
  title: string;
  art: string;
}

export const BRAILLE_PRESETS: BraillePreset[] = [
  {
    id: 'cat-face',
    category: 'cute',
    title: 'Petit Ours / Chat',
    art: [
      '⠀⠀⡤⠤⣤⣀⣀⣠⣴⣶⣤⠤⢤⡀⠀⠀',
      '⠀⠀⣇⠀⠀⠀⠀⢸⣿⣿⣿⣶⣾⣷⠀⠀',
      '⠀⢰⠃⠀⠀⠀⠀⠀⠉⠉⠛⠿⣿⡟⠀⠀',
      '⠖⣺⣀⠀⣤⠀⠀⠀⠀⠀⣤⠀⣐⣟⡒⠂',
      '⠩⢿⡏⢉⣆⠀⠀⠛⠂⠀⢠⣋⠙⡿⠍⠀',
      '⠀⠀⠛⡏⣸⣶⣤⠤⢤⣶⣮⢈⡟⠁⠀⠀',
      '⠀⠀⠀⢸⣿⣿⣿⣿⣿⣿⣿⣯⠀⠀⠀⠀',
      '⠀⠀⠀⣿⣿⣿⣿⣿⣿⣿⣿⣿⡆⠀⠀⠀',
      '⠀⠀⠀⠸⣦⡀⠀⣸⡀⠀⣠⡞⠀⠀⠀⠀',
      '⠀⠀⠀⠀⠀⠉⠉⠁⠉⠉⠀⠀⠀⠀⠀⠀',
    ].join('\n'),
  },
  {
    id: 'bunny-rest',
    category: 'cute',
    title: 'Lapin Allongé',
    art: [
      '⠀⣠⠔⠛⠳⡄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
      '⢀⡍⠀⠀⠀⢹⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
      '⠈⣧⠀⠀⠀⠘⣧⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
      '⠀⠘⣆⠀⠀⠀⡸⠏⠑⢢⡴⠶⠦⢤⣄⣀⠀⠀⠀⠀⠀⠀⠀',
      '⠀⠀⠘⠷⣄⠀⣸⡤⣤⠏⠀⠀⠀⠀⠀⠈⠛⡖⠊⠳⠀⠀⠀',
      '⠀⠀⠀⠀⢈⡟⠁⢀⡀⠀⠀⠀⠀⠀⠀⠀⠘⠤⣀⡴⣏⠀⠀',
      '⠀⠀⠀⠀⣾⠁⠀⠞⠙⠂⠀⠀⠀⠀⠀⢀⣄⡀⠁⣄⢹⡆⠀',
      '⠀⠀⠀⠀⠘⣦⡀⠀⠀⠀⠻⠤⠤⣤⠀⠉⠀⠃⢀⣼⠀⢷⠀',
      '⠀⠀⠀⠀⠀⠈⠙⠒⠶⢤⣤⣄⣀⣀⠀⠄⠀⢀⡡⠋⠀⠈⡇',
      '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠉⠉⠉⠉⠻⣏⠀⠀⠀⢠⡯',
      '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠛⠲⠾⠋⠀',
    ].join('\n'),
  },
  {
    id: 'cute-paw',
    category: 'cute',
    title: 'Patte Mignonne',
    art: [
      '⠀⠀⠀⢀⣴⣦⣴⣦⡀⠀⠀⠀',
      '⠀⢠⣴⣬⠻⠟⠻⠟⣥⣦⡄⠀',
      '⠀⠘⠻⠛⢀⣀⣀⡀⠛⠟⠃⠀',
      '⠀⠀⠀⣴⣿⣿⣿⣿⣦⠀⠀⠀',
      '⠀⠀⠀⠻⣿⣿⣿⣿⠟⠀⠀⠀',
      '⠀⠀⠀⠀⠈⠉⠉⠁⠀⠀⠀⠀',
    ].join('\n'),
  },
  {
    id: 'kitty-peek',
    category: 'cute',
    title: 'Chaton',
    art: [
      '⠀⣰⣷⡀⠀⠀⠀⢀⣾⣆⠀',
      '⢀⣿⣿⣷⣤⣤⣤⣾⣿⣿⡀',
      '⢸⣿⣿⣿⣿⣿⣿⣿⣿⣿⡇',
      '⢸⣿⠀⠛⠀⠈⠀⠛⠀⣿⡇',
      '⠀⠻⣆⠀⠀⠶⠀⠀⣰⠟⠀',
      '⠀⠀⠉⠛⠒⠒⠒⠛⠉⠀⠀',
    ].join('\n'),
  },
  {
    id: 'heart-dots',
    category: 'hearts',
    title: 'Grand Cœur',
    art: [
      '⠀⣠⣶⣿⣿⣷⣄⠀⠀⣠⣾⣿⣿⣶⣄⠀',
      '⢰⣿⣿⣿⣿⣿⣿⣷⣼⣿⣿⣿⣿⣿⣿⡆',
      '⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿',
      '⢻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡟',
      '⠀⢻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡟⠀',
      '⠀⠀⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠟⠀⠀',
      '⠀⠀⠀⠙⣿⣿⣿⣿⣿⣿⣿⣿⠋⠀⠀⠀',
      '⠀⠀⠀⠀⠈⠻⣿⣿⣿⣿⠟⠁⠀⠀⠀⠀',
      '⠀⠀⠀⠀⠀⠀⠈⠻⠟⠁⠀⠀⠀⠀⠀⠀',
    ].join('\n'),
  },
  {
    id: 'double-hearts',
    category: 'hearts',
    title: 'Cœurs Doux',
    art: [
      '⠀⣠⣤⣄⠀⣠⣤⣄⠀⠀⠀⠀⠀⠀',
      '⢰⣿⣿⣿⣷⣿⣿⣿⡆⠀⢀⣤⣤⠀',
      '⠘⣿⣿⣿⣿⣿⣿⣿⠃⠀⢸⣿⣿⠀',
      '⠀⠙⣿⣿⣿⣿⣿⠋⠀⠀⠈⠿⠏⠀',
      '⠀⠀⠈⠻⣿⠟⠁⠀⠀⠀⠀⠀⠀⠀',
    ].join('\n'),
  },
  {
    id: 'flower-dots',
    category: 'nature',
    title: 'Fleur',
    art: [
      '⠀⠀⠀⠀⢠⣶⣶⡄⠀⠀⠀⠀',
      '⠀⣠⣤⣄⠹⣿⣿⠏⣠⣤⣄⠀',
      '⠰⣿⣿⣿⢂⣴⣦⡐⣿⣿⣿⠆',
      '⠀⠈⢉⣡⣌⠻⠟⣡⣌⡉⠁⠀',
      '⠀⠀⣿⣿⣿⡇⢸⣿⣿⣿⠀⠀',
      '⠀⠀⠈⠙⠉⠀⠀⠉⠋⠁⠀⠀',
    ].join('\n'),
  },
  {
    id: 'crown-dots',
    category: 'nature',
    title: 'Couronne',
    art: [
      '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
      '⠀⠀⠀⠀⠀⢸⡆⠀⠀⠀⠀⠀',
      '⠀⠀⣸⡇⠀⣾⣧⠀⣸⡇⠀⠀',
      '⠀⢀⣿⣿⣠⣿⣿⣀⣿⣿⡀⠀',
      '⠀⢸⣿⣿⣿⣿⣿⣿⣿⣿⡇⠀',
      '⠀⠘⠛⠛⠛⠛⠛⠛⠛⠛⠃⠀',
    ].join('\n'),
  },
  {
    id: 'sparkle-moon',
    category: 'nature',
    title: 'Lune & Étoile',
    art: [
      '⠀⠀⢀⣠⣴⣶⣄⠀⠀⠀⣤⠀',
      '⠀⣰⣿⣿⣿⣿⠟⠀⠀⣼⣿⣧',
      '⢰⣿⣿⣿⡿⠁⠀⠀⠀⠈⠿⠁',
      '⢸⣿⣿⣿⡇⠀⠀⠀⠀⠀⠀⠀',
      '⠈⢿⣿⣿⣿⣦⡀⠀⠀⠀⠀⠀',
      '⠀⠈⠻⣿⣿⣿⣿⣶⣦⣄⠀⠀',
    ].join('\n'),
  },
];

export type BrailleRenderMode = 'atkinson' | 'threshold' | 'edge';

export interface BrailleConvertOptions {
  /** Number of Braille characters per row (each char = 2px wide). */
  widthChars?: number;
  /** Invert light vs dark pixels. */
  invert?: boolean;
  /** Luminance / sensitivity threshold 0..255 (higher = more dots). */
  threshold?: number;
  /** Render algorithm: atkinson (photo), threshold (dessin/net), edge (contours). */
  mode?: BrailleRenderMode;
  /** Normalize dynamic range automatically so washed-out or dark images stay legible. */
  autoContrast?: boolean;
}

// Standard Unicode Braille dot bit positions for a 2x4 pixel block:
// (0,0)=0x01, (0,1)=0x02, (0,2)=0x04, (0,3)=0x40
// (1,0)=0x08, (1,1)=0x10, (1,2)=0x20, (1,3)=0x80
const DOT_BITS: readonly [number, number, number][] = [
  [0, 0, 0x01],
  [0, 1, 0x02],
  [0, 2, 0x04],
  [0, 3, 0x40],
  [1, 0, 0x08],
  [1, 1, 0x10],
  [1, 2, 0x20],
  [1, 3, 0x80],
];

/**
 * Multi-step progressive downsampling prevents harsh aliasing on high-res mobile photos.
 */
function downsampleImageClean(
  img: HTMLImageElement,
  targetW: number,
  targetH: number
): HTMLCanvasElement | null {
  let curW = Math.max(1, img.naturalWidth || img.width);
  let curH = Math.max(1, img.naturalHeight || img.height);

  let srcCanvas = document.createElement('canvas');
  srcCanvas.width = curW;
  srcCanvas.height = curH;
  const sCtx = srcCanvas.getContext('2d');
  if (!sCtx) return null;
  sCtx.fillStyle = '#FFFFFF';
  sCtx.fillRect(0, 0, curW, curH);
  sCtx.drawImage(img, 0, 0, curW, curH);

  while (curW * 0.5 > targetW && curH * 0.5 > targetH) {
    const nextW = Math.max(targetW, Math.round(curW * 0.5));
    const nextH = Math.max(targetH, Math.round(curH * 0.5));
    const stepCanvas = document.createElement('canvas');
    stepCanvas.width = nextW;
    stepCanvas.height = nextH;
    const stepCtx = stepCanvas.getContext('2d');
    if (!stepCtx) break;
    stepCtx.imageSmoothingEnabled = true;
    stepCtx.imageSmoothingQuality = 'high';
    stepCtx.drawImage(srcCanvas, 0, 0, nextW, nextH);
    srcCanvas = stepCanvas;
    curW = nextW;
    curH = nextH;
  }

  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = targetW;
  finalCanvas.height = targetH;
  const fCtx = finalCanvas.getContext('2d');
  if (!fCtx) return null;
  fCtx.fillStyle = '#FFFFFF';
  fCtx.fillRect(0, 0, targetW, targetH);
  fCtx.imageSmoothingEnabled = true;
  fCtx.imageSmoothingQuality = 'high';
  fCtx.drawImage(srcCanvas, 0, 0, targetW, targetH);
  return finalCanvas;
}

/**
 * Converts an HTMLImageElement into accurate Unicode Braille dot art (U+2800..U+28FF)
 * using progressive downsampling, percentile auto-contrast, unsharp edge crispness,
 * and Atkinson / Threshold / Sobel-Edge rendering.
 */
export function imageElementToBraille(
  img: HTMLImageElement,
  options: BrailleConvertOptions = {}
): string {
  const widthChars = Math.max(16, Math.min(54, options.widthChars ?? 34));
  const invert = Boolean(options.invert);
  const threshold = options.threshold ?? 132;
  const mode: BrailleRenderMode = options.mode ?? 'atkinson';
  const autoContrast = options.autoContrast ?? true;

  const pixelW = widthChars * 2;
  const srcW = Math.max(1, img.naturalWidth || img.width);
  const srcH = Math.max(1, img.naturalHeight || img.height);
  // Compensate slightly for ~1.06 line-height on Braille rows so circles stay round
  const correctedAspect = (srcH / srcW) * 0.94;
  const rawPixelH = Math.round(pixelW * correctedAspect);
  const maxPixelH = 176; // up to 44 Braille rows so tall portraits keep full shape
  const clampedH = Math.max(12, Math.min(maxPixelH, rawPixelH));
  const pixelH = Math.max(4, Math.round(clampedH / 4) * 4);

  const canvas = downsampleImageClean(img, pixelW, pixelH);
  if (!canvas) return '';
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const { data } = ctx.getImageData(0, 0, pixelW, pixelH);
  const count = pixelW * pixelH;
  const rawLuma = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    rawLuma[i] = invert ? 255 - lum : lum;
  }

  // Percentile-based auto-levels (ignores extreme 2% highlights/shadows)
  const luma = new Float32Array(count);
  if (autoContrast) {
    const sorted = Float32Array.from(rawLuma).sort();
    const low = sorted[Math.floor(count * 0.02)] ?? 0;
    const high = sorted[Math.min(count - 1, Math.floor(count * 0.98))] ?? 255;
    const span = high - low;
    if (span > 18) {
      for (let i = 0; i < count; i++) {
        const stretched = ((rawLuma[i] - low) / span) * 255;
        luma[i] = Math.max(0, Math.min(255, stretched));
      }
    } else {
      luma.set(rawLuma);
    }
  } else {
    luma.set(rawLuma);
  }

  // Subtle 3x3 unsharp boost so eyes, contours, and linework stay super crisp
  const sharpened = new Float32Array(luma);
  const sharpStrength = mode === 'threshold' ? 0.55 : 0.35;
  for (let y = 1; y < pixelH - 1; y++) {
    for (let x = 1; x < pixelW - 1; x++) {
      const idx = y * pixelW + x;
      const blur =
        (luma[idx - pixelW] +
          luma[idx + pixelW] +
          luma[idx - 1] +
          luma[idx + 1]) *
        0.25;
      const val = luma[idx] + sharpStrength * (luma[idx] - blur);
      sharpened[idx] = Math.max(0, Math.min(255, val));
    }
  }

  const binary = new Uint8Array(count);

  if (mode === 'edge') {
    // Sobel edge detector + deep shadow core -> faithful sketch-style Braille dots
    const edgeThreshold = Math.max(24, Math.min(180, 260 - threshold));
    for (let y = 1; y < pixelH - 1; y++) {
      for (let x = 1; x < pixelW - 1; x++) {
        const tl = sharpened[(y - 1) * pixelW + (x - 1)];
        const tc = sharpened[(y - 1) * pixelW + x];
        const tr = sharpened[(y - 1) * pixelW + (x + 1)];
        const ml = sharpened[y * pixelW + (x - 1)];
        const mr = sharpened[y * pixelW + (x + 1)];
        const bl = sharpened[(y + 1) * pixelW + (x - 1)];
        const bc = sharpened[(y + 1) * pixelW + x];
        const br = sharpened[(y + 1) * pixelW + (x + 1)];

        const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
        const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
        const mag = Math.sqrt(gx * gx + gy * gy) * 0.45;
        const center = sharpened[y * pixelW + x];
        binary[y * pixelW + x] = mag > edgeThreshold || center < 32 ? 1 : 0;
      }
    }
  } else if (mode === 'threshold') {
    for (let i = 0; i < count; i++) {
      binary[i] = sharpened[i] < threshold ? 1 : 0;
    }
  } else {
    // Atkinson dithering (propagates 6/8 of error across 6 neighbors):
    // Produces far cleaner contours & highlights than Floyd-Steinberg on faces/illustrations
    const work = new Float32Array(sharpened);
    for (let y = 0; y < pixelH; y++) {
      for (let x = 0; x < pixelW; x++) {
        const idx = y * pixelW + x;
        const oldVal = work[idx];
        const isDot = oldVal < threshold ? 1 : 0;
        binary[idx] = isDot;
        const err = (oldVal - (isDot ? 0 : 255)) / 8;

        if (x + 1 < pixelW) work[idx + 1] += err;
        if (x + 2 < pixelW) work[idx + 2] += err;
        if (y + 1 < pixelH) {
          if (x - 1 >= 0) work[(y + 1) * pixelW + (x - 1)] += err;
          work[(y + 1) * pixelW + x] += err;
          if (x + 1 < pixelW) work[(y + 1) * pixelW + (x + 1)] += err;
        }
        if (y + 2 < pixelH) {
          work[(y + 2) * pixelW + x] += err;
        }
      }
    }
  }

  const lines: string[] = [];
  for (let cy = 0; cy < pixelH; cy += 4) {
    let rowStr = '';
    for (let cx = 0; cx < pixelW; cx += 2) {
      let mask = 0;
      for (const [dx, dy, bit] of DOT_BITS) {
        const px = cx + dx;
        const py = cy + dy;
        if (px < pixelW && py < pixelH && binary[py * pixelW + px] === 1) {
          mask |= bit;
        }
      }
      rowStr += String.fromCodePoint(0x2800 + mask);
    }
    // Trim trailing empty Braille spaces to keep message lines compact
    lines.push(rowStr.replace(/\u2800+$/g, ''));
  }

  // Trim completely blank top/bottom rows
  while (lines.length > 1 && lines[0].length === 0) lines.shift();
  while (lines.length > 1 && lines[lines.length - 1].length === 0) lines.pop();

  return lines.join('\n');
}

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Impossible de lire cette image.'));
    };
    img.src = objectUrl;
  });
}

export function isBrailleArt(text: string): boolean {
  return /[\u2800-\u28FF]/.test(text) && text.includes('\n');
}
