import 'react-native-get-random-values'; // ← LÍNEA 1: polyfill crypto (requerido por uuid v10)
import 'react-native-gesture-handler';
// ============================================================
// APP ROOT — MÉTRICA DE GASTOS
// ============================================================

import React from 'react';
import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AppProvider>
      <AppNavigator />
    </AppProvider>
  );
}
