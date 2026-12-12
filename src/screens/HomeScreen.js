import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import GenderToggle from '../components/GenderToggle';

export default function HomeScreen({
  gender, setGender,
  includeBlazerTie, setIncludeBlazerTie,
  onScan,
}) {
  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.brand}>ColorMatch</Text>
        <Text style={styles.tagline}>Scan a garment. Get the pair.</Text>
      </View>

      <View style={styles.middle}>
        <GenderToggle value={gender} onChange={setGender} />

        <Pressable
          onPress={onScan}
          style={({ pressed }) => [
            styles.scanBtn,
            pressed && styles.scanBtnPressed,
          ]}
        >
          <View style={styles.scanInner}>
            <Text style={styles.scanIcon}>◉</Text>
            <Text style={styles.scanText}>SCAN</Text>
          </View>
        </Pressable>

        {gender === 'men' && (
          <Pressable
            onPress={() => setIncludeBlazerTie(!includeBlazerTie)}
            style={styles.checkRow}
            hitSlop={10}
          >
            <View style={[styles.checkbox, includeBlazerTie && styles.checkboxOn]}>
              {includeBlazerTie && <Text style={styles.checkMark}>✓</Text>}
            </View>
            <Text style={styles.checkLabel}>Include blazer + tie suggestions</Text>
          </Pressable>
        )}

        <Text style={styles.hint}>
          Point at a piece of clothing and hold steady.
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Works best on solid-colored fabric in natural light
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0E1116',
    paddingHorizontal: 28,
  },
  header: { marginTop: 24 },
  brand: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  tagline: {
    color: '#8F94A3',
    fontSize: 14,
    marginTop: 6,
  },
  middle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
  scanBtn: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FFFFFF',
    shadowOpacity: 0.15,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  scanBtnPressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  scanInner: { alignItems: 'center' },
  scanIcon: { fontSize: 50, color: '#0E1116', marginBottom: 4 },
  scanText: {
    color: '#0E1116',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 4,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 22, height: 22, borderRadius: 5,
    borderWidth: 1.5, borderColor: '#8F94A3',
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  checkMark: { color: '#0E1116', fontSize: 14, fontWeight: '800' },
  checkLabel: { color: '#CFCFD4', fontSize: 14 },
  hint: {
    color: '#8F94A3',
    fontSize: 13,
    textAlign: 'center',
  },
  footer: { alignItems: 'center', paddingVertical: 16 },
  footerText: { color: '#5A5F6B', fontSize: 12 },
});
