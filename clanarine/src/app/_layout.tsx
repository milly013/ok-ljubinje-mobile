import { DarkTheme, ThemeProvider } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AppTabs from '@/components/app-tabs';
import { WelcomeScreen } from '@/components/welcome-screen';

export default function RootLayout() {
  const [continued, setContinued] = useState(false);
  return <ThemeProvider value={DarkTheme}>
      <StatusBar style="light" />
      <AppTabs />
      {!continued ? <View style={[StyleSheet.absoluteFill, { zIndex: 10 }]}><WelcomeScreen onContinue={() => setContinued(true)} /></View> : null}
    </ThemeProvider>;
}
