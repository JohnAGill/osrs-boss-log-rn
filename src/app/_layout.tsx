import { Jersey15_400Regular } from '@expo-google-fonts/jersey-15/400Regular';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ProgressProvider } from '../context/progress';
import { colors } from '../theme';
import { asyncStorageProgressRepository } from '../repositories/progress/asyncStorage';
export const unstable_settings = { anchor: 'index' };

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient());
  const [loaded, error] = useFonts({ Jersey: Jersey15_400Regular });

  if (!loaded && !error) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <ProgressProvider repository={asyncStorageProgressRepository}>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.gold,
            headerTitleStyle: { fontFamily: 'Jersey', fontSize: 24 },
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen
            name="index"
            options={{ headerShown: false, title: 'Boss Log' }}
          />
          <Stack.Screen name="boss/[id]" options={{ title: 'Boss details' }} />
        </Stack>
      </ProgressProvider>
    </QueryClientProvider>
  );
}
