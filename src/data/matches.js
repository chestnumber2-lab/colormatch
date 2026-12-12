// Garment-aware color matching.
//
// Each detected color has two kinds of pair lists:
//   - upperFromLower[gender]: colors to wear as a TOP when the scanned
//     item is a TROUSER / SKIRT / BOTTOM.
//   - lowerFromUpper[gender]: colors to wear as a BOTTOM when the
//     scanned item is a SHIRT / TOP / DRESS TOP.
//
// Plus, for Men only (surfaced when the "Include blazer + tie" toggle
// is on):
//   - blazer: suggested blazer/jacket colors
//   - tie:    suggested tie colors
//
// Research sources used to refine these lists:
// - Black Lapel "Suit, Shirt and Tie Color Pairing" (navy/grey/black)
// - The Tie Bar "How to Mix & Match Your Suit Colors"
// - Men's Wearhouse grey & black suit guides
// - Who What Wear "Spring 2026 Colour Combinations" (women)
// - StyleGenAI "Couple Color Pairs" reel (burgundy+black, orange+cream,
//   lavender+grey, navy+camel, yellow+white)
//
// Convention: every list ends with safe neutrals so the UI never looks
// empty. Men lists favor muted/classic; women lists allow pastels,
// bolds, and higher contrast.

// ---------- helper: build a symmetric entry ----------
// Many colors have the same men/women pair list whether they're on top
// or bottom — define once, get both directions.
function sym(men, women, extras = {}) {
  return {
    upperFromLower: { men, women },
    lowerFromUpper: { men, women },
    ...extras,
  };
}

