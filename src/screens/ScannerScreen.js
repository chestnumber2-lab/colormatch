import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, Pressable,
  ActivityIndicator, BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';

import ScanReticle from '../components/ScanReticle';
import { analyzeFrame } from '../utils/colorDetection';
import { classifyColor } from '../utils/colorNaming';
import { rgbToLab, labDistance } from '../utils/colorMath';

// --- Tuning ---
const CAPTURE_DELAY_MS    = 600;  // between captures (after previous finishes)
const RESIZE_WIDTH        = 80;   // resize JPEG to this width BEFORE decoding in JS
const LOW_LIGHT_THRESHOLD = 70;
const LIGHT_OK_THRESHOLD  = 110;
const STABILITY_BUFFER    = 2;    // number of stable reads needed to auto-lock
const STABILITY_MAX_DIST  = 10;   // max Lab distance across buffer to lock
const MIN_FRACTION        = 0.10; // min dominance of the detected color bucket
const MANUAL_MIN_FRACTION = 0.05; // looser threshold when user explicitly taps Capture

// NOTE about the freeze: the iQOO's camera captures a ~12MP JPEG by default.
// Decoding a JPEG that large with pure-JS jpeg-js blocks the JS thread for
// seconds, during which touches (including Close) don't process. We fix this
// by resizing the captured image to RESIZE_WIDTH px wide using the native
// expo-image-manipulator BEFORE converting to base64 + JS decode.

