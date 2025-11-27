import * as NavigationBar from 'expo-navigation-bar';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { MedicationProvider } from '../context/MedicationContext';

export default function Layout() {
  
  useEffect(() => {
    if (Platform.OS === 'android') {
      // No modo Edge-to-Edge padrão do Expo, o app já ocupa a tela toda.
      // Só precisamos mandar esconder os botões.
      NavigationBar.setVisibilityAsync("hidden");
    }
  }, []);

  return (
    <MedicationProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </MedicationProvider>
  );
}