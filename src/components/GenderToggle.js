import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function GenderToggle({ value, onChange }) {
  return (
    <View style={styles.container}>
      {['men', 'women'].map((g) => {
        const active = value === g;
        return (
          <Pressable
            key={g}
            onPress={() => onChange(g)}
            style={[styles.pill, active && styles.pillActive]}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {g === 'men' ? 'Men' : 'Women'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 999,
    padding: 4,
  },
  pill: {
    paddingHorizontal: 28,
    paddingVertical: 10,
    borderRadius: 999,
  },
  pillActive: {
    backgroundColor: '#FFFFFF',
  },
  label: {
    color: '#CFCFD4',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  labelActive: {
    color: '#0E1116',
  },
});
