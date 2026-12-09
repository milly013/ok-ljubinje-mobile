import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, useColorScheme, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { initializeDatabase } from '@/lib/db';
import AppTabs from '@/components/app-tabs';
import { WelcomeScreen } from '@/components/welcome-screen';

export default function RootLayout() {
  const scheme = useColorScheme();
  const [continued, setContinued] = useState(false);
  return <SQLiteProvider databaseName="ljubinje-clanarine.db" onInit={initializeDatabase}>
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <StatusBar style={continued ? (scheme === 'dark' ? 'light' : 'dark') : 'light'} />
      <AppTabs />
      {!continued ? <View style={[StyleSheet.absoluteFill, { zIndex: 10 }]}><WelcomeScreen onContinue={() => setContinued(true)} /></View> : null}
    </ThemeProvider>
  </SQLiteProvider>;
}
