import { Stack } from 'expo-router';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors } from '../src/presentation/theme/colors';

/**
 * expo-router justification: since SDK 50+ it is Expo's own recommended,
 * first-party navigation solution (file-based routing, deep-linking and
 * typed routes built in) -- effectively "what Expo provides" for
 * navigation today, the way `react-navigation` used to require manual
 * setup. It replaces hand-wiring a navigator, which is what the brief's
 * "navigate fluidly between screens" needs, without adding a
 * third-party dependency on top of the framework already chosen.
 */
export default function RootLayout(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { color: colors.textPrimary },
          headerTintColor: colors.accent,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="pokemon/[id]" options={{ title: '' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
