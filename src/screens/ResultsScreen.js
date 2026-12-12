import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ColorChip from '../components/ColorChip';
import { NAMED_COLORS } from '../data/namedColors';
import { getMatches } from '../utils/colorMatching';
import { rgbToHex } from '../utils/colorMath';
import { hueFamily } from '../utils/colorNaming';

export default function ResultsScreen({
  detected,           // { rgb, colorKey }
  scannedPart,        // "upper" | "lower"
  gender,             // "men" | "women"
  includeBlazerTie,   // boolean
  onRescan,
  onHome,
}) {
  if (!detected) return null;

  const { rgb, colorKey } = detected;
  const named = NAMED_COLORS[colorKey];
  const detectedHex = rgbToHex(rgb.r, rgb.g, rgb.b);
  const family = hueFamily(rgb.r, rgb.g, rgb.b);

  const { main, blazer, tie } = getMatches(colorKey, gender, scannedPart, includeBlazerTie);

  const scannedLabel = scannedPart === 'lower' ? 'trouser / bottom' : 'shirt / top';
  const counterpartHeading = scannedPart === 'lower'
    ? 'Tops that pair with it'
    : 'Bottoms that pair with it';

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>DETECTED · {scannedLabel.toUpperCase()}</Text>
          <Text style={styles.title}>{named?.label ?? 'Unknown'}</Text>
          <Text style={styles.subtitle}>
            {family === 'neutral' ? 'A neutral tone' :
             family === 'warm'    ? 'A warm tone' :
             family === 'earthy'  ? 'An earthy tone' :
             family === 'green'   ? 'A green tone' :
             family === 'cool'    ? 'A cool tone' : 'A rich jewel tone'}
          </Text>
        </View>

        <View style={styles.mainSwatch}>
          <ColorChip hex={detectedHex} label={named?.label ?? detectedHex} size="lg" />
          <Text style={styles.hexText}>{detectedHex.toUpperCase()}</Text>
        </View>

        <View style={styles.matchHeader}>
          <Text style={styles.matchTitle}>{counterpartHeading}</Text>
          <Text style={styles.matchSubtitle}>
            {gender === 'men' ? 'Men’s palette' : 'Women’s palette'}
          </Text>
        </View>

        <View style={styles.matchGrid}>
          {main.map((m) => (
            <View key={'m-' + m.key}>
              <ColorChip hex={m.hex} label={m.label} size="md" />
            </View>
          ))}
        </View>

        {blazer.length > 0 && (
          <View style={styles.extraBlock}>
            <Text style={styles.extraTitle}>Blazer / Jacket</Text>
            <View style={styles.matchGrid}>
              {blazer.map((m) => (
                <View key={'b-' + m.key}>
                  <ColorChip hex={m.hex} label={m.label} size="sm" />
                </View>
              ))}
            </View>
          </View>
        )}

        {tie.length > 0 && (
          <View style={styles.extraBlock}>
            <Text style={styles.extraTitle}>Tie</Text>
            <View style={styles.matchGrid}>
              {tie.map((m) => (
                <View key={'t-' + m.key}>
                  <ColorChip hex={m.hex} label={m.label} size="sm" />
                </View>
              ))}
            </View>
          </View>
        )}

        <Text style={styles.tip}>
          Tip: stick to one detected color + one match. Add a neutral
          (white / navy / grey) as a third piece if needed.
        </Text>
      </ScrollView>

      <View style={styles.actions}>
        <Pressable style={[styles.btn, styles.btnSecondary]} onPress={onHome}>
          <Text style={styles.btnSecondaryText}>Home</Text>
        </Pressable>
        <Pressable style={[styles.btn, styles.btnPrimary]} onPress={onRescan}>
          <Text style={styles.btnPrimaryText}>Scan Again</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0E1116' },
  scrollContent: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24 },
  header: { marginBottom: 20 },
  eyebrow: {
    color: '#5A5F6B',
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: 6,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  subtitle: { color: '#8F94A3', fontSize: 14, marginTop: 4 },
  mainSwatch: { alignItems: 'center', marginTop: 14, marginBottom: 32, gap: 10 },
  hexText: {
    color: '#8F94A3',
    fontSize: 13,
    letterSpacing: 1.5,
    fontWeight: '600',
  },
  matchHeader: { marginBottom: 14 },
  matchTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  matchSubtitle: { color: '#8F94A3', fontSize: 13, marginTop: 2 },
  matchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'flex-start',
  },
  extraBlock: {
    marginTop: 26,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  extraTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  tip: {
    color: '#6B7080',
    fontSize: 12,
    marginTop: 22,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  btn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: 'center',
  },
  btnPrimary: { backgroundColor: '#FFFFFF' },
  btnPrimaryText: {
    color: '#0E1116',
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  btnSecondary: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  btnSecondaryText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});
