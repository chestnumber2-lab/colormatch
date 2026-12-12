import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';

// Animated reticle shown over the camera preview.
// `progress` 0..1 indicates stability lock progress; when >= 1 the
// ring turns solid green.
export default function ScanReticle({ progress = 0, size = 240 }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulse]);

  const pulseScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });
  const pulseOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.9] });
  const locked = progress >= 1;
  const borderColor = locked ? '#3DDC84' : '#FFFFFF';

  return (
    <View pointerEvents="none" style={styles.container}>
      <Animated.View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderColor,
            opacity: pulseOpacity,
            transform: [{ scale: pulseScale }],
          },
        ]}
      />
      {/* Corner marks */}
      {['tl', 'tr', 'bl', 'br'].map((c) => (
        <View key={c} style={[styles.corner, cornerStyles[c], { borderColor }]} />
      ))}
      {/* Progress arc (rendered as a thicker overlay border that grows) */}
      <View
        style={[
          styles.progress,
          {
            width: size,
            height: size,
            borderColor: '#3DDC84',
            opacity: locked ? 1 : progress * 0.9,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    borderWidth: 2,
    borderRadius: 24,
  },
  progress: {
    position: 'absolute',
    borderWidth: 3,
    borderRadius: 24,
  },
  corner: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderColor: '#FFFFFF',
  },
});

const cornerStyles = {
  tl: { top: '50%', left: '50%', marginTop: -120, marginLeft: -120, borderLeftWidth: 3, borderTopWidth: 3, borderTopLeftRadius: 6 },
  tr: { top: '50%', left: '50%', marginTop: -120, marginLeft: 94,  borderRightWidth: 3, borderTopWidth: 3, borderTopRightRadius: 6 },
  bl: { top: '50%', left: '50%', marginTop: 94,  marginLeft: -120, borderLeftWidth: 3, borderBottomWidth: 3, borderBottomLeftRadius: 6 },
  br: { top: '50%', left: '50%', marginTop: 94,  marginLeft: 94,  borderRightWidth: 3, borderBottomWidth: 3, borderBottomRightRadius: 6 },
};
