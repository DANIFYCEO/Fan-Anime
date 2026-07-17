import { Stack } from 'expo-router';
import { SWRConfig } from 'swr';
import { Colors } from '../lib/theme';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SWRConfig
        value={{
          provider: () => new Map(),
          revalidateOnFocus: false,
          dedupingInterval: 300000,
          errorRetryCount: 2,
        }}
      >
        <StatusBar style="light" backgroundColor={Colors.background} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.background },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="anime/[id]" options={{ headerShown: false, animation: 'slide_from_bottom' }} />
          <Stack.Screen name="watch/[id]" options={{ headerShown: false, animation: 'fade' }} />
        </Stack>
      </SWRConfig>
    </SafeAreaProvider>
  );
}
