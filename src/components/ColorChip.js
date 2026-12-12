import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { rgbToHsl } from '../utils/colorMath';

// Parse '#RRGGBB' -> {r,g,b}
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

// Pick readable text color based on background luminance.
function readableTextOn(hex) {
  const { r, g, b } = hexToRgb(hex);
  const { l } = rgbToHsl(r, g, b);
  return l < 55 ? '#FFFFFF' : '#111111';
}

export default function ColorChip({ hex, label, size = 'md' }) {
  const textColor = readableTextOn(hex);
  const dims = size === 'lg' ? styles.lg : size === 'sm' ? styles.sm : styles.md;
  const fontSize = size === 'lg' ? 18 : size === 'sm' ? 12 : 14;

  return (
    <View style={[styles.chip, dims, { backgroundColor: hex }]}>
      <Text style={[styles.label, { color: textColor, fontSize }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: 14,
    justifyContent: 'flex-end',
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  lg: { width: 180, height: 180 },
  md: { width: 110, height: 110 },
  sm: { width: 80,  height: 80  },
  label: {
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
