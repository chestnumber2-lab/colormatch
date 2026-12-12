import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NAMED_COLORS } from '../data/namedColors';
import { rgbToHex } from '../utils/colorMath';
import { MaleSilhouette, FemaleSilhouette } from '../components/BodySilhouette';

// Shown AFTER color locks. User tells us whether the scanned garment
// was the upper body (shirt/top) or lower body (trouser/skirt). This
// decides what to suggest as its counterpart.
export default function GarmentPickerScreen({ detected, gender, onPick, onBack }) {
  if (!detected) return null;
  const { rgb, colorKey } = detected;
  const detectedHex = rgbToHex(rgb.r, rgb.g, rgb.b);
  const label = NAMED_COLORS[colorKey]?.label || 'Unknown';
  const Silhouette = gender === 'women' ? FemaleSilhouette : MaleSilhouette;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={16}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
      </View>

      <View style={styles.swatchRow}>
        <View style={[styles.swatch, { backgroundColor: detectedHex }]} />
        <View>
          <Text style={styles.eyebrow}>DETECTED</Text>
          <Text style={styles.colorLabel}>{label}</Text>
        </View>
      </View>

      <Text style={styles.prompt}>Where on the body is this garment?</Text>
      <Text style={styles.sub}>
        Tap the half you scanned — we’ll suggest the matching piece for the other half.
      </Text>

      <View style={styles.choices}>
        <Pressable
          style={({ pressed }) => [styles.choice, pressed && styles.choicePressed]}
          onPress={() => onPick('upper')}
        >
          <Silhouette highlight="upper" color={detectedHex} />
          <Text style={styles.choiceLabel}>Upper body</Text>
          <Text style={styles.choiceSub}>Shirt, top, blouse</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.choice, pressed && styles.choicePressed]}
          onPress={() => onPick('lower')}
        >
          <Silhouette highlight="lower" color={detectedHex} />
          <Text style={styles.choiceLabel}>Lower body</Text>
          <Text style={styles.choiceSub}>Trouser, skirt, jeans</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0E1116',
    paddingHorizontal: 24,
  },
  header: { marginTop: 8, marginBottom: 12 },
  back: { color: '#8F94A3', fontSize: 15 },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 32,
  },
  swatch: {
    width: 64, height: 64, borderRadius: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  eyebrow: {
    color: '#5A5F6B',
    fontSize: 10,
    letterSpacing: 2.5,
    fontWeight: '700',
    marginBottom: 4,
  },
  colorLabel: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  prompt: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  sub: {
    color: '#8F94A3',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 24,
  },
  choices: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  choice: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 18,
    paddingVertical: 20,
    alignItems: 'center',
    gap: 6,
  },
  choicePressed: {
    backgroundColor: 'rgba(255,255,255,0.11)',
    borderColor: 'rgba(255,255,255,0.22)',
    transform: [{ scale: 0.98 }],
  },
  choiceLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  choiceSub: {
    color: '#8F94A3',
    fontSize: 12,
  },
});
