import { Stack } from 'expo-router'

export default function RootLayout() {
  return <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="sentiers/[id]" options={{ title: 'Sentier' }} />
    </Stack>
}