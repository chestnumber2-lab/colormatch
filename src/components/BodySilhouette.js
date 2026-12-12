// Inline SVG silhouettes for the "which half did you scan?" picker.
// Neutral figures, no details. Highlights the upper OR lower half.

import React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

export function MaleSilhouette({ highlight, color = '#FFFFFF' }) {
  // highlight: 'upper' | 'lower' | null
  const up = highlight === 'upper' ? color : 'transparent';
  const lo = highlight === 'lower' ? color : 'transparent';
  const base = 'rgba(143,148,163,0.45)';
  return (
    <Svg width={110} height={180} viewBox="0 0 110 180">
      {/* Head */}
      <Path d="M55 8 C 65 8 72 15 72 25 C 72 34 65 42 55 42 C 45 42 38 34 38 25 C 38 15 45 8 55 8 Z"
            fill={base} />
      {/* Neck */}
      <Rect x="50" y="40" width="10" height="8" fill={base} />
      {/* Upper body: shirt */}
      <Path d="M30 50 L 80 50 L 86 68 L 82 100 L 28 100 L 24 68 Z"
            fill={highlight === 'upper' ? up : base}
            stroke={highlight === 'upper' ? '#FFFFFF' : 'none'}
            strokeWidth="2" />
      {/* Arms */}
      <Path d="M30 50 L 22 58 L 18 95 L 24 97 L 28 68 Z" fill={base} />
      <Path d="M80 50 L 88 58 L 92 95 L 86 97 L 82 68 Z" fill={base} />
      {/* Lower body: trousers */}
      <Path d="M30 100 L 80 100 L 78 170 L 60 170 L 56 115 L 54 115 L 50 170 L 32 170 Z"
            fill={highlight === 'lower' ? lo : base}
            stroke={highlight === 'lower' ? '#FFFFFF' : 'none'}
            strokeWidth="2" />
    </Svg>
  );
}

export function FemaleSilhouette({ highlight, color = '#FFFFFF' }) {
  const up = highlight === 'upper' ? color : 'transparent';
  const lo = highlight === 'lower' ? color : 'transparent';
  const base = 'rgba(143,148,163,0.45)';
  return (
    <Svg width={110} height={180} viewBox="0 0 110 180">
      {/* Head */}
      <Path d="M55 6 C 66 6 74 14 74 24 C 74 34 66 42 55 42 C 44 42 36 34 36 24 C 36 14 44 6 55 6 Z"
            fill={base} />
      {/* Neck */}
      <Rect x="50" y="40" width="10" height="8" fill={base} />
      {/* Upper body: fitted blouse (narrower waist) */}
      <Path d="M32 50 L 78 50 L 84 70 L 78 90 L 66 102 L 44 102 L 32 90 L 26 70 Z"
            fill={highlight === 'upper' ? up : base}
            stroke={highlight === 'upper' ? '#FFFFFF' : 'none'}
            strokeWidth="2" />
      {/* Arms */}
      <Path d="M32 50 L 24 60 L 20 92 L 26 94 L 30 70 Z" fill={base} />
      <Path d="M78 50 L 86 60 L 90 92 L 84 94 L 80 70 Z" fill={base} />
      {/* Lower body: A-line/wide skirt or wide-leg trouser */}
      <Path d="M40 102 L 70 102 L 86 170 L 24 170 Z"
            fill={highlight === 'lower' ? lo : base}
            stroke={highlight === 'lower' ? '#FFFFFF' : 'none'}
            strokeWidth="2" />
    </Svg>
  );
}
