// Classifies an RGB triplet into a named color from namedColors.js.
// Rule-based HSL classification — more predictable than nearest-neighbor
// in RGB space and easier to tune.

import { rgbToHsl } from './colorMath';

// Given HSL, return the canonical color key (matches NAMED_COLORS / MATCHES).
export function classifyColor(r, g, b) {
  const { h, s, l } = rgbToHsl(r, g, b);

  // ---- Pure neutrals (very low saturation) ----
  if (s < 10) {
    if (l < 10) return 'black';
    if (l < 28) return 'charcoal';
    if (l < 55) return 'grey';
    if (l < 80) return 'light_grey';
    if (l < 93) return 'off_white';
    return 'white';
  }
  // Very light with slight tint -> still read as white / off-white.
  if (s < 18 && l > 92) return 'white';
  if (s < 18 && l > 80) return 'off_white';

  // ---- Earthy warm pastels (beige / khaki / tan / brown) ----
  // Low-to-medium saturation in the warm hue range. Split by hue:
  //   orange-side (h 15–35)  -> tan / brown leaning
  //   yellow-side (h 35–55)  -> khaki / beige leaning
  if (h >= 15 && h <= 55 && s < 45) {
    if (l > 78) return 'off_white';
    if (l > 65) return 'beige';
    const orangeSide = h < 35;
    if (orangeSide) {
      if (l > 45) return 'tan';
      if (l > 22) return 'brown';
      return 'chocolate';
    } else {
      if (l > 48) return 'khaki';
      if (l > 32) return 'tan';
      if (l > 18) return 'brown';
      return 'chocolate';
    }
  }

  // ---- Chromatic classification by hue ----
  // Hue wheel: 0=red, 60=yellow, 120=green, 180=cyan, 240=blue, 300=magenta.

  // Red / pink / maroon (0–15 and 345–360)
  if (h < 15 || h >= 345) {
    if (l < 28) return 'maroon';
    if (l < 48) return 'red';
    if (l < 56 && s > 70) return 'red';   // very saturated mid-L still reads as red
    if (s < 45)  return 'pale_pink';
    if (l < 70) return 'coral';
    if (l < 82) return 'blush_pink';
    return 'pale_pink';
  }

  // Orange / rust / peach / brown (15–40)
  if (h < 40) {
    if (l < 22) return 'chocolate';
    if (l < 40 && s > 55) return 'rust';
    if (l < 40) return 'brown';
    if (l < 60) return 'orange';
    if (l < 80) return 'peach';
    return 'off_white';
  }

  // Yellow / mustard / gold (40–65)
  if (h < 65) {
    if (l < 30) return 'chocolate';
    if (l < 55) return 'mustard';
    if (l < 75) return 'yellow';
    return 'off_white';
  }

  // Olive / green / emerald / mint / sage (65–165)
  if (h < 165) {
    if (h < 95 && l < 40) return 'olive';
    if (h < 95 && l < 65 && s < 50) return 'sage';
    if (s > 55 && l >= 20 && l < 55) return 'emerald';
    if (l < 35) return 'forest_green';
    if (l < 55) return 'green';
    return 'mint';
  }

  // Teal / cyan (165–200)
  if (h < 200) {
    if (l < 40) return 'teal';
    if (l < 70) return 'sky_blue';
    return 'light_blue';
  }

  // Blues (200–255)
  if (h < 255) {
    if (l < 22) return 'navy';
    if (l < 50 && s < 55) return 'denim';   // checked before 'blue' so darker low-sat blues win
    if (l < 35) return 'blue';
    if (l < 55) return 'royal_blue';
    if (l < 75) return 'sky_blue';
    return 'light_blue';
  }

  // Purple / lavender / plum (255–315)
  if (h < 315) {
    if (l < 28) return 'plum';
    if (l < 55) return 'purple';
    return 'lavender';
  }

  // Magenta / hot pink (315–345)
  if (l < 60) return 'hot_pink';
  if (s > 55) return 'pink';
  return 'blush_pink';
}

// Hue-based category tag shown as a subtitle ("a warm neutral",
// "a cool tone", etc.) — purely cosmetic.
export function hueFamily(r, g, b) {
  const { h, s, l } = rgbToHsl(r, g, b);
  if (s < 12) return 'neutral';
  if (h < 40 || h >= 320) return 'warm';
  if (h < 80) return 'earthy';
  if (h < 170) return 'green';
  if (h < 260) return 'cool';
  return 'jewel';
}
