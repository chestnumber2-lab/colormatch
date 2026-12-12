// Dominant-color extraction from a captured JPEG frame.
//
// Strategy:
//   1. Decode the base64 JPEG into raw pixel data (jpeg-js).
//   2. Sample pixels only from a center crop (the scan reticle area)
//      so background clothing / walls / floor don't pollute the read.
//   3. Bucket pixels into an HSL histogram to find the dominant
//      hue+lightness region, then average the pixels in that bucket.
//   4. Return both the dominant color and the overall average
//      luminance (used to decide whether to turn the torch on).

import jpeg from 'jpeg-js';
import { Buffer } from 'buffer';
import { luminance, rgbToHsl } from './colorMath';

// Decode a base64 JPEG string into { width, height, data (Uint8Array RGBA) }.
function decodeBase64Jpeg(base64) {
  const bytes = Buffer.from(base64, 'base64');
  // useTArray:true gives a Uint8Array; faster in JS engines.
  return jpeg.decode(bytes, { useTArray: true, maxMemoryUsageInMB: 128 });
}

// Sample pixels from the center CROP_RATIO of the image.
// Note: images are pre-resized to ~80px wide by the caller (Scanner), so
// we widen the crop ratio here to keep enough pixels to be statistically
// meaningful while still avoiding the extreme edges.
function sampleCenterPixels(decoded, cropRatio = 0.6, maxSamples = 1200) {
  const { width, height, data } = decoded;
  const cropW = Math.floor(width * cropRatio);
  const cropH = Math.floor(height * cropRatio);
  const x0 = Math.floor((width - cropW) / 2);
  const y0 = Math.floor((height - cropH) / 2);

  const totalCropPixels = cropW * cropH;
  const step = Math.max(1, Math.floor(Math.sqrt(totalCropPixels / maxSamples)));

  const pixels = [];
  for (let y = y0; y < y0 + cropH; y += step) {
    for (let x = x0; x < x0 + cropW; x += step) {
      const i = (y * width + x) * 4;
      pixels.push([data[i], data[i + 1], data[i + 2]]);
    }
  }
  return pixels;
}

// Overall luminance across the whole image (not just the reticle) —
// this is what we use to decide whether lighting is too low.
function averageLuminance(decoded, maxSamples = 600) {
  const { width, height, data } = decoded;
  const step = Math.max(1, Math.floor(Math.sqrt((width * height) / maxSamples)));
  let sum = 0;
  let count = 0;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      sum += luminance(data[i], data[i + 1], data[i + 2]);
      count++;
    }
  }
  return count ? sum / count : 0;
}

// Bucket pixels by (hue bin, lightness bin, saturation band) to find
// the dominant region, then average the pixels in it.
function dominantColorFromPixels(pixels) {
  if (pixels.length === 0) return null;

  // Quantization granularity.
  const HUE_BINS = 12;         // 30° per bin
  const LIGHT_BINS = 4;        // very dark / dark / mid / light
  const SAT_LOW = 15;          // below this s% -> treat as neutral (grey/white/black)

  const buckets = new Map();

  for (const [r, g, b] of pixels) {
    const { h, s, l } = rgbToHsl(r, g, b);

    let key;
    if (s < SAT_LOW) {
      // Neutral: bucket only by lightness.
      const lightBin = Math.min(LIGHT_BINS - 1, Math.floor((l / 100) * LIGHT_BINS));
      key = `N:${lightBin}`;
    } else {
      const hueBin = Math.floor(((h % 360) / 360) * HUE_BINS);
      const lightBin = Math.min(LIGHT_BINS - 1, Math.floor((l / 100) * LIGHT_BINS));
      key = `C:${hueBin}:${lightBin}`;
    }

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { count: 0, r: 0, g: 0, b: 0 };
      buckets.set(key, bucket);
    }
    bucket.count++;
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
  }

  // Pick the bucket with the highest count.
  let best = null;
  for (const bucket of buckets.values()) {
    if (!best || bucket.count > best.count) best = bucket;
  }

  return {
    r: Math.round(best.r / best.count),
    g: Math.round(best.g / best.count),
    b: Math.round(best.b / best.count),
    fraction: best.count / pixels.length, // how confident
  };
}

// Public entry point.
// Input: base64 JPEG string.
// Output: { color: {r,g,b,fraction}, avgLuminance } or null on decode failure.
export function analyzeFrame(base64Jpeg) {
  try {
    const decoded = decodeBase64Jpeg(base64Jpeg);
    const pixels = sampleCenterPixels(decoded);
    const color = dominantColorFromPixels(pixels);
    const avgLuminance = averageLuminance(decoded);
    return { color, avgLuminance };
  } catch (err) {
    // JPEG decode can fail on truncated frames — caller should just skip.
    console.warn('analyzeFrame failed:', err?.message);
    return null;
  }
}
