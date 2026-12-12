// Named color reference library.
// Each entry: canonical name, display label, hex for UI swatch,
// and HSL ranges used for classification in colorNaming.js.

export const NAMED_COLORS = {
  white:        { label: 'White',        hex: '#F5F5F2' },
  off_white:    { label: 'Off White',    hex: '#EDE6D6' },
  beige:        { label: 'Beige',        hex: '#D8C7A4' },
  khaki:        { label: 'Khaki',        hex: '#A89968' },
  tan:          { label: 'Tan',          hex: '#B88C5A' },
  brown:        { label: 'Brown',        hex: '#5E3A1F' },
  chocolate:    { label: 'Chocolate',    hex: '#3B2416' },

  light_grey:   { label: 'Light Grey',   hex: '#C9C9C9' },
  grey:         { label: 'Grey',         hex: '#808080' },
  charcoal:     { label: 'Charcoal',     hex: '#36393F' },
  black:        { label: 'Black',        hex: '#111111' },

  pale_pink:    { label: 'Pale Pink',    hex: '#F7C9CE' },
  blush_pink:   { label: 'Blush Pink',   hex: '#E8A3AE' },
  pink:         { label: 'Pink',         hex: '#E0637E' },
  hot_pink:     { label: 'Hot Pink',     hex: '#D8336A' },
  coral:        { label: 'Coral',        hex: '#E87A63' },

  red:          { label: 'Red',          hex: '#C42F2F' },
  maroon:       { label: 'Maroon',       hex: '#5E1414' },
  rust:         { label: 'Rust',         hex: '#9E4A24' },

  orange:       { label: 'Orange',       hex: '#E5792A' },
  peach:        { label: 'Peach',        hex: '#F2B391' },
  mustard:      { label: 'Mustard',      hex: '#C9A227' },
  gold:         { label: 'Gold',         hex: '#C9A227' },
  yellow:       { label: 'Yellow',       hex: '#E8C530' },

  olive:        { label: 'Olive',        hex: '#5F6A29' },
  mint:         { label: 'Mint',         hex: '#9FD6B6' },
  sage:         { label: 'Sage',         hex: '#91A87B' },
  forest_green: { label: 'Forest Green', hex: '#254B30' },
  green:        { label: 'Green',        hex: '#2F7A41' },
  emerald:      { label: 'Emerald',      hex: '#0E7C5A' },

  teal:         { label: 'Teal',         hex: '#1B6E7C' },
  sky_blue:     { label: 'Sky Blue',     hex: '#7FB8D9' },
  light_blue:   { label: 'Light Blue',   hex: '#A7CDE0' },
  royal_blue:   { label: 'Royal Blue',   hex: '#1F3FAE' },
  blue:         { label: 'Blue',         hex: '#2A58B0' },
  navy:         { label: 'Navy',         hex: '#15244A' },
  denim:        { label: 'Denim',        hex: '#4A6B8A' },

  lavender:     { label: 'Lavender',     hex: '#B9A7D6' },
  purple:       { label: 'Purple',       hex: '#6B3FA0' },
  plum:         { label: 'Plum',         hex: '#4A1F45' },

  silver:       { label: 'Silver',       hex: '#B8B8B8' },

  // ---- Tie-specific colors (slightly different shades than apparel) ----
  // Separated so tie suggestions don't pollute shirt/trouser matches.
  burgundy_tie:     { label: 'Burgundy',       hex: '#6B1E2F' },
  oxblood_tie:      { label: 'Oxblood',        hex: '#4A1414' },
  gold_tie:         { label: 'Gold',           hex: '#B8860B' },
  silver_tie:       { label: 'Silver',         hex: '#B8B8B8' },
  black_tie:        { label: 'Black',          hex: '#0E0E0E' },
  brown_tie:        { label: 'Brown',          hex: '#5E3A1F' },
  forest_green_tie: { label: 'Forest Green',   hex: '#254B30' },
  sage_tie:         { label: 'Sage',           hex: '#91A87B' },
  lavender_tie:     { label: 'Lavender',       hex: '#B9A7D6' },
};
