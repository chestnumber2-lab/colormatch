// Given a detected color key + gender + which garment was scanned,
// return matching color swatches for the OTHER garment half, plus
// optional blazer and tie suggestions (men only, when includeBlazerTie).

import { MATCHES, FALLBACK } from '../data/matches';
import { NAMED_COLORS } from '../data/namedColors';

/**
 * @param colorKey      Detected color key (e.g. "navy")
 * @param gender        "men" | "women"
 * @param scannedPart   "upper" | "lower" — which part the user said
 *                      they pointed the camera at
 * @param includeBlazerTie  boolean — if true & gender === "men", also
 *                          return blazer and tie suggestions
 */
export function getMatches(colorKey, gender, scannedPart, includeBlazerTie = false) {
  const entry = MATCHES[colorKey] || FALLBACK;

  // If they scanned a bottom, suggest tops (and vice versa).
  const direction = scannedPart === 'lower' ? 'upperFromLower' : 'lowerFromUpper';
  const keys = entry[direction]?.[gender] || FALLBACK[direction][gender];

  const main = resolveSwatches(keys, 6);

  let blazer = [];
  let tie = [];
  if (includeBlazerTie && gender === 'men') {
    blazer = resolveSwatches(entry.blazer || FALLBACK.blazer, 4);
    tie    = resolveSwatches(entry.tie    || FALLBACK.tie,    4);
  }

  return { main, blazer, tie };
}

function resolveSwatches(keys, cap) {
  const seen = new Set();
  const out = [];
  for (const k of keys) {
    if (seen.has(k)) continue;
    seen.add(k);
    const named = NAMED_COLORS[k];
    if (named) out.push({ key: k, ...named });
    if (out.length >= cap) break;
  }
  return out;
}
