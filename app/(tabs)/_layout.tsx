import { Tabs } from 'expo-router'

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#135635' }}>
      <Tabs.Screen name="index" options={{ title: 'Sentiers' }} />
      <Tabs.Screen name="favoris" options={{ title: 'Favoris' }} />
      <Tabs.Screen name="carte" options={{ title: 'Carte' }} />
    </Tabs>
  )
}