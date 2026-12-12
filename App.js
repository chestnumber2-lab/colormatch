import React, { useState, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen from './src/screens/HomeScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import GarmentPickerScreen from './src/screens/GarmentPickerScreen';
import ResultsScreen from './src/screens/ResultsScreen';

// Polyfill Buffer for jpeg-js (which expects Node-style Buffer).
import { Buffer } from 'buffer';
if (typeof global.Buffer === 'undefined') {
  global.Buffer = Buffer;
}

export default function App() {
  // screens: 'home' | 'scanner' | 'picker' | 'results'
  const [screen, setScreen] = useState('home');
  const [gender, setGender] = useState('men');
  const [includeBlazerTie, setIncludeBlazerTie] = useState(false);
  const [detected, setDetected] = useState(null);
  const [scannedPart, setScannedPart] = useState(null); // 'upper' | 'lower'

  const goScan = useCallback(() => {
    setDetected(null);
    setScannedPart(null);
    setScreen('scanner');
  }, []);

  const goHome = useCallback(() => setScreen('home'), []);

  const onDetected = useCallback((result) => {
    setDetected(result);
    setScreen('picker');
  }, []);

  const onPickPart = useCallback((part) => {
    setScannedPart(part);
    setScreen('results');
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {screen === 'home' && (
        <HomeScreen
          gender={gender}
          setGender={setGender}
          includeBlazerTie={includeBlazerTie}
          setIncludeBlazerTie={setIncludeBlazerTie}
          onScan={goScan}
        />
      )}
      {screen === 'scanner' && (
        <ScannerScreen onDetected={onDetected} onCancel={goHome} />
      )}
      {screen === 'picker' && (
        <GarmentPickerScreen
          detected={detected}
          gender={gender}
          onPick={onPickPart}
          onBack={goScan}
        />
      )}
      {screen === 'results' && (
        <ResultsScreen
          detected={detected}
          scannedPart={scannedPart}
          gender={gender}
          includeBlazerTie={includeBlazerTie}
          onRescan={goScan}
          onHome={goHome}
        />
      )}
    </SafeAreaProvider>
  );
}