export default function ScannerScreen({ onDetected, onCancel }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [torchOn, setTorchOn]           = useState(false);
  const [cameraReady, setCameraReady]   = useState(false);
  const [progress, setProgress]         = useState(0);
  const [hint, setHint]                 = useState('Starting camera…');
  const [liveHex, setLiveHex]           = useState(null);
  const [captureCount, setCaptureCount] = useState(0);
  const [errMsg, setErrMsg]             = useState(null);

  const cameraRef    = useRef(null);
  const cancelledRef = useRef(false);
  const timerRef     = useRef(null);
  const historyRef   = useRef([]);
  const torchRef     = useRef(false);
  const inFlightRef  = useRef(false); // true while a capture+process is running
  const forceLockRef = useRef(false); // set by manual "Capture Now" button

  // --- Cancel / back ---
  const doCancel = useCallback(() => {
    cancelledRef.current = true;
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    onCancel();
  }, [onCancel]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      doCancel();
      return true;
    });
    return () => sub.remove();
  }, [doCancel]);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  useEffect(() => () => {
    cancelledRef.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  // --- The actual capture + process (no useCallback chain — uses refs) ---
  const runCaptureRef = useRef();
  runCaptureRef.current = async () => {
    if (cancelledRef.current) return;
    if (inFlightRef.current) return; // safety: never overlap
    if (!cameraRef.current) { scheduleNext(); return; }

    inFlightRef.current = true;
    try {
      // 1. Capture — no base64 here. We only want the URI; base64 of a
      //    12MP image would already be slow to marshal across the bridge.
      const pic = await cameraRef.current.takePictureAsync({
        quality: 0.4,
        base64: false,
        skipProcessing: true,
        exif: false,
        shutterSound: false,
      });
      if (cancelledRef.current) return;
      if (!pic?.uri) { setHint('Capture failed — retrying'); return; }

      // 2. Resize NATIVELY to RESIZE_WIDTH pixels wide. This is the key fix.
      const small = await ImageManipulator.manipulateAsync(
        pic.uri,
        [{ resize: { width: RESIZE_WIDTH } }],
        { base64: true, compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      if (cancelledRef.current) return;
      if (!small?.base64) { setHint('Resize failed — retrying'); return; }

      // 3. Now decode the tiny image in JS (fast — milliseconds).
      const result = analyzeFrame(small.base64);
      if (cancelledRef.current) return;
      if (!result || !result.color) {
        setHint('Frame unreadable — retrying');
        return;
      }

      const { color, avgLuminance } = result;
      setCaptureCount(c => c + 1);

      // Auto torch with hysteresis
      if (avgLuminance < LOW_LIGHT_THRESHOLD && !torchRef.current) {
        torchRef.current = true;
        setTorchOn(true);
      } else if (avgLuminance > LIGHT_OK_THRESHOLD && torchRef.current) {
        torchRef.current = false;
        setTorchOn(false);
      }

      const hex = toHex(color.r, color.g, color.b);
      setLiveHex(hex);

      // --- Manual override: user tapped "Capture Now" ---
      // Lock on ANY valid reading, bypassing both min-fraction and stability.
      if (forceLockRef.current) {
        if (color.fraction < MANUAL_MIN_FRACTION) {
          // Truly nothing to read — camera is probably pointed at nothing
          setHint('Cannot read — point at fabric');
          forceLockRef.current = false; // let user try again
          return;
        }
        setProgress(1);
        setHint('Locked ✓');
        cancelledRef.current = true;
        torchRef.current = false;
        setTorchOn(false);
        const colorKey = classifyColor(color.r, color.g, color.b);
        onDetected({ rgb: { r: color.r, g: color.g, b: color.b }, colorKey });
        return;
      }

      // Reject low-confidence frames (background / multi-color) for auto-lock
      if (color.fraction < MIN_FRACTION) {
        setHint('Move closer — fill the box with fabric');
        setProgress(0);
        historyRef.current = [];
        return;
      }

      // Stability check via Lab-space distance across buffer
      const lab = rgbToLab(color.r, color.g, color.b);
      historyRef.current.push(lab);
      if (historyRef.current.length > STABILITY_BUFFER) historyRef.current.shift();

      if (historyRef.current.length >= STABILITY_BUFFER) {
        const maxDist = maxPairwiseDist(historyRef.current);
        const prog = Math.max(0, Math.min(1, 1 - maxDist / (STABILITY_MAX_DIST * 3)));
        setProgress(prog);
        setHint(prog > 0.6 ? 'Hold steady…' : 'Reading color…');

        if (maxDist < STABILITY_MAX_DIST) {
          setProgress(1);
          setHint('Locked ✓');
          cancelledRef.current = true;
          torchRef.current = false;
          setTorchOn(false);
          const colorKey = classifyColor(color.r, color.g, color.b);
          onDetected({ rgb: { r: color.r, g: color.g, b: color.b }, colorKey });
          return;
        }
      } else {
        setProgress(historyRef.current.length / STABILITY_BUFFER * 0.3);
        setHint('Reading color…');
      }
    } catch (err) {
      // Show error on screen so user (and we) can see what went wrong
      const msg = err?.message || String(err);
      console.log('Capture error:', msg);
      setErrMsg(msg.slice(0, 80));
    } finally {
      inFlightRef.current = false;
      scheduleNext();
    }
  };

  const scheduleNext = () => {
    if (cancelledRef.current) return;
    timerRef.current = setTimeout(() => runCaptureRef.current?.(), CAPTURE_DELAY_MS);
  };

  // Manual capture trigger — set a flag so the very next valid reading
  // (whether from an in-flight capture or a freshly-triggered one) locks
  // immediately, bypassing the stability buffer.
  const manualCapture = () => {
    if (cancelledRef.current) return;
    forceLockRef.current = true;
    setHint('Capturing now…');
    // If nothing's running, fire one immediately. Otherwise the in-flight
    // capture will see the flag and lock when it finishes.
    if (!inFlightRef.current) {
      if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
      runCaptureRef.current?.();
    }
  };

  const onCameraReady = useCallback(() => {
    setCameraReady(true);
    setHint('Point at a garment');
    historyRef.current = [];
    cancelledRef.current = false;
    // Give the camera a moment to stabilize before the first capture
    timerRef.current = setTimeout(() => runCaptureRef.current?.(), 1000);
  }, []);

  // Safety net: if onCameraReady never fires (happens on some devices),
  // start scanning anyway after 4s.
  useEffect(() => {
    const t = setTimeout(() => {
      if (!cameraReady && !cancelledRef.current) {
        setCameraReady(true);
        setHint('Point at a garment');
        runCaptureRef.current?.();
      }
    }, 4000);
    return () => clearTimeout(t);
  }, [cameraReady]);

  // --- Render ---
  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.center} edges={['top', 'bottom']}>
        <Text style={styles.permTitle}>Camera Permission Needed</Text>
        <Text style={styles.permBody}>
          ColorMatch needs camera access to scan clothing colors.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={requestPermission}>
          <Text style={styles.primaryBtnText}>Grant Access</Text>
        </Pressable>
        <Pressable onPress={doCancel} style={styles.linkBtn}>
          <Text style={styles.linkText}>Go Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torchOn}
        onCameraReady={onCameraReady}
      />

      <ScanReticle progress={progress} />

      <SafeAreaView style={styles.overlay} edges={['top', 'bottom']} pointerEvents="box-none">
        {/* Top bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={doCancel}
            hitSlop={24}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
          >
            <Text style={styles.closeBtnText}>✕  Close</Text>
          </Pressable>

          <View style={[styles.chip, torchOn && styles.chipActive]}>
            <Text style={styles.chipText}>
              {torchOn ? '⚡ Flash On' : '⚡ Auto'}
            </Text>
          </View>
        </View>

        {/* Debug panel — shows what's happening, helps diagnose issues */}
        <View style={styles.debugPanel}>
          <Text style={styles.debugText}>Scans: {captureCount}</Text>
          {liveHex && (
            <View style={styles.debugRow}>
              <View style={[styles.debugSwatch, { backgroundColor: liveHex }]} />
              <Text style={styles.debugText}>{liveHex}</Text>
            </View>
          )}
          {errMsg && <Text style={styles.debugErr}>⚠ {errMsg}</Text>}
        </View>

        {/* Bottom bar: hint + manual capture */}
        <View style={styles.bottomBar}>
          <View style={styles.pill}>
            {!cameraReady && <ActivityIndicator color="#fff" size="small" />}
            <Text style={styles.pillText}>{hint}</Text>
          </View>

          <Pressable
            onPress={manualCapture}
            hitSlop={16}
            style={({ pressed }) => [styles.manualBtn, pressed && styles.pressed]}
          >
            <Text style={styles.manualBtnText}>Capture Now</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

// ---- helpers ----
function toHex(r, g, b) {
  return '#' + [r, g, b].map(v =>
    Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  ).join('');
}

function maxPairwiseDist(arr) {
  let max = 0;
  for (let i = 0; i < arr.length; i++)
    for (let j = i + 1; j < arr.length; j++) {
      const d = labDistance(arr[i], arr[j]);
      if (d > max) max = d;
    }
  return max;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  center: {
    flex: 1, backgroundColor: '#0E1116',
    alignItems: 'center', justifyContent: 'center', padding: 32,
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  // Big, highly visible close button so it can't be missed or missed-tapped
  closeBtn: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.75)',
    borderWidth: 1.5,
    borderColor: '#fff',
    minWidth: 100,
  },
  closeBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  pressed: { opacity: 0.7 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  chipActive: {
    backgroundColor: 'rgba(255,200,0,0.18)',
    borderColor: 'rgba(255,200,0,0.6)',
  },
  chipText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  debugPanel: {
    position: 'absolute',
    top: 70,
    left: 20,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 3,
  },
  debugText: { color: '#CFCFD4', fontSize: 11, fontFamily: 'monospace' },
  debugErr:  { color: '#FF9A9A', fontSize: 11, fontFamily: 'monospace' },
  debugRow:  { flexDirection: 'row', alignItems: 'center', gap: 6 },
  debugSwatch: {
    width: 14, height: 14, borderRadius: 7,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)',
  },
  bottomBar: { alignItems: 'center', marginBottom: 28, gap: 14 },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999,
  },
  pillText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  manualBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 34,
    paddingVertical: 14,
    borderRadius: 999,
  },
  manualBtnText: {
    color: '#0E1116',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  permTitle: { color: '#fff', fontSize: 22, fontWeight: '700', marginBottom: 10, textAlign: 'center' },
  permBody:  { color: '#8F94A3', fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 28 },
  primaryBtn: { backgroundColor: '#fff', paddingHorizontal: 32, paddingVertical: 14, borderRadius: 999 },
  primaryBtnText: { color: '#0E1116', fontWeight: '700', fontSize: 15 },
  linkBtn:  { marginTop: 18 },
  linkText: { color: '#8F94A3', fontSize: 14 },
});