export const MATCHES = {
  // ========================= NEUTRALS =========================
  white: {
    upperFromLower: {
      men:   ['navy', 'light_blue', 'maroon', 'pale_pink', 'olive', 'charcoal'],
      women: ['navy', 'black', 'red', 'blush_pink', 'sage', 'mustard', 'lavender'],
    },
    lowerFromUpper: {
      men:   ['navy', 'charcoal', 'denim', 'khaki', 'olive'],
      women: ['navy', 'black', 'denim', 'beige', 'khaki', 'blush_pink'],
    },
    blazer: ['navy', 'charcoal', 'beige', 'maroon'],
    tie:    ['navy', 'maroon', 'silver', 'burgundy_tie'],
  },

  off_white: sym(
    ['navy', 'brown', 'olive', 'denim', 'maroon', 'rust'],
    ['rust', 'olive', 'plum', 'navy', 'mustard', 'sage', 'orange'],
    { blazer: ['navy', 'brown', 'olive'], tie: ['navy', 'maroon', 'brown_tie'] }
  ),

  beige: {
    upperFromLower: {
      men:   ['navy', 'maroon', 'forest_green', 'white', 'denim', 'rust'],
      women: ['maroon', 'emerald', 'navy', 'white', 'rust', 'blush_pink'],
    },
    lowerFromUpper: {
      men:   ['navy', 'brown', 'forest_green', 'maroon', 'charcoal'],
      women: ['navy', 'blush_pink', 'brown', 'white', 'rust'],
    },
    blazer: ['navy', 'brown', 'maroon'],
    tie:    ['navy', 'brown_tie', 'maroon', 'forest_green_tie'],
  },

  khaki: {
    upperFromLower: {
      men:   ['white', 'navy', 'light_blue', 'maroon', 'olive', 'denim'],
      women: ['white', 'blush_pink', 'coral', 'emerald', 'rust', 'navy'],
    },
    lowerFromUpper: sym(['white', 'navy'], ['white', 'navy']).lowerFromUpper,
    blazer: ['navy', 'charcoal', 'brown'],
    tie:    ['navy', 'maroon', 'brown_tie'],
  },

  tan: {
    upperFromLower: {
      men:   ['white', 'navy', 'denim', 'forest_green', 'maroon', 'light_blue'],
      women: ['white', 'emerald', 'navy', 'plum', 'blush_pink', 'black'],
    },
    lowerFromUpper: {
      men:   ['white', 'navy', 'denim', 'olive'],
      women: ['white', 'navy', 'denim', 'black'],
    },
    blazer: ['navy', 'brown', 'charcoal'],
    tie:    ['navy', 'brown_tie', 'oxblood_tie'],
  },

  brown: sym(
    ['white', 'beige', 'sky_blue', 'olive', 'mustard', 'pale_pink'],
    ['beige', 'mint', 'mustard', 'blush_pink', 'white', 'gold'],
    { blazer: ['beige', 'navy'], tie: ['sage_tie', 'oxblood_tie', 'gold_tie'] }
  ),

  chocolate: sym(
    ['beige', 'white', 'light_blue', 'mustard', 'pale_pink'],
    ['beige', 'blush_pink', 'gold', 'mint', 'white', 'pink'],
    { blazer: ['beige', 'navy'], tie: ['gold_tie', 'maroon'] }
  ),

  light_grey: {
    upperFromLower: {
      men:   ['navy', 'white', 'light_blue', 'maroon', 'lavender', 'pink'],
      women: ['navy', 'hot_pink', 'red', 'emerald', 'plum', 'lavender', 'white'],
    },
    lowerFromUpper: {
      men:   ['navy', 'charcoal', 'denim'],
      women: ['navy', 'black', 'denim'],
    },
    blazer: ['navy', 'charcoal', 'black'],
    tie:    ['navy', 'maroon', 'lavender_tie', 'burgundy_tie'],
  },

  grey: {
    upperFromLower: {
      men:   ['white', 'navy', 'light_blue', 'maroon', 'pink', 'lavender'],
      women: ['white', 'coral', 'mustard', 'plum', 'emerald', 'lavender', 'red'],
    },
    lowerFromUpper: {
      men:   ['navy', 'charcoal', 'denim', 'white'],
      women: ['navy', 'black', 'denim', 'white'],
    },
    blazer: ['navy', 'charcoal'],
    tie:    ['navy', 'maroon', 'burgundy_tie'],
  },

  charcoal: {
    upperFromLower: {
      men:   ['white', 'light_blue', 'light_grey', 'maroon', 'lavender'],
      women: ['white', 'pink', 'mint', 'mustard', 'lavender', 'blush_pink'],
    },
    lowerFromUpper: {
      men:   ['white', 'light_grey', 'denim'],
      women: ['white', 'light_grey', 'denim', 'black'],
    },
    blazer: ['charcoal', 'navy'],
    tie:    ['burgundy_tie', 'silver', 'navy'],
  },

  black: {
    upperFromLower: {
      men:   ['white', 'light_grey', 'light_blue', 'maroon', 'olive', 'lavender'],
      women: ['white', 'red', 'hot_pink', 'emerald', 'gold', 'blush_pink', 'lavender'],
    },
    lowerFromUpper: {
      men:   ['white', 'light_grey', 'denim'],
      women: ['white', 'denim', 'beige', 'blush_pink'],
    },
    blazer: ['black', 'charcoal', 'navy'],
    tie:    ['black_tie', 'silver', 'burgundy_tie'],
  },

  silver: sym(
    ['navy', 'charcoal', 'black', 'white'],
    ['navy', 'black', 'plum', 'emerald', 'white'],
    { blazer: ['charcoal', 'black'], tie: ['navy', 'burgundy_tie'] }
  ),

  // ========================= BLUES =========================
  navy: {
    upperFromLower: {
      men:   ['white', 'light_blue', 'light_grey', 'pale_pink', 'mustard', 'maroon', 'lavender'],
      women: ['white', 'blush_pink', 'mustard', 'coral', 'mint', 'lavender', 'red', 'gold'],
    },
    lowerFromUpper: {
      men:   ['white', 'khaki', 'tan', 'denim', 'light_grey', 'charcoal'],
      women: ['white', 'khaki', 'beige', 'denim', 'blush_pink'],
    },
    blazer: ['navy', 'charcoal', 'beige'],
    tie:    ['burgundy_tie', 'gold_tie', 'navy', 'silver'],
  },

  blue: {
    upperFromLower: {
      men:   ['white', 'khaki', 'beige', 'light_grey', 'maroon'],
      women: ['white', 'coral', 'blush_pink', 'mustard', 'peach'],
    },
    lowerFromUpper: {
      men:   ['white', 'khaki', 'beige', 'tan'],
      women: ['white', 'beige', 'denim', 'blush_pink'],
    },
    blazer: ['navy', 'charcoal'],
    tie:    ['navy', 'burgundy_tie'],
  },

  royal_blue: sym(
    ['white', 'light_grey', 'khaki', 'beige'],
    ['white', 'gold', 'blush_pink', 'mustard', 'silver', 'black'],
    { blazer: ['navy'], tie: ['silver', 'navy'] }
  ),

  denim: {
    upperFromLower: {
      men:   ['white', 'off_white', 'navy', 'olive', 'maroon', 'light_grey'],
      women: ['white', 'blush_pink', 'coral', 'mustard', 'sage', 'rust', 'red'],
    },
    lowerFromUpper: {
      men:   ['khaki', 'off_white', 'tan'],
      women: ['white', 'beige', 'khaki'],
    },
    blazer: ['navy', 'beige'],
    tie:    ['navy', 'burgundy_tie'],
  },

  sky_blue: sym(
    ['white', 'navy', 'khaki', 'beige', 'charcoal'],
    ['white', 'coral', 'blush_pink', 'mustard', 'navy', 'peach'],
    { blazer: ['navy', 'charcoal'], tie: ['navy', 'burgundy_tie', 'gold_tie'] }
  ),

  light_blue: sym(
    ['navy', 'white', 'charcoal', 'khaki'],
    ['white', 'coral', 'blush_pink', 'peach', 'navy'],
    { blazer: ['navy', 'charcoal'], tie: ['navy', 'burgundy_tie', 'gold_tie'] }
  ),

  teal: sym(
    ['white', 'beige', 'khaki', 'charcoal'],
    ['white', 'rust', 'coral', 'mustard', 'blush_pink'],
    { blazer: ['navy', 'charcoal'], tie: ['navy', 'gold_tie'] }
  ),

  // ========================= GREENS =========================
  forest_green: sym(
    ['white', 'beige', 'khaki', 'tan', 'off_white'],
    ['white', 'blush_pink', 'mustard', 'beige', 'rust', 'gold'],
    { blazer: ['beige', 'charcoal'], tie: ['burgundy_tie', 'gold_tie'] }
  ),

  green: {
    upperFromLower: {
      men:   ['white', 'beige', 'khaki', 'navy'],
      women: ['white', 'blush_pink', 'pale_pink', 'mustard', 'navy', 'beige'],
    },
    lowerFromUpper: {
      men:   ['white', 'khaki', 'beige', 'navy'],
      women: ['white', 'beige', 'denim', 'navy'],
    },
    blazer: ['navy', 'beige'],
    tie:    ['navy', 'gold_tie'],
  },

  emerald: sym(
    ['white', 'khaki', 'beige', 'charcoal', 'black'],
    ['white', 'gold', 'blush_pink', 'navy', 'beige', 'black'],
    { blazer: ['navy', 'black'], tie: ['gold_tie', 'navy'] }
  ),

  olive: sym(
    ['white', 'navy', 'beige', 'maroon', 'off_white'],
    ['white', 'blush_pink', 'rust', 'mustard', 'coral', 'black'],
    { blazer: ['beige', 'navy'], tie: ['burgundy_tie', 'brown_tie'] }
  ),

  sage: sym(
    ['white', 'beige', 'navy', 'charcoal'],
    ['white', 'blush_pink', 'coral', 'denim', 'off_white', 'rust'],
    { blazer: ['navy', 'beige'], tie: ['navy', 'brown_tie'] }
  ),

  mint: sym(
    ['white', 'navy', 'khaki', 'charcoal'],
    ['white', 'navy', 'blush_pink', 'coral', 'denim', 'chocolate'],
    { blazer: ['navy'], tie: ['navy'] }
  ),

  // ========================= REDS / PINKS =========================
  red: {
    upperFromLower: {
      men:   ['white', 'navy', 'charcoal', 'black', 'light_grey'],
      women: ['white', 'black', 'denim', 'navy', 'grey'],
    },
    lowerFromUpper: {
      men:   ['navy', 'charcoal', 'black', 'khaki'],
      women: ['white', 'black', 'denim', 'navy'],
    },
    blazer: ['navy', 'black'],
    tie:    ['navy', 'silver'],
  },

  // Burgundy + black is a signature high-end pair (StyleGenAI reel).
  maroon: {
    upperFromLower: {
      men:   ['white', 'beige', 'navy', 'khaki', 'light_grey', 'black'],
      women: ['white', 'beige', 'black', 'blush_pink', 'navy', 'gold', 'olive'],
    },
    lowerFromUpper: {
      men:   ['charcoal', 'black', 'navy', 'beige', 'khaki'],
      women: ['black', 'beige', 'navy', 'denim', 'white'],
    },
    blazer: ['charcoal', 'navy', 'beige'],
    tie:    ['navy', 'gold_tie', 'burgundy_tie'],
  },

  rust: sym(
    ['white', 'beige', 'navy', 'olive', 'off_white'],
    ['off_white', 'white', 'beige', 'denim', 'navy', 'sage', 'mustard'],
    { blazer: ['navy', 'beige'], tie: ['navy', 'brown_tie'] }
  ),

  coral: sym(
    ['white', 'navy', 'khaki', 'light_grey'],
    ['white', 'navy', 'denim', 'mint', 'sage', 'beige'],
    { blazer: ['navy'], tie: ['navy'] }
  ),

  pink: sym(
    ['white', 'navy', 'charcoal', 'light_grey'],
    ['white', 'navy', 'denim', 'grey', 'mint'],
    { blazer: ['navy', 'charcoal'], tie: ['navy', 'burgundy_tie'] }
  ),

  hot_pink: sym(
    ['white', 'charcoal', 'navy'],
    ['white', 'black', 'navy', 'denim', 'gold'],
    { blazer: ['black', 'navy'], tie: ['black_tie', 'navy'] }
  ),

  blush_pink: sym(
    ['white', 'navy', 'charcoal', 'light_grey'],
    ['white', 'navy', 'denim', 'sage', 'olive', 'grey', 'chocolate'],
    { blazer: ['navy', 'charcoal'], tie: ['navy', 'burgundy_tie'] }
  ),

  pale_pink: sym(
    ['navy', 'white', 'charcoal', 'light_grey'],
    ['white', 'denim', 'navy', 'sage', 'grey', 'chocolate'],
    { blazer: ['navy', 'charcoal'], tie: ['navy'] }
  ),

  // ========================= ORANGES / YELLOWS =========================
  // Orange + cream is the premium pair (StyleGenAI reel).
  orange: {
    upperFromLower: {
      men:   ['white', 'off_white', 'navy', 'denim', 'charcoal'],
      women: ['off_white', 'white', 'navy', 'denim', 'black', 'blush_pink'],
    },
    lowerFromUpper: {
      men:   ['off_white', 'white', 'navy', 'khaki'],
      women: ['off_white', 'white', 'navy', 'denim', 'black'],
    },
    blazer: ['navy', 'charcoal'],
    tie:    ['navy'],
  },

  peach: sym(
    ['white', 'navy', 'khaki', 'denim'],
    ['white', 'navy', 'denim', 'sage', 'mint', 'beige'],
    { blazer: ['navy', 'beige'], tie: ['navy'] }
  ),

  mustard: sym(
    ['white', 'navy', 'denim', 'charcoal', 'olive'],
    ['white', 'navy', 'denim', 'black', 'rust', 'blush_pink', 'chocolate'],
    { blazer: ['navy', 'charcoal'], tie: ['navy', 'brown_tie'] }
  ),

  gold: sym(
    ['navy', 'charcoal', 'white', 'black'],
    ['navy', 'black', 'emerald', 'plum', 'white'],
    { blazer: ['navy', 'black'], tie: ['navy', 'black_tie'] }
  ),

  // Butter yellow + white is a top spring 2026 combo (Who What Wear).
  yellow: {
    upperFromLower: {
      men:   ['white', 'navy', 'denim', 'charcoal', 'khaki'],
      women: ['white', 'navy', 'denim', 'black', 'grey', 'off_white'],
    },
    lowerFromUpper: {
      men:   ['white', 'navy', 'denim', 'off_white'],
      women: ['white', 'off_white', 'navy', 'denim', 'black'],
    },
    blazer: ['navy', 'charcoal'],
    tie:    ['navy'],
  },

  // ========================= PURPLES =========================
  // Lavender + grey and lavender + white are current trend pairs.
  lavender: sym(
    ['white', 'navy', 'charcoal', 'light_grey', 'grey'],
    ['white', 'navy', 'denim', 'grey', 'sage', 'black'],
    { blazer: ['navy', 'charcoal'], tie: ['navy', 'lavender_tie'] }
  ),

  purple: sym(
    ['white', 'light_grey', 'charcoal'],
    ['white', 'gold', 'black', 'blush_pink', 'grey'],
    { blazer: ['navy', 'charcoal'], tie: ['navy', 'silver'] }
  ),

  plum: sym(
    ['white', 'beige', 'light_grey', 'charcoal'],
    ['white', 'beige', 'blush_pink', 'gold', 'mustard'],
    { blazer: ['charcoal', 'navy'], tie: ['gold_tie', 'navy'] }
  ),
};

// Safe fallback if a very unusual color comes through.
export const FALLBACK = {
  upperFromLower: {
    men:   ['white', 'navy', 'light_blue', 'charcoal'],
    women: ['white', 'black', 'navy', 'blush_pink'],
  },
  lowerFromUpper: {
    men:   ['navy', 'charcoal', 'khaki', 'denim'],
    women: ['black', 'navy', 'denim', 'white'],
  },
  blazer: ['navy', 'charcoal'],
  tie:    ['navy', 'burgundy_tie'],
};
